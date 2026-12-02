# Guía del organizador (día del evento)

## Antes (una sola vez)
1. Crea la base de datos gratuita (ver `docs/CONFIGURAR_FIREBASE.md`) y pega su dirección en `core/config.js`, en `URL_FIREBASE`.
2. Cambia `PIN_ORGANIZADOR` por tu propia clave.
3. Publica el juego (GitHub Pages) y comparte el enlace.

## Durante el evento
1. Cada participante abre el enlace en su laptop, escribe su nombre y juega los 4 mundos seguidos.
2. Tú abres `.../ranking.html` en tu laptop: la tabla se actualiza sola cada 5 segundos con todos los que están jugando o terminaron.
3. Entre grupos: en la tabla pulsa **Descargar CSV** (para guardar el resultado) y luego **Borrar todos los registros** y escribe tu clave.
   Se borra para todos; el siguiente grupo empieza con la tabla vacía.

Notas
- Si un alumno recarga la página en mitad de un mundo, repite ese mundo (los terminados se conservan).
- Si no hay internet, el juego sigue funcionando y guarda en esa laptop; al volver la conexión se sube solo.
- Si `URL_FIREBASE` está vacío, el juego funciona sin internet pero cada laptop tiene su propia tabla.
- Máximo posible: 6 600 puntos.
