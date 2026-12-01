// Mundo 3: Network Defense. Por ahora solo la Misión 1 (Mapa de la red: Pizzería Nexo).

// Defensas disponibles: icono, nombre completo y nombre corto (para el mapa)
const DEFENSAS = {
  "firewall":       { icono: "brick-wall", nombre: "Firewall",                 corto: "Firewall" },
  "antivirus":      { icono: "shield", nombre: "Antivirus",                corto: "Antivirus" },
  "copia":          { icono: "hard-drive", nombre: "Copia de seguridad",       corto: "Copia" },
  "clave-defecto":  { icono: "key", nombre: "Cambiar clave de fábrica", corto: "Clave nueva" },
  "clave-wifi":     { icono: "lock", nombre: "Clave en la WiFi",         corto: "Clave WiFi" },
  "actualizaciones":{ icono: "refresh-cw", nombre: "Actualizaciones",          corto: "Actualizar" }
};

// Nombre legible de cada zona del mapa
const ZONAS = {
  Z1: "Entrada a Internet",
  Z2: "Entre clientes y empleados",
  Z3: "Servidor de pedidos",
  Z4: "PCs de empleados",
  Z5: "Router",
  Z6: "WiFi de clientes"
};

let detenido = false;
let contenedorActual = null;

// Iconos Lucide (licencia ISC) como SVG en línea: sin librerías ni emojis
const ICONOS = {
  "brick-wall": '<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M12 9v6"/><path d="M16 15v6"/><path d="M16 3v6"/><path d="M3 15h18"/><path d="M3 9h18"/><path d="M8 15v6"/><path d="M8 3v6"/>',
  "shield": '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
  "hard-drive": '<line x1="22" y1="12" x2="2" y2="12"/><path d="M5.45 5.11L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/><line x1="6" y1="16" x2="6.01" y2="16"/><line x1="10" y1="16" x2="10.01" y2="16"/>',
  "key": '<path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"/>',
  "lock": '<rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  "refresh-cw": '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
  "plug": '<path d="M12 22v-5"/><path d="M9 8V2"/><path d="M15 8V2"/><path d="M18 8v5a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V8Z"/>',
  "mail": '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
  "graduation-cap": '<path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z"/><path d="M22 10v6"/><path d="M6 12.5V16a6 3 0 0 0 12 0v-3.5"/>',
  "lightbulb": '<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/>',
  "triangle-alert": '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
  "circle-check": '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
  "circle-x": '<circle cx="12" cy="12" r="10"/><path d="m15 9-6 6"/><path d="m9 9 6 6"/>',
  "check": '<path d="M20 6 9 17l-5-5"/>',
  "x": '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  "award": '<path d="m15.477 12.89 1.515 8.526a.5.5 0 0 1-.81.47l-3.58-2.687a1 1 0 0 0-1.197 0l-3.586 2.686a.5.5 0 0 1-.81-.469l1.514-8.526"/><circle cx="12" cy="8" r="6"/>'
};

function ico(nombre, px = 20, extra = "") {
  return `<svg class="m3-ico" ${extra} width="${px}" height="${px}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${ICONOS[nombre]}</svg>`;
}

// Progreso del mundo: 3 fases (misión 1, misión 2, desafío final) de 3 pasos cada una
const FASES = ["Misión 1", "Misión 2", "Desafío final"];
function progreso(fase, indice) {
  return `<div class="m3-progreso-fases" role="progressbar" aria-label="Progreso del mundo" aria-valuemin="1" aria-valuemax="9" aria-valuenow="${fase * 3 + indice + 1}">
    ${FASES.map((nombre, f) => `
      <div class="m3-fase ${f < fase ? "m3-fase-hecha" : f === fase ? "m3-fase-actual" : ""}">
        <span class="m3-fase-nombre">${nombre}</span>
        <span class="m3-segmentos">${[0, 1, 2].map((i) =>
          `<span class="m3-seg ${f < fase || (f === fase && i < indice) ? "m3-seg-hecho" : f === fase && i === indice ? "m3-seg-actual" : ""}"></span>`).join("")}</span>
      </div>`).join("")}
  </div>`;
}

// Colorea la explicación según el resultado (solo capa visual)
function resaltar(caja) {
  const bien = Boolean(caja.querySelector('[data-res="ok"]'));
  caja.classList.add(bien ? "m3-caja-ok" : "m3-caja-mal");
}

// Mezcla una lista (para sortear 3 de 6 retos)
function barajar(lista) {
  const a = [...lista];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export default {
  id: "network",
  numero: 3,
  nombre: "Network Defense",
  tiempoLimite: 300,

  async iniciar(contenedor, api) {
    detenido = false;
    contenedorActual = contenedor;
    contenedor.innerHTML = `<section class="m3-contenedor"><p>Cargando…</p></section>`;

    let datos, svg, amenazas;
    try {
      const [rRetos, rSvg, rAmenazas] = await Promise.all([
        fetch(new URL("./retos.json", import.meta.url)),
        fetch(new URL("./diagrama.svg", import.meta.url)),
        fetch(new URL("./amenazas.json", import.meta.url))
      ]);
      datos = await rRetos.json();
      svg = await rSvg.text();
      amenazas = await rAmenazas.json();
    } catch (error) {
      contenedor.innerHTML = `<section class="m3-contenedor"><p class="m3-error">No se pudo cargar el mundo. Ábrelo con Live Server.</p></section>`;
      console.error("[Mundo 3]", error);
      return;
    }

    // Sorteamos 3 retos de los 6 de la misión 1
    const retos = barajar(datos.retos.filter((r) => r.mision === 1 && r.tipo === "ubicar")).slice(0, 3);
    // Misión 2: 1 reto de cada grupo (parche, copias, recuperación), sorteado entre 2
    const sorteo = (tipo) => barajar(datos.retos.filter((r) => r.mision === 2 && r.tipo === tipo))[0];
    const retos2 = ["parche", "elegir", "ordenar"].map(sorteo).filter(Boolean);

    jugarMision1(contenedor, api, svg, retos, () =>
      jugarMision2(contenedor, api, retos2, () => jugarFinal(contenedor, api, amenazas))
    );
  },

  detener() {
    detenido = true;
    if (contenedorActual) {
      contenedorActual.classList.add("m3-detenido");
      contenedorActual.querySelectorAll("button").forEach((b) => (b.disabled = true));
    }
  }
};

function jugarMision1(contenedor, api, svg, retos, alTerminar) {
  let indice = 0;
  let huboError = false;
  let huboPista = false;

  function mostrarReto() {
    const reto = retos[indice];
    const esUltimo = indice === retos.length - 1;
    const colocadas = {}; // zona -> defensa
    let seleccion = null;
    let pistaUsada = false;
    let resuelto = false;

    contenedor.innerHTML = `
      <section class="m3-contenedor">
        <header class="m3-cabecera">
          <span class="m3-etiqueta">Misión 1: Mapa de la red</span>
          <span class="m3-progreso">Reto ${indice + 1} de ${retos.length}</span>
        </header>

        ${progreso(0, indice)}
        <p class="m3-enunciado">${reto.enunciado}</p>
        <div class="m3-cuerpo">
          <div class="m3-diagrama">${svg}</div>
          <div class="m3-panel">
        <p class="m3-instruccion">Elige una defensa y toca un lugar resaltado del mapa. Toca un lugar ocupado para quitarla. Coloca solo las que hagan falta.</p>
        <div class="m3-bandeja" role="group" aria-label="Defensas disponibles">
          ${reto.defensas.map((d) => `
            <button type="button" class="m3-chip" data-def="${d}" aria-pressed="false">
              ${ico(DEFENSAS[d].icono, 20)} ${DEFENSAS[d].nombre}
            </button>`).join("")}
        </div>
        <p class="m3-estado" aria-live="polite"></p>

        <div class="m3-zona-pista">
          <button type="button" class="m3-btn-pista">${ico("lightbulb", 18)} Pedir pista (−25 pts)</button>
          <p class="m3-caja-pista m3-oculto"><strong>Pista:</strong> ${reto.pista}</p>
        </div>

        <div class="m3-acciones">
          <button type="button" class="m3-btn-principal m3-confirmar" disabled>Confirmar</button>
        </div>

        <div class="m3-explicacion m3-oculto" role="status"></div>
        <div class="m3-acciones">
          <button type="button" class="m3-btn-principal m3-siguiente m3-oculto">
            ${esUltimo ? "Ir a la misión 2" : "Siguiente reto"}
          </button>
        </div>
          </div>
        </div>
      </section>`;

    const q = (s) => contenedor.querySelector(s);
    const zonas = [...contenedor.querySelectorAll(".m3-zona")];
    const chips = [...contenedor.querySelectorAll(".m3-chip")];
    const estado = q(".m3-estado");
    const btnPista = q(".m3-btn-pista");
    const btnConfirmar = q(".m3-confirmar");
    const btnSiguiente = q(".m3-siguiente");

    // Activamos solo las zonas de este reto
    zonas.forEach((g) => {
      const z = g.dataset.zona;
      if (reto.zonas.includes(z)) {
        g.classList.add("m3-zona-activa");
        g.setAttribute("role", "button");
        g.setAttribute("tabindex", "0");
        g.setAttribute("aria-label", ZONAS[z]);
      } else {
        g.classList.add("m3-zona-off");
      }
    });

    // Redibuja el mapa y la bandeja según lo colocado
    function refrescar() {
      zonas.forEach((g) => {
        const d = colocadas[g.dataset.zona];
        const rect = g.querySelector(".m3-zona-caja");
        const ix = Number(rect.getAttribute("x")) + Number(rect.getAttribute("width")) / 2 - 11;
        const iy = Number(rect.getAttribute("y")) + 7;
        g.querySelector(".m3-zona-icono").innerHTML = d ? ico(DEFENSAS[d].icono, 22, `x="${ix}" y="${iy}"`) : "";
        g.querySelector(".m3-zona-nombre").textContent = d ? DEFENSAS[d].corto : "";
        g.classList.toggle("m3-zona-llena", Boolean(d));
        if (g.getAttribute("role")) {
          g.setAttribute("aria-label", ZONAS[g.dataset.zona] + (d ? `: ${DEFENSAS[d].nombre}` : ": vacío"));
        }
      });
      const usadas = Object.values(colocadas);
      chips.forEach((c) => {
        const d = c.dataset.def;
        c.disabled = resuelto || usadas.includes(d);
        c.setAttribute("aria-pressed", String(seleccion === d));
        c.classList.toggle("m3-chip-sel", seleccion === d);
      });
      btnConfirmar.disabled = resuelto || usadas.length === 0;
    }

    function clicZona(g) {
      if (detenido || resuelto || !g.classList.contains("m3-zona-activa")) return;
      const z = g.dataset.zona;
      if (seleccion) {
        colocadas[z] = seleccion;
        g.classList.remove("m3-pop");
        void g.getBoundingClientRect();
        g.classList.add("m3-pop");
        estado.textContent = `Colocaste «${DEFENSAS[seleccion].nombre}» en: ${ZONAS[z]}.`;
        seleccion = null;
      } else if (colocadas[z]) {
        estado.textContent = `Quitaste ${DEFENSAS[colocadas[z]].nombre} de: ${ZONAS[z]}.`;
        delete colocadas[z];
      } else {
        estado.textContent = "Primero elige una defensa de la bandeja.";
      }
      refrescar();
    }

    zonas.forEach((g) => {
      g.addEventListener("click", () => clicZona(g));
      g.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          clicZona(g);
        }
      });
    });

    chips.forEach((c) => {
      c.addEventListener("click", () => {
        if (detenido || resuelto) return;
        seleccion = seleccion === c.dataset.def ? null : c.dataset.def;
        estado.textContent = seleccion ? `Elegiste ${DEFENSAS[seleccion].nombre}. Ahora toca un lugar del mapa.` : "";
        refrescar();
      });
    });

    btnPista.addEventListener("click", () => {
      if (detenido || resuelto || pistaUsada) return;
      pistaUsada = true;
      huboPista = true;
      btnPista.disabled = true;
      q(".m3-caja-pista").classList.remove("m3-oculto");
      api.usarPista(reto.id);
    });

    btnConfirmar.addEventListener("click", () => {
      if (detenido || resuelto) return;
      resuelto = true;
      seleccion = null;

      // Correcto solo si lo colocado coincide exactamente con la solución
      const sol = reto.solucion;
      const claves = new Set([...Object.keys(sol), ...Object.keys(colocadas)]);
      const ok = [...claves].every((z) => colocadas[z] === sol[z]);

      claves.forEach((z) => {
        const g = zonas.find((x) => x.dataset.zona === z);
        const bien = colocadas[z] === sol[z];
        g.classList.add(bien ? "m3-zona-ok" : "m3-zona-mal");
        const caja = g.querySelector(".m3-zona-caja");
        const mx = Number(caja.getAttribute("x")) + Number(caja.getAttribute("width")) - 21;
        const my = Number(caja.getAttribute("y")) + 3;
        g.querySelector(".m3-zona-marca").innerHTML = ico(bien ? "circle-check" : "circle-x", 18, `x="${mx}" y="${my}"`);
      });

      const caja = q(".m3-explicacion");
      if (ok) {
        api.registrarAcierto(reto.id);
        caja.innerHTML = `<strong class="m3-res m3-res-ok" data-res="ok">${ico("circle-check", 20)} ¡Correcto!</strong><br>${reto.explicacion}`;
      } else {
        huboError = true;
        api.registrarError(reto.id);
        const correcta = Object.entries(sol)
          .map(([z, d]) => `${ZONAS[z]}: ${DEFENSAS[d].nombre}`)
          .join("; ");
        caja.innerHTML = `<strong class="m3-res m3-res-mal" data-res="mal">${ico("circle-x", 20)} Incorrecto</strong><br>Correcto: ${correcta}.<br>${reto.explicacion}`;
      }
      caja.classList.remove("m3-oculto");
      resaltar(caja);
      btnPista.disabled = true;
      btnConfirmar.classList.add("m3-oculto");
      btnSiguiente.classList.remove("m3-oculto");
      estado.textContent = "";
      refrescar();
      btnSiguiente.focus();
    });

    btnSiguiente.addEventListener("click", () => {
      if (detenido) return;
      if (esUltimo) {
        api.completarMision(1, !huboError && !huboPista);
        alTerminar();
      } else {
        indice += 1;
        mostrarReto();
      }
    });

    refrescar();
  }

  mostrarReto();
}

// Mezcla evitando que quede justo en el orden correcto
function mezclarDistinto(items, correcto) {
  let m = barajar(items);
  for (let i = 0; i < 10 && correcto && m.map((x) => x.id).join() === correcto.join(); i++) m = barajar(items);
  return m;
}

// ---------- Misión 2: Parches y copias ----------
function jugarMision2(contenedor, api, retos, alTerminar) {
  let indice = 0;
  let huboError = false;
  let huboPista = false;

  function mostrarReto() {
    const reto = retos[indice];
    const esUltimo = indice === retos.length - 1;
    const items = reto.tipo === "parche" ? reto.dispositivos : reto.tipo === "ordenar" ? reto.pasos : [];
    const accion = reto.tipo === "parche"
      ? reto.accion
      : reto.tipo === "elegir"
        ? { pregunta: "", opciones: reto.opciones, correcta: reto.respuestaCorrecta }
        : null;
    const itemsVista = mezclarDistinto(items, reto.ordenCorrecto);
    const opcionesVista = accion ? barajar(accion.opciones) : [];
    const orden = []; // ids en el orden que eligió el jugador
    let opcion = null;
    let pistaUsada = false;
    let resuelto = false;

    contenedor.innerHTML = `
      <section class="m3-contenedor">
        <header class="m3-cabecera">
          <span class="m3-etiqueta">Misión 2: Parches y copias</span>
          <span class="m3-progreso">Reto ${indice + 1} de ${retos.length}</span>
        </header>
        ${progreso(1, indice)}
        <p class="m3-enunciado">${reto.enunciado}</p>

        <div class="m3-cuerpo${items.length ? " m3-cuerpo-2" : ""}">
        ${items.length ? `<div class="m3-col">
          <p class="m3-instruccion">${reto.tipo === "parche"
            ? "Toca los dispositivos del más urgente al menos urgente. Toca uno numerado para quitarlo."
            : "Toca los pasos en el orden correcto. Toca uno numerado para quitarlo."}</p>
          <div class="m3-lista-orden">
            ${itemsVista.map((it) => `
              <button type="button" class="m3-item" data-id="${it.id}">
                <span class="m3-num"></span>
                <span>${it.nombre ? `<strong>${it.nombre}:</strong> ` : ""}${it.texto}</span>
              </button>`).join("")}
          </div>
          </div>` : ""}

        <div class="m3-panel">
        ${accion ? `
          ${accion.pregunta ? `<p class="m3-instruccion">${accion.pregunta}</p>` : ""}
          <div class="m3-opciones" role="group">
            ${opcionesVista.map((o, i) => `
              <button type="button" class="m3-opcion" data-i="${i}" aria-pressed="false">${o}</button>`).join("")}
          </div>` : ""}

        <div class="m3-zona-pista">
          <button type="button" class="m3-btn-pista">${ico("lightbulb", 18)} Pedir pista (−25 pts)</button>
          <p class="m3-caja-pista m3-oculto"><strong>Pista:</strong> ${reto.pista}</p>
        </div>
        <div class="m3-acciones">
          <button type="button" class="m3-btn-principal m3-confirmar" disabled>Confirmar</button>
        </div>
        <div class="m3-explicacion m3-oculto" role="status"></div>
        <div class="m3-acciones">
          <button type="button" class="m3-btn-principal m3-siguiente m3-oculto">
            ${esUltimo ? "Ir al desafío final" : "Siguiente reto"}
          </button>
        </div>
        </div>
        </div>
      </section>`;

    const q = (s) => contenedor.querySelector(s);
    const itemBtns = [...contenedor.querySelectorAll(".m3-item")];
    const opBtns = [...contenedor.querySelectorAll(".m3-opcion")];
    const btnPista = q(".m3-btn-pista");
    const btnConfirmar = q(".m3-confirmar");
    const btnSiguiente = q(".m3-siguiente");

    function refrescar() {
      itemBtns.forEach((b) => {
        const pos = orden.indexOf(b.dataset.id);
        b.querySelector(".m3-num").textContent = pos >= 0 ? String(pos + 1) : "";
        b.classList.toggle("m3-item-sel", pos >= 0);
        b.disabled = resuelto;
      });
      opBtns.forEach((b) => {
        const sel = opcionesVista[Number(b.dataset.i)] === opcion;
        b.classList.toggle("m3-opcion-sel", sel);
        b.setAttribute("aria-pressed", String(sel));
        b.disabled = resuelto;
      });
      const listoOrden = items.length === 0 || orden.length === items.length;
      const listoOpcion = !accion || opcion !== null;
      btnConfirmar.disabled = resuelto || !(listoOrden && listoOpcion);
    }

    itemBtns.forEach((b) => {
      b.addEventListener("click", () => {
        if (detenido || resuelto) return;
        const pos = orden.indexOf(b.dataset.id);
        if (pos >= 0) orden.splice(pos, 1);
        else orden.push(b.dataset.id);
        refrescar();
      });
    });

    opBtns.forEach((b) => {
      b.addEventListener("click", () => {
        if (detenido || resuelto) return;
        opcion = opcionesVista[Number(b.dataset.i)];
        refrescar();
      });
    });

    btnPista.addEventListener("click", () => {
      if (detenido || resuelto || pistaUsada) return;
      pistaUsada = true;
      huboPista = true;
      btnPista.disabled = true;
      q(".m3-caja-pista").classList.remove("m3-oculto");
      api.usarPista(reto.id);
    });

    btnConfirmar.addEventListener("click", () => {
      if (detenido || resuelto) return;
      resuelto = true;

      // Correcto solo si el orden y la opción elegida son correctos
      const okOrden = items.every((it, i) => orden[i] === reto.ordenCorrecto[i]);
      const okOpcion = !accion || opcion === accion.correcta;
      const ok = okOrden && okOpcion;

      refrescar(); // bloquea los botones
      itemBtns.forEach((b) => {
        const pos = orden.indexOf(b.dataset.id);
        const bien = reto.ordenCorrecto[pos] === b.dataset.id;
        b.classList.add(bien ? "m3-item-ok" : "m3-item-mal");
        b.querySelector(".m3-num").innerHTML = `${pos + 1} ${ico(bien ? "check" : "x", 16)}`;
      });
      opBtns.forEach((b) => {
        const o = opcionesVista[Number(b.dataset.i)];
        if (o === accion.correcta) {
          b.classList.add("m3-opcion-ok");
          b.innerHTML = `${ico("check", 18)} ${o}`;
        } else if (o === opcion) {
          b.classList.add("m3-opcion-mal");
          b.innerHTML = `${ico("x", 18)} ${o}`;
        }
      });

      const caja = q(".m3-explicacion");
      if (ok) {
        api.registrarAcierto(reto.id);
        caja.innerHTML = `<strong class="m3-res m3-res-ok" data-res="ok">${ico("circle-check", 20)} ¡Correcto!</strong><br>${reto.explicacion}`;
      } else {
        huboError = true;
        api.registrarError(reto.id);
        const partes = [];
        if (!okOrden) {
          const nombres = reto.ordenCorrecto.map((id) => {
            const it = items.find((x) => x.id === id);
            return it.nombre || it.texto;
          });
          partes.push(`Orden correcto: ${nombres.join(" → ")}.`);
        }
        if (!okOpcion) partes.push(`Respuesta correcta: ${accion.correcta}.`);
        caja.innerHTML = `<strong class="m3-res m3-res-mal" data-res="mal">${ico("circle-x", 20)} Incorrecto</strong><br>${partes.join("<br>")}<br>${reto.explicacion}`;
      }
      caja.classList.remove("m3-oculto");
      resaltar(caja);
      btnPista.disabled = true;
      btnConfirmar.classList.add("m3-oculto");
      btnSiguiente.classList.remove("m3-oculto");
      btnSiguiente.focus();
    });

    btnSiguiente.addEventListener("click", () => {
      if (detenido) return;
      if (esUltimo) {
        api.completarMision(2, !huboError && !huboPista);
        alTerminar();
      } else {
        indice += 1;
        mostrarReto();
      }
    });

    refrescar();
  }

  mostrarReto();
}

// ---------- Desafío final: Ola de ataques ----------
function jugarFinal(contenedor, api, datos) {
  const { presupuesto, defensas, oleadas } = datos;
  const nombreDe = (id) => defensas.find((d) => d.id === id).nombre;
  let indice = 0;
  let resistidas = 0;

  function mostrarOleada() {
    const ola = oleadas[indice];
    const esUltima = indice === oleadas.length - 1;
    const elegidas = new Set();
    let resuelto = false;
    const vista = barajar(defensas);
    const gastado = () => [...elegidas].reduce((s, id) => s + defensas.find((d) => d.id === id).costo, 0);

    contenedor.innerHTML = `
      <section class="m3-contenedor">
        <header class="m3-cabecera">
          <span class="m3-etiqueta">Desafío final: Ola de ataques</span>
          <span class="m3-progreso">Oleada ${indice + 1} de ${oleadas.length} | Resistidas: ${resistidas}</span>
        </header>

        ${progreso(2, indice)}
        <div class="m3-cuerpo m3-cuerpo-final">
        <p class="m3-alerta">${ico("triangle-alert", 22)}<span><strong>Oleada ${indice + 1}.</strong> ${ola.descripcion}</span></p>
        <p class="m3-instruccion">Elige tus defensas antes del ataque. No te alcanza para todas.</p>
        <p class="m3-presupuesto" aria-live="polite"></p>
        <div class="m3-medidor"><div class="m3-medidor-relleno"></div></div>

        <div class="m3-defensas" role="group" aria-label="Defensas disponibles">
          ${vista.map((d) => `
            <button type="button" class="m3-def" data-id="${d.id}" aria-pressed="false">
              <span class="m3-def-icono">${ico(d.icono, 26)}</span>
              <span class="m3-def-texto">${d.nombre}</span>
              <span class="m3-def-costo">Cuesta ${d.costo}</span>
            </button>`).join("")}
        </div>

        <div class="m3-acciones">
          <button type="button" class="m3-btn-principal m3-confirmar" disabled>Confirmar defensas</button>
        </div>
        <div class="m3-explicacion m3-oculto" role="status"></div>
        <div class="m3-acciones">
          <button type="button" class="m3-btn-principal m3-siguiente m3-oculto">
            ${esUltima ? "Terminar mundo" : "Siguiente oleada"}
          </button>
        </div>
        </div>
      </section>`;

    const q = (s) => contenedor.querySelector(s);
    const btns = [...contenedor.querySelectorAll(".m3-def")];
    const elPresupuesto = q(".m3-presupuesto");
    const btnConfirmar = q(".m3-confirmar");
    const btnSiguiente = q(".m3-siguiente");

    function refrescar() {
      const usado = gastado();
      elPresupuesto.textContent = `Presupuesto: te quedan ${presupuesto - usado} de ${presupuesto}`;
      const rel = q(".m3-medidor-relleno");
      rel.style.width = `${((presupuesto - usado) / presupuesto) * 100}%`;
      rel.classList.toggle("m3-medidor-bajo", presupuesto - usado <= 2);
      btns.forEach((b) => {
        const d = defensas.find((x) => x.id === b.dataset.id);
        const sel = elegidas.has(d.id);
        b.classList.toggle("m3-def-sel", sel);
        b.setAttribute("aria-pressed", String(sel));
        const sinPlata = !sel && usado + d.costo > presupuesto;
        b.disabled = resuelto || sinPlata;
        b.title = sinPlata ? "No te alcanza el presupuesto" : "";
      });
      btnConfirmar.disabled = resuelto || elegidas.size === 0;
    }

    btns.forEach((b) => {
      b.addEventListener("click", () => {
        if (detenido || resuelto) return;
        const id = b.dataset.id;
        if (elegidas.has(id)) elegidas.delete(id);
        else elegidas.add(id);
        refrescar();
      });
    });

    btnConfirmar.addEventListener("click", () => {
      if (detenido || resuelto) return;
      resuelto = true;

      // La oleada se resiste si al menos una defensa elegida la frena
      const resiste = [...elegidas].some((id) => ola.frenadaPor.includes(id));
      if (resiste) resistidas += 1;

      refrescar(); // bloquea los botones
      btns.forEach((b) => {
        if (!elegidas.has(b.dataset.id)) return;
        const sirve = ola.frenadaPor.includes(b.dataset.id);
        b.classList.add(sirve ? "m3-def-ok" : "m3-def-mal");
        b.querySelector(".m3-def-costo").innerHTML = sirve ? `${ico("check", 16)} Frenó el ataque` : `${ico("x", 16)} No sirvió aquí`;
      });

      let html = resiste
        ? `<strong class="m3-res m3-res-ok" data-res="ok">${ico("circle-check", 20)} ¡La red resistió!</strong><br>Amenaza: ${ola.amenaza}.<br>${ola.explicacion}`
        : `<strong class="m3-res m3-res-mal" data-res="mal">${ico("circle-x", 20)} El ataque pasó.</strong><br>Amenaza: ${ola.amenaza}.<br>Lo que sí la frenaba: ${ola.frenadaPor.map(nombreDe).join(" o ")}.<br>${ola.explicacion}`;

      if (esUltima) {
        const superado = resistidas >= 2;
        api.completarDesafioFinal(superado);
        html += `<br><br><strong>${superado ? ico("award", 20) + " ¡Desafío final superado!" : ico("circle-x", 20) + " Desafío final no superado."}</strong> Resististe ${resistidas} de ${oleadas.length} oleadas (se necesitan 2).`;
      }

      const caja = q(".m3-explicacion");
      caja.innerHTML = html;
      caja.classList.remove("m3-oculto");
      resaltar(caja);
      btnConfirmar.classList.add("m3-oculto");
      btnSiguiente.classList.remove("m3-oculto");
      btnSiguiente.focus();
    });

    btnSiguiente.addEventListener("click", () => {
      if (detenido) return;
      if (esUltima) {
        api.terminarMundo();
      } else {
        indice += 1;
        mostrarOleada();
      }
    });

    refrescar();
  }

  mostrarOleada();
}
