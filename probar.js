// Comprueba los retos: node probar.js
// Cada reto de terminal: no está resuelto al empezar, su solución llega al objetivo sin pasar del máximo,
// y ninguna orden de la solución da error (salvo las que solo miran).
const T = require("./terminal.js"), P = require("./practica.js");
let fallos = 0;
const mal = t => { fallos++; console.log("  MAL  " + t); };
for (const M of P.MODULOS) for (const r of M.retos) {
  if (!r.metas) {
    if (!(r.correcta >= 0 && r.correcta < r.opciones.length && r.bien && r.mal && r.pista)) mal(r.id + ": reto de revisión incompleto");
    continue;
  }
  let e = P.escena(r);
  if (P.logrado(r, e)) mal(r.id + ": ya está resuelto al empezar");
  let usadas = 0;
  for (const o of r.solucion) {
    const res = T.ejecutar(e, o);
    if (res.error) mal(r.id + ": la orden «" + o + "» da error: " + res.salida);
    e = res.estado;
    if (!/^docker (ps|images|logs)/.test(o)) usadas++;
  }
  if (!P.logrado(r, e)) mal(r.id + ": la solución no llega al objetivo (" + r.metas.filter(m => !m.ok(e)).map(m => m.texto).join("; ") + ")");
  if (usadas > r.max) mal(r.id + ": la solución usa " + usadas + " órdenes y el máximo es " + r.max);
}
const n = P.MODULOS.reduce((s, M) => s + M.retos.length, 0);
console.log(fallos ? fallos + " fallos" : "OK: " + n + " retos comprobados");
process.exit(fallos ? 1 : 0);
