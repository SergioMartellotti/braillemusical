import { Link } from 'react-router-dom'
import { capitulos } from '../contenido/estructura'
import { usePagina } from '../componentes/usePagina'
import { EnEstaPagina } from '../componentes/EnEstaPagina'
import ComoUsar from '../contenido/00-inicio/como-usar.mdx'

export function Inicio() {
  const h1 = usePagina('BrailleMusical')
  return (
    <article>
      <h1 ref={h1} tabIndex={-1}>BrailleMusical</h1>
      <p className="bajada">
        Un curso de musicografía braille, paso a paso, que explica el <cite>Nuevo Manual Internacional de
        Musicografía Braille</cite> en un orden pensado para aprender.
      </p>
      <EnEstaPagina contenedorId="cuerpo-inicio" clave="inicio" />
      <div id="cuerpo-inicio" className="cuerpo">
        <ComoUsar />
        <h2 id="contenido-del-curso">Contenido del curso</h2>
        <ol className="lista-capitulos">
          {capitulos.map((c) => (
            <li key={c.slug}>
              <Link to={`/${c.slug}/${c.temas[0].slug}`}>
                {c.numero}. {c.titulo}
              </Link>{' '}
              ({c.temas.length} subtemas)
            </li>
          ))}
        </ol>
      </div>
    </article>
  )
}
