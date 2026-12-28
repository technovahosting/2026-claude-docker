# Ruta de 6 semanas

![Las seis semanas de la ruta](graficos/05-ruta.svg)

## Carga horaria

**Total: 24 horas.** Son 6 semanas de 4 horas: seis sesiones de 40 minutos por semana.

| Semana | Tema | Leer y escuchar | Practicar | Total |
|---|---|---|---|---|
| 1 | Imágenes y contenedores | 40 min | 3 h 20 min | 4 h |
| 2 | Tu propia imagen (Dockerfile) | 40 min | 3 h 20 min | 4 h |
| 3 | Puertos, datos y Compose | 40 min | 3 h 20 min | 4 h |
| 4 | Trabajar con el agente | 1 h | 3 h | 4 h |
| 5 | Un sistema tuyo en contenedores | 30 min | 3 h 30 min | 4 h |
| 6 | El agente en una caja y repaso | 1 h | 3 h | 4 h |
| | **Total** | **4 h 30 min** | **19 h 30 min** | **24 h** |

Cuatro de cada cinco horas son de práctica. Es a propósito: Docker se aprende escribiendo órdenes,
no leyendo sobre ellas.

**¿Con prisa?** Lo mínimo útil son las semanas 1 a 4: **16 horas**. Con eso ya puedes dirigir a un
agente sin firmar a ciegas.

**¿Ya usas Docker?** Haz las Prácticas 1 y 2 como examen (1 hora). Si salen sin pistas, empieza en la semana 4: **12 horas**.

**Forma de cada sesión (40 minutos):**

1. 5 min — sin mirar nada, escribe las órdenes que recuerdas de ayer.
2. 30 min — lo del día (hacer, no solo mirar).
3. 5 min — anota en `progreso.md` qué hiciste y qué duda quedó.

---

## Semana 1 — Imágenes y contenedores
- **Leer (40 min):** [Capítulos 1 y 2](capitulos/cap1.html) con la narración guiada. [Por qué Docker se atasca](01-por-que-te-atascas.md).
- **Practicar (1 h):** [Práctica 1](practica1.html), los seis retos. Repítelos al día siguiente sin pistas.
- **De verdad (2 h):** instala Docker y haz el ejercicio `01-primer-contenedor`.
- **Listo cuando:** explicas la diferencia entre `run` y `start`, y entre `stop` y `rm`, sin mirar.

## Semana 2 — Tu propia imagen
- **Leer (40 min):** [Capítulo 3](capitulos/cap3.html) (el Dockerfile).
- **Practicar (1 h):** [Práctica 2](practica2.html), retos 1 a 3.
- **De verdad (2 h 20 min):** ejercicio `02-tu-imagen`: construir, arrancar, cambiar el código y reconstruir.
- **Listo cuando:** escribes de memoria un Dockerfile de seis líneas y dices qué hace cada una.

## Semana 3 — Puertos, datos y Compose
- **Leer (40 min):** [Capítulos 4 y 5](capitulos/cap4.html) (puertos, datos y Compose).
- **Practicar (1 h):** [Práctica 2](practica2.html), retos 4 a 8. El último es el examen.
- **De verdad (2 h 20 min):** ejercicio `03-datos-y-compose`: dos servicios, un volumen, apagar y comprobar que los datos siguen.
- **Listo cuando:** un contenedor se apaga solo y encuentras el motivo en menos de dos minutos.

## Semana 4 — Trabajar con el agente
- **Leer (1 h):** [Capítulos 6 a 8](capitulos/cap6.html).
- **Practicar (30 min):** [Práctica 3](practica3.html), los seis casos.
- **De verdad (2 h 30 min):** ejercicio `04-con-agente`: pedir, leer el plan, aprobar, pedir evidencia y revisar.
- **Listo cuando:** rechazas una orden del agente y sabes explicarle por qué.

## Semana 5 — Un sistema tuyo en contenedores
- Elige un proyecto tuyo pequeño que ya funcione sin Docker.
- Escribe el `CLAUDE.md` con tus reglas (hay un ejemplo en el capítulo 8).
- Pídele al agente el plan. Corrígelo. Después, que lo haga.
- Revisa con la lista del capítulo 7. Apaga, enciende y comprueba que los datos siguen.
- **Listo cuando:** otra persona baja el proyecto y lo levanta con `docker compose up -d` sin preguntarte nada.

## Semana 6 — El agente en una caja y repaso
- Lee la documentación de Docker Sandboxes y la del contenedor de desarrollo de Claude Code (en [Recursos](03-recursos.md)).
- Arranca el agente aislado sobre el proyecto de la semana 5 y dale una tarea pequeña.
- Repite sin mirar las Prácticas 1 y 2. Lo que falle, se repasa.
- Elige el siguiente tramo:
    - **Producción:** imágenes pequeñas (construcción en varias etapas), revisión de vulnerabilidades, copias de seguridad de volúmenes.
    - **Automatizar:** construir y publicar la imagen desde el repositorio (integración continua).
    - **Más agente:** servidores MCP en contenedores con el catálogo de Docker.

---

## Si una semana se cae
No se empieza de nuevo. Se retoma en la misma semana con una sesión de 15 minutos.
Volver al capítulo 1 «para repasar» es justo la trampa de la que se quiere salir.
