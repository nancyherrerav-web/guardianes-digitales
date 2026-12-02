// Contrato del mundo 1 · Phishing City.
import { iniciarMision1 } from "./mision1.js";
import { iniciarMision2 } from "./mision2.js";
import { iniciarDesafioFinal } from "./desafio-final.js";

// Orden del mundo: misión 1 (bandeja) -> misión 2 (enlaces y perfiles) -> desafío final.
const PASOS = [iniciarMision1, iniciarMision2, iniciarDesafioFinal];

let activa = null;

export default {
  id: "phishing", numero: 1, nombre: "Phishing City",
  tiempoLimite: 300, // segundos
  async iniciar(contenedor, api) {
    for (const paso of PASOS) {
      activa = await paso(contenedor, api);
      const resultado = await activa.terminada;
      if (resultado === null) return; // se acabó el tiempo: el núcleo ya cerró el mundo
    }
    api.terminarMundo();
  },
  detener() {
    if (activa) activa.detener();
  },
};
