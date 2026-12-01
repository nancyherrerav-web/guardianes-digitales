# Reglas del evaluador

El evaluador (`evaluador.js`) revisa las contraseñas que escribe el jugador en la mision 2.
Todo se hace en el navegador, no se manda nada a internet.

## Motivos de rechazo

- `comun`: esta en la lista de `comunes.js` (97 contraseñas). Antes de buscarla se pasa a minusculas,
  se quitan tildes, se deshace el disfraz (4=a, @=a, 3=e, 1=i, 0=o, $=s, 5=s, 7=t) y se quitan los numeros
  o simbolos del inicio y del final. Asi `P4$$w0rd!` tambien sale como comun.
- `datos`: tiene un dato del perfil del personaje (nombre, año, mascota, colegio), aunque este disfrazado
  (`V@l3r1a`). Los nombres de 4 letras o menos como Leo o Toby solo cuentan si estan sueltos, porque si no
  `camaleon` salia como dato personal.
- `anio`: tiene un año 19xx o 20xx, aunque no sea del perfil.
- `patron`: 4 caracteres seguidos del teclado o del abecedario (qwer, 1234, abcd, 1q2w, tambien al reves),
  un caracter 3 veces seguidas (aaa) o una palabra repetida (rocky-rocky).
- `corta`: menos de 14 caracteres y no es frase.
- `variedad`: no es frase y usa menos de 3 tipos de caracteres (minusculas, mayusculas, numeros, simbolos).
- `repetida`: es igual a la de la otra cuenta, o igual si le quitas numeros y simbolos (frase1 y frase2).

Una **frase** es de 4 palabras distintas o mas, de 3 letras minimo, separadas con espacio, guion, punto o
con mayusculas (`LaSopaFriaBrillaDeNoche`). A las frases no les pedimos simbolos porque ya son largas.

## Niveles

| Nivel | Nombre | Cuando |
|---|---|---|
| 0 | Muy debil | vacia, comun o menos de 8 caracteres |
| 1 | Debil | datos personales, año, patron, repetida o corta |
| 2 | Media | larga pero con poca variedad |
| 3 | Fuerte | 14+ caracteres con 3 tipos, o frase de 4 palabras |
| 4 | Muy fuerte | frase de 5 palabras o de 20+ caracteres, o 18+ caracteres con 3 tipos |

En la mision 2 el correo pide nivel 4 (con el correo se recuperan las demas cuentas) y el banco nivel 3.
Ademas no pueden ser iguales.

## Algunos ejemplos que probamos

| Contraseña | Nivel | Motivos |
|---|---|---|
| nube-taladro-limon-faro | 4 | ninguno |
| Gt8#vLq2!zR9wK | 3 | ninguno |
| P4$$w0rd! | 0 | comun, corta |
| abcdefghijk12345 | 1 | patron, variedad |
| Joaquin2009Nexo!! | 1 | datos |
| x7#Qm2 | 0 | corta |
| toby-cohete-nube-sal (perfil de Nadia) | 1 | datos |

Para usarlo:

```js
const r = evaluar(texto, { perfil: reto.perfil, otras: [laOtraContrasena] });
if (cumpleNivel(r, cuenta.nivelMinimo)) { ... }
```
