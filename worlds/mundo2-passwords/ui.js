// cosas que se repiten en todas las misiones
import { crearEl } from "../../core/utils.js";

export const PFX = "m2";

// en limpiezas van los clearInterval que tiene que llamar detener()
export function crearContexto(raiz, api) {
  return { raiz, api, detenido: false, limpiezas: [] };
}

export function crearTarjeta(etiqueta, enunciado) {
  const caja = crearEl("section", { class: "gd-card " + PFX + "-reto" });
  const mensaje = crearEl("div", { class: "gd-explicacion " + PFX + "-mensaje", "aria-live": "polite" });
  caja.append(
    crearEl("p", { class: "gd-etiqueta", texto: etiqueta }),
    crearEl("h2", { texto: enunciado }),
  );
  return { caja, mensaje };
}

// la pista solo se puede pedir una vez
export function crearBotonPista(ctx, reto, mensaje) {
  const estado = { usadas: 0 };
  const boton = crearEl("button", { class: "gd-btn gd-btn--sec", type: "button", texto: "Pedir pista (−25)" });
  boton.addEventListener("click", () => {
    if (ctx.detenido || estado.usadas > 0) return;
    estado.usadas = 1;
    ctx.api.usarPista(reto.id);
    mensaje.classList.add(PFX + "-mensaje--pista");
    mensaje.replaceChildren(crearEl("strong", { texto: "💡 Pista: " }), reto.pista);
    boton.disabled = true;
  });
  return { boton, estado };
}

// explicacion + boton continuar
export function cerrarReto(ctx, caja, mensaje, acierto, explicacion, alContinuar) {
  mensaje.classList.remove(PFX + "-mensaje--pista");
  mensaje.classList.add(acierto ? PFX + "-mensaje--ok" : PFX + "-mensaje--error");
  mensaje.replaceChildren(
    crearEl("strong", { texto: acierto ? "✔ Correcto. " : "✖ Incorrecto. " }),
    explicacion,
  );
  const continuar = crearEl("button", {
    class: "gd-btn gd-btn--sec " + PFX + "-continuar", type: "button", texto: "Continuar →",
    onclick: () => { if (!ctx.detenido) alContinuar(); },
  });
  caja.append(continuar);
  continuar.focus();
}
