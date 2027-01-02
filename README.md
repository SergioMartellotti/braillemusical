# BrailleMusical

**La música también se escribe en braille.** BrailleMusical existe para divulgarlo, explicar cómo se hace y facilitar el aprendizaje a cualquier persona interesada.

**El sitio ya está en línea y se puede usar: https://braillemusical.com.ar/**

## Qué ofrece

- **Explicaciones de musicografía braille desde el principio**, con referencias al *Nuevo Manual Internacional de Musicografía Braille*. No hace falta saber braille; sí, las bases de la teoría musical.
- **Ejercicios que se corrigen solos**, pregunta por pregunta. Se responde con los números de los puntos o, en la computadora, con un teclado tipo Perkins.
- **Pentagramas descritos en palabras**, con su transcripción en braille. Para quienes ven la pantalla, cada signo está señalado con un rótulo de color.
- **Accesibilidad como prioridad:** está pensado para usarse con lector de pantalla, solo con teclado y desde el celular. La meta es cumplir las pautas WCAG 2.2, nivel AA.
- Modo claro y oscuro, y una tipografía pensada para baja visión (Atkinson Hyperlegible Next).

## Estado

Publicado y funcionando, con tres temas:

1. **Fundamentos del braille:** qué es, las series, formación de palabras, mayúsculas y números, y un signo con varios significados.
2. **Notas, valores y silencios:** notas y figuras, silencios, compases, puntillo y signos de valor.
3. **Signos de octava:** las siete octavas, cuándo se escribe cada signo, ejemplos analizados nota a nota, pasajes con 8va y las claves.

El sitio sigue creciendo. Falta:

- completar tres ejemplos del subtema 2.7;
- sumar más temas: compás y armaduras, ligaduras, articulaciones, matices y otros;
- hacer más pruebas con lectores de pantalla y con personas ciegas.

## Cómo trabajar en el proyecto

Hace falta [Node.js](https://nodejs.org/) 22.12 o más nuevo.

```
git clone https://github.com/SergioMartellotti/braillemusical.git
cd braillemusical
npm install
npm run dev
```

El sitio queda en http://localhost:5173 y se actualiza solo al guardar un cambio.

| Comando | Qué hace |
| --- | --- |
| `npm run dev` | Abre el sitio para trabajar, en http://localhost:5173 |
| `npm run build` | Genera la versión para publicar, en `dist/` |
| `npm run preview` | Muestra la versión generada, en http://localhost:4173 |
| `npm run lint` | Revisa el código, con reglas de accesibilidad incluidas |
| `npm run prueba:a11y` | Revisa todas las páginas con axe (WCAG 2.2 AA) y prueba el teclado, los ejercicios y la página de error |

`prueba:a11y` necesita que `npm run preview` esté corriendo en otra terminal. La primera vez, hay que instalar el navegador de las pruebas con `npx playwright install chromium`.

## Publicación

- El sitio se publica en Cloudflare desde la rama `main`, según `wrangler.jsonc`.
- `npm run build` genera un archivo por página, para que se pueda entrar directo a cualquier subtema o recargarlo. Lo hace `paginas-publicadas.ts`, a partir de `src/contenido/estructura.ts`.
- Una dirección que no existe muestra la página de error del sitio (`404.html`).
- `public/_headers` tiene los encabezados de seguridad.
- Las líneas `canonical` y `og:url` de `index.html` no se pueden borrar: sin ellas, la compilación se corta y no se publica nada.

## Dónde está cada cosa

- `src/contenido/estructura.ts`: los temas, los subtemas y la referencia al manual de cada uno.
- `src/contenido/**.mdx`: el texto de cada subtema.
- `src/contenido/**-ejercicios.mdx`: las preguntas de la página "Más ejercicios" de un subtema (se registra en `estructura.ts`, en `Ejercicios`).
- `src/imagenes/`: los pentagramas y las demás imágenes.
- `src/componentes/` y `src/paginas/`: las piezas y las páginas del sitio.
- `src/estilos/base.css`: los colores, los tamaños y el resto del diseño.
- `pruebas/accesibilidad.mjs`: la prueba automática de accesibilidad.
- `NOTAS-DISENO.md`: las decisiones de diseño.

Está hecho con React, Vite, TypeScript y MDX.

## Componentes para usar en el contenido (.mdx)

- `<Signo puntos="145" />`: un signo braille dentro del texto. Se ve el signo; el lector de pantalla dice "puntos 1 4 5".
- `<Signos puntos="1456 156 _ 126 13" />`: varios signos seguidos. `_` es una celda vacía.
- Agregar `mostrarPuntos` muestra los números de puntos debajo de cada signo. En música, `rotulos` señala además qué es cada uno: la clave, el signo de octava, la nota.
- `<Celda puntos="145" numerar />`: celda ampliada con las seis posiciones.
- `<Partitura imagen="manual-1-4" titulo="Ejemplo 1-4 del manual" braille="1345 _ 126 2">…</Partitura>`: un pentagrama con su descripción en palabras y su transcripción en braille.
- `<Pentagrama imagen="intervalo-do-mi" alt="Pentagrama que muestra do y mi negras de la cuarta octava." chico />`: una imagen sola, con su descripción.
- `<Ejercicio consigna="…" preguntas={[{ etiqueta: 'Do en corchea', respuesta: '145' }]} />`: un ejercicio que se corrige solo. Las preguntas se numeran solas. En la respuesta, `_` es una celda vacía: se contesta con un 0 o, en el teclado tipo Perkins, con la barra espaciadora.
- `<Tabla>…</Tabla>`: envuelve cada tabla, para que se pueda desplazar en pantallas chicas.
- `<Nota>…</Nota>`: recuadro de aclaración.
- `<Importante>…</Importante>`: recuadro para una regla que no hay que pasar por alto.
- `<Pendiente>…</Pendiente>`: marca un ejemplo o descripción que falta. Buscar `<Pendiente` para ver la lista.

## Nombres en el sitio y en el código

El sitio se divide en **temas** (1, 2…) y cada tema en **subtemas** (2.1, 2.2…).
En el código, por razones históricas, los temas se llaman `capitulos` y los subtemas `temas`
(ver `src/contenido/estructura.ts`).
