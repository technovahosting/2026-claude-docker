# Chuleta de Docker

Lo que hay que saber de memoria, en una página.

![Una imagen es la plantilla; de ella salen varios contenedores](graficos/01-imagen-y-contenedor.svg)

## Las cinco palabras

| Palabra | Qué es | Se ve con |
|---|---|---|
| **Imagen** | Plantilla guardada en disco. No hace nada | `docker images` |
| **Contenedor** | Una imagen en marcha. Vive mientras vive su programa | `docker ps -a` |
| **Puerto** | La puerta para entrar desde fuera. `-p FUERA:DENTRO` | `docker ps` |
| **Volumen** | Carpeta que sobrevive al contenedor. `-v NOMBRE:/ruta` | `docker volume ls` |
| **Compose** | Un archivo con todos los contenedores del proyecto | `docker compose ps` |

## Ciclo de vida de un contenedor

| Quiero | Orden |
|---|---|
| Crear y arrancar uno nuevo | `docker run -d --name web nginx` |
| Ver los que están en marcha | `docker ps` |
| Ver todos, también los apagados | `docker ps -a` |
| Ver qué escribió el programa | `docker logs web` |
| Entrar a mirar dentro | `docker exec -it web sh` |
| Apagar | `docker stop web` |
| Encender el mismo | `docker start web` |
| Borrar | `docker rm web` (apagado) · `docker rm -f web` (encendido) |

## Imágenes

| Quiero | Orden |
|---|---|
| Descargar | `docker pull nginx:1.27` |
| Construir la mía | `docker build -t miapp:1.0 .` |
| Listar | `docker images` |
| Borrar | `docker rmi miapp:1.0` |

## Dockerfile mínimo

```
FROM python:3.13-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install -r requirements.txt
COPY . .
EXPOSE 8000
CMD ["python", "app.py"]
```

`RUN` se ejecuta **al construir**. `CMD`, **al arrancar**. Primero las dependencias, después el código.

![Del Dockerfile a la imagen, y de la imagen al contenedor](graficos/02-dockerfile-a-contenedor.svg)

## Compose

| Quiero | Orden |
|---|---|
| Levantar todo | `docker compose up -d` |
| Ver el estado | `docker compose ps` |
| Ver los registros | `docker compose logs` |
| Reconstruir tras cambiar el código | `docker compose up -d --build` |
| Apagar y borrar contenedores (los datos quedan) | `docker compose down` |
| Apagar y **borrar también los datos** | `docker compose down -v` |

## Cuando algo falla

1. `docker ps -a` — ¿existe?, ¿está apagado?, ¿con qué código salió?
2. `docker logs NOMBRE` — ¿qué dijo antes de apagarse?
3. Leer el error entero. Los tres más comunes:
    - **«name is already in use»**: ya hay un contenedor con ese nombre. `docker start` o `docker rm`.
    - **«port is already allocated»**: otro programa usa ese puerto de tu equipo. Cambia el de fuera.
    - **Se apaga solo al arrancar**: falta una variable o un archivo. Está en los registros.

## Antes de aprobarle una orden al agente

| Si la orden... | Pregunta |
|---|---|
| lleva `-v` con una carpeta tuya | ¿Qué carpeta le estoy dando? |
| lleva `-p` | ¿Quién necesita llegar a ese puerto? |
| lleva `rm`, `down -v`, `prune` | ¿Qué datos se pierden? |
| lleva `--privileged` o `docker.sock` | ¿Por qué necesita ser administrador? |
| lleva `push` o `login` | ¿Yo pedí publicar algo? |

![Pedir, leer el plan, aprobar, pedir evidencia y revisar](graficos/04-ciclo-con-agente.svg)
