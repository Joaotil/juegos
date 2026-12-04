/* =====================================================================
   CONTENIDO DEL JUEGO — Guardianes del Agua: El Agua de Lloa
   ---------------------------------------------------------------------
   Este archivo contiene SOLO contenido (personajes, diálogos, misiones,
   preguntas). Para cambiar textos, respuestas o pistas, edita aquí.
   La lógica está en game.js, challenges.js y main.js.

   Fuentes: guion del escape room, investigaciones de Historia, Biología,
   Física (2.ª ley de Newton, dinamómetro e informe del experimento),
   Matemáticas (riego en Lloa y cuestionario), Emprendimiento (cuaderno
   ABP y matriz de viabilidad) e Inglés (órdenes de Killa).

   Tipos de paso (step.type):
     dialogue  → { lines:[{who,text,lang?,audio?}] }  audio: ruta a un .mp3 grabado
                 (si falta o no carga, se usa la voz sintetizada)
     choice    → opción múltiple { prompt, options:[{text,correct,audio?}] }
                 (audio en una opción agrega un botón 🔊 para escucharla)
     match     → relacionar { pairs:[[izquierda, derecha]] }
     order     → ordenar { items:[en orden correcto] }
     sort      → clasificar { bins:[a,b], items:[{text,bin}] }
     fill      → completar { parts:[texto | {answer}], bank:[palabras extra] }
     hotspots  → encontrar en el escenario { targets:[{id,label,info}] }
     numeric   → resolver { problems:[{q,answer,tolerance,unit}] }
     cart      → simulador de fuerza { m, targetA, tolerance }
     gates     → compuertas por turnos { parcels:[nombres], rounds:[{time,label,targets}] }
     memory    → memoria de parejas { pairs:[[término, definición]] }
     turns     → tabla de turnos { totalMinutes, step, families:[...] }
     matrix    → matriz de viabilidad { criteria, solutions }
   Todos los pasos con reto aceptan: title, prompt, hints[], success[] (líneas
   que se dicen al acertar) y wrongTip (frase al fallar). Audios grabados
   opcionales: promptAudio (lee el prompt) y wrongAudio (lee el wrongTip).
   ===================================================================== */

window.GAME_DATA = {
  title: 'Guardianes del Agua',
  subtitle: 'El Agua de Lloa',
  project: 'Misión Lloa: Yaku Kamachikkuna',

  characters: {
    nicolas: { name: 'Nicolás', role: 'Narrador' },
    killa:   { name: 'Killa', role: 'Guía · vive en Lloa' },
    lucia:   { name: 'Lucía', role: 'Agricultora de mashua' },
    oscar:   { name: 'Don Óscar', role: 'Sabio de la comunidad' }
  },

  /* ---------------- INTRODUCCIÓN (guion) ---------------- */
  intro: [
    { who: 'nicolas', text: 'Guardianes del Agua. El Agua de Lloa.', audio: 'audio/nicolas/intro-titulo.mp3' },
    { who: 'nicolas', text: 'Lloa, parroquia rural al suroccidente de Quito, en Pichincha. Ríos, quebradas y vertientes bajan de la montaña… pero el agua no llega igual a todas las parcelas de mashua.' },
    { who: 'killa', text: 'Hola, soy Killa y vivo en Lloa. Nuestra comunidad enfrenta un problema: cada vez tenemos menos agua para regar nuestros cultivos.', audio: 'audio/killa/intro-hola.mp3' },
    { who: 'lucia', text: 'Mi familia no recibe suficiente agua durante su turno y nuestros cultivos se están secando.', audio: 'audio/lucia/intro-familia.mp3' },
    { who: 'oscar', text: 'Nuestros antepasados nos enseñaron a compartir el agua mediante acuerdos y turnos organizados.', audio: 'audio/oscar/intro-antepasados.mp3' },
    { who: 'killa', text: 'Nuestra misión es superar retos para encontrar una solución justa. ¿Están listos?', audio: 'audio/killa/intro-mision.mp3' }
  ],

  /* ---------------- MISIONES ---------------- */
  missions: [
    /* ===== MISIÓN 1 — HISTORIA ===== */
    {
      id: 'historia', number: 1, subject: 'Historia',
      title: 'La acequia de los antepasados',
      place: 'El canal de piedra',
      scene: 'acequia',
      reward: { id: 'orden', name: 'Llave del Orden', en: 'Key of Order', color: '#c98a3c' },
      steps: [
        { type: 'dialogue', lines: [
          { who: 'nicolas', text: 'Misión 1 — Historia. Atención con esta pista: en Lloa nuestros antepasados construyeron canales para llevar el agua a todos los cultivos, y para que no haya peleas, cada familia tenía su turno.', audio: 'audio/nicolas/mision1-historia.mp3' },
          { who: 'oscar', text: 'Nuestros antepasados utilizaban canales y sistemas de riego para distribuir el agua.', audio: 'audio/oscar/mision1-canales.mp3' },
          { who: 'oscar', text: 'Los pueblos andinos, y también los incas, levantaron canales, terrazas y reservorios para captar, conducir y repartir el agua. Busquen esas huellas en el paisaje.' }
        ]},
        {
          type: 'hotspots', title: 'Huellas de ingeniería andina',
          prompt: 'Explora el escenario y toca las 4 obras relacionadas con el manejo del agua.',
          targets: [
            { id: 'captacion', label: 'Captación', info: 'Punto donde se recoge el agua de un manantial o vertiente para conducirla.' },
            { id: 'canal', label: 'Canal de conducción', info: 'Con una pendiente controlada, el agua fluye por gravedad hacia los cultivos.' },
            { id: 'andenes', label: 'Andenes o terrazas', info: 'Plataformas escalonadas en laderas: amplían el cultivo, reducen la erosión y a veces se conectaban con canales.' },
            { id: 'muro', label: 'Muro de piedra', info: 'Piedras talladas y ajustadas, a veces sin mortero visible, con muros levemente inclinados hacia adentro para dar estabilidad.' }
          ],
          hints: ['Mira dónde nace el agua, por dónde corre y qué la sostiene.', 'Las terrazas están en la ladera de la izquierda; el muro sostiene el canal.']
        },
        {
          type: 'order', speaker: 'oscar', title: 'El recorrido del agua',
          prompt: 'Ordena cómo viaja el agua desde la fuente hasta las parcelas de mashua.',
          items: ['Fuente natural (vertiente)', 'Captación', 'Conducción por el canal', 'Canales secundarios y compuertas', 'Parcelas que riegan por turnos'],
          hints: ['Primero hay que recoger el agua de la fuente.', 'Fuente → captación → conducción → distribución → parcelas.'],
          success: [{ who: 'oscar', text: 'Así es: fuente, captación, conducción y distribución. Si un tramo falla, el agua no llega a todos.' }]
        },
        {
          type: 'gates', speaker: 'oscar', title: 'Las compuertas del turno',
          prompt: 'Así repartían el agua nuestros antepasados: por turnos acordados. Abre solo la compuerta de la familia a la que le toca y suelta el agua.',
          parcels: ['Lucía', 'Don Óscar', 'Killa'],
          rounds: [
            { time: '06:00 – 08:00', label: 'le toca a la familia de Don Óscar', targets: [1] },
            { time: '08:00 – 10:00', label: 'le toca a la familia de Lucía', targets: [0] },
            { time: '10:00 – 12:00', label: 'le toca a la familia de Killa', targets: [2] }
          ],
          hints: ['Mira el turno escrito arriba: solo esa compuerta debe quedar abierta.', 'Si abres otras compuertas, el agua se reparte mal y llegan los conflictos.'],
          success: [{ who: 'oscar', text: 'Eso es un turno organizado: cada familia sabe cuándo le llega el agua y nadie se queda sin regar.' }]
        },
        {
          type: 'match', speaker: 'oscar', title: 'Glosario del Tawantinsuyu',
          prompt: 'Relaciona cada construcción o término con su definición.',
          pairs: [
            ['Andén', 'Plataforma escalonada en una ladera para cultivar y controlar suelo y agua'],
            ['Qhapaq Ñan', 'Red de caminos andinos de más de 30.000 km que también atraviesa Ecuador'],
            ['Qollqa', 'Depósito para almacenar alimentos, herramientas y textiles'],
            ['Tambo', 'Lugar de descanso y abastecimiento a lo largo de una ruta'],
            ['Mit’a', 'Sistema de servicio laboral para realizar obras colectivas']
          ],
          hints: ['“Qollqa” suena a guardar; “Tambo” es para quienes viajan.', 'La mit’a organizaba el trabajo de muchas personas para construir.']
        },
        {
          type: 'choice', speaker: 'killa', key: true,
          title: 'La pregunta de Killa',
          prompt: '¿Cómo se organizaba el reparto del agua para evitar conflictos?',
          promptAudio: 'audio/killa/mision1-pregunta.mp3',
          options: [
            { text: 'Se compartía mediante acuerdos y turnos organizados.', correct: true },
            { text: 'La primera familia en llegar al canal se llevaba toda el agua.' },
            { text: 'Cada familia abría su propio canal sin consultar a nadie.' }
          ],
          hints: ['Recuerden lo que dijo Don Óscar al inicio de la aventura.'],
          wrongTip: '¿Recuerdan lo que dijo Don Óscar? ¿Cómo se organizaban para compartir el agua?',
          wrongAudio: 'audio/killa/mision1-pista.mp3',
          success: [{ who: 'killa', text: '¡Correcto! Se compartía mediante acuerdos y turnos organizados.', audio: 'audio/killa/mision1-correcto.mp3' }]
        }
      ]
    },

    /* ===== MISIÓN 2 — BIOLOGÍA ===== */
    {
      id: 'biologia', number: 2, subject: 'Biología',
      title: 'Mutaciones de la mashua',
      place: 'La chacra de mashua',
      scene: 'chacra',
      reward: { id: 'vida', name: 'Llave de la Vida', en: 'Key of Life', color: '#5f8f3e' },
      steps: [
        { type: 'dialogue', lines: [
          { who: 'nicolas', text: 'Misión 2 — Biología. Escuchen esta pista: la mashua puede cambiar por dentro, en su ADN, y esos cambios hacen que nazcan diferentes, más fuertes o de otro color.', audio: 'audio/nicolas/mision2-biologia.mp3' },
          { who: 'oscar', text: 'La mashua es un cultivo andino que puede presentar variaciones genéticas debido a las mutaciones.', audio: 'audio/oscar/mision2-mashua.mp3' },
          { who: 'lucia', text: 'En nuestras chacras hay mashuas de formas y colores distintos. Si se secan por falta de agua, también perdemos esa diversidad.' }
        ]},
        {
          type: 'fill', speaker: 'lucia', title: 'El código de la mashua',
          prompt: 'Completa la ficha científica. Toca una palabra y luego el espacio vacío.',
          parts: [
            'La mashua, cuyo nombre científico es ', { answer: 'Tropaeolum tuberosum' }, ', es un cultivo andino. El ',
            { answer: 'ADN' }, ' es la molécula que contiene la información hereditaria. Un ',
            { answer: 'gen' }, ' es una región del ADN con información funcional y un ',
            { answer: 'alelo' }, ' es una versión alternativa de un gen. Una ',
            { answer: 'mutación' }, ' es un cambio en la secuencia del ADN.'
          ],
          bank: ['clon', 'morfotipo', 'Solanum tuberosum'],
          hints: ['El nombre científico de la mashua empieza con “Tropaeolum”.', 'El alelo es una “versión” de un gen.']
        },
        {
          type: 'memory', speaker: 'lucia', title: 'Memoria del germoplasma',
          prompt: 'Mi abuela guarda semillas de muchas mashuas. ¡Ayúdame a recordar estas palabras de la investigación!',
          pairs: [
            ['Alelo', 'Una versión posible de una región genética'],
            ['Clon', 'Plantas de un mismo tubérculo con el mismo genotipo'],
            ['Germoplasma', 'Material genético que se conserva para investigar'],
            ['Erosión genética', 'Pérdida de diversidad hereditaria'],
            ['Morfotipo', 'Individuos que comparten rasgos que se observan'],
            ['Accesión', 'Muestra recolectada y conservada para estudio']
          ],
          hints: ['“Erosión” es pérdida; “germoplasma” es lo que se guarda en los bancos.']
        },
        {
          type: 'match', speaker: 'oscar', title: 'Tipos de mutación',
          prompt: 'Relaciona cada tipo de mutación con lo que ocurre en el ADN.',
          pairs: [
            ['Sustitución', 'Una base del ADN es reemplazada por otra'],
            ['Inserción', 'Se añaden una o más bases a la secuencia'],
            ['Deleción', 'Se pierden una o más bases'],
            ['Duplicación', 'Un segmento del ADN se copia o cambia de posición']
          ],
          hints: ['Insertar = añadir. Delete (en inglés) = borrar.']
        },
        {
          type: 'sort', speaker: 'lucia', title: '¿Lo vemos o está en el ADN?',
          prompt: 'Clasifica: ¿es diversidad morfológica (se observa) o diversidad genética (está en el material hereditario)?',
          bins: ['Diversidad morfológica', 'Diversidad genética'],
          items: [
            { text: 'Color de la piel y la pulpa del tubérculo', bin: 0 },
            { text: 'Forma cilíndrica, cónica o alargada', bin: 0 },
            { text: 'Pigmentación de hojas y flores', bin: 0 },
            { text: 'Diferentes alelos en una población', bin: 1 },
            { text: 'Marcadores ISSR polimórficos', bin: 1 },
            { text: 'Variantes en la secuencia del ADN', bin: 1 }
          ],
          hints: ['Si se puede ver con los ojos en el campo, es morfológica.', 'Los marcadores moleculares se estudian en el laboratorio: son genéticos.'],
          success: [{ who: 'oscar', text: 'Bien visto. Dos mashuas pueden parecerse y ser distintas por dentro. Ninguna variedad es mejor solo por su color: cada una sirve en su contexto.' }]
        },
        {
          type: 'choice', speaker: 'killa', key: true,
          title: 'La pregunta de Killa',
          prompt: '¿Qué son las mutaciones?',
          promptAudio: 'audio/killa/mision2-pregunta.mp3',
          options: [
            { text: 'Cambios en el ADN que pueden generar nuevas características en la mashua.', correct: true },
            { text: 'Plagas que atacan los tubérculos durante la cosecha.' },
            { text: 'Abonos que hacen crecer más rápido la planta.' }
          ],
          hints: ['Piensen en la pista de Nicolás: “la mashua puede cambiar por dentro, en su ADN”.'],
          wrongTip: 'Recuerden: las mutaciones producen cambios en la información genética. ¿Cómo se llaman esos cambios?',
          wrongAudio: 'audio/killa/mision2-pista.mp3',
          success: [
            { who: 'killa', text: '¡Muy bien! Son cambios en el ADN que pueden generar nuevas características en la mashua.', audio: 'audio/killa/mision2-correcto.mp3' },
            { who: 'oscar', text: 'Algunas mutaciones son neutras y no se notan. Por eso cuidamos todas las variedades en nuestras chacras.' }
          ]
        }
      ]
    },

    /* ===== MISIÓN 3 — FÍSICA ===== */
    {
      id: 'fisica', number: 3, subject: 'Física',
      title: 'La fuerza del carrito',
      place: 'El camino de los galones',
      scene: 'camino',
      reward: { id: 'fuerza', name: 'Llave de la Fuerza', en: 'Key of Force', color: '#4f86b0' },
      steps: [
        { type: 'dialogue', lines: [
          { who: 'nicolas', text: 'Misión 3 — Física. Pista importante: imaginen un carrito lleno de agua, pesa mucho. Si queremos que avance igual de rápido que uno vacío, vamos a tener que empujar con mucha más fuerza.', audio: 'audio/nicolas/mision3-fisica.mp3' },
          { who: 'lucia', text: 'Necesitamos transportar agua en un carrito, pero cuando está muy cargado cuesta más moverlo.', audio: 'audio/lucia/mision3-carrito.mp3' }
        ]},
        {
          type: 'choice', speaker: 'lucia',
          title: 'El instrumento del experimento',
          prompt: 'En el experimento jalamos una patineta con galones de agua usando una cuerda. ¿Con qué instrumento medimos la fuerza y en qué unidad?',
          options: [
            { text: 'Con un dinamómetro, en newtons (N).', correct: true },
            { text: 'Con una balanza, en kilogramos (kg).' },
            { text: 'Con un termómetro, en grados (°C).' }
          ],
          hints: ['La balanza mide masa (kg); la fuerza se mide en otra unidad del Sistema Internacional.'],
          wrongTip: 'Ojo: la masa (kg) no es lo mismo que la fuerza (N).',
          success: [{ who: 'lucia', text: 'El dinamómetro funciona con un resorte: se alarga según la fuerza aplicada (ley de Hooke, F = k · x).' }]
        },
        {
          type: 'numeric', speaker: 'nicolas', title: 'Bitácora del experimento',
          prompt: 'Estos son datos reales del informe del grupo. Calcula la aceleración con a = F ÷ m (usa punto o coma decimal).',
          problems: [
            { q: 'Ensayo 1: m = 6 kg, F = 51,45 N. ¿Cuánto vale a?', answer: 8.575, tolerance: 0.01, unit: 'm/s²' },
            { q: 'Ensayo 3: m = 18 kg, F = 82,32 N. ¿Cuánto vale a?', answer: 4.573, tolerance: 0.01, unit: 'm/s²' }
          ],
          hints: ['Divide la fuerza entre la masa: 51,45 ÷ 6.', 'Ensayo 3: 82,32 ÷ 18 ≈ 4,573.'],
          success: [{ who: 'nicolas', text: 'Al aumentar la masa de 6 kg a 18 kg, la aceleración bajó: la fuerza no aumentó en la misma proporción.' }]
        },
        {
          type: 'cart', speaker: 'lucia', title: 'Jala el carrito de Lucía',
          prompt: 'Con 2 galones (12 kg) jalamos con 36 N y el carrito acelera 3 m/s². Ahora lleva 4 galones (24 kg). Ajusta la fuerza neta para lograr la MISMA aceleración de 3 m/s² y presiona “Jalar”.',
          m: 24, targetA: 3, tolerance: 0.06, maxF: 120,
          hints: ['F = m · a. La masa se duplicó…', 'F = 24 kg × 3 m/s² = 72 N.'],
          success: [{ who: 'lucia', text: '¡Llegó entero hasta las parcelas! Con el doble de masa necesitamos el doble de fuerza.' }]
        },
        {
          type: 'choice', speaker: 'killa', key: true,
          title: 'La pregunta de Killa',
          prompt: 'Si un carrito tiene mayor masa y queremos lograr la misma aceleración, ¿necesitamos más fuerza o menos fuerza?',
          promptAudio: 'audio/killa/mision3-pregunta.mp3',
          options: [
            { text: 'Más fuerza.', correct: true },
            { text: 'Menos fuerza.' },
            { text: 'La misma fuerza; la masa no influye.' }
          ],
          hints: ['Acabas de comprobarlo con el carrito de 24 kg.'],
          wrongTip: 'Recuerden la segunda ley de Newton: a mayor masa, mayor fuerza para conseguir la misma aceleración.',
          wrongAudio: 'audio/killa/mision3-pista.mp3',
          success: [{ who: 'killa', text: '¡Correcto! Necesitamos aplicar más fuerza.', audio: 'audio/killa/mision3-correcto.mp3' }]
        }
      ]
    },

    /* ===== MISIÓN 4 — MATEMÁTICAS ===== */
    {
      id: 'matematicas', number: 4, subject: 'Matemáticas',
      title: 'El tiempo justo',
      place: 'El tanque de reserva',
      scene: 'tanque',
      reward: { id: 'tiempo', name: 'Llave del Tiempo Justo', en: 'Key of Fair Time', color: '#d8a93a' },
      steps: [
        { type: 'dialogue', lines: [
          { who: 'nicolas', text: 'Misión 4 — Matemáticas. Miren esta pista: si no organizamos los horarios, unas familias riegan mucho y otras casi nada. Necesitamos una forma de repartir el tiempo de manera justa para todos.', audio: 'audio/nicolas/mision4-matematicas.mp3' },
          { who: 'lucia', text: 'Mi familia recibe menos tiempo de riego y no alcanza a llenar su depósito.', audio: 'audio/lucia/mision4-deposito.mp3' },
          { who: 'killa', text: 'El tanque de reserva tiene un candado de tres números. Los cálculos de la junta abrirán el camino.' }
        ]},
        {
          type: 'numeric', speaker: 'killa', title: 'El candado del tanque', lock: true,
          prompt: 'Resuelve los tres problemas: cada resultado es un número del candado. (Datos hipotéticos para practicar.)',
          problems: [
            { q: 'Un sistema de riego organiza 10 turnos diarios durante 4 días. ¿Cuántos turnos se realizarán?', answer: 40, tolerance: 0, unit: 'turnos' },
            { q: '100 familias se distribuyen en 5 grupos iguales para recibir agua. ¿Cuántas familias hay en cada grupo?', answer: 20, tolerance: 0, unit: 'familias' },
            { q: 'Un depósito almacena 200 litros y se usan 50 litros para regar. ¿Cuánta agua queda?', answer: 150, tolerance: 0, unit: 'litros' }
          ],
          hints: ['Multiplicación, división y resta: 10 × 4, 100 ÷ 5, 200 − 50.']
        },
        {
          type: 'numeric', speaker: 'killa', title: 'Caudal y volumen',
          prompt: 'La comunidad reparte un caudal de 6 L/s en turnos de 2 horas. Usa V = Q × t (1 hora = 3.600 s; 1 m³ = 1.000 L).',
          problems: [
            { q: '¿Cuántos litros recibe una parcela en un turno de 2 horas?', answer: 43200, tolerance: 0, unit: 'L' },
            { q: '¿Cuántos metros cúbicos son?', answer: 43.2, tolerance: 0.01, unit: 'm³' }
          ],
          hints: ['2 horas = 7.200 segundos.', 'V = 6 × 7.200 = 43.200 L; divide entre 1.000 para obtener m³.'],
          success: [{ who: 'killa', text: 'Si cada uno de los tres turnos dura 2 horas, se distribuyen 129,6 m³ en total, siempre que el caudal se mantenga constante.' }]
        },
        {
          type: 'turns', speaker: 'lucia', title: 'La tabla de turnos',
          prompt: 'Hay 6 horas (360 minutos) de agua al día. Hasta hoy todas las familias recibían 90 minutos, sin importar el tamaño de su parcela. Reparte el tiempo en proporción a la superficie de cada parcela.',
          totalMinutes: 360, step: 15, start: 90,
          families: [
            { name: 'Familia de Lucía', area: 4000, note: '80 m × 50 m' },
            { name: 'Familia de Don Óscar', area: 3000, note: '60 m × 50 m' },
            { name: 'Familia de Killa', area: 3000, note: '75 m × 40 m' },
            { name: 'Vecinos del sector alto', area: 2000, note: '50 m × 40 m' }
          ],
          hints: ['Superficie total = 12.000 m². Porcentaje = (parte ÷ total) × 100.', 'Minutos = (área ÷ 12.000) × 360. Lucía: (4.000 ÷ 12.000) × 360 = 120 min.'],
          success: [{ who: 'lucia', text: '¡Ahora sí alcanzo a llenar el depósito! Y nadie recibe más de lo que le corresponde.' }]
        },
        {
          type: 'choice', speaker: 'killa', key: true,
          title: 'La pregunta de Killa',
          prompt: '¿Qué podemos utilizar para garantizar y calcular los turnos de riego de manera justa?',
          promptAudio: 'audio/killa/mision4-pregunta.mp3',
          options: [
            { text: 'Una tabla de turnos.', correct: true },
            { text: 'Un sorteo cada mañana.' },
            { text: 'Dejar que riegue primero quien llegue más temprano.' }
          ],
          hints: ['Acabas de construir una.'],
          wrongTip: 'Piensen en una herramienta que nos ayude a ordenar los horarios y calcular el tiempo de riego.',
          wrongAudio: 'audio/killa/mision4-pista.mp3',
          success: [{ who: 'killa', text: '¡Exacto! Una tabla de turnos nos permite organizar el tiempo de cada familia.', audio: 'audio/killa/mision4-correcto.mp3' }]
        }
      ]
    },

    /* ===== MISIÓN 5 — EMPRENDIMIENTO ===== */
    {
      id: 'emprendimiento', number: 5, subject: 'Emprendimiento',
      title: 'Una solución para todos',
      place: 'La casa comunal',
      scene: 'casa',
      reward: { id: 'acuerdo', name: 'Sello del Acuerdo', en: 'Seal of Agreement', color: '#a4553a' },
      steps: [
        { type: 'dialogue', lines: [
          { who: 'nicolas', text: 'Misión 5 — Emprendimiento. Última pista: ya tienen toda la información. Piensen en una solución que sirva para todos, que se pueda cumplir y que evite peleas por el agua.', audio: 'audio/nicolas/mision5-emprendimiento.mp3' },
          { who: 'killa', text: '¡Ya tenemos todas las pistas! Ahora debemos encontrar una solución para evitar los conflictos por el agua.', audio: 'audio/killa/mision5-pistas.mp3' },
          { who: 'killa', text: 'El problema: no hay un horario claro; algunos usan más agua de la que les corresponde y otros se quedan sin regar. Eso genera peleas.' }
        ]},
        {
          type: 'sort', speaker: 'killa', title: '¿Bien o servicio?',
          prompt: 'Para cada idea de emprendimiento, clasifica qué se ofrece: un bien (algo tangible, que se puede tocar) o un servicio.',
          bins: ['Bien (tangible)', 'Servicio'],
          items: [
            { text: 'Calendario o tablero con horarios y nombres', bin: 0 },
            { text: 'Tuberías, válvulas y medidores de agua', bin: 0 },
            { text: 'Carteles informativos y registro de turnos', bin: 0 },
            { text: 'Organización y asignación de turnos', bin: 1 },
            { text: 'Instalación y mantenimiento de sistemas de riego', bin: 1 },
            { text: 'Coordinación entre agricultores por un grupo de mensajería', bin: 1 }
          ],
          hints: ['Si lo puedes tocar, es un bien.', 'Organizar, instalar y coordinar son actividades: servicios.']
        },
        {
          type: 'match', speaker: 'killa', title: 'Matriz de necesidades',
          prompt: 'Relaciona cada idea con lo que soluciona.',
          pairs: [
            ['Horario de turnos de riego', 'Evita confusiones y organiza los turnos'],
            ['Instalación de válvulas y medidores', 'Controla la distribución del agua según el turno'],
            ['Grupo de comunicación', 'Evita malentendidos y mejora la coordinación'],
            ['Recordatorios automáticos', 'Avisa a cada agricultor cuándo le toca regar']
          ],
          hints: ['Las válvulas controlan el paso del agua; el grupo mejora la comunicación.']
        },
        {
          type: 'matrix', speaker: 'killa', title: 'Matriz de viabilidad',
          prompt: 'Suma los puntajes (1 a 3) de cada solución y elige la más viable.',
          criteria: ['Responde a la necesidad inmediata', 'Es viable con recursos y organización disponible', 'Mantiene un costo accesible', 'Favorece la equidad y sostenibilidad'],
          solutions: [
            { name: 'Sistema que ordena el tiempo y la distribución del agua', scores: [2, 2, 2, 3] },
            { name: 'Plataforma para sincronizar turnos con geolocalización y alertas', scores: [3, 3, 3, 2] },
            { name: 'Inteligencia artificial que calcula cuándo, dónde y cuánta agua', scores: [2, 1, 1, 3] }
          ],
          hints: ['Suma cada columna de arriba abajo.', 'Totales: 9, 11 y 7.'],
          success: [
            { who: 'killa', text: 'La plataforma es la más viable. Pero ninguna herramienta funciona sin un acuerdo: primero el calendario que todos conocen y firman; luego la tecnología para cumplirlo.' }
          ]
        },
        {
          type: 'choice', speaker: 'killa', key: true,
          title: 'La pregunta de Killa',
          prompt: '¿Cuál sería una solución justa y viable para nuestra comunidad?',
          promptAudio: 'audio/killa/mision5-pregunta.mp3',
          options: [
            { text: 'Organizar turnos justos, elaborar un calendario firmado y utilizar responsablemente el agua.', correct: true },
            { text: 'Que cada familia compre su propio tanque y no comparta el agua.' },
            { text: 'Esperar a que llueva y no organizar nada.' }
          ],
          hints: ['Recuerden las pistas: turnos, cultivos y organización.'],
          wrongTip: 'Recuerden las pistas: turnos, cultivos y organización. ¿Qué solución beneficiaría a todos?',
          wrongAudio: 'audio/killa/mision5-pista.mp3',
          success: [{ who: 'killa', text: '¡Excelente! Organizar turnos justos, elaborar un calendario firmado y utilizar responsablemente el agua.', audio: 'audio/killa/mision5-correcto.mp3' }]
        }
      ]
    },

    /* ===== MISIÓN 6 — INGLÉS (órdenes de Killa) ===== */
    {
      id: 'ingles', number: 6, subject: 'Inglés',
      title: 'Las órdenes de Killa',
      place: 'El mirador del valle',
      scene: 'valle',
      reward: { id: 'palabra', name: 'Llave de la Palabra', en: 'Key of the Word', color: '#7a5ca8' },
      steps: [
        { type: 'dialogue', lines: [
          { who: 'nicolas', text: 'Misión 6 — Inglés. Killa da sus órdenes en inglés. Escuchen con atención: cada respuesta debe ser completa.' },
          { who: 'killa', lang: 'en', text: 'Guardians, you have learned a lot. Now listen to my orders and answer in English.' }
        ]},
        {
          type: 'choice', lang: 'en', speaker: 'killa',
          title: 'Order 1 — The Keys',
          prompt: 'Guardians, listen to me, I am Killa and my order is to find my 3 keys hidden in the community: the Key of Order in the canal, the Key of Life in the crops and the Key of Fair Time in the tank. Only if you find all 3 keys and bring me the evidence of each one will you be able to open the water chest and end the fights when the water trucks arrive.',
          promptAudio: 'audio/ingles/order1-killa.mp3',
          options: [
            { text: 'We will find the three keys and bring the evidence to open the water chest.', correct: true, audio: 'audio/ingles/order1-a.mp3' },
            { text: 'We promise to search the community, the canal and the tank for the keys.', audio: 'audio/ingles/order1-b.mp3' },
            { text: 'We will work together to find the keys and stop the fights over water.', audio: 'audio/ingles/order1-c.mp3' }
          ],
          hints: [
            'Traducción: Killa pide encontrar las 3 llaves Y traer la evidencia de cada una para abrir el cofre del agua.',
            'La respuesta completa menciona las tres llaves, la evidencia y el cofre (water chest).'
          ],
          wrongTip: 'Close! Killa asks for two things: the keys AND the evidence to open the chest.',
          success: [
            { who: 'killa', lang: 'en', text: 'Great, guardians! Find the keys and bring me the evidence.' }
          ]
        },
        {
          type: 'choice', lang: 'en', speaker: 'killa',
          title: 'Order — Find the Key of Force',
          prompt: 'Find the Key of Force. Go to the machines! Water does not reach the crops by itself. We need to understand how force and acceleration move objects. Solve the challenge and prove that you can use force correctly: without this key, water will not reach its destination.',
          promptAudio: 'audio/ingles/fuerza-killa.mp3',
          options: [
            { text: 'Go to the machines and understand how force and acceleration move objects to transport water to the crops.', correct: true, audio: 'audio/ingles/fuerza-a.mp3' },
            { text: 'Use more water and wait for the rain to help the crops grow without using machines.', audio: 'audio/ingles/fuerza-b.mp3' },
            { text: 'Organize the families into turns and calculate how much water each one needs.', audio: 'audio/ingles/fuerza-c.mp3' }
          ],
          hints: ['Traducción: el agua no llega sola; hay que entender cómo la fuerza y la aceleración mueven objetos.'],
          wrongTip: 'That is important too, but this order is about force and acceleration.'
        },
        {
          type: 'memory', speaker: 'killa', title: 'Water words',
          prompt: 'Match each English word with its meaning in Spanish.',
          lang: 'en',
          pairs: [
            ['Water', 'Agua'],
            ['Crops', 'Cultivos'],
            ['Turn', 'Turno'],
            ['Fair', 'Justo'],
            ['Schedule', 'Horario'],
            ['Key', 'Llave']
          ],
          hints: ['“Crops” son los cultivos; “schedule” es un horario.']
        },
        {
          type: 'choice', lang: 'en', speaker: 'killa', key: true,
          title: 'Turns Challenge',
          prompt: 'Let’s see if the table helps so the turn is fair. What should your table have?',
          promptAudio: 'audio/ingles/turnos-killa.mp3',
          options: [
            { text: 'Who irrigates first, for how long and with how much water, calculating the force to move the cart and the time it takes to fill the tank.', correct: true, audio: 'audio/ingles/turnos-a.mp3' },
            { text: 'Only who irrigates first, without saying for how long or with how much water.', audio: 'audio/ingles/turnos-b.mp3' },
            { text: 'Only how much water each family uses, without saying who goes first or for how long.', audio: 'audio/ingles/turnos-c.mp3' }
          ],
          hints: ['Traducción: una tabla justa dice QUIÉN riega, CUÁNTO TIEMPO y CON CUÁNTA AGUA.'],
          wrongTip: 'A fair table needs all the information: who, how long and how much water.'
        },
      ]
    }
  ],

  /* ---------------- FINAL: EL COFRE DEL AGUA ---------------- */
  finale: {
    scene: 'cofre',
    before: [
      { who: 'nicolas', text: 'Con las llaves, el Sello del Acuerdo y la Llave de la Palabra, los guardianes llegan a la plaza. El cofre del agua los espera.' },
      { who: 'killa', text: 'Cada llave es una evidencia: el orden de los antepasados, la vida de la mashua, la fuerza para mover el agua y el tiempo justo, el acuerdo y la palabra. Falta una última orden.' }
    ],
    riddle: {
      type: 'choice', lang: 'en', speaker: 'killa',
      title: 'Order 2 — The Riddle',
      prompt: 'Now that you already have my three keys, my second order is to solve my riddle to open the chest. Listen carefully: I am invisible but without me there is no crop. If you fight for me you lose me, and if you share me I multiply. What am I? Tell me the answer and justify why that answer saves my community.',
      promptAudio: 'audio/ingles/order2-killa.mp3',
      options: [
        { text: 'The answer is water because without it there are no crops, and sharing it helps everyone.', correct: true, audio: 'audio/ingles/order2-a.mp3' },
        { text: 'It is water because it is invisible, necessary for life and can multiply when shared.', audio: 'audio/ingles/order2-b.mp3' },
        { text: 'The answer is water because fighting over it causes problems, but sharing it saves the community.', audio: 'audio/ingles/order2-c.mp3' }
      ],
      hints: ['Las tres dicen “water”. Busca la justificación que explique por qué salva a la comunidad: sin agua no hay cultivos y compartirla ayuda a todos.'],
      wrongTip: 'Almost! Your justification must connect water with the crops AND with sharing for everyone.'
    },
    assemblyIntro: [
      { who: 'nicolas', text: 'El cofre se abre. Adentro no hay oro: hay un acta en blanco. La asamblea de la junta de riego debe decidir cómo repartir el agua.' },
      { who: 'oscar', text: 'Escuchen a todos antes de decidir. Un acuerdo justo considera la superficie, el cultivo y el agua que realmente hay.' },
      { who: 'killa', text: 'Guardianes: analicen cada caso, decidan y justifiquen. La comunidad confía en ustedes.' }
    ],
    /* Casos de la decisión final. decision: 1 correcta; criterion: 1 correcta */
    cases: [
      {
        who: 'lucia', title: 'El depósito que no se llena',
        situation: 'La parcela de Lucía mide 4.000 m², pero recibe los mismos 90 minutos que una parcela de 2.000 m². Su depósito no se llena y la mashua se seca.',
        decisions: [
          { text: 'Ajustar el tiempo de riego según la superficie de cada parcela.', correct: true },
          { text: 'Mantener 90 minutos para todos: lo igual siempre es justo.' },
          { text: 'Darle a Lucía todo el tiempo que pida porque su caso es urgente.' }
        ],
        criteria: [
          { text: 'Superficie: más área necesita más volumen de agua.', correct: true },
          { text: 'Antigüedad: quien vive más tiempo en Lloa decide.' },
          { text: 'Rapidez: quien termina primero puede seguir regando.' }
        ],
        lesson: 'Igualdad no siempre es equidad: repartir en proporción a la necesidad real es lo justo.'
      },
      {
        who: 'killa', title: 'Llega el tanquero',
        situation: 'Now I want to know how you will solve the problem of water turns in your community. When the water truck arrives, many families want to fill their tanks at the same time and this can cause arguments. What should the neighbors do to organize the turns fairly, respect each family and make sure that everyone receives the water they need?',
        promptAudio: 'audio/ingles/tanquero-killa.mp3',
        lang: 'en',
        decisions: [
          { text: 'They should create a clear schedule, respect each family’s turn and share the water fairly.', correct: true, audio: 'audio/ingles/tanquero-a.mp3' },
          { text: 'They should let the first family take all the water, even if the others receive nothing.', audio: 'audio/ingles/tanquero-b.mp3' },
          { text: 'They should argue with each other until someone decides who can use the water.', audio: 'audio/ingles/tanquero-c.mp3' }
        ],
        criteria: [
          { text: 'Transparencia: turnos claros y conocidos por todos.', correct: true },
          { text: 'Velocidad: quien llega primero tiene derecho a más.' },
          { text: 'Fuerza: quien discute más fuerte gana.' }
        ],
        lesson: 'Un horario claro y público evita peleas antes de que empiecen.'
      },
      {
        who: 'oscar', title: 'Dos familias, un mismo momento',
        situation: 'Imagine that two families need water at the same time. One family has already used its turn, but the other family still needs water for its crops and animals. If you were responsible for organizing the water turns, what would you do to solve this problem peacefully, avoid another fight and make sure that the rules are fair for the whole community?',
        promptAudio: 'audio/ingles/familias-pregunta.mp3',
        lang: 'en',
        decisions: [
          { text: 'I will listen to both families, review the schedule and find a fair solution together.', correct: true, audio: 'audio/ingles/familias-a.mp3' },
          { text: 'I will give all the water to the family that complains the loudest.', audio: 'audio/ingles/familias-b.mp3' },
          { text: 'I will ignore the problem and let the families decide by themselves.', audio: 'audio/ingles/familias-c.mp3' }
        ],
        criteria: [
          { text: 'Diálogo: escuchar a todos y revisar el calendario acordado.', correct: true },
          { text: 'Presión: atender a quien reclama más.' },
          { text: 'Indiferencia: no intervenir para no tener problemas.' }
        ],
        lesson: 'Resolver juntos, con el calendario a la vista, protege la convivencia.'
      },
      {
        who: 'nicolas', title: 'Época seca',
        situation: 'En verano el caudal baja de 6 L/s a 4 L/s. Ya no alcanza el agua para todos los turnos como estaban.',
        decisions: [
          { text: 'Recalcular todos los turnos en proporción al agua disponible y avisar a todos.', correct: true },
          { text: 'Quitar el turno a las últimas familias de la lista.' },
          { text: 'Seguir igual y que se queden sin agua quienes rieguen al final.' }
        ],
        criteria: [
          { text: 'Disponibilidad real: el reparto se ajusta al caudal medido.', correct: true },
          { text: 'Orden de lista: quien está primero no pierde nada.' },
          { text: 'Costumbre: nunca se cambia lo que siempre se hizo.' }
        ],
        lesson: 'Cuando hay menos agua, todos ceden un poco en proporción: nadie se queda sin nada.'
      },
      {
        who: 'lucia', title: 'Riego fuera de turno',
        situation: 'Un vecino abre la compuerta de noche, fuera de su turno, y la familia siguiente recibe menos agua.',
        decisions: [
          { text: 'Llevar el caso a la asamblea, usar válvulas o medidores y recordar el calendario firmado.', correct: true },
          { text: 'Cortarle el agua para siempre sin escucharlo.' },
          { text: 'Hacer lo mismo y abrir la compuerta también de noche.' }
        ],
        criteria: [
          { text: 'Responsabilidad: reglas firmadas, control con medidores y uso responsable.', correct: true },
          { text: 'Venganza: quien incumple debe perderlo todo.' },
          { text: 'Imitación: si otros lo hacen, está permitido.' }
        ],
        lesson: 'Las reglas firmadas y el control transparente cuidan el agua de todos.'
      }
    ],
    /* Acta final: criterios que se pueden incluir en el calendario firmado */
    acta: {
      fair: [
        'Superficie de cada parcela',
        'Tipo de cultivo y su necesidad de agua',
        'Agua realmente disponible (caudal medido)',
        'Turnos transparentes y conocidos por todos',
        'Diálogo en asamblea ante cualquier conflicto',
        'Uso responsable y mantenimiento de los canales'
      ],
      unfair: [
        'Quien llega primero al canal',
        'Quien reclama más fuerte',
        'Familias cercanas a la directiva',
        'Quien puede pagar más'
      ]
    },
    closing: [
      { who: 'nicolas', text: '¡Excelente! Ya resolvieron todas las misiones, guardianes. Ahora escuchen el final.', audio: 'audio/nicolas/cierre-final.mp3' },
      { who: 'killa', text: '¡Misión cumplida! Hoy aprendimos que cuidar el agua requiere organización, conocimiento y responsabilidad.', audio: 'audio/killa/cierre-mision-cumplida.mp3' },
      { who: 'lucia', text: 'Con turnos justos podremos proteger nuestros cultivos.', audio: 'audio/lucia/cierre-turnos.mp3' },
      { who: 'oscar', text: 'El conocimiento de nuestros antepasados sigue vivo.', audio: 'audio/oscar/cierre-conocimiento.mp3' },
      { who: 'killa', text: '¡Gracias por ayudarnos, guardianes!', audio: 'audio/killa/cierre-gracias.mp3' },
      { who: 'all', text: '¡Cada gota cuenta!', audio: 'audio/todos-cada-gota.mp3' }
    ]
  }
};
