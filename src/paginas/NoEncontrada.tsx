import { Link } from 'react-router-dom'
import { usePagina } from '../componentes/usePagina'

export function NoEncontrada() {
  const h1 = usePagina('Página no encontrada')
  return (
    <>
      <h1 ref={h1} tabIndex={-1}>Página no encontrada</h1>
      <p>La dirección no corresponde a ningún tema ni subtema del curso.</p>
      <p><Link to="/">Volver al inicio</Link></p>
    </>
  )
}
