// Voz que explica lo que pasa en la terminal simulada. Usa la voz en español del propio navegador
// (Web Speech API): no hay archivos de audio ni servicios externos.
(function () {
  if (typeof document === "undefined") return;
  const boton = document.getElementById("voz");
  if (!boton) return;
  if (!("speechSynthesis" in window)) { boton.hidden = true; return; }

  let activa = false, voz = null, muda = false;
  const lista = document.getElementById("voz-cual");
  const HOMBRE = /ra[uú]l|pablo|jorge|diego|[aá]lvaro|juan|carlos|enrique|miguel|andr[eé]s|(?<!fe)male/i;
  const recordada = () => { try { return localStorage.getItem("docker-voz"); } catch (e) { return null; } };

  // Orden: primero las voces de mujer (por nombre), luego por país. Si el usuario eligió una, esa.
  function elegirVoz() {
    const voces = speechSynthesis.getVoices().filter(v => v.lang.toLowerCase().startsWith("es"));
    const preferida = ["es-mx", "es-us", "es-419", "es-bo", "es-ar", "es-co", "es-es"];
    const orden = v => {
      const i = preferida.indexOf(v.lang.toLowerCase().replace("_", "-"));
      return (HOMBRE.test(v.name) ? 100 : 0) + (i < 0 ? preferida.length : i);
    };
    voces.sort((a, b) => orden(a) - orden(b));
    voz = voces.find(v => v.name === recordada()) || voces[0] || null;
    if (!lista) return;
    lista.replaceChildren(...voces.map(v => {
      const o = document.createElement("option");
      o.value = v.name;
      o.textContent = v.name.replace(/^(Microsoft|Google) /, "").replace(/ Online \(Natural\)/, "") +
        (v.name.includes(v.lang) ? "" : " · " + v.lang);
      o.selected = v === voz;
      return o;
    }));
    lista.hidden = !activa || voces.length < 2;
  }
  elegirVoz();
  speechSynthesis.addEventListener("voiceschanged", elegirVoz);
  if (lista) lista.addEventListener("change", () => {
    try { localStorage.setItem("docker-voz", lista.value); } catch (e) {}
    elegirVoz();
    decir("Esta es la voz elegida.");
  });

  // Adapta el texto de pantalla para que se lea bien en voz alta (órdenes, opciones y símbolos).
  const paraVoz = t => t
    .replace(/https?:\/\/\S+/g, "enlace en pantalla")
    .replace(/(^|\s)--([a-z][a-z-]*)/g, "$1opción $2")
    .replace(/(^|\s)-([a-zA-Z]{1,3})(?=\s|$|[.,;:)])/g, "$1menos $2")
    .replace(/(\d+):(\d+)/g, "$1 dos puntos $2")
    .replace(/[«»`]/g, "")
    .replace(/·/g, ", ")
    .replace(/→/g, ", entonces, ")
    .replace(/\bnginx\b/gi, "enyin equis")
    .replace(/\bmysql\b/gi, "mai ese cu ele")
    .replace(/\bps\b/g, "pe ese")
    .replace(/\brmi\b/g, "erre eme i")
    .replace(/\brm\b/g, "erre eme")
    .replace(/\.yaml\b/g, " punto yamel")
    .replace(/\bMCP\b/g, "eme ce pe");

  let pendiente = Promise.resolve();          // termina cuando acaba la frase en curso

  let lectura = 0;

  function decir(texto, bits) {
    if (!activa || muda || !texto) return (pendiente = Promise.resolve());
    speechSynthesis.cancel();                 // si pulsan rápido, se queda con lo último
    const frase = new SpeechSynthesisUtterance(paraVoz(texto, bits));
    frase.lang = voz ? voz.lang : "es-ES";
    if (voz) frase.voice = voz;
    frase.rate = 1.05;
    pendiente = new Promise(listo => {
      frase.onend = frase.onerror = listo;
      setTimeout(listo, 5000 + texto.length * 110);   // por si el navegador no avisa del final
    });
    speechSynthesis.speak(frase);
    return pendiente;
  }

  // Texto largo: frase por frase (algunos navegadores cortan las frases muy largas).
  async function leer(texto, bits) {
    const mia = ++lectura;
    for (const trozo of texto.split(/(?<=[.!?:;])\s+/)) {
      if (mia !== lectura || !activa) return;
      await decir(trozo, bits);
    }
  }

  function poner(valor) {
    activa = valor;
    boton.setAttribute("aria-pressed", activa);
    boton.classList.toggle("elegido", activa);
    if (!activa) speechSynthesis.cancel();
    if (lista) lista.hidden = !activa || lista.options.length < 2;
  }

  boton.addEventListener("click", () => {
    poner(!activa);
    if (activa) decir("Voz activada. Ejecuta una orden en la terminal y te cuento qué pasó.");
  });
  addEventListener("pagehide", () => speechSynthesis.cancel());

  window.narrador = {
    decir, leer, paraVoz,
    fin: () => pendiente,
    activa: () => activa,
    activar: () => { if (!activa) poner(true); },
    callar: () => { lectura++; speechSynthesis.cancel(); },
    silenciar: valor => { muda = valor; if (muda) { lectura++; speechSynthesis.cancel(); } },   // mientras suena la narración grabada
  };
})();
