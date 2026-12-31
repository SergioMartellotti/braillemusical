import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { runnerImport, type Plugin, type PluginOption } from 'vite'

type Estructura = typeof import('./src/contenido/estructura')

const escapar = (texto: string) => texto.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

/** Reemplaza una parte de index.html y, si ya no está, corta la compilación en vez de publicar algo mal. */
function cambiar(html: string, parte: RegExp, nuevo: string): string {
  if (!parte.test(html)) throw new Error(`Falta una línea en index.html y no se puede publicar. Hay que reponerla: ${parte}`)
  return html.replace(parte, () => nuevo)
}

function conTitulo(html: string, titulo: string): string {
  const t = escapar(`${titulo} | BrailleMusical`)
  return cambiar(
    cambiar(html, /<title>[^<]*<\/title>/, `<title>${t}</title>`),
    /<meta property="og:title"[^>]*>/, `<meta property="og:title" content="${t}" />`,
  )
}

const CANONICA = /<link rel="canonical" href="([^"]*)"[^>]*>/
const OG_URL = /<meta property="og:url"[^>]*>/

/**
 * El servidor solo encuentra archivos que existen. Por eso, al compilar, se copia index.html una vez
 * por página (dist/tema/subtema.html): así se puede entrar directo a un subtema o recargarlo.
 * Cada copia lleva su título y su dirección, que es lo que leen los buscadores y WhatsApp.
 * 404.html es la que se muestra, con el código de error 404, para cualquier otra dirección.
 * La lista sale de src/contenido/estructura.ts: un subtema nuevo no necesita nada más.
 */
export function paginasPublicadas(pluginsContenido: () => PluginOption[]): Plugin {
  let salida = ''
  return {
    name: 'paginas-publicadas',
    apply: 'build',
    configResolved(config) {
      salida = config.build.outDir
    },
    async closeBundle() {
      const { module } = await runnerImport<Estructura>('./src/contenido/estructura.ts', {
        configFile: false,
        logLevel: 'error',
        plugins: pluginsContenido(),
      })
      const inicio = readFileSync(join(salida, 'index.html'), 'utf8')
      const dominio = CANONICA.exec(inicio)?.[1]
      if (!dominio) throw new Error('Falta una línea en index.html y no se puede publicar. Hay que reponerla: <link rel="canonical" href="https://…/" />')

      for (const { ruta, titulo } of module.paginas) {
        const url = new URL(ruta, dominio).href
        let html = conTitulo(inicio, titulo)
        html = cambiar(html, CANONICA, `<link rel="canonical" href="${url}" />`)
        html = cambiar(html, OG_URL, `<meta property="og:url" content="${url}" />`)
        const archivo = join(salida, `${ruta}.html`)
        mkdirSync(dirname(archivo), { recursive: true })
        writeFileSync(archivo, html)
      }

      let noEncontrada = conTitulo(inicio, 'Página no encontrada')
      noEncontrada = cambiar(noEncontrada, CANONICA, '<meta name="robots" content="noindex" />')
      noEncontrada = cambiar(noEncontrada, OG_URL, '')
      writeFileSync(join(salida, '404.html'), noEncontrada)
    },
  }
}
