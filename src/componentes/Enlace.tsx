import type { AnchorHTMLAttributes } from 'react'
import { Link } from 'react-router-dom'

/** Enlaces del contenido: los internos navegan sin recargar; los externos se abren normalmente. */
export function Enlace({ href = '', children, ...resto }: AnchorHTMLAttributes<HTMLAnchorElement>) {
  if (href.startsWith('/')) return <Link to={href} {...resto}>{children}</Link>
  return <a href={href} {...resto}>{children}</a>
}
