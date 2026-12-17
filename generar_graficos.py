"""Dibuja los gráficos SVG de graficos/. No necesita bibliotecas.

Uso:  python generar_graficos.py
"""
from html import escape
from pathlib import Path

DESTINO = Path(__file__).parent / "graficos"
AZUL, VERDE, NARANJA, GRIS, TINTA = "#2f5fd0", "#1f8a4c", "#c9661a", "#5b6675", "#1c2430"
SUAVE = {AZUL: "#e8eefc", VERDE: "#e4f5ea", NARANJA: "#fdeede", GRIS: "#f0f2f6"}


def caja(x, y, w, h, lineas, color=AZUL, punteada=False, tam=15):
    """Rectángulo con texto centrado. lineas: texto o lista de textos (la primera va en negrita)."""
    if isinstance(lineas, str):
        lineas = [lineas]
    raya = ' stroke-dasharray="6 5"' if punteada else ""
    partes = [f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="10" fill="{SUAVE[color]}" stroke="{color}" stroke-width="2"{raya}/>']
    alto = tam + 5
    y0 = y + h / 2 - alto * (len(lineas) - 1) / 2 + tam * 0.35
    for i, linea in enumerate(lineas):
        peso = "700" if i == 0 else "400"
        relleno = TINTA if i == 0 else GRIS
        partes.append(f'<text x="{x + w / 2}" y="{y0 + i * alto:.1f}" text-anchor="middle" font-size="{tam if i == 0 else tam - 1.5}" '
                      f'font-weight="{peso}" fill="{relleno}">{escape(linea)}</text>')
    return "".join(partes)


def flecha(x1, y1, x2, y2, texto="", color=GRIS, dy=-8):
    medio = f'<text x="{(x1 + x2) / 2}" y="{(y1 + y2) / 2 + dy}" text-anchor="middle" font-size="13.5" font-family="Consolas, monospace" font-weight="700" fill="{color}">{escape(texto)}</text>' if texto else ""
    return f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{color}" stroke-width="2.2" marker-end="url(#punta)"/>{medio}'


def texto(x, y, t, tam=14, color=GRIS, ancla="middle", peso="400"):
    return f'<text x="{x}" y="{y}" text-anchor="{ancla}" font-size="{tam}" font-weight="{peso}" fill="{color}">{escape(t)}</text>'


def guardar(nombre, ancho, alto, titulo, cuerpo):
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {ancho} {alto}" width="{ancho}" height="{alto}" '
           f'font-family="Segoe UI, system-ui, sans-serif" role="img"><title>{escape(titulo)}</title>'
           f'<defs><marker id="punta" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">'
           f'<path d="M0 0L10 5L0 10z" fill="{GRIS}"/></marker></defs>'
           f'<rect width="{ancho}" height="{alto}" fill="#ffffff"/>' + "".join(cuerpo) + "</svg>\n")
    (DESTINO / nombre).write_text(svg, encoding="utf-8", newline="\n")
    print("graficos/" + nombre)


DESTINO.mkdir(exist_ok=True)

guardar("01-imagen-y-contenedor.svg", 760, 300, "Una imagen es la plantilla; de ella salen varios contenedores", [
    texto(380, 30, "De una imagen salen muchos contenedores", 17, TINTA, peso="700"),
    caja(40, 105, 200, 100, ["Imagen nginx", "plantilla guardada", "no hace nada"], AZUL),
    flecha(240, 140, 470, 85, "docker run"), flecha(240, 155, 470, 155, "docker run"), flecha(240, 170, 470, 232, "docker run", dy=22),
    caja(480, 55, 240, 56, ["Contenedor web", "en marcha"], VERDE),
    caja(480, 127, 240, 56, ["Contenedor web2", "en marcha"], VERDE),
    caja(480, 199, 240, 56, ["Contenedor prueba", "detenido: sigue existiendo"], GRIS, punteada=True),
    texto(140, 232, "docker images", 13.5), texto(600, 282, "docker ps -a", 13.5),
])

guardar("02-dockerfile-a-contenedor.svg", 760, 230, "Del Dockerfile a la imagen con build, y de la imagen al contenedor con run", [
    texto(380, 30, "Construir no arranca nada: son dos pasos", 17, TINTA, peso="700"),
    caja(30, 80, 190, 96, ["Dockerfile", "la receta", "un archivo de texto"], NARANJA),
    flecha(220, 128, 290, 128, "build"),
    caja(300, 80, 170, 96, ["Imagen", "miapp:1.0", "la plantilla"], AZUL),
    flecha(470, 128, 540, 128, "run"),
    caja(550, 80, 180, 96, ["Contenedor", "el programa", "en marcha"], VERDE),
    texto(125, 205, "lo escribes tú (o el agente)", 13.5), texto(385, 205, "RUN se ejecuta aquí", 13.5), texto(640, 205, "CMD se ejecuta aquí", 13.5),
])

guardar("03-puertos-y-volumenes.svg", 760, 320, "El puerto del equipo lleva al puerto del contenedor; el volumen guarda los datos fuera", [
    texto(380, 30, "Primero lo de fuera, después lo de dentro", 17, TINTA, peso="700"),
    f'<rect x="30" y="55" width="700" height="240" rx="14" fill="none" stroke="{GRIS}" stroke-width="2" stroke-dasharray="7 6"/>',
    texto(50, 80, "Tu equipo", 14, GRIS, "start", "700"),
    caja(60, 105, 170, 60, ["Navegador", "localhost:8080"], GRIS),
    flecha(230, 135, 430, 135, "-p 8080:8000"),
    caja(440, 95, 250, 80, ["Contenedor app", "escucha en el puerto 8000"], VERDE),
    caja(440, 200, 250, 72, ["Contenedor bd", "escribe en /var/lib/mysql"], VERDE),
    flecha(440, 236, 240, 236, "-v datos:/var/lib/mysql"),
    caja(60, 204, 170, 64, ["Volumen datos", "sobrevive al contenedor"], NARANJA),
])

guardar("04-ciclo-con-agente.svg", 760, 250, "Pedir, leer el plan, aprobar órdenes, pedir evidencia y revisar los cambios", [
    texto(380, 30, "El agente propone y ejecuta. Tú decides y compruebas", 17, TINTA, peso="700"),
    caja(20, 80, 128, 84, ["1. Pedir", "objetivo, límites", "y cómo se prueba"], AZUL, tam=14),
    flecha(148, 122, 166, 122),
    caja(168, 80, 128, 84, ["2. Leer el plan", "antes de que", "toque nada"], AZUL, tam=14),
    flecha(296, 122, 314, 122),
    caja(316, 80, 128, 84, ["3. Aprobar", "cada orden,", "leyéndola"], NARANJA, tam=14),
    flecha(444, 122, 462, 122),
    caja(464, 80, 128, 84, ["4. Evidencia", "la salida real,", "no «funciona»"], VERDE, tam=14),
    flecha(592, 122, 610, 122),
    caja(612, 80, 128, 84, ["5. Revisar", "los archivos", "que cambió"], VERDE, tam=14),
    f'<path d="M676 164 C 676 222, 84 222, 84 168" fill="none" stroke="{GRIS}" stroke-width="2" stroke-dasharray="6 5" marker-end="url(#punta)"/>',
    texto(380, 236, "si algo no convence, se corrige el pedido y se repite", 13.5),
])

SEMANAS = [("1", "Imágenes y", "contenedores", AZUL), ("2", "Tu propia", "imagen", AZUL), ("3", "Puertos, datos", "y Compose", AZUL),
           ("4", "Trabajar con", "el agente", NARANJA), ("5", "Un sistema", "tuyo", VERDE), ("6", "Agente en caja", "y repaso", VERDE)]
cuerpo = [texto(380, 30, "6 semanas · 4 horas por semana · 24 horas", 17, TINTA, peso="700")]
for i, (n, a, b, color) in enumerate(SEMANAS):
    cuerpo.append(caja(20 + i * 122, 60, 110, 96, ["Semana " + n, a, b], color, tam=14))
cuerpo += [texto(197, 186, "a mano: tú escribes las órdenes", 13.5, AZUL, peso="700"),
           f'<line x1="20" y1="168" x2="374" y2="168" stroke="{AZUL}" stroke-width="3"/>',
           texto(563, 186, "con el agente: tú diriges y compruebas", 13.5, VERDE, peso="700"),
           f'<line x1="386" y1="168" x2="740" y2="168" stroke="{VERDE}" stroke-width="3"/>']
guardar("05-ruta.svg", 760, 205, "Las seis semanas de la ruta", cuerpo)
