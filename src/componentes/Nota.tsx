import type { ReactNode } from 'react'

/** Recuadro de aclaración. Empieza con la palabra "Nota" para que se entienda también al escucharlo. */
export function Nota({ children, titulo = 'Nota' }: { children: ReactNode; titulo?: string }) {
  return (
    <div className="nota">
      <p className="nota__titulo"><strong>{titulo}:</strong></p>
      {children}
    </div>
  )
}

/** Recuadro para una regla que no hay que pasar por alto. Empieza con la palabra "¡Importante!". */
export function Importante({ children }: { children: ReactNode }) {
  return (
    <div className="nota nota--importante">
      <p className="nota__titulo"><strong>¡Importante!</strong></p>
      {children}
    </div>
  )
}
