# Tabla compartida con Firebase (gratis)

1. Entra a https://console.firebase.google.com con una cuenta de Google.
2. **Crear un proyecto** → nombre `guardianes-digitales` → desactiva Google Analytics → **Crear**.
3. Menú izquierdo: **Compilación (Build) → Realtime Database → Crear base de datos**.
   - Ubicación: la que sugiera.
   - Modo: **Empezar en modo de prueba**. → **Habilitar**.
4. Arriba, en la pestaña **Datos**, copia la dirección que empieza con `https://` y termina en `firebaseio.com` o `firebasedatabase.app`.
5. Pestaña **Reglas**: reemplaza todo por esto y pulsa **Publicar** (así no caduca a los 30 días):
   ```
   { "rules": { ".read": true, ".write": true } }
   ```
6. En `core/config.js` agrega (o cambia) esta línea con TU dirección, sin barra al final:
   ```js
   export const URL_FIREBASE = "https://TU-PROYECTO-default-rtdb.firebaseio.com";
   ```
7. Guarda, haz commit, sube y mezcla (merge) a la rama que publica GitHub Pages.

Seguridad: la dirección queda visible en el repositorio público. Es un juego escolar sin datos personales (solo nombre y salón);
si algún día quieres más protección, se puede añadir autenticación.
