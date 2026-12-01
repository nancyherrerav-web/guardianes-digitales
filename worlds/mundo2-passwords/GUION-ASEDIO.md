# Guion del asedio (desafio final)

Dura hasta 60 s. Termina 3 s despues del ultimo ataque (en el segundo 51), porque despues ya no cambia
nada y no tiene sentido hacer esperar al jugador.

Se supera si al final cae 1 cuenta o ninguna. Si se supera llamamos `completarDesafioFinal(true)` (+300),
si caen 2 o mas `completarDesafioFinal(false)`.

## Pantalla de inicio

"¡Alerta en el Colegio Nexo! Un atacante esta probando contraseñas en las cuentas del colegio. Tienes
7 puntos de refuerzo y hasta 60 segundos. Atacara 4 veces. No alcanza para proteger todo: decide que
cuentas importan mas." y el boton "¡Defender!".

## Cuentas

| Cuenta | Importancia | Fortaleza al inicio | Contraseña que se muestra |
|---|---|---|---|
| Correo de Direccion | 3 (critica) | 1 | direccion1 |
| Sistema de notas | 3 (critica) | 2 | Notas2024! |
| Biblioteca digital | 2 | 3 | libro-azul-77 |
| Radio escolar | 1 | 1 | radio |

La fortaleza va de 0 a 5 y en 0 la cuenta cae (se pone roja con 🔓 CAÍDA). Cada tarjeta muestra la
fortaleza con barra y con numero, y cuanto tardarian en adivinarla (es una estimacion para el juego):
1 = segundos, 2 = horas, 3 = meses, 4 = siglos, 5 = miles de años.

## Lo que puede hacer el jugador

- Reforzar contraseña: 2 puntos, +2 de fortaleza (maximo 5).
- Activar doble factor: 3 puntos, el atacante ya no le hace daño.
- Bloquear intentos: 1 punto, el siguiente ataque a esa cuenta no hace nada (se gasta).

Los botones se desactivan si no alcanzan los puntos o si la cuenta ya cayo. No se puede bloquear una
cuenta que ya tiene doble factor.

## El atacante

- Ataca a los 12, 24, 36 y 48 segundos.
- Va por la cuenta con menos fortaleza que no haya caido y no tenga doble factor. Si hay empate, por la
  mas importante.
- Si la cuenta tenia bloqueo, se gasta y no pasa nada. Si no, baja 1 de fortaleza.
- Si todas las que quedan tienen doble factor, el ataque falla.
- 3 segundos antes se marca la cuenta con "⚠ Objetivo" para que el jugador pueda reaccionar, y cuando
  ataca la tarjeta tiembla y sale un mensaje abajo.

## Probamos que se pueda ganar

Algunas jugadas a mano:

| Jugada | Ataques (12, 24, 36, 48) | Resultado |
|---|---|---|
| No hacer nada | cae correo, cae radio, notas 2→1, cae notas | 3 caidas, pierde |
| Doble factor en radio y biblioteca + bloqueo en correo | se gasta el bloqueo, cae correo, notas 2→1, cae notas | 2 caidas, pierde |
| Doble factor en correo y notas + bloqueo en biblioteca | cae radio, se gasta el bloqueo, biblioteca 3→2, 2→1 | 1 caida, gana |
| Doble factor en correo + reforzar notas y biblioteca | cae radio, notas 4→3, 3→2, 2→1 | 1 caida, gana |
| Doble factor en correo y notas + bloqueo en radio | se gasta el bloqueo, cae radio, biblioteca 3→2, 2→1 | 1 caida, gana |

Tambien hicimos un script que prueba todas las combinaciones posibles al inicio (192): ganan 94, o sea
mas o menos la mitad. Casi todas las que ganan protegen el correo. Hay 8 que sacrifican el correo y aun
asi ganan; en ese caso el mensaje final avisa que cayo una cuenta critica.

## Mensaje final

- Si gana: "¡Resististe el asedio! Protegiste primero las cuentas importantes..."
- Si gana pero cayo el correo o las notas: avisa que lo mejor era sacrificar la radio.
- Si pierde: "Cayeron N cuentas" y la pista de poner doble factor primero en las cuentas criticas.

Despues de Continuar se llama `completarDesafioFinal` y `terminarMundo()`.

## Notas para programarlo

- El tiempo se calcula con `performance.now()`, no contando ticks.
- No dibujamos el reloj del mundo (eso lo hace el nucleo), solo "Ataque N de 4 en N s".
- `detener()` tiene que parar el intervalo y desactivar los botones.
