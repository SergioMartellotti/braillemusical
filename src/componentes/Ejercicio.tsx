import { useId, useRef, useState, type KeyboardEvent } from 'react'
import { describirSigno, ordenarPuntos } from './braille'
import { DibujoSigno, Signos } from './Signos'

export interface PreguntaEjercicio {
  /** Lo que hay que escribir, tal como se lee: "Do negra con puntillo". */
  etiqueta: string
  /** Los signos de la respuesta correcta, separados por espacios: "145" o "1456 3". */
  respuesta: string
}

interface EjercicioProps {
  /** La consigna, visible arriba del ejercicio. */
  consigna: string
  preguntas: PreguntaEjercicio[]
}

type Modo = 'numeros' | 'perkins'
type Tipo = 'correcto' | 'incorrecto' | 'vacio' | 'invalido'
interface Estado {
  tipo: Tipo
  texto: string
}

const MODOS: { valor: Modo; nombre: string; ayuda: string }[] = [
  {
    valor: 'numeros',
    nombre: 'Escribir los números de los puntos',
    ayuda:
      'En cada campo, escribir los números de los puntos de cada signo, juntos (por ejemplo 145). Si la respuesta tiene varios signos, separarlos con un espacio, un punto o una coma (por ejemplo 1456 3, o 1456.3 en el teclado numérico del celular). Funciona en cualquier dispositivo.',
  },
  {
    valor: 'perkins',
    nombre: 'Teclado tipo Perkins (F D S J K L)',
    ayuda:
      'Requiere teclado físico. Mantener presionadas a la vez las teclas de los puntos y soltarlas: F es el punto 1, D el 2, S el 3, J el 4, K el 5 y L el 6. Cada vez que se sueltan las teclas se agrega un signo. Retroceso borra el último signo.',
  },
]

// Teclas tipo Perkins, por posición física (sirve con cualquier distribución de teclado).
const TECLAS: Record<string, string> = { KeyF: '1', KeyD: '2', KeyS: '3', KeyJ: '4', KeyK: '5', KeyL: '6' }

const CLAVE_MODO = 'braillemusical:modo-ejercicio'

function leerModo(): Modo {
  try {
    if (localStorage.getItem(CLAVE_MODO) === 'perkins') return 'perkins'
  } catch {
    // Sin almacenamiento disponible: se usa el modo por defecto.
  }
  return 'numeros'
}

/**
 * Separa una respuesta en signos: "1456 3" -> ["1456", "3"]; "541" -> ["145"].
 * Los signos se separan con espacios, y también con punto, coma, guion o barra: el teclado
 * numérico del celular no tiene barra espaciadora, pero sí punto o coma.
 * Devuelve null si algún signo tiene algo que no sea un punto del 1 al 6.
 */
function parsear(texto: string): string[] | null {
  const signos = texto.split(/[\s.,/-]+/).filter(Boolean)
  if (signos.some((s) => !/^[1-6]+$/.test(s))) return null
  return signos.map((s) => ordenarPuntos(s).join(''))
}

/** Compara la respuesta con la correcta y arma el texto que se muestra y se lee. */
function evaluar(texto: string, correcta: string): Estado {
  const r = parsear(texto)
  const c = parsear(correcta) ?? []
  if (r === null) return { tipo: 'invalido', texto: 'Usar solo números del 1 al 6, y un espacio o un punto entre signos.' }
  if (r.length === 0) return { tipo: 'vacio', texto: 'Sin responder.' }
  if (r.length === c.length && r.every((s, k) => s === c[k])) return { tipo: 'correcto', texto: 'Correcto.' }
  if (c.length === 1) return { tipo: 'incorrecto', texto: 'Incorrecto.' }
  if (r.length < c.length) return { tipo: 'incorrecto', texto: 'Faltan signos.' }
  if (r.length > c.length) return { tipo: 'incorrecto', texto: 'Sobran signos.' }
  const k = r.findIndex((s, j) => s !== c[j])
  return { tipo: 'incorrecto', texto: `Revisar el signo ${k + 1}.` }
}

/**
 * Ejercicio con autocorrección: escribir en braille. Cada respuesta puede tener uno o varios signos.
 * - Dos formas de responder (números de puntos o teclado tipo Perkins); la elegida se recuerda.
 * - Cada pregunta se resuelve por separado: su botón "Comprobar" (o Intro en el campo) la corrige,
 *   y "Ver respuesta" (un <details> nativo) muestra la solución de esa pregunta sola.
 * - Al final, "Comprobar todas" da un resumen y "Borrar respuestas" deja todo en blanco.
 * - Los resultados se anuncian en una única región aria-live y, además, quedan escritos junto a
 *   cada pregunta y asociados a su campo (aria-describedby).
 */
export function Ejercicio({ consigna, preguntas }: EjercicioProps) {
  const id = useId()
  const [modo, setModo] = useState<Modo>(leerModo)
  const [respuestas, setRespuestas] = useState<string[]>(() => preguntas.map(() => ''))
  const [estados, setEstados] = useState<(Estado | null)[]>(() => preguntas.map(() => null))
  // Para cerrar todos los "Ver respuesta" al borrar: cambiar la clave vuelve a crear los <details>.
  const [ronda, setRonda] = useState(0)
  const [anuncio, setAnuncio] = useState('')
  const alternar = useRef(false)
  const acordes = useRef(new Map<number, { pulsadas: Set<string>; puntos: Set<string> }>())

  const ayudaModo = MODOS.find((m) => m.valor === modo)!.ayuda

  function anunciar(texto: string) {
    // Un espacio invisible que alterna obliga a repetir el anuncio aunque el texto sea igual.
    alternar.current = !alternar.current
    setAnuncio(texto + (alternar.current ? ' ' : ''))
  }

  function elegirModo(m: Modo) {
    setModo(m)
    try {
      localStorage.setItem(CLAVE_MODO, m)
    } catch {
      // No pasa nada si no se puede guardar.
    }
  }

  function cambiar(i: number, valor: string) {
    setRespuestas((r) => r.map((v, j) => (j === i ? valor : v)))
    setEstados((e) => e.map((v, j) => (j === i ? null : v)))
  }

  function acorde(i: number) {
    let a = acordes.current.get(i)
    if (!a) {
      a = { pulsadas: new Set(), puntos: new Set() }
      acordes.current.set(i, a)
    }
    return a
  }

  function teclaAbajo(i: number, e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') {
      e.preventDefault()
      comprobarUna(i)
      return
    }
    if (modo !== 'perkins' || e.ctrlKey || e.altKey || e.metaKey) return
    const punto = TECLAS[e.code]
    if (punto) {
      e.preventDefault()
      if (e.repeat) return
      const a = acorde(i)
      a.pulsadas.add(e.code)
      a.puntos.add(punto)
      return
    }
    if (e.key === 'Backspace' || e.key === 'Delete') {
      e.preventDefault()
      const signos = parsear(respuestas[i]) ?? []
      const borrado = signos.pop()
      cambiar(i, signos.join(' '))
      anunciar(borrado ? `Borrado: ${describirSigno(borrado)}.` : 'No hay signos para borrar.')
      return
    }
    // Cualquier otro carácter no se escribe; Tab, flechas, etc. funcionan normalmente.
    if (e.key.length === 1) e.preventDefault()
  }

  function teclaArriba(i: number, e: KeyboardEvent<HTMLInputElement>) {
    if (modo !== 'perkins' || !TECLAS[e.code]) return
    e.preventDefault()
    const a = acorde(i)
    a.pulsadas.delete(e.code)
    if (a.pulsadas.size === 0 && a.puntos.size > 0) {
      const signo = ordenarPuntos([...a.puntos].join('')).join('')
      a.puntos.clear()
      const signos = [...(parsear(respuestas[i]) ?? []), signo]
      cambiar(i, signos.join(' '))
      anunciar(describirSigno(signo) + '.')
    }
  }

  function comprobarUna(i: number) {
    const estado = evaluar(respuestas[i], preguntas[i].respuesta)
    setEstados((e) => e.map((v, j) => (j === i ? estado : v)))
    anunciar(`${preguntas[i].etiqueta}: ${estado.texto}`)
  }

  function comprobarTodas() {
    const nuevos = preguntas.map((p, i) => evaluar(respuestas[i], p.respuesta))
    setEstados(nuevos)
    const bien = nuevos.filter((e) => e.tipo === 'correcto').length
    const revisar = preguntas.filter((_, i) => nuevos[i].tipo !== 'correcto').map((p) => p.etiqueta)
    anunciar(
      bien === preguntas.length
        ? `${bien} de ${preguntas.length} correctas. ¡Todas bien!`
        : `${bien} de ${preguntas.length} correctas. Para revisar: ${revisar.join(', ')}.`,
    )
  }

  function borrar() {
    setRespuestas(preguntas.map(() => ''))
    setEstados(preguntas.map(() => null))
    setRonda((r) => r + 1)
    acordes.current.clear()
    anunciar('Respuestas borradas.')
  }

  // Ancho del campo: suficiente para la respuesta más larga del ejercicio.
  const largoMaximo = Math.max(...preguntas.map((p) => p.respuesta.length))
  const anchoCampo = `max(5.5rem, calc(${largoMaximo + 2}ch + 1.6rem))`
  // Ancho de las etiquetas: el de la más larga, para que todos los campos queden alineados.
  const largoEtiqueta = Math.max(...preguntas.map((p) => p.etiqueta.length))
  const anchoEtiqueta = `min(100%, max(8rem, ${Math.ceil(largoEtiqueta * 0.9)}ch))`
  // Lugar para el dibujo: tantas celdas como la respuesta más larga, así todo queda alineado.
  const maxSignos = Math.max(...preguntas.map((p) => (parsear(p.respuesta) ?? []).length))
  const anchoDibujo = `${maxSignos * 1.6 + (maxSignos - 1) * 0.3}rem`
  // Con respuestas largas (compases), la etiqueta va arriba y el campo debajo.
  const apilado = maxSignos > 3

  return (
    <div className="ejercicio">
      <p className="ejercicio__consigna">{consigna}</p>

      <fieldset className="ejercicio__modos">
        <legend>Forma de responder</legend>
        <div className="ejercicio__modos-opciones">
          {MODOS.map((m) => (
            <label key={m.valor} className="ejercicio__modo">
              <input type="radio" name={`${id}-modo`} value={m.valor} checked={modo === m.valor} onChange={() => elegirModo(m.valor)} />
              {m.nombre}
            </label>
          ))}
        </div>
        <p id={`${id}-ayuda`} className="ejercicio__ayuda">
          {ayudaModo} Para corregir una respuesta, usar su botón Comprobar o pulsar Intro en el campo.
        </p>
      </fieldset>

      <ol className={apilado ? 'ejercicio__preguntas ejercicio__preguntas--apiladas' : 'ejercicio__preguntas'}>
        {preguntas.map((p, i) => {
          const valor = respuestas[i]
          const estado = estados[i]
          const idCampo = `${id}-p${i}`
          const idEstado = `${id}-e${i}`
          const signos = parsear(valor) ?? []
          const claseEstado = estado ? (estado.tipo === 'correcto' ? 'bien' : 'mal') : ''

          return (
            <li key={i} className={`ejercicio__pregunta${claseEstado ? ` ejercicio__pregunta--${claseEstado}` : ''}`}>
              <div className="ejercicio__fila">
                <label htmlFor={idCampo} className="ejercicio__etiqueta" style={apilado ? undefined : { flexBasis: anchoEtiqueta }}>
                  {p.etiqueta}
                </label>
                <input
                  id={idCampo}
                  className="ejercicio__campo"
                  style={{ width: anchoCampo }}
                  type="text"
                  // Celular: teclado numérico. Si la respuesta tiene varios signos, el teclado "decimal",
                  // que además trae punto o coma para separarlos. En modo Perkins, sin teclado en pantalla.
                  inputMode={modo === 'perkins' ? 'none' : maxSignos > 1 ? 'decimal' : 'numeric'}
                  enterKeyHint="done"
                  autoComplete="off"
                  spellCheck={false}
                  value={valor}
                  aria-invalid={estado?.tipo === 'incorrecto' || estado?.tipo === 'invalido' ? true : undefined}
                  // La explicación del modo se lee solo en el primer campo: repetirla en cada uno cansa.
                  // En todos, después de comprobar, se lee el resultado de esa respuesta.
                  aria-describedby={[i === 0 ? `${id}-ayuda` : '', estado ? idEstado : ''].filter(Boolean).join(' ') || undefined}
                  onChange={(e) => {
                    if (modo === 'numeros') cambiar(i, e.target.value)
                  }}
                  onKeyDown={(e) => teclaAbajo(i, e)}
                  onKeyUp={(e) => teclaArriba(i, e)}
                  onBlur={() => acordes.current.delete(i)}
                />
                <span className="ejercicio__dibujo" style={apilado ? undefined : { minWidth: `min(100%, ${anchoDibujo})` }} aria-hidden="true">
                  {signos.length > 0 ? signos.map((s, k) => <DibujoSigno key={k} puntos={s} />) : <DibujoSigno puntos="_" />}
                </span>
                <button type="button" className="boton boton--chico" onClick={() => comprobarUna(i)}>
                  Comprobar<span className="sr-only"> {p.etiqueta}</span>
                </button>
                {estado && (
                  <span id={idEstado} className={`ejercicio__estado ejercicio__estado--${claseEstado}`}>
                    <svg className="ejercicio__icono" viewBox="0 0 20 20" aria-hidden="true" focusable="false">
                      {estado.tipo === 'correcto' ? (
                        <path d="M4 10.5l4 4 8-9" />
                      ) : (
                        <path d="M5 5l10 10M15 5L5 15" />
                      )}
                    </svg>
                    {estado.texto}
                  </span>
                )}
              </div>
              <details key={ronda} className="ejercicio__ver">
                <summary>
                  Ver respuesta<span className="sr-only"> de {p.etiqueta}</span>
                </summary>
                <p className="ejercicio__solucion">
                  <span className="ejercicio__solucion-rotulo">Respuesta:</span> <Signos puntos={p.respuesta} mostrarPuntos />
                </p>
              </details>
            </li>
          )
        })}
      </ol>

      <div className="ejercicio__acciones">
        <button type="button" className="boton boton--principal" onClick={comprobarTodas}>Comprobar todas</button>
        <button type="button" className="boton" onClick={borrar}>Borrar respuestas</button>
      </div>

      <p className="ejercicio__resultado" role="status">{anuncio}</p>
    </div>
  )
}
