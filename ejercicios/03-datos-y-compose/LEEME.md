# Ejercicio 3 · Datos que sobreviven y Compose

**Tiempo:** 2 horas 20 minutos. **Semana 3.**

Una página que cuenta visitas. El número se guarda en Redis, una base de datos pequeña que corre en **otro contenedor**.
Lee `compose.yaml` y `app.py` antes de ejecutar nada.

## Qué hacer

Abre una terminal **dentro de esta carpeta**.

```
docker compose up -d
docker compose ps
```

Abre <http://localhost:8080> y recarga varias veces. El contador sube.

Comprueba desde la carpeta del curso: `python ejercicios/comprobar.py 3`

## El experimento importante

```
docker compose down
docker compose up -d
```

Recarga la página. **El contador sigue donde estaba.** Los contenedores son nuevos; el volumen es el mismo.
Vuelve a ejecutar `python ejercicios/comprobar.py 3`: te dirá si los datos sobrevivieron.

Ahora:

```
docker compose down -v
docker compose up -d
```

El contador vuelve a 1. La opción `-v` borró el volumen.

## Retos

1. **Sin volumen.** Comenta las dos líneas de `volumes:` del servicio `redis`. Repite el experimento con `down` (sin `-v`). ¿Qué pasa y por qué?
2. **Por su nombre.** En `compose.yaml`, cambia el nombre del servicio `redis` por `almacen`. La página falla. Arréglala **sin tocar `app.py`** (pista: hay una variable).
3. **Diagnóstico.** Detén solo Redis: `docker compose stop redis`. Mira qué responde la página y qué dicen `docker compose ps` y `docker compose logs web`.
4. **Cambiar el código.** Cambia el texto «Visitas» en `app.py` y aplica el cambio con `docker compose up -d --build`.

## Listo cuando

Explicas, sin mirar, qué borra `down` y qué borra `down -v`.
