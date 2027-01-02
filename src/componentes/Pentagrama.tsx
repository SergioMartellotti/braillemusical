import { Pendiente } from './Pendiente'

// Todas las imágenes de src/imagenes, por nombre de archivo sin extensión:
// "manual-1-4" -> URL final del archivo (al compilar, Vite le cambia el nombre).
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
const medidas = (nombre: string) => __MEDIDAS_IMAGENES__[nombre]

interface PentagramaProps {
  /** Nombre del archivo en src/imagenes, sin extensión: "manual-1-4". */
  imagen: string
  /** Texto alternativo, corto: "Pentagrama que muestra do y mi negras de la cuarta octava". */
  alt: string
  /** Para las imágenes de pocas notas: no se estira a todo el ancho. */
  chico?: boolean
}

/**
 * La imagen de un pentagrama.
 * - Si existe otra con el mismo nombre terminado en "-movil" (el pentagrama partido en varias
 *   líneas), se muestra esa en pantallas angostas.
 * - Si no se encuentra el archivo, se muestra un <Pendiente>.
 */
export function Pentagrama({ imagen, alt, chico = false }: PentagramaProps) {
  const url = IMAGENES[imagen]
  const urlMovil = IMAGENES[`${imagen}-movil`]
  if (!url) return <Pendiente>no se encontró la imagen "{imagen}" en src/imagenes. Revisar el nombre del archivo.</Pendiente>

  return (
    // <picture>: el navegador descarga solo la imagen que corresponde al ancho de la pantalla.
    // El corte está en em: con zoom grande en la computadora también se usa la de celular.
    <picture>
      {urlMovil && <source media="(max-width: 40em)" srcSet={urlMovil} {...medidas(`${imagen}-movil`)} />}
      <img
        className={chico ? 'pentagrama pentagrama--chico' : 'pentagrama'}
        src={url}
        {...medidas(imagen)}
        alt={alt}
        loading="lazy"
      />
    </picture>
  )
}
