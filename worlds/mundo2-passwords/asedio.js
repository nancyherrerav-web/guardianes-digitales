// Desafio final - El asedio (las reglas estan en GUION-ASEDIO.md)
// se gana si cae 1 cuenta o ninguna
import { crearEl } from "../../core/utils.js";
import { PFX } from "./ui.js";

export const DURACION = 60;
export const ATAQUES = [12, 24, 36, 48]; // en segundos
export const PUNTOS_INICIALES = 7;
const AVISO_PREVIO = 3;
// despues del ultimo ataque ya no pasa nada, asi que terminamos 3 s despues
const FIN = Math.min(DURACION, ATAQUES[ATAQUES.length - 1] + 3);
const FORTALEZA_MAX = 5;

export const ACCIONES = {
  reforzar: { nombre: "Reforzar contraseña", costo: 2 },
  dobleFactor: { nombre: "Activar doble factor", costo: 3 },
  bloquear: { nombre: "Bloquear intentos", costo: 1 },
};

const ESTIMACION = ["—", "segundos", "horas", "meses", "siglos", "miles de años"];
const IMPORTANCIA = ["", "★ Baja", "★★ Media", "★★★ Crítica"];

export function cuentasIniciales() {
  return [
    { id: "correo", nombre: "Correo de Dirección", importancia: 3, fortaleza: 1, clave: "direccion1" },
    { id: "notas", nombre: "Sistema de notas", importancia: 3, fortaleza: 2, clave: "Notas2024!" },
    { id: "biblioteca", nombre: "Biblioteca digital", importancia: 2, fortaleza: 3, clave: "libro-azul-77" },
    { id: "radio", nombre: "Radio escolar", importancia: 1, fortaleza: 1, clave: "radio" },
  ].map((c) => ({ ...c, dobleFactor: false, bloqueo: false, caida: false }));
}

// va por la mas debil sin doble factor, si empatan por la mas importante
export function elegirObjetivo(cuentas) {
  const posibles = cuentas.filter((c) => !c.caida && !c.dobleFactor);
  posibles.sort((a, b) => a.fortaleza - b.fortaleza || b.importancia - a.importancia);
  return posibles[0] || null;
}

export function atacar(cuentas) {
  const objetivo = elegirObjetivo(cuentas);
  if (!objetivo) return { resultado: "sin-objetivo", objetivo: null };
  if (objetivo.bloqueo) {
    objetivo.bloqueo = false;
    return { resultado: "bloqueado", objetivo };
  }
  objetivo.fortaleza--;
  if (objetivo.fortaleza <= 0) {
    objetivo.fortaleza = 0;
    objetivo.caida = true;
    return { resultado: "caida", objetivo };
  }
  return { resultado: "danio", objetivo };
}

export function puedeUsar(accion, cuenta, puntos) {
  if (cuenta.caida || puntos < ACCIONES[accion].costo) return false;
  if (accion === "reforzar") return cuenta.fortaleza < FORTALEZA_MAX;
  if (accion === "dobleFactor") return !cuenta.dobleFactor;
  if (accion === "bloquear") return !cuenta.bloqueo && !cuenta.dobleFactor;
  return false;
}

export function aplicar(accion, cuenta) {
  if (accion === "reforzar") cuenta.fortaleza = Math.min(FORTALEZA_MAX, cuenta.fortaleza + 2);
  if (accion === "dobleFactor") cuenta.dobleFactor = true;
  if (accion === "bloquear") cuenta.bloqueo = true;
  return ACCIONES[accion].costo;
}

export function jugarAsedio(ctx) {
  return new Promise((resolve) => {
    const caja = crearEl("section", { class: "gd-card " + PFX + "-reto " + PFX + "-asedio" });
    caja.append(
      crearEl("p", { class: "gd-etiqueta", texto: "Desafío final · El asedio" }),
      crearEl("h2", { texto: "¡Alerta en el Colegio Nexo!" }),
      crearEl("p", { texto: "Un atacante está probando contraseñas en las cuentas del colegio. Tienes "
        + PUNTOS_INICIALES + " puntos de refuerzo y hasta " + DURACION + " segundos. Atacará " + ATAQUES.length
        + " veces. No alcanza para proteger todo: decide qué cuentas importan más. Si cae 1 cuenta o ninguna, ganas." }),
      crearEl("button", {
        class: "gd-btn gd-btn--sec " + PFX + "-comprobar", type: "button", texto: "¡Defender!",
        onclick: () => { if (!ctx.detenido) empezar(ctx, resolve); },
      }),
    );
    ctx.raiz.replaceChildren(caja);
    caja.querySelector("button").focus();
  });
}

function empezar(ctx, resolve) {
  const cuentas = cuentasIniciales();
  let puntos = PUNTOS_INICIALES;
  let siguiente = 0; // proximo ataque
  let terminado = false;
  const inicio = performance.now();
  const transcurrido = () => (performance.now() - inicio) / 1000;

  const hPuntos = crearEl("strong");
  const hTiempo = crearEl("span");
  const registro = crearEl("p", { class: PFX + "-registro", "aria-live": "polite", texto: "El atacante está buscando la cuenta más débil…" });
  const tablero = crearEl("div", { class: PFX + "-tablero" });
  const tarjetas = new Map();

  for (const cuenta of cuentas) {
    const t = crearTarjetaCuenta(cuenta, (accion) => {
      if (terminado || ctx.detenido || !puedeUsar(accion, cuenta, puntos)) return;
      puntos -= aplicar(accion, cuenta);
      registro.textContent = "Usaste «" + ACCIONES[accion].nombre + "» en " + cuenta.nombre + ".";
      pintar();
    });
    tarjetas.set(cuenta.id, t);
    tablero.append(t.el);
  }

  const caja = crearEl("section", { class: "gd-card " + PFX + "-reto " + PFX + "-asedio" }, [
    crearEl("p", { class: "gd-etiqueta", texto: "Desafío final · El asedio" }),
    crearEl("div", { class: PFX + "-asedio__barra" }, [
      crearEl("span", {}, ["Puntos de refuerzo: ", hPuntos]),
      hTiempo,
    ]),
    crearEl("p", { class: PFX + "-ayuda", texto: "Reforzar: +2 de fortaleza (2 pts) · Doble factor: el atacante ya no puede entrar (3 pts) · Bloquear: frena el próximo ataque (1 pt). Las estimaciones de tiempo son educativas." }),
    tablero,
    registro,
  ]);
  ctx.raiz.replaceChildren(caja);

  function pintar() {
    const t = transcurrido();
    hPuntos.textContent = String(puntos);
    const proximo = ATAQUES[siguiente];
    hTiempo.textContent = proximo !== undefined
      ? "Ataque " + (siguiente + 1) + " de " + ATAQUES.length + " en " + Math.max(0, Math.ceil(proximo - t)) + " s"
      : "El atacante se retira…";
    const objetivo = proximo !== undefined && proximo - t <= AVISO_PREVIO ? elegirObjetivo(cuentas) : null;
    for (const cuenta of cuentas) tarjetas.get(cuenta.id).pintar(puntos, objetivo === cuenta);
  }

  function tick() {
    if (terminado || ctx.detenido) return;
    const t = transcurrido();
    while (siguiente < ATAQUES.length && t >= ATAQUES[siguiente]) {
      siguiente++;
      const { resultado, objetivo } = atacar(cuentas);
      registro.textContent = mensajeAtaque(resultado, objetivo);
      if (objetivo) tarjetas.get(objetivo.id).sacudir();
    }
    if (t >= FIN) return finalizar();
    pintar();
  }

  function finalizar() {
    terminado = true;
    frenar();
    pintar();
    caja.querySelectorAll("button").forEach((b) => { b.disabled = true; });
    const caidas = cuentas.filter((c) => c.caida).length;
    const superado = caidas <= 1;
    const caidaCritica = cuentas.find((c) => c.caida && c.importancia === 3);
    const textoGano = caidaCritica
      ? "Superaste el reto, pero cayó «" + caidaCritica.nombre + "», una cuenta crítica. Lo ideal es sacrificar la menos importante (la radio)."
      : "Protegiste primero las cuentas importantes. El correo es la más valiosa: con él se recuperan las demás.";
    const mensaje = crearEl("div", {
      class: "gd-explicacion " + PFX + "-mensaje " + PFX + (superado ? "-mensaje--ok" : "-mensaje--error"),
      "aria-live": "polite",
    }, [
      crearEl("strong", { texto: superado ? "✔ ¡Resististe el asedio! " : "✖ Cayeron " + caidas + " cuentas. " }),
      superado
        ? textoGano
        :"Para la próxima: doble factor y contraseñas largas primero en las cuentas críticas (correo y notas). Sacrificar la radio está bien.",
    ]);
    const continuar = crearEl("button", {
      class: "gd-btn gd-btn--sec " + PFX + "-continuar", type: "button", texto: "Continuar →",
      onclick: () => { if (!ctx.detenido) resolve(superado); },
    });
    caja.append(mensaje, continuar);
    continuar.focus();
  }

  // usamos performance.now() porque contar ticks se desfasa
  const intervalo = setInterval(tick, 200);
  const frenar = () => clearInterval(intervalo);
  ctx.limpiezas.push(frenar);
  pintar();
}

function mensajeAtaque(resultado, objetivo) {
  if (resultado === "sin-objetivo") return "El atacante no encontró ninguna cuenta sin doble factor. ¡Ataque fallido!";
  if (resultado === "bloqueado") return "⛔ El bloqueo frenó el ataque contra " + objetivo.nombre + ".";
  if (resultado === "caida") return "🔓 El atacante entró a " + objetivo.nombre + ". ¡Cuenta caída!";
  return "El atacante probó 3 000 contraseñas en " + objetivo.nombre + ". Su fortaleza bajó a " + objetivo.fortaleza + ".";
}

function crearTarjetaCuenta(cuenta, alUsar) {
  const estado = crearEl("p", { class: PFX + "-cuenta-asedio__estado" });
  const barra = crearEl("div", { class: PFX + "-fortaleza", "aria-hidden": "true" });
  for (let i = 0; i < FORTALEZA_MAX; i++) barra.append(crearEl("span"));
  const fortaleza = crearEl("p", { class: PFX + "-cuenta-asedio__dato" });
  const aviso = crearEl("p", { class: PFX + "-objetivo", texto: "⚠ Objetivo del próximo ataque" });
  const botones = {};
  const acciones = crearEl("div", { class: PFX + "-cuenta-asedio__acciones" });
  for (const [id, a] of Object.entries(ACCIONES)) {
    botones[id] = crearEl("button", {
      class: PFX + "-chip", type: "button", texto: a.nombre + " (" + a.costo + ")",
      onclick: () => alUsar(id),
    });
    acciones.append(botones[id]);
  }
  const el = crearEl("article", { class: PFX + "-cuenta-asedio" }, [
    crearEl("div", { class: PFX + "-cuenta-asedio__cabeza" }, [
      crearEl("strong", { texto: cuenta.nombre }),
      crearEl("span", { class: PFX + "-importancia", texto: IMPORTANCIA[cuenta.importancia] }),
    ]),
    crearEl("p", { class: PFX + "-cuenta-asedio__dato" }, ["Contraseña: ", crearEl("code", { texto: cuenta.clave })]),
    barra, fortaleza, estado, aviso, acciones,
  ]);

  function pintar(puntos, esObjetivo) {
    barra.querySelectorAll("span").forEach((s, i) => s.classList.toggle(PFX + "-lleno", i < cuenta.fortaleza));
    fortaleza.textContent = cuenta.caida
      ? "Fortaleza 0/" + FORTALEZA_MAX
      : "Fortaleza " + cuenta.fortaleza + "/" + FORTALEZA_MAX + " · Adivinarla tomaría: " + ESTIMACION[cuenta.fortaleza];
    const marcas = [];
    if (cuenta.caida) marcas.push("🔓 CAÍDA");
    if (cuenta.dobleFactor) marcas.push("🛡 Doble factor activo");
    if (cuenta.bloqueo) marcas.push("⛔ Bloqueo listo");
    estado.textContent = marcas.join(" · ");
    el.classList.toggle(PFX + "-cuenta-asedio--caida", cuenta.caida);
    el.classList.toggle(PFX + "-cuenta-asedio--protegida", cuenta.dobleFactor && !cuenta.caida);
    aviso.hidden = !esObjetivo || cuenta.caida;
    for (const [id, b] of Object.entries(botones)) b.disabled = !puedeUsar(id, cuenta, puntos);
  }

  function sacudir() {
    el.classList.remove(PFX + "-golpe");
    void el.offsetWidth; // truco para que la animacion vuelva a empezar
    el.classList.add(PFX + "-golpe");
  }

  return { el, pintar, sacudir };
}
