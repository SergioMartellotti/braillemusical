import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import mdx from '@mdx-js/rollup'

export default defineConfig({
  // Carpeta donde se publica el sitio. En GitHub Pages es /braillemusical/
  // (lo define el flujo de .github/workflows/publicar.yml); en un dominio propio, /.
  base: process.env.BASE_PATH ?? '/',
  plugins: [
    // MDX va antes que React para que los .mdx se compilen a JSX primero.
    { enforce: 'pre', ...mdx({ providerImportSource: '@mdx-js/react' }) },
    react({ include: /\.(jsx|tsx|mdx)$/ }),
  ],
})
