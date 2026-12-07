import { useState } from 'react'
import { Link, Outlet } from 'react-router-dom'
import { Indice } from './Indice'

/** Estructura común de todas las páginas: salto al contenido, encabezado, índice, contenido y pie. */
export function Disposicion() {
  const [menuAbierto, setMenuAbierto] = useState(false)

  return (
    <>
      <a className="saltar" href="#contenido">Saltar al contenido</a>
      <header className="cabecera">
        <Link to="/" className="cabecera__marca">
          <span className="cabecera__logo" aria-hidden="true">⠃⠍</span>
          BrailleMusical
        </Link>
        <button
          type="button"
          className="cabecera__menu"
          aria-expanded={menuAbierto}
          aria-controls="indice"
          onClick={() => setMenuAbierto((a) => !a)}
        >
          Índice
        </button>
      </header>
      <div className="disposicion">
        <nav id="indice" aria-label="Índice del curso" className={menuAbierto ? 'indice indice--abierto' : 'indice'}>
          <Indice alElegir={() => setMenuAbierto(false)} />
        </nav>
        <main id="contenido" tabIndex={-1} className="contenido">
          <Outlet />
        </main>
      </div>
      <footer className="pie">
        <p>
          BrailleMusical. Curso de musicografía braille basado en el <cite>Nuevo Manual Internacional de
          Musicografía Braille</cite> (Unión Mundial de Ciegos).
        </p>
      </footer>
    </>
  )
}
