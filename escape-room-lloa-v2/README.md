# Misión Lloa: Yaku Kamachikkuna · Edición Juegos

Esta edición transforma cada reto en un juego (puzzle del canal, memorama, clasificación rápida, laboratorio virtual, construcción del reservorio, preguntas relámpago y radio). La información de los documentos se descubre jugando, no leyendo. Guarda su progreso por separado de la edición clásica (`../escape-room-lloa`).

Escape room educativo e interdisciplinario para bachillerato. Está ambientado en Lloa (Pichincha, Ecuador). El canal principal está bloqueado y los guardianes de la quinua deben superar cinco misiones (Historia, Biología, Física, Matemáticas, y Emprendimiento y Gestión) y un reto de Inglés. Al final, deciden el futuro del canal: rehabilitarlo, repartir el agua por turnos o combinar ambas ideas.

## Cómo ejecutar el juego

1. Descarguen la carpeta `escape-room-lloa` completa.
2. Hagan doble clic en `index.html`. Se abre en el navegador (Chrome, Edge o Firefox).

No necesita internet, servidor ni base de datos. Con internet, se cargan las tipografías de Google Fonts. Sin internet, se usan las tipografías del sistema.

## Estructura

```
escape-room-lloa/
├── index.html                 página principal
├── css/styles.css             diseño (colores al inicio del archivo)
├── js/missions.js             TODO el contenido: diálogos, preguntas, respuestas, pistas
├── js/game.js                 funcionamiento del juego (no hace falta tocarlo)
├── assets/backgrounds/        paisaje de Lloa
├── assets/characters/         Killa y Rumi
├── assets/images/             icono
├── assets/audio/              aquí va el audio del reto de inglés
└── tests/verificar-contenido.js   revisa que missions.js no tenga errores
```

## Cómo modificar las preguntas

Todo está en `js/missions.js`. Cada misión tiene `retos`, y cada reto tiene `preguntas`. Ejemplo de una pregunta de opción múltiple:

```js
{
  tipo: 'opcion',
  enunciado: '¿Cuál es…?',
  opciones: [
    { texto: 'Respuesta correcta', correcta: true },
    { texto: 'Respuesta incorrecta', porque: 'Explicación que verá el estudiante si se equivoca.' },
  ],
  pista: 'Ayuda que aparece al pulsar «Pedir una pista».',
  explicacion: 'Mensaje que aparece al acertar.',
},
```

Todos los tipos de juego (`canal`, `memorama`, `rapido`, `reservorio`, `relampago`, `prediccion`, `limpiar`, `pendiente`, `altitud`, `laboratorio`, `tanque`, `dividir`, `codigo` y las preguntas clásicas) se explican al principio de `missions.js`.

Después de editar, si tienen Node.js instalado, pueden revisar el contenido con:

```
node tests/verificar-contenido.js
```

Si cambian el número o el orden de las preguntas, pulsen **Reiniciar** en el juego para empezar con el progreso limpio.

## Cómo modificar los diálogos

También están en `js/missions.js`:

- `DIALOGOS.apertura`: la presentación de Killa y Rumi.
- `dialogoInicio` y `dialogoFinal`: lo que se dice al empezar y al terminar cada misión.
- `DECISION.cierre`: el mensaje final de agradecimiento.

Cada línea tiene la forma `{ quien: 'killa', texto: '…' }`. Los personajes válidos son `killa` y `rumi`.

## Cómo cambiar las imágenes

- **Personajes:** guarden la nueva imagen (PNG, JPG o SVG) en `assets/characters/`. Luego cambien la ruta `imagen` en `PERSONAJES`, al inicio de `js/missions.js`.
- **Paisaje:** guarden la imagen en `assets/backgrounds/`. Después reemplacen `assets/backgrounds/lloa.svg` por la nueva ruta en `js/game.js` (búsquenla con Ctrl+F) y en `css/styles.css` (sección «5. DIÁLOGO»).
- **Colores:** cámbienlos al inicio de `css/styles.css`. Cada misión tiene su propio `color` en `missions.js`.

## Cómo incorporar el audio de inglés

1. Graben el mensaje en inglés. El texto está en `MISION_INGLES`, en el campo `texto` de `js/missions.js`.
2. Guarden el archivo como `assets/audio/mensaje-andes.mp3`.
3. En `js/missions.js`, cambien `archivo: ''` por `archivo: 'assets/audio/mensaje-andes.mp3'`.

Mientras no haya un audio, el navegador lee el texto en voz alta con una voz en inglés.

## Cómo reiniciar el progreso

El progreso se guarda solo en el navegador (localStorage), así que no se pierde al actualizar la página. Hay dos formas de borrarlo:

- Pulsar **Reiniciar** en la barra superior.
- Pulsar **Nueva partida** en la pantalla de inicio.

## Cómo se juega

- Las misiones se desbloquean en orden. No se puede saltar ninguna.
- Cada error muestra una explicación sin revelar la respuesta. Las pistas son opcionales y se cuentan en el resumen final.
- Cada misión entrega una clave y una evidencia que se guardan en la **Mochila**.
- En la decisión final, eligen una alternativa, marcan al menos 3 evidencias y escriben una justificación de al menos 20 palabras. El resumen final se puede imprimir o guardar como PDF para entregarlo al docente.

## Créditos del contenido

Contenido basado en las fichas e informes del Grupo 2, 2.º BGU "A" de la Unidad Educativa Franciscana "San Andrés Quitumbe": Jhon Ambato, Alison Ramírez y Derik Sinche. Las fuentes de cada dato se indican en los archivos de cada reto.
