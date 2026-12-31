import { Children, type ReactNode } from 'react'
import { Signos } from './Signos'
import { Pendiente } from './Pendiente'

// Todas las imágenes de src/imagenes, por nombre de archivo sin extensión:
// "manual-1-4" -> URL final del archivo (con el prefijo correcto en GitHub Pages).
const archivos = import.meta.glob<string>('../imagenes/*.{png,jpg,jpeg,webp,svg}', {
  eager: true,
  query: '?url',
  import: 'default',
})
const IMAGENES: Record<string, string> = Object.fromEntries(
  Object.entries(archivos).map(([ruta, url]) => [ruta.replace(/^.*\//, '').replace(/\.[^.]+$/, ''), url]),
)

// Ancho y alto de cada PNG (los lee vite.config.ts): el navegador reserva el lugar y el texto
// no salta cuando la imagen termina de cargar.
const medidas = (nombre?: string) => (nombre ? __MEDIDAS_IMAGENES__[nombre] : undefined)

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
 * Un pentagrama con su descripción en palabras y su transcripción braille.
 * - Si existe una imagen con el mismo nombre terminado en "-movil" (por ejemplo
 *   clase-01-ejemplo-03-movil.png), se muestra esa en pantallas angostas.
 * - La descripción es texto visible para todos: así no hace falta un texto
 *   alternativo largo y se mantiene en un solo lugar.
 * - La imagen lleva un texto alternativo corto, para no repetir la descripción.
 * - Si falta la imagen, la descripción o el braille, se muestra un <Pendiente>.
 */
export function Partitura({ imagen, titulo, braille, children }: PartituraProps) {
  const url = imagen ? IMAGENES[imagen] : undefined
  // Versión para pantallas angostas (el pentagrama partido en varias líneas): mismo nombre + "-movil".
  const urlMovil = imagen ? IMAGENES[`${imagen}-movil`] : undefined
  const tieneDescripcion = Children.count(children) > 0

  return (
    <div className="ejemplo partitura">
      <h3>{titulo}</h3>

      {url ? (
        // <picture>: el navegador descarga solo la imagen que corresponde al ancho de la pantalla.
        // El corte está en em: con zoom grande en la computadora también se usa la de celular.
        <picture>
          {urlMovil && <source media="(max-width: 40em)" srcSet={urlMovil} {...medidas(`${imagen}-movil`)} />}
          <img className="partitura__imagen" src={url} {...medidas(imagen)} alt={`Pentagrama: ${titulo}`} loading="lazy" />
        </picture>
      ) : (
        <Pendiente>
          {imagen
            ? `no se encontró la imagen "${imagen}" en src/imagenes. Revisar el nombre del archivo.`
            : 'falta la imagen del pentagrama.'}
        </Pendiente>
      )}

      {tieneDescripcion ? (
        <div className="partitura__descripcion">{children}</div>
      ) : (
        <Pendiente>falta la descripción en palabras del pentagrama.</Pendiente>
      )}

      {braille ? (
        <p className="partitura__braille">
          <strong>En braille:</strong> <Signos puntos={braille} mostrarPuntos />
        </p>
      ) : (
        <Pendiente>falta la transcripción braille.</Pendiente>
      )}
    </div>
  )
}
