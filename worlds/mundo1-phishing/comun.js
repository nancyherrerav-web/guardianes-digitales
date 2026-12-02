// Piezas compartidas por las misiones del mundo 1 (Phishing City).
export const BASE = new URL("./", import.meta.url);

export const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

export function barajar(a) {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
}

// Retos ya mostrados en esta sesión. Vive solo en memoria: se reinicia al recargar la página.
const vistos = new Set();

// Toma n elementos del grupo que aún no salieron (cada uno debe tener .id) y los marca como vistos.
// Si el grupo no alcanza, empieza una vuelta nueva sin repetir lo que acaba de salir en esta misma toma.
export function tomar(grupo, n) {
  const nuevos = barajar(grupo.filter((r) => !vistos.has(r.id)));
  let elegidos;
  if (nuevos.length >= n) {
    elegidos = nuevos.slice(0, n);
  } else {
    grupo.forEach((r) => vistos.delete(r.id));
    const resto = barajar(grupo.filter((r) => !nuevos.includes(r)));
    elegidos = [...nuevos, ...resto.slice(0, n - nuevos.length)];
  }
  elegidos.forEach((r) => vistos.add(r.id));
  return elegidos;
}

// Cambia elegidos[i] por otro del grupo que cumpla la condición y que aún no haya salido (nunca repite).
export function sustituir(elegidos, i, grupo, cumple) {
  const nuevos = grupo.filter((r) => cumple(r) && !elegidos.includes(r) && !vistos.has(r.id));
  if (!nuevos.length) return false;
  const nuevo = barajar(nuevos)[0];
  vistos.delete(elegidos[i].id);
  vistos.add(nuevo.id);
  elegidos[i] = nuevo;
  return true;
}

// Intenta que la selección tenga al menos un reto legítimo y uno falso, siempre que no obligue a repetir
// un reto ya visto (no repetir tiene prioridad). grupos[i] es el banco de elegidos[i].
export function equilibrar(elegidos, grupos) {
  const legitimo = (r) => r.respuestaCorrecta === "Legítimo";
  const nL = elegidos.filter(legitimo).length;
  if (elegidos.length < 2 || (nL > 0 && nL < elegidos.length)) return;
  const cumple = nL === 0 ? legitimo : (r) => !legitimo(r);
  for (const i of barajar(elegidos.map((_, k) => k))) if (sustituir(elegidos, i, grupos[i], cumple)) return;
}

export function asegurarEstilos() {
  if (document.querySelector("link[data-m1]")) return;
  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = new URL("mundo1.css", BASE).href;
  link.dataset.m1 = "";
  document.head.append(link);
}

// Iconos en línea (mismo trazo que los del juego original).
const ICONOS = {
  mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>',
  enlace: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
  usuario: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  escudo: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/>',
  alerta: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
  lupa: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  flecha: '<path d="m9 18 6-6-6-6"/>',
  clip: '<path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48"/>',
};
export const icono = (n, clase = "") => `<svg class="m1-icono ${clase}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONOS[n]}</svg>`;

// Mascota del juego original (robot con estados de ánimo).
const ANIMO = { pensando: ["#fbbf24", "El robot investiga"], feliz: ["#34d399", "El robot está contento"], triste: ["#f87171", "El robot está preocupado"] };
export function robotSVG(animo) {
  const [c, etiqueta] = ANIMO[animo];
  const ojos = animo === "feliz"
    ? `<path d="M37 36 Q42 30 47 36" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round"/><path d="M53 36 Q58 30 63 36" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round"/>`
    : animo === "triste"
      ? `<path d="M37 34 Q42 40 47 34" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round"/><path d="M53 34 Q58 40 63 34" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round"/>`
      : `<circle cx="42" cy="36" r="3" fill="${c}"/><circle cx="58" cy="36" r="3" fill="${c}"/><line x1="38" y1="44" x2="62" y2="44" stroke="${c}" stroke-width="2" stroke-linecap="round" opacity=".5"/>`;
  return `<svg class="m1-robot" viewBox="0 0 100 100" role="img" aria-label="${etiqueta}">
    <line x1="50" y1="8" x2="50" y2="18" stroke="${c}" stroke-width="3" stroke-linecap="round"/><circle cx="50" cy="6" r="4" fill="${c}"/>
    <rect x="22" y="18" width="56" height="42" rx="14" fill="#1e293b" stroke="${c}" stroke-width="2.5"/><rect x="28" y="24" width="44" height="30" rx="8" fill="#0f172a"/>${ojos}
    <rect x="30" y="62" width="40" height="24" rx="8" fill="#1e293b" stroke="${c}" stroke-width="2"/><circle cx="50" cy="74" r="5" fill="${c}" opacity=".8"/>
    <line x1="30" y1="68" x2="18" y2="72" stroke="${c}" stroke-width="3" stroke-linecap="round"/><line x1="70" y1="68" x2="82" y2="72" stroke="${c}" stroke-width="3" stroke-linecap="round"/>
    <circle cx="17" cy="73" r="3" fill="${c}"/><circle cx="83" cy="73" r="3" fill="${c}"/></svg>`;
}
