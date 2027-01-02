import { Children, type ReactNode } from 'react'
import { Signos } from './Signos'
import { Pendiente } from './Pendiente'
import { Pentagrama } from './Pentagrama'

interface PartituraProps {
  /** Nombre del archivo en src/imagenes, sin extensión: "manual-1-4". */
  imagen?: string
  /** Título visible del ejemplo: "Ejemplo 1-4 del manual". */
  titulo: string
  /** Transcripción braille, con el mismo formato que <Signos>: "1345 _ 126 2". */
  braille?: string
  /** La descripción en palabras del pentagrama (la escribe Sergio). */
  children?: ReactNode
}

/**
 * Un pentagrama con su descripción en palabras y su transcripción braille, con cada signo señalado.
 * - La descripción es texto visible para todos: así no hace falta un texto
 *   alternativo largo y se mantiene en un solo lugar.
 * - El texto alternativo de la imagen es solo "Pentagrama": el título se acaba de leer, justo antes,
 *   y la descripción viene justo después.
 * - Si falta la imagen, la descripción o el braille, se muestra un <Pendiente>.
 */
export function Partitura({ imagen, titulo, braille, children }: PartituraProps) {
  const tieneDescripcion = Children.count(children) > 0

  return (
    <div className="ejemplo partitura">
      <h3>{titulo}</h3>

      {imagen ? <Pentagrama imagen={imagen} alt="Pentagrama" /> : <Pendiente>falta la imagen del pentagrama.</Pendiente>}

      {tieneDescripcion ? (
        <div className="partitura__descripcion">{children}</div>
      ) : (
        <Pendiente>falta la descripción en palabras del pentagrama.</Pendiente>
      )}

      {braille ? (
        <p className="partitura__braille">
          <strong>En braille:</strong> <Signos puntos={braille} rotulos />
        </p>
      ) : (
        <Pendiente>falta la transcripción braille.</Pendiente>
      )}
    </div>
  )
}
