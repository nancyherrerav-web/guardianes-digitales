// Contraseñas comunes para el evaluador.
// Van en minusculas y sin tildes ni numeros al final, el evaluador limpia la contraseña
// antes de buscarla (P4$$w0rd! -> password)

export const CONTRASENAS_COMUNES = [
  // Números y secuencias
  "123456", "1234567", "12345678", "123456789", "1234567890", "111111", "000000",
  "123123", "654321", "121212", "112233", "987654321", "abc123", "a1b2c3",
  // Teclado
  "qwerty", "qwertyuiop", "asdfgh", "asdfghjkl", "zxcvbnm", "1q2w3e4r", "1qaz2wsx", "qazwsx",
  // Palabras de contraseña
  "password", "contrasena", "clave", "miclave", "secreto", "admin", "administrador",
  "usuario", "acceso", "login", "letmein", "welcome", "bienvenido", "master", "root",
  // Frases típicas
  "iloveyou", "teamo", "tequiero", "amor", "miamor", "amorcito", "tesoro", "princesa",
  "princeso", "bebe", "familia", "amigos", "mejoramiga", "corazon",
  // Saludos
  "hola", "holahola", "hello", "holamundo",
  // Deportes y clubes muy usados
  "futbol", "football", "soccer", "alianza", "universitario", "cristal", "barcelona",
  "realmadrid", "messi", "ronaldo", "campeon", "golazo",
  // Juegos, series y personajes
  "minecraft", "roblox", "fortnite", "pokemon", "pikachu", "naruto", "goku", "batman",
  "superman", "spiderman", "dragon", "shadow", "monkey",
  // Lugares y cosas
  "peru", "lima", "colegio", "escuela", "chocolate", "mariposa", "estrella", "sol",
  "luna", "michi", "gatito", "perrito", "sunshine",
  // Del propio juego (los atacantes prueban el nombre del sitio)
  "nexo", "ciudadnexo", "guardian", "guardianes",
];
