import type { ReferenciaManual } from '../contenido/estructura'

// Espacios que no se cortan, para que en el celular no queden separados "Tabla / 2" ni "II. / Claves".
const unirTabla = (texto: string) => texto.replace(/ /g, '\u00a0')
const unirNumeros = (texto: string) => texto.replace(/([A-Z]\.) /g, '$1\u00a0')

/**
 * Indica qué parte del Nuevo Manual Internacional de Musicografía Braille
 * se está explicando. Los párrafos del manual se citan con su numeración
 * propia (por ejemplo 1-2), que no depende de la edición ni de la página.
 */
export function RefManual({ referencia }: { referencia: ReferenciaManual }) {
  const { seccion, parrafos, tabla, ninguna } = referencia
  // Textos armados de una sola vez: si quedan en pedacitos, algunos lectores los leen de a uno.
  const inicio = [seccion && unirNumeros(seccion), parrafos && (/[ a-z]/.test(parrafos) ? 'párrafos ' : 'párrafo ')].filter(Boolean).join('; ')
  const final = (tabla ? `; ${unirTabla(tabla)}` : '') + '.'
  return (
    <div className="ref-manual">
      <p>
        <strong>En el manual: </strong>
        {ninguna ?? (
          <>
            {inicio}
            {/* Que un número de párrafo no quede partido en dos renglones ("1-" y "9"). */}
            {parrafos && <span className="ref-manual__parrafos">{parrafos}</span>}
            {final}
          </>
        )}
      </p>
    </div>
  )
}
