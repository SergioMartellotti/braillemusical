import type { ComponentType } from 'react'

/** Referencia al Nuevo Manual Internacional de Musicografía Braille. */
export interface ReferenciaManual {
  /** Ruta dentro del manual, por ejemplo "Primera parte › I. Signos básicos › A. Notas y silencios". */
  seccion?: string
  /** Párrafos numerados del manual, por ejemplo "1-1" o "1-4 a 1-6". */
  parrafos?: string
  /** Tabla de signos, por ejemplo "Tabla 1 A". */
  tabla?: string
  /** Si el tema no está en el manual, se explica aquí por qué. */
  ninguna?: string
}

export interface Tema {
  slug: string
  titulo: string
  manual: ReferenciaManual
  Contenido: ComponentType
  /**
   * Página "Más ejercicios" del subtema, en /capitulo/tema/ejercicios (opcional). Si está, el
   * enlace "Resolver más ejercicios" aparece solo al final del subtema, y la página, en el índice.
   */
  Ejercicios?: ComponentType
}

export interface Capitulo {
  numero: number
  slug: string
  titulo: string
  temas: Tema[]
}

// Carga todos los archivos .mdx de la carpeta contenido.
const archivos = import.meta.glob<{ default: ComponentType }>('./**/*.mdx', { eager: true })

function mdx(ruta: string): ComponentType {
  const modulo = archivos[`./${ruta}.mdx`]
  if (!modulo) throw new Error(`No se encontró el contenido ./${ruta}.mdx`)
  return modulo.default
}

const SIGNOS_BASICOS = 'Primera parte › I. Signos básicos › A. Notas y silencios'
const OCTAVAS = 'Primera parte › I. Signos básicos › B. Signos de octava'
const CLAVES = 'Primera parte › II. Claves'

export const capitulos: Capitulo[] = [
  {
    numero: 1,
    slug: 'fundamentos-del-braille',
    titulo: 'Fundamentos del braille',
    temas: [
      {
        slug: 'que-es-el-braille',
        titulo: '¿Qué es el braille?',
        manual: { ninguna: 'este subtema no tiene un apartado propio. El manual da por sabido el braille básico.' },
        Contenido: mdx('01-fundamentos/que-es-el-braille'),
      },
      {
        slug: 'las-series',
        titulo: 'Las series del braille',
        manual: { ninguna: 'este subtema no tiene un apartado propio. El manual da por sabido el braille básico.' },
        Contenido: mdx('01-fundamentos/las-series'),
      },
      {
        slug: 'formacion-de-palabras',
        titulo: 'Formación de palabras',
        manual: { ninguna: 'este subtema no tiene un apartado propio. El manual da por sabido el braille básico.' },
        Contenido: mdx('01-fundamentos/formacion-de-palabras'),
      },
      {
        slug: 'mayusculas-y-numeros',
        titulo: 'Mayúsculas y números',
        manual: { ninguna: 'este subtema no tiene un apartado propio. El manual da por sabido el braille básico.' },
        Contenido: mdx('01-fundamentos/mayusculas-y-numeros'),
      },
      {
        slug: 'un-signo-varios-significados',
        titulo: 'Un signo, varios significados',
        manual: { ninguna: 'este subtema no tiene un apartado propio. El manual da por sabido el braille básico.' },
        Contenido: mdx('01-fundamentos/un-signo-varios-significados'),
      },
    ],
  },
  {
    numero: 2,
    slug: 'notas-valores-y-silencios',
    titulo: 'Notas, valores y silencios',
    temas: [
      {
        slug: 'nombre-y-duracion',
        titulo: 'Nombre y duración de las notas',
        manual: { seccion: SIGNOS_BASICOS, parrafos: '1-1', tabla: 'Tabla 1 A' },
        Contenido: mdx('02-notas-valores-silencios/nombre-y-duracion'),
      },
      {
        slug: 'corcheas-negras-blancas-redondas',
        titulo: 'Corcheas, negras, blancas y redondas',
        manual: { seccion: SIGNOS_BASICOS, parrafos: '1-1', tabla: 'Tabla 1 A' },
        Contenido: mdx('02-notas-valores-silencios/corcheas-negras-blancas-redondas'),
        Ejercicios: mdx('02-notas-valores-silencios/corcheas-negras-blancas-redondas-ejercicios'),
      },
      {
        slug: 'dos-valores-por-signo',
        titulo: 'Cada signo, dos valores',
        manual: { seccion: SIGNOS_BASICOS, parrafos: '1-1', tabla: 'Tabla 1 A' },
        Contenido: mdx('02-notas-valores-silencios/dos-valores-por-signo'),
      },
      {
        slug: 'silencios',
        titulo: 'Los silencios',
        manual: { seccion: SIGNOS_BASICOS, tabla: 'Tabla 1 A' },
        Contenido: mdx('02-notas-valores-silencios/silencios'),
      },
      {
        slug: 'compases-y-barra-final',
        titulo: 'Compases y barra final',
        manual: { seccion: 'Primera parte › IX. Signos de barras de compás y repeticiones › A. Barras de compás', parrafos: '9-1', tabla: 'Tabla 9 A' },
        Contenido: mdx('02-notas-valores-silencios/compases-y-barra-final'),
      },
      {
        slug: 'puntillo',
        titulo: 'El puntillo',
        manual: { seccion: SIGNOS_BASICOS, parrafos: '1-2' },
        Contenido: mdx('02-notas-valores-silencios/puntillo'),
        Ejercicios: mdx('02-notas-valores-silencios/puntillo-ejercicios'),
      },
      {
        slug: 'signos-de-valor',
        titulo: 'Separación de valores y signos de valor mayor y menor',
        manual: { seccion: SIGNOS_BASICOS, parrafos: '1-4 a 1-6', tabla: 'Tabla 1 A' },
        Contenido: mdx('02-notas-valores-silencios/signos-de-valor'),
      },
    ],
  },
  {
    numero: 3,
    slug: 'signos-de-octava',
    titulo: 'Signos de octava',
    temas: [
      {
        slug: 'las-octavas',
        titulo: 'Las octavas y sus signos',
        manual: { seccion: OCTAVAS, parrafos: '1-8 y 1-9', tabla: 'Tabla 1 B' },
        Contenido: mdx('03-signos-de-octava/las-octavas'),
        Ejercicios: mdx('03-signos-de-octava/las-octavas-ejercicios'),
      },
      {
        slug: 'cuando-se-escribe',
        titulo: 'Cuándo se escribe el signo de octava',
        manual: { seccion: OCTAVAS, parrafos: '1-10' },
        Contenido: mdx('03-signos-de-octava/cuando-se-escribe'),
        Ejercicios: mdx('03-signos-de-octava/cuando-se-escribe-ejercicios'),
      },
      {
        slug: 'ejemplos-nota-a-nota',
        titulo: 'Ejemplos, nota a nota',
        manual: { seccion: OCTAVAS, parrafos: '1-10 a 1-12' },
        Contenido: mdx('03-signos-de-octava/ejemplos-nota-a-nota'),
        Ejercicios: mdx('03-signos-de-octava/ejemplos-nota-a-nota-ejercicios'),
      },
      {
        slug: '8va-y-loco',
        titulo: 'Pasajes con 8va y loco',
        manual: { seccion: OCTAVAS, parrafos: '1-13' },
        Contenido: mdx('03-signos-de-octava/8va-y-loco'),
      },
      {
        slug: 'las-claves',
        titulo: 'Las claves',
        manual: { seccion: CLAVES, parrafos: '2-1, 2-3 y 2-4', tabla: 'Tabla 2' },
        Contenido: mdx('03-signos-de-octava/las-claves'),
        Ejercicios: mdx('03-signos-de-octava/las-claves-ejercicios'),
      },
    ],
  },
]

export interface TemaUbicado {
  capitulo: Capitulo
  tema: Tema
  /** Número completo del subtema: "2.6". */
  numero: string
  ruta: string
}

/** Todos los temas en orden de lectura, para "Anterior / Siguiente". */
export const temasEnOrden: TemaUbicado[] = capitulos.flatMap((capitulo) =>
  capitulo.temas.map((tema, i) => ({
    capitulo,
    tema,
    numero: `${capitulo.numero}.${i + 1}`,
    ruta: `/${capitulo.slug}/${tema.slug}`,
  })),
)

const paginasDeTemas = temasEnOrden.flatMap(({ tema, numero, ruta }) => {
  const titulo = `${numero}. ${tema.titulo}`
  const subtema = { ruta, titulo }
  return tema.Ejercicios ? [subtema, { ruta: `${ruta}/ejercicios`, titulo: `Más ejercicios: ${titulo}` }] : [subtema]
})

/**
 * Dirección y título de cada página, menos el inicio. Al compilar se genera un archivo por cada una
 * (ver paginas-publicadas.ts). El título tiene que ser el mismo que la página le pasa a usePagina.
 */
export const paginas: { ruta: string; titulo: string }[] = [
  ...paginasDeTemas,
  { ruta: '/privacidad', titulo: 'Política de privacidad' },
]

/** Posición de un subtema en temasEnOrden, según los nombres de la dirección. Si no existe, -1. */
export function indiceDeTema(slugCapitulo?: string, slugTema?: string): number {
  return temasEnOrden.findIndex((t) => t.capitulo.slug === slugCapitulo && t.tema.slug === slugTema)
}
