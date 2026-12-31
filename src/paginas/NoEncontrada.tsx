import { Link } from 'react-router-dom'
import { Signos } from '../componentes/Signos'
import { TarjetasTemas } from '../componentes/TarjetasTemas'
import { usePagina } from '../componentes/usePagina'

/** Página de error 404. Primero, cómo seguir; después, el 404 en braille, que además son tres notas. */
export function NoEncontrada() {
  const h1 = usePagina('Página no encontrada')
  return (
    <article>
      <h1 ref={h1} tabIndex={-1}>Página no encontrada</h1>
      <p className="bajada">
        Esta dirección no existe en BrailleMusical. Puede que el enlace esté incompleto o que la página haya cambiado de lugar.
      </p>
      <p><Link to="/" className="boton">Ir al inicio</Link></p>
      <div className="error-404">
        <p>
          El número de este error, 404, se escribe en braille con estos cuatro signos. En música, los tres últimos son do,
          si y do en corcheas. El porqué está en <Link to="/fundamentos-del-braille/un-signo-varios-significados">Un signo, varios significados</Link>.
        </p>
        {/* Los signos van después de la frase: con lector, primero se escucha qué son. */}
        <p className="error-404__signos"><Signos puntos="3456 145 245 145" mostrarPuntos /></p>
      </div>
      <TarjetasTemas />
    </article>
  )
}
