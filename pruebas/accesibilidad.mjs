// Revisa todas las páginas con axe (WCAG 2.2 A/AA) y prueba el índice desplegable con teclado.
// Uso: npx vite preview (en otra terminal) y luego: node pruebas/accesibilidad.mjs
import { chromium } from 'playwright'
import { AxeBuilder } from '@axe-core/playwright'

const BASE = process.env.BASE ?? 'http://localhost:4173'
// Una dirección que no existe, para revisar también la página de error.
const INEXISTENTE = '/direccion-que-no-existe'
const rutas = [
  '/',
  '/fundamentos-del-braille/que-es-el-braille',
  '/fundamentos-del-braille/las-series',
  '/fundamentos-del-braille/formacion-de-palabras',
  '/fundamentos-del-braille/mayusculas-y-numeros',
  '/fundamentos-del-braille/un-signo-varios-significados',
  '/notas-valores-y-silencios/nombre-y-duracion',
  '/notas-valores-y-silencios/corcheas-negras-blancas-redondas',
  '/notas-valores-y-silencios/corcheas-negras-blancas-redondas/ejercicios',
  '/notas-valores-y-silencios/dos-valores-por-signo',
  '/notas-valores-y-silencios/silencios',
  '/notas-valores-y-silencios/compases-y-barra-final',
  '/notas-valores-y-silencios/puntillo',
  '/notas-valores-y-silencios/puntillo/ejercicios',
  '/notas-valores-y-silencios/signos-de-valor',
  '/signos-de-octava/las-octavas',
  '/signos-de-octava/las-octavas/ejercicios',
  '/signos-de-octava/cuando-se-escribe',
  '/signos-de-octava/cuando-se-escribe/ejercicios',
  '/signos-de-octava/ejemplos-nota-a-nota',
  '/signos-de-octava/ejemplos-nota-a-nota/ejercicios',
  '/signos-de-octava/8va-y-loco',
  '/signos-de-octava/las-claves',
  '/signos-de-octava/las-claves/ejercicios',
  '/privacidad',
  INEXISTENTE,
]

const navegador = await chromium.launch()
let errores = 0
// Modo claro y oscuro en pantalla de computadora, y modo claro en ancho de celular
// (360 px, equivale a un zoom grande): ahí aparecen los problemas de desplazamiento horizontal.
const configuraciones = [
  { esquema: 'light', ancho: 1280 },
  { esquema: 'dark', ancho: 1280 },
  { esquema: 'light', ancho: 360 },
]
// Las tres a la vez, cada una en su propio contexto del navegador: no dependen entre sí.
await Promise.all(configuraciones.map(async ({ esquema: modo, ancho }) => {
  const esquema = ancho === 1280 ? modo : `${modo}, ${ancho}px`
  const contexto = await navegador.newContext({ colorScheme: modo, viewport: { width: ancho, height: 800 } })
  const pagina = await contexto.newPage()
  for (const ruta of rutas) {
    const respuesta = await pagina.goto(BASE + ruta)
    if (ruta === INEXISTENTE) {
      const h1 = await pagina.locator('h1').textContent()
      if (h1 !== 'Página no encontrada') {
        errores++
        console.log(`[${esquema}] ${ruta}: no muestra la página de error, sino "${h1}"`)
      }
    } else {
      // Cada página se publica en su propio archivo, con su título y su dirección (paginas-publicadas.ts).
      // Si falta, en el sitio publicado no se puede entrar directo ni recargar.
      const archivo = await respuesta.text()
      const titulo = await pagina.title()
      const canonica = await pagina.locator('link[rel="canonical"]').getAttribute('href')
      if (!archivo.includes(`<title>${titulo}</title>`) || !archivo.includes(`href="${canonica}"`) || new URL(canonica).pathname !== ruta) {
        errores++
        console.log(`[${esquema}] ${ruta}: la página no tiene su propio archivo publicado (título "${titulo}", dirección ${canonica})`)
      }
    }
    const r = await new AxeBuilder({ page: pagina }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice']).analyze()
    for (const v of r.violations) {
      errores++
      console.log(`[${esquema}] ${ruta}: ${v.id} - ${v.help} (${v.nodes.length})`)
      for (const n of v.nodes.slice(0, 3)) console.log('   ', n.target.join(' '), n.failureSummary?.split('\n')[1] ?? '')
    }
    // Imágenes rotas (por ejemplo, un archivo de pentagrama que no carga).
    const rotas = await pagina.evaluate(async () => {
      const r = []
      // Las imágenes y también sus versiones para celular (<source> dentro de <picture>).
      const urls = [...document.images].map((i) => i.src)
      for (const s of document.querySelectorAll('picture source')) urls.push(new URL(s.getAttribute('srcset'), location.href).href)
      for (const url of urls) {
        const ok = await fetch(url).then((x) => x.ok).catch(() => false)
        if (!ok) r.push(url)
      }
      return r
    })
    for (const src of rotas) {
      errores++
      console.log(`[${esquema}] ${ruta}: imagen rota ${src}`)
    }
    // El lector no tiene que escuchar lo mismo varias veces: cada transcripción en braille es un solo
    // texto (si no, el iPhone se detiene en cada signo), la imagen de un ejemplo no repite su título y los
    // botones de un ejercicio dicen el número de la pregunta, no la consigna entera.
    const repetido = await pagina.evaluate(() => [
      ...[...document.querySelectorAll('.signos')]
        .filter((s) => s.querySelectorAll('.sr-only').length !== 1)
        .map((s) => `transcripción partida en varios textos: ${s.textContent.slice(0, 60)}`),
      ...[...document.querySelectorAll('.ejemplo')]
        .map((e) => [e.querySelector('h3')?.textContent ?? '', [...e.querySelectorAll('img')].map((i) => i.alt)])
        .filter(([titulo, alts]) => titulo && alts.some((alt) => alt.toLowerCase().includes(titulo.toLowerCase())))
        .map(([titulo]) => `la imagen repite el título "${titulo}"`),
      ...[...document.querySelectorAll('.ejercicio__pregunta')]
        .map((p) => [p.querySelector('label').textContent.replace(/^\d+\. /, ''), [...p.querySelectorAll('button, summary')].map((b) => b.textContent)])
        .filter(([consigna, botones]) => botones.some((b) => b.includes(consigna)))
        .map(([consigna]) => `los botones repiten la consigna "${consigna}"`),
    ])
    for (const texto of repetido) {
      errores++
      console.log(`[${esquema}] ${ruta}: ${texto}`)
    }
    // La página entera no debe desplazarse hacia el costado (WCAG 1.4.10, reflow).
    const anchoPagina = await pagina.evaluate(() => document.documentElement.scrollWidth)
    if (anchoPagina > ancho) {
      errores++
      console.log(`[${esquema}] ${ruta}: la página se desplaza hacia el costado (${anchoPagina} px de ancho)`)
    }
  }
  await contexto.close()
}))

// Prueba de teclado: desplegar un capítulo y navegar.
const p = await (await navegador.newContext()).newPage()
await p.goto(BASE + '/')
const boton = p.getByRole('button', { name: /^2\. Notas/ })
console.log('Tema 2 antes:', await boton.getAttribute('aria-expanded'))
await boton.focus()
await p.keyboard.press('Enter')
console.log('Tema 2 después de Intro:', await boton.getAttribute('aria-expanded'))
await p.keyboard.press('Tab')
console.log('Foco en:', await p.evaluate(() => document.activeElement?.textContent))
await p.keyboard.press('Enter')
await p.waitForTimeout(200)
console.log('Título:', await p.title(), '| foco:', await p.evaluate(() => document.activeElement?.tagName + ' ' + document.activeElement?.textContent))
console.log('Actual:', await p.locator('[aria-current="page"]').textContent())
console.log('Texto de un signo:', await p.locator('.signo').first().innerText().catch(() => ''), '|', await p.locator('td .sr-only').first().textContent())

// Un enlace mal copiado, terminado en "#%", tiene que mostrar la página igual (antes quedaba en blanco).
await p.goto(BASE + '/notas-valores-y-silencios/puntillo#%')
if ((await p.locator('h1').count()) !== 1) {
  errores++
  console.log('Una dirección terminada en "#%" deja la página en blanco')
}

// Botón de modo oscuro: en un sistema en modo claro, al pulsarlo pasa a oscuro y se recuerda.
const t = await (await navegador.newContext({ colorScheme: 'light' })).newPage()
await t.goto(BASE + '/notas-valores-y-silencios/corcheas-negras-blancas-redondas')
const fondo = () => t.evaluate(() => getComputedStyle(document.body).backgroundColor)
const fondoClaro = await fondo()
await t.getByRole('button', { name: 'Modo oscuro' }).focus()
await t.keyboard.press('Enter')
const textoNuevo = await t.evaluate(() => document.activeElement?.textContent)
const aviso = await t.getByRole('status').filter({ hasText: 'Modo' }).textContent()
const fondoOscuro = await fondo()
await t.reload()
const recordado = await t.getByRole('button', { name: 'Modo claro' }).count()
console.log('Botón de modo:', textoNuevo, '|', aviso, '| fondo', fondoClaro, '→', fondoOscuro, '| después de recargar:', recordado ? 'oscuro' : 'claro')
if (textoNuevo !== 'Modo claro' || recordado !== 1 || fondoClaro === fondoOscuro) {
  errores++
  console.log('El botón de modo oscuro no funciona')
}
const rTema = await new AxeBuilder({ page: t }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()
for (const v of rTema.violations) {
  errores++
  console.log(`[oscuro elegido con el botón] ${v.id} - ${v.help} (${v.nodes.length})`)
}
// Ejercicios: cada pregunta se corrige sola (Intro en el campo) y tiene su propio "Ver respuesta".
// Van numeradas, y los avisos y los botones las nombran por su número.
const e = await (await navegador.newContext()).newPage()
await e.goto(BASE + '/notas-valores-y-silencios/corcheas-negras-blancas-redondas')
const campo = e.getByRole('textbox', { name: 'Fa blanca' })
const numero = parseInt(await e.locator('label', { hasText: 'Fa blanca' }).textContent())
await campo.fill('1245')
await campo.press('Enter')
const anuncioEj = (await e.locator('.ejercicio [role="status"]').textContent())?.trim()
const descripcionEj = await campo.evaluate((c) => (c.getAttribute('aria-describedby') ?? '').split(' ').map((i) => document.getElementById(i)?.textContent).join(' | '))
await e.getByText(`Ver respuesta ${numero}`).click()
const respuestaVisible = await e.locator('details[open] .ejercicio__solucion .sr-only').first().textContent()
console.log('Ejercicio:', anuncioEj, '| descripción del campo:', descripcionEj, '| respuesta:', respuestaVisible)
if (anuncioEj !== `Pregunta ${numero}: Incorrecto.` || !descripcionEj.includes('Incorrecto.') || respuestaVisible !== 'puntos 1 2 3 4 5') {
  errores++
  console.log('Los ejercicios no responden como se espera')
}
// "En esta página": el foco tiene que pasar a la sección elegida.
await e.locator('.en-esta-pagina a').last().click()
const focoEn = await e.evaluate(() => document.activeElement?.id)
if (focoEn !== 'ejercicio') {
  errores++
  console.log('"En esta página" no lleva el foco a la sección:', focoEn)
}
// La forma de responder se cambia en un desplegable. Con Perkins, F + J + K da el signo 145.
await e.getByText('Cambiar la forma de responder').click()
await e.getByLabel(/Teclado tipo Perkins/).check()
const campoP = e.getByRole('textbox', { name: 'Re negra' })
await campoP.focus()
for (const tecla of ['KeyF', 'KeyJ', 'KeyK']) await e.keyboard.down(tecla)
for (const tecla of ['KeyF', 'KeyJ', 'KeyK']) await e.keyboard.up(tecla)
if ((await campoP.inputValue()) !== '145') {
  errores++
  console.log('El teclado tipo Perkins no escribe el signo esperado:', await campoP.inputValue())
}
const rEj = await new AxeBuilder({ page: e }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()
for (const v of rEj.violations) {
  errores++
  console.log(`[ejercicio con respuestas abiertas] ${v.id} - ${v.help} (${v.nodes.length})`)
}

// Página "Más ejercicios": al llegar, el foco va a su título y el índice la marca como página actual.
// Lo respondido se conserva al ir a repasar el subtema y volver.
const m = await (await navegador.newContext()).newPage()
// La dirección cambia un instante antes que la página: se espera a que el foco llegue al título.
// Si no llega nunca, la comprobación del final lo informa.
const esperarTitulo = (texto) =>
  m.waitForFunction((t) => document.activeElement?.tagName === 'H1' && document.activeElement.textContent.startsWith(t), texto, { timeout: 5000 }).catch(() => {})
await m.goto(BASE + '/notas-valores-y-silencios/puntillo')
await m.locator('.ejercicio__campo').first().fill('135 3')
await m.getByRole('link', { name: 'Resolver más ejercicios' }).focus()
await m.keyboard.press('Enter')
await esperarTitulo('Más ejercicios')
const focoMas = await m.evaluate(() => `${document.activeElement?.tagName} ${document.activeElement?.textContent}`)
const actuales = await m.locator('#indice [aria-current="page"]').allTextContents()
await m.locator('.ejercicio__campo').first().fill('12')
await m.locator('.ejercicio__campo').first().press('Enter')
await m.getByRole('link', { name: /^Volver a:/ }).click()
await esperarTitulo('2.6.')
const enSubtema = await m.locator('.ejercicio__campo').first().inputValue()
await m.goBack()
await esperarTitulo('Más ejercicios')
const alVolver = await m.locator('.ejercicio__campo').first().inputValue()
const resultadoAlVolver = await m.locator('.ejercicio__estado').first().textContent()
console.log('Más ejercicios: foco en', focoMas, '| actual en el índice:', actuales.join(', '), '| respuestas al ir y volver:', enSubtema, '/', alVolver, resultadoAlVolver)
if (!focoMas.startsWith('H1 Más ejercicios') || actuales.join() !== 'Más ejercicios del 2.6' || enSubtema !== '135 3' || alVolver !== '12' || !resultadoAlVolver) {
  errores++
  console.log('La página de más ejercicios no responde como se espera')
}
await navegador.close()
console.log(errores ? `${errores} problemas` : 'Sin problemas de axe')
process.exit(errores ? 1 : 0)
