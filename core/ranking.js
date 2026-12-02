// Tabla de posiciones: clasificación, podio, jugadores en curso, CSV y borrado protegido.
import * as Almacen from "./storage.js";
import { PIN_ORGANIZADOR, RANGOS } from "./config.js";
import { formatearTiempo, crearEl } from "./utils.js";
import { iniciarRed } from "./fondo.js";
import { sonar, alternarSonido, sonidoActivo } from "./sfx.js";

iniciarRed(document.getElementById("fondo"));
const $ = (id) => document.getElementById(id);
const rangoDe = (t) => RANGOS.find((r) => t >= r.minimo) || RANGOS[RANGOS.length - 1];
const miId = () => { const a = Almacen.actual(); return a ? a.id : null; };

const botonSonido = $("sonido");
const pintarSonido = () => { botonSonido.textContent = sonidoActivo() ? "🔊" : "🔇"; };
pintarSonido();
botonSonido.addEventListener("click", () => { alternarSonido(); pintarSonido(); sonar("click"); });

const nombreCompleto = (p) => p.nombre + (p.salon ? " · " + p.salon : "");
const ptsMundo = (p, n) => (p.mundos[n] ? p.mundos[n].puntos : "—");

function pintar() {
  const lista = Almacen.ranking(), jugando = Almacen.enCurso(), yo = miId();
  $("resumen").textContent = lista.length + " " + (lista.length === 1 ? "guardián completó" : "guardianes completaron") +
    " los 4 mundos · " + jugando.length + " jugando ahora" +
    (!Almacen.enLinea ? " · 💾 solo este equipo" : Almacen.ultimaSincOk === false ? " · ⚠ sin conexión (datos de este equipo)" : " · ☁ tabla compartida en línea");

  // Podio (top 3)
  const orden = [1, 0, 2];   // plata, oro, bronce (disposición clásica)
  const clases = ["oro", "plata", "bronce"];
  $("podio").replaceChildren(...orden.map((k) => {
    const p = lista[k];
    return crearEl("div", { class: "gd-podio__puesto gd-podio__puesto--" + clases[k] + (p ? "" : " vacio") }, [
      crearEl("span", { class: "gd-podio__medalla", texto: ["🥇", "🥈", "🥉"][k] }),
      crearEl("strong", { texto: p ? p.nombre : "—" }),
      crearEl("small", { texto: p ? (p.salon || "") : "esperando…" }),
      crearEl("b", { texto: p ? String(Almacen.puntajeTotal(p)) : "" }),
    ]);
  }));

  // Tabla
  $("vacio").hidden = lista.length > 0;
  $("tabla").hidden = lista.length === 0;
  $("filas").replaceChildren(...lista.map((p, k) => {
    const total = Almacen.puntajeTotal(p), r = rangoDe(total);
    return crearEl("tr", { class: p.id === yo ? "yo" : "" }, [
      crearEl("td", { class: "puesto", texto: String(k + 1) }),
      crearEl("td", { class: "nombre", texto: nombreCompleto(p) + (p.id === yo ? "  ← tú" : "") }),
      ...[1, 2, 3, 4].map((n) => crearEl("td", { texto: String(ptsMundo(p, n)) })),
      crearEl("td", { class: "total", texto: String(total) }),
      crearEl("td", { texto: formatearTiempo(Almacen.segundosTotal(p)) }),
      crearEl("td", {}, [crearEl("span", { class: "gd-rango-chip gd-rango--" + r.clase, texto: r.titulo })]),
    ]);
  }));

  // En curso
  $("jugando").hidden = jugando.length === 0;
  $("lista-jugando").replaceChildren(...jugando.map((p) => {
    const hechos = Object.keys(p.mundos).length;
    return crearEl("li", {}, [crearEl("strong", { texto: nombreCompleto(p) }), crearEl("span", { texto: "Mundos terminados: " + hechos + " de 4 · " + Almacen.puntajeTotal(p) + " pts" })]);
  }));
}
const refrescar = () => Almacen.sincronizar().then(pintar);
pintar();
refrescar();
setInterval(refrescar, 5000);
addEventListener("storage", pintar);
$("actualizar").addEventListener("click", () => { refrescar(); sonar("click"); });

// CSV
$("csv").addEventListener("click", () => {
  const celda = (t) => '"' + String(t).replace(/"/g, '""') + '"';
  const filas = [["Puesto", "Nombre", "Salon", "Mundo1", "Mundo2", "Mundo3", "Mundo4", "Total", "Segundos", "Rango"]];
  Almacen.ranking().forEach((p, k) => filas.push([k + 1, p.nombre, p.salon, ptsMundo(p, 1), ptsMundo(p, 2), ptsMundo(p, 3), ptsMundo(p, 4),
    Almacen.puntajeTotal(p), Almacen.segundosTotal(p), rangoDe(Almacen.puntajeTotal(p)).titulo]));
  const blob = new Blob(["﻿" + filas.map((f) => f.map(celda).join(",")).join("\n")], { type: "text/csv;charset=utf-8" });
  const a = crearEl("a", { href: URL.createObjectURL(blob), download: "tabla-de-posiciones.csv" });
  document.body.append(a); a.click(); a.remove();
});

// Borrar (con clave del organizador)
const modal = $("modal");
$("borrar").addEventListener("click", () => {
  $("modal-texto").textContent = "Se borrarán " + Almacen.totalRegistrados() + " registro(s): la tabla quedará vacía para el siguiente grupo. Esto no se puede deshacer.";
  $("pin").value = ""; $("pin-error").hidden = true;
  if (typeof modal.showModal === "function") modal.showModal(); else modal.setAttribute("open", "");
  $("pin").focus();
});
$("cancelar").addEventListener("click", () => modal.close());
$("form-borrar").addEventListener("submit", async (e) => {
  e.preventDefault();
  if ($("pin").value !== PIN_ORGANIZADOR) { $("pin-error").textContent = "Clave incorrecta. Inténtalo de nuevo."; $("pin-error").hidden = false; sonar("error"); $("pin").select(); return; }
  try { await Almacen.borrarTodo(); }
  catch (err) { $("pin-error").textContent = "No se pudo borrar: no hay conexión con la tabla en línea. Revisa tu internet e inténtalo otra vez."; $("pin-error").hidden = false; sonar("error"); return; }
  modal.close(); pintar(); sonar("fin");
});
