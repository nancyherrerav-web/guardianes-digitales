# Mundo 1 · Phishing City

Estado: **misión 1, misión 2 y desafío final** listos y conectados.
Orden del mundo (`index.js`): misión 1 → misión 2 → desafío final → `terminarMundo()`.

## Cómo probarlo
Abre `test.html` con Live Server (no con doble clic). El simulador de arriba hace de núcleo: muestra puntos y tiempo
Para ver también el registro de la api y los botones «Simular fin de tiempo» (llama a `detener()`) y «Reiniciar», abre `test.html?dev`.

## Qué hace cada parte
- **Misión 1 · Bandeja de entrada:** 3 mensajes por partida (correo, SMS y chat). El jugador abre cada uno desde la lista,
  marca las partes que le dan pistas (remitente, saludo, urgencia, pedido de datos, enlace, adjunto) y decide «Legítimo» o «Falso».
  Cada parte marcable lleva `data-pista`. Banco de 24 retos (8 por canal).
- **Misión 2 · Enlaces y perfiles:** 3 retos por partida (enlaces con destino simulado y perfiles de red social). Banco de 23 retos (14 enlaces y 9 perfiles).
- **Desafío final · «El falso director»:** chat de 4 mensajes con una autoridad falsa. Hay 3 guiones (director, subdirector y directora).

En las dos misiones un reto es correcto solo si el veredicto es correcto **y** se marcó al menos una pista válida.
Usar la pista cuesta −25 y se muestra una explicación después de cada reto. `completarMision(n, sinErrores)` recibe
`sinErrores = true` solo si no hubo errores ni pistas.

## Variedad entre intentos (sin cerrar la página)
- Los retos de las misiones 1 y 2 y los guiones del desafío **no se repiten** mientras queden sin salir; al agotarse el banco empieza una vuelta nueva.
  El registro vive solo en memoria (`comun.js`): al recargar la página se reinicia.
- Cada partida sigue teniendo 3 retos por misión; lo que crece es el banco de donde se sortean. Por eso la guía dice «6 retos por misión»
  y aquí hay más: se puede dejar un banco más corto quitando retos de `retos.json`.
- En cada sorteo se intenta que haya al menos un reto legítimo y uno falso. Si para lograrlo hubiera que repetir uno ya visto,
  **no repetir tiene prioridad** (puede pasar al final de una vuelta del banco).
- Desafío final: cada intento usa un guion distinto; además cambia el texto de cada mensaje (2 versiones) y, por mensaje,
  se eligen 1 alternativa correcta entre 2 y 2 incorrectas entre 3, siempre barajadas.
- Si el jugador marca «Falso» un reto legítimo, el resultado dice «Ups, sí era legítimo»; si marca «Legítimo» uno falso, «Ups, te engañaron».

## Condición para superar el desafío final
- 4 mensajes; en cada uno hay 3 respuestas y **15 s** para elegir.
- Se supera con **máximo 1 error**. El segundo error termina el desafío y se pierde.
- Quedarse sin tiempo cuenta como un error.
- Las opciones se barajan en cada partida (la correcta cambia de posición).
- El guion, los textos y las alternativas están en `desafio-final.json` (`guiones` → `mensajes` → `correctas` / `incorrectas`).

## Archivos
| Archivo | Para qué sirve |
|---|---|
| `index.js` | Contrato del mundo; encadena las tres partes |
| `comun.js` | Piezas compartidas (iconos, mascota, carga de estilos) |
| `mision1.js`, `mision2.js` | Misiones 1 y 2 |
| `retos.json` | Banco de retos de las misiones 1 y 2 (campo `mision`; 24 y 23 retos) |
| `desafio-final.js`, `desafio-final.json`, `desafio-final.css` | Desafío final (clases `.m1-df-`) |
| `mundo1.css`, `fondo.webp` | Estilos de las misiones y fondo común |
| `test.html` | Prueba del mundo con un núcleo simulado |

## Pendientes y puntos a confirmar con Alexandra
- Cronometrar una partida completa: debe durar entre 4 y 5 minutos (nunca más de 6). Con las tres partes puede quedar justo en los 300 s.
- El desafío final llama a `registrarAcierto` en cada mensaje (+100 cada uno). La guía da +300 solo por superarlo
  y fija el máximo en 1 650 por mundo; con esos aciertos el mundo podría pasarse de ese tope.
- Prueba cruzada para calibrar la dificultad (55–70 % de aciertos).
- Confirmar el origen o la licencia de `fondo.webp`.
