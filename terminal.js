// Terminal simulada de Docker. No ejecuta Docker de verdad: imita lo que respondería, para poder
// practicar en el navegador (también en el celular) sin instalar nada y sin romper nada.
// La primera parte son funciones puras (probables con Node: node probar.js); la segunda, la pantalla.
(function () {
  // Imágenes que "existen" en Docker Hub para este simulador.
  //  saluda: imprime un mensaje y termina.   tarea: ejecuta una orden y termina.
  //  servicio: se queda en marcha escuchando en un puerto.
  const HUB = {
    "hello-world": { tipo: "saluda", mb: "20.4kB" },
    nginx: { tipo: "servicio", puerto: 80, mb: "192MB", arranque: "nginx: listo para recibir conexiones en el puerto 80" },
    mysql: { tipo: "servicio", puerto: 3306, mb: "859MB", exige: "MYSQL_ROOT_PASSWORD",
      arranque: "[Server] mysqld: ready for connections. port: 3306",
      falla: "[ERROR] [Entrypoint]: Database is uninitialized and password option is not specified\n    You need to specify one of the following as an environment variable:\n    - MYSQL_ROOT_PASSWORD\n    - MYSQL_ALLOW_EMPTY_PASSWORD\n    - MYSQL_RANDOM_ROOT_PASSWORD" },
    redis: { tipo: "servicio", puerto: 6379, mb: "138MB", arranque: "* Ready to accept connections tcp" },
    alpine: { tipo: "tarea", mb: "8.3MB" },
    ubuntu: { tipo: "tarea", mb: "78.1MB" },
    python: { tipo: "tarea", mb: "1.02GB" },
    node: { tipo: "tarea", mb: "1.13GB" },
  };
  const APODOS = ["feliz_turing", "audaz_hopper", "sereno_lovelace", "curioso_ritchie", "agil_hamilton", "atento_knuth", "firme_liskov", "vivo_dijkstra"];
  const AYUDA = "Órdenes que entiende este simulador:\n" +
    "  docker pull | images | run | ps | stop | start | restart | rm | rmi | logs | exec | build\n" +
    "  docker volume create|ls|rm    docker network create|ls|rm    docker container prune\n" +
    "  docker compose up|down|ps     ls    cat ARCHIVO    clear";

  const copia = x => JSON.parse(JSON.stringify(x));
  const ident = n => ((n * 2654435761) >>> 0).toString(16).padStart(8, "0") + ((n * 40503) & 0xffff).toString(16).padStart(4, "0");
  const partir = ref => { const i = ref.lastIndexOf(":"); return i > 0 ? [ref.slice(0, i), ref.slice(i + 1)] : [ref, "latest"]; };
  const completo = ref => partir(ref).join(":");

  // carpeta: archivos de la carpeta donde "estamos" ({ nombre: texto }). compose: servicios del compose.yaml.
  function nuevo(carpeta, compose, proyecto) {
    return { imagenes: [], contenedores: [], volumenes: [], redes: ["bridge"], carpeta: carpeta || {},
      compose: compose || null, proyecto: proyecto || "proyecto", n: 0 };
  }

  function palabras(linea) {
    const res = [];
    linea.replace(/"([^"]*)"|'([^']*)'|(\S+)/g, (_, a, b, c) => { res.push(a != null ? a : b != null ? b : c); return ""; });
    return res;
  }

  function tabla(cab, filas) {
    const anchos = cab.map((c, i) => Math.max(c.length, ...filas.map(f => String(f[i]).length)));
    return [cab].concat(filas).map(f => f.map((x, i) => String(x).padEnd(anchos[i] + 3)).join("").trimEnd()).join("\n");
  }

  const buscar = (e, ref) => e.contenedores.find(c => c.nombre === ref || c.id.startsWith(ref));
  const imagenDe = (e, ref) => e.imagenes.find(i => i.nombre + ":" + i.etiqueta === completo(ref));
  const estadoTexto = c => (c.estado === "activo" ? "Up 5 seconds" : "Exited (" + c.salida + ") 3 seconds ago");
  const puertosTexto = c => (c.estado === "activo" ? c.puertos.map(p => "0.0.0.0:" + p.split(":")[0] + "->" + p.split(":")[1] + "/tcp")
    .concat(c.puertos.length || !c.expone ? [] : [c.expone + "/tcp"]).join(", ") : "");

  function traer(e, ref) {
    const [nombre, etiqueta] = partir(ref);
    if (!HUB[nombre]) return null;
    const img = { nombre, etiqueta, id: ident(1000 + nombre.length * 37 + etiqueta.length), mb: HUB[nombre].mb, tipo: HUB[nombre].tipo };
    e.imagenes.push(img);
    return img;
  }
  const bajada = ref => partir(ref)[1] + ": Pulling from library/" + partir(ref)[0] + "\nDigest: sha256:4f2a…c91e\nStatus: Downloaded newer image for " + completo(ref);

  // Crea y arranca un contenedor. o = { imagen, nombre, puertos, volumenes, env, orden, d, it, rm, red }.
  function lanzar(e, o) {
    const sal = [];
    let img = imagenDe(e, o.imagen);
    if (!img) {
      if (!HUB[partir(o.imagen)[0]]) return { error: "Unable to find image '" + completo(o.imagen) + "' locally\ndocker: Error response from daemon: pull access denied for " +
        partir(o.imagen)[0] + ", repository does not exist or may require 'docker login'.",
        explica: "No tienes una imagen con ese nombre y tampoco existe en Docker Hub. Revisa cómo está escrito, o constrúyela antes con docker build." };
      sal.push("Unable to find image '" + completo(o.imagen) + "' locally", bajada(o.imagen));
      img = traer(e, o.imagen);
    }
    if (o.nombre && e.contenedores.some(c => c.nombre === o.nombre))
      return { error: 'docker: Error response from daemon: Conflict. The container name "/' + o.nombre + '" is already in use by container "' +
        buscar(e, o.nombre).id + '". You have to remove (or rename) that container to be able to reuse that name.',
        explica: "Ya existe un contenedor llamado " + o.nombre + ", aunque esté detenido. Si quieres ese mismo contenedor, usa docker start " + o.nombre +
          ". Si quieres uno nuevo, bórralo antes con docker rm " + o.nombre + "." };
    for (const p of o.puertos) {
      if (!/^\d+:\d+$/.test(p)) return { error: "docker: invalid publish opts format (should be name=value but got '" + p + "').",
        explica: "El puerto se escribe como dos números: -p PUERTO_DE_TU_EQUIPO:PUERTO_DEL_CONTENEDOR. Por ejemplo -p 8080:80." };
      const fuera = p.split(":")[0];
      const otro = e.contenedores.find(c => c.estado === "activo" && c.puertos.some(q => q.split(":")[0] === fuera));
      if (otro) return { error: "docker: Error response from daemon: Bind for 0.0.0.0:" + fuera + " failed: port is already allocated.",
        explica: "El puerto " + fuera + " de tu equipo ya lo usa el contenedor " + otro.nombre + ". Un puerto del equipo solo puede ser de uno. Elige otro, por ejemplo -p " +
          (Number(fuera) + 1) + ":" + p.split(":")[1] + "." };
    }
    for (const v of o.volumenes) {
      const origen = v.split(":")[0];
      if (v.includes(":") && !/^[.\/~]|^[A-Za-z]:/.test(origen) && !e.volumenes.includes(origen)) e.volumenes.push(origen);
    }
    e.n++;
    const info = HUB[img.nombre] || { tipo: img.tipo, puerto: img.puerto, arranque: "Servidor escuchando en el puerto " + img.puerto };
    const c = { id: ident(e.n), nombre: o.nombre || APODOS[(e.n - 1) % APODOS.length], imagen: o.imagen.includes(":") ? o.imagen : img.nombre,
      estado: "activo", salida: 0, puertos: o.puertos, volumenes: o.volumenes, env: o.env, orden: o.orden.join(" "),
      expone: info.puerto || null, registro: [], red: o.red || "bridge", proyecto: o.proyecto || "" };
    e.contenedores.push(c);
    let explica;
    const termina = (codigo, texto) => { c.estado = "detenido"; c.salida = codigo; explica = texto; };
    if (info.tipo === "saluda") {
      c.registro.push("Hello from Docker!", "This message shows that your installation appears to be working correctly.");
      sal.push("", ...c.registro);
      termina(0, "Docker creó un contenedor a partir de la imagen hello-world, el programa de dentro escribió su saludo y terminó. " +
        "Un contenedor vive mientras vive su programa: este ya está detenido, pero sigue existiendo (míralo con docker ps -a).");
    } else if (info.tipo === "tarea") {
      const [prog, ...resto] = o.orden;
      if (prog === "echo") {
        c.registro.push(resto.join(" "));
        sal.push(resto.join(" "));
        termina(0, "El contenedor arrancó, ejecutó echo, escribió el texto y terminó. Queda detenido, no borrado.");
      } else if (prog === "sleep" || prog === "tail") {
        if (o.d) explica = "El contenedor quedó en marcha en segundo plano ejecutando " + prog + ". Seguirá activo mientras esa orden no termine.";
        else termina(130, "Sin -d la terminal se queda ocupada esperando a que el programa termine. En este simulador pulsamos Ctrl+C por ti: el contenedor quedó detenido.");
      } else if (!prog && o.it) {
        sal.push("/ # exit");
        termina(0, "Con -it se abre una consola dentro del contenedor. En este simulador escribimos exit por ti: al cerrar la consola, el contenedor se detiene.");
      } else if (!prog) {
        termina(0, "Esta imagen no trae un servicio: sin una orden que ejecutar, el contenedor arranca y termina enseguida. Dale una orden (por ejemplo echo hola) o usa -it para entrar.");
      } else {
        c.registro.push("(salida de " + o.orden.join(" ") + ")");
        sal.push(c.registro[0]);
        termina(0, "El contenedor ejecutó la orden y terminó.");
      }
    } else if (info.exige && !(info.exige in o.env)) {
      c.registro.push(...info.falla.split("\n"));
      if (!o.d) sal.push(info.falla);
      termina(1, "El contenedor arrancó y se apagó solo con un error (código 1). " + (o.d ? "Con -d no ves el motivo en pantalla: " : "") +
        "el motivo está en docker logs " + c.nombre + ". A esta imagen le falta una variable obligatoria: -e " + info.exige + "=…");
    } else {
      c.registro.push(info.arranque);
      if (o.d) explica = "El contenedor " + c.nombre + " quedó en marcha en segundo plano (-d)." +
        (o.puertos.length ? " El puerto " + o.puertos[0].split(":")[0] + " de tu equipo lleva al puerto " + o.puertos[0].split(":")[1] + " del contenedor."
          : " No publicaste ningún puerto: desde tu navegador no se puede llegar a él.") +
        (o.volumenes.length ? " Lo que escriba en " + o.volumenes[0].split(":")[1] + " se guarda fuera del contenedor." : "");
      else {
        sal.push(info.arranque, "^C");
        termina(0, "Sin -d el servicio ocupa la terminal y no puedes escribir nada más. En este simulador pulsamos Ctrl+C por ti: el contenedor quedó detenido. Para dejarlo en marcha usa -d.");
      }
    }
    if (o.d) sal.push(c.id + ident(e.n + 77) + ident(e.n + 78) + ident(e.n + 79) + ident(e.n + 80) + "abcd");
    if (o.rm && c.estado === "detenido") {
      e.contenedores.pop();
      explica += " Como usaste --rm, el contenedor se borró solo al terminar.";
    }
    return { salida: sal.join("\n"), explica, falla: c.salida === 1 && c.estado === "detenido" };
  }

  function ordenRun(e, args) {
    const o = { imagen: null, nombre: null, puertos: [], volumenes: [], env: {}, orden: [], d: false, it: false, rm: false, red: null };
    const conValor = { "-p": "puertos", "--publish": "puertos", "-v": "volumenes", "--volume": "volumenes" };
    for (let i = 0; i < args.length; i++) {
      const a = args[i];
      if (o.imagen) { o.orden.push(a); continue; }
      if (a in conValor) o[conValor[a]].push(args[++i] || "");
      else if (a === "--name") o.nombre = args[++i];
      else if (a.startsWith("--name=")) o.nombre = a.slice(7);
      else if (a === "-e" || a === "--env") { const [k, ...v] = (args[++i] || "").split("="); o.env[k] = v.join("="); }
      else if (a === "--network") o.red = args[++i];
      else if (a === "--rm") o.rm = true;
      else if (a === "-d" || a === "--detach") o.d = true;
      else if (/^-[dit]+$/.test(a)) { if (a.includes("d")) o.d = true; if (a.includes("i") || a.includes("t")) o.it = true; }
      else if (a.startsWith("-")) return { error: "unknown flag: " + a + "\nSee 'docker run --help'.",
        explica: "El simulador no conoce la opción " + a + ". Las que entiende: -d, --name, -p, -v, -e, --rm, -it, --network." };
      else o.imagen = a;
    }
    if (!o.imagen) return { error: '"docker run" requires at least 1 argument.\nUsage:  docker run [OPTIONS] IMAGE [COMMAND] [ARG...]',
      explica: "Falta decir qué imagen usar. La forma es: docker run OPCIONES IMAGEN. Las opciones van antes del nombre de la imagen." };
    if (o.red && !e.redes.includes(o.red)) return { error: "docker: Error response from daemon: network " + o.red + " not found.",
      explica: "Esa red no existe. Créala antes con docker network create " + o.red + "." };
    return lanzar(e, o);
  }

  // Aplica una orden a varios contenedores (stop, start, rm...).
  function porCada(e, refs, verbo, hacer) {
    if (!refs.length) return { error: '"docker ' + verbo + '" requires at least 1 argument.', explica: "Falta decir a qué contenedor. Usa su nombre o el comienzo de su identificador (míralos con docker ps -a)." };
    const sal = [], notas = [];
    let fallo = false;
    for (const ref of refs) {
      const c = buscar(e, ref);
      if (!c) { sal.push("Error response from daemon: No such container: " + ref); notas.push("No hay ningún contenedor llamado " + ref + ". Mira los nombres con docker ps -a."); fallo = true; continue; }
      const r = hacer(c);
      if (r.error) { sal.push(r.error); fallo = true; } else sal.push(ref);
      notas.push(r.explica);
    }
    return fallo ? { error: sal.join("\n"), explica: notas.join(" ") } : { salida: sal.join("\n"), explica: notas.join(" ") };
  }

  function ordenCompose(e, args) {
    const sub = args[0], P = e.proyecto;
    if (!e.compose) return { error: "no configuration file provided: not found",
      explica: "docker compose busca un archivo compose.yaml en la carpeta actual, y aquí no hay ninguno (compruébalo con ls)." };
    const mios = () => e.contenedores.filter(c => c.proyecto === P);
    if (sub === "up") {
      if (!args.includes("-d")) return { error: "(el simulador solo admite docker compose up -d)",
        explica: "Sin -d, compose ocupa la terminal mostrando los registros de todos los servicios. Aquí úsalo siempre con -d." };
      const sal = [], red = P + "_default";
      if (!e.redes.includes(red)) { e.redes.push(red); sal.push(" ✔ Network " + red + "  Created"); }
      for (const s of e.compose) {
        const nombre = P + "-" + s.nombre + "-1", ya = buscar(e, nombre);
        (s.volumenes || []).forEach(v => { const vol = P + "_" + v.split(":")[0]; if (!e.volumenes.includes(vol)) { e.volumenes.push(vol); sal.push(" ✔ Volume " + vol + "  Created"); } });
        if (ya && ya.estado === "activo") { sal.push(" ✔ Container " + nombre + "  Running"); continue; }
        if (ya) { ya.estado = "activo"; sal.push(" ✔ Container " + nombre + "  Started"); continue; }
        let imagen = s.imagen;
        if (s.construir) {
          imagen = P + "-" + s.nombre;
          if (!imagenDe(e, imagen)) { e.imagenes.push({ nombre: imagen, etiqueta: "latest", id: ident(2000 + e.imagenes.length), mb: "141MB", tipo: "servicio", puerto: s.puerto, local: true }); sal.push(" ✔ " + s.nombre + "  Built"); }
        }
        const r = lanzar(e, { imagen, nombre, puertos: s.puertos || [], volumenes: (s.volumenes || []).map(v => P + "_" + v), env: s.env || {}, orden: [], d: true, red, proyecto: P });
        if (r.error) return r;
        sal.push(" ✔ Container " + nombre + "  Started");
      }
      return { salida: sal.join("\n"), explica: "Compose leyó compose.yaml y levantó todo de una vez: " + e.compose.length + " contenedores (" +
        e.compose.map(s => s.nombre).join(" y ") + "), una red para que se encuentren por su nombre y los volúmenes que pide el archivo. Es lo mismo que varios docker run, pero escrito en un archivo." };
    }
    if (sub === "down") {
      const borraVol = args.includes("-v") || args.includes("--volumes");
      const sal = mios().map(c => " ✔ Container " + c.nombre + "  Removed");
      if (!sal.length && !e.redes.includes(P + "_default")) return { salida: "", explica: "No había nada de este proyecto en marcha." };
      e.contenedores = e.contenedores.filter(c => c.proyecto !== P);
      e.redes = e.redes.filter(r => r !== P + "_default");
      sal.push(" ✔ Network " + P + "_default  Removed");
      if (borraVol) { e.volumenes.filter(v => v.startsWith(P + "_")).forEach(v => sal.push(" ✔ Volume " + v + "  Removed")); e.volumenes = e.volumenes.filter(v => !v.startsWith(P + "_")); }
      return { salida: sal.join("\n"), explica: "Compose detuvo y borró los contenedores y la red del proyecto. " +
        (borraVol ? "Con -v borró también los volúmenes: los datos guardados se perdieron para siempre." : "Los volúmenes siguen ahí: los datos no se pierden y vuelven al hacer up otra vez.") };
    }
    if (sub === "ps") return { salida: tabla(["NAME", "IMAGE", "SERVICE", "STATUS", "PORTS"], mios().map(c => [c.nombre, c.imagen, c.nombre.split("-").slice(-2, -1)[0], estadoTexto(c), puertosTexto(c)])),
      explica: mios().length ? "Estos son los contenedores de este proyecto de compose." : "Este proyecto no tiene contenedores en marcha. Levántalo con docker compose up -d." };
    if (sub === "logs") return { salida: mios().map(c => c.registro.map(l => c.nombre + "  | " + l).join("\n")).join("\n"), explica: "Los registros de todos los servicios juntos, con el nombre de cada uno delante." };
    return { error: "unknown docker command: \"compose " + (sub || "") + "\"", explica: "De compose, el simulador entiende: up -d, down, down -v, ps y logs." };
  }

  // Ejecuta una línea. Devuelve { estado (nuevo, sin tocar el anterior), salida, explica, error }.
  function ejecutar(anterior, linea) {
    const e = copia(anterior), p = palabras(linea.trim());
    const fin = r => ({ estado: r.error && !r.falla ? anterior : e, salida: r.error || r.salida || "", explica: r.explica || "", error: !!r.error });
    if (!p.length) return fin({ salida: "" });
    if (p[0] === "ls") return fin({ salida: Object.keys(e.carpeta).join("  ") || "(carpeta vacía)", explica: "Estos son los archivos de la carpeta donde estás. Docker construye con lo que hay aquí." });
    if (p[0] === "cat") return fin(p[1] in e.carpeta ? { salida: e.carpeta[p[1]], explica: "Contenido de " + p[1] + "." }
      : { error: "cat: " + (p[1] || "") + ": No such file or directory", explica: "Ese archivo no está en la carpeta. Mira cuáles hay con ls." });
    if (p[0] === "clear") return fin({ salida: "\f" });
    if (p[0] === "help") return fin({ salida: AYUDA, explica: "Esta terminal solo entiende órdenes de Docker y tres ayudas: ls, cat y clear." });
    if (p[0] === "docker-compose") return fin({ error: "docker-compose: command not found", explica: "La orden antigua docker-compose (con guion) ya no se usa. Ahora es docker compose, separado por un espacio." });
    if (p[0] !== "docker") return fin({ error: p[0] + ": command not found", explica: "Esta terminal es un simulador de Docker: las órdenes empiezan por docker. Escribe help para ver la lista." });
    let [, sub, ...args] = p;
    if (sub === "container" && args[0] !== "prune") { sub = args[0] === "ls" ? "ps" : args[0]; args = args.slice(1); }
    if (sub === "image" && args[0] === "ls") { sub = "images"; args = []; }
    if (sub === "image" && args[0] === "rm") { sub = "rmi"; args = args.slice(1); }
    if (!sub || sub === "help" || sub === "--help") return fin({ salida: AYUDA, explica: "Estas son las órdenes que entiende el simulador. Docker de verdad tiene muchas más." });
    if (sub === "--version" || sub === "version") return fin({ salida: "Docker version 28.3.0 (simulado)", explica: "Si esta orden responde en tu equipo, Docker está instalado." });

    if (sub === "pull") {
      if (!args[0]) return fin({ error: '"docker pull" requires exactly 1 argument.', explica: "Falta el nombre de la imagen: docker pull nginx." });
      if (imagenDe(e, args[0])) return fin({ salida: "Status: Image is up to date for " + completo(args[0]), explica: "Esa imagen ya estaba descargada en tu equipo. No se baja dos veces." });
      if (!traer(e, args[0])) return fin({ error: "Error response from daemon: pull access denied for " + partir(args[0])[0] + ", repository does not exist or may require 'docker login'.",
        explica: "No existe ninguna imagen pública con ese nombre. Revisa cómo está escrito. En este simulador existen: " + Object.keys(HUB).join(", ") + "." });
      return fin({ salida: bajada(args[0]), explica: "Descargaste la imagen " + completo(args[0]) + " desde Docker Hub. Una imagen es una plantilla guardada en tu disco: todavía no hay nada en marcha." +
        (args[0].includes(":") ? "" : " Como no dijiste qué versión, Docker bajó la etiqueta latest.") });
    }
    if (sub === "images") return fin({ salida: tabla(["REPOSITORY", "TAG", "IMAGE ID", "SIZE"], e.imagenes.map(i => [i.nombre, i.etiqueta, i.id, i.mb])),
      explica: e.imagenes.length ? "Tienes " + e.imagenes.length + (e.imagenes.length === 1 ? " imagen guardada" : " imágenes guardadas") + " en tu equipo. Las imágenes son plantillas: no gastan memoria, solo disco."
        : "Todavía no tienes ninguna imagen. Trae una con docker pull, o constrúyela con docker build." });
    if (sub === "run") return fin(ordenRun(e, args));
    if (sub === "ps") {
      const todos = args.includes("-a") || args.includes("--all");
      const lista = e.contenedores.filter(c => todos || c.estado === "activo");
      const ocultos = e.contenedores.length - lista.length;
      return fin({ salida: tabla(["CONTAINER ID", "IMAGE", "STATUS", "PORTS", "NAMES"], lista.map(c => [c.id, c.imagen, estadoTexto(c), puertosTexto(c), c.nombre])),
        explica: (lista.length ? "Hay " + lista.length + (todos ? " en total" : " en marcha") + "." : todos ? "No existe ningún contenedor." : "No hay ningún contenedor en marcha.") +
          (ocultos ? " Ojo: hay " + ocultos + " detenido" + (ocultos > 1 ? "s" : "") + " que docker ps no muestra. Para verlos: docker ps -a." : "") });
    }
    if (sub === "stop") return fin(porCada(e, args, "stop", c => {
      if (c.estado !== "activo") return { explica: c.nombre + " ya estaba detenido." };
      c.estado = "detenido"; c.salida = 0;
      return { explica: "Detuviste " + c.nombre + ". Sigue existiendo, con sus archivos: puedes volver a encenderlo con docker start " + c.nombre + "." };
    }));
    if (sub === "start" || sub === "restart") return fin(porCada(e, args, sub, c => {
      const ocupado = c.puertos.map(q => q.split(":")[0]).find(f => e.contenedores.some(x => x !== c && x.estado === "activo" && x.puertos.some(q => q.split(":")[0] === f)));
      if (ocupado) return { error: "Error response from daemon: Bind for 0.0.0.0:" + ocupado + " failed: port is already allocated", explica: "No puede arrancar: otro contenedor ya usa el puerto " + ocupado + " de tu equipo." };
      const info = HUB[partir(c.imagen)[0]] || {};
      if (info.exige && !(info.exige in c.env)) { c.salida = 1; return { explica: c.nombre + " arrancó y se volvió a apagar por el mismo error: start repite el contenedor tal como se creó. Hay que borrarlo y crearlo de nuevo con la variable que falta." }; }
      c.estado = "activo";
      return { explica: "Encendiste otra vez el mismo contenedor " + c.nombre + ", con las mismas opciones con que se creó. No es uno nuevo." };
    }));
    if (sub === "rm") {
      const fuerza = args.includes("-f") || args.includes("--force");
      return fin(porCada(e, args.filter(a => !a.startsWith("-")), "rm", c => {
        if (c.estado === "activo" && !fuerza) return { error: "Error response from daemon: cannot remove container \"/" + c.nombre + "\": container is running: stop the container before removing or force remove",
          explica: c.nombre + " está en marcha y Docker no borra contenedores encendidos. Deténlo antes con docker stop " + c.nombre + ", o usa docker rm -f " + c.nombre + "." };
        e.contenedores = e.contenedores.filter(x => x !== c);
        return { explica: "Borraste el contenedor " + c.nombre + ". Lo que había escrito dentro se perdió; la imagen y los volúmenes siguen intactos." };
      }));
    }
    if (sub === "container" && args[0] === "prune") {
      const antes = e.contenedores.length;
      e.contenedores = e.contenedores.filter(c => c.estado === "activo");
      return fin({ salida: "Deleted Containers: " + (antes - e.contenedores.length), explica: "Se borraron todos los contenedores detenidos (" + (antes - e.contenedores.length) + "). Los que estaban en marcha siguen." });
    }
    if (sub === "rmi") {
      if (!args[0]) return fin({ error: '"docker rmi" requires at least 1 argument.', explica: "Falta el nombre de la imagen." });
      const img = imagenDe(e, args[0]);
      if (!img) return fin({ error: "Error response from daemon: No such image: " + completo(args[0]), explica: "No tienes esa imagen. Mira las que hay con docker images." });
      const usa = e.contenedores.find(c => completo(c.imagen) === completo(args[0]));
      if (usa) return fin({ error: "Error response from daemon: conflict: unable to remove repository reference \"" + args[0] + "\" (must force) - container " + usa.id + " is using its referenced image " + img.id,
        explica: "No se puede borrar la imagen porque el contenedor " + usa.nombre + " salió de ella (aunque esté detenido). Borra antes el contenedor con docker rm " + usa.nombre + "." });
      e.imagenes = e.imagenes.filter(i => i !== img);
      return fin({ salida: "Untagged: " + completo(args[0]) + "\nDeleted: sha256:" + img.id + "…", explica: "Borraste la imagen de tu disco. Si la necesitas otra vez, se vuelve a descargar o a construir." });
    }
    if (sub === "logs") {
      const c = buscar(e, args.filter(a => !a.startsWith("-"))[0] || "");
      if (!c) return fin({ error: "Error response from daemon: No such container: " + (args[0] || ""), explica: "Di de qué contenedor quieres ver los registros: docker logs NOMBRE." });
      return fin({ salida: c.registro.join("\n"), explica: "Esto es lo que el programa del contenedor " + c.nombre + " ha escrito. Es el primer sitio donde mirar cuando algo falla" +
        (c.salida === 1 ? ": aquí está el motivo por el que se apagó." : ".") });
    }
    if (sub === "exec") {
      const limpio = args.filter(a => !/^-[it]+$/.test(a)), c = buscar(e, limpio[0] || "");
      if (!c) return fin({ error: "Error response from daemon: No such container: " + (limpio[0] || ""), explica: "La forma es: docker exec CONTENEDOR ORDEN." });
      if (c.estado !== "activo") return fin({ error: "Error response from daemon: container " + c.id + " is not running", explica: "exec ejecuta una orden dentro de un contenedor encendido, y " + c.nombre + " está detenido. Enciéndelo con docker start " + c.nombre + "." });
      const orden = limpio.slice(1);
      if (!orden.length) return fin({ error: '"docker exec" requires at least 2 arguments.', explica: "Falta la orden que quieres ejecutar dentro: por ejemplo docker exec " + c.nombre + " ls." });
      const sal = orden[0] === "ls" ? "bin  etc  home  usr  var" : orden[0] === "env" ? Object.keys(c.env).map(k => k + "=" + c.env[k]).concat("HOSTNAME=" + c.id).join("\n")
        : /^(sh|bash)$/.test(orden[0]) ? "# exit" : "(salida de " + orden.join(" ") + ")";
      return fin({ salida: sal, explica: /^(sh|bash)$/.test(orden[0]) ? "Abriste una consola dentro de " + c.nombre + " (aquí escribimos exit por ti). El contenedor sigue en marcha: exec no lo detiene al salir."
        : "La orden se ejecutó dentro del contenedor " + c.nombre + ", no en tu equipo. Lo que ves es el interior del contenedor." });
    }
    if (sub === "build") {
      let etq = null, ruta = null;
      for (let i = 0; i < args.length; i++) { if (args[i] === "-t" || args[i] === "--tag") etq = args[++i]; else if (!args[i].startsWith("-")) ruta = args[i]; }
      if (!ruta) return fin({ error: 'ERROR: "docker buildx build" requires exactly 1 argument.\nUsage:  docker buildx build [OPTIONS] PATH | URL | -', explica: "Falta decir dónde están los archivos. Casi siempre es un punto al final, que significa «esta carpeta»: docker build -t nombre ." });
      if (!("Dockerfile" in e.carpeta)) return fin({ error: "ERROR: failed to solve: failed to read dockerfile: open Dockerfile: no such file or directory", explica: "En esta carpeta no hay un archivo llamado Dockerfile (compruébalo con ls). Sin receta no hay imagen." });
      if (!etq) return fin({ error: "(el simulador pide ponerle nombre a la imagen con -t)", explica: "Sin -t la imagen queda sin nombre y luego cuesta usarla. Ponle uno: docker build -t miapp:1.0 ." });
      const [nombre, etiqueta] = partir(etq);
      e.imagenes = e.imagenes.filter(i => !(i.nombre === nombre && i.etiqueta === etiqueta));
      e.imagenes.push({ nombre, etiqueta, id: ident(3000 + e.imagenes.length + etq.length), mb: "141MB", tipo: "servicio", puerto: 8000, local: true });
      const pasos = e.carpeta.Dockerfile.split("\n").filter(l => /^[A-Z]+ /.test(l));
      return fin({ salida: "[+] Building 12.4s (" + (pasos.length + 2) + "/" + (pasos.length + 2) + ") FINISHED\n" + pasos.map((l, i) => " => [" + (i + 1) + "/" + pasos.length + "] " + l).join("\n") +
        "\n => naming to docker.io/library/" + nombre + ":" + etiqueta, explica: "Docker leyó el Dockerfile línea por línea y guardó el resultado como la imagen " + nombre + ":" + etiqueta +
        ". Todavía no hay nada en marcha: construir crea la plantilla; para usarla falta docker run." });
    }
    if (sub === "volume" || sub === "network") {
      const lista = sub === "volume" ? "volumenes" : "redes", que = sub === "volume" ? "volumen" : "red", [accion, nombre] = args;
      if (accion === "ls") return fin({ salida: tabla(sub === "volume" ? ["DRIVER", "VOLUME NAME"] : ["DRIVER", "NAME"], e[lista].map(v => [sub === "volume" ? "local" : "bridge", v])),
        explica: sub === "volume" ? "Los volúmenes son carpetas que Docker guarda fuera de los contenedores. Sobreviven aunque borres el contenedor."
          : "Las redes conectan contenedores entre sí. Dentro de una misma red se encuentran por su nombre." });
      if (accion === "create" && nombre) {
        if (e[lista].includes(nombre)) return fin(sub === "volume" ? { salida: nombre, explica: "Ese volumen ya existía. No se toca." } : { error: "Error response from daemon: network with name " + nombre + " already exists", explica: "Ya hay una red con ese nombre." });
        e[lista].push(nombre);
        return fin({ salida: nombre, explica: sub === "volume" ? "Creaste el volumen " + nombre + ". Está vacío hasta que un contenedor lo use con -v " + nombre + ":/ruta."
          : "Creaste la red " + nombre + ". Los contenedores que arranques con --network " + nombre + " se verán entre sí por su nombre." });
      }
      if (accion === "rm" && nombre) {
        if (!e[lista].includes(nombre)) return fin({ error: "Error response from daemon: get " + nombre + ": no such " + sub, explica: "No existe. Mira la lista con docker " + sub + " ls." });
        const usa = e.contenedores.find(c => (sub === "volume" ? c.volumenes.some(v => v.split(":")[0] === nombre) : c.red === nombre));
        if (usa || nombre === "bridge") return fin({ error: "Error response from daemon: remove " + nombre + ": " + sub + " is in use", explica: usa ? "El contenedor " + usa.nombre + " lo está usando. Borra antes ese contenedor." : "La red bridge es la de fábrica y no se borra." });
        e[lista] = e[lista].filter(v => v !== nombre);
        return fin({ salida: nombre, explica: sub === "volume" ? "Borraste el volumen y todos los datos que guardaba. Esto no se puede deshacer en Docker de verdad." : "Borraste la red." });
      }
      return fin({ error: "Usage:  docker " + sub + " create|ls|rm", explica: "De docker " + sub + ", el simulador entiende create NOMBRE, ls y rm NOMBRE." });
    }
    if (sub === "compose") return fin(ordenCompose(e, args));
    if (sub === "system" || sub === "prune") return fin({ error: "(el simulador no ejecuta docker system prune)", explica: "docker system prune borra de golpe todo lo que no esté en uso. Con -a y --volumes borra también imágenes y datos. Es una orden para pensarla dos veces: se ve en el capítulo 7." });
    return fin({ error: "docker: unknown command: docker " + sub + "\n\nRun 'docker --help' for more information", explica: "El simulador no conoce esa orden. Escribe help para ver las que entiende." });
  }

  // Ejecuta varias órdenes seguidas (para preparar un escenario). Devuelve el estado final.
  const preparar = (estado, ordenes) => (ordenes || []).reduce((e, o) => ejecutar(e, o).estado, estado);

  const API = { HUB, nuevo, ejecutar, preparar, completo };
  if (typeof module !== "undefined") module.exports = API;
  if (typeof document === "undefined") return;

  // ------------------------------ Pantalla ------------------------------
  const crear = (tipo, clase, texto) => {
    const el = document.createElement(tipo);
    if (clase) el.className = clase;
    if (texto != null) el.textContent = texto;
    return el;
  };
  function boton(caja, texto, clase, alPulsar, ayuda) {
    const b = crear("button", clase, texto);
    b.type = "button";
    if (ayuda) b.title = ayuda;
    b.addEventListener("click", alPulsar);
    caja.append(b);
    return b;
  }

  // Dibuja lo que hay en Docker: imágenes, contenedores y volúmenes.
  function panel(caja, e) {
    const grupo = (titulo, fichas, vacio) => {
      const g = crear("div", "term-grupo");
      g.append(crear("span", "term-rotulo", titulo));
      if (!fichas.length) g.append(crear("span", "term-vacio", vacio));
      fichas.forEach(f => g.append(f));
      return g;
    };
    caja.replaceChildren(
      grupo("Imágenes", e.imagenes.map(i => crear("b", "img", i.nombre + ":" + i.etiqueta)), "ninguna"),
      grupo("Contenedores", e.contenedores.map(c => {
        const f = crear("b", c.estado === "activo" ? "activo" : c.salida === 1 ? "fallo" : "detenido",
          c.nombre + " · " + (c.estado === "activo" ? "en marcha" : c.salida === 1 ? "apagado con error" : "detenido") + (c.puertos.length && c.estado === "activo" ? " · " + c.puertos.join(", ") : ""));
        f.title = "Imagen: " + c.imagen + (c.volumenes.length ? " · Volumen: " + c.volumenes.join(", ") : "");
        return f;
      }), "ninguno"),
      grupo("Volúmenes", e.volumenes.map(v => crear("b", "vol", v)), "ninguno"));
  }

  // Crea una terminal dentro de raiz. op = { inicio: () => estado, chips: [órdenes], alEjecutar(resultado, linea), sinPanel }.
  function terminal(raiz, op) {
    const pantalla = crear("div", "term-pantalla"), forma = crear("form", "term-entrada"), campo = crear("input");
    const chips = crear("div", "lab-botones term-chips"), vista = crear("div", "term-estado"), msg = crear("div", "lab-msg");
    pantalla.setAttribute("role", "log");
    pantalla.setAttribute("aria-label", "Salida de la terminal simulada");
    campo.type = "text"; campo.autocomplete = "off"; campo.spellcheck = false;
    campo.setAttribute("autocapitalize", "off"); campo.setAttribute("autocorrect", "off");
    campo.setAttribute("aria-label", "Escribe una orden de Docker");
    campo.placeholder = "escribe una orden, por ejemplo: docker ps";
    forma.append(crear("span", "term-signo", "$"), campo);
    boton(forma, "Ejecutar", "puerta", () => {}).type = "submit";
    msg.setAttribute("aria-live", "polite");
    raiz.append(pantalla, forma, chips, vista, msg);
    let estado, historial = [], cursor = 0;

    function decir(texto, bien) {
      msg.textContent = texto;
      msg.classList.toggle("logrado", !!bien);
      if (window.narrador) window.narrador.decir(texto);
    }
    function pintar() { vista.hidden = !!op.sinPanel; if (!op.sinPanel) panel(vista, estado); }
    function correr(linea) {
      linea = linea.trim();
      if (!linea) return;
      if (op.puede && !op.puede(linea)) return;
      historial.push(linea); cursor = historial.length;
      const r = ejecutar(estado, linea);
      estado = r.estado;
      if (r.salida === "\f") pantalla.replaceChildren();
      else {
        pantalla.append(crear("div", "term-orden", "$ " + linea));
        if (r.salida) pantalla.append(crear("pre", r.error ? "term-error" : "", r.salida));
      }
      pantalla.scrollTop = pantalla.scrollHeight;
      pintar();
      decir(r.explica);
      if (op.alEjecutar) op.alEjecutar(r, linea);
    }
    function reiniciar(texto) {
      estado = op.inicio();
      historial = []; cursor = 0;
      pantalla.replaceChildren();
      campo.value = "";
      pintar();
      decir(texto || "Terminal lista. Nada de lo que hagas aquí toca tu equipo.");
    }
    forma.addEventListener("submit", ev => { ev.preventDefault(); const l = campo.value; campo.value = ""; correr(l); });
    campo.addEventListener("keydown", ev => {
      if (ev.key !== "ArrowUp" && ev.key !== "ArrowDown") return;
      ev.preventDefault();
      cursor = Math.max(0, Math.min(historial.length, cursor + (ev.key === "ArrowUp" ? -1 : 1)));
      campo.value = historial[cursor] || "";
    });
    (op.chips || []).forEach(o => boton(chips, o, "puerta", () => correr(o), "Ejecuta esta orden"));
    if (!op.sinReinicio) { if (op.chips && op.chips.length) chips.append(crear("span", "sep")); boton(chips, "Reiniciar", "", () => reiniciar(), "Vuelve al estado inicial"); }
    reiniciar();
    return { correr, reiniciar, decir, pintar, estado: () => estado, poner: e => { estado = e; pintar(); }, chips, campo, pantalla };
  }

  window.labDocker = Object.assign({ crear, boton, terminal, panel }, API);

  // Recorrido guiado: la página ejecuta las órdenes sola y va contando lo que pasa.
  const pausa = ms => new Promise(listo => setTimeout(listo, ms));
  function guia(id, pasos) {
    const raiz = document.getElementById(id);
    if (!raiz) return;
    const barra = crear("div", "lab-guia"), texto = crear("span", "lab-guia-texto");
    texto.setAttribute("aria-live", "polite");
    let turno = 0;
    const control = boton(barra, "▶ Recorrido guiado", "puerta", () => (control.dataset.activo ? (window.detenerGuia || detener)() : correr()));
    barra.append(texto);
    raiz.prepend(barra);
    const N = () => window.narrador;
    // Espera a que termine la voz; sin voz, deja tiempo para leer.
    const esperar = (promesa, leido) => Promise.all([promesa, pausa(N() && N().activa() ? 450 : Math.max(1800, leido.length * 55))]);
    const botonDe = nombre => [...raiz.querySelectorAll("button")].find(x => x !== control && x.textContent === nombre);

    function detener() {
      turno++;
      if (N()) N().callar();
      delete control.dataset.activo;
      control.textContent = "▶ Recorrido guiado";
      raiz.querySelectorAll(".pulsando").forEach(b => b.classList.remove("pulsando"));
      if (window.detenerGuia === detener) window.detenerGuia = null;
    }
    // anidado = true cuando lo lanza la narración de la página (ella manda y hace el desplazamiento).
    async function correr(anidado) {
      if (!anidado) {
        if (window.detenerGuia) window.detenerGuia();
        window.detenerGuia = detener;
      }
      const yo = ++turno;
      control.dataset.activo = "1";
      control.textContent = "■ Detener";
      if (N()) N().activar();
      botonDe("Reiniciar").click();               // siempre parte del estado inicial
      if (!anidado) raiz.scrollIntoView({ behavior: "smooth", block: "start" });
      for (const p of pasos) {
        if (p.di) {
          texto.textContent = p.di;
          await esperar(N() ? N().decir(p.di) : Promise.resolve(), p.di);
        } else {
          const b = botonDe(p.pulsa);
          b.classList.add("pulsando");
          await pausa(650);
          if (yo !== turno) return;
          b.click();
          b.classList.remove("pulsando");
          await esperar(N() ? N().fin() : Promise.resolve(), raiz.querySelector(".lab-msg").textContent);
        }
        if (yo !== turno) return;
      }
      detener();
      texto.textContent = "Fin del recorrido. Ahora prueba tú: predice, escribe la orden y comprueba.";
    }
    // Para la narración grabada: ejecuta un paso sin voz ni esperas, o vuelve al estado inicial.
    function aplicar(k) {
      const p = pasos[k];
      if (p.di) texto.textContent = p.di; else botonDe(p.pulsa).click();
    }
    function reiniciar() { botonDe("Reiniciar").click(); texto.textContent = ""; }
    raiz.guia = { correr, detener, pasos, aplicar, reiniciar };
  }

  // Preguntas de predicción y de los exámenes de cada capítulo. Avisa con el evento "respuesta"
  // (lo escucha capitulos.js para aprobar el examen y ofrecer el repaso).
  document.querySelectorAll(".pregunta").forEach(caja => {
    const fila = crear("div", "lab-botones"), resp = crear("p", "resp");
    resp.setAttribute("aria-live", "polite");
    caja.dataset.opciones.split("|").forEach(op => boton(fila, op, "", ev => {
      [...fila.children].forEach(b => b.classList.toggle("elegido", b === ev.currentTarget));
      const bien = op === caja.dataset.correcta;
      resp.textContent = bien ? caja.dataset.bien : caja.dataset.mal;
      if (window.narrador) window.narrador.decir(resp.textContent);
      caja.dispatchEvent(new CustomEvent("respuesta", { bubbles: true, detail: { bien } }));
    }));
    caja.append(fila, resp);
  });

  // ------------------------------ Terminales de los capítulos ------------------------------
  const DOCKERFILE = "FROM python:3.13-slim\nWORKDIR /app\nCOPY requirements.txt .\nRUN pip install -r requirements.txt\nCOPY . .\nEXPOSE 8000\nCMD [\"python\", \"app.py\"]";
  const COMPOSE = "services:\n  web:\n    build: .\n    ports:\n      - \"8080:8000\"\n    depends_on:\n      - bd\n  bd:\n    image: mysql:8.4\n    environment:\n      MYSQL_ROOT_PASSWORD: ${CLAVE_BD}\n    volumes:\n      - datos:/var/lib/mysql\nvolumes:\n  datos:";
  const CARPETA = { "app.py": "(el programa: un servidor web pequeño en el puerto 8000)", "requirements.txt": "flask==3.1.0", Dockerfile: DOCKERFILE };
  const SERVICIOS = [
    { nombre: "bd", imagen: "mysql:8.4", env: { MYSQL_ROOT_PASSWORD: "(de .env)" }, volumenes: ["datos:/var/lib/mysql"] },
    { nombre: "web", construir: true, puerto: 8000, puertos: ["8080:8000"] },
  ];
  window.labDocker.ESCENARIO = { CARPETA, SERVICIOS, COMPOSE, DOCKERFILE };

  function tema(id, op, pasos) {
    const raiz = document.getElementById(id);
    if (!raiz) return;
    terminal(raiz, op);
    if (pasos) guia(id, pasos);
  }

  tema("t1a", { inicio: () => nuevo(), chips: ["docker run hello-world", "docker ps", "docker ps -a", "docker images"] }, [
    { di: "Vamos a pedirle a Docker lo más simple que existe: que ejecute un programa que solo saluda." },
    { pulsa: "docker run hello-world" },
    { di: "Fíjate en el panel: ahora hay una imagen y un contenedor. Docker bajó la imagen sola porque no la tenías." },
    { pulsa: "docker ps" },
    { di: "La lista sale vacía. El contenedor no desapareció: está detenido. Para verlo hay que pedir todos." },
    { pulsa: "docker ps -a" },
    { pulsa: "docker images" },
    { di: "Quédate con esto: la imagen es la plantilla y se queda guardada. El contenedor es una ejecución de esa plantilla." },
  ]);
  tema("t1b", { inicio: () => nuevo(), chips: ["docker run -d --name web nginx", "docker ps", "docker logs web", "docker stop web", "docker start web", "docker rm web", "docker rm -f web", "docker rmi nginx"] }, [
    { di: "Ahora un programa que no termina: un servidor web llamado nginx. Le ponemos nombre y lo dejamos en segundo plano." },
    { pulsa: "docker run -d --name web nginx" },
    { pulsa: "docker ps" },
    { di: "Está en marcha. Vamos a ver qué ha escrito el programa de dentro." },
    { pulsa: "docker logs web" },
    { di: "Ahora lo apagamos. Apagar no es borrar." },
    { pulsa: "docker stop web" },
    { pulsa: "docker start web" },
    { di: "Es el mismo contenedor, encendido otra vez. Intentemos borrarlo mientras está en marcha." },
    { pulsa: "docker rm web" },
    { di: "Docker se negó, y el mensaje dice por qué. Leer el error casi siempre da la solución. Lo forzamos con menos efe." },
    { pulsa: "docker rm -f web" },
    { pulsa: "docker rmi nginx" },
    { di: "Quedó todo limpio: ni contenedores ni imágenes. Ese es el ciclo completo de vida." },
  ]);
  tema("t2a", { inicio: () => nuevo(CARPETA), chips: ["ls", "cat Dockerfile", "docker build -t miapp:1.0 .", "docker images", "docker run -d --name app miapp:1.0", "docker ps"] }, [
    { di: "Estamos en la carpeta de un programa propio. Miremos qué archivos hay." },
    { pulsa: "ls" },
    { pulsa: "cat Dockerfile" },
    { di: "El Dockerfile es la receta. Dice de qué imagen partir, qué copiar, qué instalar y qué ejecutar al arrancar. Ahora la cocinamos." },
    { pulsa: "docker build -t miapp:1.0 ." },
    { pulsa: "docker images" },
    { di: "Ya existe la imagen miapp, versión 1.0. Construir no arranca nada. Para eso está run." },
    { pulsa: "docker run -d --name app miapp:1.0" },
    { pulsa: "docker ps" },
    { di: "Está en marcha, pero mira la columna de puertos: no hay ninguna flecha. Desde tu navegador no se puede entrar. Eso se arregla en el siguiente simulador." },
  ]);
  tema("t2b", { inicio: () => preparar(nuevo(CARPETA), ["docker build -t miapp:1.0 ."]), chips: ["docker run -d --name app -p 8080:8000 miapp:1.0", "docker ps", "docker run -d --name otra -p 8080:8000 miapp:1.0", "docker run -d --name otra -p 8081:8000 miapp:1.0", "docker run -d --name bd mysql", "docker logs bd", "docker rm bd", "docker run -d --name bd -e MYSQL_ROOT_PASSWORD=secreto -v datos:/var/lib/mysql mysql", "docker volume ls"] }, [
    { di: "La imagen miapp ya está construida. Ahora la arrancamos publicando un puerto: el 8080 de tu equipo lleva al 8000 del contenedor." },
    { pulsa: "docker run -d --name app -p 8080:8000 miapp:1.0" },
    { pulsa: "docker ps" },
    { di: "Ahora sí hay flecha. Probemos a arrancar una segunda copia en el mismo puerto de tu equipo." },
    { pulsa: "docker run -d --name otra -p 8080:8000 miapp:1.0" },
    { di: "Falló: un puerto de tu equipo solo puede tener un dueño. Cambiamos el de fuera; el de dentro sigue igual." },
    { pulsa: "docker run -d --name otra -p 8081:8000 miapp:1.0" },
    { di: "Ahora una base de datos. Primero, a propósito, mal." },
    { pulsa: "docker run -d --name bd mysql" },
    { di: "Docker respondió con un identificador, como si todo fuera bien. Pero mira el panel: se apagó con error. El motivo está en los registros." },
    { pulsa: "docker logs bd" },
    { di: "Falta la contraseña. La borramos y la creamos bien, con la variable y con un volumen para que los datos sobrevivan." },
    { pulsa: "docker rm bd" },
    { pulsa: "docker run -d --name bd -e MYSQL_ROOT_PASSWORD=secreto -v datos:/var/lib/mysql mysql" },
    { pulsa: "docker volume ls" },
    { di: "El volumen datos vive fuera del contenedor. Si borras el contenedor bd y creas otro con el mismo volumen, la base de datos sigue ahí." },
  ]);
  tema("t2c", { inicio: () => { const e = nuevo(Object.assign({}, CARPETA, { "compose.yaml": COMPOSE }), SERVICIOS, "tienda"); return e; },
    chips: ["cat compose.yaml", "docker compose up -d", "docker compose ps", "docker compose down", "docker volume ls", "docker compose down -v"] }, [
    { di: "Escribir a mano tantas opciones cansa y se olvida. Compose las guarda en un archivo." },
    { pulsa: "cat compose.yaml" },
    { di: "Dos servicios: web, que se construye con el Dockerfile de esta carpeta, y bd, que usa la imagen de mysql. Los levantamos juntos." },
    { pulsa: "docker compose up -d" },
    { pulsa: "docker compose ps" },
    { di: "Para apagar y borrar todo lo del proyecto, una sola orden." },
    { pulsa: "docker compose down" },
    { pulsa: "docker volume ls" },
    { di: "Los contenedores ya no están, pero el volumen sí: los datos se conservan. Solo se borran si añades menos uve." },
    { pulsa: "docker compose up -d" },
    { pulsa: "docker compose down -v" },
    { di: "Con menos uve se fueron también los datos. Es la orden que nunca se ejecuta sin pensar, ni se le aprueba a un agente sin mirar." },
  ]);
})();
