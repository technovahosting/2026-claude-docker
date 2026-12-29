# Aprender Docker con un agente — guía para Claude

Curso en español para aprender Docker desde cero y a usarlo con un agente de programación. **El repositorio es público**:
no escribir aquí datos personales, y hacer los commits con la identidad anónima de GitHub que ya
está configurada en este repo (no cambiarla).

- Sitio: https://technovahosting.github.io/2026-claude-docker/ (GitHub Pages, rama `main`, raíz).
- Responder y escribir el contenido en español, con frases cortas y sin dar nada por sabido.
- La página viene de `2026-claude-computacioncuantica` (mismos guiones, claves de guardado `docker-…`).

## Cómo está hecho

`index.html` es **un solo archivo generado** (funciona sin internet y en GitHub Pages). No se edita
a mano: se cambia la fuente y se vuelve a generar.

| Fuente | Qué es |
|---|---|
| `README.md`, `01-…md` a `04-…md`, `progreso.md` | Páginas de texto (Markdown) |
| `capitulos/cap1.html` a `cap8.html` | Capítulos de unos 5 minutos de narración (fragmentos HTML). Cada uno empieza con `<h1>`, `<p class="cap-info">` y `<div class="cap-escuchar"></div>` (botones Escuchar y Música) y termina en `<div class="examen" data-cap data-sigue data-titulo>` con tres `.pregunta` (`data-correcta`, `data-opciones`, `data-bien`, `data-mal`, `data-repaso` = inicio de un título de ese capítulo). Antes eran `tema1-3.html`: `ALIAS` en `generar_html.py` redirige `#tema1`→`#cap1`, `#tema2`→`#cap3`, `#tema3`→`#cap6` |
| `estilos.html` | Estilos de las terminales, los retos y las preguntas (comunes a capítulos y prácticas) |
| `capitulos.js` | Exámenes: al acertar las tres preguntas guarda el capítulo como aprobado en `docker-practica` (la misma clave que las prácticas; los candados de la plantilla la leen) y abre el siguiente. Al fallar, botones «Repasar» y «Escucharlo otra vez». Es el mismo archivo en todos los cursos: copiarlo de `2026-claude-agentes`, no editarlo aquí |
| `terminal.js` | Simulador de Docker (`ejecutar(estado, línea)`: función pura, probable con Node), la terminal en pantalla, los recorridos guiados de cada capítulo y las preguntas (las arma y dispara el evento `respuesta` que escucha `capitulos.js`) |
| `practica1.html` a `practica3.html` | Páginas con el banco de retos de cada bloque de capítulos |
| `practica.js` | Retos (`MODULOS`). De terminal: `inicio`, `metas`, `max`, `solucion`. De revisión («revisa al agente»): `codigo`, `opciones`, `correcta`. Lo resuelto se guarda en el navegador. `REQUISITOS` en `generar_html.py` encadena todo: cap1 → cap2 → práctica 1 → cap3 → cap4 → cap5 → práctica 2 → cap6 → cap7 → cap8 → práctica 3 |
| `probar.js` | Comprueba con Node que cada reto tiene solución dentro del máximo |
| `ejercicios/` | Ejercicios con Docker de verdad: una carpeta por semana con `LEEME.md` y sus archivos. `comprobar.py` los corrige (solo mira) |
| `generar_graficos.py`, `graficos/` | Gráficos SVG (sin bibliotecas) |
| `musica.js`, `musica/`, `estudio.js`, `voz.js`, `narracion.js`, `generar_audio.py` | Igual que en el curso de origen: música, temporizador, voz y narración guiada |
| `generar_html.py` | Plantilla, estilos, menú; une todo en `index.html` |

```
pip install -r requirements.txt
python generar_html.py        # después de cualquier cambio
node probar.js                # si cambió un reto o el simulador
python generar_graficos.py    # si cambian los gráficos
python generar_audio.py       # opcional: graba la narración (envía el texto a un servicio externo)
```

## Reglas

- Después de cambiar algo: `python generar_html.py` y subir también `index.html`.
- Añadir una página: agregarla a `PAGINAS` en `generar_html.py` (y a `REQUISITOS` si va en la cadena).
- Capítulos: unos 5 minutos de narración grabada (de 4,5 a 5,5). Tras cambiar un capítulo, `python generar_audio.py` y mirar la duración que imprime; si pasa de 6 minutos, partirlo; si queda corto, ampliar la explicación.
- Cada simulador va en el capítulo cuyo texto lo explica; cada `id` que usa `terminal.js` debe existir una sola vez.
- Preguntas de examen: en español claro, que se respondan con ese capítulo solo, de entender y no de memoria.
- Añadir o cambiar un reto: editar `MODULOS` en `practica.js` y pasar `node probar.js`.
- Un recorrido guiado pulsa botones por su texto: toda orden de un paso `pulsa` debe estar en los `chips` de esa terminal.
- El simulador imita, no ejecuta. Los mensajes de error deben parecerse a los de Docker de verdad, y la explicación en español
  debe decir qué hacer. Si se añade una orden, que su comportamiento sea el real (comprobarlo en la documentación).
- Lo que cambia rápido (Docker Sandboxes, MCP, opciones de aislamiento de Claude Code) se explica como idea y se enlaza a la
  documentación en `03-recursos.md`; no se escriben órdenes exactas que puedan quedar viejas.
- No nombrar una variable global igual que un `id` de la página.
- El diseño debe verse bien en celular (menú arriba, narración fija abajo) y en modo claro y oscuro.
- Probar antes de publicar: Chrome sin ventana (`--headless=new --dump-dom`) con un guion de prueba sobre una copia de `index.html`.
- Los ejercicios 1 a 3 necesitan Docker en marcha para comprobarse; el comprobador no crea ni borra nada.

## Perfil del estudiante (`perfil.js`)

`perfil.js` es el mismo archivo en todos los cursos (cuántica, Docker, Agentes, Laravel, Next.js, Rust e inglés).
La primera vez pregunta nombre, correo y trato (masculino, femenino o neutro) y lo guarda **solo en el
navegador** (`localStorage` "cursos-perfil", compartido por todos los cursos del sitio); no se envía a ningún lado.
`capitulos.js` lo usa para hablar al estudiante por su nombre ("¡Capítulo aprobado, David!") y para el botón
"Mi progreso" (resumen para copiar o enviar al correo o por WhatsApp). La narración grabada no dice el nombre:
es la misma para todos. Si se cambia `perfil.js`, copiarlo igual a todos los cursos.
