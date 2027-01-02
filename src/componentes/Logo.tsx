import { COMPLETO, SIMPLE } from './trazosLogo'

/**
 * El logo: una celda braille de seis puntos dibujada como una huella digital.
 * Va oculto para el lector de pantalla, porque el nombre del sitio está siempre escrito al lado.
 */
export function Logo({ completo = false, className }: { completo?: boolean; className: string }) {
  const { caja, lineas, trazo, puntos, radio } = completo ? COMPLETO : SIMPLE
  return (
    <svg className={`logo ${className}`} viewBox={caja} aria-hidden="true" focusable="false">
      <path d={lineas} fill="none" stroke="currentColor" strokeWidth={trazo} strokeLinecap="round" />
      {puntos.map(([x, y]) => <circle key={`${x} ${y}`} cx={x} cy={y} r={radio} fill="currentColor" />)}
    </svg>
  )
}
