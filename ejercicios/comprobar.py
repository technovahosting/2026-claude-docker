"""Comprueba los ejercicios con Docker de verdad.

Uso (desde la carpeta del curso):
    python ejercicios/comprobar.py 1        contenedor web con nginx en el puerto 8080
    python ejercicios/comprobar.py 2        imagen miapp:1.0 y contenedor app en el puerto 8080
    python ejercicios/comprobar.py 3        contador con Compose; ejecútalo otra vez después de down y up
    python ejercicios/comprobar.py 4 [CARPETA]   revisa Dockerfile y compose.yaml (por defecto, 04-con-agente/proyecto)

Solo mira: no crea, no cambia y no borra nada en Docker.
"""
import re
import subprocess
import sys
import urllib.error
import urllib.request
from pathlib import Path

AQUI = Path(__file__).parent
fallos = 0


def nota(bien, texto):
    global fallos
    if not bien:
        fallos += 1
    print(("  OK   " if bien else "  FALTA  ") + texto)
    return bien


def docker(*args):
    """Ejecuta docker y devuelve su salida, o None si falló."""
    try:
        r = subprocess.run(["docker", *args], capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=30)
    except FileNotFoundError:
        sys.exit("No encuentro la orden docker. ¿Está instalado Docker?")
    except subprocess.TimeoutExpired:
        return None
    return r.stdout.strip() if r.returncode == 0 else None


def docker_en_marcha():
    if docker("info", "--format", "{{.ServerVersion}}") is None:
        sys.exit("Docker está instalado pero no responde. Abre Docker Desktop (o arranca el servicio) y espera a que esté listo.")


def pagina(url):
    """Devuelve (código, texto) o (None, motivo)."""
    try:
        with urllib.request.urlopen(url, timeout=5) as r:
            return r.status, r.read().decode("utf-8", errors="replace")
    except urllib.error.HTTPError as error:
        return error.code, error.read().decode("utf-8", errors="replace")
    except OSError as error:
        return None, str(error)


def contenedor(nombre):
    """Devuelve (en_marcha, imagen, puertos) o None si no existe."""
    datos = docker("inspect", "-f", "{{.State.Running}}|{{.Config.Image}}", nombre)
    if datos is None:
        return None
    marcha, imagen = datos.split("|", 1)
    return marcha == "true", imagen, docker("port", nombre) or ""


def ejercicio1():
    docker_en_marcha()
    c = contenedor("web")
    if not nota(c is not None, "existe un contenedor llamado web"):
        return
    nota(c[0], "web está en marcha")
    nota("nginx" in c[1], f"web sale de la imagen nginx (sale de: {c[1]})")
    nota(":8080" in c[2], "el puerto 8080 de tu equipo está publicado")
    codigo, texto = pagina("http://localhost:8080")
    nota(codigo == 200 and "nginx" in texto.lower(), "http://localhost:8080 responde con la página de nginx")


def ejercicio2():
    docker_en_marcha()
    nota(bool(docker("images", "-q", "miapp:1.0")), "existe la imagen miapp:1.0")
    c = contenedor("app")
    if not nota(c is not None, "existe un contenedor llamado app"):
        return
    nota(c[0], "app está en marcha")
    nota(c[1].startswith("miapp"), f"app sale de tu imagen miapp (sale de: {c[1]})")
    nota(":8080" in c[2] and "8000/tcp" in c[2], "el puerto 8080 de tu equipo lleva al 8000 del contenedor")
    codigo, texto = pagina("http://localhost:8080")
    nota(codigo == 200 and "contenedor" in texto, "http://localhost:8080 responde con tu programa")


def ejercicio3():
    docker_en_marcha()
    codigo, texto = pagina("http://localhost:8080")
    hallado = re.search(r"(\d+)", texto) if codigo == 200 else None
    if not nota(hallado is not None, "http://localhost:8080 responde con el contador" + ("" if hallado else f" (respondió: {texto.strip()[:80]})")):
        return
    ahora = int(hallado.group(1))
    volumenes = docker("volume", "ls", "--format", "{{.Name}}") or ""
    nota(any(v.endswith("_datos") for v in volumenes.split()), "existe el volumen de datos del proyecto")
    recuerdo = AQUI / ".ultimo-contador"
    antes = int(recuerdo.read_text()) if recuerdo.exists() and recuerdo.read_text().strip().isdigit() else None
    recuerdo.write_text(str(ahora))
    if antes is None:
        print(f"  El contador va en {ahora}. Ahora ejecuta `docker compose down` y `docker compose up -d` y vuelve a comprobar.")
    elif ahora > antes:
        print(f"  El contador siguió subiendo ({antes} → {ahora}): los datos sobrevivieron. Eso es un volumen.")
    else:
        print(f"  El contador bajó ({antes} → {ahora}): los datos se borraron. ¿Usaste `down -v`, o quitaste el volumen?")


SECRETO = re.compile(r"(CLAVE|PASSWORD|PASS|SECRET|TOKEN|API_?KEY)\w*\s*[=:]\s*[\"']?(?!\$\{)[^\s\"'$]+", re.I)


def ejercicio4(carpeta):
    carpeta = Path(carpeta)
    print(f"Revisando {carpeta}")
    receta = carpeta / "Dockerfile"
    if nota(receta.exists(), "hay un Dockerfile"):
        texto = receta.read_text(encoding="utf-8")
        lineas = [l.strip() for l in texto.splitlines() if l.strip() and not l.strip().startswith("#")]
        bases = [l.split()[1] for l in lineas if l.upper().startswith("FROM ") and len(l.split()) > 1]
        nota(bool(bases) and all(":" in b and not b.endswith(":latest") for b in bases), "la imagen base tiene versión fija (no latest): " + ", ".join(bases))
        nota(not any(SECRETO.search(l) for l in lineas if l.upper().startswith(("ENV ", "ARG "))), "ningún secreto escrito en ENV o ARG")
        nota(any(l.upper().startswith("USER ") and l.split()[1] not in ("root", "0") for l in lineas if len(l.split()) > 1), "hay una línea USER que no es root")
        nota(any(l.upper().startswith("WORKDIR ") for l in lineas), "hay WORKDIR")
        nota(not any(re.match(r"COPY\s+\.env\b", l, re.I) for l in lineas), "no se copia .env a la imagen")
    ignora = carpeta / ".dockerignore"
    nota(ignora.exists() and ".env" in ignora.read_text(encoding="utf-8"), "hay .dockerignore y deja fuera .env")
    compose = next((carpeta / n for n in ("compose.yaml", "compose.yml", "docker-compose.yml", "docker-compose.yaml") if (carpeta / n).exists()), None)
    if nota(compose is not None, "hay un compose.yaml"):
        texto = compose.read_text(encoding="utf-8")
        nota(re.search(r"^volumes:", texto, re.M) is not None, "declara al menos un volumen con nombre")
        nota(not SECRETO.search(texto), "ningún secreto escrito en compose.yaml (deben venir de .env)")
        nota("docker.sock" not in texto and "privileged" not in texto, "no monta el socket de Docker ni usa privileged")
    git = carpeta / ".gitignore"
    nota(git.exists() and ".env" in git.read_text(encoding="utf-8"), "hay .gitignore y deja fuera .env")
    print("  Recuerda: esto revisa los archivos. Que funcione de verdad se comprueba levantándolo.")


if __name__ == "__main__":
    cual = sys.argv[1] if len(sys.argv) > 1 else ""
    if cual == "1":
        ejercicio1()
    elif cual == "2":
        ejercicio2()
    elif cual == "3":
        ejercicio3()
    elif cual == "4":
        ejercicio4(sys.argv[2] if len(sys.argv) > 2 else AQUI / "04-con-agente" / "proyecto")
    else:
        sys.exit(__doc__)
    print("Todo en orden." if not fallos else f"Faltan {fallos} cosas.")
    sys.exit(1 if fallos else 0)
