# Receta de la imagen. Cada línea es un paso.
FROM python:3.13-slim
WORKDIR /app
COPY app.py .
# El programa no corre como administrador dentro del contenedor.
USER nobody
EXPOSE 8000
CMD ["python", "app.py"]
