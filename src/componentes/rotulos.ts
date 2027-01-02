import { CELDA_VACIA } from './braille'

/**
 * Dice qué es cada signo de una transcripción musical, para señalarlo debajo de las celdas:
 *   "3456 145 256" -> "compás de 4/4"     "5" -> "4.ª octava"     "1456" -> "do"
 * Solo sirve para música: en un texto, los mismos signos son letras.
 */

export type TipoGrupo = 'compas' | 'clave' | 'octava' | 'separador' | 'puntillo' | 'barra' | 'nota' | 'silencio' | 'vacia' | 'otro'

/** Uno o varios signos que juntos significan una sola cosa. */
export interface Grupo {
  tipo: TipoGrupo
  signos: string[]
  /** Qué es, en uno o dos renglones cortos: no puede ser mucho más ancho que sus celdas. */
  rotulo: string[]
}

// Las notas sin los puntos 3 y 6, que indican la figura.
const NOTAS: Record<string, string> = { '145': 'do', '15': 're', '124': 'mi', '1245': 'fa', '125': 'sol', '24': 'la', '245': 'si' }
const SILENCIOS = new Set(['134', '136', '1236', '1346'])
const OCTAVAS: Record<string, string> = { '4': '1.ª', '45': '2.ª', '456': '3.ª', '5': '4.ª', '46': '5.ª', '56': '6.ª', '6': '7.ª' }
// Las claves tienen tres signos: 345, el que dice cuál es y 123.
const CLAVES: Record<string, string> = { '34': 'sol', '3456': 'fa', '346': 'do' }
// En la indicación de compás, el número de arriba va en su posición normal y el de abajo, en la parte baja de la celda.
const ARRIBA: Record<string, string> = { '1': '1', '12': '2', '14': '3', '145': '4', '15': '5', '124': '6', '1245': '7', '125': '8', '24': '9', '245': '0' }
const ABAJO: Record<string, string> = { '2': '1', '23': '2', '25': '3', '256': '4', '26': '5', '235': '6', '2356': '7', '236': '8', '35': '9', '356': '0' }

/** Lee desde la posición i el grupo que empieza ahí. */
function leerGrupo(signos: string[], i: number, anterior?: TipoGrupo): Grupo {
  const s = signos[i]
  const grupo = (tipo: TipoGrupo, cuantos: number, ...rotulo: string[]): Grupo => ({ tipo, signos: signos.slice(i, i + cuantos), rotulo })
  const sigue = (...esperados: string[]) => esperados.every((e, k) => signos[i + 1 + k] === e)

  if (s === CELDA_VACIA) return grupo('vacia', 1)

  if (s === '3456') {
    let j = i + 1
    let numero = ''
    let figura = ''
    while (ARRIBA[signos[j]]) numero += ARRIBA[signos[j++]]
    while (ABAJO[signos[j]]) figura += ABAJO[signos[j++]]
    if (numero && figura) return grupo('compas', j - i, `compás de ${numero}/${figura}`)
  }

  const clave = CLAVES[signos[i + 1]]
  if (s === '345' && clave && signos[i + 2] === '123') return grupo('clave', 3, `clave de ${clave}`)

  if (s === '126' && sigue('13')) return grupo('barra', 2, 'barra final')
  // Antes que las octavas: los signos de valor mayor y menor empiezan igual que la 2.ª y la 7.ª.
  if (s === '45' && sigue('126', '2')) return grupo('barra', 3, 'valor mayor')
  if (s === '6' && sigue('126', '2')) return grupo('barra', 3, 'valor menor')
  if (s === '126' && sigue('2')) return grupo('barra', 2, 'separación', 'de valores')

  // Dos signos de octava seguidos (pasajes con 8va): "octava" entero no entra dos veces.
  if (OCTAVAS[s]) return grupo('octava', 1, OCTAVAS[s], anterior === 'octava' || OCTAVAS[signos[i + 1]] ? 'oct.' : 'octava')

  // El punto 3 solo significa algo según lo que tenga antes.
  if (s === '3' && anterior === 'clave') return grupo('separador', 1, 'punto', '3')
  if (s === '3' && (anterior === 'nota' || anterior === 'silencio')) return sigue('3') ? grupo('puntillo', 2, 'doble', 'puntillo') : grupo('puntillo', 1, 'punti-', 'llo')

  if (SILENCIOS.has(s)) return grupo('silencio', 1, 'silen-', 'cio')
  const nota = NOTAS[s.replace(/[36]/g, '')]
  if (nota) return grupo('nota', 1, nota)

  return grupo('otro', 1)
}

/**
 * Agrupa los signos y reúne los que no conviene separar al final de un renglón: el signo de octava
 * va con su nota, el puntillo con la nota que alarga, y el punto 3 con su clave.
 */
export function agruparSignos(signos: string[]): Grupo[][] {
  const bloques: Grupo[][] = []
  let anterior: TipoGrupo | undefined
  for (let i = 0; i < signos.length; ) {
    const grupo = leerGrupo(signos, i, anterior)
    const unido = anterior === 'octava' || grupo.tipo === 'puntillo' || grupo.tipo === 'separador'
    if (unido && bloques.length > 0) bloques[bloques.length - 1].push(grupo)
    else bloques.push([grupo])
    anterior = grupo.tipo
    i += grupo.signos.length
  }
  return bloques
}
