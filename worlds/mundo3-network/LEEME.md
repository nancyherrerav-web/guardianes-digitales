# Mundo 3: Network Defense

## Descripción breve
Minijuego educativo de ciberseguridad para **Guardianes Digitales**. El jugador defiende la red de «Pizzería Nexo» en **5 minutos (300 segundos)**: 2 misiones (3 retos cada una, sorteados de un banco de 6) y un desafío final.

## Archivos incluidos
- `index.js`: módulo principal (`iniciar` y `detener`) con las dos misiones y el desafío final.
- `retos.json`: 12 retos (6 por misión). Tipos: `ubicar` (misión 1), `parche`, `elegir` y `ordenar` (misión 2).
- `amenazas.json`: presupuesto, defensas con costo y las 3 oleadas del desafío final.
- `diagrama.svg`: mapa de la red de la pizzería (zonas Z1 a Z6).
- `mundo3.css`: estilos con prefijo `.m3-`.
- `test.html`: página de prueba conectada a `dev/mock-core.js`.

## Cómo está armado
- **Misión 1 (Mapa de la red):** 3 retos de 6. Se elige una defensa y se toca la zona del mapa. Es correcto solo si lo colocado coincide con la solución.
- **Misión 2 (Parches y copias):** 1 reto de cada grupo (parches, copias 3-2-1, recuperación de ransomware), sorteado entre 2 variantes.
- **Desafío final (Ola de ataques):** 3 oleadas con presupuesto de 8 puntos por oleada.

## Cómo probarlo
1. Abrir la carpeta del proyecto (`guardianes-digitales`) en **Visual Studio Code**.
2. Clic derecho sobre `worlds/mundo3-network/test.html` y elegir **Open with Live Server**.
3. Verificar la partida perfecta (1 650 pts), una con errores y pistas, y una dejando acabar el tiempo.

## Condición para superar el desafío final
> **Ola de ataques:** se supera si el jugador resiste al menos **2 de las 3 oleadas** (USB infectado, correo con adjunto y ransomware). Antes de cada oleada reparte un presupuesto de **8 puntos** entre defensas con costo (2 a 4 puntos cada una), sin poder comprarlas todas. Una oleada se resiste si **al menos una** de las defensas elegidas la frena según `amenazas.json`.
