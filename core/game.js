// Motor de la partida: lleva al participante por los 4 mundos, uno tras otro,
// calcula el puntaje (con las reglas de config.js), lo guarda y muestra el resultado final.
// Solo lo edita el Integrador.
import { MUNDOS, INFO } from "./worlds.js";
import { PUNTOS, BONO_TIEMPO, PUNTOS_MUNDO_SUPERADO, PUNTAJE_MAXIMO_TOTAL, RANGOS, INSIGNIAS_DEFECTO } from "./config.js";
import { formatearTiempo, crearEl, cargarEstilo } from "./utils.js";
import * as Almacen from "./storage.js";
import { sonar, alternarSonido, sonidoActivo } from "./sfx.js";
import { confeti, iniciarRed } from "./fondo.js";

const imagen = (n, clase = "", alt = "") => crearEl("img", { src: new URL("../assets/" + n, import.meta.url).href, class: clase, alt, draggable: "false" });
export const rangoDe = (total) => RANGOS.find((r) => total >= r.minimo) || RANGOS[RANGOS.length - 1];
const fila = (a, b, clase = "") => crearEl("tr", { class: clase }, [crearEl("td", { texto: a }), crearEl("td", { texto: String(b) })]);

export async function iniciarJuego(app) {
  const fondo = crearEl("canvas", { class: "gd-fondo", "aria-hidden": "true" });
  document.body.prepend(fondo);
  iniciarRed(fondo);

  let p = Almacen.actual();
  if (!p) { location.replace("index.html"); return; }
  if (p.terminado) { await pantallaFinal(app, p.id); return; }

  for (let i = 0; i < MUNDOS.length; i++) {
    p = Almacen.obtener(p.id);
    if (p.mundos[i + 1]) continue;                 // ya jugado (se retoma donde quedó)
    await portadaMundo(app, p, i);
    const res = await jugarMundo(app, p, i);
    p = Almacen.obtener(p.id);
    await resultadoMundo(app, p, i, res);
  }
  Almacen.terminar(p.id);
  await pantallaFinal(app, p.id);
}

/* ---------- pantalla de presentación de cada mundo ---------- */
function portadaMundo(app, p, i) {
  return new Promise((resolve) => {
    const mundo = MUNDOS[i], info = INFO[i];
    const boton = crearEl("button", { class: "gd-boton gd-boton--grande", type: "button", texto: "¡Comenzar el Mundo " + (i + 1) + "!" });
    boton.addEventListener("click", () => { sonar("inicio"); resolve(); });
    const reglas = [
      ["⏱", "5 minutos para este mundo"], ["★", "+100 por acierto · −50 por error · −25 por pista"],
      ["⚑", "2 misiones + 1 desafío final"], ["⚡", "Termina con tiempo de sobra y ganas un bono"],
    ];
    app.replaceChildren(crearEl("section", { class: "gd-portada gd-entra", style: "--c:" + info.color }, [
      barraProgreso(i, p),
      crearEl("div", { class: "gd-portada__cuerpo" }, [
        crearEl("div", { class: "gd-portada__arte" }, [imagen(info.icono, "gd-portada__icono")]),
        crearEl("div", { class: "gd-portada__texto" }, [
          crearEl("p", { class: "gd-etiqueta", texto: "Jugador: " + p.nombre }),
          crearEl("h1", { texto: "MUNDO " + (i + 1) }),
          crearEl("h2", { texto: mundo.nombre }),
          crearEl("p", { class: "gd-lema", texto: info.lema }),
          crearEl("ul", { class: "gd-reglas" }, reglas.map(([ic, t]) => crearEl("li", {}, [crearEl("span", { texto: ic }), t]))),
          crearEl("p", { class: "gd-aviso", texto: "El tiempo empieza a correr cuando pulses el botón." }),
          boton,
        ]),
      ]),
    ]));
    boton.focus();
  });
}

function barraProgreso(actual, p) {
  return crearEl("ol", { class: "gd-progreso", "aria-label": "Progreso de los mundos" }, MUNDOS.map((m, k) => {
    const hecho = !!p.mundos[k + 1];
    return crearEl("li", { class: (hecho ? "hecho " : "") + (k === actual ? "actual" : ""), style: "--c:" + INFO[k].color }, [
      imagen(INFO[k].icono, "gd-progreso__icono"), crearEl("span", { texto: "Mundo " + (k + 1) }),
    ]);
  }));
}

/* ---------- el mundo en juego (reloj, puntaje y api del contrato) ---------- */
function jugarMundo(app, p, i) {
  return new Promise((resolve) => {
    const mundo = MUNDOS[i], info = INFO[i], limite = mundo.tiempoLimite;
    const antes = Object.values(p.mundos).reduce((s, m) => s + (m.puntos || 0), 0);
    const est = { puntos: 0, aciertos: 0, errores: 0, pistas: 0, misiones: 0, final: null, terminado: false, bono: 0 };
    for (const href of info.estilos) cargarEstilo(href);

    const hTiempo = crearEl("span", { class: "gd-hud__tiempo" });
    const hPuntos = crearEl("span", { class: "gd-hud__puntos" });
    const hTotal = crearEl("span", { class: "gd-hud__total" });
    const zona = crearEl("main", { class: "gd-mundo gd-mundo--" + (i + 1), id: "mundo" });
    const botonSonido = crearEl("button", { class: "gd-hud__sonido", type: "button", "aria-label": "Activar o silenciar sonidos" });
    const pintarSonido = () => { botonSonido.textContent = sonidoActivo() ? "🔊" : "🔇"; };
    pintarSonido();
    botonSonido.addEventListener("click", () => { alternarSonido(); pintarSonido(); });
    app.replaceChildren(
      crearEl("div", { class: "gd-hud", style: "--c:" + info.color }, [
        crearEl("div", { class: "gd-hud__quien" }, [imagen(info.icono, "gd-hud__icono"), crearEl("strong", { texto: "M" + (i + 1) + " · " + mundo.nombre }), crearEl("small", { texto: p.nombre })]),
        hTiempo, crearEl("div", { class: "gd-hud__marcador" }, [hPuntos, hTotal]), botonSonido,
      ]),
      zona,
    );

    const inicio = performance.now();
    const restante = () => Math.max(0, limite - (performance.now() - inicio) / 1000);
    const pintar = () => {
      const r = restante();
      hTiempo.textContent = "⏱ " + formatearTiempo(r);
      hTiempo.classList.toggle("gd-hud__tiempo--poco", r <= 30);
      hPuntos.textContent = "★ " + Math.max(0, est.puntos);
      hTotal.textContent = "Total " + (antes + Math.max(0, est.puntos));
    };
    const sumar = (n) => { est.puntos += n; pintar(); };

    const api = {
      jugador: { id: p.id, nombre: p.nombre },
      modo: "competencia",
      registrarAcierto() { if (est.terminado) return; est.aciertos++; sumar(PUNTOS.acierto); },
      registrarError()   { if (est.terminado) return; est.errores++;  sumar(PUNTOS.error); },
      usarPista()        { if (est.terminado) return; est.pistas++;   sumar(PUNTOS.pista); },
      completarMision(n, sinErrores) {
        if (est.terminado) return;
        est.misiones++; sumar(PUNTOS.mision + (sinErrores ? PUNTOS.misionSinErrores : 0));
      },
      completarDesafioFinal(superado) {
        if (est.terminado) return;
        est.final = !!superado; if (superado) sumar(PUNTOS.desafioFinal);
      },
      tiempoRestante: restante,
      terminarMundo() { cerrar(true); },
    };

    function cerrar(completado, conError = false) {
      if (est.terminado) return;
      est.terminado = true;
      clearInterval(reloj);
      const usado = Math.round(limite - restante());
      if (completado) {
        const sobrante = restante() / limite;
        const tramo = BONO_TIEMPO.find((t) => sobrante >= t.minSobrante);
        est.bono = tramo ? tramo.puntos : 0;
      }
      const total = Math.max(0, est.puntos + est.bono);
      const resultado = {
        puntos: total, aciertos: est.aciertos, errores: est.errores, pistas: est.pistas, misiones: est.misiones,
        final: est.final, bono: est.bono, superado: total >= PUNTOS_MUNDO_SUPERADO, completado, tiempoAgotado: !completado && !conError,
        segundos: usado, insignia: mundo.insignia || INSIGNIAS_DEFECTO[i + 1],
      };
      Almacen.guardarMundo(p.id, i + 1, resultado);
      try { mundo.detener(); } catch (e) { console.warn("detener():", e); }   // frena temporizadores del mundo
      resolve(resultado);
    }

    const reloj = setInterval(() => {
      pintar();
      if (restante() <= 0 && !est.terminado) { try { mundo.detener(); } catch (e) { console.warn(e); } cerrar(false); }
    }, 250);
    pintar();

    Promise.resolve(mundo.iniciar(zona, api)).catch((error) => {
      console.error("Error en el mundo " + (i + 1), error);
      if (est.terminado) return;
      zona.replaceChildren(crearEl("section", { class: "gd-card" }, [
        crearEl("h2", { texto: "Este mundo tuvo un problema" }),
        crearEl("p", { class: "gd-aviso", texto: "Avisa al organizador. Puedes continuar con el siguiente mundo." }),
        crearEl("button", { class: "gd-boton", type: "button", texto: "Continuar →", onclick: () => cerrar(false, true) }),
      ]));
    });
  });
}

/* ---------- resultado de un mundo (entre mundo y mundo) ---------- */
function resultadoMundo(app, p, i, r) {
  return new Promise((resolve) => {
    const info = INFO[i], ultimo = i === MUNDOS.length - 1;
    const acumulado = Object.values(p.mundos).reduce((s, m) => s + (m.puntos || 0), 0);
    const sig = ultimo ? "Ver mi resultado final →" : "Ir al Mundo " + (i + 2) + " →";
    const boton = crearEl("button", { class: "gd-boton gd-boton--grande", type: "button", texto: sig });
    boton.addEventListener("click", () => { sonar("click"); resolve(); });
    sonar(r.superado ? "fin" : "error");
    if (r.superado) confeti(2500);
    app.replaceChildren(crearEl("section", { class: "gd-resultado gd-entra", style: "--c:" + info.color }, [
      crearEl("p", { class: "gd-etiqueta", texto: r.tiempoAgotado ? "¡Se acabó el tiempo!" : "Mundo " + (i + 1) + " terminado" }),
      crearEl("h1", { texto: MUNDOS[i].nombre }),
      crearEl("div", { class: "gd-resultado__puntaje" }, [crearEl("strong", { texto: String(r.puntos) }), crearEl("span", { texto: "puntos en este mundo" })]),
      crearEl("p", { class: "gd-sello " + (r.superado ? "gd-sello--ok" : "gd-sello--no"),
        texto: r.superado ? "✔ Mundo superado · Insignia: " + r.insignia : "✖ Mundo no superado (se necesitan " + PUNTOS_MUNDO_SUPERADO + ")" }),
      crearEl("table", { class: "gd-tabla" }, [
        fila("Aciertos", r.aciertos), fila("Errores", r.errores), fila("Pistas usadas", r.pistas),
        fila("Misiones completadas", r.misiones + " de 2"),
        fila("Desafío final", r.final === null ? "no jugado" : r.final ? "superado" : "no superado"),
        fila("Bono de tiempo", "+" + r.bono), fila("Tu total acumulado", acumulado, "gd-tabla__total"),
      ]),
      boton,
    ]));
    boton.focus();
  });
}

/* ---------- resultado final ---------- */
export async function pantallaFinal(app, id) {
  await Promise.race([Almacen.sincronizar(), new Promise((r) => setTimeout(r, 4000))]);   // sube mi resultado y baja el de los demás
  const p = Almacen.obtener(id);
  const total = Almacen.puntajeTotal(p), rango = rangoDe(total);
  const lista = Almacen.ranking(), puesto = lista.findIndex((x) => x.id === id) + 1;
  const superados = MUNDOS.filter((m, k) => p.mundos[k + 1] && p.mundos[k + 1].superado).length;
  const cuenta = crearEl("strong", { class: "gd-final__puntaje", texto: "0" });
  sonar("fin"); if (total >= 1200) confeti(5000);
  const t0 = performance.now();
  (function animar() {
    if (!cuenta.isConnected && performance.now() - t0 > 100) return;
    const f = Math.min(1, (performance.now() - t0) / 1800);
    cuenta.textContent = Math.round(total * (1 - Math.pow(1 - f, 3))).toLocaleString("es-PE");
    if (f < 1) requestAnimationFrame(animar);
  })();

  const mundos = MUNDOS.map((m, k) => {
    const r = p.mundos[k + 1], pct = r ? Math.min(100, Math.round((r.puntos / 1650) * 100)) : 0;
    return crearEl("li", { class: r && r.superado ? "ok" : "", style: "--c:" + INFO[k].color }, [
      imagen(INFO[k].icono, "gd-final__icono"),
      crearEl("div", { class: "gd-final__mundo" }, [
        crearEl("strong", { texto: "Mundo " + (k + 1) + " · " + m.nombre }),
        crearEl("div", { class: "gd-final__barra" }, [crearEl("i", { style: "width:" + pct + "%" })]),
        crearEl("small", { texto: r ? (r.superado ? "✔ " + r.insignia : "Mundo no superado") : "Sin jugar" }),
      ]),
      crearEl("span", { class: "gd-final__pts", texto: String(r ? r.puntos : 0) }),
    ]);
  });

  app.replaceChildren(crearEl("section", { class: "gd-final gd-entra" }, [
    crearEl("div", { class: "gd-final__cabeza" }, [
      imagen(total >= 2400 ? "i_trofeo.webp" : "i_escudo.webp", "gd-final__trofeo"),
      crearEl("div", {}, [
        crearEl("p", { class: "gd-etiqueta", texto: "Resultado final · " + p.nombre }),
        crearEl("h1", { class: "gd-rango gd-rango--" + rango.clase, texto: rango.titulo }),
        crearEl("div", { class: "gd-final__total" }, [cuenta, crearEl("span", { texto: " / " + PUNTAJE_MAXIMO_TOTAL.toLocaleString("es-PE") + " puntos" })]),
        crearEl("p", { class: "gd-lema", texto: "Mundos superados: " + superados + " de 4" + (puesto ? " · Puesto " + puesto + " de " + lista.length + " en la tabla" : "") }),
      ]),
    ]),
    crearEl("ul", { class: "gd-final__mundos" }, mundos),
    crearEl("div", { class: "gd-final__acciones" }, [
      crearEl("a", { class: "gd-boton gd-boton--grande", href: "ranking.html", texto: "🏆 Ver tabla de posiciones" }),
      crearEl("a", { class: "gd-boton gd-boton--sec", href: "index.html", onclick: () => Almacen.limpiarActual(), texto: "Nuevo participante" }),
    ]),
  ]));
}
