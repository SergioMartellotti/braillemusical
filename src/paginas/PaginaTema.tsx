import { Link, useParams } from 'react-router-dom'
import { indiceDeTema, temasEnOrden } from '../contenido/estructura'
import { AnteriorSiguiente } from '../componentes/AnteriorSiguiente'
import { RefManual } from '../componentes/RefManual'
import { EnEstaPagina } from '../componentes/EnEstaPagina'
import { usePagina } from '../componentes/usePagina'
import { NoEncontrada } from './NoEncontrada'

export function PaginaTema() {
  const { capitulo, tema } = useParams()
  const indice = indiceDeTema(capitulo, tema)
  if (indice === -1) return <NoEncontrada />
  return <Tema indice={indice} />
}

function Tema({ indice }: { indice: number }) {
  const { capitulo, tema, numero, ruta } = temasEnOrden[indice]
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
        {tema.Ejercicios && (
          <p className="mas-ejercicios">
            <Link to={`${ruta}/ejercicios`} className="boton">
              Resolver más ejercicios
              <svg className="boton__flecha" viewBox="0 0 20 20" aria-hidden="true" focusable="false">
                <path d="M3.5 10h13M11 4.5l5.5 5.5-5.5 5.5" />
              </svg>
            </Link>
          </p>
        )}
      </div>
      <AnteriorSiguiente indice={indice} />
    </article>
  )
}
