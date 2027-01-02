import { CELDA_VACIA, describirSigno, numerosSigno, puntosEnRelieve, separarSignos } from './braille'
import { agruparSignos } from './rotulos'

interface SignosProps {
  /** Uno o más signos: "145" o "1456 156 _ 126 13". "_" = celda vacía. */
  puntos: string
  /** Muestra visualmente los números de puntos debajo de cada signo. */
  mostrarPuntos?: boolean
  /**
   * Además de los números, señala con un corchete de color y un rótulo qué es cada signo
   * (clave, signo de octava, nota…). Solo para música.
   */
  rotulos?: boolean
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

/** Un signo con los números de sus puntos debajo. */
function SignoConPuntos({ puntos }: { puntos: string }) {
  const vacio = puntos === CELDA_VACIA
  return (
    <span className={vacio ? 'signo signo--vacio' : 'signo'}>
      <DibujoSigno puntos={puntos} />
      <span className={!vacio && puntosEnRelieve(puntos).size >= 4 ? 'signo__numeros signo__numeros--largo' : 'signo__numeros'}>
        {numerosSigno(puntos)}
      </span>
    </span>
  )
}

/** Los signos con sus números y, debajo, el corchete y el rótulo que dicen qué es cada uno. */
function SignosSenalados({ signos }: { signos: string[] }) {
  return agruparSignos(signos).map((bloque, i) => (
    <span key={i} className="signos__bloque">
      {bloque.map((grupo, j) => (
        <span key={j} className={`grupo grupo--${grupo.tipo}`}>
          <span className="grupo__signos">
            {grupo.signos.map((s, k) => <SignoConPuntos key={k} puntos={s} />)}
          </span>
          {grupo.rotulo.length > 0 && (
            <span className="grupo__rotulo">
              {grupo.rotulo.map((renglon) => <span key={renglon}>{renglon}</span>)}
            </span>
          )}
        </span>
      ))}
    </span>
  ))
}

/**
 * Muestra signos braille. Hay dos versiones, y cada persona recibe una sola:
 * - Para la vista: el dibujo de cada celda y, si se piden, los números y los rótulos de colores.
 *   Está oculta para el lector de pantalla (aria-hidden), que si no leería tres veces lo mismo.
 * - Para lectores de pantalla y líneas braille: el texto "puntos 1 4 5, puntos 1 5".
 *   La coma produce una pausa al leer. Es un solo texto para todos los signos: VoiceOver,
 *   en el iPhone, se detiene en cada texto suelto, y habría que deslizar el dedo signo por signo.
 * Los rótulos no se leen: qué es cada signo ya está dicho en la descripción o en el título del ejemplo.
 */
export function Signos({ puntos, mostrarPuntos = false, rotulos = false }: SignosProps) {
  const signos = separarSignos(puntos)
  const conPuntos = mostrarPuntos || rotulos
  const clase = `${conPuntos ? 'signos--con-puntos' : 'signos__dibujos'}${rotulos ? ' signos--rotulados' : ''}`

  return (
    <span className="signos">
      <span className={clase} aria-hidden="true">
        {rotulos ? (
          <SignosSenalados signos={signos} />
        ) : (
          signos.map((s, i) => (conPuntos ? <SignoConPuntos key={i} puntos={s} /> : <DibujoSigno key={i} puntos={s} />))
        )}
      </span>
      <span className="sr-only">{signos.map(describirSigno).join(', ')}</span>
    </span>
  )
}

/** Atajo para un solo signo, pensado para usar dentro de un párrafo. */
export function Signo(props: SignosProps) {
  return <Signos {...props} />
}
