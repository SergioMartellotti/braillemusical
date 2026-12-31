# BrailleMusical

Sitio accesible con explicaciones de musicografía braille, con referencias al *Nuevo Manual Internacional de Musicografía Braille*.

## Comandos

- `npm install`: instala las dependencias.
- `npm run dev`: servidor de desarrollo en http://localhost:5173
- `npm run build`: genera el sitio en `dist/`.
- `npm run preview`: sirve la versión generada en http://localhost:4173
- `npm run lint`: revisa el código (incluye reglas de accesibilidad jsx-a11y).
- `npm run prueba:a11y`: con `preview` corriendo, revisa todas las páginas con axe (WCAG 2.2 AA) y prueba el índice con teclado.

## Dónde está cada cosa

- `src/contenido/estructura.ts`: capítulos, temas y referencia al manual de cada tema.
- `src/contenido/**.mdx`: el texto de cada tema.
- `src/contenido/**-ejercicios.mdx`: las preguntas de la página "Más ejercicios" de un subtema (se registra en `estructura.ts`, en `Ejercicios`).
- `src/componentes/`: componentes del sitio.

## Componentes para usar en el contenido (.mdx)

- `<Signo puntos="145" />`: un signo braille dentro del texto. Se ve el signo; el lector de pantalla dice "puntos 1 4 5".
- `<Signos puntos="1456 156 _ 126 13" />`: varios signos seguidos. `_` es una celda vacía.
- Agregar `mostrarPuntos` muestra los números de puntos debajo de cada signo.
- `<Celda puntos="145" numerar />`: celda ampliada con las seis posiciones.
- `<Nota>…</Nota>`: recuadro de aclaración.
- `<Pendiente>…</Pendiente>`: marca un ejemplo o descripción que falta. Buscar `<Pendiente` para ver la lista.

## Nombres en el sitio y en el código

El sitio se divide en **temas** (1, 2…) y cada tema en **subtemas** (2.1, 2.2…).
En el código, por razones históricas, los temas se llaman `capitulos` y los subtemas `temas`
(ver `src/contenido/estructura.ts`).
