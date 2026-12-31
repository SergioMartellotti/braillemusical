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
      <section className="cuerpo" aria-labelledby="temas">
        <h2 id="temas">Temas</h2>
        <ul className="temas-tarjetas">
          {capitulos.map((c) => (
            <li key={c.slug} className="tema-tarjeta">
              <h3>
                <Link to={`/${c.slug}/${c.temas[0].slug}`}>
                  <span className="tema-tarjeta__numero">{c.numero}</span>
                  <span className="sr-only">. </span>
                  <span>{c.titulo}</span>
                </Link>
              </h3>
              <p className="tema-tarjeta__subtemas">
                {c.temas.length} subtemas, de «{c.temas[0].titulo}» a «{c.temas[c.temas.length - 1].titulo}».
              </p>
            </li>
          ))}
        </ul>
      </section>
      <EnEstaPagina contenedorId="cuerpo-inicio" clave="inicio" titulo="Cómo usar este sitio" />
      <div id="cuerpo-inicio" className="cuerpo">
        <ComoUsar />
      </div>
    </article>
  )
}
