import type { MDXComponents } from 'mdx/types'
import { H2 } from './encabezados'
import { Enlace } from './Enlace'
import { Signo, Signos } from './Signos'
import { Celda } from './Celda'
import { Nota } from './Nota'
import { Pendiente } from './Pendiente'
import { Partitura } from './Partitura'
import { Ejercicio } from './Ejercicio'
import { Tabla } from './Tabla'
import { Correo } from './Correo'

/** Componentes disponibles en cualquier archivo .mdx sin necesidad de importarlos. */
export const componentesMdx: MDXComponents = {
  h2: H2,
  a: Enlace,
  Signo,
  Signos,
  Celda,
  Nota,
  Pendiente,
  Partitura,
  Ejercicio,
  Tabla,
  Correo,
}
