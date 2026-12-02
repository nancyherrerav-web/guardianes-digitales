// Almacenamiento de participantes y resultados (en el navegador: localStorage).
// IMPORTANTE: los datos viven en ESTE navegador de ESTA computadora. Para que todos los
// participantes aparezcan en la misma tabla, deben jugar en el mismo equipo y navegador.
import { CLAVE_ALMACEN, CLAVE_ACTUAL, URL_FIREBASE } from "./config.js";

const NUBE = String(URL_FIREBASE || "").trim().replace(/\/+$/, "");
export const enLinea = NUBE.length > 0;          // ¿hay tabla compartida por internet?
export let ultimaSincOk = null;                    // null = aún no probada, true/false = resultado de la última
const vacio = () => ({ participantes: [], epoca: null, sucios: [] });
let memoria = vacio();   // respaldo si el navegador bloquea localStorage
export let almacenamientoOk = true;

function leer() {
  try {
    const bruto = localStorage.getItem(CLAVE_ALMACEN);
    const db = bruto ? JSON.parse(bruto) : vacio();
    if (!Array.isArray(db.participantes)) return vacio();
    if (!Array.isArray(db.sucios)) db.sucios = [];
    if (db.epoca === undefined) db.epoca = null;
    return db;
  } catch (e) {
    almacenamientoOk = false;
    return memoria;
  }
}
function escribir(db) {
  memoria = db;
  try { localStorage.setItem(CLAVE_ALMACEN, JSON.stringify(db)); }
  catch (e) { almacenamientoOk = false; }
}

const limpiar = (t, max) => String(t || "").replace(/[\u0000-\u001f<>]/g, "").replace(/\s+/g, " ").trim().slice(0, max);

export function registrar(nombre, salon = "") {
  const db = leer();
  const p = {
    id: "P" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    nombre: limpiar(nombre, 30),
    salon: limpiar(salon, 20),
    creado: Date.now(),
    mundos: {},          // { 1: {puntos, ...}, 2: {...} }
    terminado: false,
  };
  db.participantes.push(p);
  marcar(db, p.id);
  escribir(db);
  fijarActual(p.id);
  empujar();
  return p;
}

export const obtener = (id) => leer().participantes.find((p) => p.id === id) || null;

export function guardarMundo(id, numero, resultado) {
  const db = leer();
  const p = db.participantes.find((x) => x.id === id);
  if (!p) return null;
  p.mundos[numero] = resultado;
  marcar(db, id);
  escribir(db);
  empujar();
  return p;
}

export function terminar(id) {
  const db = leer();
  const p = db.participantes.find((x) => x.id === id);
  if (!p) return null;
  p.terminado = true;
  p.fin = Date.now();
  marcar(db, id);
  escribir(db);
  empujar();
  return p;
}

export const puntajeTotal = (p) => Object.values(p.mundos || {}).reduce((s, m) => s + (m.puntos || 0), 0);
export const segundosTotal = (p) => Object.values(p.mundos || {}).reduce((s, m) => s + (m.segundos || 0), 0);

/** Participantes que terminaron los 4 mundos, del mejor al peor (empate: gana quien usó menos tiempo). */
export function ranking() {
  return leer().participantes.filter((p) => p.terminado)
    .sort((a, b) => puntajeTotal(b) - puntajeTotal(a) || segundosTotal(a) - segundosTotal(b) || a.fin - b.fin);
}
export const enCurso = () => leer().participantes.filter((p) => !p.terminado);
export const totalRegistrados = () => leer().participantes.length;

/** Borra todos los registros (también en la nube). Si no hay conexión, lanza un error y NO borra nada. */
export async function borrarTodo() {
  let epoca = null;
  if (enLinea) {
    epoca = Date.now();
    await pedir("/participantes", "DELETE");
    await pedir("/epoca", "PUT", epoca);
  }
  escribir({ participantes: [], epoca, sucios: [] });
  try { sessionStorage.removeItem(CLAVE_ACTUAL); } catch (e) { /* nada */ }
}

export function fijarActual(id) { try { sessionStorage.setItem(CLAVE_ACTUAL, id); } catch (e) { /* nada */ } }
export function limpiarActual() { try { sessionStorage.removeItem(CLAVE_ACTUAL); } catch (e) { /* nada */ } }
export function actual() {
  try { const id = sessionStorage.getItem(CLAVE_ACTUAL); return id ? obtener(id) : null; } catch (e) { return null; }
}


/* ---------------- sincronización con la nube (Firebase Realtime Database, vía REST) ---------------- */
function marcar(db, id) { if (!db.sucios.includes(id)) db.sucios.push(id); }

async function pedir(ruta, metodo = "GET", cuerpo) {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), 7000);
  try {
    const r = await fetch(NUBE + (ruta || "/") + ".json", {
      method: metodo, signal: ctl.signal, keepalive: metodo !== "GET",
      body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo),
    });
    if (!r.ok) throw new Error("HTTP " + r.status);
    return await r.json();
  } finally { clearTimeout(t); }
}

// Firebase convierte {1:..,2:..} en lista y quita los vacíos: lo dejamos como objeto normal.
function normalizar(p) {
  let m = p.mundos || {};
  if (Array.isArray(m)) { const o = {}; m.forEach((v, i) => { if (v) o[i] = v; }); m = o; }
  return { ...p, mundos: m, terminado: !!p.terminado, salon: p.salon || "" };
}

let enVuelo = null;
const empujar = () => { if (enLinea) sincronizar().catch(() => {}); };

/** Sube lo pendiente y baja la tabla de todos. Devuelve true si hubo conexión. Nunca lanza error. */
export function sincronizar() {
  if (!enLinea) return Promise.resolve(false);
  if (!enVuelo) enVuelo = sincronizarTodo().finally(() => { enVuelo = null; });
  return enVuelo;
}

// Repite si mientras tanto hubo cambios nuevos (p. ej. al terminar un mundo durante una sincronización).
async function sincronizarTodo() {
  let ok = false;
  for (let i = 0; i < 3; i++) {
    ok = await sincronizarYa();
    if (!ok || !leer().sucios.length) break;
  }
  return ok;
}

async function sincronizarYa() {
  try {
    // 1) subir lo que cambió en este equipo
    for (const id of [...leer().sucios]) {
      let db = leer();
      db.sucios = db.sucios.filter((x) => x !== id);
      escribir(db);
      const p = db.participantes.find((x) => x.id === id);
      if (!p) continue;
      try { await pedir("/participantes/" + id, "PUT", p); }
      catch (e) { db = leer(); marcar(db, id); escribir(db); throw e; }
    }
    // 2) bajar la tabla completa
    const remoto = (await pedir("")) || {};
    const epoca = remoto.epoca || 0;
    const lista = Object.values(remoto.participantes || {}).filter(Boolean).map(normalizar);
    const db = leer();
    if (db.epoca !== null && db.epoca !== epoca) {
      // El organizador borró los registros: se limpia este equipo (salvo quien está jugando en este momento)
      let id = null; try { id = sessionStorage.getItem(CLAVE_ACTUAL); } catch (e) { /* nada */ }
      const sigue = db.participantes.find((p) => p.id === id && !p.terminado);
      db.participantes = lista; db.sucios = [];
      if (sigue && !lista.some((p) => p.id === sigue.id)) { db.participantes.push(sigue); db.sucios.push(sigue.id); }
    } else {
      const locales = new Map(db.participantes.map((p) => [p.id, p]));
      const sucios = new Set(db.sucios);
      db.participantes = lista.map((p) => (sucios.has(p.id) && locales.has(p.id) ? locales.get(p.id) : p));
      sucios.forEach((id) => { if (locales.has(id) && !lista.some((p) => p.id === id)) db.participantes.push(locales.get(id)); });
    }
    db.epoca = epoca;
    escribir(db);
    ultimaSincOk = true;
    return true;
  } catch (e) {
    ultimaSincOk = false;
    console.warn("Sincronización con la nube falló:", e && e.message);
    return false;
  }
}
