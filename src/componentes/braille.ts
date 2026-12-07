/**
 * Utilidades para representar signos braille.
 *
 * Un signo se escribe como la lista de sus puntos: "145" = puntos 1, 4 y 5.
 * Una secuencia de signos se separa con espacios: "145 15".
 * El guion bajo "_" representa una celda vacía (espacio en blanco).
 */

export const CELDA_VACIA = '_'

/** Convierte "145" en ⠙ (bloque Unicode de patrones braille, U+2800). */
export function aUnicode(puntos: string): string {
  if (puntos === CELDA_VACIA) return '⠀'
  let codigo = 0x2800
  for (const p of new Set(puntos)) {
    const n = Number(p)
    if (!Number.isInteger(n) || n < 1 || n > 6) {
      throw new Error(`Signo braille inválido: "${puntos}". Use solo los puntos 1 a 6.`)
    }
    codigo += 1 << (n - 1)
  }
  return String.fromCodePoint(codigo)
}

/** Separa una secuencia "145 15 _ 1456" en sus signos. */
export function separarSignos(secuencia: string): string[] {
  return secuencia.trim().split(/\s+/).filter(Boolean)
}

/**
 * Los puntos en relieve de un signo, validados: "145" -> {"1","4","5"}.
 * La celda vacía "_" no tiene ninguno.
 */
export function puntosEnRelieve(puntos: string): Set<string> {
  if (puntos === CELDA_VACIA) return new Set()
  aUnicode(puntos) // valida que solo haya puntos del 1 al 6
  return new Set(puntos)
}

/** Los puntos ordenados: "541" -> ["1","4","5"]. */
export function ordenarPuntos(puntos: string): string[] {
  return [...new Set(puntos)].sort()
}

/**
 * Texto que lee el lector de pantalla para un signo.
 * Toda la forma de leer los signos del sitio se decide aquí, así se puede
 * ajustar en un solo lugar después de probar con usuarios.
 *   "145" -> "puntos 1 4 5"     "3" -> "punto 3"     "_" -> "espacio"
 */
export function describirSigno(puntos: string): string {
  if (puntos === CELDA_VACIA) return 'espacio'
  const lista = ordenarPuntos(puntos)
  return `${lista.length === 1 ? 'punto' : 'puntos'} ${lista.join(' ')}`
}

/**
 * Solo los números, para mostrar visualmente debajo del dibujo: "145" -> "145".
 * Van juntos, sin espacios, para que la etiqueta no sea más ancha que la celda
 * y las celdas puedan ir pegadas.
 */
export function numerosSigno(puntos: string): string {
  return puntos === CELDA_VACIA ? 'vacío' : ordenarPuntos(puntos).join('')
}
