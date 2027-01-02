import { usePagina } from '../componentes/usePagina'
import { EnEstaPagina } from '../componentes/EnEstaPagina'
import Texto from '../contenido/00-inicio/privacidad.mdx'

export function Privacidad() {
  const h1 = usePagina('Política de privacidad')
  return (
    <article>
      <h1 ref={h1} tabIndex={-1}>Política de privacidad</h1>
      <p className="bajada">BrailleMusical no usa cookies, no muestra publicidad y no pide registrarse.</p>
      <EnEstaPagina contenedorId="cuerpo-privacidad" clave="privacidad" />
      <div id="cuerpo-privacidad" className="cuerpo">
        <Texto />
      </div>
    </article>
  )
}
