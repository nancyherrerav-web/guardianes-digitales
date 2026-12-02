// Mundo 2 - Fortaleza de las Contraseñas
// Aqui solo se arma el orden del mundo, cada mision esta en su archivo:
// mision1.js (Luis), mision2.js (Sebastian y Luis), asedio.js (Luis)
// Ojo: los puntos van solo por la api y el reloj lo pone el nucleo.

import { cargarRetos, cargarEstilo } from "../../core/utils.js";
import { crearContexto } from "./ui.js";
import { montarEscena } from "./decoracion.js"; // solo decoración visual
import { jugarMision1 } from "./mision1.js";
import { jugarMision2 } from "./mision2.js";
import { jugarAsedio } from "./asedio.js";

let ctx = null;

export default {
  id: "passwords",
  numero: 2,
  nombre: "Fortaleza de las Contraseñas",
  tiempoLimite: 300, // 5 min, no cambiar sin avisar a Alexandra
  insignia: "Llave Maestra",

  async iniciar(contenedor, api) {
    const { escenario, parar } = montarEscena(contenedor); // fondo y cabecera (decoración)
    ctx = crearContexto(escenario, api);
    ctx.limpiezas.push(parar);
    const mio = ctx; // por si reinician el mundo a mitad de partida
    cargarEstilo(new URL("./estilo.css", import.meta.url));
    const datos = await cargarRetos(new URL("./retos.json", import.meta.url));
    if (mio.detenido) return;
    const banco = (n) => datos.retos.filter((r) => r.mision === n);

    // mision 1
    const m1 = await jugarMision1(mio, banco(1), datos.motivos);
    if (mio.detenido) return;
    api.completarMision(1, m1.errores === 0 && m1.pistas === 0); // con pista ya no cuenta como perfecta

    // mision 2
    const m2 = await jugarMision2(mio, banco(2));
    if (mio.detenido) return;
    api.completarMision(2, m2.errores === 0 && m2.pistas === 0);

    // desafio final
    const superado = await jugarAsedio(mio);
    if (mio.detenido) return;
    api.completarDesafioFinal(superado);

    mio.terminado = true;
    api.terminarMundo();
  },

  // lo llama el nucleo cuando se acaba el tiempo
  detener() {
    // si ya terminamos no tocamos nada, la pantalla ya es del nucleo
    if (!ctx || ctx.detenido || ctx.terminado) return;
    ctx.detenido = true;
    ctx.limpiezas.forEach((frenar) => frenar()); // para el reloj del asedio
    ctx.limpiezas = [];
    ctx.raiz.querySelectorAll("button, input, select").forEach((el) => { el.disabled = true; });
  },
};
