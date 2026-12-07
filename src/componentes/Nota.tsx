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
