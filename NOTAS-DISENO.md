# Notas de diseño: BrailleMusical

Lo técnico, el contenido y las decisiones de accesibilidad están en `CLAUDE.md`. Acá va solo lo visual.

## Cómo verlo

`npm run dev`, o la versión compilada: `npm run build` y `npm run preview`.

## De dónde sale la estética

Un manual impreso, sobrio y legible: fondo papel, tarjetas blancas, un solo color de acento. Nada compite con los signos braille ni con los pentagramas. La referencia de organización es ellibrodepython.com (índice a la izquierda).

## Páginas

- **Inicio:** la finalidad del sitio, en dos frases (la primera, `.lema`, más grande y sin negrita, para que no compita con los títulos), el aviso "Sitio en construcción" (sacarlo cuando estén todos los temas), las tarjetas de los temas y "Cómo usar este sitio".
- **Subtema:** referencia al manual, "En esta página", la explicación y un ejercicio corto (hasta 3 preguntas).
- **Más ejercicios** (2.2 y 2.6): el resto de las preguntas, en bloques cortos. Tiene poco texto arriba, para llegar rápido a la primera pregunta en el celular.
- **Página no encontrada:** qué pasó y un botón al inicio; después, una tarjeta con el 404 en braille (3456 145 245 145), que en música es do, si, do en corcheas; y las tarjetas de los temas.
- **Pie:** tres enlaces (contacto, colaborar y política de privacidad) y el año. En compu, en un renglón; en el celular, uno debajo del otro, con 44 px de alto para tocarlos. La idea simple sale del pie de ellibrodepython.com. No lleva los temas ni títulos, para no alargar el recorrido con lector.
- **Política de privacidad:** texto corto, con lo principal (sin cookies ni publicidad) en la primera frase.

## Paleta y tipografía

- Claro: papel `#faf8f3`, tarjetas `#ffffff`, texto `#1b1a1f`, acento azul `#1c4f8c`.
- Oscuro: fondo `#121418`, tarjetas `#1a1d23`, texto `#eceae4`, acento `#9cc2ff`.
- Verde y rojo solo en los ejercicios, siempre con texto e ícono.
- Atkinson Hyperlegible Next (licencia OFL), diseñada por el Braille Institute para baja visión. Distingue bien 1, l, I y 0, O.
- El logo son las letras b y m en braille. Es un dibujo (SVG), igual que el favicon.

## Se probó y se descartó

- La tipografía del sistema: cambiaba en cada dispositivo.
- El contenido pegado a la izquierda en monitores grandes: ahora está centrado.
- Las instrucciones completas arriba de cada ejercicio: eran unas 10 líneas en el celular.
- "Mostrar respuestas" para todo el ejercicio: cada pregunta tiene la suya.

## Falta

- Imagen para compartir el enlace en redes (`og:image`), cuando esté el dominio.
- Las imágenes y descripciones de los ejemplos del 2.7.
- Probar con TalkBack, VoiceOver y NVDA.
