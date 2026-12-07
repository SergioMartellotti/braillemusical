import type { ReferenciaManual } from '../contenido/estructura'

/**
 * Indica qué parte del Nuevo Manual Internacional de Musicografía Braille
 * se está explicando. Los párrafos del manual se citan con su numeración
 * propia (por ejemplo 1-2), que no depende de la edición ni de la página.
 */
export function RefManual({ referencia }: { referencia: ReferenciaManual }) {
  return (
    <div className="ref-manual">
      <p>
        <strong>En el manual: </strong>
        {referencia.ninguna ? (
          referencia.ninguna
        ) : (
          <>
            {referencia.seccion}
            {referencia.parrafos && <>; {/[ a-z]/.test(referencia.parrafos) ? "párrafos" : "párrafo"} {referencia.parrafos}</>}
            {referencia.tabla && <>; {referencia.tabla}</>}.
          </>
        )}
      </p>
    </div>
  )
}
