import { Children, isValidElement, type ReactNode } from 'react'

function textoPlano(nodo: ReactNode): string {
  return Children.toArray(nodo)
    .map((n) => (typeof n === 'string' || typeof n === 'number' ? String(n) : isValidElement(n) ? textoPlano((n.props as { children?: ReactNode }).children) : ''))
    .join('')
}

export function aSlug(texto: string): string {
  return texto
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

/** h2 con id automático, para poder enlazarlo desde "En esta página". */
export function H2({ children }: { children?: ReactNode }) {
  return <h2 id={aSlug(textoPlano(children))}>{children}</h2>
}
