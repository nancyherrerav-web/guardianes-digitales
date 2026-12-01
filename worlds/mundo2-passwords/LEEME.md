# Mundo 2 - Fortaleza de las Contraseñas

Equipo: Luis y Sebastian. Rama `mundo2-passwords`, carpeta `worlds/mundo2-passwords/`.

## De que trata

- **Mision 1, Rompe la debil:** salen 3 retos (de 6). En cada uno hay 4 contraseñas y hay que marcar las
  debiles y decir por que (comun, corta, datos personales o patron). Solo cuenta como bien si marcas
  justo las debiles y con un motivo que sirva.
- **Mision 2, Forja y protege:** un reto donde creas contraseñas para el correo y el banco de un personaje
  (la barra de fortaleza va cambiando mientras escribes) y dos preguntas de doble factor.
- **Desafio final, El asedio.**

## Condicion para superar el desafio final

Hay 4 cuentas del colegio y un atacante que ataca 4 veces (a los 12, 24, 36 y 48 segundos), siempre a la
cuenta mas debil que no tenga doble factor. El jugador tiene 7 puntos para reforzar contraseñas (2 pts),
activar doble factor (3 pts) o bloquear el siguiente ataque (1 pt).

**Se supera si cae 1 cuenta o ninguna.** Dura como maximo 60 s, pero termina 3 s despues del ultimo
ataque porque ya no pasa nada mas. Para ganar hay que proteger primero el correo y las notas (mas detalle
en `GUION-ASEDIO.md`).

## Como probarlo

Abrir `test.html` con Live Server. Si todo sale perfecto son 1650 puntos.

## Estado

- [x] retos.json con 12 retos, 6 por mision, todos con pista y explicacion
- [x] Probado perfecto (1650), con errores y pistas, y dejando que se acabe el tiempo
- [x] Sin errores en la consola
- [ ] Tiempo de una partida normal: ___
- [ ] Prueba cruzada, % de aciertos: ___
