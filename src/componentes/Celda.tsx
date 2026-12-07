import { describirSigno, ordenarPuntos } from './braille'

// Posición (columna, fila) de cada punto dentro de la celda.
const POSICIONES: Record<string, [number, number]> = {
  '1': [0, 0], '2': [0, 1], '3': [0, 2],
  '4': [1, 0], '5': [1, 1], '6': [1, 2],
}

interface CeldaProps {
  /** Puntos en relieve. Vacío = celda vacía (solo se ven las posiciones). */
  puntos?: string
  /** Escribe el número de cada posición dentro del punto. */
  numerar?: boolean
  /** Texto visible debajo de la celda. Por defecto, la descripción de los puntos. */
  leyenda?: string
}

/**
 * Celda braille ampliada, con las 6 posiciones visibles (llenas o vacías).
 * Pensada para explicar la forma de un signo. El dibujo es decorativo:
 * la información está en la leyenda, que es texto real.
 */
export function Celda({ puntos = '', numerar = false, leyenda }: CeldaProps) {
  const activos = new Set(ordenarPuntos(puntos))
  const texto = leyenda ?? (puntos ? describirSigno(puntos) : 'celda vacía')

  return (
    <figure className="celda">
      <svg viewBox="0 0 100 140" aria-hidden="true" focusable="false" className="celda__dibujo">
        <rect x="2" y="2" width="96" height="136" rx="10" className="celda__marco" />
        {Object.entries(POSICIONES).map(([n, [col, fila]]) => {
          const cx = 30 + col * 40
          const cy = 30 + fila * 40
          const lleno = activos.has(n)
          return (
            <g key={n}>
              <circle cx={cx} cy={cy} r="14" className={lleno ? 'celda__punto celda__punto--lleno' : 'celda__punto'} />
              {numerar && (
                <text x={cx} y={cy} className={lleno ? 'celda__num celda__num--lleno' : 'celda__num'}>
                  {n}
                </text>
              )}
            </g>
          )
        })}
      </svg>
      <figcaption>{texto}</figcaption>
    </figure>
  )
}
