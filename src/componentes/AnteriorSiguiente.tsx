import { Link } from 'react-router-dom'
import { temasEnOrden } from '../contenido/estructura'

/**
 * Enlaces del final de la página, para seguir leyendo en orden.
 * En un subtema llevan al anterior y al siguiente. En su página "Más ejercicios",
 * el primero vuelve al propio subtema.
 */
export function AnteriorSiguiente({ indice, enEjercicios = false }: { indice: number; enEjercicios?: boolean }) {
  const anterior = temasEnOrden[enEjercicios ? indice : indice - 1]
  const siguiente = temasEnOrden[indice + 1]

  return (
    <nav
      className="anterior-siguiente"
      aria-label={enEjercicios ? 'Volver al subtema o pasar al siguiente' : 'Anterior y siguiente subtema'}
    >
      {anterior && (
        <Link to={anterior.ruta} className="anterior-siguiente__anterior">
          <span className="anterior-siguiente__rotulo">{enEjercicios ? 'Volver a: ' : 'Anterior: '}</span>
          {anterior.tema.titulo}
        </Link>
      )}
      {siguiente && (
        <Link to={siguiente.ruta} className="anterior-siguiente__siguiente">
          <span className="anterior-siguiente__rotulo">Siguiente: </span>
          {siguiente.tema.titulo}
        </Link>
      )}
    </nav>
  )
}
