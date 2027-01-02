import { useEffect, useId, useRef, useState, useSyncExternalStore, type KeyboardEvent } from 'react'
import { CELDA_VACIA, describirSigno, ordenarPuntos } from './braille'
import { DibujoSigno, Signos } from './Signos'

export interface PreguntaEjercicio {
  /** Lo que hay que escribir, tal como se lee: "Do negra con puntillo". Sin número: se agrega solo. */
  etiqueta: string
  /** Los signos de la respuesta correcta, separados por espacios: "145" o "1456 3". "_" = celda vacía. */
  respuesta: string
  /** El motivo (opcional): la regla que explica la respuesta. Se muestra debajo de ella, en "Ver respuesta". */
  porque?: string
}

interface EjercicioProps {
  /** La consigna, visible arriba del ejercicio. */
  consigna: string
  preguntas: PreguntaEjercicio[]
  /** En "Ver respuesta", señala qué es cada signo (solo para música: ver rotulos.ts). */
  rotulos?: boolean
}

type Modo = 'numeros' | 'perkins'
type Tipo = 'correcto' | 'incorrecto' | 'vacio' | 'invalido'
interface Estado {
  tipo: Tipo
  texto: string
}

const MODOS: { valor: Modo; nombre: string }[] = [
  { valor: 'numeros', nombre: 'Números de los puntos' },
  { valor: 'perkins', nombre: 'Teclado tipo Perkins (requiere teclado físico)' },
]

/** Explicación corta de cómo responder. Se lee antes de las preguntas, así que tiene que ser breve. */
function ayuda(modo: Modo, variosSignos: boolean, conVacia: boolean): string {
  if (modo === 'perkins')
    return (
      'Mantener presionadas a la vez las teclas de los puntos y soltarlas: F es el punto 1, D el 2, S el 3, J el 4, K el 5 y L el 6. ' +
      (conVacia ? 'La barra espaciadora deja una celda vacía. ' : '') +
      'Retroceso borra el último signo.'
    )
  if (conVacia)
    return 'Escribir los números de los puntos y separar los signos con un espacio, un punto o una coma. La celda vacía se escribe con un 0. Por ejemplo: 12 0 45.'
  if (variosSignos)
    return 'Escribir los números de los puntos y separar los signos con un espacio, un punto o una coma. Por ejemplo: 12 45.'
  return 'Escribir los números de los puntos. Por ejemplo: 135.'
}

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

// La forma de responder es una sola para todo el sitio: si una página tiene dos ejercicios,
// al cambiarla en uno cambia también en el otro.
let modoActual = leerModo()
const oyentesModo = new Set<() => void>()
const suscribirModo = (oyente: () => void) => {
  oyentesModo.add(oyente)
  return () => oyentesModo.delete(oyente)
}
function elegirModo(modo: Modo) {
  modoActual = modo
  try {
    localStorage.setItem(CLAVE_MODO, modo)
  } catch {
    // Sin almacenamiento: vale solo para esta visita.
  }
  oyentesModo.forEach((avisar) => avisar())
}

/** Lo que se lleva hecho de un ejercicio: lo escrito y el resultado de cada pregunta. */
interface Avance {
  respuestas: string[]
  estados: (Estado | null)[]
}

// El avance se guarda mientras la pestaña está abierta: así se puede ir a repasar la explicación,
// que a veces está en otra página, y volver sin tener que escribir todo de nuevo.
function leerAvance(clave: string): Avance | null {
  try {
    return JSON.parse(sessionStorage.getItem(clave) ?? 'null')
  } catch {
    return null // Sin almacenamiento disponible: se empieza en blanco.
  }
}

function guardarAvance(clave: string, avance: Avance) {
  try {
    sessionStorage.setItem(clave, JSON.stringify(avance))
  } catch {
    // Sin almacenamiento: las respuestas valen hasta cambiar de página.
  }
}

/**
 * Separa una respuesta en signos: "1456 3" -> ["1456", "3"]; "541" -> ["145"]; "256 0 5" -> ["256", "_", "5"].
 * Los signos se separan con espacios, y también con punto, coma, guion o barra: el teclado
 * numérico del celular no tiene barra espaciadora, pero sí punto o coma.
 * Por lo mismo, la celda vacía se escribe con un 0: ningún punto.
 * Devuelve null si algún signo tiene algo que no sea un punto del 1 al 6.
 */
function parsear(texto: string): string[] | null {
  const signos = texto.split(/[\s.,/-]+/).filter(Boolean)
  if (signos.some((s) => !/^([1-6]+|0|_)$/.test(s))) return null
  return signos.map((s) => (s === '0' || s === CELDA_VACIA ? CELDA_VACIA : ordenarPuntos(s).join('')))
}

/** Lo contrario de parsear: los signos, como se ven en el campo. */
const aTexto = (signos: string[]) => signos.map((s) => (s === CELDA_VACIA ? '0' : s)).join(' ')

/** "3", "1 y 3", "1, 2 y 4". */
const enumerar = (n: number[]) => (n.length > 1 ? `${n.slice(0, -1).join(', ')} y ${n[n.length - 1]}` : String(n[0]))

const iguales = (a: string[], b: string[]) => a.length === b.length && a.every((s, k) => s === b[k])
const esSigno = (s: string) => s !== CELDA_VACIA

/** Compara la respuesta con la correcta y arma el texto que se muestra y se lee. */
function evaluar(texto: string, correcta: string, modo: Modo): Estado {
  const escrita = parsear(texto)
  const c = parsear(correcta) ?? []
  const conVacia = c.includes(CELDA_VACIA)
  if (escrita === null)
    return {
      tipo: 'invalido',
      texto: `Usar solo números del 1 al 6${conVacia ? ' (o un 0 para la celda vacía)' : ''}, y un espacio o un punto entre signos.`,
    }
  // Las celdas vacías del principio y del final no cambian nada: en el papel tampoco se notan.
  const inicio = Math.max(0, escrita.findIndex(esSigno))
  let fin = escrita.length
  while (fin > 0 && !esSigno(escrita[fin - 1])) fin--
  const r = escrita.slice(inicio, fin)
  if (r.length === 0) return { tipo: 'vacio', texto: 'Sin responder.' }
  if (iguales(r, c)) return { tipo: 'correcto', texto: 'Correcto.' }
  if (c.length === 1) return { tipo: 'incorrecto', texto: 'Incorrecto.' }
  // Los signos están todos bien y solo falla la celda vacía: es fácil de olvidar, así que se dice cómo se escribe.
  const signosR = r.filter(esSigno)
  const signosC = c.filter(esSigno)
  if (iguales(signosR, signosC)) {
    const diferencia = r.length - c.length
    if (diferencia < 0)
      return { tipo: 'incorrecto', texto: `Falta una celda vacía: se ${modo === 'perkins' ? 'deja con la barra espaciadora' : 'escribe con un 0'}.` }
    return { tipo: 'incorrecto', texto: diferencia > 0 ? 'Sobra una celda vacía.' : 'Revisar dónde va la celda vacía.' }
  }
  if (r.length < c.length) return { tipo: 'incorrecto', texto: 'Faltan signos.' }
  if (r.length > c.length) return { tipo: 'incorrecto', texto: 'Sobran signos.' }
  const k = r.findIndex((s, j) => s !== c[j])
  return { tipo: 'incorrecto', texto: `Revisar el signo ${inicio + k + 1}.` }
}

/**
 * Ejercicio con autocorrección: escribir en braille. Cada respuesta puede tener uno o varios signos.
 * - Se responde con los números de los puntos. En un desplegable se puede pasar al teclado tipo
 *   Perkins; la elección se recuerda y vale para todos los ejercicios.
 * - Cada pregunta se resuelve por separado: su botón "Comprobar" (o Intro en el campo) la corrige,
 *   y "Ver respuesta" (un <details> nativo) muestra la solución de esa pregunta sola.
 * - Las preguntas van numeradas. Los botones y los avisos las nombran por su número (en los botones,
 *   solo para el lector): repetir cada vez la consigna entera obligaba a escuchar lo mismo cuatro veces.
 * - Al final, "Comprobar todas" da un resumen y "Borrar respuestas" deja todo en blanco.
 * - Los resultados se anuncian en una única región aria-live y, además, quedan escritos junto a
 *   cada pregunta y asociados a su campo (aria-describedby).
 * - Lo hecho se conserva al cambiar de página, hasta cerrar la pestaña o borrar las respuestas.
 */
export function Ejercicio({ consigna, preguntas, rotulos = false }: EjercicioProps) {
  const id = useId()
  const modo = useSyncExternalStore(suscribirModo, () => modoActual)
  // La clave incluye las preguntas: si el ejercicio cambia, no se mezclan respuestas viejas.
  const clave = `braillemusical:avance:${[consigna, ...preguntas.map((p) => p.etiqueta)].join('|')}`
  const [guardado] = useState(() => leerAvance(clave))
  const [respuestas, setRespuestas] = useState<string[]>(() => guardado?.respuestas ?? preguntas.map(() => ''))
  const [estados, setEstados] = useState<(Estado | null)[]>(() => guardado?.estados ?? preguntas.map(() => null))
  // Para cerrar todos los "Ver respuesta" al borrar: cambiar la clave vuelve a crear los <details>.
  const [ronda, setRonda] = useState(0)
  const [anuncio, setAnuncio] = useState('')
  const [resumen, setResumen] = useState('')
  const alternar = useRef(false)
  const acordes = useRef(new Map<number, { pulsadas: Set<string>; puntos: Set<string> }>())

  // El anuncio se vacía después de un rato: ya se leyó, y así no queda un texto suelto
  // al final del ejercicio para quien recorre la página deslizando.
  useEffect(() => {
    if (!anuncio) return
    const espera = setTimeout(() => setAnuncio(''), 10000)
    return () => clearTimeout(espera)
  }, [anuncio])

  useEffect(() => guardarAvance(clave, { respuestas, estados }), [clave, respuestas, estados])

  function anunciar(texto: string) {
    // Un espacio invisible que alterna obliga a repetir el anuncio aunque el texto sea igual.
    alternar.current = !alternar.current
    setAnuncio(texto + (alternar.current ? ' ' : ''))
  }

  function cambiar(i: number, valor: string) {
    setRespuestas((r) => r.map((v, j) => (j === i ? valor : v)))
    setEstados((e) => e.map((v, j) => (j === i ? null : v)))
    setResumen('') // el resumen anterior ya no vale
  }

  function acorde(i: number) {
    let a = acordes.current.get(i)
    if (!a) {
      a = { pulsadas: new Set(), puntos: new Set() }
      acordes.current.set(i, a)
    }
    return a
  }

  /** Agrega signos al final de una respuesta y los anuncia (teclado tipo Perkins). */
  function agregar(i: number, ...nuevos: string[]) {
    cambiar(i, aTexto([...(parsear(respuestas[i]) ?? []), ...nuevos]))
    anunciar(nuevos.map(describirSigno).join(', ') + '.')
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
    if (e.key === ' ') {
      // Como en la máquina Perkins: la barra espaciadora deja una celda vacía. Si todavía no se
      // soltaron las teclas del signo anterior, primero se escribe ese signo.
      e.preventDefault()
      if (e.repeat) return
      const a = acorde(i)
      const pendiente = a.puntos.size > 0 ? [ordenarPuntos([...a.puntos].join('')).join('')] : []
      a.pulsadas.clear()
      a.puntos.clear()
      agregar(i, ...pendiente, CELDA_VACIA)
      return
    }
    if (e.key === 'Backspace' || e.key === 'Delete') {
      e.preventDefault()
      const signos = parsear(respuestas[i]) ?? []
      const borrado = signos.pop()
      cambiar(i, aTexto(signos))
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
      agregar(i, signo)
    }
  }

  function comprobarUna(i: number) {
    const estado = evaluar(respuestas[i], preguntas[i].respuesta, modo)
    setEstados((e) => e.map((v, j) => (j === i ? estado : v)))
    setResumen('')
    anunciar(`Pregunta ${i + 1}: ${estado.texto}`)
  }

  function comprobarTodas() {
    const nuevos = preguntas.map((p, i) => evaluar(respuestas[i], p.respuesta, modo))
    setEstados(nuevos)
    const bien = nuevos.filter((e) => e.tipo === 'correcto').length
    const revisar = nuevos.flatMap((e, i) => (e.tipo === 'correcto' ? [] : [i + 1]))
    const texto =
      bien === preguntas.length
        ? `${bien} de ${preguntas.length} correctas. ¡Todas bien!`
        : `${bien} de ${preguntas.length} correctas. Para revisar: ${revisar.length > 1 ? 'preguntas' : 'pregunta'} ${enumerar(revisar)}.`
    setResumen(texto)
    anunciar(texto)
  }

  function borrar() {
    setRespuestas(preguntas.map(() => ''))
    setEstados(preguntas.map(() => null))
    setRonda((r) => r + 1)
    setResumen('')
    acordes.current.clear()
    anunciar('Respuestas borradas.')
  }

  // Ancho del campo: suficiente para la respuesta más larga del ejercicio.
  const largoMaximo = Math.max(...preguntas.map((p) => p.respuesta.length))
  const anchoCampo = `max(5.5rem, calc(${largoMaximo + 2}ch + 1.6rem))`
  // Ancho de las etiquetas: el de la más larga (con su número), para que todos los campos queden alineados.
  const largoEtiqueta = Math.max(...preguntas.map((p) => p.etiqueta.length)) + 3
  const anchoEtiqueta = `min(100%, max(8rem, ${Math.ceil(largoEtiqueta * 0.9)}ch))`
  // Lugar para el dibujo: tantas celdas como la respuesta más larga, así todo queda alineado.
  const maxSignos = Math.max(...preguntas.map((p) => (parsear(p.respuesta) ?? []).length))
  const anchoDibujo = `${maxSignos * 1.6 + (maxSignos - 1) * 0.3}rem`
  // Con respuestas largas (compases), la etiqueta va arriba y el campo debajo.
  const apilado = maxSignos > 3
  const claseLista = ['ejercicio__preguntas', apilado && 'ejercicio__preguntas--apiladas', largoMaximo > 22 && 'ejercicio__preguntas--largas'].filter(Boolean).join(' ')
  const conVacia = preguntas.some((p) => p.respuesta.includes(CELDA_VACIA))

  return (
    <div className="ejercicio">
      <p className="ejercicio__consigna">{consigna}</p>

      <p id={`${id}-ayuda`} className="ejercicio__ayuda">{ayuda(modo, maxSignos > 1, conVacia)}</p>

      {/* Plegado: la mayoría responde con números y no necesita recorrer estas opciones. */}
      <details className="desplegable">
        <summary>Cambiar la forma de responder</summary>
        <fieldset className="ejercicio__modos">
          <legend>Forma de responder</legend>
          {MODOS.map((m) => (
            <label key={m.valor} className="ejercicio__modo">
              <input type="radio" name={`${id}-modo`} value={m.valor} checked={modo === m.valor} onChange={() => elegirModo(m.valor)} />
              {m.nombre}
            </label>
          ))}
        </fieldset>
      </details>

      <ol className={claseLista}>
        {preguntas.map((p, i) => {
          const valor = respuestas[i]
          const estado = estados[i]
          const idCampo = `${id}-p${i}`
          const idEstado = `${id}-e${i}`
          const signos = parsear(valor) ?? []
          // Dejar una respuesta en blanco no es un error: se marca sin rojo ni cruz.
          const claseEstado = estado ? { correcto: 'bien', incorrecto: 'mal', invalido: 'mal', vacio: 'vacio' }[estado.tipo] : ''

          return (
            <li key={i} className={`ejercicio__pregunta${claseEstado ? ` ejercicio__pregunta--${claseEstado}` : ''}`}>
              <div className="ejercicio__fila">
                <label htmlFor={idCampo} className="ejercicio__etiqueta" style={apilado ? undefined : { flexBasis: anchoEtiqueta }}>
                  {/* Un solo texto: partido en dos, el iPhone se detendría también en el número. */}
                  {`${i + 1}. ${p.etiqueta}`}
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
                  Comprobar<span className="sr-only">{` ${i + 1}`}</span>
                </button>
                {estado && (
                  <span id={idEstado} className={`ejercicio__estado ejercicio__estado--${claseEstado}`}>
                    {estado.tipo !== 'vacio' && (
                      <svg className="ejercicio__icono" viewBox="0 0 20 20" aria-hidden="true" focusable="false">
                        <path d={estado.tipo === 'correcto' ? 'M4 10.5l4 4 8-9' : 'M5 5l10 10M15 5L5 15'} />
                      </svg>
                    )}
                    {estado.texto}
                  </span>
                )}
              </div>
              <details key={ronda} className="desplegable">
                <summary>
                  Ver respuesta<span className="sr-only">{` ${i + 1}`}</span>
                </summary>
                <p className="ejercicio__solucion">
                  <span className="ejercicio__solucion-rotulo">Respuesta:</span> <Signos puntos={p.respuesta} mostrarPuntos rotulos={rotulos} />
                </p>
                {p.porque && <p className="ejercicio__porque">{p.porque}</p>}
              </details>
            </li>
          )
        })}
      </ol>

      <div className="ejercicio__acciones">
        <button type="button" className="boton boton--principal" onClick={comprobarTodas}>Comprobar todas</button>
        <button type="button" className="boton" onClick={borrar}>Borrar respuestas</button>
      </div>

      {resumen && <p className="ejercicio__resultado">{resumen}</p>}
      <p className="sr-only" role="status">{anuncio}</p>
    </div>
  )
}
