"""Contador de visitas. Guarda el número en Redis, que corre en otro contenedor.

No usa bibliotecas externas: habla con Redis por un socket, con su protocolo de texto.
"""
import os
import socket
from http.server import BaseHTTPRequestHandler, HTTPServer

# "redis" es el nombre del servicio en compose.yaml: dentro de la red de Compose
# los contenedores se encuentran por su nombre.
SERVIDOR_REDIS = os.environ.get("SERVIDOR_REDIS", "redis")


def sumar_visita():
    """Envía INCR visitas a Redis y devuelve el número nuevo."""
    with socket.create_connection((SERVIDOR_REDIS, 6379), timeout=3) as s:
        s.sendall(b"*2\r\n$4\r\nINCR\r\n$7\r\nvisitas\r\n")
        respuesta = s.recv(64).decode("ascii").strip()      # por ejemplo ":5"
    if not respuesta.startswith(":"):
        raise RuntimeError("Redis respondió algo inesperado: " + respuesta)
    return int(respuesta[1:])


class Pagina(BaseHTTPRequestHandler):
    def do_GET(self):
        if self.path != "/":                                  # el navegador pide también /favicon.ico
            self.send_response(404)
            self.end_headers()
            return
        try:
            texto, codigo = f"Visitas: {sumar_visita()}\n", 200
        except OSError as error:
            texto, codigo = f"No puedo llegar a Redis en '{SERVIDOR_REDIS}': {error}\n", 503
        self.send_response(codigo)
        self.send_header("Content-Type", "text/plain; charset=utf-8")
        self.end_headers()
        self.wfile.write(texto.encode("utf-8"))


if __name__ == "__main__":
    print("Servidor listo en el puerto 8000", flush=True)
    HTTPServer(("0.0.0.0", 8000), Pagina).serve_forever()
