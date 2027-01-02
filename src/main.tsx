import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { MDXProvider } from '@mdx-js/react'
import { componentesMdx } from './componentes/componentesMdx'
import { Disposicion } from './componentes/Disposicion'
import { Inicio } from './paginas/Inicio'
import { PaginaTema } from './paginas/PaginaTema'
import { PaginaEjercicios } from './paginas/PaginaEjercicios'
import { Privacidad } from './paginas/Privacidad'
import { NoEncontrada } from './paginas/NoEncontrada'
import '@fontsource-variable/atkinson-hyperlegible-next'
import './estilos/base.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MDXProvider components={componentesMdx}>
      <BrowserRouter basename={import.meta.env.BASE_URL}>
        <Routes>
          <Route element={<Disposicion />}>
            <Route index element={<Inicio />} />
            <Route path="privacidad" element={<Privacidad />} />
            <Route path=":capitulo/:tema" element={<PaginaTema />} />
            <Route path=":capitulo/:tema/ejercicios" element={<PaginaEjercicios />} />
            <Route path="*" element={<NoEncontrada />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </MDXProvider>
  </StrictMode>,
)
