import { Link, useParams } from 'react-router-dom'
import { temasEnOrden } from '../contenido/estructura'
import { RefManual } from '../componentes/RefManual'
import { EnEstaPagina } from '../componentes/EnEstaPagina'
import { usePagina } from '../componentes/usePagina'
import { NoEncontrada } from './NoEncontrada'

export function PaginaTema() {
  const { capitulo: slugCapitulo, tema: slugTema } = useParams()
  const indice = temasEnOrden.findIndex((t) => t.capitulo.slug === slugCapitulo && t.tema.slug === slugTema)
  if (indice === -1) return <NoEncontrada />
  return <Tema indice={indice} />
}

function Tema({ indice }: { indice: number }) {
  const { capitulo, tema, ruta } = temasEnOrden[indice]
  const anterior = temasEnOrden[indice - 1]
  const siguiente = temasEnOrden[indice + 1]
  const numero = `${capitulo.numero}.${capitulo.temas.indexOf(tema) + 1}`
  const h1 = usePagina(`${numero}. ${tema.titulo}`)
  const Contenido = tema.Contenido

  return (
    <article>
      <p className="contenido__capitulo">{capitulo.numero}. {capitulo.titulo}</p>
      <h1 ref={h1} tabIndex={-1}>
        {numero}. {tema.titulo}
      </h1>
      <RefManual referencia={tema.manual} />
      <EnEstaPagina contenedorId="cuerpo-tema" clave={ruta} />
      <div id="cuerpo-tema" className="cuerpo">
        <Contenido />
      </div>
      <nav className="anterior-siguiente" aria-label="Anterior y siguiente subtema">
        {anterior && (
          <Link to={anterior.ruta} className="anterior-siguiente__anterior">
            <span className="anterior-siguiente__rotulo">Anterior: </span>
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
    </article>
  )
}
