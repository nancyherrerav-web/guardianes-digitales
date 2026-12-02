// Lista oficial de mundos. Es el ÚNICO lugar donde se "conectan" los mundos.
// Solo la edita el Integrador.
import mundo1 from "../worlds/mundo1-phishing/index.js";
import mundo2 from "../worlds/mundo2-passwords/index.js";
import mundo3 from "../worlds/mundo3-network/index.js";
import mundo4 from "../worlds/mundo4-ia/index.js";

export const MUNDOS = [mundo1, mundo2, mundo3, mundo4];

// Datos de presentación de cada mundo (portada, colores, descripción).
// `estilos`: hojas de estilo que el núcleo carga antes de iniciar el mundo
// (por si el mundo no las carga por sí mismo).
export const INFO = [
  { icono: "i_hacker.webp",   color: "#F472B6", lugar: "Phishing City",
    lema: "Detecta correos, enlaces y perfiles falsos antes de que muerdan el anzuelo.",
    estilos: [] },
  { icono: "i_login.webp",    color: "#FBBF24", lugar: "Fortaleza de las Contraseñas",
    lema: "Rompe claves débiles, forja contraseñas fuertes y resiste el asedio.",
    estilos: [] },
  { icono: "i_firewall.webp", color: "#22D3EE", lugar: "Network Defense",
    lema: "Coloca firewalls y defensas para proteger la red de la ciudad.",
    estilos: [new URL("../worlds/mundo3-network/mundo3.css", import.meta.url).href] },
  { icono: "i_robot.webp",    color: "#A78BFA", lugar: "Dimensión de la IA",
    lema: "Separa lo real de lo fabricado: imágenes, voces y noticias creadas con IA.",
    estilos: [] },
];
