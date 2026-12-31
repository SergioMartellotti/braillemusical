import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import mdx from '@mdx-js/rollup'
import { readdirSync, readFileSync } from 'node:fs'
import { paginasPublicadas } from './paginas-publicadas.ts'

// Ancho y alto de cada PNG de src/imagenes, leídos de su encabezado, para que <Partitura>
// reserve el lugar de la imagen. Con una imagen nueva, reiniciar `npm run dev`.
const carpeta = new URL('./src/imagenes/', import.meta.url)
const medidas = Object.fromEntries(
  readdirSync(carpeta)
    .filter((archivo) => archivo.endsWith('.png'))
    .map((archivo) => {
      const datos = readFileSync(new URL(archivo, carpeta))
      return [archivo.slice(0, -4), { width: datos.readUInt32BE(16), height: datos.readUInt32BE(20) }]
    }),
)

// Lo que hace falta para leer el contenido (.mdx y .tsx).
const pluginsContenido = () => [
  // MDX va antes que React para que los .mdx se compilen a JSX primero.
  { enforce: 'pre' as const, ...mdx({ providerImportSource: '@mdx-js/react' }) },
  react({ include: /\.(jsx|tsx|mdx)$/ }),
]

export default defineConfig({
  define: { __MEDIDAS_IMAGENES__: JSON.stringify(medidas) },
  plugins: [...pluginsContenido(), paginasPublicadas(pluginsContenido)],
})
