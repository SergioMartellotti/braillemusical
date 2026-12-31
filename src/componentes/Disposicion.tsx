import { useState } from 'react'
import { Link, Outlet } from 'react-router-dom'
import { Indice } from './Indice'
import { BotonTema } from './BotonTema'

/** Estructura común de todas las páginas: salto al contenido, encabezado, índice, contenido y pie. */
export function Disposicion() {
  const [menuAbierto, setMenuAbierto] = useState(false)

  return (
    <>
      <a className="saltar" href="#contenido">Saltar al contenido</a>
      <header className="cabecera">
        <Link to="/" className="cabecera__marca">
          {/* Las letras b y m en braille, dibujadas: no dependen de la tipografía del dispositivo. */}
          <svg className="cabecera__logo" viewBox="0 0 32 32" aria-hidden="true" focusable="false">
            {[[8, 10], [8, 16], [18.5, 10], [18.5, 22], [24.5, 10]].map(([x, y]) => (
              <circle key={`${x}-${y}`} cx={x} cy={y} r="2.4" fill="currentColor" />
            ))}
          </svg>
          BrailleMusical
        </Link>
        <div className="cabecera__acciones">
          <BotonTema />
          <button
            type="button"
            className="cabecera__boton cabecera__menu"
            aria-expanded={menuAbierto}
            aria-controls="indice"
            onClick={() => setMenuAbierto((a) => !a)}
          >
            Índice
          </button>
        </div>
      </header>
      <div className="disposicion">
        <nav id="indice" aria-label="Índice" className={menuAbierto ? 'indice indice--abierto' : 'indice'}>
          <Indice alElegir={() => setMenuAbierto(false)} />
        </nav>
        <main id="contenido" tabIndex={-1} className="contenido">
          <Outlet />
        </main>
      </div>
      <footer className="pie">
        <p>
          BrailleMusical
        </p>
      </footer>
    </>
  )
}
