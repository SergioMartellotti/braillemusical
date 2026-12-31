import { useEffect, useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { capitulos } from '../contenido/estructura'

/**
 * Índice lateral del sitio.
 * Cada capítulo es un botón que despliega u oculta su lista de temas
 * (patrón "disclosure": el lector anuncia "contraído" / "expandido").
 * El capítulo de la página actual se despliega solo.
 */
export function Indice({ alElegir }: { alElegir?: () => void }) {
  const { pathname } = useLocation()
  const capituloActual = pathname.split('/')[1]
  const [abiertos, setAbiertos] = useState<Set<string>>(() => new Set([capituloActual]))

  // Al cambiar de página, asegurarse de que su capítulo quede desplegado.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sincroniza con la ruta
    setAbiertos((previos) => (previos.has(capituloActual) ? previos : new Set(previos).add(capituloActual)))
  }, [capituloActual])

  function alternar(slug: string) {
    setAbiertos((previos) => {
      const nuevos = new Set(previos)
      if (nuevos.has(slug)) nuevos.delete(slug)
      else nuevos.add(slug)
      return nuevos
    })
  }

  return (
    <ul className="indice__capitulos">
      <li>
        <NavLink to="/" end className="indice__inicio" onClick={alElegir}>
          Inicio y cómo usar este sitio
        </NavLink>
      </li>
      {capitulos.map((capitulo) => {
        const abierto = abiertos.has(capitulo.slug)
        const idLista = `temas-${capitulo.slug}`
        return (
          <li key={capitulo.slug}>
            <button
              type="button"
              className="indice__capitulo"
              aria-expanded={abierto}
              aria-controls={idLista}
              onClick={() => alternar(capitulo.slug)}
            >
              <span className="indice__flecha" aria-hidden="true" />
              {capitulo.numero}. {capitulo.titulo}
            </button>
            <ul id={idLista} className="indice__temas" hidden={!abierto}>
              {capitulo.temas.map((tema, i) => (
                <li key={tema.slug}>
                  {/* end: en la página de ejercicios, la página actual es esa y no el subtema. */}
                  <NavLink to={`/${capitulo.slug}/${tema.slug}`} end onClick={alElegir}>
                    {capitulo.numero}.{i + 1}. {tema.titulo}
                  </NavLink>
                  {tema.Ejercicios && (
                    <NavLink to={`/${capitulo.slug}/${tema.slug}/ejercicios`} className="indice__ejercicios" onClick={alElegir}>
                      Más ejercicios<span className="sr-only"> del {capitulo.numero}.{i + 1}</span>
                    </NavLink>
                  )}
                </li>
              ))}
            </ul>
          </li>
        )
      })}
    </ul>
  )
}
