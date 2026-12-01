// Misión 1 · Bandeja de entrada (Phishing City).
// Lista de 3 mensajes (correo, SMS y chat) a la izquierda y el mensaje abierto a la derecha.
// El jugador marca partes del mensaje como pista y decide «Legítimo» o «Falso».
// Solo usa la api del contrato: no calcula puntos ni dibuja reloj o puntaje.
import { BASE, esc, barajar, tomar, equilibrar, asegurarEstilos, icono, robotSVG } from "./comun.js";

const CANALES = ["correo", "sms", "chat"];
const NOMBRE_CANAL = { correo: "Correo", sms: "SMS", chat: "Chat" };
const NOMBRE_PISTA = {
  remitente: "Remitente", saludo: "Saludo", urgencia: "Urgencia o amenaza", datos: "Pide datos o dinero",
  enlace: "Enlace", adjunto: "Adjunto", aviso: "Aviso de seguridad", secreto: "Te pide guardar secreto", texto: "Otra parte del mensaje",
};

export async function cargarRetos() {
  const resp = await fetch(new URL("retos.json", BASE));
  if (!resp.ok) throw new Error("retos.json no disponible");
  const datos = await resp.json();
  return datos.retos.filter((r) => r.mision === 1);
}

// Sortea un mensaje por canal sin repetir los que ya salieron en esta sesión; al menos uno legítimo y uno falso.
export function sortear(banco) {
  const grupos = CANALES.map((c) => banco.filter((r) => r.mensaje.canal === c)).filter((g) => g.length);
  const elegidos = grupos.map((g) => tomar(g, 1)[0]);
  equilibrar(elegidos, grupos);
  return barajar(elegidos);
}

// Texto del mensaje: cada tramo con "p" es una parte que se puede marcar como pista.
function htmlMensaje(r, e) {
  const m = r.mensaje;
  const zonas = []; // zonas[i] = id de pista de la zona i
  const ver = (i, pista) => {
    if (!e.resuelto) return "";
    const marcada = e.marcadas.has(i), valida = r.pistasValidas.includes(pista);
    return marcada ? (valida ? " m1-parte--valida" : " m1-parte--mala") : valida ? " m1-parte--perdida" : "";
  };
  const zona = (contenido, pista, extra = "") => {
    const i = zonas.push(pista) - 1;
    const on = e.marcadas.has(i);
    return `<span class="m1-parte${extra}${ver(i, pista)}" role="button" tabindex="${e.resuelto ? -1 : 0}" aria-pressed="${on}" ${e.resuelto ? 'aria-disabled="true"' : ""} data-z="${i}" data-pista="${pista}" data-foco="z${i}">${contenido}</span>`;
  };
  const parrafos = m.cuerpo.map((par) => `<p>${par.map((s) => (typeof s === "string" ? esc(s) : zona(esc(s.t), s.p))).join("")}</p>`).join("");
  const enlace = m.enlace ? `<div class="m1-fila-enlace">${icono("enlace")}${zona(esc(m.enlace.texto), m.enlace.p, " m1-enlace--texto")}</div>` : "";
  const adjunto = m.adjunto ? `<p>${zona(`${icono("clip")}${esc(m.adjunto.nombre)}`, m.adjunto.p, " m1-adjunto")}</p>` : "";
  const inicial = esc(m.de.nombre.charAt(0).toUpperCase());
  let html;
  if (m.canal === "correo") {
    const quien = zona(`<strong>${esc(m.de.nombre)}</strong><span>${esc(m.de.dir)}</span>`, m.de.p, " m1-parte--bloque");
    html = `<article class="m1-ventana">
      <div class="m1-topbar">${icono("mail", "m1-cian")}<span class="m1-topbar-tit">Bandeja de entrada</span><span class="m1-topbar-der">Correo</span></div>
      <div class="m1-papel m1-papel--correo">
        <div class="m1-quien"><div class="m1-pixel m1-pixel--correo">${inicial}</div><div class="m1-quien-txt">${quien}</div></div>
        <h3 class="m1-asunto">${esc(m.asunto ?? "")}</h3>
        <div class="m1-cuerpo">${parrafos}${enlace}${adjunto}</div>
      </div></article>`;
  } else {
    const quien = zona(`<strong>${esc(m.de.nombre)}</strong><span>${esc(m.de.detalle)}</span>`, m.de.p, " m1-parte--bloque");
    html = `<article class="m1-ventana">
      <div class="m1-topbar"><div class="m1-pixel">${inicial}</div><div class="m1-quien-txt">${quien}</div><span class="m1-topbar-der">${NOMBRE_CANAL[m.canal]}</span></div>
      <div class="m1-papel m1-papel--chat"><div class="m1-burbuja"><div class="m1-cuerpo">${parrafos}${enlace}</div><small class="m1-hora">10:42</small></div></div>
    </article>`;
  }
  return { html, zonas };
}

function vistaPrevia(r) {
  const m = r.mensaje;
  if (m.asunto) return m.asunto;
  const primero = m.cuerpo[0].map((s) => (typeof s === "string" ? s : s.t)).join("");
  return primero;
}

export async function iniciarMision1(contenedor, api) {
  const control = new AbortController();
  const opt = { signal: control.signal };
  let resolverFin;
  const terminada = new Promise((r) => (resolverFin = r));
  asegurarEstilos();
  contenedor.innerHTML = "";
  const raiz = document.createElement("section");
  raiz.className = "m1-raiz";
  contenedor.append(raiz);

  const detener = () => {
    control.abort();
    raiz.querySelectorAll("button, [role='button']").forEach((el) => { el.disabled = true; el.setAttribute("aria-disabled", "true"); el.tabIndex = -1; });
    resolverFin(null); // null = el mundo se cerró (tiempo agotado)
  };

  let retos;
  try {
    retos = sortear(await cargarRetos());
  } catch {
    raiz.innerHTML = `<p class="m1-error">No se pudieron cargar los retos. Abre el juego con Live Server, no con doble clic.</p>`;
    return { terminada, detener };
  }

  const estados = retos.map(() => ({ marcadas: new Set(), pistaUsada: false, resuelto: false, ok: null }));
  const resumen = { aciertos: 0, errores: 0, pistas: 0 };
  let actual = 0;
  let zonasActuales = [];

  const pistasMarcadas = (e) => [...new Set([...e.marcadas].map((i) => zonasActuales[i]))];
  const textoMarcadas = (e) => {
    const p = pistasMarcadas(e);
    return p.length ? `Pistas marcadas: ${p.map((x) => NOMBRE_PISTA[x]).join(", ")}.` : "Aún no marcaste ninguna pista.";
  };
  // Siguiente mensaje sin resolver (da la vuelta a la lista); -1 si ya no queda ninguno.
  const siguientePendiente = () => {
    for (let k = 1; k <= estados.length; k++) {
      const i = (actual + k) % estados.length;
      if (!estados[i].resuelto) return i;
    }
    return -1;
  };

  function render() {
    const f = document.activeElement?.closest?.("[data-foco]")?.dataset.foco;
    const r = retos[actual], e = estados[actual];
    const { html, zonas } = htmlMensaje(r, e);
    zonasActuales = zonas;
    const revisados = estados.filter((x) => x.resuelto).length;
    const items = retos.map((x, i) => {
      const est = estados[i];
      const clase = i === actual ? " m1-item--activo" : "";
      const marca = est.resuelto ? (est.ok ? "m1-item--ok" : "m1-item--mal") : "";
      const simbolo = est.resuelto ? (est.ok ? "✔" : "✖") : "●";
      const lectura = est.resuelto ? (est.ok ? "acertado" : "con error") : "pendiente";
      const m = x.mensaje;
      return `<button type="button" class="m1-item${clase} ${marca}" data-i="${i}" data-foco="i${i}" aria-current="${i === actual}">
        <span class="m1-pixel ${m.canal === "correo" ? "m1-pixel--correo" : ""}">${esc(m.de.nombre.charAt(0).toUpperCase())}</span>
        <span class="m1-item-txt"><strong>${esc(m.de.nombre)}</strong><span class="m1-item-prev">${esc(vistaPrevia(x))}</span><span class="m1-item-canal">${NOMBRE_CANAL[m.canal]}</span></span>
        <span class="m1-item-est" aria-label="${lectura}">${simbolo}</span></button>`;
    }).join("");

    let panel;
    if (!e.resuelto) {
      panel = `<section class="m1-panel">
        <div class="m1-panel-cab"><div class="m1-robot-caja">${robotSVG("pensando")}</div><div><p class="m1-enun">${esc(r.enunciado)}</p><p class="m1-marcadas" aria-live="polite">${textoMarcadas(e)}</p></div></div>
        <div class="m1-decidir">
          <div class="m1-veredictos">${r.opciones.map((o) => `<button type="button" class="m1-vered m1-vered--${o === "Falso" ? "falso" : "legitimo"}" data-v="${esc(o)}" data-foco="v${o === "Falso" ? "F" : "L"}">${icono(o === "Falso" ? "alerta" : "escudo")}${esc(o)}</button>`).join("")}</div>
          <button type="button" class="m1-btn-pista" data-foco="pista"${e.pistaUsada ? " disabled" : ""}>${icono("lupa")}${e.pistaUsada ? "Pista usada" : "Usar pista (−25 pts)"}</button>
          <p class="m1-pista-texto"${e.pistaUsada ? "" : " hidden"}>${e.pistaUsada ? esc(r.pista) : ""}</p>
          <p class="m1-aviso" role="alert"></p>
        </div></section>`;
    } else {
      const ok = e.ok, vOk = e.veredictoOk;
      const motivo = ok ? "Tu veredicto y tus pistas son correctos."
        : !vOk ? (r.respuestaCorrecta === "Legítimo"
          ? "Este mensaje sí era legítimo. Desconfiar de todo también es un error: busca pistas que lo confirmen, como el remitente o un aviso de seguridad."
          : "La respuesta correcta era «Falso».")
        : "Tu veredicto era correcto, pero las pistas que marcaste no lo justifican.";
      const titulo = ok ? "¡Bien visto!" : vOk ? "Casi: faltó justificar" : r.respuestaCorrecta === "Legítimo" ? "Ups, sí era legítimo." : "Ups, te engañaron.";
      const validas = r.pistasValidas.map((p) => NOMBRE_PISTA[p]).join(", ");
      const quedan = estados.some((x) => !x.resuelto);
      panel = `<section class="m1-panel">
        <div class="m1-panel-cab"><div class="m1-robot-caja">${robotSVG(ok ? "feliz" : "triste")}</div><p class="m1-enun">${esc(r.enunciado)}</p></div>
        <div class="m1-res-zona" aria-live="polite"><section class="m1-res ${ok ? "m1-res--ok" : "m1-res--mal"}">
          <h3><span aria-hidden="true">${ok ? "✅" : "❌"}</span> ${titulo}</h3>
          <p>${motivo}</p><p><strong>Pistas válidas:</strong> ${esc(validas)}. En el mensaje están rodeadas de verde.</p><p>${esc(r.explicacion)}</p>
          <button type="button" class="m1-sig" data-foco="sig">${quedan ? "Siguiente mensaje" : "Terminar misión"}${icono("flecha")}</button></section></div>
      </section>`;
    }

    raiz.innerHTML = `<header class="m1-cab"><h2 tabindex="-1">Misión 1: bandeja de entrada</h2><p class="m1-prog">Mensajes revisados: ${revisados} de ${retos.length}</p></header>
      <div class="m1-bandeja">
        <nav class="m1-lista" aria-label="Mensajes de la bandeja">${items}</nav>
        <div class="m1-lectura">
          ${r.contexto ? `<p class="m1-contexto"><strong>Contexto:</strong> ${esc(r.contexto)}</p>` : ""}
          <div class="m1-marco${e.resuelto ? (r.respuestaCorrecta === "Falso" ? " m1-marco--falso" : " m1-marco--legitimo") : ""}">${html}</div>
        </div>
        ${panel}
      </div>`;
    if (f) raiz.querySelector(`[data-foco="${f}"]`)?.focus();
  }

  function alternarZona(el) {
    const e = estados[actual];
    if (e.resuelto) return;
    const i = Number(el.dataset.z);
    if (e.marcadas.has(i)) e.marcadas.delete(i); else e.marcadas.add(i);
    el.setAttribute("aria-pressed", String(e.marcadas.has(i)));
    raiz.querySelector(".m1-marcadas").textContent = textoMarcadas(e);
    raiz.querySelector(".m1-aviso").textContent = "";
  }

  function decidir(veredicto) {
    const r = retos[actual], e = estados[actual];
    if (e.resuelto) return;
    if (e.marcadas.size === 0) {
      raiz.querySelector(".m1-aviso").textContent = "Marca al menos una pista antes de decidir. No pierdes puntos por esto.";
      return;
    }
    e.veredictoOk = veredicto === r.respuestaCorrecta;
    const pistaOk = pistasMarcadas(e).some((p) => r.pistasValidas.includes(p));
    e.ok = e.veredictoOk && pistaOk;
    e.resuelto = true;
    if (e.ok) { resumen.aciertos++; api.registrarAcierto(r.id); } else { resumen.errores++; api.registrarError(r.id); }
    render();
    raiz.querySelector(".m1-sig")?.focus();
  }

  function terminar() {
    // sinErrores = ningún error y ninguna pista (el núcleo decide cuántos puntos da).
    api.completarMision(1, resumen.errores === 0 && resumen.pistas === 0);
    raiz.innerHTML = `<div class="m1-fin"><div class="m1-robot-caja">${robotSVG("feliz")}</div><h2 tabindex="-1">Misión 1 completada</h2>
      <p>Aciertos: ${resumen.aciertos} de ${retos.length}. Errores: ${resumen.errores}. Pistas usadas: ${resumen.pistas}.</p>
      <button type="button" class="m1-continuar">Continuar</button></div>`;
    const b = raiz.querySelector(".m1-continuar");
    b.focus();
    b.addEventListener("click", () => resolverFin({ ...resumen }), opt);
  }

  raiz.addEventListener("click", (ev) => {
    const t = ev.target;
    const zona = t.closest(".m1-parte");
    if (zona) return alternarZona(zona);
    const item = t.closest(".m1-item");
    if (item) { actual = Number(item.dataset.i); return render(); }
    const vered = t.closest(".m1-vered");
    if (vered) return decidir(vered.dataset.v);
    if (t.closest(".m1-btn-pista")) {
      const e = estados[actual];
      if (e.resuelto || e.pistaUsada) return;
      e.pistaUsada = true;
      resumen.pistas++;
      api.usarPista(retos[actual].id);
      return render();
    }
    if (t.closest(".m1-sig")) {
      const sig = siguientePendiente();
      if (sig === -1) return terminar();
      actual = sig;
      render();
      raiz.querySelector(".m1-cab h2").focus();
    }
  }, opt);
  raiz.addEventListener("keydown", (ev) => {
    const zona = ev.target.closest?.(".m1-parte");
    if (zona && (ev.key === "Enter" || ev.key === " ")) { ev.preventDefault(); alternarZona(zona); }
  }, opt);

  render();
  raiz.querySelector(".m1-cab h2").focus();
  return { terminada, detener };
}
