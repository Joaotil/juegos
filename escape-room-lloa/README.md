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

| # | Pantalla / misión | Mecánicas | Fuente |
|---|---|---|---|
| — | Inicio, registro del equipo, introducción y personajes | — | Guion |
| 1 | **Historia** · El legado del agua | Clasificar fuentes A/B, permanencias y cambios, sello de 4 preguntas | Ficha de Historia |
| 2 | **Biología** · La vida en los Andes | Relacionar necesidades y funciones, ficha científica, ordenar la cadena causa-efecto | Ficha 001 (Castro-Albán et al., 2023) y guion |
| 3 | **Física** · La fuerza que mueve el agua | Candados numéricos F = m·g y a = F/m, comparación de ensayos | Informe de Física (4 ensayos reales) |
| 4 | **Matemáticas** · El tiempo del agua | 10 compuertas: las 10 preguntas originales del Quizizz | Quizizz |
| 5 | **Emprendimiento y Gestión** · Una solución para todos | Matriz de viabilidad (totales) y 4 preguntas para la sala | Matriz de viabilidad |
| 6 | **Inglés** · The last clue | Comprensión lectora y 4 Key Ideas | Guion y documento de Inglés |
| ★ | **Decisión final** | Elegir alternativa, armar la justificación con evidencias, redactarla | Guion y matriz |
| — | Desenlace y victoria | Resumen, reconocimiento al equipo y estadísticas | Guion |

Cada misión desbloquea la siguiente en el mapa. Hay pistas por etapa (botón **Pista**).

## Estructura

```
escape-room-lloa/
├── index.html          Pantallas y estructura
├── css/styles.css      Estilos, animaciones y diseño responsive
├── js/data.js          TODO el contenido: diálogos, preguntas, respuestas y pistas
├── js/art.js           Ilustraciones SVG generadas por código (paisajes, personajes, mapa)
├── js/game.js          Motor: pantallas, diálogos, desafíos, progreso, sonido
└── assets/fonts/       Tipografías Fraunces y Nunito (SIL Open Font License)
```

No hay carpetas de imágenes ni sonidos porque todo se dibuja con SVG y se sintetiza con Web Audio:
así el juego funciona sin conexión y no tiene recursos rotos.

## Cómo editar el contenido

Todo el texto está en `js/data.js`:

- **Diálogos:** listas `[hablante, texto]`. Los hablantes son `narr`, `killa`, `inti`, `sisa`, `yaku`, `visit` y `act` (acotación).
- **Preguntas (`quiz`):** `answer` es el índice de la opción correcta (0 = A). Si hay varias respuestas, es una lista, por ejemplo `[0, 3]`. Con `type: 'fill'` es una frase para completar con `___`.
- **Clasificar o relacionar (`sort` / `match`):** cada tarjeta indica su grupo en `bin`.
- **Ordenar (`order`):** escribe los pasos ya en el orden correcto; el juego los mezcla.
- **Candado numérico (`numeric`):** las celdas `{ID}` se convierten en casillas, con su `answer` y tolerancia `tol`.
- **Pistas:** lista `hints` de cada etapa.

## Notas sobre el contenido

- **Física:** en el informe, la «fuerza» registrada es el peso de cada recipiente (P = m·g). Por eso la aceleración sale ≈ 9,8 m/s² en los cuatro ensayos. El juego lo explica en la última pregunta de la misión.
- **Matriz de viabilidad:** el PDF no nombra las ideas A, B y C. Se tomaron en el orden del guion: A Mingas periódicas, B Servicio especializado y C Equipo comunitario permanente. Las mingas periódicas (10 puntos) son el servicio comunitario de mantenimiento.
- **Biología:** las preguntas se crearon a partir del guion y de la ficha 001.
- **Quizizz:** las capturas no marcaban las respuestas correctas, así que se resolvieron según el contenido. Conviene que el docente las revise en `data.js`.
