# Proyecto: BrailleMusical

Sitio web para enseñar **musicografía braille** a personas de toda Latinoamérica, muchas de ellas con discapacidad visual. Publicado en https://braillemusical.com.ar/ (Cloudflare).

- Carpeta local: `C:\Users\Sergio\Desktop\webs\web-braille\web-braille` (donde está `package.json`). Abrir Claude Code en esta carpeta, no en la de arriba: si no, no lee este archivo.
- Repositorio: https://github.com/sergiomartellotti/braillemusical

## La idea

Explicar el *Nuevo Manual Internacional de Musicografía Braille* (Unión Mundial de Ciegos, compilado por Bettye Krolick, traducción de la ONCE de 1998). El manual no es pedagógico: no está ordenado para aprender y tiene saltos bruscos de dificultad. Por eso el sitio sigue el orden de **mi curso de 12 clases** ("Introducción a la Musicografía braille", Biblioteca Braille Digital y Parlante de la Prov. de Bs. As.), pero **cada explicación siempre indica qué parte del manual está explicando**.

Fuentes: el PDF de las 12 clases y el PDF del manual, en ese orden:

- **Qué se explica sale de las clases.** Si algo no está en la clase, no va en el sitio, aunque esté en el manual. Lo pidió Sergio (1/1/2027): son explicaciones para quienes recién empiezan (docentes, transcriptores, personas ciegas que quieren leer partituras), y en los párrafos más profundos del manual hay casos que no se usan o que no hacen falta todavía.
- **El manual** se usa para citar el párrafo y para comprobar que los signos estén bien.
- **Lo que sí se puede agregar:** ejemplos, ejercicios, imágenes y una explicación más larga de lo que la clase dice corto.
- Si parece que falta algo del manual, preguntarle a Sergio antes de sumarlo.

Diseño de referencia: https://ellibrodepython.com/introduccion-python, con un índice a la izquierda de temas desplegables que contienen subtemas.

## La accesibilidad es la prioridad número uno

Hay que ser muy, muy cuidadosos. La meta es WCAG 2.2 nivel AA, y que funcione de verdad con NVDA, JAWS, VoiceOver y TalkBack.

**Pensar primero en el celular.** La mayoría de las personas va a entrar desde el celular, muchas con TalkBack (Android) o VoiceOver (iPhone). Eso implica:
- se navega deslizando y se activa con doble toque: no hay Tab ni atajos de teclado, así que nada puede depender de ellos (Intro, F D S J K L, etc. son extras para la compu);
- el teclado en pantalla es el numérico (sin barra espaciadora): todo lo que se escribe tiene que poder escribirse con él;
- probar siempre a 360–375 px, con zoom grande y con datos lentos (imágenes livianas, versión `-movil` de los pentagramas).

Decisiones ya tomadas:

- **Índice lateral:** cada tema es un `<button>` con `aria-expanded` y `aria-controls`, que despliega una lista de enlaces (el patrón "disclosure"). **No usar `role="tree"`**. El usuario decide si despliega o sigue navegando en ese nivel. El tema de la página actual se despliega solo, y el subtema actual lleva `aria-current="page"`. Si un subtema tiene página "Más ejercicios", su enlace va justo debajo.
- **Estructura de cada página:**
  - un enlace "Saltar al contenido";
  - regiones bien marcadas: header, nav, main y footer;
  - un `h1` por página y un `h2` por cada parte;
  - un mini índice "En esta página", que se arma solo a partir de los `h2`;
  - navegación "Anterior / Siguiente" al final.
- **Cambio de página (es una SPA):** se actualiza `document.title` y el foco pasa al `h1`. Lo hace el hook `usePagina`.
- **Signos braille:**
  - El lector de pantalla los lee **punto por punto**: "puntos 1 4 5"; "punto 3" si es un solo punto; "espacio" si es una celda vacía. Varios signos seguidos se separan con coma y forman **un solo texto**: VoiceOver, en el iPhone, se detiene en cada texto suelto.
  - Visualmente se muestra el carácter braille Unicode, con `aria-hidden`, porque los lectores leen mal el Unicode braille.
  - El texto se arma en un solo lugar: `describirSigno()` en `src/componentes/braille.ts`.
- **El lector no repite. Es una regla fija:** Sergio pidió (2/1/2027) aplicarla siempre, en todo lo que se agregue: temas, ejemplos, ejercicios y componentes nuevos.
  - **Ejemplos:** se escucha el título, "Pentagrama", la descripción en palabras y los puntos, cada cosa una sola vez. Los dibujos, los números de abajo y los rótulos de colores van ocultos (`aria-hidden`), y la imagen no repite el título.
  - **Ejercicios:** las preguntas van numeradas. La consigna se escucha dos veces (en su texto y en el campo), y los botones y los avisos la nombran por su número ("Comprobar 1", "Ver respuesta 1", "Pregunta 1: Correcto.").
  - `<Signos>`, `<Partitura>` y `<Ejercicio>` ya lo hacen solos. A mano quedan el `alt` de `<Pentagrama>` (más abajo) y los botones de cualquier componente nuevo que se repita en la página: nombre corto y número, no el texto entero.
  - `prueba:a11y` lo controla en todas las páginas y avisa si algo se repite.
- **Pentagramas:** se describen en palabras ("do corchea, re negra…") y siempre van acompañados de su transcripción en braille, que se lee signo por signo. **Las descripciones de las imágenes las escribe Sergio**, para respetar el orden de la signografía. Recordarle siempre si falta describir alguna.
- **Estilos:**
  - CSS propio con variables, sin Tailwind ni Bootstrap;
  - modo claro y oscuro según la preferencia del sistema, con un botón de solo ícono (luna o sol) arriba a la derecha, cuyo nombre oculto dice a qué modo se pasa ("Modo oscuro" / "Modo claro", sin `aria-pressed`, con aviso `aria-live`) y cuya elección se recuerda (`BotonTema.tsx`, atributo `data-tema` en `<html>`);
  - tipografía Atkinson Hyperlegible Next (`@fontsource-variable`), del Braille Institute, pensada para baja visión;
  - todo el sitio centrado con un ancho máximo (`--ancho-sitio`), también la cabecera;
  - tamaños en rem y foco bien visible;
  - respetar `prefers-reduced-motion`.
- **Comprobaciones:** eslint con `jsx-a11y` en modo estricto, y `npm run prueba:a11y` (axe con Playwright sobre `npm run preview`), en modo claro y oscuro. Revisa todas las páginas que arma `npm run build`: las nuevas entran solas. Igual hacen falta pruebas reales con lectores de pantalla y con usuarios ciegos.

## Tecnología

React 19, Vite, TypeScript, MDX (`@mdx-js/rollup`) y react-router-dom 7 (`BrowserRouter`, con `basename = import.meta.env.BASE_URL`).

- `src/contenido/estructura.ts` define los temas, los subtemas y la referencia al manual de cada uno.
- `src/contenido/**.mdx` tiene el texto de cada subtema.
- Componentes disponibles en el MDX sin importarlos:
  - `<Signo puntos="145" />` y `<Signos puntos="1456 156 _ 126 13" mostrarPuntos />` (`_` es una celda vacía);
  - `<Signos puntos="5 1456 1246" rotulos />`: en los signos de música, señala debajo de cada uno qué es ("4.ª octava", "do", "clave de sol", "punto 3"), con un color por tipo de signo. Es para docentes y transcriptores que ven la pantalla; va con `aria-hidden`, porque al lado siempre hay una descripción en palabras. `<Partitura>` los muestra siempre. Qué dice cada rótulo se decide en `src/componentes/rotulos.ts`; un signo nuevo (ligaduras, matices…) hay que sumarlo ahí;
  - `<Celda puntos="145" numerar />`;
  - `<Nota>` (aclaración) e `<Importante>` (una regla que no hay que pasar por alto: usarlo poco);
  - `<Pendiente>` (marca un ejemplo o una descripción que falta);
  - `<Partitura imagen="manual-1-4" titulo="Ejemplo 1-4 del manual" braille="1345 _ 126 2">descripción en palabras</Partitura>`: pentagrama + descripción visible + transcripción braille. Si falta la imagen, la descripción o el braille, muestra un `<Pendiente>`.
  - `<Pentagrama imagen="intervalo-do-mi" alt="Pentagrama que muestra do y mi negras de la cuarta octava." chico />`: la imagen sola, con su descripción en `alt`, para un dibujo que acompaña al texto (`chico` la achica a 20rem). Si el título del ejemplo ya nombra las notas, la descripción no las repite: `alt="Pentagrama con las dos notas."`.
  - `<Tabla>` envuelve cada `<table>` (con su `<caption>`): si la tabla no entra en la pantalla, se vuelve una región enfocable con Tab y se desplaza con las flechas;
  - `<Ejercicio consigna="…" preguntas={[{ etiqueta: 'Do en corchea', respuesta: '145' }, …]} />`: ejercicio con autocorrección. Las preguntas se numeran solas, desde 1 en cada ejercicio: no escribir el número en `etiqueta`. La respuesta puede tener varios signos separados por espacio (`'1456 3'`), hasta unos 26 caracteres: más larga no entra en el campo a 360 px (desde los 23, todo ese ejercicio usa letra de 16 px en el celular). `_` es una celda vacía: se contesta con un `0` o, en modo Perkins, con la barra espaciadora; si sobra, falta o está en otro lugar, el mensaje lo dice. Agregar `rotulos` para señalar los signos en "Ver respuesta". Cada pregunta puede llevar `porque: '…'`, el motivo de la respuesta, que aparece debajo de la solución en "Ver respuesta" (conviene en los ejercicios de reglas). Se responde con números de puntos; en el desplegable "Cambiar la forma de responder" se puede pasar al teclado tipo Perkins (F D S J K L), y la elección vale para todos los ejercicios. Las instrucciones tienen que ser cortas (una o dos oraciones), y su ejemplo no puede ser la respuesta de una pregunta. Cada pregunta se corrige sola (su botón "Comprobar" o Intro en el campo) y tiene su propio "Ver respuesta" (`<details>`); abajo, "Comprobar todas" da un resumen. Los resultados se anuncian en una región `aria-live` oculta, que se vacía a los 10 segundos, y quedan asociados al campo con `aria-describedby`. Lo respondido se conserva al cambiar de página (`sessionStorage`), hasta cerrar la pestaña o borrar.
  - `<details className="desplegable"><summary>Ver el análisis del ejemplo…</summary> lista </details>`: para plegar un análisis largo y que se pueda intentar antes de leerlo. El `<summary>` tiene que nombrar el ejemplo, porque el lector lo lee suelto.
- **Página "Más ejercicios"** (`/tema/subtema/ejercicios`): para no cansar a quien usa lector, al final de un subtema quedan como mucho 3 preguntas, que representen lo explicado y no estén ya resueltas como ejemplo en esa página. El resto va en `X-ejercicios.mdx`, al lado de `X.mdx`, en bloques de 3 o 4 preguntas, cada uno con su `##`.
  - Para activarla: agregar `Ejercicios: mdx('…/X-ejercicios')` al subtema en `estructura.ts`. El enlace "Resolver más ejercicios" y el del índice aparecen solos.
  - Se abre en la misma pestaña, no en una ventana nueva: con lector desorienta, y "Atrás" deja de funcionar.
- **Imágenes:** en `src/imagenes/`, sin subcarpetas. Nombres en minúsculas, sin espacios ni tildes: `manual-1-4.png` (ejemplo del manual), `clase-02-ejemplo-01.png` (ejemplo de una clase). PNG con fondo blanco (no transparente), recortadas al pentagrama, de 1200 a 1600 px de ancho. Versión para celular (opcional): el mismo nombre terminado en `-movil` (`clase-01-ejemplo-03-movil.png`), con el pentagrama partido en dos líneas; `<Partitura>` y `<Pentagrama>` la usan solas en pantallas de 40em o menos. `prueba:a11y` avisa si alguna imagen no carga. Las láminas del tema 3 llevan además corchetes y palabras con los colores del sitio: `manual-1-9` (el do en cada octava, con su braille), `octava-cuarta`, `intervalo-do-mi` y los demás intervalos, `clave-sol`, `clave-fa` y `clave-do`.
  - El tamaño de cada imagen se lee al arrancar Vite: después de sumar una, cerrar `npm run dev` y volver a abrirlo.
- **Logo:** `<Logo className="…" />` (`Logo.tsx`), con `completo` para la versión grande. Va oculto para el lector, porque el nombre del sitio está siempre escrito al lado. Los trazos (`trazosLogo.ts`), los íconos y la imagen para compartir el enlace (`favicon.svg`, `favicon.ico`, `apple-touch-icon.png` y `compartir.png`, en `public/`) los genera un programa: no editarlos a mano. Las versiones están explicadas en `NOTAS-DISENO.md`. Los bocetos no se publican: el motivo está en el `LEEME.txt` de `imagenes-originales\logo\`.
- `RefManual` muestra "En el manual: Primera parte › I. Signos básicos › A. Notas y silencios; párrafo 1-1; Tabla 1 A". Se citan los **párrafos numerados** del manual (1-1, 9-1, A-9), no las páginas.

**El sitio no es un curso:** no usar la palabra "curso" en el sitio, ni decir que sigue "un orden pensado para aprender".

**Nombres:** en el sitio hay **temas** (1, 2…) y **subtemas** (2.1, 2.2…). En ningún lado del sitio debe aparecer la palabra "capítulo". En el código, por razones históricas, los temas se llaman `capitulos` y los subtemas `temas` (pendiente: renombrar con cuidado para que coincida).

**Tono del contenido:** cercano pero técnico, y sin demasiada formalidad. En español neutro, para toda Latinoamérica, sin voseo: preferir formas impersonales ("escribimos", "se usa"). Con Sergio, hablar en rioplatense.

## Publicación

- **Sitio principal: https://braillemusical.com.ar/, en Cloudflare**, desde la rama `main`. `wrangler.jsonc` le dice que publique `dist/` y que, si una dirección no existe, muestre `404.html` con el código 404 (`"not_found_handling": "404-page"`).
- **Un archivo por página:** Cloudflare solo encuentra archivos que existen. Por eso `paginas-publicadas.ts` (lo usa `vite.config.ts`) genera, al compilar, `dist/tema/subtema.html` para cada página, con su título y su dirección (`canonical` y `og:url`). Sin eso, recargar un subtema o entrar por un enlace directo daría error. La lista sale de `estructura.ts`: un subtema nuevo no necesita nada más.
- **El dominio está en un solo archivo, `index.html`:** en los enlaces `canonical` y `og:url`, y en la imagen para compartir (`og:image`). No sacar los dos primeros: si faltan, la compilación se corta.
- **GitHub Pages se dio de baja** el 31/12/2026: en este proyecto no van ni `.github/workflows/publicar.yml` ni el `base` con el nombre del repositorio.
- **`www.braillemusical.com.ar`** redirige a la dirección sin «www». Se configura en el panel de Cloudflare, no en el código.
- **Si un push no se ve en el sitio,** probablemente falló la compilación: Cloudflare deja publicada la última versión que anduvo. Se ve en GitHub, en la cruz roja al lado del commit, o corriendo `npm run build`.
- **Encabezados de seguridad:** están en `public/_headers`, que lee Cloudflare. Impiden, entre otras cosas, que otra web muestre esta adentro de la suya (`frame-ancestors 'none'`); si algún día hace falta (por ejemplo, para un campus virtual), se cambia ahí.

## Contenido actual

Por ahora solo hay inicio y tres temas. El resto se agrega más adelante, siguiendo las clases.

- **Inicio:** primero la finalidad del sitio (divulgar y explicar cómo se escribe música en braille, y facilitar el aprendizaje a quien le interese; la referencia al manual no va en ese mensaje, sino en "Cómo está organizado"), un aviso de que el sitio está en construcción (sacarlo cuando estén todos los temas), después los temas y "Cómo usar este sitio" (navegación con lector, cómo se leen los signos, referencias al manual).
- **Página no encontrada (error 404):** cómo seguir, el 404 escrito en braille (que además es do, si, do en corcheas) y los temas.
- **Pie** (`Pie.tsx`): contacto, "Escribir para colaborar" y política de privacidad. Corto y sin los temas, porque con lector se recorre en cada página. El correo `contacto@braillemusical.com.ar` está en un solo lugar (`Correo.tsx`); en el MDX se usa `<Correo />`.
- **Política de privacidad** (`/privacidad`, texto en `00-inicio/privacidad.mdx`): tiene que ser siempre cierta. Si el sitio suma un formulario, un video, estadísticas u otro servicio externo, actualizar el texto y su fecha.
- **1. Fundamentos del braille:**
  - 1.1 ¿Qué es el braille?
  - 1.2 Las series del braille
  - 1.3 Formación de palabras
  - 1.4 Mayúsculas y números
  - 1.5 Un signo, varios significados
- **2. Notas, valores y silencios:**
  - 2.1 Nombre y duración de las notas
  - 2.2 Corcheas, negras, blancas y redondas (con "Más ejercicios")
  - 2.3 Cada signo, dos valores
  - 2.4 Los silencios
  - 2.5 Compases y barra final
  - 2.6 El puntillo (con "Más ejercicios")
  - 2.7 Separación de valores y signos de valor mayor y menor
- **3. Signos de octava** (clase 3; en el manual, I. B y II):
  - 3.1 Las octavas y sus signos (con "Más ejercicios")
  - 3.2 Cuándo se escribe el signo de octava (con "Más ejercicios")
  - 3.3 Ejemplos, nota a nota (con "Más ejercicios")
  - 3.4 Pasajes con 8va y loco
  - 3.5 Las claves (con "Más ejercicios"): solo las tres de la clase

Signos usados (los revisa Sergio, pero hay que tratar de no cometer errores):

- **Notas en corchea:** do 145, re 15, mi 124, fa 1245, sol 125, la 24, si 245.
- **Otras figuras:** negra = corchea + 6; blanca = corchea + 3; redonda = corchea + 3 y 6.
- **Silencios:** redonda/semicorchea 134; blanca/fusa 136; negra/semifusa 1236; corchea/garrapatea 1346.
- **Octavas:** 1.ª 4, 2.ª 45, 3.ª 456, 4.ª 5, 5.ª 46, 6.ª 56, 7.ª 6. El do central empieza la cuarta. Van antes de la nota, y entre el signo y la nota no va nada.
- **Claves:** sol en 2.ª línea 345-34-123; fa en 4.ª línea 345-3456-123; do en 3.ª línea 345-346-123. Después de una clave, la nota siempre lleva signo de octava; y va un punto 3 si lo que sigue tiene puntos 1, 2 o 3.
- **Indicación de compás:** 2/4 es 3456-12-256; 4/4 es 3456-145-256.
- **Otros signos:** puntillo 3; barra final 126-13; separación de valores 126-2; valor mayor 45-126-2; valor menor 6-126-2; mayúscula 46; signo de número 3456.

## Pendientes

1. **Pentagramas y ejemplos de las clases:** los describe Sergio. Las descripciones y los ejercicios del tema 3 no son de Sergio, que dio permiso para armarlos: falta que los revise. Siguen el orden de la signografía: la octava se nombra donde va su signo, antes de la nota. Los espacios que separan los signos en una imagen, para que queden debajo de cada nota, no son celdas vacías: no van ni en la transcripción ni en la descripción. Los tres `<Pendiente>` del subtema 2.7 (ejemplos 1-4, 1-5 y 1-6 del manual) esperan su descripción y la transcripción.
2. **Ejemplos del tema 2.** Los ejemplos de compases los escribió una sesión anterior, sin signos de octava (una nota aclara que se ven en el tema 3). Sergio tiene que revisarlos.
3. **Errores confirmados en la Clase 3** (en el sitio está bien): en el ejemplo 2, el mi corchea está escrito como do (145 en lugar de 124); en el ejemplo de claves de la página 4, el mi negra está escrito como blanca (1234 en lugar de 1246); y el texto dice que el signo de octava va "detrás" de la nota; el manual (párrafo 1-9 y ejemplo 1-9) dice "antes". En el sitio va "antes". Los signos de octava de la Clase 3 coinciden con el manual (4, 45, 456, 5, 46, 56, 6).
4. **Ideas para más adelante:**
   - tabla de signos con buscador en las dos direcciones (puntos → significado y nombre → signo);
   - glosario que muestre cómo se escribe cada cosa;
   - un "Ver otras claves" (manual, párrafos 2-5 a 2-7: la clave de la otra mano, en otra línea o con un 8). Estuvo escrito y Sergio lo sacó por complejo para esta altura: recién cuando él lo pida;
   - decidir si el 2.3 también tiene página "Más ejercicios": son 7 compases entre sus dos ejercicios (el 2.1 tiene 4 preguntas y queda como está). Además, tres de sus respuestas son compases largos que no entran enteros en el campo a 360 px (el dibujo de abajo sí los muestra completos);
   - más temas siguiendo las clases (compás y armaduras, ligaduras, articulaciones, matices, adornos, digitación, barras y repeticiones, acordes, teclado, trémolos, segno y coda).
5. **Ejercicios con autocorrección:** hechos (números de puntos y teclado tipo Perkins). Sergio descartó la opción de seis casillas en pantalla. Falta probarlos con NVDA (en modo Perkins, "leer caracteres al escribir" puede repetir las letras).
6. **Letra muy grande en el celular:** con la letra del navegador al 200 % y 360 px de ancho, 19 de las 26 páginas se pasan del ancho y hay que moverlas de costado (los ejercicios, 28 px; el inicio y el 404, unos 90; la política de privacidad, 187, por el correo). Hasta el 130 % entran todas. Ya pasaba antes del logo nuevo.

## Forma de trabajo

Avanzamos de a poco: armamos un tema, Sergio lo prueba (también con lector de pantalla), y recién después pasamos al siguiente. Antes de dar algo por terminado, correr `npm run lint`, `npm run build` y `npm run prueba:a11y`.

Los commits y los push los hace Sergio: no commitear ni pushear, solo avisar qué cambió.

Material de referencia (fuera del repo; no subirlo a GitHub):
- Manual: `C:\Users\Sergio\Downloads\nuevo_manual_musicografia.pdf` (301 págs.; la Tabla 1 está en la pág. 220, los párrafos 1-1 a 1-13 en las págs. 13-16).
- Las 12 clases en un solo PDF: `C:\Users\Sergio\Downloads\12 Clases.pdf` (72 págs.). También por separado en `C:\Users\Sergio\Desktop\webs\web-braille\Clase\`, y los trabajos prácticos en `...\Tps\`.
- Braille literario (mayúsculas, números, signos ortográficos): `C:\Users\Sergio\Downloads\B2. Signografia basica de las lenguas cooficiales espanolas V3.pdf` (Documento técnico B 2, Comisión Braille Española, ONCE, v3, junio de 2023; cap. 7 mayúsculas, cap. 8 números). En el sitio se cita con el enlace a https://educacion.once.es/recursos-documentacion/documentacion/documentos-braille-y-didactica/signografia-braille
- Originales de las imágenes (antes de achicarlas): `C:\Users\Sergio\Desktop\webs\web-braille\imagenes-originales\`. En `tema-3\` está el programa (Python) que dibuja los pentagramas del tema 3: cada melodía se escribe una sola vez, en `ejemplos.py`, y de ahí salen el pentagrama, el braille y la descripción. Las láminas con braille, intervalos y claves salen de `laminas.py`. `verificar.py` e `intervalos.py` controlan los signos, las respuestas, las láminas y las explicaciones de las páginas del tema 3: correrlos si se cambia un ejemplo o un ejercicio. Cómo se usa: `LEEME.txt`. En `logo\` está el programa que dibuja el logo y todos los íconos, con su propio `LEEME.txt`.
- Los signos braille y los pentagramas son imágenes: el texto se extrae con `pdftotext -enc UTF-8` y las páginas se miran renderizándolas con PyMuPDF (`fitz`).
