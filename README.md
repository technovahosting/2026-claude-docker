# Aprender Docker con un agente

Un curso de 6 semanas en español para aprender **Docker desde cero** y, después, a usarlo con un
**agente de programación** (Claude Code) sin perder el control de lo que hace.
La idea: **primero las órdenes a mano, después dirigir al agente**.

**Versión web, más cómoda de leer:** <https://technovahosting.github.io/2026-claude-docker/>

**Capítulo 1 · Qué es Docker** (imagen y contenedor, en una terminal simulada): <https://technovahosting.github.io/2026-claude-docker/#cap1>

El curso va en **8 capítulos de unos 4 minutos**, cada uno con narración grabada y botón de música de fondo. Cada capítulo termina con un **examen de tres preguntas**: el siguiente no se abre hasta acertarlas todas, y si fallas una, un botón te lleva a repasar la parte que lo explica. Entre bloques de capítulos hay una práctica con retos.

No hace falta instalar nada para empezar: los capítulos traen una **terminal simulada** que responde como Docker
y funciona también en el celular.

![Las seis semanas de la ruta](graficos/05-ruta.svg)

## Carga horaria

**24 horas en total:** 6 semanas, 4 horas por semana, en sesiones de 40 minutos.

| Semana | Tema | Horas |
|---|---|---|
| 1 | Imágenes y contenedores | 4 h |
| 2 | Tu propia imagen (Dockerfile) | 4 h |
| 3 | Puertos, datos y Compose | 4 h |
| 4 | Trabajar con el agente | 4 h |
| 5 | Un sistema tuyo en contenedores | 4 h |
| 6 | El agente en una caja y repaso | 4 h |

Cuatro de cada cinco horas son de práctica. Con prisa, lo mínimo útil son las semanas 1 a 4 (**16 horas**).
El detalle, con el reparto entre leer y practicar, está en [02-ruta-6-semanas.md](02-ruta-6-semanas.md).

## Empieza aquí (20 minutos)

1. Abre el [capítulo 1](capitulos/cap1.html) y pulsa **▶ Escuchar el capítulo**: una voz lee la página y ejecuta las órdenes sola.
2. Repite tú las mismas órdenes en la terminal simulada y aprueba el examen del final.
3. Sigue con el [capítulo 2](capitulos/cap2.html) y los primeros retos de la [Práctica 1](practica1.html).

## Contenido

| Archivo | Para qué |
|---|---|
| [capitulos/cap1.html](capitulos/cap1.html) y [cap2](capitulos/cap2.html) | Capítulos 1 y 2: imagen, contenedor y las ocho órdenes básicas |
| [practica1.html](practica1.html) | Práctica 1: seis retos. Al resolverlos se abre el capítulo 3 |
| [cap3](capitulos/cap3.html), [cap4](capitulos/cap4.html) y [cap5](capitulos/cap5.html) | Capítulos 3 a 5: Dockerfile, puertos, volúmenes y Compose |
| [practica2.html](practica2.html) | Práctica 2: ocho retos, el último sin ayuda. Abre el capítulo 6 |
| [cap6](capitulos/cap6.html), [cap7](capitulos/cap7.html) y [cap8](capitulos/cap8.html) | Capítulos 6 a 8: pedir, aprobar, pedir evidencia y revisar lo que hace un agente |
| [practica3.html](practica3.html) | Práctica 3: seis propuestas de un agente con un problema dentro |
| [01-por-que-te-atascas.md](01-por-que-te-atascas.md) | Por qué casi todos se atascan con Docker, y qué hacen distinto los que avanzan |
| [02-ruta-6-semanas.md](02-ruta-6-semanas.md) | El plan semana a semana y la carga horaria |
| [03-recursos.md](03-recursos.md) | Documentación y cursos, en el orden en que conviene usarlos |
| [04-chuleta.md](04-chuleta.md) | Todo lo que hay que saber de memoria, en una página |
| [progreso.md](progreso.md) | Lista para ir marcando y diario de dudas |
| [ejercicios/](ejercicios/) | Cuatro ejercicios con Docker de verdad, que se corrigen solos |

## Las cuatro ideas, en gráficos

**1. Una imagen es la plantilla. Un contenedor es la plantilla en marcha.**

![Una imagen es la plantilla; de ella salen varios contenedores](graficos/01-imagen-y-contenedor.svg)

**2. Construir no arranca nada: son dos pasos.**

![Del Dockerfile a la imagen, y de la imagen al contenedor](graficos/02-dockerfile-a-contenedor.svg)

**3. Puertos para entrar, volúmenes para no perder datos.**

![El puerto del equipo lleva al del contenedor; el volumen guarda los datos fuera](graficos/03-puertos-y-volumenes.svg)

**4. El agente propone y ejecuta. Tú decides y compruebas.**

![Pedir, leer el plan, aprobar, pedir evidencia y revisar](graficos/04-ciclo-con-agente.svg)

## Las tres reglas del curso

1. **Primero a mano, después con el agente.** Nadie dirige bien lo que no sabe leer.
2. **Predecir antes de ejecutar.** También cuando la orden la propone el agente.
3. **Poco y diario.** 40 minutos seis días valen más que cuatro horas el domingo.

## Qué es de verdad y qué es simulado

- La terminal de los capítulos y de las prácticas es un **simulador**: imita las respuestas de Docker para las órdenes
  básicas. No ejecuta nada en tu equipo.
- Los [ejercicios](ejercicios/) usan **Docker de verdad**. Necesitas instalarlo (el ejercicio 1 dice cómo).

## Regenerar la página

```
pip install -r requirements.txt
python generar_graficos.py
python generar_html.py
node probar.js
```

`node probar.js` comprueba que cada reto de las prácticas tiene solución dentro del máximo de órdenes.

La narración guiada usa la voz del navegador. Para que siga sonando con el celular bloqueado se puede grabar
(envía el texto de las páginas, que es público, a un servicio de voz):

```
pip install edge-tts
python generar_audio.py
```

## Otros cursos de la serie

- [Computación cuántica desde cero](https://technovahosting.github.io/2026-claude-computacioncuantica/)
- [Agentes para desarrollar software, con control](https://github.com/technovahosting/2026-claude-agentes)
