# Ejercicio 1 · Tu primer contenedor de verdad

**Tiempo:** 2 horas (incluye instalar Docker). **Semana 1.**

## Antes de empezar

1. Instala **Docker Desktop** (Windows y Mac) o **Docker Engine** (Linux) desde <https://docs.docker.com/get-started/get-docker/>.
2. Ábrelo y espera a que diga que está en marcha.
3. En una terminal, comprueba:

```
docker --version
docker run hello-world
```

Si la segunda orden saluda, todo funciona. Si dice que no puede conectarse, Docker no está abierto.

## Qué hacer

Lo mismo que en los capítulos 1 y 2, pero ahora es real. **Antes de cada orden, di en voz alta qué va a responder.**

```
docker run -d --name web -p 8080:80 nginx
docker ps
```

Abre <http://localhost:8080> en el navegador. Esa página la sirve el contenedor.

```
docker logs web
docker stop web
docker ps
docker ps -a
docker start web
```

## Retos

1. Deja `web` en marcha en el puerto 8080 y comprueba: `python ejercicios/comprobar.py 1`
2. Arranca un segundo nginx llamado `web2` en el puerto 8081, sin apagar el primero.
3. Entra a mirar dentro: `docker exec -it web sh`, luego `ls /usr/share/nginx/html` y `exit`.
4. Intenta `docker rmi nginx` con los contenedores en marcha. Lee el error. Después limpia todo en el orden correcto.

## Listo cuando

`docker ps -a` y `docker images` salen vacíos, y sabes qué orden borró cada cosa.
