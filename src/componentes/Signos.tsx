import { aUnicode, CELDA_VACIA, describirSigno, numerosSigno, separarSignos } from './braille'

interface SignosProps {
  /** Uno o más signos: "145" o "1456 156 _ 126 13". "_" = celda vacía. */
  puntos: string
  /** Muestra visualmente los números de puntos debajo de cada signo. */
  mostrarPuntos?: boolean
}

/**
 * Muestra signos braille.
 * - Visualmente: el carácter braille Unicode (oculto para lectores de pantalla).
 * - Para lectores de pantalla y líneas braille: el texto "puntos 1 4 5".
 *   Varios signos se separan con coma, lo que produce una pausa al leer.
 */
export function Signos({ puntos, mostrarPuntos = false }: SignosProps) {
  const signos = separarSignos(puntos)

  if (!mostrarPuntos) {
    return (
      <span className="signos">
        <span className="signos__braille" aria-hidden="true">
          {signos.map(aUnicode).join('')}
        </span>
        <span className="sr-only">{signos.map(describirSigno).join(', ')}</span>
      </span>
    )
  }

  return (
    <span className="signos signos--con-puntos">
      {signos.map((s, i) => (
        <span key={i} className={s === CELDA_VACIA ? 'signo signo--vacio' : 'signo'}>
          <span className="signos__braille" aria-hidden="true">{aUnicode(s)}</span>
          <span className="signo__numeros" aria-hidden="true">{numerosSigno(s)}</span>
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
