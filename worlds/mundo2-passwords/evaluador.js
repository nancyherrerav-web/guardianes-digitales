// Evaluador de contraseñas (las reglas estan en REGLAS-EVALUADOR.md)
// ej: evaluar("nube-taladro-limon-faro", { perfil: ["nadia", "2011"] }) -> nivel 4, sin motivos

import { CONTRASENAS_COMUNES } from "./comunes.js";

export const NIVELES = ["Muy débil", "Débil", "Media", "Fuerte", "Muy fuerte"];
export const LARGO_MINIMO = 14;
export const PALABRAS_MINIMAS = 4;

const COMUNES = new Set(CONTRASENAS_COMUNES);

// p4ssw0rd y cosas asi
const DISFRAZ = { "4": "a", "@": "a", "3": "e", "1": "i", "0": "o", "$": "s", "5": "s", "7": "t", "+": "t" };

const SECUENCIAS = [
  "abcdefghijklmnopqrstuvwxyz", "0123456789",
  "qwertyuiop", "asdfghjkln", "zxcvbnm",
  "1q2w3e4r5t6y", "1qaz2wsx3edc",
];
const TRAMO = 4;

const TEXTOS = {
  vacia: "Escribe una contraseña.",
  comun: "Está en la lista de contraseñas más usadas: es lo primero que prueba un atacante.",
  datos: (dato) => "Usa un dato personal («" + dato + "»): quien te conoce puede adivinarla.",
  anio: "Incluye un año: los atacantes prueban años antes que nada.",
  patron: "Sigue un patrón (teclado, abecedario o repeticiones).",
  corta: "Es corta: usa " + LARGO_MINIMO + " caracteres o más, o una frase de " + PALABRAS_MINIMAS + " palabras.",
  variedad: "Le falta variedad: mezcla mayúsculas, minúsculas, números y símbolos (o usa una frase de " + PALABRAS_MINIMAS + " palabras).",
  repetida: "Es igual o casi igual a la de otra cuenta: si cae una, caen las dos.",
};

// minusculas y sin tildes
function normalizar(texto) {
  return texto.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
}

// p4$$w0rd -> password
function sinDisfraz(texto) {
  return [...texto].map((c) => DISFRAZ[c] || c).join("");
}

// se queda solo con las letras
function soloLetras(texto) {
  return normalizar(texto).replace(/[^a-z]/g, "");
}

// cuenta palabras de 3+ letras (tambien separa CamelCase)
export function contarPalabras(contrasena) {
  const separada = contrasena.replace(/(\p{Ll})(\p{Lu})/gu, "$1 $2");
  const palabras = separada.split(/[^\p{L}]+/u).filter((p) => p.length >= 3).map(normalizar);
  return { total: palabras.length, distintas: new Set(palabras).size };
}

function esComun(contrasena) {
  const base = normalizar(contrasena);
  const candidatas = new Set([base, sinDisfraz(base)]);
  // contrasena123 -> contrasena
  const recortada = sinDisfraz(base.replace(/^[^a-z]+|[^a-z]+$/g, ""));
  candidatas.add(recortada);
  candidatas.add(recortada.replace(/[\s\-_.]/g, "")); // i-love-you
  return [...candidatas].some((c) => c && COMUNES.has(c));
}

// los nombres cortos (Leo, Toby) solo cuentan si estan sueltos,
// si no "camaleon" salia como dato personal por el leo
const CORTO = 4;

function datoPersonal(contrasena, perfil) {
  const base = normalizar(contrasena.replace(/(\p{Ll})(\p{Lu})/gu, "$1 $2"));
  const formas = [base, sinDisfraz(base)];
  const pegada = base.replace(/[^a-z0-9]/g, "");
  for (const dato of perfil) {
    const d = normalizar(String(dato));
    if (d.length < 3) continue;
    if (/^\d+$/.test(d) || d.length > CORTO) {
      if ([...formas, pegada].some((f) => f.includes(d))) return dato;
    } else {
      const suelta = new RegExp("(^|[^a-z])" + d + "([^a-z]|$)");
      if (formas.some((f) => suelta.test(f))) return dato;
    }
  }
  return null;
}

function tienePatron(contrasena) {
  const base = normalizar(contrasena);
  if (/(.)\1\1/.test(base)) return true; // aaa, 111
  const palabras = base.split(/[^a-z0-9]+/).filter((p) => p.length >= 3);
  if (palabras.length !== new Set(palabras).size) return true; // rocky-rocky
  for (const sec of SECUENCIAS) {
    const reves = [...sec].reverse().join("");
    for (let i = 0; i + TRAMO <= base.length; i++) {
      const tramo = base.slice(i, i + TRAMO);
      if (sec.includes(tramo) || reves.includes(tramo)) return true;
    }
  }
  return false;
}

function esRepetida(contrasena, otras) {
  const letras = soloLetras(contrasena);
  return otras.some((otra) => {
    if (!otra) return false;
    if (otra === contrasena) return true;
    // frase1 y frase2 tambien cuentan como la misma
    const l2 = soloLetras(otra);
    return letras.length >= 4 && letras === l2;
  });
}

function contarClases(contrasena) {
  return [/\p{Ll}/u, /\p{Lu}/u, /\d/, /[^\p{L}\d]/u].filter((re) => re.test(contrasena)).length;
}

// perfil = datos del personaje, otras = contraseñas de las otras cuentas
export function evaluar(contrasena, { perfil = [], otras = [] } = {}) {
  const texto = String(contrasena || "");
  const largo = [...texto].length;
  const palabras = contarPalabras(texto);
  const esFrase = palabras.distintas >= PALABRAS_MINIMAS;
  const clases = contarClases(texto);
  const motivos = [];
  const agregar = (codigo, extra) => motivos.push({ codigo, texto: extra || TEXTOS[codigo] });

  if (largo === 0) {
    agregar("vacia");
    return resultado(0, motivos, { largo, palabras: 0, esFrase, clases });
  }

  const comun = esComun(texto);
  const dato = datoPersonal(texto, perfil);
  const anio = /(19|20)\d\d/.test(texto);
  const patron = tienePatron(texto);
  const repetida = esRepetida(texto, otras);
  const corta = !esFrase && largo < LARGO_MINIMO;
  const pocaVariedad = !esFrase && clases < 3;

  if (comun) agregar("comun");
  if (dato) agregar("datos", TEXTOS.datos(dato));
  else if (anio) agregar("anio");
  if (patron) agregar("patron");
  if (corta) agregar("corta");
  if (pocaVariedad) agregar("variedad");
  if (repetida) agregar("repetida");

  let nivel;
  if (comun || largo < 8) nivel = 0;
  else if (dato || anio || patron || repetida || corta) nivel = 1;
  else if (pocaVariedad) nivel = 2;
  else {
    const muyFuerte = esFrase
      ? palabras.distintas >= 5 || largo >= 20
      : largo >= 18;
    nivel = muyFuerte ? 4 : 3;
  }
  return resultado(nivel, motivos, { largo, palabras: palabras.distintas, esFrase, clases });
}

function resultado(nivel, motivos, datos) {
  return { nivel, etiqueta: NIVELES[nivel], motivos, ...datos };
}

export function cumpleNivel(resultado, minimo) {
  return resultado.nivel >= minimo;
}
