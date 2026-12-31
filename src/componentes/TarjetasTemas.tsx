import { Link } from 'react-router-dom'
import { capitulos } from '../contenido/estructura'

/** Sección "Temas": una tarjeta por tema, que lleva a su primer subtema. */
export function TarjetasTemas() {
  return (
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
  )
}
