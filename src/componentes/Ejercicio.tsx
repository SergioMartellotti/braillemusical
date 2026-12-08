import { useId, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react'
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
      'En cada campo, escribir los números de los puntos de cada signo, juntos (por ejemplo 145). Si la respuesta tiene varios signos, separarlos con un espacio (por ejemplo 1456 3). Funciona en cualquier dispositivo.',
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
 * Los signos se separan con espacios (también se aceptan guion, barra o coma).
 * Devuelve null si algún signo tiene algo que no sea un punto del 1 al 6.
 */
function parsear(texto: string): string[] | null {
  const signos = texto.split(/[\s,/-]+/).filter(Boolean)
  if (signos.some((s) => !/^[1-6]+$/.test(s))) return null
  return signos.map((s) => ordenarPuntos(s).join(''))
}

/** Compara la respuesta con la correcta y arma el texto que se muestra y se lee. */
function evaluar(texto: string, correcta: string): Estado {
  const r = parsear(texto)
  const c = parsear(correcta) ?? []
  if (r === null) return { tipo: 'invalido', texto: 'Usar solo números del 1 al 6, y un espacio entre signos.' }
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
 * Dos formas de responder (números de puntos o teclado tipo Perkins); la elegida se recuerda en
 * este navegador. El resultado se anuncia en una región aria-live, y las respuestas correctas se
 * pueden mostrar en la misma fila de cada pregunta.
 */
export function Ejercicio({ consigna, preguntas }: EjercicioProps) {
  const id = useId()
  const [modo, setModo] = useState<Modo>(leerModo)
  const [respuestas, setRespuestas] = useState<string[]>(() => preguntas.map(() => ''))
  const [estados, setEstados] = useState<(Estado | null)[]>(() => preguntas.map(() => null))
  const [mostrarSolucion, setMostrarSolucion] = useState(false)
  const [anuncio, setAnuncio] = useState('')
  const alternar = useRef(false)
  const acordes = useRef(new Map<number, { pulsadas: Set<string>; puntos: Set<string> }>())

  const ayudaModo = MODOS.find((m) => m.valor === modo)!.ayuda

  function anunciar(texto: string) {
    // Un espacio invisible que alterna obliga a repetir el anuncio aunque el texto sea igual.
    alternar.current = !alternar.current
    setAnuncio(texto + (alternar.current ? ' ' : ''))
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
    if (e.ctrlKey || e.altKey || e.metaKey) return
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
    if (!TECLAS[e.code]) return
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

  function comprobar() {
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
    setMostrarSolucion(false)
    acordes.current.clear()
    anunciar('Respuestas borradas.')
  }

  function alternarSolucion() {
    const nuevo = !mostrarSolucion
    setMostrarSolucion(nuevo)
    anunciar(nuevo ? 'Se muestra la respuesta correcta junto a cada pregunta.' : 'Respuestas ocultas.')
  }

  // Ancho del campo: suficiente para la respuesta más larga del ejercicio.
  const largoMaximo = Math.max(...preguntas.map((p) => p.respuesta.length))
  const anchoCampo = `max(5.5rem, calc(${largoMaximo + 2}ch + 1.6rem))`
  // Ancho de las etiquetas: el de la más larga, para que todos los campos queden alineados.
  const largoEtiqueta = Math.max(...preguntas.map((p) => p.etiqueta.length))
  const anchoEtiqueta = `min(100%, max(8rem, ${Math.ceil(largoEtiqueta * 0.9)}ch))`
  // Lugar para el dibujo: tantas celdas como la respuesta más larga, así el resultado queda alineado.
  const maxSignos = Math.max(...preguntas.map((p) => (parsear(p.respuesta) ?? []).length))
  const anchoDibujo = `${maxSignos * 1.6 + (maxSignos - 1) * 0.3}rem`
  // Con respuestas de varios signos, "Respuesta:" queda siempre en su propio renglón debajo de la
  // pregunta (la respuesta aparece al mostrarlas), así nada se desplaza.
  const varios = maxSignos > 1
  // Con respuestas largas (compases), la etiqueta va arriba y el campo debajo, a todo el ancho.
  const apilado = maxSignos > 3

  return (
    <div className="ejercicio">
      <p className="ejercicio__consigna">{consigna}</p>

      <fieldset className="ejercicio__modos">
        <legend>Forma de responder</legend>
        {MODOS.map((m) => (
          <label key={m.valor} className="ejercicio__modo">
            <input type="radio" name={`${id}-modo`} value={m.valor} checked={modo === m.valor} onChange={() => elegirModo(m.valor)} />
            {m.nombre}
          </label>
        ))}
      </fieldset>
      <p id={`${id}-ayuda`} className="ejercicio__ayuda">{ayudaModo}</p>

      <ol className="ejercicio__preguntas">
        {preguntas.map((p, i) => {
          const valor = respuestas[i]
          const estado = estados[i]
          const idCampo = `${id}-p${i}`
          const idEstado = `${id}-e${i}`
          const signos = parsear(valor) ?? []

          return (
            <li
              key={i}
              className={apilado ? 'ejercicio__pregunta ejercicio__pregunta--apilada' : 'ejercicio__pregunta'}
              style={{ '--sangria': apilado ? '0px' : `calc(${anchoEtiqueta} + 0.9rem)` } as CSSProperties}
            >
              <label htmlFor={idCampo} className="ejercicio__etiqueta" style={apilado ? undefined : { minWidth: anchoEtiqueta }}>
                {p.etiqueta}
              </label>
              <input
                id={idCampo}
                className="ejercicio__campo"
                style={{ width: anchoCampo }}
                type="text"
                inputMode={modo === 'numeros' ? 'numeric' : 'none'}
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
                onKeyDown={modo === 'perkins' ? (e) => teclaAbajo(i, e) : undefined}
                onKeyUp={modo === 'perkins' ? (e) => teclaArriba(i, e) : undefined}
                onBlur={() => acordes.current.delete(i)}
              />
              <span className="ejercicio__dibujo" style={{ minWidth: `min(100%, ${anchoDibujo})` }} aria-hidden="true">
                {signos.length > 0 ? signos.map((s, k) => <DibujoSigno key={k} puntos={s} />) : <DibujoSigno puntos="_" />}
              </span>
              {estado && (
                <span id={idEstado} className={`ejercicio__estado ejercicio__estado--${estado.tipo === 'correcto' ? 'bien' : 'mal'}`}>
                  <span aria-hidden="true">{estado.tipo === 'correcto' ? '✓ ' : '✗ '}</span>
                  {estado.texto}
                </span>
              )}
              {varios && (
                <span className="ejercicio__solucion ejercicio__solucion--debajo">
                  {mostrarSolucion ? (
                    <>
                      Respuesta: <Signos puntos={p.respuesta} />
                      <span className="ejercicio__solucion-numeros" aria-hidden="true">{p.respuesta}</span>
                    </>
                  ) : (
                    // Mientras está oculta, la palabra se ve pero el lector no la lee (no hay nada después).
                    // La celda invisible reserva el mismo alto que ocupa la respuesta al mostrarla.
                    <span aria-hidden="true" className="ejercicio__solucion-oculta">
                      Respuesta: <span className="ejercicio__reserva"><DibujoSigno puntos="_" /></span>
                    </span>
                  )}
                </span>
              )}
              {!varios && mostrarSolucion && (
                <span className="ejercicio__solucion">
                  Respuesta: <Signos puntos={p.respuesta} />
                  <span className="ejercicio__solucion-numeros" aria-hidden="true">{p.respuesta}</span>
                </span>
              )}
            </li>
          )
        })}
      </ol>

      <div className="ejercicio__acciones">
        <button type="button" onClick={comprobar}>Comprobar</button>
        <button type="button" onClick={borrar}>Borrar respuestas</button>
        <button type="button" aria-pressed={mostrarSolucion} onClick={alternarSolucion}>
          Mostrar respuestas
        </button>
      </div>

      <p className="ejercicio__resultado" role="status">{anuncio}</p>
    </div>
  )
}
