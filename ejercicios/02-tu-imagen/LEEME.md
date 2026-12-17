# Ejercicio 2 · Tu propia imagen

**Tiempo:** 2 horas 20 minutos. **Semana 2.**

En esta carpeta hay un programa (`app.py`) y su receta (`Dockerfile`). Léelos antes de ejecutar nada.

## Qué hacer

Abre una terminal **dentro de esta carpeta** (`ejercicios/02-tu-imagen`).

```
docker build -t miapp:1.0 .
docker images
docker run -d --name app -p 8080:8000 miapp:1.0
```

Abre <http://localhost:8080>. Comprueba desde la carpeta del curso: `python ejercicios/comprobar.py 2`

## Retos

1. **Variable.** Borra `app` y arráncalo otra vez con `-e MENSAJE="Hola, soy yo"`. Recarga la página.
2. **Cambiar el código.** Cambia el texto en `app.py` y recarga la página. No cambia. ¿Por qué? Reconstruye como `miapp:1.1` y arranca un contenedor nuevo.
3. **Dos copias.** Arranca dos contenedores de la misma imagen en los puertos 8080 y 8081. Mira qué nombre de contenedor muestra cada página.
4. **De memoria.** Cierra el `Dockerfile` y escríbelo otra vez en un papel. Compara.
5. **Romperlo.** Cambia `CMD` para que ejecute un archivo que no existe. Construye, arranca con `-d` y encuentra el error con `docker ps -a` y `docker logs`.

## Listo cuando

Explicas por qué el reto 2 no cambió nada hasta reconstruir: **el contenedor usa la copia del código que se guardó en la imagen, no tu archivo**.
