// Mision 2 - Forja y protege
// sale 1 reto de crear y 2 de doble factor
// la pantalla de crear es la que hizo Sebastian, pasada al evaluador nuevo
import { elegir, barajar, crearEl } from "../../core/utils.js";
import { PFX, crearTarjeta, crearBotonPista, cerrarReto } from "./ui.js";
import { evaluar, cumpleNivel, NIVELES } from "./evaluador.js";

export async function jugarMision2(ctx, banco) {
  const retos = [
    ...elegir(banco.filter((r) => r.tipo === "crear"), 1),
    ...elegir(banco.filter((r) => r.tipo === "doblefactor"), 2),
  ];
  let errores = 0;
  let pistas = 0;
  for (let i = 0; i < retos.length; i++) {
    const reto = retos[i];
    const etiqueta = "Misión 2 · Forja y protege · Reto " + (i + 1) + " de " + retos.length;
    const jugar = reto.tipo === "crear" ? retoCrear : retoOpcion;
    const r = await jugar(ctx, reto, etiqueta);
    if (ctx.detenido) return { errores, pistas, detenido: true };
    if (!r.acierto) errores++;
    pistas += r.pistas;
  }
  return { errores, pistas };
}

// doble factor (3 opciones)
function retoOpcion(ctx, reto, etiqueta) {
  return new Promise((resolve) => {
    const { caja, mensaje } = crearTarjeta(etiqueta, reto.enunciado);
    const { boton: botonPista, estado: pista } = crearBotonPista(ctx, reto, mensaje);
    const lista = crearEl("div", { class: PFX + "-opciones" });
    let respondido = false;

    for (const opcion of barajar(reto.opciones)) {
      const boton = crearEl("button", { class: "gd-btn", type: "button", texto: opcion });
      boton.addEventListener("click", () => {
        if (respondido || ctx.detenido) return;
        respondido = true;
        const acierto = opcion === reto.respuestaCorrecta;
        if (acierto) ctx.api.registrarAcierto(reto.id);
        else ctx.api.registrarError(reto.id);
        lista.querySelectorAll("button").forEach((b) => {
          b.disabled = true;
          if (b.textContent === reto.respuestaCorrecta) b.classList.add("gd-ok");
        });
        if (!acierto) boton.classList.add("gd-error");
        botonPista.disabled = true;
        cerrarReto(ctx, caja, mensaje, acierto, reto.explicacion,
          () => resolve({ acierto, pistas: pista.usadas }));
      });
      lista.append(boton);
    }
    caja.append(lista, crearEl("div", { class: PFX + "-acciones" }, [botonPista]), mensaje);
    ctx.raiz.replaceChildren(caja);
  });
}

// crear: una contraseña por cuenta, la barra se actualiza mientras escribe
function retoCrear(ctx, reto, etiqueta) {
  return new Promise((resolve) => {
    const { caja, mensaje } = crearTarjeta(etiqueta, reto.enunciado);
    const { boton: botonPista, estado: pista } = crearBotonPista(ctx, reto, mensaje);
    const aviso = crearEl("p", { class: "gd-aviso " + PFX + "-aviso", role: "alert" });
    const campos = reto.cuentas.map((cuenta) => crearCampo(reto, cuenta));

    // se pasan las otras para saber si repite contraseña
    const evaluarTodas = () => campos.map((c) => {
      const otras = campos.filter((x) => x !== c).map((x) => x.input.value);
      return evaluar(c.input.value, { perfil: reto.perfil, otras });
    });

    const pintar = () => {
      evaluarTodas().forEach((r, i) => campos[i].pintar(r));
      aviso.textContent = "";
    };
    campos.forEach((c) => c.input.addEventListener("input", pintar));

    const comprobar = crearEl("button", { class: "gd-btn gd-btn--sec " + PFX + "-comprobar", type: "button", texto: "Comprobar" });
    comprobar.addEventListener("click", () => {
      if (ctx.detenido) return;
      const vacio = campos.find((c) => !c.input.value);
      if (vacio) {
        aviso.textContent = "Escribe una contraseña en cada cuenta.";
        vacio.input.focus();
        return;
      }
      const resultados = evaluarTodas();
      const acierto = resultados.every((r, i) => cumpleNivel(r, campos[i].cuenta.nivelMinimo));
      if (acierto) ctx.api.registrarAcierto(reto.id);
      else ctx.api.registrarError(reto.id);

      resultados.forEach((r, i) => campos[i].cerrar(r));
      comprobar.disabled = true;
      botonPista.disabled = true;
      cerrarReto(ctx, caja, mensaje, acierto, reto.explicacion,
        () => resolve({ acierto, pistas: pista.usadas }));
    });

    caja.append(
      crearEl("p", { class: PFX + "-instruccion", texto: "Son contraseñas inventadas para el juego: nunca escribas una real." }),
      ...campos.map((c) => c.el),
      aviso,
      crearEl("div", { class: PFX + "-acciones" }, [comprobar, botonPista]),
      mensaje,
    );
    ctx.raiz.replaceChildren(caja);
    campos[0].input.focus();
  });
}

// campo de una cuenta (la barra lleva texto tambien, no solo color)
function crearCampo(reto, cuenta) {
  const idInput = PFX + "-campo-" + reto.id + "-" + cuenta.id;
  const input = crearEl("input", {
    type: "text", id: idInput, class: PFX + "-input",
    autocomplete: "off", spellcheck: "false", maxlength: "64",
  });
  const relleno = crearEl("div", { class: PFX + "-barra__relleno" });
  const barra = crearEl("div", { class: PFX + "-barra", role: "meter", "aria-valuemin": "0", "aria-valuemax": "4", "aria-valuenow": "0", "aria-label": "Fortaleza" }, [relleno]);
  const estado = crearEl("p", { class: PFX + "-estado", texto: "Fortaleza: —" });
  const motivos = crearEl("ul", { class: PFX + "-rechazos" });
  const el = crearEl("div", { class: PFX + "-cuenta" }, [
    crearEl("label", { for: idInput, class: PFX + "-cuenta__nombre" }, [
      crearEl("strong", { texto: cuenta.nombre }),
      crearEl("span", { texto: " · necesita «" + NIVELES[cuenta.nivelMinimo] + "»" }),
    ]),
    input, barra, estado, motivos,
  ]);

  function pintar(r) {
    const vacia = !input.value;
    const cumple = !vacia && cumpleNivel(r, cuenta.nivelMinimo);
    relleno.style.width = vacia ? "0" : ((r.nivel + 1) * 20) + "%";
    relleno.dataset.nivel = vacia ? "" : String(r.nivel);
    barra.setAttribute("aria-valuenow", String(vacia ? 0 : r.nivel));
    estado.textContent = vacia ? "Fortaleza: —"
      : "Fortaleza: " + r.etiqueta + (cumple ? " ✔ Cumple" : " ✖ Aún no llega");
    estado.classList.toggle(PFX + "-estado--ok", cumple);
    motivos.replaceChildren(...(vacia ? [] : r.motivos.map((m) => crearEl("li", { texto: m.texto }))));
    if (!vacia && !cumple && r.motivos.length === 0) {
      // pasa cuando el correo queda en Fuerte, no tiene fallas pero le falta
      motivos.append(crearEl("li", { texto: "Hazla más larga: el correo es la cuenta maestra." }));
    }
  }

  function cerrar(r) {
    pintar(r);
    input.disabled = true;
    el.classList.add(cumpleNivel(r, cuenta.nivelMinimo) ? PFX + "-cuenta--ok" : PFX + "-cuenta--error");
  }

  return { cuenta, input, el, pintar, cerrar };
}
