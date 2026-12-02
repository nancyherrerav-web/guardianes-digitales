// Fondos animados del núcleo: red de nodos conectados (estilo "ciberespacio") y confeti.
const reducido = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Red de partículas conectadas. Se detiene sola si el canvas sale del documento. */
export function iniciarRed(canvas) {
  const g = canvas.getContext("2d");
  let w = 0, h = 0, nodos = [], dibujar = null;
  const colores = ["#22D3EE", "#A78BFA", "#F472B6"];
  function medir() {
    w = canvas.width = innerWidth; h = canvas.height = innerHeight;
    const n = Math.min(90, Math.round((w * h) / 18000));
    nodos = Array.from({ length: n }, () => ({
      x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - .5) * .4, vy: (Math.random() - .5) * .4,
      r: 1.2 + Math.random() * 1.8, c: colores[Math.floor(Math.random() * colores.length)],
    }));
  }
  medir(); addEventListener("resize", medir);
  dibujar = () => {
    if (!canvas.isConnected) return;
    g.clearRect(0, 0, w, h);
    for (const a of nodos) {
      if (!reducido()) { a.x += a.vx; a.y += a.vy; if (a.x < 0 || a.x > w) a.vx *= -1; if (a.y < 0 || a.y > h) a.vy *= -1; }
      g.beginPath(); g.fillStyle = a.c; g.globalAlpha = .85; g.arc(a.x, a.y, a.r, 0, 7); g.fill();
    }
    for (let i = 0; i < nodos.length; i++) for (let j = i + 1; j < nodos.length; j++) {
      const a = nodos[i], b = nodos[j], d = Math.hypot(a.x - b.x, a.y - b.y);
      if (d < 130) { g.globalAlpha = (1 - d / 130) * .35; g.strokeStyle = "#22D3EE"; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke(); }
    }
    g.globalAlpha = 1;
    if (!reducido()) requestAnimationFrame(dibujar);
  };
  dibujar();
}

/** Confeti de celebración sobre toda la pantalla (dura unos 4 s). */
export function confeti(duracion = 4200) {
  if (reducido()) return;
  const c = document.createElement("canvas");
  c.className = "gd-confeti"; c.width = innerWidth; c.height = innerHeight;
  document.body.append(c);
  const g = c.getContext("2d"), cols = ["#22D3EE", "#A78BFA", "#F472B6", "#FBBF24", "#34D399"];
  const piezas = Array.from({ length: 140 }, () => ({
    x: Math.random() * c.width, y: -20 - Math.random() * c.height * .5, w: 6 + Math.random() * 6, h: 8 + Math.random() * 8,
    vy: 2 + Math.random() * 3.5, vx: (Math.random() - .5) * 2.5, a: Math.random() * 6, va: (Math.random() - .5) * .3, c: cols[Math.floor(Math.random() * cols.length)],
  }));
  const fin = performance.now() + duracion;
  (function cuadro() {
    g.clearRect(0, 0, c.width, c.height);
    for (const p of piezas) {
      p.x += p.vx; p.y += p.vy; p.a += p.va;
      g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.fillStyle = p.c; g.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); g.restore();
    }
    if (performance.now() < fin) requestAnimationFrame(cuadro); else c.remove();
  })();
}
