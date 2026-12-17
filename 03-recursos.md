# Recursos

En el orden en que conviene usarlos. Casi todo es documentación oficial: en Docker es buena y está al día.
Los enlaces se anotaron en diciembre de 2026. La mayoría está en inglés; el traductor del navegador basta.

## Semana 1 — Instalar y empezar

| Recurso | Para qué |
|---|---|
| [Instalar Docker](https://docs.docker.com/get-started/get-docker/) | Docker Desktop (Windows, Mac) o Docker Engine (Linux) |
| [Guía de inicio de Docker](https://docs.docker.com/get-started/) | El recorrido oficial. Haz solo «conceptos básicos» esta semana |
| [Play with Docker](https://labs.play-with-docker.com/) | Un Docker en el navegador, por si no puedes instalarlo |
| [Docker Hub](https://hub.docker.com/) | El almacén de imágenes. Busca `nginx` y lee su página |

## Semanas 2 y 3 — Construir y conectar

| Recurso | Para qué |
|---|---|
| [Referencia del Dockerfile](https://docs.docker.com/reference/dockerfile/) | Qué hace cada instrucción. Para consultar, no para leer de corrido |
| [Buenas prácticas para construir](https://docs.docker.com/build/building/best-practices/) | Orden de los pasos, imágenes pequeñas, `.dockerignore` |
| [Volúmenes](https://docs.docker.com/engine/storage/volumes/) | Dónde viven los datos |
| [Docker Compose](https://docs.docker.com/compose/) | La guía y la referencia del archivo `compose.yaml` |

## Semana 4 — El agente

| Recurso | Para qué |
|---|---|
| [Documentación de Claude Code](https://code.claude.com/docs) | Instalar, permisos, el archivo `CLAUDE.md` |
| [Curso de agentes de esta serie](https://github.com/technovahosting/2026-claude-agentes) | Qué es un agente y cómo mantener el control, con más detalle |

## Semana 6 — El agente en una caja

Esta parte cambia rápido. Lee la documentación antes de copiar una orden de un video.

| Recurso | Para qué |
|---|---|
| [Docker Sandboxes](https://docs.docker.com/ai/sandboxes/) | Ejecutar un agente aislado en una máquina virtual pequeña |
| [Claude Code en Docker Sandboxes](https://docs.docker.com/ai/sandboxes/agents/claude-code/) | Los pasos para Claude Code |
| [Entornos aislados en Claude Code](https://code.claude.com/docs/en/sandbox-environments) | Las opciones que hay y qué protege cada una |
| [Contenedor de desarrollo de Claude Code](https://code.claude.com/docs/en/devcontainer) | La configuración de referencia para trabajar dentro de un contenedor |
| [Catálogo y herramientas MCP de Docker](https://docs.docker.com/ai/mcp-catalog-and-toolkit/) | Servidores MCP empaquetados como imágenes |

**Ojo con dos cosas que verás en tutoriales viejos:**

- La orden `docker-compose` (con guion) es la antigua. Ahora es `docker compose`.
- Docker marcó como obsoleta la orden `docker sandbox run`: la herramienta actual de Docker Sandboxes es `sbx`. Comprueba la documentación.

## Después del curso

| Recurso | Para qué |
|---|---|
| [Construcción en varias etapas](https://docs.docker.com/build/building/multi-stage/) | Imágenes pequeñas para producción |
| [Docker Scout](https://docs.docker.com/scout/) | Revisar vulnerabilidades de una imagen |
| [Lista de seguridad de Docker (OWASP)](https://cheatsheetseries.owasp.org/cheatsheets/Docker_Security_Cheat_Sheet.html) | Qué no hacer, con el porqué |

## Cómo usar un recurso sin perder el tiempo

1. **Con una pregunta delante.** No «voy a leer sobre volúmenes», sino «¿dónde quedan mis datos si borro el contenedor?».
2. **Con la terminal abierta.** Cada cosa que leas, pruébala.
3. **Veinte minutos como máximo.** Si no encontraste la respuesta, pregúntale al agente y pídele la fuente.
