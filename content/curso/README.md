# Esquema de bloques (`modulo-*.json`)

Cada lección tiene `bloques`. Los de contenido: `texto` (`md`), `reto` (`enunciado`, `accion`), `calculadora` (`id`).
Ejercicios (el alumno los repite al final de la lección hasta acertarlos; `aciertos` cuenta los acertados a la primera). Todos llevan `explicacion`:

- `quiz`: `pregunta`, `opciones[]`, `correcta` (índice).
- `vf`: `afirmacion`, `correcta` (true/false).
- `huecos`: `frase` con `___` en el hueco, `opciones[]`, `correcta` (índice).
- `ordenar`: `enunciado`, `pasos[]` en el orden CORRECTO (la app los baraja).
- `parejas`: `enunciado`, `pares` de 3 a 5 `["concepto","definición"]` (la app baraja la derecha).
- `numero`: `pregunta`, `respuesta`, `tolerancia` (0 = exacto), `unidad` opcional. Acepta `3,5` y `1.200`.

Duración mostrada: `minutosReales` (palabras/180 + 0,5 min por ejercicio, 1 min `numero` y `ordenar`); `minutos` del JSON ya no se usa. Ejemplo con los 6 tipos: `_ejemplo-motor.json` (no está en el índice).
