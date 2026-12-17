# Plantilla de pedido para el agente

Copia, completa lo que está entre corchetes y pégalo en Claude Code, dentro de la carpeta `proyecto/`.

```
Contexto: este proyecto es [qué es y en qué lenguaje]. Hoy se ejecuta con [orden].
Necesita [variables, carpetas de datos, otros servicios].

Objetivo: que se levante con `docker compose up -d` y se vea en http://localhost:[puerto].

Condiciones:
- Versión fija en la imagen base. Nada de `latest`.
- Ninguna clave dentro de los archivos que se suben: usa un `.env` y añádelo a `.gitignore` y a `.dockerignore`.
  Deja un `.env.ejemplo` sin valores reales.
- Los datos van en un volumen.
- El programa no corre como root dentro del contenedor.
- No ejecutes `down -v`, `volume rm` ni `prune` sin preguntarme.

Forma de trabajar:
1. Primero lee el proyecto y dime tu plan. No escribas nada hasta que yo diga «adelante».
2. Después escribe los archivos y explícame cada línea del Dockerfile en una frase.
3. Levántalo y enséñame la salida de `docker compose ps` y la respuesta real de la página.
4. Demuestra que los datos sobreviven: añade un dato, haz `down` y `up -d`, y vuelve a consultar.
```
