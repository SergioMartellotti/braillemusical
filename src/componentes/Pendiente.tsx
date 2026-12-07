import type { ReactNode } from 'react'

/**
 * Marca un lugar donde falta una imagen o su descripción (por ejemplo, un
 * pentagrama). Se ve claramente en pantalla y se lee con el lector, para que
 * nada quede publicado sin describir. Buscar "<Pendiente" en el contenido
 * para ver la lista completa.
 */
export function Pendiente({ children }: { children: ReactNode }) {
  return (
    <div className="pendiente">
      <p>
        <strong>Pendiente: </strong>
        {children}
      </p>
    </div>
  )
}
