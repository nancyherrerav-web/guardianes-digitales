// Sonidos cortos del núcleo (WebAudio, sin archivos). El silencio se recuerda.
let ctx = null;
const CLAVE = "guardianes_digitales_sonido";
let activo = true;
try { activo = localStorage.getItem(CLAVE) !== "0"; } catch (e) { /* nada */ }

export const sonidoActivo = () => activo;
export function alternarSonido() {
  activo = !activo;
  try { localStorage.setItem(CLAVE, activo ? "1" : "0"); } catch (e) { /* nada */ }
  return activo;
}
export function sonar(tipo) {
  if (!activo) return;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === "suspended") ctx.resume();
    const notas = { click: [520], ok: [660, 880], error: [210, 150], inicio: [440, 660, 880], fin: [523, 659, 784, 1046], alerta: [330, 330] }[tipo] || [440];
    const t0 = ctx.currentTime;
    notas.forEach((f, i) => {
      const o = ctx.createOscillator(), v = ctx.createGain(), t = t0 + i * 0.09;
      o.type = tipo === "error" ? "sawtooth" : "sine"; o.frequency.value = f;
      v.gain.setValueAtTime(0.0001, t); v.gain.exponentialRampToValueAtTime(0.1, t + 0.02); v.gain.exponentialRampToValueAtTime(0.0001, t + 0.17);
      o.connect(v).connect(ctx.destination); o.start(t); o.stop(t + 0.19);
    });
  } catch (e) { /* sin audio: no pasa nada */ }
}
