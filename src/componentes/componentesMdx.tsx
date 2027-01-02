import type { MDXComponents } from 'mdx/types'
import { H2 } from './encabezados'
import { Enlace } from './Enlace'
import { Signo, Signos } from './Signos'
import { Celda } from './Celda'
import { Importante, Nota } from './Nota'
import { Pendiente } from './Pendiente'
import { Partitura } from './Partitura'
import { Pentagrama } from './Pentagrama'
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
  Importante,
  Pendiente,
  Partitura,
  Pentagrama,
  Ejercicio,
  Tabla,
  Correo,
}
