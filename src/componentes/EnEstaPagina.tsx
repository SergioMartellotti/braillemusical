import { useLayoutEffect, useState } from 'react'

interface Seccion { id: string; texto: string }

interface EnEstaPaginaProps {
  contenedorId: string
  clave: string
  titulo?: string
  minimo?: number
}

/**
 * Mini índice "En esta página", armado con los subtítulos (h2) del contenido.
 * Solo aparece si la página tiene al menos dos secciones (o las que diga `minimo`).
 */
export function EnEstaPagina({ contenedorId, clave, titulo = 'En esta página', minimo = 2 }: EnEstaPaginaProps) {
  const [secciones, setSecciones] = useState<Seccion[]>([])

  // useLayoutEffect: la lista se arma antes de que la página se vea, para que el texto no salte.
  useLayoutEffect(() => {
    const contenedor = document.getElementById(contenedorId)
    const h2s = contenedor ? [...contenedor.querySelectorAll('h2[id]')] : []
    // eslint-disable-next-line react-hooks/set-state-in-effect -- lee los subtítulos ya renderizados
    setSecciones(h2s.map((h) => ({ id: h.id, texto: h.textContent ?? '' })))
  }, [contenedorId, clave])

  if (secciones.length < minimo) return null

  return (
    <nav className="en-esta-pagina" aria-labelledby="en-esta-pagina-titulo">
      <h2 id="en-esta-pagina-titulo" className="en-esta-pagina__titulo">{titulo}</h2>
      <ul>
        {secciones.map((s) => (
          <li key={s.id}>
            <a href={`#${s.id}`}>{s.texto}</a>
          </li>
        ))}
      </ul>
    </nav>
  )
}
