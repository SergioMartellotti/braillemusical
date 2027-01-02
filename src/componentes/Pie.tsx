import { NavLink } from 'react-router-dom'
import { Correo } from './Correo'

/** Pie de todas las páginas. Corto y sin títulos: con lector se recorre en cada página. */
export function Pie() {
  return (
    <footer className="pie">
      <ul className="pie__enlaces">
        <li>Contacto: <Correo /></li>
        {/* El texto avisa que se abre el correo: no es una página más. */}
        <li><Correo asunto="Colaborar con BrailleMusical">Escribir para colaborar</Correo></li>
        <li><NavLink to="/privacidad">Política de privacidad</NavLink></li>
      </ul>
      <p>© {new Date().getFullYear()} BrailleMusical</p>
    </footer>
  )
}
