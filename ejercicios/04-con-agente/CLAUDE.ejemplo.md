# Reglas de Docker de este proyecto

(Copia este archivo como `CLAUDE.md` en la raíz de tu proyecto y ajústalo. Claude Code lo lee al empezar cada sesión.)

- Se levanta con `docker compose up -d`. No uses `docker run` sueltos.
- Versión fija en cada imagen. Nunca `latest`.
- Ninguna contraseña en archivos que se suben. Van en `.env`, que está en `.gitignore` y en `.dockerignore`.
- Toda base de datos y toda carpeta de archivos subidos va en un volumen con nombre.
- Solo se publica el puerto de la aplicación. La base de datos no se publica.
- No ejecutes `docker compose down -v`, `docker volume rm` ni `docker system prune` sin preguntarme.
- No montes el socket de Docker ni carpetas de fuera del proyecto.
- Después de cada cambio: levanta, muestra `docker compose ps` y prueba la página de inicio.
- Si algo no lo comprobaste, dilo. «Debería funcionar» no cuenta como hecho.
