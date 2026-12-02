// Constantes compartidas. Solo las edita el Integrador.
// Si cambia el puntaje en la guía, se cambia AQUÍ y en ningún otro lugar.

export const TIEMPO_MUNDO = 300;          // segundos por mundo (5 minutos)
export const MODO_CIRCUITO = false;       // true = el mapa deja elegir cualquier mundo

export const PUNTOS = {
  acierto: 100,
  error: -50,
  pista: -25,
  mision: 200,
  misionSinErrores: 100,                  // bonificación (sin errores ni pistas)
  desafioFinal: 300,
};

// Bono de tiempo: se aplica el PRIMER tramo que se cumpla (de mayor a menor).
export const BONO_TIEMPO = [
  { minSobrante: 0.25, puntos: 150 },     // sobra 25 % o más
  { minSobrante: 0.10, puntos: 75 },      // sobra 10 % o más
];

export const PUNTOS_MUNDO_SUPERADO = 900; // 60 % del puntaje base (1 500)
export const PUNTAJE_MAXIMO_MUNDO = 1650;
export const PUNTAJE_MAXIMO_TOTAL = 6600; // 4 mundos

// ---------------------------------------------------------------------------
// Juego completo (lobby, partida y tabla de posiciones)
// ---------------------------------------------------------------------------

// Clave que pide la tabla de posiciones para BORRAR los registros.
// CÁMBIALA antes del evento. Ojo: el repositorio es público, así que esta clave
// solo evita borrados por accidente (no es seguridad real).
export const PIN_ORGANIZADOR = "nexo2026";

export const CLAVE_ALMACEN = "guardianes_digitales_v1";   // dónde se guardan los participantes
export const CLAVE_ACTUAL = "guardianes_digitales_actual"; // participante que está jugando ahora

// Título según el puntaje total (de mayor a menor; máximo posible = 6600)
export const RANGOS = [
  { minimo: 5000, titulo: "Cyber Champion", clase: "campeon" },
  { minimo: 3600, titulo: "Guardián Élite", clase: "elite" },
  { minimo: 2400, titulo: "Guardián Digital", clase: "guardian" },
  { minimo: 1200, titulo: "Aprendiz de Ciberseguridad", clase: "aprendiz" },
  { minimo: 0,    titulo: "Recluta de Nexo", clase: "recluta" },
];

// Insignia por mundo superado (si el mundo no declara una, se usa esta)
export const INSIGNIAS_DEFECTO = { 1: "Cazador de Anzuelos", 2: "Llave Maestra", 3: "Escudo de Red", 4: "Ojo Crítico" };


export const URL_FIREBASE = "https://console.firebase.google.com/project/guardianes-digitales-da72c/database/guardianes-digitales-da72c-default-rtdb/data/~2F";