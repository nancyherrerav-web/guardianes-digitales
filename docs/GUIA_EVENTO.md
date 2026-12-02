# Guía del organizador (día del evento)

1. Abre el juego en **un solo equipo y un solo navegador** (Chrome o Edge): `index.html` con Live Server, o la dirección de GitHub Pages.
   Los puntajes se guardan en ese navegador; por eso todos los participantes deben jugar en el mismo equipo para aparecer en la misma tabla.
2. Cada alumno escribe su nombre y pulsa **¡ENTRAR A CIUDAD NEXO!**. Juega los 4 mundos seguidos y al final ve su puntaje.
3. Para ver la clasificación: botón **Tabla de posiciones** (en el inicio y en la pantalla final).
4. Para pasar al siguiente grupo: en la tabla de posiciones, **Borrar todos los registros** → escribe la clave del organizador.
   (La clave está en `core/config.js`, constante `PIN_ORGANIZADOR`. Cámbiala antes del evento.)
5. Antes de borrar, usa **Descargar CSV** si quieres guardar los resultados del grupo (para los premios).

Notas
- No borres los datos del navegador ni uses ventanas de incógnito entre alumnos: se perdería la tabla.
- Si un alumno recarga la página en mitad de un mundo, repite ese mundo (los mundos ya terminados se conservan).
- Máximo posible: 6 600 puntos (1 650 por mundo).
