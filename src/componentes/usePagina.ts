import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'

/**
 * En una aplicación React, cambiar de página no recarga el navegador,
 * así que el lector de pantalla no se entera solo. Este hook:
 * 1. actualiza el título de la pestaña (lo primero que anuncia el lector), y
 * 2. mueve el foco al título principal (h1) de la nueva página.
 * En la primera carga no mueve el foco, para respetar el comportamiento normal.
 */
let rutaAnterior: string | null = null

export function usePagina(titulo: string) {
  const h1 = useRef<HTMLHeadingElement>(null)
  const { pathname, hash } = useLocation()

  useEffect(() => {
    document.title = titulo === 'BrailleMusical' ? titulo : `${titulo} | BrailleMusical`
  }, [titulo])

  useEffect(() => {
    const cambioDePagina = rutaAnterior !== null && rutaAnterior !== pathname
    if (hash) {
      // Dirección con sección (#ejercicio): el navegador no la encuentra solo, porque el contenido
      // se dibuja después de cargar. Se lleva la vista a esa sección y, si se llegó desde otra
      // página del sitio, también el foco, para que el lector empiece a leer desde ahí.
      const destino = document.getElementById(decodeURIComponent(hash.slice(1)))
      if (destino) {
        destino.scrollIntoView()
        if (cambioDePagina) {
          if (!destino.hasAttribute('tabindex')) destino.setAttribute('tabindex', '-1')
          destino.focus({ preventScroll: true })
        }
      }
    } else if (cambioDePagina) {
      h1.current?.focus()
      window.scrollTo(0, 0)
    }
    rutaAnterior = pathname
  }, [pathname, hash])

  return h1
}
