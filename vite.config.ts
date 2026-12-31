import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import mdx from '@mdx-js/rollup'
import { readdirSync, readFileSync } from 'node:fs'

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

export default defineConfig({
  // Carpeta donde se publica el sitio. En GitHub Pages es /braillemusical/
  // (lo define el flujo de .github/workflows/publicar.yml); en un dominio propio, /.
  base: process.env.GITHUB_ACTIONS ? '/braillemusical/' : '/',
  define: { __MEDIDAS_IMAGENES__: JSON.stringify(medidas) },
  plugins: [
    // MDX va antes que React para que los .mdx se compilen a JSX primero.
    { enforce: 'pre', ...mdx({ providerImportSource: '@mdx-js/react' }) },
    react({ include: /\.(jsx|tsx|mdx)$/ }),
  ],
})
