import type { ReactNode } from 'react'

const CORREO = 'contacto@braillemusical.com.ar'

/** Enlace al correo del sitio. Sin texto, muestra la dirección: sirve también a quien no tiene un programa de correo. */
export function Correo({ asunto, children = CORREO }: { asunto?: string; children?: ReactNode }) {
  return <a href={`mailto:${CORREO}${asunto ? `?subject=${encodeURIComponent(asunto)}` : ''}`}>{children}</a>
}
