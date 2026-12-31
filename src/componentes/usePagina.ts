import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'

/**
 * En una aplicación React, cambiar de página no recarga el navegador,
 * así que el lector de pantalla no se entera solo. Este hook:
 * 1. actualiza el título de la pestaña (lo primero que anuncia el lector),
 * 2. mueve el foco al título principal (h1) de la nueva página, y
 * 3. actualiza la dirección canónica, que algunos celulares usan al compartir la página.
 * En la primera carga no mueve el foco, para respetar el comportamiento normal.
 */
let rutaAnterior: string | null = null

/** La sección que pide la dirección (#ejercicio). Un enlace mal copiado, como "#%", no se puede leer: es como si no pidiera ninguna. */
function seccionPedida(hash: string): HTMLElement | null {
  try {
    return document.getElementById(decodeURIComponent(hash.slice(1)))
  } catch {
    return null
  }
}

export function usePagina(titulo: string) {
  const h1 = useRef<HTMLHeadingElement>(null)
  const { pathname, hash } = useLocation()

  useEffect(() => {
    document.title = titulo === 'BrailleMusical' ? titulo : `${titulo} | BrailleMusical`
  }, [titulo])

  useEffect(() => {
    // En la página de error 404 no hay dirección canónica: no se crea.
    const canonica = document.querySelector<HTMLLinkElement>('link[rel="canonical"]')
    if (canonica) canonica.href = new URL(pathname, canonica.href).href
  }, [pathname])

  useEffect(() => {
    const cambioDePagina = rutaAnterior !== null && rutaAnterior !== pathname
    if (hash) {
      // Dirección con sección (#ejercicio): el navegador no la encuentra solo, porque el contenido
      // se dibuja después de cargar. Se lleva la vista a esa sección y también el foco, para que
      // el lector siga leyendo desde ahí (VoiceOver y TalkBack no siempre siguen el salto solos).
      // En la primera carga el foco no se mueve.
      const destino = seccionPedida(hash)
      if (destino) {
        destino.scrollIntoView()
        if (rutaAnterior !== null) {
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
