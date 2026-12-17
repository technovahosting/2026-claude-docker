"""Libreta de notas mínima. Todavía NO tiene Docker: ponérselo es el ejercicio.

- Escucha en el puerto que diga la variable PUERTO (por defecto 8000).
- Guarda las notas en un archivo dentro de la carpeta que diga CARPETA_DATOS (por defecto ./datos).
- Para añadir una nota hay que enviar la clave de la variable CLAVE (no tiene valor por defecto).

Uso sin Docker:   CLAVE=algo python notas.py
  Ver notas:      abre http://localhost:8000
  Añadir nota:    http://localhost:8000/nueva?clave=algo&texto=Comprar+pan
"""
import os
from http.server import BaseHTTPRequestHandler, HTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlparse

PUERTO = int(os.environ.get("PUERTO", "8000"))
CARPETA = Path(os.environ.get("CARPETA_DATOS", "datos"))
CLAVE = os.environ.get("CLAVE", "")
ARCHIVO = CARPETA / "notas.txt"


class Pagina(BaseHTTPRequestHandler):
    def responder(self, codigo, texto):
        self.send_response(codigo)
        self.send_header("Content-Type", "text/plain; charset=utf-8")
        self.end_headers()
        self.wfile.write(texto.encode("utf-8"))

    def do_GET(self):
        url = urlparse(self.path)
        datos = parse_qs(url.query)
        if url.path == "/":
            notas = ARCHIVO.read_text(encoding="utf-8") if ARCHIVO.exists() else ""
            self.responder(200, "Notas:\n" + (notas or "(ninguna todavía)\n"))
        elif url.path == "/nueva":
            if not CLAVE or datos.get("clave", [""])[0] != CLAVE:
                self.responder(403, "Clave incorrecta\n")
                return
            texto = datos.get("texto", [""])[0].strip()
            if not texto:
                self.responder(400, "Falta el texto\n")
                return
            CARPETA.mkdir(parents=True, exist_ok=True)
            with ARCHIVO.open("a", encoding="utf-8") as archivo:
                archivo.write("- " + texto.replace("\n", " ") + "\n")
            self.responder(200, "Nota guardada\n")
        else:
            self.responder(404, "No existe\n")


if __name__ == "__main__":
    if not CLAVE:
        raise SystemExit("Falta la variable CLAVE. No arranco sin ella.")
    print(f"Libreta lista en el puerto {PUERTO}. Datos en {CARPETA.resolve()}", flush=True)
    HTTPServer(("0.0.0.0", PUERTO), Pagina).serve_forever()
