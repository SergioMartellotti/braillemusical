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
        Explicaciones, ejemplos y ejercicios de musicografía braille. Cada subtema indica qué parte del{' '}
        <cite>Nuevo Manual Internacional de Musicografía Braille</cite> explica.
      </p>
      <EnEstaPagina contenedorId="cuerpo-inicio" clave="inicio" />
      <div id="cuerpo-inicio" className="cuerpo">
        <h2 id="temas">Temas</h2>
        <ul className="temas-tarjetas">
          {capitulos.map((c) => (
            <li key={c.slug} className="tema-tarjeta">
              <h3>
                <Link to={`/${c.slug}/${c.temas[0].slug}`}>
                  <span className="tema-tarjeta__numero">{c.numero}</span>
                  <span className="sr-only">. </span>
                  {c.titulo}
                </Link>
              </h3>
              <p className="tema-tarjeta__subtemas">
                {c.temas.length} subtemas: {c.temas.map((t) => t.titulo).join('; ')}.
              </p>
            </li>
          ))}
        </ul>
        <ComoUsar />
      </div>
    </article>
  )
}
