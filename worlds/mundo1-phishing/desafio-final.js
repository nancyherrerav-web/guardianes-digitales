// Desafío final · "El falso director" (Phishing City). Chat de 4 mensajes, 15 s por mensaje, se supera con máx. 1 error.
// Cada intento arma el chat con un guion distinto (sin repetir en la sesión) y cambia el texto y las alternativas.
import { tomar } from "./comun.js";

const BASE = new URL("./", import.meta.url);
const MAX_ERRORES_DEFAULT = 1;
const SEGUNDOS_POR_MSG_DEFAULT = 15;

function barajar(a) {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
}

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function horaActual() {
  const d = new Date();
  const h = d.getHours().toString().padStart(2, "0");
  const m = d.getMinutes().toString().padStart(2, "0");
  return `${h}:${m}`;
}

// Arma la configuración de un intento: elige un guion que no haya salido en esta sesión, un texto de entrada por mensaje
// y, por mensaje, 1 alternativa correcta y 2 incorrectas entre las disponibles. (Si el JSON trae "mensajes", se usa tal cual.)
export function armarConfig(datos) {
  if (Array.isArray(datos.mensajes)) return datos;
  const uno = (a) => a[Math.floor(Math.random() * a.length)];
  const guion = tomar(datos.guiones, 1)[0];
  return {
    titulo: guion.titulo,
    tituloDerrota: guion.tituloDerrota,
    contactoNombre: guion.contactoNombre,
    contactoSubtitulo: guion.contactoSubtitulo,
    maxErroresPermitidos: datos.maxErroresPermitidos,
    segundosPorMensaje: datos.segundosPorMensaje,
    mensajes: guion.mensajes.map((m) => ({
      incoming: Array.isArray(m.incoming) ? uno(m.incoming) : m.incoming,
      señal: m.señal,
      opciones: [
        { ...uno(m.correctas), correcta: true },
        ...barajar(m.incorrectas).slice(0, 2).map((o) => ({ ...o, correcta: false })),
      ],
    })),
  };
}

export async function cargarDatosDesafioFinal() {
  const res = await fetch(new URL("desafio-final.json", BASE), { cache: "no-store" });
  if (!res.ok) {
    throw new Error(`No se pudo cargar desafio-final.json (HTTP ${res.status})`);
  }
  const data = await res.json();
  return Array.isArray(data) ? { mensajes: data } : data;
}

export function crearDesafioFinal({ contenedor, api, config, alConcluir }) {
  const mensajes = (Array.isArray(config.mensajes) ? config.mensajes : []).map((m) => ({
    ...m,
    opciones: barajar(m.opciones.map((o, i) => ({ ...o, _i: i }))),
  }));
  const maxErrores = Number.isFinite(config.maxErroresPermitidos)
    ? config.maxErroresPermitidos
    : MAX_ERRORES_DEFAULT;
  const segundosBase = Number.isFinite(config.segundosPorMensaje)
    ? config.segundosPorMensaje
    : SEGUNDOS_POR_MSG_DEFAULT;

  const state = {
    activo: true,
    bloqueado: false,
    paso: 0,
    errores: 0,
    aciertos: 0,
    timer: null,
    timeouts: [],
    tiempoRestante: segundosBase,
    respondido: false,
    transicion: false
  };

  const programar = (fn, ms) => {
    const id = setTimeout(() => {
      if (state.activo && !state.bloqueado) fn();
    }, ms);
    state.timeouts.push(id);
    return id;
  };

  const limpiarTimers = () => {
    if (state.timer) {
      clearInterval(state.timer);
      state.timer = null;
    }
    state.timeouts.forEach((id) => clearTimeout(id));
    state.timeouts = [];
  };

  const bloquear = () => {
    limpiarTimers();
    state.bloqueado = true;
    contenedor.querySelectorAll("button").forEach((b) => {
      b.disabled = true;
    });
  };

  contenedor.innerHTML = `
    <div class="m1-df-host">
      <div class="m1-df-app">
        <header class="m1-df-topbar" id="m1dfTopbar" style="display:none;">
          <div class="m1-df-avatar">🕵️<span class="m1-df-status"></span></div>
          <div class="m1-df-topinfo">
            <div class="m1-df-topname">${escapeHtml(config.contactoNombre || "Dr. Roberto Vargas")}</div>
            <div class="m1-df-topsub">${escapeHtml(config.contactoSubtitulo || "Dirección del Colegio")}</div>
          </div>
          <div class="m1-df-hud">
            <div class="m1-df-hud-row">Msg <strong id="m1dfMsgNum">1</strong>/${mensajes.length}</div>
            <div class="m1-df-hud-row" id="m1dfHudErrors">
              <span class="m1-df-dot"></span>
              Errores: <strong id="m1dfErrCount">0</strong>/${maxErrores}
            </div>
          </div>
        </header>

        <section class="m1-df-screen m1-df-start active" id="m1dfStart">
          <div class="m1-df-emblem">🛡️</div>
          <h1>${escapeHtml(config.titulo || "El falso director")}</h1>
          <div class="m1-df-subtitle">Desafío Final · Phishing City</div>
          <div class="m1-df-brief">
            <p>Alguien dice ser autoridad del colegio y te escribe con urgencia.</p>
            <ul>
              <li>Tienes ${segundosBase} segundos por mensaje para responder.</li>
              <li>Se supera con máximo ${maxErrores} error.</li>
              <li>No compartas datos personales, enlaces dudosos ni contraseñas.</li>
            </ul>
          </div>
          <div class="m1-df-rules-mini">
            <div class="m1-df-rule-chip"><strong>${mensajes.length}</strong>Mensajes</div>
            <div class="m1-df-rule-chip"><strong>${segundosBase}s</strong>Por turno</div>
            <div class="m1-df-rule-chip"><strong>≤ ${maxErrores}</strong>Error máx.</div>
          </div>
          <button type="button" class="m1-df-btn" id="m1dfStartBtn">Iniciar chat</button>
        </section>

        <section class="m1-df-screen m1-df-chat" id="m1dfChat">
          <div class="m1-df-chat-inner" id="m1dfChatInner"></div>
        </section>

        <section class="m1-df-screen m1-df-end" id="m1dfEnd"></section>

        <div class="m1-df-action-zone" id="m1dfActionZone" style="display:none;">
          <div class="m1-df-timer-row">
            <span class="m1-df-timer-label">Tiempo</span>
            <div class="m1-df-timer-bar">
              <div class="m1-df-timer-fill" id="m1dfTimerFill"></div>
            </div>
            <span class="m1-df-timer-num" id="m1dfTimerNum">${segundosBase}</span>
          </div>
          <div class="m1-df-options" id="m1dfOptions"></div>
          <div class="m1-df-feedback" id="m1dfFeedback"></div>
        </div>
      </div>
    </div>
  `;

  const el = {
    startScreen: contenedor.querySelector("#m1dfStart"),
    chatScreen: contenedor.querySelector("#m1dfChat"),
    endScreen: contenedor.querySelector("#m1dfEnd"),
    topbar: contenedor.querySelector("#m1dfTopbar"),
    actionZone: contenedor.querySelector("#m1dfActionZone"),
    chatInner: contenedor.querySelector("#m1dfChatInner"),
    options: contenedor.querySelector("#m1dfOptions"),
    feedback: contenedor.querySelector("#m1dfFeedback"),
    timerFill: contenedor.querySelector("#m1dfTimerFill"),
    timerNum: contenedor.querySelector("#m1dfTimerNum"),
    errCount: contenedor.querySelector("#m1dfErrCount"),
    msgNum: contenedor.querySelector("#m1dfMsgNum"),
    hudErrors: contenedor.querySelector("#m1dfHudErrors"),
    startBtn: contenedor.querySelector("#m1dfStartBtn")
  };

  const mostrarPantalla = (pantalla) => {
    [el.startScreen, el.chatScreen, el.endScreen].forEach((s) => s.classList.remove("active"));
    pantalla.classList.add("active");
  };

  const bajarChat = () => {
    el.chatScreen.scrollTop = el.chatScreen.scrollHeight;
  };

  const agregarMensaje = (texto, lado) => {
    const div = document.createElement("div");
    div.className = `m1-df-msg ${lado}`;
    div.innerHTML = `${escapeHtml(texto)}<span class="m1-df-time">${horaActual()}</span>`;
    el.chatInner.appendChild(div);
    bajarChat();
  };

  const mostrarEscribiendo = () => {
    const div = document.createElement("div");
    div.className = "m1-df-typing";
    div.id = "m1dfTyping";
    div.textContent = "escribiendo...";
    el.chatInner.appendChild(div);
    bajarChat();
  };

  const quitarEscribiendo = () => {
    const t = contenedor.querySelector("#m1dfTyping");
    if (t) t.remove();
  };

  const actualizarRelojUI = () => {
    const pct = Math.max(0, (state.tiempoRestante / segundosBase) * 100);
    el.timerFill.style.width = `${pct}%`;
    el.timerNum.textContent = String(Math.max(0, state.tiempoRestante));
    el.timerFill.classList.remove("warn", "danger");
    el.timerNum.classList.remove("warn", "danger");
    if (state.tiempoRestante <= 5) {
      el.timerFill.classList.add("danger");
      el.timerNum.classList.add("danger");
    } else if (state.tiempoRestante <= 9) {
      el.timerFill.classList.add("warn");
      el.timerNum.classList.add("warn");
    }
  };

  const iniciarReloj = () => {
    limpiarTimers();
    state.tiempoRestante = segundosBase;
    actualizarRelojUI();
    state.timer = setInterval(() => {
      if (!state.activo || state.bloqueado) {
        limpiarTimers();
        return;
      }
      state.tiempoRestante -= 1;
      actualizarRelojUI();
      if (state.tiempoRestante <= 0) {
        clearInterval(state.timer);
        state.timer = null;
        if (!state.respondido) tiempoAgotado();
      }
    }, 1000);
  };

  const finalizar = (superado) => {
    limpiarTimers();
    state.bloqueado = true;
    el.actionZone.style.display = "none";
    el.topbar.style.display = "none";

    api.completarDesafioFinal(Boolean(superado));

    const senalesHtml = mensajes
      .map((m, i) => `<div class="m1-df-signal"><b>Mensaje ${i + 1}:</b> ${escapeHtml(m.señal)}</div>`)
      .join("");

    el.endScreen.innerHTML = `
      <div class="m1-df-end-icon ${superado ? "win" : "lose"}">${superado ? "🛡️" : "⚠️"}</div>
      <h1 class="${superado ? "win" : "lose"}">${superado ? "¡Desafío superado!" : escapeHtml(config.tituloDerrota || "El falso director te engañó")}</h1>
      <div class="m1-df-end-sub">
        ${superado ? "Detectaste las señales rojas y protegiste tus datos." : "Superaste el límite de errores permitidos."}
      </div>
      <div class="m1-df-score-strip">
        <div><strong>${state.aciertos}/${mensajes.length}</strong><span>Aciertos</span></div>
        <div><strong>${state.errores}</strong><span>Errores</span></div>
        <div><strong>${superado ? "Sí" : "No"}</strong><span>Superado</span></div>
      </div>
      <div class="m1-df-debrief">
        <h2>Señales rojas del chat</h2>
        ${senalesHtml}
      </div>
      <button type="button" class="m1-df-btn" id="m1dfFinishWorldBtn">Continuar</button>
    `;

    mostrarPantalla(el.endScreen);

    const btnFinish = contenedor.querySelector("#m1dfFinishWorldBtn");
    if (btnFinish) {
      btnFinish.addEventListener("click", () => {
        if (typeof alConcluir === "function") {
          alConcluir({ superado, errores: state.errores, aciertos: state.aciertos });
        }
      });
    }
  };

  const avanzarPaso = () => {
    state.transicion = true;
    state.paso += 1;
    programar(() => {
      el.feedback.className = "m1-df-feedback";
      if (state.paso < mensajes.length) {
        siguienteMensaje();
      } else {
        finalizar(state.errores <= maxErrores);
      }
    }, 1800);
  };

  const responder = (idx) => {
    if (state.respondido || state.transicion || state.bloqueado) return;
    state.respondido = true;
    if (state.timer) {
      clearInterval(state.timer);
      state.timer = null;
    }

    const msg = mensajes[state.paso];
    const op = msg.opciones[idx];
    const botones = el.options.querySelectorAll(".m1-df-opt");

    botones.forEach((b, i) => {
      b.disabled = true;
      if (msg.opciones[i].correcta) b.classList.add("correct");
      if (i === idx && !op.correcta) b.classList.add("wrong");
    });

    agregarMensaje(op.texto, "out");

    el.feedback.className = `m1-df-feedback show ${op.correcta ? "ok" : "bad"}`;
    el.feedback.innerHTML = `<strong>${op.correcta ? "✓ Decisión segura" : "✗ Jugada arriesgada"}</strong>${escapeHtml(op.fb)}`;

    if (op.correcta) {
      state.aciertos += 1;
      api.registrarAcierto(`df-m${state.paso + 1}-op${op._i}`);
    } else {
      state.errores += 1;
      el.errCount.textContent = String(state.errores);
      el.hudErrors.classList.add("danger");
      api.registrarError(`df-m${state.paso + 1}-op${op._i}`);
    }

    if (state.errores > maxErrores) {
      state.transicion = true;
      programar(() => finalizar(false), 1600);
      return;
    }

    avanzarPaso();
  };

  const tiempoAgotado = () => {
    if (state.respondido || state.bloqueado) return;
    state.respondido = true;
    state.errores += 1;
    el.errCount.textContent = String(state.errores);
    el.hudErrors.classList.add("danger");
    api.registrarError(`df-m${state.paso + 1}-timeout`);

    const msg = mensajes[state.paso];
    const botones = el.options.querySelectorAll(".m1-df-opt");
    botones.forEach((b, i) => {
      b.disabled = true;
      if (msg.opciones[i].correcta) b.classList.add("correct");
    });

    agregarMensaje("(No respondiste a tiempo)", "out");

    el.feedback.className = "m1-df-feedback show bad";
    el.feedback.innerHTML = `<strong>✗ Se agotó el tiempo</strong>Señal roja: <em>${escapeHtml(msg.señal)}</em>`;

    if (state.errores > maxErrores) {
      state.transicion = true;
      programar(() => finalizar(false), 1600);
      return;
    }

    avanzarPaso();
  };

  const mostrarOpciones = () => {
    const msg = mensajes[state.paso];
    el.options.innerHTML = "";
    el.feedback.className = "m1-df-feedback";
    el.feedback.innerHTML = "";

    msg.opciones.forEach((op, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "m1-df-opt";
      btn.textContent = op.texto;
      btn.addEventListener("click", () => responder(idx));
      el.options.appendChild(btn);
    });

    iniciarReloj();
  };

  const siguienteMensaje = () => {
    if (state.paso >= mensajes.length) {
      finalizar(state.errores <= maxErrores);
      return;
    }
    state.respondido = false;
    state.transicion = false;
    el.msgNum.textContent = String(state.paso + 1);

    const msg = mensajes[state.paso];
    mostrarEscribiendo();
    programar(() => {
      quitarEscribiendo();
      agregarMensaje(msg.incoming, "in");
      programar(mostrarOpciones, 300);
    }, 900);
  };

  const iniciarChat = () => {
    if (!mensajes.length) {
      finalizar(false);
      return;
    }
    state.paso = 0;
    state.errores = 0;
    state.aciertos = 0;
    state.respondido = false;
    state.transicion = false;
    el.chatInner.innerHTML = `<div class="m1-df-day-divider">Hoy</div>`;
    el.errCount.textContent = "0";
    el.hudErrors.classList.remove("danger");
    el.topbar.style.display = "flex";
    el.actionZone.style.display = "block";
    mostrarPantalla(el.chatScreen);
    programar(siguienteMensaje, 350);
  };

  el.startBtn.addEventListener("click", iniciarChat);

  return {
    detener() {
      state.activo = false;
      bloquear();
    }
  };
}

// Adaptador al patrón del mundo: iniciarDesafioFinal(contenedor, api) -> { terminada, detener }.
function asegurarEstilos() {
  for (const [marca, archivo] of [["m1", "mundo1.css"], ["m1df", "desafio-final.css"]]) {
    if (document.querySelector(`link[data-${marca}]`)) continue;
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = new URL(archivo, BASE).href;
    link.dataset[marca] = "";
    document.head.append(link);
  }
}

export async function iniciarDesafioFinal(contenedor, api) {
  let resolverFin;
  const terminada = new Promise((r) => (resolverFin = r));
  let control = null;
  asegurarEstilos();
  contenedor.innerHTML = "";
  const raiz = document.createElement("section");
  raiz.className = "m1-raiz";
  contenedor.append(raiz);

  let config;
  try {
    config = armarConfig(await cargarDatosDesafioFinal());
  } catch {
    raiz.innerHTML = `<p class="m1-error">No se pudo cargar el desafío final. Abre el juego con Live Server, no con doble clic.</p>`;
    return { terminada, detener() { resolverFin(null); } };
  }
  control = crearDesafioFinal({ contenedor: raiz, api, config, alConcluir: (resultado) => resolverFin(resultado) });
  return {
    terminada,
    detener() {
      if (control) control.detener();
      resolverFin(null); // null = el mundo se cerró (tiempo agotado)
    },
  };
}
