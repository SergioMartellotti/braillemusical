import { CELDA_VACIA, describirSigno, numerosSigno, puntosEnRelieve, separarSignos } from './braille'

interface SignosProps {
  /** Uno o más signos: "145" o "1456 156 _ 126 13". "_" = celda vacía. */
  puntos: string
  /** Muestra visualmente los números de puntos debajo de cada signo. */
  mostrarPuntos?: boolean
}

// Posición (x, y) de cada punto en el dibujo, dentro de un viewBox de 12 × 18.
const POSICIONES: [string, number, number][] = [
  ['1', 3, 3], ['2', 3, 9], ['3', 3, 15],
  ['4', 9, 3], ['5', 9, 9], ['6', 9, 15],
]

/**
 * Dibujo de un signo, del tamaño del texto: los puntos en relieve son grandes
 * y los que no van se marcan con un punto chico, como en el manual y las clases.
 * Es decorativo: lo que lee el lector de pantalla está en el texto oculto.
 */
export function DibujoSigno({ puntos }: { puntos: string }) {
  const relieve = puntosEnRelieve(puntos)
  return (
    <svg className="signo__dibujo" viewBox="0 0 12 18" aria-hidden="true" focusable="false">
      {POSICIONES.map(([n, x, y]) =>
        relieve.has(n) ? (
          <circle key={n} cx={x} cy={y} r="2.3" className="signo__punto" />
        ) : (
          <circle key={n} cx={x} cy={y} r="0.8" className="signo__punto signo__punto--sin-relieve" />
        ),
      )}
    </svg>
  )
}

/**
 * Muestra signos braille.
 * - Visualmente: un dibujo de cada celda (oculto para lectores de pantalla).
 * - Para lectores de pantalla y líneas braille: el texto "puntos 1 4 5".
 *   Varios signos se separan con coma, lo que produce una pausa al leer.
 */
export function Signos({ puntos, mostrarPuntos = false }: SignosProps) {
  const signos = separarSignos(puntos)

  if (!mostrarPuntos) {
    return (
      <span className="signos">
        <span className="signos__dibujos" aria-hidden="true">
          {signos.map((s, i) => <DibujoSigno key={i} puntos={s} />)}
        </span>
        <span className="sr-only">{signos.map(describirSigno).join(', ')}</span>
      </span>
    )
  }

  return (
    <span className="signos signos--con-puntos">
      {signos.map((s, i) => (
        <span key={i} className={s === CELDA_VACIA ? 'signo signo--vacio' : 'signo'}>
          <DibujoSigno puntos={s} />
          <span
            className={s !== CELDA_VACIA && puntosEnRelieve(s).size >= 4 ? 'signo__numeros signo__numeros--largo' : 'signo__numeros'}
            aria-hidden="true"
          >
            {numerosSigno(s)}
          </span>
          <span className="sr-only">
            {describirSigno(s)}
            {i < signos.length - 1 ? ', ' : ''}
          </span>
        </span>
      ))}
    </span>
  )
}

/** Atajo para un solo signo, pensado para usar dentro de un párrafo. */
export function Signo(props: SignosProps) {
  return <Signos {...props} />
}
