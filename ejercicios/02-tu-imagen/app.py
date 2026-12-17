"""Servidor web mínimo, sin bibliotecas externas. Escucha en el puerto 8000."""
import os
import socket
from http.server import BaseHTTPRequestHandler, HTTPServer

MENSAJE = os.environ.get("MENSAJE", "Hola desde un contenedor")


class Pagina(BaseHTTPRequestHandler):
    def do_GET(self):
        texto = f"{MENSAJE}\nMe atiende el contenedor: {socket.gethostname()}\n"
        self.send_response(200)
        self.send_header("Content-Type", "text/plain; charset=utf-8")
        self.end_headers()
        self.wfile.write(texto.encode("utf-8"))


if __name__ == "__main__":
    print("Servidor listo en el puerto 8000", flush=True)
    HTTPServer(("0.0.0.0", 8000), Pagina).serve_forever()
