// Almacenamiento de participantes y resultados (en el navegador: localStorage).
// IMPORTANTE: los datos viven en ESTE navegador de ESTA computadora. Para que todos los
// participantes aparezcan en la misma tabla, deben jugar en el mismo equipo y navegador.
import { CLAVE_ALMACEN, CLAVE_ACTUAL } from "./config.js";

let memoria = { participantes: [] };   // respaldo si el navegador bloquea localStorage
export let almacenamientoOk = true;

function leer() {
  try {
    const bruto = localStorage.getItem(CLAVE_ALMACEN);
    const db = bruto ? JSON.parse(bruto) : { participantes: [] };
    return Array.isArray(db.participantes) ? db : { participantes: [] };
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
  escribir(db);
  fijarActual(p.id);
  return p;
}

export const obtener = (id) => leer().participantes.find((p) => p.id === id) || null;

export function guardarMundo(id, numero, resultado) {
  const db = leer();
  const p = db.participantes.find((x) => x.id === id);
  if (!p) return null;
  p.mundos[numero] = resultado;
  escribir(db);
  return p;
}

export function terminar(id) {
  const db = leer();
  const p = db.participantes.find((x) => x.id === id);
  if (!p) return null;
  p.terminado = true;
  p.fin = Date.now();
  escribir(db);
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

export function borrarTodo() {
  escribir({ participantes: [] });
  try { sessionStorage.removeItem(CLAVE_ACTUAL); } catch (e) { /* nada */ }
}

export function fijarActual(id) { try { sessionStorage.setItem(CLAVE_ACTUAL, id); } catch (e) { /* nada */ } }
export function limpiarActual() { try { sessionStorage.removeItem(CLAVE_ACTUAL); } catch (e) { /* nada */ } }
export function actual() {
  try { const id = sessionStorage.getItem(CLAVE_ACTUAL); return id ? obtener(id) : null; } catch (e) { return null; }
}
