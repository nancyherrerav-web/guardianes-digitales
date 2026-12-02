// Página de inicio: registro del participante y datos en vivo.
import * as Almacen from "./storage.js";
import { iniciarRed } from "./fondo.js";
import { sonar, alternarSonido, sonidoActivo } from "./sfx.js";

iniciarRed(document.getElementById("fondo"));
const $ = (id) => document.getElementById(id);

const botonSonido = $("sonido");
const pintarSonido = () => { botonSonido.textContent = sonidoActivo() ? "🔊" : "🔇"; };
pintarSonido();
botonSonido.addEventListener("click", () => { alternarSonido(); pintarSonido(); sonar("click"); });

function actualizarCifras() {
  const lista = Almacen.ranking();
  $("n-jugadores").textContent = Almacen.totalRegistrados();
  $("n-terminaron").textContent = lista.length;
  $("lider").textContent = lista.length ? lista[0].nombre + " · " + Almacen.puntajeTotal(lista[0]) : "—";
}
actualizarCifras();
addEventListener("storage", actualizarCifras);
const refrescar = () => Almacen.sincronizar().then(actualizarCifras);
refrescar();
if (Almacen.enLinea) setInterval(refrescar, 8000);

// ¿Hay una partida en curso en esta pestaña?
const enCurso = Almacen.actual();
if (enCurso && !enCurso.terminado) {
  $("continuar").hidden = false;
  $("continuar-nombre").textContent = enCurso.nombre;
}
$("descartar").addEventListener("click", () => { Almacen.limpiarActual(); $("continuar").hidden = true; sonar("click"); });

let registrando = false;
$("registro").addEventListener("submit", async (e) => {
  e.preventDefault();
  const nombre = $("nombre").value.trim().replace(/\s+/g, " ");
  const error = $("error");
  if (nombre.length < 2) {
    error.hidden = false; error.textContent = "Escribe tu nombre (mínimo 2 letras).";
    $("nombre").focus(); sonar("error"); return;
  }
  if (registrando) return;
  registrando = true;
  error.hidden = true;
  const espera = (ms) => new Promise((r) => setTimeout(r, ms));
  await Promise.race([Almacen.sincronizar(), espera(3000)]);   // trae la tabla actual (por si hubo reinicio)
  Almacen.registrar(nombre, $("salon").value);
  await Promise.race([Almacen.sincronizar(), espera(3000)]);   // sube el registro antes de cambiar de página
  sonar("inicio");
  setTimeout(() => { location.href = "jugar.html"; }, 250);
});
