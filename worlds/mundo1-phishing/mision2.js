// Misión 2 · Enlaces y perfiles (Phishing City).
// Solo usa la api del contrato: no calcula puntos ni dibuja reloj o puntaje.

import { BASE, esc, barajar, tomar, equilibrar, asegurarEstilos, icono, robotSVG } from "./comun.js";

export const RETOS_POR_PARTIDA = 3;

// Categorías de pista que el jugador puede marcar. Se muestran todas (también las que no sirven).
const PISTAS = {
  enlace: [
    ["dominio", "Dominio del enlace"], ["remitente", "Remitente"], ["urgencia", "Urgencia o amenaza"],
    ["datos", "Pide datos o dinero"], ["desvio", "Enlace acortado o con desvío"],
    ["candado", "Candado (https)"], ["redaccion", "Redacción del mensaje"],
  ],
  perfil: [
    ["fecha", "Fecha de creación"], ["amigos", "Amigos en común"], ["publicaciones", "Publicaciones"],
    ["seguidores", "Seguidores"], ["datos", "Pide datos o dinero"], ["mensaje", "Mensaje privado"],
    ["nombre", "Nombre y foto"],
  ],
};
const NOMBRE_PISTA = Object.fromEntries([...PISTAS.enlace, ...PISTAS.perfil]);
const TEXTO_BARRA = "Pasa el cursor o toca el enlace para ver a dónde lleva";

export async function cargarRetos() {
  const resp = await fetch(new URL("retos.json", BASE));
  if (!resp.ok) throw new Error("retos.json no disponible");
  const datos = await resp.json();
  return datos.retos.filter((r) => r.mision === 2);
}

// Sortea n retos sin repetir los que ya salieron en esta sesión: al menos un enlace y un perfil,
// y al menos uno legítimo y uno falso.
export function sortear(banco, n = RETOS_POR_PARTIDA) {
  const enlaces = banco.filter((r) => r.tipo === "enlace");
  const perfiles = banco.filter((r) => r.tipo === "perfil");
  const nPerfiles = 1 + Math.floor(Math.random() * (n - 1));
  const elegidos = [...tomar(perfiles, nPerfiles), ...tomar(enlaces, n - nPerfiles)];
  equilibrar(elegidos, elegidos.map((r) => (r.tipo === "perfil" ? perfiles : enlaces)));
  return barajar(elegidos);
}

function avatarSVG(a) {
  const fondo = esc(a.fondo);
  const figura = a.tipo === "institucion"
    ? `<path d="M14 26 32 15l18 11z" fill="#fff"/><rect x="18" y="28" width="5" height="16" fill="#fff"/><rect x="29.5" y="28" width="5" height="16" fill="#fff"/><rect x="41" y="28" width="5" height="16" fill="#fff"/><rect x="14" y="46" width="36" height="4" fill="#fff"/>`
    : `<path d="M10 64c2-14 12-20 22-20s20 6 22 20z" fill="#fff" opacity=".92"/><circle cx="32" cy="27" r="11" fill="${esc(a.piel)}"/><path d="M21 27c0-9 5-13 11-13s11 4 11 13c-3-4-7-5-11-5s-8 1-11 5z" fill="${esc(a.pelo)}"/>`;
  return `<svg class="m1-avatar" viewBox="0 0 64 64" role="img" aria-label="Imagen ilustrada del perfil"><rect width="64" height="64" fill="${fondo}"/>${figura}</svg>`;
}

function htmlMensaje(m) {
  const parrafos = m.cuerpo.map((p) => `<p>${esc(p)}</p>`).join("");
  const destino = esc(m.enlace.destino), texto = esc(m.enlace.texto);
  const enlace = m.enlace.estilo === "boton"
    ? `<p class="m1-fila-boton"><a class="m1-enlace m1-enlace--boton" href="#" data-destino="${destino}">${texto}</a></p>`
    : `<div class="m1-fila-enlace">${icono("enlace")}<a class="m1-enlace m1-enlace--texto" href="#" data-destino="${destino}">${texto}</a></div>`;
  const barra = `<div class="m1-barra" role="status"><span class="m1-barra-etq">Destino:</span><code class="m1-barra-url">${TEXTO_BARRA}</code></div>`;
  const inicial = esc(m.de.charAt(0).toUpperCase());
  if (m.canal === "correo") {
    return `<article class="m1-ventana">
      <div class="m1-topbar">${icono("mail", "m1-cian")}<span class="m1-topbar-tit">Bandeja de entrada</span><span class="m1-topbar-der">1 mensaje nuevo</span></div>
      <div class="m1-papel m1-papel--correo">
        <div class="m1-quien"><div class="m1-pixel m1-pixel--correo">${inicial}</div><div class="m1-quien-txt"><strong>${esc(m.de)}</strong><span>${esc(m.dir)}</span></div></div>
        ${m.asunto ? `<h3 class="m1-asunto">${esc(m.asunto)}</h3>` : ""}
        <div class="m1-cuerpo">${parrafos}${enlace}</div>
      </div>${barra}</article>`;
  }
  return `<article class="m1-ventana">
    <div class="m1-topbar"><div class="m1-pixel">${inicial}</div><div class="m1-quien-txt"><strong>${esc(m.de)}</strong><span>${esc(m.dir)}</span></div><span class="m1-topbar-der">${m.canal === "sms" ? "SMS" : "Chat"}</span></div>
    <div class="m1-papel m1-papel--chat"><div class="m1-burbuja"><div class="m1-cuerpo">${parrafos}${enlace}</div><small class="m1-hora">10:42</small></div></div>
    ${barra}</article>`;
}

function htmlPerfil(p) {
  const posts = p.publicaciones.length
    ? `<ul class="m1-posts">${p.publicaciones.map((x) => `<li><p>${esc(x.texto)}</p><small>${esc(x.cuando)} · ${x.reacciones} reacciones · ${x.comentarios} comentarios</small></li>`).join("")}</ul>`
    : `<p class="m1-vacio">Esta cuenta no tiene publicaciones.</p>`;
  return `<article class="m1-ventana">
    <div class="m1-topbar">${icono("usuario", "m1-cian")}<span class="m1-topbar-tit">Perfil público</span><span class="m1-topbar-der">Red social</span></div>
    <div class="m1-papel m1-papel--perfil">
      <header class="m1-perfil-cab">${avatarSVG(p.avatar)}
        <div><h3 class="m1-perfil-nombre">${esc(p.nombre)}</h3><p class="m1-perfil-usuario">${esc(p.usuario)}</p>${p.bio ? `<p>${esc(p.bio)}</p>` : ""}</div>
      </header>
      <dl class="m1-stats">
        <div><dt>Cuenta creada</dt><dd>${esc(p.creada)}</dd></div>
        <div><dt>Seguidores</dt><dd>${esc(p.seguidores)}</dd></div>
        <div><dt>Amigos en común</dt><dd>${esc(p.amigosEnComun)}</dd></div>
      </dl>
      ${p.mensajePrivado ? `<div class="m1-mp"><strong>Mensaje privado que recibiste</strong><p>“${esc(p.mensajePrivado)}”</p></div>` : ""}
      <h4 class="m1-posts-tit">Publicaciones</h4>${posts}
    </div></article>`;
}

function plantilla(reto, idx, total) {
  const escena = reto.tipo === "enlace" ? htmlMensaje(reto.mensaje) : htmlPerfil(reto.perfil);
  const chips = PISTAS[reto.tipo].map(([id, txt]) => `<button type="button" class="m1-chip" data-pista="${id}" aria-pressed="false">${txt}</button>`).join("");
  const vered = reto.opciones.map((o) => `<button type="button" class="m1-vered m1-vered--${o === "Falso" ? "falso" : "legitimo"}" data-v="${esc(o)}">${icono(o === "Falso" ? "alerta" : "escudo")}${esc(o)}</button>`).join("");
  return `<header class="m1-cab"><h2 tabindex="-1">Misión 2: enlaces y perfiles</h2><p class="m1-prog">Reto ${idx + 1} de ${total}</p></header>
  <div class="m1-grid">
    <div class="m1-escena">${reto.contexto ? `<p class="m1-contexto"><strong>Contexto:</strong> ${esc(reto.contexto)}</p>` : ""}<div class="m1-marco">${escena}</div></div>
    <aside class="m1-panel">
      <div class="m1-panel-cab"><div class="m1-robot-caja">${robotSVG("pensando")}</div><p class="m1-enun">${esc(reto.enunciado)}</p></div>
      <h3>Marca las pistas que viste</h3>
      <div class="m1-chips">${chips}</div>
      <div class="m1-decidir">
        <h3>¿Qué decides?</h3>
        <div class="m1-veredictos">${vered}</div>
        <button type="button" class="m1-btn-pista">${icono("lupa")}Usar pista (−25 pts)</button>
        <p class="m1-pista-texto" hidden></p>
        <p class="m1-aviso" role="alert"></p>
      </div>
      <div class="m1-res-zona" aria-live="polite"></div>
    </aside>
  </div>`;
}

export async function iniciarMision2(contenedor, api) {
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
    raiz.querySelectorAll("button, a").forEach((el) => { el.disabled = true; el.setAttribute("aria-disabled", "true"); });
    resolverFin(null); // null = el mundo se cerró (tiempo agotado)
  };

  let retos;
  try {
    retos = sortear(await cargarRetos());
  } catch {
    raiz.innerHTML = `<p class="m1-error">No se pudieron cargar los retos. Abre el juego con Live Server, no con doble clic.</p>`;
    return { terminada, detener };
  }

  const resumen = { aciertos: 0, errores: 0, pistas: 0 };

  function mostrar(idx) {
    const reto = retos[idx];
    const estado = { marcadas: new Set(), pistaUsada: false, resuelto: false };
    raiz.innerHTML = plantilla(reto, idx, retos.length);
    const q = (s) => raiz.querySelector(s);
    const aviso = q(".m1-aviso");
    q(".m1-cab h2").focus();

    // Barra de destino: se ve al pasar el cursor, al enfocar o al tocar el enlace (sin navegar nunca).
    const enlace = q(".m1-enlace");
    if (enlace) {
      const url = q(".m1-barra-url");
      let fijado = null;
      const ver = (t) => { url.textContent = t; };
      enlace.addEventListener("mouseenter", () => ver(enlace.dataset.destino), opt);
      enlace.addEventListener("focus", () => ver(enlace.dataset.destino), opt);
      enlace.addEventListener("mouseleave", () => ver(fijado ?? TEXTO_BARRA), opt);
      enlace.addEventListener("blur", () => ver(fijado ?? TEXTO_BARRA), opt);
      enlace.addEventListener("click", (e) => { e.preventDefault(); fijado = enlace.dataset.destino; ver(fijado); }, opt);
    }

    raiz.querySelectorAll(".m1-chip").forEach((b) => b.addEventListener("click", () => {
      if (estado.resuelto) return;
      const on = !estado.marcadas.has(b.dataset.pista);
      if (on) estado.marcadas.add(b.dataset.pista); else estado.marcadas.delete(b.dataset.pista);
      b.setAttribute("aria-pressed", String(on));
      aviso.textContent = "";
    }, opt));

    const btnPista = q(".m1-btn-pista");
    btnPista.addEventListener("click", () => {
      if (estado.resuelto || estado.pistaUsada) return;
      estado.pistaUsada = true;
      resumen.pistas++;
      api.usarPista(reto.id);
      const t = q(".m1-pista-texto");
      t.textContent = reto.pista;
      t.hidden = false;
      btnPista.disabled = true;
      btnPista.textContent = "Pista usada";
    }, opt);

    raiz.querySelectorAll(".m1-vered").forEach((b) => b.addEventListener("click", () => resolver(b.dataset.v), opt));

    function resolver(veredicto) {
      if (estado.resuelto) return;
      if (estado.marcadas.size === 0) {
        aviso.textContent = "Marca al menos una pista antes de decidir. No pierdes puntos por esto.";
        return;
      }
      estado.resuelto = true;
      const veredictoOk = veredicto === reto.respuestaCorrecta;
      const pistaOk = [...estado.marcadas].some((p) => reto.pistasValidas.includes(p));
      const ok = veredictoOk && pistaOk;
      if (ok) { resumen.aciertos++; api.registrarAcierto(reto.id); } else { resumen.errores++; api.registrarError(reto.id); }

      raiz.querySelectorAll(".m1-chip").forEach((c) => {
        c.disabled = true;
        if (reto.pistasValidas.includes(c.dataset.pista)) c.classList.add("m1-chip--valida");
      });
      q(".m1-decidir").hidden = true;
      if (enlace) { q(".m1-barra-url").textContent = enlace.dataset.destino; }
      q(".m1-marco").classList.add(reto.respuestaCorrecta === "Falso" ? "m1-marco--falso" : "m1-marco--legitimo");
      q(".m1-robot-caja").innerHTML = robotSVG(ok ? "feliz" : "triste");

      const motivo = ok ? "Tu veredicto y tus pistas son correctos."
        : !veredictoOk ? (reto.respuestaCorrecta === "Legítimo"
          ? `Este ${reto.tipo === "perfil" ? "perfil" : "enlace"} sí era legítimo. Desconfiar de todo también es un error: busca pistas que lo confirmen, como ${reto.tipo === "perfil" ? "la antigüedad de la cuenta y los amigos en común" : "el dominio y el remitente"}.`
          : "La respuesta correcta era «Falso».")
        : "Tu veredicto era correcto, pero las pistas que marcaste no lo justifican.";
      const titulo = ok ? "¡Bien visto!" : veredictoOk ? "Casi: faltó justificar" : reto.respuestaCorrecta === "Legítimo" ? "Ups, sí era legítimo." : "Ups, te engañaron.";
      const validas = reto.pistasValidas.map((p) => NOMBRE_PISTA[p]).join(", ");
      const ultimo = idx === retos.length - 1;
      q(".m1-res-zona").innerHTML = `<section class="m1-res ${ok ? "m1-res--ok" : "m1-res--mal"}">
        <h3><span aria-hidden="true">${ok ? "✅" : "❌"}</span> ${titulo}</h3>
        <p>${motivo}</p><p><strong>Pistas válidas:</strong> ${esc(validas)}.</p><p>${esc(reto.explicacion)}</p>
        <button type="button" class="m1-sig">${ultimo ? "Terminar misión" : "Siguiente reto"}${icono("flecha")}</button></section>`;
      const sig = q(".m1-sig");
      sig.focus();
      sig.addEventListener("click", () => (ultimo ? terminar() : mostrar(idx + 1)), opt);
    }
  }

  function terminar() {
    // sinErrores = ningún error y ninguna pista (el núcleo decide cuántos puntos da).
    api.completarMision(2, resumen.errores === 0 && resumen.pistas === 0);
    raiz.innerHTML = `<div class="m1-fin"><div class="m1-robot-caja">${robotSVG("feliz")}</div><h2 tabindex="-1">Misión 2 completada</h2>
      <p>Aciertos: ${resumen.aciertos} de ${retos.length}. Errores: ${resumen.errores}. Pistas usadas: ${resumen.pistas}.</p>
      <button type="button" class="m1-continuar">Continuar</button></div>`;
    const b = raiz.querySelector(".m1-continuar");
    b.focus();
    b.addEventListener("click", () => resolverFin({ ...resumen }), opt);
  }

  mostrar(0);
  return { terminada, detener };
}
