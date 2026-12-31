import type { ReactNode } from 'react'
import { Link, useParams } from 'react-router-dom'
import { indiceDeTema, temasEnOrden } from '../contenido/estructura'
import { AnteriorSiguiente } from '../componentes/AnteriorSiguiente'
import { EnEstaPagina } from '../componentes/EnEstaPagina'
import { usePagina } from '../componentes/usePagina'
import { NoEncontrada } from './NoEncontrada'

/**
 * Página "Más ejercicios" de un subtema (/capitulo/tema/ejercicios). Al final de la explicación
 * quedan pocas preguntas, para no cansar a quien usa lector de pantalla; el resto está acá.
 */
export function PaginaEjercicios() {
  const { capitulo, tema } = useParams()
  const indice = indiceDeTema(capitulo, tema)
  const Ejercicios = temasEnOrden[indice]?.tema.Ejercicios
  if (!Ejercicios) return <NoEncontrada />
  return (
    <MasEjercicios indice={indice}>
      <Ejercicios />
    </MasEjercicios>
  )
}

function MasEjercicios({ indice, children }: { indice: number; children: ReactNode }) {
  const { capitulo, tema, numero, ruta } = temasEnOrden[indice]
  const h1 = usePagina(`Más ejercicios: ${numero}. ${tema.titulo}`)

  return (
    <article>
      <p className="contenido__capitulo">{capitulo.numero}. {capitulo.titulo}</p>
      {/* Espacio duro: en el celular, el número no queda separado del nombre del subtema. */}
      <h1 ref={h1} tabIndex={-1}>{`Más ejercicios: ${numero}.\u00a0${tema.titulo}`}</h1>
      <p>
        Se puede <Link to={ruta}>volver a la explicación</Link> sin perder las respuestas.
      </p>
      {/* Con uno o dos bloques, la lista solo demoraría la llegada a la primera pregunta. */}
      <EnEstaPagina contenedorId="cuerpo-ejercicios" clave={ruta} minimo={3} />
      <div id="cuerpo-ejercicios" className="cuerpo">{children}</div>
      <AnteriorSiguiente indice={indice} enEjercicios />
    </article>
  )
}
