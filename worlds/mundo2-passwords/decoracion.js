// Decoración visual del mundo 2 (solo capa estética; no toca retos ni puntajes).
// Crea el fondo animado, la cabecera con imágenes y la franja de "registro de seguridad",
// y devuelve el contenedor interno (`escenario`) donde el mundo dibuja sus misiones.
import { crearEl } from "../../core/utils.js";

const IMG = (n) => new URL("./img/" + n, import.meta.url).href;
const img = (n, clase) => crearEl("img", { src: IMG(n), class: clase, alt: "", draggable: "false" });

const svg = (html) => { const t = document.createElement("template"); t.innerHTML = html.trim(); return t.content.firstElementChild; };

// Puerta de bóveda (rueda con pernos y radios)
function boveda() {
  const pernos = Array.from({ length: 16 }, (_, i) => {
    const a = (i * Math.PI * 2) / 16;
    return `<circle cx="${(200 + 168 * Math.cos(a)).toFixed(1)}" cy="${(200 + 168 * Math.sin(a)).toFixed(1)}" r="7"/>`;
  }).join("");
  const radios = Array.from({ length: 6 }, (_, i) => `<rect x="194" y="46" width="12" height="108" rx="6" transform="rotate(${i * 60} 200 200)"/>`).join("");
  return svg(`<svg class="m2-boveda" viewBox="0 0 400 400" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
    <g fill="none" stroke="#FBBF24" stroke-width="5"><circle cx="200" cy="200" r="190"/><circle cx="200" cy="200" r="150" stroke-width="3" stroke-dasharray="14 10"/><circle cx="200" cy="200" r="52"/></g>
    <g fill="#FBBF24">${pernos}${radios}<circle cx="200" cy="200" r="22"/></g></svg>`);
}

function candado(clase) {
  return svg(`<svg class="m2-candado ${clase}" viewBox="0 0 24 24" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/><circle cx="12" cy="16" r="1.4" fill="currentColor"/></svg>`);
}

// Contraseñas flotando: las débiles en ámbar/rojo, las fuertes en cian
const DEBILES = ["123456", "qwerty", "admin", "password", "abc123", "111111", "iloveyou", "letmein"];
const FUERTES = ["Gt8#vLq2!zR9wK", "m7$Qp!4xLw#2", "Zr!9vK#eT3&b", "••••••••••••", "t4Kp#x9!Lm2Q"];

function iniciarPalabras(canvas, padre) {
  const g = canvas.getContext("2d");
  let ancho = 0, alto = 0, palabras = [], parar = false;
  const reducido = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const medir = () => {
    ancho = canvas.width = Math.max(padre.clientWidth, 240);
    alto = canvas.height = Math.max(padre.clientHeight, 240);
    palabras = Array.from({ length: Math.max(10, Math.round(ancho / 70)) }, (_, i) => {
      const fuerte = i % 3 === 0, lista = fuerte ? FUERTES : DEBILES;
      return { t: lista[Math.floor(Math.random() * lista.length)], x: Math.random() * ancho, y: Math.random() * alto, v: .25 + Math.random() * .5, fuerte,
        s: 13 + Math.floor(Math.random() * 6), f: Math.random() * 6 };
    });
  };
  medir();
  const obs = typeof ResizeObserver === "function" ? new ResizeObserver(medir) : null;
  if (obs) obs.observe(padre);
  function cuadro(ms) {
    if (parar || !canvas.isConnected) { if (obs) obs.disconnect(); return; }
    g.clearRect(0, 0, ancho, alto);
    for (const p of palabras) {
      if (!reducido) { p.y -= p.v; if (p.y < -20) { p.y = alto + 20; p.x = Math.random() * ancho; } }
      g.font = p.s + "px Consolas, monospace";
      g.globalAlpha = .35 + .25 * Math.sin(ms / 900 + p.f);
      g.fillStyle = p.fuerte ? "#22D3EE" : "#FBBF24";
      g.fillText(p.t, p.x, p.y);
    }
    g.globalAlpha = 1;
    if (!reducido) requestAnimationFrame(cuadro);
  }
  requestAnimationFrame(cuadro);
  return () => { parar = true; };
}

const LINEAS = ["[OK] cortafuegos activo", "[OK] cifrado AES de la bóveda", "[!!] intento de acceso bloqueado", "[OK] doble factor exigido",
  "[OK] contraseñas débiles detectadas: 0", "[!!] fuerza bruta contenida", "[OK] copia de seguridad lista"];

export function montarEscena(contenedor) {
  contenedor.replaceChildren();
  contenedor.classList.add("m2-escena");
  const lluvia = crearEl("canvas", { class: "m2-lluvia", "aria-hidden": "true" });
  const escenario = crearEl("div", { class: "m2-escenario" });
  const cabecera = crearEl("header", { class: "m2-cabecera", "aria-hidden": "true" }, [
    img("i_escudo.webp", "m2-cab-logo"),
    crearEl("div", { class: "m2-cab-texto" }, [
      crearEl("strong", { class: "m2-cab-titulo", "data-texto": "FORTALEZA DE LAS CONTRASEÑAS", texto: "FORTALEZA DE LAS CONTRASEÑAS" }),
      crearEl("span", { texto: "Sector 2 · Llave Maestra · Acceso protegido" }),
    ]),
    crearEl("div", { class: "m2-cab-leds" }, [crearEl("i"), crearEl("i"), crearEl("i")]),
    img("i_login.webp", "m2-cab-icono"),
  ]);
  const ticker = crearEl("div", { class: "m2-ticker", "aria-hidden": "true" }, [
    crearEl("div", { class: "m2-ticker__pista" }, [...LINEAS, ...LINEAS].map((t) => crearEl("span", { texto: t }))),
  ]);
  contenedor.append(lluvia, boveda(), candado("m2-candado--1"), candado("m2-candado--2"), candado("m2-candado--3"),
    img("i_firewall.webp", "m2-deco m2-deco--fw"), img("i_puzzle.webp", "m2-deco m2-deco--pz"), cabecera, escenario, ticker);
  const parar = iniciarPalabras(lluvia, contenedor);
  return { escenario, parar };
}
