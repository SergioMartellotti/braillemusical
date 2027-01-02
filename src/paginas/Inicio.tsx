import { usePagina } from '../componentes/usePagina'
import { EnEstaPagina } from '../componentes/EnEstaPagina'
import { TarjetasTemas } from '../componentes/TarjetasTemas'
import { Logo } from '../componentes/Logo'
import ComoUsar from '../contenido/00-inicio/como-usar.mdx'

export function Inicio() {
  const h1 = usePagina('BrailleMusical')
  return (
    <article>
      <div className="portada">
        <div>
          <h1 ref={h1} tabIndex={-1}>BrailleMusical</h1>
          {/* Lo primero que lee quien entra: qué es esto y con qué finalidad existe el sitio. */}
          <p className="lema">La música también se escribe en braille.</p>
          <p className="bajada">
            Este sitio existe para divulgarlo, explicar cómo se hace y facilitar el aprendizaje a cualquier persona interesada.
          </p>
        </div>
        <Logo completo className="portada__logo" />
      </div>
      <p className="en-construccion"><strong>Sitio en construcción.</strong> Próximamente habrá nuevos temas.</p>
      <TarjetasTemas />
      <EnEstaPagina contenedorId="cuerpo-inicio" clave="inicio" titulo="Cómo usar este sitio" />
      <div id="cuerpo-inicio" className="cuerpo">
        <ComoUsar />
      </div>
    </article>
  )
}
