# Guardianes del Agua · El Agua de Lloa

Escape room educativo interdisciplinario para **3.º de Bachillerato General Unificado**.

- **Proyecto:** Misión Lloa: Yaku Kamachikkuna.
- **Lugar:** Lloa, Pichincha, Ecuador.
- **Cultivo:** mashua.
- **Reto final:** justificar criterios equitativos para asignar los turnos de riego.

## Cómo abrirlo

1. Abre la carpeta `escape-room-lloa`.
2. Haz doble clic en `index.html`.

Funciona en cualquier navegador moderno (Chrome, Edge, Firefox, Safari). No necesita internet, servidor ni instalación.

El progreso se guarda solo en el navegador (LocalStorage). Si recargas la página, aparece el botón **Continuar aventura**.

## Estructura del juego

| Etapa | Asignatura | Recompensa | Mecánicas |
|---|---|---|---|
| Introducción | — | — | Diálogos con los personajes |
| Misión 1 · La acequia de los antepasados | Historia | Llave del Orden | Encontrar objetos en el paisaje, ordenar el recorrido del agua, abrir las compuertas por turnos, relacionar el glosario, pregunta clave |
| Misión 2 · Mutaciones de la mashua | Biología | Llave de la Vida | Completar palabras, memoria de términos (cartas), relacionar tipos de mutación, clasificar diversidad arrastrando tarjetas, pregunta clave |
| Misión 3 · La fuerza del carrito | Física | Llave de la Fuerza | Dinamómetro, cálculo con los datos del experimento, simulador F = m · a, pregunta clave |
| Misión 4 · El tiempo justo | Matemáticas | Llave del Tiempo Justo | Candado numérico, caudal y volumen, tabla de turnos proporcional, pregunta clave |
| Misión 5 · Una solución para todos | Emprendimiento | Sello del Acuerdo | Clasificar bienes y servicios, matriz de necesidades, matriz de viabilidad, pregunta clave |
| Misión 6 · Las órdenes de Killa | Inglés | Llave de la Palabra | Order 1 (The Keys), orden de la fuerza, memoria de vocabulario, Turns Challenge |
| Final · El cofre del agua | Todas | — | Acertijo en inglés, 5 casos de la asamblea (decisión + justificación), acta firmada con criterios equitativos |

**Puntuación:**
- Cada reto vale 100 puntos.
- Cada intento fallido resta 20 y cada pista resta 15.
- El mínimo por reto es 40 puntos.
- Las reglas se cambian en `SCORING`, dentro de `js/game.js`.

## Cómo editar

Todo el contenido está en **`js/missions.js`**: personajes, diálogos, preguntas, respuestas, pistas, casos y criterios del acta. No hace falta tocar la lógica para:

- **Cambiar un texto o una pista:** edita la cadena correspondiente.
- **Cambiar la respuesta correcta de una pregunta:** mueve `correct: true` a otra opción. Las opciones se barajan solas en cada partida.
- **Añadir un reto a una misión:** copia un objeto de `steps` y cambia su `type`. Los tipos disponibles se describen al inicio del archivo: `choice`, `match`, `order`, `sort`, `fill`, `hotspots`, `numeric`, `cart`, `turns` y `matrix`.
- **Añadir un diálogo:** añade un paso `{ type: 'dialogue', lines: [{ who: 'killa', text: '…' }] }`. Los valores posibles de `who` son `nicolas`, `killa`, `lucia`, `oscar` y `all`.
- **Cambiar el escenario de una misión:** cambia `scene`. Los escenarios disponibles son `valle`, `acequia`, `chacra`, `camino`, `tanque`, `casa` y `cofre`.

### Archivos

```
escape-room-lloa/
├── index.html          Estructura de la página
├── css/styles.css      Diseño, paleta andina, animaciones y versión móvil
├── js/missions.js      ← CONTENIDO editable (misiones, diálogos, respuestas)
├── js/game.js          Estado, puntuación, cronómetro y guardado
├── js/ui.js            Diálogos animados, HUD, recompensas y efectos
├── js/challenges.js    Un renderizador por cada tipo de reto
├── js/scene.js         Paisajes SVG de Lloa (montañas, nubes, canales, mashua)
├── js/characters.js    Retratos y personajes de cuerpo entero (SVG) animados
├── js/voice.js         Voces de los personajes (síntesis de voz del navegador)
├── js/audio.js         Sonidos sintetizados (sin archivos externos)
├── js/main.js          Flujo: bienvenida → mapa → misiones → final → resultados
├── audio/              Audios grabados de los personajes (MP3)
├── assets/             Carpeta para imágenes o audios propios (opcional)
└── tests/recorrido.js  Prueba automática que juega todo el juego
```

Todo está dibujado con SVG y CSS, y los sonidos se generan con Web Audio. Por eso el juego no depende de ningún archivo ni servicio externo. Para usar tus propias imágenes o sonidos, colócalos en `assets/` y reemplaza la función correspondiente en `scene.js`, `characters.js` o `audio.js`.

## Controles

- **Continuar / Enter / Espacio:** avanzan los diálogos. Un clic durante la animación muestra el texto completo.
- **Pausa o tecla Esc:** detiene el cronómetro y permite reanudar, volver al inicio o reiniciar.
- **Sonido:** activa o silencia el ambiente, los efectos y las voces.
- **🔊 Escuchar otra vez:** repite lo que dice el personaje del reto.

**Audios grabados:** van en `audio/<personaje>/` en formato MP3. Para usar uno, agrega `audio: 'audio/…/archivo.mp3'` a la línea del diálogo en `js/missions.js`. Si el archivo falta o no carga, se usa la voz sintetizada.

**Voces:** los personajes hablan con la síntesis de voz del navegador. Cada uno tiene su propio tono. La voz exacta depende de las voces instaladas en el equipo; Chrome y Edge suelen tener más voces en español.
- **💡 Pista:** muestra ayudas progresivas (restan puntos).

El juego respeta la preferencia del sistema "reducir movimiento".

## Prueba automática

Requiere Node.js y Playwright (`npm i playwright`):

```
node tests/recorrido.js            # escritorio 1440×900
node tests/recorrido.js capturas 390 844   # móvil
```

La prueba juega las 5 misiones y el final, y luego comprueba:
- que el juego llega a la pantalla de resultados con las 5 recompensas;
- que el progreso se guarda;
- que no hay errores en la consola.

## Fuentes del contenido

- Guion del escape room: personajes, diálogos y preguntas clave.
- Investigaciones de Historia (construcciones incas), Biología (mutaciones y diversidad de la mashua), Física (segunda ley de Newton, dinamómetro e informe del experimento con galones) y Matemáticas (sistemas de riego en Lloa y cuestionario).
- Cuaderno ABP y matriz de viabilidad de Emprendimiento.
- Órdenes de Killa en inglés.

Los datos de parcelas, familias y turnos de los ejercicios son **hipotéticos**, como indican los documentos de Matemáticas. No son registros oficiales de las juntas de riego de Lloa.
