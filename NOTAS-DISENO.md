# Notas de diseño: BrailleMusical

Lo técnico, el contenido y las decisiones de accesibilidad están en `CLAUDE.md`. Acá va solo lo visual.

## Cómo verlo

`npm run dev`, o la versión compilada: `npm run build` y `npm run preview`.

## De dónde sale la estética

Un manual impreso, sobrio y legible: fondo papel, tarjetas blancas, un solo color de acento. Nada compite con los signos braille ni con los pentagramas: los demás colores solo aparecen para señalar qué es cada signo. La referencia de organización es ellibrodepython.com (índice a la izquierda).

## Páginas

- **Inicio:** la finalidad del sitio, en dos frases (la primera, `.lema`, más grande y sin negrita, para que no compita con los títulos), el aviso "Sitio en construcción" (sacarlo cuando estén todos los temas), las tarjetas de los temas y "Cómo usar este sitio". En pantallas anchas, el logo completo va a la derecha del título; en el celular no, porque alargaría el comienzo.
- **Subtema:** referencia al manual, "En esta página", la explicación y un ejercicio corto (hasta 3 preguntas). Si un ejemplo lleva un análisis largo, va plegado debajo ("Ver el análisis…"), con el mismo triángulo azul que "Ver respuesta".
- **Más ejercicios** (2.2, 2.6, 3.1, 3.2, 3.3 y 3.5): el resto de las preguntas, en bloques cortos. Tiene poco texto arriba, para llegar rápido a la primera pregunta en el celular.
- **Página no encontrada:** qué pasó y un botón al inicio; después, una tarjeta con el 404 en braille (3456 145 245 145), que en música es do, si, do en corcheas; y las tarjetas de los temas.
- **Pie:** tres enlaces (contacto, colaborar y política de privacidad) y el año. En compu, en un renglón; en el celular, uno debajo del otro, con 44 px de alto para tocarlos. La idea simple sale del pie de ellibrodepython.com. No lleva los temas ni títulos, para no alargar el recorrido con lector.
- **Política de privacidad:** texto corto, con lo principal (sin cookies ni publicidad) en la primera frase.

## Paleta y tipografía

- Claro: papel `#faf8f3`, tarjetas `#ffffff`, texto `#1b1a1f`, acento azul `#1c4f8c`.
- Oscuro: fondo `#121418`, tarjetas `#1a1d23`, texto `#eceae4`, acento `#9cc2ff`.
- En los ejercicios, verde (bien) y rojo (mal), siempre con texto e ícono.
- Las preguntas van numeradas. El número queda solo en su columna, a la izquierda, aunque la consigna ocupe varios renglones: pegado al texto se perdía, y el resumen ("Para revisar: preguntas 1 y 3") manda a buscarlo.
- En las transcripciones, un color por tipo de signo, siempre con su rótulo escrito:

| Qué señala | Claro | Oscuro |
| --- | --- | --- |
| Signo de octava | verde `#00694f` | `#7fdcb8` |
| Clave | rojo `#b3261e` | `#ffb4a9` |
| Indicación de compás | azul `#1c4f8c` | `#9cc2ff` |
| Puntillo | violeta `#7a3e9d` | `#dcb3f5` |
| Punto 3 que separa | el color del texto | el color del texto |
| Nota, silencio y barra final | gris del texto suave | gris del texto suave |

- El recuadro "¡Importante!" usa el ámbar de los avisos y una barra más gruesa que la de "Nota".
- Atkinson Hyperlegible Next (licencia OFL), diseñada por el Braille Institute para baja visión. Distingue bien 1, l, I y 0, O.

## Logo

Una celda braille de seis puntos dibujada como una huella digital. La idea es de Sergio, que hizo tres versiones; se usó la de la derecha, su preferida y la más simple. Es la imagen que representa al sitio, no una marca registrada.

Está redibujado de cero con un programa, sin fondo, en tres versiones, porque al achicarlo las líneas se juntan:

| Versión | Dónde va | Cómo es |
| --- | --- | --- |
| Completa | Inicio en pantallas anchas e imagen para compartir el enlace | Tres anillos por punto y uniones de tres líneas |
| Simple | Cabecera e ícono en la pantalla de inicio del celular | Un anillo por punto y uniones de dos líneas |
| Mínima | Ícono de la pestaña | Seis puntos unidos por una línea, en blanco sobre el azul del sitio |

- Lleva el color de acento: azul en modo claro, celeste en modo oscuro.
- En la cabecera mide lo mismo que los botones, y es angosto: entra en un renglón desde los 344 px.
- **De dónde sale:** la idea es de Sergio. El dibujo se hizo de cero, con círculos y líneas: no usa partes de ninguna otra imagen. Los bocetos no se publican; el motivo está en el `LEEME.txt` de su carpeta.
- El programa, los bocetos y las versiones sin fondo para usar en otros lados están en `imagenes-originales\logo\`, fuera del repositorio.

## Transcripciones señaladas

Salen de las clases de Sergio, que marcan cada signo con un corchete y una palabra. Son para docentes y transcriptores que ven la pantalla; el lector no las lee, porque repiten la descripción.

- Debajo de cada celda van los números de los puntos, un corchete de color y el rótulo. Las notas y los silencios llevan el rótulo sin corchete, para que resalte lo que es nuevo.
- El rótulo no ensancha su celda: los signos quedan pegados, como en el papel. Por eso es corto y, si hace falta, va en dos renglones ("4.ª / octava", "silen- / cio").
- El signo de octava y su nota nunca quedan separados en dos renglones. Tampoco la nota y su puntillo, ni la clave y su punto 3.

## Pentagramas

- Las notas, siempre en negro sobre blanco, también en modo oscuro: sobre una tarjeta blanca.
- Las láminas del tema 3 (el do en cada octava, los intervalos, el cambio de octava) suman corchetes con el mismo verde de las octavas y el azul del acento para el intervalo. La letra es la del sitio.
- Los del tema 3 están dibujados por un programa con la letra Maestro, la misma de Finale, para que se parezcan a los de las clases. En el celular, el pentagrama se parte en dos o más líneas y las notas quedan más grandes.

## Se probó y se descartó

- La tipografía del sistema: cambiaba en cada dispositivo.
- El primer logo, con las letras b y m en braille: eran cinco puntos sueltos y no decía mucho.
- El logo de la izquierda, de los tres de Sergio: muy cargado, no se notaba la celda braille.
- El logo completo en la cabecera: a ese tamaño las líneas se juntan y se ve borroso.
- El contenido pegado a la izquierda en monitores grandes: ahora está centrado.
- Las instrucciones completas arriba de cada ejercicio: eran unas 10 líneas en el celular.
- "Mostrar respuestas" para todo el ejercicio: cada pregunta tiene la suya.
- El resumen con la consigna entera de cada pregunta por revisar: en el celular llegaba a 12 renglones. Con los números ocupa 2.
- El ejemplo 1-9 sin los signos en braille debajo de las notas: en el manual están, y Sergio los pidió. Los espacios entre ellos son solo para alinear: no van en la transcripción ni en la descripción.

## Falta

- Las imágenes y descripciones de los ejemplos del 2.7.
- Probar con TalkBack, VoiceOver y NVDA.
