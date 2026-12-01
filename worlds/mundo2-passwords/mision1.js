// Mision 1 - Rompe la debil
// Hay que marcar las debiles y decir por que. Solo vale si marcan justo las debiles
// y el motivo esta en motivosValidos.
import { elegir, barajar, crearEl } from "../../core/utils.js";
import { PFX, crearTarjeta, crearBotonPista, cerrarReto } from "./ui.js";

const RETOS_POR_PARTIDA = 3;

export async function jugarMision1(ctx, banco, motivos) {
  const retos = elegir(banco, RETOS_POR_PARTIDA);
  let errores = 0;
  let pistas = 0;
  for (let i = 0; i < retos.length; i++) {
    const r = await jugarReto(ctx, retos[i], motivos, i + 1, retos.length);
    if (ctx.detenido) return { errores, pistas, detenido: true };
    if (!r.acierto) errores++;
    pistas += r.pistas;
  }
  return { errores, pistas };
}

function jugarReto(ctx, reto, motivos, numero, total) {
  return new Promise((resolve) => {
    const { caja, mensaje } = crearTarjeta(
      "Misión 1 · Rompe la débil · Reto " + numero + " de " + total,
      reto.enunciado,
    );
    const { boton: botonPista, estado: pista } = crearBotonPista(ctx, reto, mensaje);
    const debiles = new Set(reto.respuestaCorrecta);
    const lista = crearEl("ul", { class: PFX + "-claves" });
    const filas = [];
    const aviso = crearEl("p", { class: "gd-aviso " + PFX + "-aviso", role: "alert" });

    barajar(reto.opciones).forEach((clave, i) => {
      const idCasilla = PFX + "-casilla-" + reto.id + "-" + i;
      const casilla = crearEl("input", { type: "checkbox", id: idCasilla, class: PFX + "-casilla", "aria-label": "Débil: " + clave });
      const resultado = crearEl("p", { class: PFX + "-resultado" });
      const f = { clave, casilla, motivo: "", resultado, fila: null, botones: [] };

      // antes era un <select> pero en Chrome de Windows salia en blanco
      const grupo = crearEl("div", { class: PFX + "-motivos", role: "group", "aria-label": "Motivo para " + clave, hidden: "" },
        [crearEl("span", { class: PFX + "-motivos__titulo", texto: "¿Por qué?" })]);
      for (const [valor, texto] of Object.entries(motivos)) {
        const b = crearEl("button", { class: PFX + "-chip", type: "button", "aria-pressed": "false", "data-motivo": valor, texto });
        b.addEventListener("click", () => {
          if (ctx.detenido || casilla.disabled) return;
          f.motivo = valor;
          f.botones.forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
          aviso.textContent = "";
        });
        f.botones.push(b);
        grupo.append(b);
      }

      casilla.addEventListener("change", () => {
        grupo.hidden = !casilla.checked;
        if (!casilla.checked) {
          f.motivo = "";
          f.botones.forEach((x) => x.setAttribute("aria-pressed", "false"));
        }
        fila.classList.toggle(PFX + "-fila--marcada", casilla.checked);
      });

      const fila = crearEl("li", { class: PFX + "-fila" }, [
        crearEl("label", { class: PFX + "-marca", for: idCasilla }, [casilla, crearEl("span", { texto: "Débil" })]),
        crearEl("code", { class: PFX + "-clave", texto: clave }),
        grupo,
        resultado,
      ]);
      f.fila = fila;
      filas.push(f);
      lista.append(fila);
    });

    const comprobar = crearEl("button", { class: "gd-btn gd-btn--sec " + PFX + "-comprobar", type: "button", texto: "Comprobar" });

    comprobar.addEventListener("click", () => {
      if (ctx.detenido) return;
      const sinMotivo = filas.filter((f) => f.casilla.checked && !f.motivo);
      if (sinMotivo.length) {
        aviso.textContent = "Elige el motivo de cada contraseña que marcaste como débil.";
        sinMotivo[0].botones[0].focus();
        return;
      }
      aviso.textContent = "";

      let acierto = true;
      for (const f of filas) {
        const esDebil = debiles.has(f.clave);
        const validos = reto.motivosValidos[f.clave] || [];
        const nombres = validos.map((m) => motivos[m].toLowerCase()).join(" o ");
        let ok;
        let texto;
        if (esDebil && f.casilla.checked) {
          ok = validos.includes(f.motivo);
          texto = ok ? "✔ Débil: " + motivos[f.motivo].toLowerCase() : "✖ Era débil, pero el motivo era: " + nombres;
        } else if (esDebil) {
          ok = false;
          texto = "✖ Era débil: " + nombres;
        } else if (f.casilla.checked) {
          ok = false;
          texto = "✖ Esta era fuerte";
        } else {
          ok = true;
          texto = "✔ Fuerte";
        }
        if (!ok) acierto = false;
        f.resultado.textContent = texto;
        f.fila.classList.add(ok ? PFX + "-fila--ok" : PFX + "-fila--error");
        f.casilla.disabled = true;
        f.botones.forEach((b) => { b.disabled = true; });
      }

      if (acierto) ctx.api.registrarAcierto(reto.id);
      else ctx.api.registrarError(reto.id);
      comprobar.disabled = true;
      botonPista.disabled = true;
      cerrarReto(ctx, caja, mensaje, acierto, reto.explicacion,
        () => resolve({ acierto, pistas: pista.usadas }));
    });

    caja.append(
      crearEl("p", { class: PFX + "-instruccion", texto: "Marca «Débil» en las que lo sean y pulsa el motivo. Las que dejes sin marcar cuentan como fuertes." }),
      lista,
      aviso,
      crearEl("div", { class: PFX + "-acciones" }, [comprobar, botonPista]),
      mensaje,
    );
    ctx.raiz.replaceChildren(caja);
  });
}
