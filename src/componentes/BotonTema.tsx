import { useEffect, useState } from 'react'

/** Misma clave que usa el script de index.html para aplicar el modo antes de dibujar la página. */
const CLAVE = 'braillemusical:tema'
type Tema = 'claro' | 'oscuro'

const consultaOscuro = () => window.matchMedia('(prefers-color-scheme: dark)')

function temaGuardado(): Tema | null {
  try {
    const t = localStorage.getItem(CLAVE)
    return t === 'claro' || t === 'oscuro' ? t : null
  } catch {
    return null
  }
}

function temaActual(): Tema {
  return temaGuardado() ?? (consultaOscuro().matches ? 'oscuro' : 'claro')
}

/**
 * Botón para pasar de modo claro a oscuro y al revés. Visualmente es solo un ícono (luna o sol);
 * su nombre, oculto para la vista, dice a qué modo se pasa:
 * "Modo oscuro" cuando la página está en modo claro, y "Modo claro" cuando está en oscuro.
 * Por eso no lleva aria-pressed (el estado y el texto se contradirían). Al pulsarlo, una región
 * aria-live anuncia el modo nuevo, porque algunos lectores no leen el cambio de nombre del botón.
 * Si la persona nunca lo tocó, sigue la preferencia del sistema; si lo tocó, se recuerda su elección.
 */
export function BotonTema() {
  const [tema, setTema] = useState<Tema>(temaActual)
  const [aviso, setAviso] = useState('')

  // Sin elección guardada, acompaña los cambios de preferencia del sistema.
  useEffect(() => {
    const consulta = consultaOscuro()
    const alCambiar = () => {
      if (!temaGuardado()) setTema(consulta.matches ? 'oscuro' : 'claro')
    }
    consulta.addEventListener('change', alCambiar)
    return () => consulta.removeEventListener('change', alCambiar)
  }, [])

  const cambiar = () => {
    const nuevo: Tema = tema === 'oscuro' ? 'claro' : 'oscuro'
    document.documentElement.dataset.tema = nuevo
    try {
      localStorage.setItem(CLAVE, nuevo)
    } catch {
      // Sin almacenamiento (modo privado estricto): el cambio vale solo para esta visita.
    }
    setTema(nuevo)
    setAviso(nuevo === 'oscuro' ? 'Modo oscuro activado.' : 'Modo claro activado.')
  }

  const oscuro = tema === 'oscuro'
  const nombre = oscuro ? 'Modo claro' : 'Modo oscuro'

  return (
    <>
      {/* Solo se ve el ícono; el nombre está en texto oculto para los lectores de pantalla,
          y en title como globo de ayuda al pasar el mouse. */}
      <button type="button" className="cabecera__boton cabecera__boton--icono" title={nombre} onClick={cambiar}>
        <svg className="cabecera__icono" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
          {oscuro ? (
            // Sol: pasar a modo claro
            <g fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <circle cx="12" cy="12" r="4.5" />
              <path d="M12 1.5v2.5M12 20v2.5M1.5 12H4M20 12h2.5M4.6 4.6l1.8 1.8M17.6 17.6l1.8 1.8M4.6 19.4l1.8-1.8M17.6 6.4l1.8-1.8" />
            </g>
          ) : (
            // Luna: pasar a modo oscuro
            <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" fill="currentColor" />
          )}
        </svg>
        <span className="sr-only">{nombre}</span>
      </button>
      <span className="sr-only" role="status">{aviso}</span>
    </>
  )
}
