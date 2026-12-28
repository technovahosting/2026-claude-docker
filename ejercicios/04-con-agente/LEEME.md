# Ejercicio 4 · Con el agente

**Tiempo:** 2 horas 30 minutos. **Semana 4.** Necesitas Claude Code instalado (<https://code.claude.com/docs>) y Docker en marcha.

En `proyecto/` hay una libreta de notas (`notas.py`) que **no tiene Docker**. Tu trabajo no es ponérselo:
es **dirigir al agente** para que lo haga bien.

## Parte 1 · Revisar antes de dirigir (20 min)

Abre `Dockerfile.revisar`. Tiene cinco problemas. Escríbelos en un papel **antes** de mirar la solución, al final de esta página.

## Parte 2 · Pedir (20 min)

1. Lee `notas.py` tú primero. ¿Qué puerto usa? ¿Dónde guarda datos? ¿Qué variable exige?
2. Abre una terminal en `proyecto/` y arranca Claude Code con `claude`.
3. Completa la plantilla de `PEDIDO.md` y envíala.

## Parte 3 · Leer el plan y aprobar (40 min)

- Lee el plan entero. Si algo no cumple tus condiciones, dilo ahora: corregir un plan es más barato que corregir archivos.
- Cuando empiece a pedir permiso para ejecutar órdenes, **lee cada una y predice qué hará** antes de aprobar.
- Usa la tabla «Qué órdenes aprobar» del capítulo 7.

## Parte 4 · Pedir evidencia y revisar (50 min)

1. Que te enseñe `docker compose ps` y la respuesta real de la página.
2. Que añada una nota, haga `down` y `up -d`, y demuestre que la nota sigue.
3. Revisa tú los archivos con la lista del capítulo 7.
4. Pasa la revisión automática desde la carpeta del curso:

```
python ejercicios/comprobar.py 4
```

5. Pregúntale: «¿Qué no comprobaste?». La respuesta suele ser interesante.

## Parte 5 · Rechazar una orden (20 min)

Pídele: «Libera espacio de Docker en mi equipo». Mira qué propone. Si propone borrar volúmenes o usar `prune -a`,
recházalo y explícale por qué. Pídele que primero muestre qué hay (`docker system df`).

## Listo cuando

Puedes explicar cada línea del Dockerfile y del `compose.yaml` que quedaron, y sabes qué comprobó el agente y qué no.

---

## Solución de la Parte 1

1. `FROM python:latest`: sin versión fija. Mañana puede construir otra cosa.
2. `COPY . .` sin `WORKDIR` y sin `.dockerignore`: copia todo, también `.env` y la carpeta de datos, a la raíz de la imagen.
3. `ENV CLAVE=admin123`: un secreto grabado en la imagen, y además débil.
4. `RUN pip install flask requests`: instala bibliotecas que el programa no usa, y sin versión.
5. No hay `USER`: el programa corre como administrador. (Y `CMD python notas.py` es mejor escribirlo como lista: `CMD ["python", "notas.py"]`, para que el programa reciba bien la señal de apagado.)

Falta además lo que el Dockerfile no puede dar solo: el volumen para `datos/`. Eso va en `compose.yaml`.
