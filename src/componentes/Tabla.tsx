import { useEffect, useRef, useState, type ReactNode } from 'react'

/**
 * Contenedor de una tabla ancha. Si la tabla no entra en la pantalla (celular, zoom grande),
 * se desplaza hacia el costado y el contenedor pasa a ser enfocable con Tab, con el rol
 * "región" y el nombre del título de la tabla (<caption>): así se puede desplazar con las
 * flechas del teclado. Si la tabla entra, no agrega una parada de tabulación innecesaria.
 */
export function Tabla({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const [desplazable, setDesplazable] = useState(false)
  const [nombre, setNombre] = useState<string | undefined>()

  useEffect(() => {
    const el = ref.current
    if (!el) return
    // ResizeObserver avisa al empezar a observar y cada vez que cambia el tamaño.
    const observador = new ResizeObserver(() => {
      setDesplazable(el.scrollWidth > el.clientWidth + 1)
      setNombre(el.querySelector('caption')?.textContent?.trim() || 'Tabla')
    })
    observador.observe(el)
    return () => observador.disconnect()
  }, [])

  const enfocable = desplazable ? { tabIndex: 0, role: 'region', 'aria-label': nombre } : {}

  return (
    <div ref={ref} className="tabla-contenedor" {...enfocable}>
      {children}
    </div>
  )
}
