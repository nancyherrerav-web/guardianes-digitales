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

// ¿Hay una partida en curso en esta pestaña?
const enCurso = Almacen.actual();
if (enCurso && !enCurso.terminado) {
  $("continuar").hidden = false;
  $("continuar-nombre").textContent = enCurso.nombre;
}
$("descartar").addEventListener("click", () => { Almacen.limpiarActual(); $("continuar").hidden = true; sonar("click"); });

$("registro").addEventListener("submit", (e) => {
  e.preventDefault();
  const nombre = $("nombre").value.trim().replace(/\s+/g, " ");
  const error = $("error");
  if (nombre.length < 2) {
    error.hidden = false; error.textContent = "Escribe tu nombre (mínimo 2 letras).";
    $("nombre").focus(); sonar("error"); return;
  }
  error.hidden = true;
  Almacen.registrar(nombre, $("salon").value);
  sonar("inicio");
  setTimeout(() => { location.href = "jugar.html"; }, 250);
});
