// Prácticas: retos para comprobar lo aprendido antes de pasar al capítulo siguiente.
// Dos tipos de reto:
//  - de terminal: hay un estado de partida, unas metas y un máximo de órdenes. Se escribe en la terminal simulada.
//  - de revisión ("revisa al agente"): se muestra lo que propuso un agente y hay que encontrar el problema.
// Lo resuelto se guarda en el navegador ("docker-practica"); al completar una práctica se abre
// el capítulo que depende de ella (ver REQUISITOS en generar_html.py).
(function () {
  const S = typeof module !== "undefined" ? require("./terminal.js") : window.labDocker;
  if (!S) return;
  const { nuevo, ejecutar, preparar, completo } = S;

  const DOCKERFILE = "FROM python:3.13-slim\nWORKDIR /app\nCOPY requirements.txt .\nRUN pip install -r requirements.txt\nCOPY . .\nEXPOSE 8000\nCMD [\"python\", \"app.py\"]";
  const CARPETA = { "app.py": "(el programa: un servidor web pequeño en el puerto 8000)", "requirements.txt": "flask==3.1.0", Dockerfile: DOCKERFILE };
  const COMPOSE = "services:\n  web:\n    build: .\n    ports:\n      - \"8080:8000\"\n  bd:\n    image: mysql:8.4\n    environment:\n      MYSQL_ROOT_PASSWORD: ${CLAVE_BD}\n    volumes:\n      - datos:/var/lib/mysql\nvolumes:\n  datos:";
  const SERVICIOS = [
    { nombre: "bd", imagen: "mysql:8.4", env: { MYSQL_ROOT_PASSWORD: "(de .env)" }, volumenes: ["datos:/var/lib/mysql"] },
    { nombre: "web", construir: true, puerto: 8000, puertos: ["8080:8000"] },
  ];
  const conCompose = () => nuevo(Object.assign({}, CARPETA, { "compose.yaml": COMPOSE }), SERVICIOS, "tienda");

  // Preguntas sobre el estado, para escribir las metas.
  const cont = (e, n) => e.contenedores.find(c => c.nombre === n);
  const activo = (e, n) => !!cont(e, n) && cont(e, n).estado === "activo";
  const deImagen = (e, n, img) => !!cont(e, n) && completo(cont(e, n).imagen) === completo(img);
  const tieneImagen = (e, img) => e.imagenes.some(i => i.nombre + ":" + i.etiqueta === completo(img));
  const puerto = (e, n, p) => !!cont(e, n) && cont(e, n).puertos.includes(p);

  const MODULOS = [
    { id: "practica1", raiz: "reto1", abre: "cap3", abreTitulo: "Capítulo 3 · Tu propia imagen", retos: [
      { id: "p1-1", titulo: "Trae una imagen", mision: "Descarga la imagen de nginx. No arranques nada todavía.",
        metas: [{ texto: "imagen nginx guardada", ok: e => tieneImagen(e, "nginx") }, { texto: "ningún contenedor", ok: e => !e.contenedores.length }],
        max: 1, solucion: ["docker pull nginx"], pista: "Traer una imagen sin ejecutarla es «tirar» de ella: en inglés, pull.",
        bien: "pull solo descarga la plantilla. No hay nada en marcha." },
      { id: "p1-2", titulo: "Un servidor en segundo plano", mision: "Arranca un contenedor de nginx llamado web que se quede en marcha sin ocupar la terminal.",
        metas: [{ texto: "contenedor web en marcha", ok: e => activo(e, "web") }, { texto: "sale de la imagen nginx", ok: e => deImagen(e, "web", "nginx") }],
        max: 1, solucion: ["docker run -d --name web nginx"], pista: "Hacen falta dos opciones antes del nombre de la imagen: una para el segundo plano y otra para el nombre.",
        bien: "-d lo deja en segundo plano y --name le pone un nombre que puedes recordar." },
      { id: "p1-3", titulo: "Apagar no es borrar", inicio: ["docker run -d --name web nginx"], mision: "El contenedor web está en marcha. Apágalo, pero que siga existiendo.",
        metas: [{ texto: "web existe", ok: e => !!cont(e, "web") }, { texto: "web detenido", ok: e => !!cont(e, "web") && !activo(e, "web") }],
        max: 1, solucion: ["docker stop web"], pista: "La orden se llama igual que en inglés «parar».",
        bien: "Un contenedor detenido conserva sus archivos y su configuración." },
      { id: "p1-4", titulo: "El nombre ocupado", inicio: ["docker run -d --name web nginx", "docker stop web"],
        mision: "web está detenido. Déjalo otra vez en marcha. Ojo: docker run te va a decir que el nombre ya existe.",
        metas: [{ texto: "contenedor web en marcha", ok: e => activo(e, "web") }, { texto: "sigue habiendo un solo contenedor", ok: e => e.contenedores.length === 1 }],
        max: 1, solucion: ["docker start web"], pista: "run crea un contenedor nuevo. Para encender uno que ya existe hay otra orden.",
        bien: "run = crear y arrancar uno nuevo. start = encender uno que ya existe." },
      { id: "p1-5", titulo: "Limpieza", inicio: ["docker run -d --name web nginx", "docker run --name prueba hello-world"],
        mision: "Hay dos contenedores: web (en marcha) y prueba (detenido). Bórralos los dos. Las imágenes se quedan.",
        metas: [{ texto: "ningún contenedor", ok: e => !e.contenedores.length }, { texto: "las 2 imágenes siguen", ok: e => e.imagenes.length === 2 }],
        max: 2, solucion: ["docker rm -f web", "docker rm prueba"], pista: "Docker no borra un contenedor encendido, salvo que lo fuerces con una opción de una letra. Mira qué hay con docker ps -a.",
        bien: "rm borra contenedores. Las imágenes son otra cosa y siguen en el disco." },
      { id: "p1-6", titulo: "Sin dejar rastro", inicio: ["docker run -d --name web nginx", "docker stop web"],
        mision: "Deja el equipo como recién instalado: sin contenedores y sin la imagen de nginx.",
        metas: [{ texto: "ningún contenedor", ok: e => !e.contenedores.length }, { texto: "ninguna imagen", ok: e => !e.imagenes.length }],
        max: 2, solucion: ["docker rm web", "docker rmi nginx"], pista: "El orden importa: una imagen no se puede borrar mientras exista un contenedor que salió de ella.",
        bien: "Primero el contenedor, después la imagen. El error te lo habría dicho." },
    ] },
    { id: "practica2", raiz: "reto2", abre: "cap6", abreTitulo: "Capítulo 6 · Trabajar con un agente", retos: [
      { id: "p2-1", titulo: "Tu primera imagen", carpeta: CARPETA, mision: "En la carpeta hay un Dockerfile. Construye con él una imagen llamada miapp, versión 1.0.",
        metas: [{ texto: "imagen miapp:1.0", ok: e => tieneImagen(e, "miapp:1.0") }],
        max: 1, solucion: ["docker build -t miapp:1.0 ."], pista: "La orden lleva -t con el nombre y la versión, y termina con un punto: «esta carpeta».",
        bien: "build convierte la receta (Dockerfile) en una imagen." },
      { id: "p2-2", titulo: "Abre la puerta", carpeta: CARPETA, inicio: ["docker build -t miapp:1.0 ."],
        mision: "Arranca miapp:1.0 en segundo plano con el nombre app. El programa escucha en el puerto 8000; tiene que verse en el puerto 8080 de tu equipo.",
        metas: [{ texto: "app en marcha", ok: e => activo(e, "app") }, { texto: "8080 → 8000", ok: e => puerto(e, "app", "8080:8000") }],
        max: 1, solucion: ["docker run -d --name app -p 8080:8000 miapp:1.0"], pista: "-p FUERA:DENTRO. Fuera es tu equipo; dentro es el contenedor.",
        bien: "Primero el puerto de tu equipo, después el del contenedor." },
      { id: "p2-3", titulo: "Puerto ocupado", inicio: ["docker run -d --name web -p 8080:80 nginx"],
        mision: "web ya usa el puerto 8080 de tu equipo. Arranca un segundo nginx llamado web2, sin tocar el primero.",
        metas: [{ texto: "web sigue en marcha", ok: e => activo(e, "web") && puerto(e, "web", "8080:80") }, { texto: "web2 en marcha", ok: e => activo(e, "web2") },
          { texto: "web2 publicado en otro puerto, hacia el 80", ok: e => !!cont(e, "web2") && cont(e, "web2").puertos.some(p => p.endsWith(":80")) }],
        max: 1, solucion: ["docker run -d --name web2 -p 8081:80 nginx"], pista: "Cambia solo el puerto de fuera. El de dentro (80) es el del programa y no cambia.",
        bien: "Dos contenedores pueden usar el mismo puerto por dentro; por fuera, cada uno el suyo." },
      { id: "p2-4", titulo: "Datos que sobreviven",
        mision: "Arranca una base de datos mysql llamada bd, en segundo plano, con su contraseña (variable MYSQL_ROOT_PASSWORD) y con un volumen llamado datos montado en /var/lib/mysql.",
        metas: [{ texto: "bd en marcha", ok: e => activo(e, "bd") }, { texto: "con contraseña", ok: e => !!cont(e, "bd") && !!cont(e, "bd").env.MYSQL_ROOT_PASSWORD },
          { texto: "volumen datos en /var/lib/mysql", ok: e => !!cont(e, "bd") && cont(e, "bd").volumenes.includes("datos:/var/lib/mysql") }],
        max: 1, solucion: ["docker run -d --name bd -e MYSQL_ROOT_PASSWORD=secreto -v datos:/var/lib/mysql mysql"], pista: "-e NOMBRE=valor para la variable y -v volumen:/ruta para los datos.",
        bien: "Sin el volumen, borrar el contenedor borraría la base de datos." },
      { id: "p2-5", titulo: "Se apagó solo", inicio: ["docker run -d --name bd mysql"],
        mision: "Alguien arrancó bd y se apagó al instante. Averigua por qué y déjalo en marcha con el mismo nombre.",
        metas: [{ texto: "bd en marcha", ok: e => activo(e, "bd") }, { texto: "un solo contenedor", ok: e => e.contenedores.length === 1 }],
        max: 3, solucion: ["docker logs bd", "docker rm bd", "docker run -d --name bd -e MYSQL_ROOT_PASSWORD=secreto mysql"],
        pista: "Tres pasos: leer los registros, borrar el contenedor roto y crearlo otra vez con lo que faltaba. start no sirve: repite el mismo error.",
        bien: "Diagnóstico completo: mirar los registros, entender el error y corregir la orden." },
      { id: "p2-6", titulo: "Todo de una vez", compose: true, mision: "En la carpeta hay un compose.yaml con dos servicios. Levántalos en segundo plano.",
        metas: [{ texto: "tienda-web-1 en marcha", ok: e => activo(e, "tienda-web-1") }, { texto: "tienda-bd-1 en marcha", ok: e => activo(e, "tienda-bd-1") }],
        max: 1, solucion: ["docker compose up -d"], pista: "docker compose, y después «arriba» en inglés, con la opción de segundo plano.",
        bien: "Un archivo y una orden en lugar de varios docker run largos." },
      { id: "p2-7", titulo: "Apaga sin perder datos", compose: true, inicio: ["docker compose up -d"],
        mision: "Apaga y borra los contenedores del proyecto, pero conserva los datos de la base.",
        metas: [{ texto: "ningún contenedor", ok: e => !e.contenedores.length }, { texto: "el volumen tienda_datos sigue", ok: e => e.volumenes.includes("tienda_datos") }],
        max: 1, solucion: ["docker compose down"], pista: "Lo contrario de up. Y sin la opción -v, que es la que borra los volúmenes.",
        bien: "down borra contenedores y red. Los volúmenes solo se van con -v." },
      { id: "p2-8", titulo: "Examen: a ciegas", carpeta: CARPETA, examen: true,
        mision: "Sin panel de ayuda: solo la terminal, como en la vida real. Construye la imagen tienda:1.0 y déjala en marcha con el nombre tienda, visible en el puerto 80 de tu equipo (el programa escucha en el 8000). Comprueba tú con docker ps.",
        metas: [{ texto: "imagen tienda:1.0", ok: e => tieneImagen(e, "tienda:1.0") }, { texto: "tienda en marcha", ok: e => activo(e, "tienda") && deImagen(e, "tienda", "tienda:1.0") },
          { texto: "80 → 8000", ok: e => puerto(e, "tienda", "80:8000") }],
        max: 4, solucion: ["docker build -t tienda:1.0 .", "docker run -d --name tienda -p 80:8000 tienda:1.0"],
        pista: "Dos órdenes: build con -t, y run con -d, --name y -p. Si te equivocas, docker rm -f y otra vez.",
        bien: "Construir, arrancar, publicar y comprobar sin ayuda: eso es saber lo básico de Docker." },
    ] },
    { id: "practica3", raiz: "reto3", abre: null, retos: [
      { id: "p3-1", titulo: "La receta lenta", codigo: "FROM python:3.13-slim\nWORKDIR /app\nCOPY . .\nRUN pip install -r requirements.txt\nCMD [\"python\", \"app.py\"]",
        mision: "El agente escribió este Dockerfile. Funciona. ¿Qué le pedirías cambiar?",
        opciones: ["Copiar primero requirements.txt e instalar, y después copiar el resto", "Cambiar CMD por RUN", "Quitar WORKDIR, porque no hace falta"], correcta: 0,
        pista: "Docker reutiliza los pasos que no cambiaron. ¿Qué paso se repite cada vez que tocas una línea de tu código?",
        bien: "Con COPY . . antes de instalar, cualquier cambio en el código obliga a reinstalar todas las dependencias. Con el orden correcto, ese paso sale de la caché.",
        mal: "No. CMD es lo que se ejecuta al arrancar y WORKDIR sí hace falta. Piensa en qué se repite en cada construcción." },
      { id: "p3-2", titulo: "El secreto dentro", codigo: "FROM node:22-slim\nWORKDIR /app\nCOPY . .\nENV API_KEY=sk-live-8f2c…\nRUN npm ci\nCMD [\"node\", \"server.js\"]",
        mision: "El agente dice: «añadí la clave para que funcione al arrancar». ¿Cuál es el problema?",
        opciones: ["La clave queda grabada en la imagen: quien tenga la imagen tiene la clave", "ENV no existe en un Dockerfile", "La clave debería ir en mayúsculas"], correcta: 0,
        pista: "Una imagen se comparte, se sube a registros y guarda su historial.",
        bien: "Los secretos no van en el Dockerfile ni en la imagen. Se pasan al arrancar (-e, un archivo .env que no se sube, o los secretos de compose).",
        mal: "No. ENV existe y las mayúsculas dan igual. Piensa en quién puede leer lo que hay dentro de una imagen." },
      { id: "p3-3", titulo: "«Liberar espacio»", codigo: "docker system prune -a --volumes -f",
        mision: "El disco está lleno y el agente te pide permiso para ejecutar esto. ¿Qué haces?",
        opciones: ["Lo apruebo: solo borra archivos temporales", "No lo apruebo así: borra también los volúmenes sin uso, y ahí pueden estar bases de datos", "Lo apruebo si le añado sudo"], correcta: 1,
        pista: "Lee cada opción: --volumes y -f.",
        bien: "--volumes borra datos y -f no pregunta. Antes hay que mirar qué hay (docker system df, docker volume ls) y borrar solo lo que se sabe qué es.",
        mal: "No. Esa orden borra imágenes, contenedores detenidos y también volúmenes que no estén en uso. Los volúmenes son los datos." },
      { id: "p3-4", titulo: "La base de datos a la vista", codigo: "docker run -d --name bd \\\n  -p 3306:3306 \\\n  -e MYSQL_ROOT_PASSWORD=admin123 \\\n  mysql:8.4",
        mision: "El agente propone esto para el servidor de producción. Hay dos problemas. ¿Cuáles?",
        opciones: ["Falta --rm y falta -it", "Publica la base de datos hacia fuera con una contraseña débil, y no tiene volumen para los datos", "mysql:8.4 debería ser mysql:latest"], correcta: 1,
        pista: "¿Quién necesita llegar al puerto 3306? ¿Y dónde quedan los datos si se borra el contenedor?",
        bien: "La base solo debe verla la aplicación (por la red interna de Docker), la contraseña no se escribe en la orden y los datos van en un volumen. Fijar la versión (8.4) sí estaba bien.",
        mal: "No. Fijar la versión es lo correcto, y --rm borraría la base al apagarla. Mira el puerto, la contraseña y los datos." },
      { id: "p3-5", titulo: "«Listo, ya funciona»", codigo: "Agente: Creé el Dockerfile y el compose.yaml.\nLa aplicación ya está lista y funcionando en el puerto 8080.",
        mision: "El agente escribió los archivos pero no ejecutó nada. ¿Qué respondes?",
        opciones: ["Gracias, lo subo a producción", "Demuéstralo: levanta el proyecto, enséñame docker compose ps y la respuesta de la página", "Vuelve a escribir los archivos, por si acaso"], correcta: 1,
        pista: "Escribir un archivo no es lo mismo que comprobar que funciona.",
        bien: "A un agente se le pide evidencia, no su palabra: la salida de las órdenes y la respuesta real del servicio. Si no lo probó, todavía no está hecho.",
        mal: "No. Sin ejecutar nada, «funciona» es una suposición. Pide la prueba." },
      { id: "p3-6", titulo: "La llave de todo", codigo: "docker run -it \\\n  -v /var/run/docker.sock:/var/run/docker.sock \\\n  -v ~:/trabajo \\\n  agente-de-codigo",
        mision: "Quieres dejar a un agente trabajando solo dentro de un contenedor «para que no pueda romper nada». ¿Esta orden lo consigue?",
        opciones: ["Sí: está dentro de un contenedor", "No: tiene tu carpeta personal entera y el control del Docker de tu equipo", "No: le falta la opción -d"], correcta: 1,
        pista: "Mira qué dos cosas se montan con -v.",
        bien: "Un contenedor aísla lo que no le das. Aquí se le dio toda tu carpeta personal y el socket de Docker, que equivale a ser administrador del equipo. Se monta solo la carpeta del proyecto.",
        mal: "No. Estar en un contenedor no basta: lo que cuenta es lo que le montas. Mira las dos líneas con -v." },
    ] },
  ];

  const escena = reto => preparar(reto.compose ? conCompose() : nuevo(reto.carpeta), reto.inicio);
  const logrado = (reto, e) => reto.metas.every(m => m.ok(e));

  if (typeof module !== "undefined") module.exports = { MODULOS, escena, logrado };
  if (typeof document === "undefined") return;

  const { crear, boton, terminal } = S;

  function leer() {
    let d = {};
    try { d = JSON.parse(localStorage.getItem("docker-practica") || "{}") || {}; } catch (e) {}
    d.hechos = d.hechos || {}; d.completas = d.completas || {}; d.libre = d.libre || {};
    return d;
  }
  function guardar(d) {
    try { localStorage.setItem("docker-practica", JSON.stringify(d)); } catch (e) {}
    if (window.candados) window.candados();
  }

  function modulo(M) {
    const raiz = document.getElementById(M.raiz);
    if (!raiz) return;
    const total = M.retos.length;
    const estado = crear("div", "reto-estado"), niveles = crear("div", "reto-niveles");
    const titulo = crear("h3", "reto-titulo"), mision = crear("p", "reto-mision"), meta = crear("div", "reto-meta");
    const cuenta = crear("div", "reto-cuenta"), zona = crear("div"), pie = crear("div", "lab-botones reto-pie"), fin = crear("p", "reto-fin");
    raiz.append(estado, niveles, titulo, mision, meta, cuenta, zona, pie, fin);

    let datos = leer(), actual = 0, reto, term = null, usadas = 0, historia = [], resuelto = false, msg = null;

    const hechos = () => M.retos.filter(x => datos.hechos[x.id]).length;
    const pendiente = () => { const k = M.retos.findIndex(x => !datos.hechos[x.id]); return k < 0 ? total - 1 : k; };

    function decir(t, bien) {
      if (term) { term.decir(t, bien); return; }
      msg.textContent = t;
      msg.classList.toggle("logrado", !!bien);
      if (window.narrador) window.narrador.decir(t);
    }

    function pintar() {
      const completa = hechos() === total;
      estado.replaceChildren(crear("span", "", "Llevas " + hechos() + " de " + total + " retos." +
        (completa || !M.abre ? "" : " Al completarlos se abre " + M.abreTitulo + ".")));
      if (M.abre && !completa && window.cerrado && window.cerrado(M.abre))
        boton(estado, "Abrir sin practicar", "reto-saltar", () => {
          datos = leer(); datos.libre[M.abre] = true; guardar(datos);
          location.hash = "#" + M.abre;
        }, "Si ya dominas esto, puedes pasar sin resolver los retos");
      niveles.replaceChildren();
      M.retos.forEach((x, k) => {
        const b = boton(niveles, (k + 1) + (datos.hechos[x.id] ? " ✓" : ""), "", () => abrir(k), x.titulo);
        b.disabled = k > pendiente();
        b.classList.toggle("elegido", k === actual);
        b.classList.toggle("hecho", !!datos.hechos[x.id]);
        b.setAttribute("aria-label", "Reto " + (k + 1) + ": " + x.titulo + (datos.hechos[x.id] ? " (resuelto)" : ""));
      });
      titulo.textContent = "Reto " + (actual + 1) + " de " + total + " · " + reto.titulo;
      mision.textContent = reto.mision;
      meta.replaceChildren();
      if (reto.metas) {
        meta.append("Objetivo:");
        // En el examen las metas no se marcan hasta resolverlo: hay que comprobar con docker ps.
        reto.metas.forEach(m => meta.append(crear("b", (!reto.examen || resuelto) && m.ok(term.estado()) ? "ok" : "", m.texto)));
        cuenta.textContent = "Órdenes usadas: " + usadas + " de " + reto.max + " como máximo (no cuentan las que solo miran, como docker ps o docker logs, ni las que dan error)";
      } else cuenta.textContent = "";
      pie.replaceChildren();
      if (reto.metas) {
        boton(pie, "Deshacer", "", deshacer, "Quita la última orden").disabled = !historia.length || resuelto;
        boton(pie, "Reiniciar", "", () => empezar(), "Vuelve al estado inicial del reto");
      }
      boton(pie, "Pista", "", () => decir("Pista: " + reto.pista));
      if (resuelto && actual < total - 1) boton(pie, "Siguiente reto →", "puerta", () => abrir(actual + 1));
      fin.hidden = !completa;
      if (completa) {
        if (M.abre) {
          fin.replaceChildren("Práctica completa. Ya puedes seguir con ");
          const a = crear("a", "", M.abreTitulo);
          a.href = "#" + M.abre;
          fin.append(a, ".");
        } else fin.textContent = "Práctica completa. Ya sabes qué mirar antes de aprobarle algo a un agente.";
      }
    }

    function marcar() {
      resuelto = true;
      datos = leer();
      datos.hechos[reto.id] = true;
      if (M.retos.every(x => datos.hechos[x.id])) datos.completas[M.id] = true;
      guardar(datos);
    }

    // Órdenes que solo miran: no gastan intentos.
    const soloMira = linea => /^(ls|cat|clear|help)\b|^docker\s+(ps|images|logs|volume ls|network ls|compose ps|compose logs|--version|version|help)\b/.test(linea.trim().replace(/\s+/g, " "));

    function empezar() {
      usadas = 0; historia = []; resuelto = false;
      if (term) term.reiniciar("Estado de partida del reto. " + (reto.examen ? "Aquí no hay panel: mira con docker ps." : "Mira el panel y decide la orden."));
      pintar();
    }

    function deshacer() {
      if (!historia.length) return;
      term.poner(historia.pop()); usadas--;
      decir("Se quitó la última orden.");
      pintar();
    }

    function abrir(k) {
      actual = k; reto = M.retos[k]; term = null; msg = null;
      zona.replaceChildren();
      if (reto.metas) {
        let antes = null;
        const caja = crear("div", "reto-term");
        zona.append(caja);
        term = terminal(caja, { inicio: () => escena(reto), sinReinicio: true, sinPanel: !!reto.examen,
          puede: linea => {
            if (resuelto) { term.decir("Este reto ya está resuelto. Pulsa «Reiniciar» para repetirlo o pasa al siguiente."); return false; }
            if (!soloMira(linea) && usadas >= reto.max) { term.decir("Se acabaron las órdenes de este reto y no llegaste al objetivo. Pulsa «Deshacer» o «Reiniciar»."); return false; }
            antes = term.estado();
            return true;
          },
          alEjecutar: (r, linea) => {
            if (!soloMira(linea) && !r.error) { usadas++; historia.push(antes); }   // un error no gasta: se aprende leyéndolo
            if (logrado(reto, term.estado())) { marcar(); term.decir("¡Logrado! " + reto.bien, true); }
            pintar();
          } });
      } else {
        // Reto de revisión: lo que propuso el agente y tres respuestas.
        const codigo = crear("pre", "reto-codigo"), fila = crear("div", "reto-opciones");
        codigo.append(crear("code", "", reto.codigo));
        msg = crear("div", "lab-msg");
        msg.setAttribute("aria-live", "polite");
        reto.opciones.forEach((op, i) => boton(fila, op, "", ev => {
          [...fila.children].forEach(b => b.classList.toggle("elegido", b === ev.currentTarget));
          if (i === reto.correcta) { marcar(); decir("Correcto. " + reto.bien, true); } else decir(reto.mal);
          pintar();
        }));
        zona.append(codigo, fila, msg);
        resuelto = false;
      }
      empezar();
    }

    abrir(pendiente());
    // Si otra pestaña o el botón «Abrir sin practicar» cambian lo guardado, se pone al día.
    addEventListener("hashchange", () => { datos = leer(); pintar(); });
  }

  MODULOS.forEach(modulo);
})();
