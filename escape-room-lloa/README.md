# Yaku Ñan: El secreto de las acequias

**Escape room educativo · Misión Lloa — Guardianes de la Quinua**
3.º de Bachillerato General Unificado · Lloa, Pichincha, Ecuador

La acequia de Lloa está obstruida y el agua ya no llega a los campos de quinua. El equipo
(«el Visitante») ayuda a Killa, Inti, Sisa y Yaku, la gota de agua, a superar seis misiones
interdisciplinarias, reunir seis evidencias y justificar la decisión final:
**seleccionar el servicio comunitario de mantenimiento**.

## Cómo jugar

1. Abre `index.html` con doble clic en cualquier navegador moderno (Chrome, Edge, Firefox o Safari).
2. No necesita internet ni servidor: las tipografías, las ilustraciones (SVG) y los sonidos (Web Audio) están incluidos.
3. El progreso se guarda automáticamente en el navegador (`localStorage`). Para empezar de cero usa **Pausa → Reiniciar partida**.

Controles: ratón, pantalla táctil o teclado (Tab, Enter y Espacio; Esc abre la pausa).

## Recorrido

1. Pantalla de inicio con los personajes.
2. Los personajes se presentan y Killa (personaje principal) explica el problema. Cada vez que alguien habla, aparece de cuerpo entero y animado.
3. Mapa de la acequia: cada zona se desbloquea al superar la anterior.
4. Seis misiones, todas con juegos:

| # | Misión | Juegos |
|---|---|---|
| 1 | Historia · El legado del agua | Memoria del cronista · Deslizar tarjetas (sigue viva / problema nuevo) · Candado de 4 dígitos con acertijos |
| 2 | Biología · La vida en los Andes | Haz crecer la quinua · Encuentra las 4 diferencias (lupa) · Dominó de causa y efecto |
| 3 | Física · La fuerza que mueve el agua | Carga el carrito (teclado, F = m·g) · Carrera de carritos (a = F/m) · Acelerómetro |
| 4 | Matemáticas · El tiempo del agua | Limpia la acequia: las 10 preguntas del Quizizz retiran 10 obstáculos · El depósito (Q = V / t, del guion) |
| 5 | Emprendimiento · Una solución para todos | Tesoro de la matriz (contar monedas y podio) · Ruleta con las 4 preguntas de la sala |
| 6 | Inglés · The last clue | Sopa de letras · Completar el mensaje secreto · 4 Key Ideas |

5. Decisión final: elegir la alternativa y justificarla escogiendo evidencias (con datos trampa).
6. Victoria con los personajes celebrando, resumen y estadísticas.

## Modo revisión (para el docente)

Abre `revision.html` (o `index.html#revision`). Todo queda desbloqueado, cada juego muestra la **clave de respuestas** y un botón **Resolver etapa**. Su progreso se guarda aparte y no afecta la partida normal.

## Estructura

```
escape-room-lloa/
├── index.html          Pantallas y estructura
├── revision.html       Abre el juego en modo revisión
├── css/styles.css      Estilos, animaciones y diseño responsive
├── js/data.js          TODO el contenido: diálogos, preguntas, respuestas y pistas
├── js/art.js           Ilustraciones SVG generadas por código (paisajes, personajes, mapa)
├── js/game.js          Motor: pantallas, diálogos, desafíos, progreso, sonido
├── assets/fonts/       Tipografías Fraunces y Nunito (SIL Open Font License)
└── assets/sounds/      Voces grabadas: narr/ (9), yaku/ (18), sisa/ (28) y killa/ (11), en .mp3
```

Las ilustraciones se dibujan con SVG y la música y los efectos se sintetizan con Web Audio. Las voces del Narrador, Yaku, Sisa y Killa son grabaciones: cada línea con audio lleva su nombre como tercer elemento del diálogo en `data.js` (por ejemplo `'narr-02'`, `'yaku-05'` o `'sisa-12'`), y el archivo está en `assets/sounds/<personaje>/`.

## Cómo editar el contenido

Todo el texto está en `js/data.js`:

- **Diálogos:** listas `[hablante, texto]`. Hablantes: `killa`, `inti`, `sisa`, `yaku`, `narr`.
- **Juegos:** cada etapa tiene un `type` (memory, swipe, dial, grow, spot, order, keypad, race, canal, coins, wheel, words, cloze, match). El formato de cada uno está explicado al inicio de `data.js`.
- **Preguntas (`canal`, `wheel`):** `answer` es el índice de la opción correcta (0 = A); si son dos, una lista como `[0, 3]`. `type: 'fill'` completa una frase con `___`; `type: 'number'` se responde con teclado (`answer`, `unit`).
- **Relacionar (`match`):** cada tarjeta indica su grupo en `bin`.
- **Ordenar (`order`):** escribe los pasos ya en el orden correcto; el juego los mezcla.
- **Candado (`dial`):** `code` es la clave y `clues` los acertijos de cada dígito.
- **Pistas:** lista `hints` de cada etapa.

## Notas sobre el contenido

- **Física:** en el informe, la «fuerza» registrada es el peso de cada recipiente (P = m·g). Por eso la aceleración sale ≈ 9,8 m/s² en los cuatro ensayos. El juego lo explica al abrir el acelerómetro. La carrera 2 usa 5,88 N (el doble de 2,94 N) para comparar fuerzas con la misma masa.
- **Matriz de viabilidad:** el PDF no nombra las ideas A, B y C. Se tomaron en el orden del guion: A Mingas periódicas, B Servicio especializado y C Equipo comunitario permanente. Las mingas periódicas (10 puntos) son el servicio comunitario de mantenimiento.
- **Biología:** los juegos se crearon a partir del guion y de la ficha 001.
- **Quizizz:** las capturas no marcaban las respuestas correctas, así que se resolvieron según el contenido. Conviene que el docente las revise en `data.js`.
