/* ==========================================================
   MISIÓN LLOA: YAKU KAMACHIKKUNA · CONTENIDO DEL JUEGO
   ----------------------------------------------------------
   Aquí están TODOS los textos, diálogos, preguntas, respuestas
   y pistas. Para modificar el juego, edita solo este archivo.

   Tipos de pregunta disponibles:
   - 'opcion'     → opción múltiple. Marca la correcta con  correcta: true
                    y explica cada opción incorrecta en  porque: '...'
   - 'numero'     → respuesta numérica. respuesta + tolerancia (margen permitido)
   - 'numeros'    → varios campos numéricos (tabla). campos: [{ etiqueta, respuesta, tolerancia, mostrar }]
   - 'orden'      → ordenar elementos. Escríbelos en el ORDEN CORRECTO (el juego los mezcla)
   - 'relacion'   → emparejar. pares: [['término', 'significado'], ...]
   - 'clasificar' → clasificar en categorías. elementos: [['texto', númeroDeCategoría], ...]
   - 'codigo'     → candado de dígitos. respuesta: '2131'

   Minijuegos interactivos:
   - 'limpiar'     → tocar obstáculos del canal; cada uno revela un saber. obstaculos: [{ forma, titulo, texto }]
                     formas: 'piedra', 'rama', 'lodo', 'maleza'
   - 'pendiente'   → simulador de la pendiente de un canal. rango: [mínimo, máximo] correcto
   - 'altitud'     → mover la planta por la ladera. rango: [mínimo, máximo] en msnm
   - 'laboratorio' → jalar la patineta con distintas cargas. ensayos: [{ galones, fuerza }]
   - 'tanque'      → llenar o vaciar un tanque. capacidad, inicial, paso, respuesta
   - 'dividir'     → mover cercas para dividir un terreno. largo, ancho, inicial: [posiciones]

   Campos comunes: enunciado, pista (se muestra al pedir ayuda), explicacion (al acertar).
   IMPORTANTE: si cambias el número o el orden de las preguntas,
   pulsa «Reiniciar» en el juego para empezar con el progreso limpio.
   ========================================================== */

/* ---------- PERSONAJES ---------- */
const PERSONAJES = {
  killa: {
    nombre: 'Killa',
    rol: 'Joven comentarista de Lloa',
    imagen: 'assets/characters/killa.svg',
  },
  rumi: {
    nombre: 'Rumi',
    rol: 'Agricultor de las parcelas altas',
    imagen: 'assets/characters/rumi.svg',
  },
};

/* ---------- DIÁLOGO DE APERTURA (guion del Grupo 2) ---------- */
const DIALOGOS = {
  apertura: [
    { quien: 'killa', audio: 'assets/audio/01-apertura-killa.mp3', texto: '¡Hola, guardianes! Me llamo Killa y soy comentarista en la radio comunitaria de Lloa: cuento lo que pasa en nuestras parcelas.' },
    { quien: 'rumi', audio: 'assets/audio/02-apertura-rumi.mp3', texto: 'Y yo soy Rumi. Siembro quinua en las parcelas altas desde que era niño, como mis padres y mis abuelos.' },
    { quien: 'killa', audio: 'assets/audio/03-apertura-killa.mp3', texto: 'Necesito su ayuda. En Lloa, el agua es el hilo que sostiene nuestra quinua… y ese hilo se está rompiendo.' },
    { quien: 'killa', audio: 'assets/audio/04-apertura-killa.mp3', texto: 'El canal principal está bloqueado: tierra, piedras y maleza cerraron su paso. Nuestras parcelas altas tienen poca agua para regar la quinua; los cultivos sufren y hay que actuar pronto.' },
    { quien: 'killa', audio: 'assets/audio/05-apertura-killa.mp3', texto: 'Si repartimos el agua sin analizar evidencias, unas familias recibirán suficiente y otras casi nada. Antes de decidir, debemos comparar alternativas.' },
    { quien: 'killa', audio: 'assets/audio/06-apertura-killa.mp3', texto: '¿Nos ayudan a tomar una decisión justa? Desde hoy ustedes son los guardianes de la quinua. Rumi nos espera con la primera misión.' },
    { quien: 'rumi', texto: 'Bienvenidos, guardianes. Mis abuelos decían que el agua recuerda el camino por donde la llevaron nuestros antepasados. Empecemos por ahí.' },
    { quien: 'rumi', texto: 'Superen cinco misiones y descifren un último mensaje. Con esas evidencias, la comunidad decidirá si rehabilitar el canal, repartir el agua por turnos… o combinar ambas ideas.' },
    { quien: 'killa', texto: 'Cada reto resuelto suma gotas de agua: 3 si lo logran al primer intento y 1 si lo logran después. ¡Veamos cuántas reúnen!' },
  ],
};

/* ---------- REACCIONES DEL GUÍA ----------
   El guía de cada reto (Killa o Rumi) elige al azar una de estas frases
   cuando el equipo acierta o se equivoca. */
const REACCIONES = {
  acierto: {
    killa: ['¡Eso es! Lo voy a contar en la radio de la comunidad.', '¡Excelente! Una gota más para Lloa.', '¡Lo lograron! Sigamos así.'],
    rumi: ['Así se hace, guardianes. Mis abuelos estarían orgullosos.', 'Bien pensado. La montaña premia la paciencia.', 'Correcto. Ya van entendiendo cómo se mueve el agua.'],
  },
  error: {
    killa: ['Casi… revisen otra vez, ustedes pueden.', 'No pasa nada: equivocarse también enseña.', 'Algo no cuadra. Si lo necesitan, pídanme una pista.'],
    rumi: ['Despacio, guardianes. Miren con calma.', 'Todavía no. Vuelvan a intentarlo.', 'Ese camino no es. Prueben de otra forma.'],
  },
};

/* ---------- LAS CINCO MISIONES ----------
   En cada reto, «guia» indica quién acompaña el juego y qué dice al empezar. */
const MISIONES = [
  /* ===================== MISIÓN 1 · HISTORIA ===================== */
  {
    id: 'historia',
    medalla: 'Canal de riego',
    audioMedalla: 'assets/audio/08-historia-medalla.mp3', // voz del narrador al ganar la medalla
    numero: 1,
    area: 'Historia',
    titulo: 'El legado del agua',
    objetivo: 'Conocer cómo las comunidades andinas transportaban y distribuían el agua para cultivar en zonas altas.',
    color: '#7a5234',
    dialogoInicio: [
      { quien: 'rumi', audio: 'assets/audio/07-historia-entrar.mp3', texto: 'Antes de mover una sola piedra, miremos atrás. ¿Cómo llevaban el agua a las chacras altas los pueblos andinos, sin bombas ni motores?' },
    ],
    retos: [
      {
        titulo: 'El canal de la montaña',
        guia: { quien: 'rumi', texto: 'Este canal inca mide 749 metros y no usa bombas. Descubran qué lo hacía funcionar y prueben la pendiente en el simulador.' },
        narrativa: 'Rumi extiende sobre la mesa una ficha sobre Machu Picchu, una ciudadela inca construida en una ladera empinada y muy lluviosa.',
        datos: {
          titulo: 'Archivo · Sistema hidráulico de Machu Picchu (siglo XV)',
          lineas: [
            'El agua nace en un manantial de la ladera norte, ubicado a mayor altura que la ciudadela.',
            'Un canal de piedra de 749 m, con muros de piedra y arcilla, la conduce con una pendiente promedio entre 1,0 % y 4,8 %.',
            'El canal riega los andenes y abastece 16 fuentes en cascada: cada una recibe el agua de la anterior.',
            'Más de 130 desagües y drenajes subterráneos de piedra y grava evacúan el agua de lluvia.',
            'Un foso seco separa el sector agrícola del urbano y funciona como gran canal de drenaje.',
          ],
          fuente: 'Machu Travel Perú (2026); Regal (1945). Ficha de Derik Sinche.',
        },
        preguntas: [
          {
            tipo: 'opcion',
            enunciado: '¿Qué condición permitió que todo el sistema funcionara sin ninguna máquina?',
            opciones: [
              { texto: 'El manantial estaba más alto que la ciudadela, así que el agua avanzaba por gravedad.', correcta: true },
              { texto: 'Las 16 fuentes funcionaban como bombas que empujaban el agua hacia arriba.', porque: 'Cada fuente recibe el agua de la anterior: la reparte, no la impulsa.' },
              { texto: 'Los muros de contención aumentaban la presión del agua dentro del canal.', porque: 'Los muros mantenían el nivel del canal en el terreno irregular; no generaban presión.' },
              { texto: 'Los desagües devolvían el agua de lluvia al manantial.', porque: 'Los desagües sacan el agua sobrante; no la devuelven al origen.' },
            ],
            pista: 'Comparen la altura del manantial con la de la ciudadela.',
            explicacion: 'La diferencia de altura entre la fuente y el destino es el “motor” del sistema.',
          },
          {
            tipo: 'pendiente',
            enunciado: 'Simulador: ajusten la pendiente del canal de piedra para que el agua llegue a las 16 fuentes sin dañar el canal. Luego abran el paso del agua.',
            min: 0,
            max: 8,
            paso: 0.1,
            inicial: 0.3,
            rango: [1.0, 4.8],
            mensajes: {
              bajo: 'Con tan poca pendiente el agua casi no avanza: se estanca y se desborda antes de llegar.',
              alto: 'Con tanta pendiente el agua corre demasiado rápido y arrastra la piedra y la arcilla del canal.',
            },
            pista: 'Busquen en el archivo la pendiente promedio que usaron los incas.',
            explicacion: 'Entre 1,0 % y 4,8 % el agua avanza de forma constante: ni se estanca ni destruye el canal.',
          },
          {
            tipo: 'numero',
            enunciado: 'Con una pendiente de 1,0 %, el agua desciende 1 m por cada 100 m de recorrido. ¿Cuántos metros desciende a lo largo de los 749 m del canal?',
            respuesta: 7.49,
            tolerancia: 0.01,
            unidad: 'm',
            pista: 'Pendiente = desnivel ÷ distancia. Despejen el desnivel: 0,01 × 749.',
            explicacion: 'El canal baja 7,49 m en todo su recorrido: un desnivel suave y constante basta para que el agua avance sola.',
          },
          {
            tipo: 'opcion',
            enunciado: 'En una montaña tan lluviosa, ¿cuál era la función principal de los más de 130 desagües?',
            opciones: [
              { texto: 'Almacenar agua para la época seca.', porque: 'Para almacenar se usaban reservorios; los desagües hacen lo contrario: sacan el agua.' },
              { texto: 'Llevar agua de riego a los andenes más altos.', porque: 'El riego llegaba por el canal principal; los desagües actúan después, con el excedente.' },
              { texto: 'Evacuar el agua sobrante para evitar erosión, encharcamientos y deslizamientos.', correcta: true },
              { texto: 'Separar el sector agrícola del urbano.', porque: 'Esa función la cumplía el foso seco.' },
            ],
            pista: '¿Qué le pasa a una ladera empinada cuando se acumula demasiada agua de lluvia?',
            explicacion: 'Controlar el exceso de agua era tan importante como conducirla.',
          },
        ],
      },
      {
        titulo: 'El trabajo de todos',
        guia: { quien: 'rumi', texto: 'Hoy hay minka. Toquen cada obstáculo para sacarlo del canal: cada uno esconde un saber de nuestros abuelos.' },
        narrativa: 'Rumi los invita a una minka para despejar un tramo del canal. Los canales andinos no se sostenían solo con piedras: detrás había una manera de organizarse.',
        datos: {
          titulo: 'Archivo · Ingeniería y comunidad inca',
          lineas: [
            'Los incas construyeron canales de piedra, acueductos, reservorios y terrazas agrícolas para conducir el agua, evitar la erosión y cultivar en las montañas.',
            'Cultivaban papa, maíz, quinua, oca y otros productos andinos.',
            'Conservaban alimentos con técnicas como el chuño (papa deshidratada con el frío) y el charqui (carne deshidratada).',
            'La vida comunitaria se organizaba con prácticas de reciprocidad y trabajo colectivo.',
          ],
          fuente: 'Chacaltana-Cortez y Cogorno (2024); Gómez Sánchez Soto (2025); Vilcapoma (2025). Ficha de Alison Ramírez.',
        },
        preguntas: [
          {
            tipo: 'limpiar',
            enunciado: 'Minka: retiren los obstáculos que bloquean este tramo del canal. Cada uno esconde un saber andino.',
            obstaculos: [
              { forma: 'piedra', titulo: 'Ayni', texto: 'ayuda mutua entre familias: hoy te ayudo, mañana me ayudas.' },
              { forma: 'rama', titulo: 'Minka', texto: 'trabajo comunitario para obras de todos, como limpiar un canal.' },
              { forma: 'lodo', titulo: 'Andenes', texto: 'terrazas construidas en las laderas para cultivar en la montaña y evitar la erosión.' },
              { forma: 'maleza', titulo: 'Colcas', texto: 'depósitos donde se almacenaban productos agrícolas para épocas de escasez.' },
              { forma: 'piedra', titulo: 'Chuño', texto: 'papa deshidratada con el frío, una técnica para conservar alimentos.' },
            ],
            pista: 'Toquen cada obstáculo del canal para retirarlo.',
            explicacion: '¡Tramo despejado! El agua vuelve a correr gracias al trabajo de todos.',
          },
          {
            tipo: 'relacion',
            enunciado: 'Relacionen cada término andino con su significado.',
            pares: [
              ['Ayni', 'Ayuda mutua entre familias'],
              ['Minka', 'Trabajo comunitario'],
              ['Andenes', 'Terrazas para cultivar en laderas'],
              ['Colcas', 'Depósitos para almacenar productos agrícolas'],
            ],
            pista: 'Dos términos son formas de organizarse y dos son construcciones.',
            explicacion: 'Ingeniería y organización comunitaria iban siempre juntas.',
          },
          {
            tipo: 'opcion',
            enunciado: 'El canal principal de Lloa está bloqueado por tierra, piedras y maleza. ¿Qué práctica inca se aplica directamente para despejarlo?',
            opciones: [
              { texto: 'Construir colcas para guardar el agua.', porque: 'Las colcas almacenaban productos agrícolas, no agua.' },
              { texto: 'Convocar una minka: el trabajo comunitario reparte el esfuerzo y reduce el costo.', correcta: true },
              { texto: 'Esperar la ceremonia de la Situa, en noviembre.', porque: 'La Situa era una ceremonia de purificación en los ríos; no despeja un canal.' },
              { texto: 'Preparar chuño para la temporada seca.', porque: 'El chuño conserva alimentos, pero no devuelve el agua a las parcelas.' },
            ],
            pista: 'Busquen la práctica que reúne a muchas personas para una obra común.',
            explicacion: 'Una minka puede convertir una obra costosa en un esfuerzo compartido por toda la comunidad.',
          },
        ],
      },
      {
        titulo: 'De los incas a Lloa',
        guia: { quien: 'killa', texto: 'Encontré estudios hechos aquí mismo, en Lloa y en Tumbaco. Comparen lo antiguo con lo de hoy.' },
        narrativa: 'Killa encontró un estudio hecho aquí mismo, en el barrio San José del Cinto de Lloa, y otro sobre el sistema de riego Tumbaco.',
        datos: {
          titulo: 'Archivo · Riego en Pichincha',
          lineas: [
            'La Citua era un ritual inca de purificación colectiva. Su propósito principal era expulsar las enfermedades, pestes y energías negativas de la población, con el agua como medio.',
            'San José del Cinto (Lloa): una línea de conducción de 546,77 m con tubería PVC de 75 mm aprovecha la diferencia de altura del terreno para transportar el agua.',
            'El proyecto considera 311,25 hectáreas y 69 usuarios beneficiarios.',
            'Sistema Tumbaco: eficiencia de conducción de 78,82 % y eficiencia de distribución de 37,95 %.',
          ],
          fuente: 'Ficha de Derik Sinche (Citua); Toapanta Buitrón (2021); Ortiz Calle, Pazmiño y Chile (2021). Fichas de Jhon Ambato.',
        },
        preguntas: [
          {
            tipo: 'opcion',
            enunciado: '¿Qué principio comparten el canal de Machu Picchu y la conducción de San José del Cinto, separados por más de cinco siglos?',
            opciones: [
              { texto: 'Ambos usan tuberías de PVC.', porque: 'El canal inca era de piedra y arcilla.' },
              { texto: 'Ambos reparten el agua mediante 16 fuentes en cascada.', porque: 'Las 16 fuentes son propias de Machu Picchu.' },
              { texto: 'Ambos dependen de bombas eléctricas.', porque: 'Ninguno usa bombas: revisen cómo se mueve el agua en cada caso.' },
              { texto: 'Ambos transportan el agua por gravedad, aprovechando la diferencia de altura.', correcta: true },
            ],
            pista: 'Lean la segunda línea del archivo y compárenla con el reto anterior.',
            explicacion: 'El principio es el mismo; cambian los materiales: de la piedra al PVC.',
          },
          {
            tipo: 'opcion',
            enunciado: 'En la cosmovisión andina, el agua no era solo un recurso para regar. ¿Qué función cultural tenía?',
            opciones: [
              { texto: 'Era solo un recurso para regar los andenes.', porque: 'Además del riego, el agua tenía un significado espiritual para los pueblos andinos.' },
              { texto: 'Funciona como una deidad principal dadora de vida (Citua).', correcta: true },
              { texto: 'Representaba un peligro que debía evitarse.', porque: 'En la cosmovisión andina el agua se veneraba, no se temía.' },
              { texto: 'Servía para marcar el límite entre pueblos enemigos.', porque: 'Piensen en las ceremonias que se celebraban en los ríos.' },
            ],
            pista: 'Recuerden la ceremonia de noviembre en la que toda la población acudía a los ríos.',
            explicacion: 'El agua era venerada como una deidad principal dadora de vida y purificación. En la Citua, en noviembre, la población acudía a los ríos para purificarse.',
          },
          {
            tipo: 'opcion',
            enunciado: 'En Tumbaco, la eficiencia de conducción fue 78,82 % y la de distribución 37,95 %. ¿Qué conclusión es válida?',
            opciones: [
              { texto: 'El canal principal pierde más agua que la red de distribución.', porque: 'Una eficiencia más baja significa más pérdida. ¿Cuál de las dos es menor?' },
              { texto: 'La mayor pérdida ocurre al repartir el agua; por eso se recomienda organizar turnos y mantener los canales.', correcta: true },
              { texto: 'El sistema funciona bien porque ambas eficiencias superan el 30 %.', porque: 'Una distribución de 37,95 % significa que en esa etapa se pierde más de la mitad del agua.' },
              { texto: 'La distribución no influye en el agua que recibe cada agricultor.', porque: 'La distribución es justamente la etapa en la que el agua llega, o no, a cada parcela.' },
            ],
            pista: 'Eficiencia alta = poca pérdida. Comparen los dos porcentajes.',
            explicacion: 'Conducir bien no basta: el reparto también necesita organización.',
          },
        ],
      },
    ],
    recompensa: {
      tipo: 'Clave de riego ancestral',
      valor: 'GRAVEDAD',
      texto: 'El agua baja sola cuando se respeta la pendiente, y un canal se sostiene con trabajo comunitario.',
    },
    evidencia: {
      id: 'historia',
      titulo: 'Gravedad y minka',
      texto: 'Desde los incas hasta Lloa, el agua se conduce por gravedad. En Tumbaco se pierde más agua al distribuir (37,95 % de eficiencia) que al conducir (78,82 %).',
    },
    dialogoFinal: [
      { quien: 'killa', texto: 'Al comprender cómo los canales ancestrales conducían el agua, ahora debemos ver cómo resiste la quinua en las parcelas altas.' },
      { quien: 'rumi', texto: 'He observado que algunos granos resisten mejor la sequía. Vamos a descubrir por qué.' },
    ],
  },

  /* ===================== MISIÓN 2 · BIOLOGÍA ===================== */
  {
    id: 'biologia',
    medalla: 'Quinua y ADN',
    audioMedalla: 'assets/audio/10-biologia-medalla.mp3', // voz del narrador al ganar la medalla
    numero: 2,
    area: 'Biología',
    titulo: 'La vida en los Andes',
    objetivo: 'Comprender cómo la quinua se adapta a las zonas altas y cómo enfrenta la escasez de agua.',
    color: '#5f6f37',
    dialogoInicio: [
      { quien: 'rumi', audio: 'assets/audio/09-biologia-entrar.mp3', texto: 'La quinua es terca como la montaña: crece donde otros cultivos se rinden. Pero ¿cuánto aguanta sin agua? Eso es lo que tenemos que averiguar.' },
    ],
    retos: [
      {
        titulo: 'Una planta de altura',
        guia: { quien: 'killa', texto: 'La quinua tiene su lugar en la montaña. Muevan la planta por la ladera y siémbrenla donde se cultiva tradicionalmente.' },
        narrativa: 'Killa reunió dos estudios sobre la quinua ecuatoriana. Uno de ellos está en inglés.',
        datos: {
          titulo: 'Archivo · La quinua en Ecuador',
          lineas: [
            '«Traditionally, quinoa is cultivated in Ecuador between 2400 to 3400 m a.s.l. in different production systems» (Hinojosa et al., 2021).',
            'En Ocpote Tablarumi, Chimborazo, a 3200 msnm, se estudiaron 100 plantas de quinua nativa.',
            'El estudio «mostró variabilidad fenotípica tanto en características cuantitativas como cualitativas» (Castro-Albán et al., 2023).',
          ],
          fuente: 'Hinojosa et al. (2021), revista Plants; Castro-Albán et al. (2023), Agronomía Mesoamericana. Fichas de Derik Sinche y Alison Ramírez.',
        },
        preguntas: [
          {
            tipo: 'altitud',
            enunciado: 'Siembren la quinua: muevan la planta por la ladera hasta una altitud donde se cultiva tradicionalmente en Ecuador y presionen «Sembrar aquí».',
            min: 0,
            max: 5000,
            paso: 100,
            inicial: 800,
            rango: [2400, 3400],
            pista: 'La cita en inglés del archivo dice «m a.s.l.»: metros sobre el nivel del mar.',
            explicacion: 'Correcto: entre 2400 y 3400 msnm está la franja tradicional de la quinua en Ecuador (Hinojosa et al., 2021).',
          },
          {
            tipo: 'opcion',
            enunciado: '¿Qué significa que la quinua de Chimborazo muestre “variabilidad fenotípica”?',
            opciones: [
              { texto: 'Que todas las plantas son genéticamente idénticas.', porque: 'Variabilidad es lo contrario de uniformidad.' },
              { texto: 'Que las plantas presentan diferencias observables en sus características físicas y agrícolas, y algunas pueden adaptarse mejor a la altura.', correcta: true },
              { texto: 'Que la planta cambia de especie según la altitud.', porque: 'Las diferencias ocurren dentro de la misma especie, Chenopodium quinoa.' },
              { texto: 'Que la quinua solo puede crecer a 3200 msnm.', porque: '3200 msnm es la altura del sitio de estudio, no un límite de la especie.' },
            ],
            pista: 'El fenotipo es el conjunto de características que se pueden observar o medir.',
            explicacion: 'Esa diversidad entre plantas nativas es una ventaja para enfrentar condiciones difíciles.',
          },
        ],
      },
      {
        titulo: 'Mutaciones y selección',
        guia: { quien: 'rumi', texto: 'Algunas quinuas cambian por dentro y otras por lo que pasa afuera. Ayúdenme a separarlas.' },
        narrativa: 'En la infografía del equipo, la quinua aparece rodeada de cambios: unos nacen dentro de la planta y otros vienen de afuera.',
        datos: {
          titulo: 'Archivo · Diversidad genética de la quinua',
          lineas: [
            'Un estudio identificó 196 alelos en la quinua: tiene mucha diversidad interna.',
            'Sus cambios hereditarios en el color, el tiempo de floración y otras características se separaron en 9 grupos.',
            'Mutaciones endógenas: ocurren de forma natural dentro de la planta, sin intervención externa.',
            'Mutaciones exógenas: son causadas por factores externos, como el ambiente o agentes químicos.',
          ],
          fuente: 'Mapa conceptual e infografías del Grupo 2.',
        },
        preguntas: [
          {
            tipo: 'clasificar',
            enunciado: 'Clasifiquen cada ejemplo según el tipo de mutación.',
            categorias: ['Endógena', 'Exógena'],
            elementos: [
              ['Variación espontánea en el color de las semillas (blancas, rojas o negras)', 0],
              ['Exposición a radiación UV o ionizante', 1],
              ['Cambio en el tamaño de la hoja o del grano', 0],
              ['Contacto con pesticidas o herbicidas', 1],
              ['Resistencia natural a ciertas enfermedades', 0],
              ['Sequía, frío o temperaturas extremas', 1],
            ],
            pista: 'Pregúntense: ¿el cambio nace dentro de la planta o lo provoca algo del entorno?',
            explicacion: 'Lo interno y lo externo se combinan en la diversidad de la quinua.',
          },
          {
            tipo: 'opcion',
            enunciado: 'Durante generaciones, los agricultores andinos guardaron semillas de las plantas que maduraban antes, rendían más y resistían mejor. ¿Qué mecanismo evolutivo describe esto?',
            opciones: [
              { texto: 'Aislamiento geográfico', porque: 'El aislamiento depende de la separación entre terrenos y alturas, no de una elección humana.' },
              { texto: 'Mutación exógena', porque: 'Una mutación es un cambio en el material genético; aquí alguien elige qué plantas se reproducen.' },
              { texto: 'Selección artificial', correcta: true },
              { texto: 'Variación espontánea', porque: 'La variación aporta las diferencias, pero ¿quién decide cuáles se conservan?' },
            ],
            pista: 'Fíjense en quién decide qué plantas se siembran de nuevo.',
            explicacion: 'Los agricultores también moldearon la quinua: su saber forma parte de su evolución.',
          },
        ],
      },
      {
        titulo: 'El árbol de la quinua',
        guia: { quien: 'rumi', texto: 'Toda planta tiene familia. Ordenen la de la quinua, desde el reino hasta la especie.' },
        narrativa: 'Rumi sostiene una panoja seca. «Toda planta tiene familia», dice. ¿Pueden reconstruir la de la quinua?',
        preguntas: [
          {
            tipo: 'orden',
            enunciado: 'Ordenen la clasificación de la quinua, de la categoría más general a la más específica.',
            elementos: ['Plantae', 'Magnoliophyta', 'Magnoliopsida', 'Caryophyllales', 'Amaranthaceae', 'Chenopodium', 'Chenopodium quinoa'],
            pista: 'Orden de las categorías: reino, división, clase, orden, familia, género y especie. Las terminaciones ayudan: -phyta (división), -opsida (clase), -ales (orden), -aceae (familia).',
            explicacion: 'Reino Plantae → división Magnoliophyta → clase Magnoliopsida → orden Caryophyllales → familia Amaranthaceae → género Chenopodium → especie Chenopodium quinoa.',
          },
          {
            tipo: 'opcion',
            enunciado: '¿Cuál de estas plantas comparte el género con la quinua?',
            opciones: [
              { texto: 'Zea mays (maíz)', porque: 'El género es la primera palabra del nombre científico. ¿Coincide con el de la quinua?' },
              { texto: 'Solanum tuberosum (papa)', porque: 'El género es la primera palabra del nombre científico. ¿Coincide con el de la quinua?' },
              { texto: 'Chenopodium album (quisquiya)', correcta: true },
              { texto: 'Vicia faba (haba)', porque: 'El género es la primera palabra del nombre científico. ¿Coincide con el de la quinua?' },
            ],
            pista: 'El género es la primera palabra del nombre científico.',
            explicacion: 'La quisquiya, el cenizo y el cenizón también pertenecen al género Chenopodium.',
          },
        ],
      },
      {
        titulo: 'El agua que pide un grano',
        guia: { quien: 'killa', texto: '¿Cuánta agua pide un kilo de quinua? Hagan las cuentas con el estudio de Puno.' },
        narrativa: 'Resistir la sequía no es lo mismo que no necesitar agua. Un estudio del altiplano midió cuánta agua de riego consume la quinua.',
        datos: {
          titulo: 'Archivo · Huella hídrica de la quinua',
          lineas: [
            'Estudio en el Centro Experimental Illpa (Puno, Perú), a 3823 msnm.',
            'La variedad Salcedo INIA tuvo una huella hídrica azul de 0,566 m³ por kilogramo de grano.',
            'La huella hídrica azul mide el agua de riego usada para producir.',
            'La evapotranspiración reúne el agua que se evapora del suelo y la que la planta libera, principalmente por sus hojas.',
            'Mapa del equipo: la evolución de la quinua le permite soportar climas de altura y sequías, pero baja su producción.',
          ],
          fuente: 'Huanca Quiroz (2025), Revista de Ciencias Agrarias. Ficha de Alison Ramírez.',
        },
        preguntas: [
          {
            tipo: 'numero',
            enunciado: 'Con esa huella hídrica, ¿cuántos litros de agua de riego se necesitan para producir 50 kg de quinua?',
            respuesta: 28300,
            tolerancia: 1,
            unidad: 'L',
            pista: 'Primero conviertan 0,566 m³ a litros (1 m³ = 1000 L) y luego multipliquen por 50.',
            explicacion: '0,566 m³ = 566 L por kg; 566 × 50 = 28 300 L.',
          },
          {
            tipo: 'opcion',
            enunciado: '¿Qué describe mejor la evapotranspiración?',
            opciones: [
              { texto: 'El agua que absorben las raíces y queda guardada en el grano.', porque: 'La evapotranspiración es agua que sale hacia la atmósfera, no la que se queda en la planta.' },
              { texto: 'La lluvia que cae sobre la parcela durante la siembra.', porque: 'Eso es precipitación; la evapotranspiración es agua que se pierde.' },
              { texto: 'La suma del agua que se evapora del suelo y la que la planta libera por sus hojas.', correcta: true },
              { texto: 'El agua que se filtra por los canales sin revestimiento.', porque: 'Eso es filtración del canal, una pérdida distinta.' },
            ],
            pista: 'La palabra une dos procesos: evaporación y transpiración.',
            explicacion: 'Conocer la evapotranspiración ayuda a calcular cuánta agua hay que reponer con el riego.',
          },
          {
            tipo: 'opcion',
            enunciado: 'Un vecino dice: «La quinua resiste la sequía, así que no hace falta regarla». ¿Qué le responden con las evidencias?',
            opciones: [
              { texto: 'Tiene razón: la quinua no necesita agua.', porque: 'Revisen el mapa del equipo: soporta la sequía, pero ¿qué le pasa a la producción?' },
              { texto: 'La tolera, pero sin agua suficiente su producción baja: necesita humedad para crecer y formar sus granos.', correcta: true },
              { texto: 'La quinua solo necesita agua el día de la siembra.', porque: 'Necesita humedad para germinar, crecer y formar sus granos.' },
              { texto: 'La quinua toma el agua del aire, no del suelo.', porque: 'Ningún archivo respalda esa idea: el agua llega por las raíces.' },
            ],
            pista: 'Tolerar una condición no es lo mismo que producir bien en ella.',
            explicacion: 'La quinua resiste, pero no hace milagros: el riego sigue siendo necesario.',
          },
        ],
      },
    ],
    recompensa: {
      tipo: 'Evidencia de resistencia',
      valor: '566 L/kg',
      texto: 'La quinua tolera la altura y la sequía, pero cada kilogramo de grano pide agua de riego.',
    },
    evidencia: {
      id: 'biologia',
      titulo: 'La quinua resiste, pero no sin agua',
      texto: 'Se cultiva entre 2400 y 3400 msnm y tolera la sequía, pero con poca agua su producción baja. En Puno necesitó 566 L de riego por kilogramo de grano.',
    },
    dialogoFinal: [
      { quien: 'killa', texto: 'Ahora sabemos que la quinua resiste, pero necesita agua. Y llevarla hasta las parcelas altas cuesta esfuerzo.' },
      { quien: 'rumi', texto: 'Mientras el canal siga bloqueado, las familias suben galones a mano. Midamos ese esfuerzo.' },
    ],
  },

  /* ===================== MISIÓN 3 · FÍSICA ===================== */
  {
    id: 'fisica',
    medalla: 'Galón sobre patineta',
    numero: 3,
    area: 'Física',
    titulo: 'Transportar el agua',
    objetivo: 'Analizar las fuerzas que intervienen al transportar el agua hacia las parcelas, con la segunda ley de Newton.',
    color: '#4f6f84',
    dialogoInicio: [
      { quien: 'rumi', texto: 'En el colegio, el Grupo 2 jaló una patineta cargada con galones de agua y midió la fuerza con una balanza de mano. Sus datos nos dirán cuánto cuesta mover el agua.' },
    ],
    retos: [
      {
        titulo: 'El experimento del Grupo 2',
        guia: { quien: 'killa', texto: 'Así hicimos el experimento en el colegio. Miren las fotos, conozcan para qué sirvió cada objeto y luego respondan la pregunta.' },
        experimento: {
          fotos: [
            { src: 'assets/images/experimento-1.jpg', alt: 'Estudiantes preparan una patineta con un galón de agua encima; una cuerda la une a la balanza de mano.', pie: 'Ensayo 1: un galón (6 kg) sobre la patineta. Los demás galones esperan su turno.' },
            { src: 'assets/images/experimento-2.jpg', alt: 'Cuatro galones de agua sobre la patineta, jalada con la cuerda hacia la balanza de mano.', pie: 'Ensayo 4: cuatro galones (24 kg). Con más peso, la balanza marca más fuerza.' },
          ],
          pasos: [
            'Llenamos por completo galones de 6 L con agua: cada uno tiene una masa de 6 kg.',
            'Amarramos la cuerda a la patineta y, del otro lado, al gancho de la balanza de mano, que usamos como dinamómetro.',
            'Pusimos un galón sobre la patineta y la jalamos siempre desde la misma altura del amarre.',
            'Anotamos lo que marcó la balanza y lo convertimos de kilogramos a newtons.',
            'Repetimos el ensayo agregando un galón cada vez: 6, 12, 18 y 24 kg.',
            'Con a = F / m calculamos la aceleración y organizamos los datos en una tabla.',
          ],
          objetos: [
            { icono: 'dinamometro', nombre: 'Dinamómetro (balanza de mano)', texto: 'Mide la fuerza con la que se jala la patineta. Usamos una balanza de mano de hasta 12 kg como dinamómetro: con más galones, su lectura sube.' },
            { icono: 'cuerda', nombre: 'Cuerda', texto: 'Une la patineta con el dinamómetro y transmite la fuerza del jalón. Debe ir a la altura del nudo y bien asegurada para no absorber parte de la fuerza.' },
            { icono: 'patineta', nombre: 'Patineta (skate)', texto: 'Es el «vehículo» que transporta el agua. Sus ruedas dejan que la carga se deslice para medir la fuerza que la pone en movimiento.' },
            { icono: 'galon', nombre: 'Galones y botellas de agua', texto: 'Son la masa que se transporta. Cada galón de 6 L equivale a 6 kg; al sumarlos uno por uno, cambiamos la masa en cada ensayo.' },
          ],
          formulas: [
            { formula: 'F = m · a', texto: 'Segunda ley de Newton: la fuerza neta es igual a la masa por la aceleración.' },
            { formula: 'a = F / m', texto: 'Despejando la fórmula obtenemos la aceleración de cada ensayo.' },
            { formula: '1 L de agua = 1 kg', texto: '6 L × (1000 cm³ / 1 L) × (1 g / 1 cm³) × (1 kg / 1000 g) = 6 kg.' },
          ],
          tabla: {
            cabeceras: ['Galones', 'Masa', 'Fuerza', 'Aceleración'],
            filas: [
              ['1', '6 kg', '5,3 N', '0,88 m/s²'],
              ['2', '12 kg', '6,7 N', '0,56 m/s²'],
              ['3', '18 kg', '9,4 N', '0,52 m/s²'],
              ['4', '24 kg', '11,63 N', '0,48 m/s²'],
            ],
          },
          idea: 'Mientras más peso hay sobre la patineta, mayor es la lectura del dinamómetro: de 5,3 N con 6 kg a 11,63 N con 24 kg. La fuerza aumenta, pero la aceleración disminuye, porque la masa crece más rápido que la fuerza.',
          fuente: 'Informe de Física «Movimiento y aceleración del agua», Grupo 2, 2.º BGU “A” (17/11/2026). Docente: Cristhian Lata.',
        },
        preguntas: [
          {
            tipo: 'opcion',
            enunciado: 'Si agregan un quinto galón (30 kg) a la patineta, ¿qué esperan que marque el dinamómetro?',
            opciones: [
              { texto: 'Más de 11,63 N, porque hay más masa que mover.', correcta: true },
              { texto: 'Menos de 5,3 N, porque la patineta ya está en movimiento.', porque: 'Cada galón agregado aumentó la lectura; no hay razón para que baje.' },
              { texto: 'Lo mismo que con cuatro galones.', porque: 'Revisen la tabla: la lectura cambió en cada ensayo.' },
            ],
            pista: 'Miren cómo cambió la lectura de la balanza en cada ensayo.',
            explicacion: 'Con más peso, la lectura del dinamómetro sigue subiendo.',
          },
        ],
      },
      {
        titulo: 'Del litro al kilo',
        guia: { quien: 'rumi', texto: 'Antes de cargar, piensen: ¿cuánto pesa el agua de un galón?' },
        narrativa: 'Antes de medir fuerzas, hay que saber cuánta masa se está moviendo.',
        datos: {
          titulo: 'Archivo · Práctica de laboratorio',
          lineas: [
            'Materiales: patineta, galones de agua de 6 L, balanza de mano (máx. 12 kg) y cuerda.',
            'Conversión del equipo: 6 L × (1000 cm³ / 1 L) × (1 g / 1 cm³) × (1 kg / 1000 g) = 6 kg.',
            'Se fue aumentando la cantidad de galones en cada medición.',
          ],
          fuente: 'Informe de Física «Movimiento y aceleración del agua», 2.º BGU “A” (17/11/2026). Docente: Cristhian Lata.',
        },
        preguntas: [
          {
            tipo: 'numero',
            enunciado: 'Una familia sube 4 galones de 6 L. ¿Cuál es la masa total del agua que transporta?',
            respuesta: 24,
            tolerancia: 0,
            unidad: 'kg',
            pista: 'Calculen el volumen total y usen la conversión del archivo: 1 L de agua equivale a 1 kg.',
            explicacion: '4 × 6 L = 24 L, es decir, 24 kg de agua.',
          },
          {
            tipo: 'opcion',
            enunciado: '¿Qué dato hace posible la conversión «1 L de agua = 1 kg»?',
            opciones: [
              { texto: 'La gravedad convierte los litros en kilogramos.', porque: 'La gravedad se relaciona con el peso (en newtons), no con la conversión de volumen a masa.' },
              { texto: 'La densidad del agua es 1 g/cm³ y 1 L contiene 1000 cm³.', correcta: true },
              { texto: 'Todos los líquidos tienen la misma masa por litro.', porque: 'Cada líquido tiene su propia densidad; la equivalencia 1 L = 1 kg vale para el agua.' },
              { texto: 'El agua no tiene masa, solo volumen.', porque: 'Si no tuviera masa, no costaría esfuerzo cargarla.' },
            ],
            pista: 'Miren el factor (1 g / 1 cm³) de la conversión del archivo.',
            explicacion: 'Densidad 1 g/cm³ × 1000 cm³ = 1000 g = 1 kg.',
          },
        ],
      },
      {
        titulo: 'La patineta del laboratorio',
        guia: { quien: 'killa', texto: '¡Al laboratorio! Elijan la carga, jalen la patineta y miren lo que marca el dinamómetro.' },
        narrativa: 'Repitan la práctica del Grupo 2: carguen la patineta con 1, 2, 3 y 4 galones, jálenla y registren la fuerza en la bitácora.',
        datos: {
          titulo: 'Archivo · Indicaciones del laboratorio',
          lineas: [
            'Cada galón contiene 6 L de agua, es decir, 6 kg.',
            'La balanza de mano, usada como dinamómetro, mide la fuerza al jalar la patineta.',
            'Segunda ley de Newton: F = m · a, por lo tanto a = F / m.',
          ],
          fuente: 'Procedimiento y registro de datos del informe de Física del Grupo 2.',
        },
        preguntas: [
          {
            tipo: 'laboratorio',
            enunciado: 'Laboratorio virtual: elijan la carga, jalen la patineta y registren los cuatro ensayos.',
            masaGalon: 6,
            ensayos: [
              { galones: 1, fuerza: 5.3 },
              { galones: 2, fuerza: 6.7 },
              { galones: 3, fuerza: 9.4 },
              { galones: 4, fuerza: 11.63 },
            ],
            pista: 'Prueben las cuatro cargas: cada ensayo se anota solo en la bitácora.',
            explicacion: 'Bitácora completa: con más masa, la fuerza medida aumentó.',
          },
          {
            tipo: 'numeros',
            enunciado: 'Con los datos de su bitácora, calculen la aceleración de cada ensayo, con dos decimales.',
            unidad: 'm/s²',
            campos: [
              { etiqueta: 'Ensayo 1', respuesta: 0.883, tolerancia: 0.011, mostrar: '0,88' },
              { etiqueta: 'Ensayo 2', respuesta: 0.558, tolerancia: 0.011, mostrar: '0,56' },
              { etiqueta: 'Ensayo 3', respuesta: 0.522, tolerancia: 0.011, mostrar: '0,52' },
              { etiqueta: 'Ensayo 4', respuesta: 0.485, tolerancia: 0.011, mostrar: '0,48' },
            ],
            pista: 'Dividan la fuerza (N) entre la masa (kg) y redondeen a dos decimales.',
            explicacion: 'a₁ = 0,88 · a₂ ≈ 0,56 · a₃ = 0,52 · a₄ = 0,48 m/s².',
          },
        ],
      },
      {
        titulo: 'Leer los resultados',
        guia: { quien: 'rumi', texto: 'Piensen en mi familia subiendo galones cada día. ¿Qué nos dicen sus resultados?' },
        narrativa: 'Los números ya están. Ahora hay que entender qué le dicen a la comunidad.',
        preguntas: [
          {
            tipo: 'opcion',
            enunciado: 'De 6 kg a 24 kg, la fuerza subió de 5,3 N a 11,63 N, pero la aceleración bajó de 0,88 a 0,48 m/s². ¿Cómo lo explica la segunda ley de Newton?',
            opciones: [
              { texto: 'La aceleración depende solo de la fuerza.', porque: 'Si fuera así, al aumentar la fuerza también aumentaría la aceleración.' },
              { texto: 'La masa y la aceleración son directamente proporcionales.', porque: 'Revisen la tabla: cuando la masa aumenta, ¿la aceleración sube o baja?' },
              { texto: 'La aceleración es inversamente proporcional a la masa: la masa creció más rápido que la fuerza, por eso la aceleración disminuyó.', correcta: true },
              { texto: 'Los datos contradicen la segunda ley de Newton.', porque: 'Los datos cumplen a = F / m; comparen cuánto crece la masa frente a la fuerza.' },
            ],
            pista: 'La masa se multiplicó por 4; la fuerza, aproximadamente por 2,2.',
            explicacion: 'Con más masa, la misma tendencia de fuerza produce menos aceleración.',
          },
          {
            tipo: 'opcion',
            enunciado: 'El equipo advirtió que sus resultados pueden tener errores de medición. ¿Cuál fue la causa principal que reportaron?',
            opciones: [
              { texto: 'El agua cambió de masa durante el experimento.', porque: 'La masa de agua de cada galón no cambia al moverla.' },
              { texto: 'Usaron galones de distintos tamaños.', porque: 'Todos los galones eran de 6 L.' },
              { texto: 'La patineta aumentó la gravedad.', porque: 'La gravedad no depende de la patineta.' },
              { texto: 'Usaron una balanza de mano en lugar de un dinamómetro calibrado y una superficie con irregularidades.', correcta: true },
            ],
            pista: 'Revisen las observaciones cualitativas y las recomendaciones del informe.',
            explicacion: 'Reconocer las fuentes de error es parte de hacer ciencia.',
          },
          {
            tipo: 'opcion',
            enunciado: 'Con el canal bloqueado, una familia debe subir 120 L de agua al día hasta su parcela (20 galones). ¿Qué conclusión del experimento aplica?',
            opciones: [
              { texto: 'Cuanta más agua se carga, menos fuerza se necesita.', porque: 'La tabla muestra lo contrario: la fuerza aumentó con la masa.' },
              { texto: 'Mover más masa exige más fuerza: cargar el agua a mano no es sostenible y conviene un sistema que la conduzca por gravedad.', correcta: true },
              { texto: 'Basta con jalar más rápido para que el esfuerzo desaparezca.', porque: 'Acelerar una masa mayor exige una fuerza mayor, no menor.' },
              { texto: 'Si las fuerzas están balanceadas, el agua sube sola.', porque: 'Con fuerzas balanceadas la fuerza neta es cero: el agua no se pone en movimiento por sí misma.' },
            ],
            pista: '120 L son 120 kg. ¿Qué pasó con la fuerza cada vez que aumentó la masa?',
            explicacion: 'El experimento confirma que el agua debe viajar por un canal, no sobre la espalda de las familias.',
          },
        ],
      },
    ],
    recompensa: {
      tipo: 'Clave de transporte hídrico',
      valor: 'a = F / m',
      texto: 'A más masa, más fuerza: cargar el agua no alcanza para regar las parcelas altas.',
    },
    evidencia: {
      id: 'fisica',
      titulo: 'El esfuerzo de cargar agua',
      texto: 'En la práctica, mover 24 kg de agua exigió 11,63 N, frente a 5,3 N con 6 kg. Transportar el agua a mano no resuelve el problema de la comunidad.',
    },
    dialogoFinal: [
      { quien: 'rumi', texto: 'Ya vieron cuánto pesa el agua. Ahora hay que contar cada litro: cuánta tenemos y cuánto nos dura.' },
    ],
  },

  /* ===================== MISIÓN 4 · MATEMÁTICAS ===================== */
  /* Las 10 preguntas del cuestionario se reparten en 4 minijuegos. */
  {
    id: 'matematicas',
    medalla: 'Reservorio de agua',
    audioMedalla: 'assets/audio/12-matematicas-medalla.mp3', // voz del narrador al ganar la medalla
    numero: 4,
    area: 'Matemáticas',
    titulo: 'El tiempo del agua',
    objetivo: 'Calcular volúmenes, tiempos y repartos para organizar los turnos de riego entre las parcelas.',
    color: '#94722a',
    dialogoInicio: [
      { quien: 'killa', audio: 'assets/audio/11-matematicas-entrar.mp3', texto: 'Rumi guarda agua en un reservorio junto a su parcela. Antes de repartirla, necesitamos números claros: cuánta cabe, cuánta queda y cuánto dura.' },
    ],
    retos: [
      {
        titulo: 'El tanque de Rumi',
        guia: { quien: 'rumi', texto: 'Este es mi reservorio. Usen la llave y el grifo para dejar el agua justa.' },
        narrativa: 'El reservorio de Rumi es rectangular y tiene una capacidad de 12 000 litros.',
        preguntas: [
          {
            tipo: 'opcion',
            enunciado: '¿Qué fórmula permite calcular el volumen de agua de un reservorio rectangular?',
            opciones: [
              { texto: 'V = largo × ancho × altura', correcta: true },
              { texto: 'V = largo + ancho', porque: 'Sumar dos medidas no da un volumen: se necesitan tres dimensiones.' },
              { texto: 'V = masa × velocidad', porque: 'Masa × velocidad es una magnitud física (cantidad de movimiento), no un volumen.' },
              { texto: 'V = largo ÷ altura', porque: 'Dividir dos medidas no da el espacio que ocupa el agua.' },
            ],
            pista: 'Un volumen tiene tres dimensiones.',
            explicacion: 'El volumen de un prisma rectangular es el producto de sus tres dimensiones.',
          },
          {
            tipo: 'opcion',
            enunciado: '¿A cuántos litros equivale un metro cúbico de agua?',
            opciones: [
              { texto: '10 litros', porque: 'Piensen en un cubo de 1 m de lado: 1 m = 10 dm, y 1 dm³ = 1 L.' },
              { texto: '100 litros', porque: 'Piensen en un cubo de 1 m de lado: 1 m = 10 dm, y 1 dm³ = 1 L.' },
              { texto: '1 000 litros', correcta: true },
              { texto: '10 000 litros', porque: 'Piensen en un cubo de 1 m de lado: 1 m = 10 dm, y 1 dm³ = 1 L.' },
            ],
            pista: '1 m³ = 10 dm × 10 dm × 10 dm, y 1 dm³ = 1 L.',
            explicacion: '1 m³ = 1000 dm³ = 1000 L.',
          },
          {
            tipo: 'tanque',
            enunciado: 'El reservorio almacena 12 000 litros de agua y se utilizan 3 000 litros. Abran la llave y dejen en el tanque el agua que queda.',
            capacidad: 12000,
            inicial: 12000,
            paso: 500,
            respuesta: 9000,
            pista: 'Al agua almacenada réstenle la que se utilizó.',
            explicacion: '12 000 − 3 000 = 9 000 L.',
          },
          {
            tipo: 'tanque',
            enunciado: 'Ahora el reservorio de 12 000 litros está lleno al 50 %. Vacíen el tanque y vuelvan a llenarlo hasta ese nivel.',
            capacidad: 12000,
            inicial: 0,
            paso: 500,
            respuesta: 6000,
            pista: 'El 50 % es la mitad de la capacidad total.',
            explicacion: '12 000 × 0,5 = 6 000 L.',
          },
        ],
      },
      {
        titulo: 'Lluvia y días',
        guia: { quien: 'killa', texto: 'Llegaron las lluvias. Calculemos cuánta agua entra y cuánta se gasta.' },
        narrativa: 'La temporada de lluvias llegó. Killa anota cuánta agua se recoge y cuánta se gasta cada día.',
        preguntas: [
          {
            tipo: 'numero',
            enunciado: 'Si se recolectan 2 500 litros de agua de lluvia cada día durante 4 días, ¿cuántos litros se almacenan?',
            respuesta: 10000,
            tolerancia: 0,
            unidad: 'L',
            pista: 'Multipliquen lo recolectado por día por el número de días.',
            explicacion: '2 500 × 4 = 10 000 L.',
          },
          {
            tipo: 'numero',
            enunciado: 'Una parcela necesita 500 litros de agua diarios. ¿Cuántos litros necesitará durante 6 días?',
            respuesta: 3000,
            tolerancia: 0,
            unidad: 'L',
            pista: 'Multipliquen el consumo diario por el número de días.',
            explicacion: '500 × 6 = 3 000 L.',
          },
        ],
      },
      {
        titulo: 'Repartir la tierra',
        guia: { quien: 'rumi', texto: 'Mi terreno se reparte entre tres familias. Muevan las cercas para que sea justo.' },
        narrativa: 'Para organizar los turnos de riego, primero hay que dividir bien el terreno.',
        datos: {
          titulo: 'Archivo · Geometría de las parcelas',
          lineas: [
            'Las parcelas pueden ser rectangulares, cuadradas o irregulares, y se miden en metros cuadrados o hectáreas.',
            'Área de un rectángulo: A = b × h.',
            'Área de un trapecio: A = ((B + b) × h) / 2.',
          ],
          fuente: 'Documento de Matemáticas del Grupo 2.',
        },
        preguntas: [
          {
            tipo: 'dividir',
            enunciado: 'El terreno de Rumi mide 30 m de largo y 10 m de ancho (300 m²). Muevan las cercas para dividirlo en 3 parcelas iguales.',
            largo: 30,
            ancho: 10,
            inicial: [7, 22],
            pista: 'Todas las parcelas tienen el mismo ancho, así que basta con que tengan el mismo largo.',
            explicacion: 'Tres parcelas de 10 m × 10 m: cada una podrá recibir el mismo turno de riego.',
          },
          {
            tipo: 'numero',
            enunciado: 'Si un agricultor tiene 300 m² de terreno y desea dividirlo en 3 parcelas iguales, ¿cuántos metros cuadrados tendrá cada una?',
            respuesta: 100,
            tolerancia: 0,
            unidad: 'm²',
            pista: 'Dividan la superficie total entre el número de parcelas.',
            explicacion: '300 ÷ 3 = 100 m² por parcela.',
          },
          {
            tipo: 'opcion',
            enunciado: '¿Cuál es el principal objetivo de implementar un sistema de riego en las parcelas altas?',
            opciones: [
              { texto: 'Aumentar la temperatura del terreno.', porque: 'El riego aporta agua, no calor.' },
              { texto: 'Proporcionar agua a los cultivos cuando las lluvias son insuficientes.', correcta: true },
              { texto: 'Eliminar la necesidad de preparar el suelo.', porque: 'El suelo se sigue preparando, con o sin riego.' },
              { texto: 'Evitar el crecimiento de las plantas.', porque: 'El objetivo es justamente que las plantas crezcan.' },
            ],
            pista: 'Recuerden de qué dependen hoy las parcelas altas sin riego.',
            explicacion: 'Sin riego, las parcelas altas dependen solo de la lluvia.',
          },
        ],
      },
      {
        titulo: 'Gota a gota',
        guia: { quien: 'killa', texto: 'Con pocos litros, cómo regamos importa tanto como cuánta agua tenemos.' },
        narrativa: 'Con pocos litros disponibles, cómo se aplica el agua importa tanto como cuánta hay.',
        datos: {
          titulo: 'Archivo · Métodos de riego',
          lineas: [
            'Goteo: entrega pequeñas cantidades de agua cerca de las raíces mediante tuberías y goteros.',
            'Aspersión: reparte el agua en gotas, simulando la lluvia, sobre superficies amplias.',
            'Surcos: conduce el agua por canales entre las hileras, aprovechando la pendiente y la gravedad.',
            'Captación de lluvia: recolecta y almacena el agua en tanques o reservorios.',
          ],
          fuente: 'FAO y MAGAP, Manual de riego parcelario (2014); documento de Matemáticas del Grupo 2.',
        },
        preguntas: [
          {
            tipo: 'opcion',
            enunciado: '¿Cuál es la principal ventaja del riego por goteo en el cultivo de quinua?',
            opciones: [
              { texto: 'Distribuye el agua directamente cerca de las raíces.', correcta: true },
              { texto: 'Inunda completamente la parcela.', porque: 'El goteo hace lo contrario: entrega poca agua y de forma controlada.' },
              { texto: 'Elimina la necesidad de agua.', porque: 'Ningún sistema elimina la necesidad de agua; solo la aprovecha mejor.' },
              { texto: 'Aumenta la evaporación.', porque: 'Al aplicar el agua junto a las raíces, el goteo reduce las pérdidas.' },
            ],
            pista: 'Lean la descripción del goteo en el archivo.',
            explicacion: 'Menos agua desperdiciada significa más parcelas regadas con el mismo volumen.',
          },
          {
            tipo: 'opcion',
            enunciado: '¿Qué sucede si una parcela de quinua recibe menos agua de la necesaria durante su crecimiento?',
            opciones: [
              { texto: 'Puede disminuir su desarrollo y producción.', correcta: true },
              { texto: 'La planta deja de necesitar nutrientes.', porque: 'La falta de agua no elimina la necesidad de nutrientes.' },
              { texto: 'La cosecha aumenta automáticamente.', porque: 'Recuerden la evidencia de Biología: con poca agua, la producción baja.' },
              { texto: 'El suelo produce agua por sí mismo.', porque: 'El suelo retiene humedad, pero no la produce.' },
            ],
            pista: 'Conecten esta pregunta con la evidencia que obtuvieron en Biología.',
            explicacion: 'Por eso el reparto tiene que garantizar agua suficiente a cada parcela.',
          },
        ],
      },
    ],
    recompensa: {
      tipo: 'Plan de distribución',
      valor: 'TURNOS',
      texto: 'Medir el volumen, saber cuánto dura y repartir por igual: así se organizan los turnos de riego.',
    },
    evidencia: {
      id: 'matematicas',
      titulo: 'Las cuentas del agua',
      texto: 'Un reservorio de 12 000 L lleno al 50 % guarda 6 000 L; con una parcela que usa 500 L diarios, alcanza para 12 días. Medir y dividir permite organizar turnos justos.',
    },
    dialogoFinal: [
      { quien: 'killa', texto: 'Ya sabemos medir, calcular y repartir. Falta lo más difícil: elegir una solución viable para todas las familias.' },
    ],
  },

  /* ===================== MISIÓN 5 · EMPRENDIMIENTO Y GESTIÓN ===================== */
  {
    id: 'emprendimiento',
    medalla: 'Tres hojas de soluciones',
    audioMedalla: 'assets/audio/14-emprendimiento-medalla.mp3', // voz del narrador al ganar la medalla
    numero: 5,
    area: 'Emprendimiento y Gestión',
    titulo: 'Una solución para la comunidad',
    objetivo: 'Evaluar la viabilidad, los recursos, los costos y los beneficios de las alternativas para las familias de Lloa.',
    color: '#2f4a3a',
    dialogoInicio: [
      { quien: 'rumi', audio: 'assets/audio/13-emprendimiento-entrar.mp3', texto: 'El consejo comunitario evaluó varias ideas en una matriz. Su propuesta está guardada en una caja con candado, y solo quien entienda la matriz podrá abrirla.' },
    ],
    retos: [
      {
        titulo: 'La matriz del consejo',
        guia: { quien: 'rumi', texto: 'El consejo borró los totales de la matriz. Súmenlos y descubran qué idea ganó.' },
        narrativa: 'Cada idea se calificó del 1 al 3 en cuatro criterios.',
        datos: {
          titulo: 'Archivo · Matriz de necesidades viables',
          lineas: [
            'Idea A: construcción y venta de canales de captación de agua desde fuentes naturales para parcelas altas.',
            'Idea B: venta e instalación de tanques y reservorios para almacenar agua de riego.',
            'Idea C: servicio de recolección, almacenamiento y distribución de agua lluvia para agricultores.',
          ],
          tabla: {
            cabeceras: ['Criterio', 'A', 'B', 'C'],
            filas: [
              ['Responde a la necesidad inmediata', '1', '2', '3'],
              ['Es viable con recursos y organización disponibles', '2', '3', '3'],
              ['Mantiene un costo accesible', '2', '2', '3'],
              ['Favorece la equidad y la sostenibilidad', '3', '3', '3'],
            ],
          },
          fuente: 'ABP Producto intermedio, Emprendimiento y Gestión. Derik Sinche, Jhon Ambato y Alison Ramírez.',
        },
        preguntas: [
          {
            tipo: 'numeros',
            enunciado: 'El consejo borró la fila del total. Sumen los puntos de cada idea en los cuatro criterios.',
            unidad: 'pts',
            campos: [
              { etiqueta: 'Idea A', respuesta: 8, tolerancia: 0, mostrar: '8' },
              { etiqueta: 'Idea B', respuesta: 10, tolerancia: 0, mostrar: '10' },
              { etiqueta: 'Idea C', respuesta: 12, tolerancia: 0, mostrar: '12' },
            ],
            pista: 'Sumen la columna de cada idea, de arriba hacia abajo.',
            explicacion: 'Idea A: 8 · Idea B: 10 · Idea C: 12 puntos.',
          },
          {
            tipo: 'opcion',
            enunciado: 'Según la matriz, ¿qué idea es la más viable y en qué criterio se separa más de la idea A?',
            opciones: [
              { texto: 'La idea B, porque es la única que favorece la equidad.', porque: 'Las tres ideas obtuvieron 3 en equidad y sostenibilidad.' },
              { texto: 'La idea C (12 puntos): responde mucho mejor a la necesidad inmediata (3 frente a 1).', correcta: true },
              { texto: 'La idea A, porque obtuvo el puntaje más alto.', porque: 'Revisen sus sumas: la idea A obtuvo 8 puntos.' },
              { texto: 'La idea C, porque es la más costosa.', porque: 'En «costo accesible», la idea C obtuvo la puntuación más alta: es la más accesible.' },
            ],
            pista: 'Primero busquen el total más alto; luego comparen fila por fila con la idea A.',
            explicacion: 'La diferencia más grande está en la necesidad inmediata: 3 frente a 1.',
          },
          {
            tipo: 'clasificar',
            enunciado: 'Clasifiquen cada elemento de la matriz como bien o como servicio.',
            categorias: ['Bien', 'Servicio'],
            elementos: [
              ['Tanques, depósitos y reservorios', 0],
              ['Instalación y distribución de los tanques', 1],
              ['Tuberías, filtros y materiales de construcción', 0],
              ['Construcción e instalación de canales desde fuentes naturales', 1],
            ],
            pista: 'Un bien es tangible y pertenece al consumidor; un servicio es intangible y ocurre durante la transacción.',
            explicacion: 'Toda solución combina bienes (materiales) con servicios (trabajo e instalación).',
          },
        ],
      },
      {
        titulo: 'Las preguntas del consejo',
        guia: { quien: 'killa', texto: 'Respondan las preguntas del consejo y fíjense en la letra de cada respuesta. ¡La van a necesitar!' },
        narrativa: 'En la tapa de la caja hay cinco preguntas. Anoten la letra de cada respuesta correcta: la necesitarán.',
        preguntas: [
          {
            tipo: 'opcion',
            enunciado: 'Pregunta 1. ¿Cuál es el principal problema que enfrentan las parcelas agrícolas altas?',
            opciones: [
              { texto: 'Falta de maquinaria.', porque: 'La maquinaria no es el problema central de la misión.' },
              { texto: 'Falta de agua para el riego.', correcta: true },
              { texto: 'Exceso de cultivos.', porque: 'El problema no es que sobren cultivos, sino lo que necesitan para crecer.' },
            ],
            pista: 'Recuerden lo que dijo Killa al comienzo.',
            explicacion: 'Respuesta B.',
          },
          {
            tipo: 'opcion',
            enunciado: 'Pregunta 2. ¿Qué civilización antigua destacó por construir canales para controlar y distribuir el agua?',
            opciones: [
              { texto: 'Mesopotamia.', correcta: true },
              { texto: 'Roma.', porque: 'Roma es famosa por sus acueductos urbanos, pero busquen la civilización que nació entre dos ríos y dependía de canales de riego.' },
              { texto: 'Grecia.', porque: 'Busquen la civilización que nació entre los ríos Tigris y Éufrates.' },
            ],
            pista: 'Su nombre significa «tierra entre ríos».',
            explicacion: 'Respuesta A.',
          },
          {
            tipo: 'opcion',
            enunciado: 'Pregunta 3. ¿Cuál es una alternativa sostenible para aprovechar el agua de lluvia?',
            opciones: [
              { texto: 'Dejar que se desperdicie.', porque: 'Desperdiciarla es lo contrario de aprovecharla.' },
              { texto: 'Contaminar los ríos.', porque: 'Eso no es sostenible.' },
              { texto: 'Recolectarla y almacenarla en reservorios.', correcta: true },
            ],
            pista: 'Piensen en la idea C de la matriz.',
            explicacion: 'Respuesta C.',
          },
          {
            tipo: 'opcion',
            enunciado: 'Pregunta 4. ¿Qué sistema permite distribuir el agua directamente a las plantas y evitar desperdicios?',
            opciones: [
              { texto: 'Riego por goteo.', correcta: true },
              { texto: 'Tala de árboles.', porque: 'La tala no distribuye agua; además, perjudica el suelo.' },
              { texto: 'Quema de terrenos.', porque: 'La quema no es un sistema de riego.' },
            ],
            pista: 'Lo estudiaron en la misión de Matemáticas.',
            explicacion: 'Respuesta A.',
          },
          {
            tipo: 'opcion',
            enunciado: 'Pregunta 5. ¿Qué construcción inca permitía cultivar en laderas empinadas y reducir la erosión del suelo?',
            opciones: [
              { texto: 'Los andenes.', correcta: true },
              { texto: 'Las colcas.', porque: 'Las colcas eran depósitos para almacenar productos agrícolas.' },
              { texto: 'Los acueductos romanos.', porque: 'Son una obra de Roma, no de los incas.' },
            ],
            pista: 'Lo vieron en la misión de Historia: son terrazas.',
            explicacion: 'Respuesta A. Esta pregunta no forma parte del código.',
          },
        ],
      },
      {
        titulo: 'El candado de la comunidad',
        guia: { quien: 'rumi', texto: 'Las respuestas del consejo, en orden, abren la caja. Giren las ruedas del candado.' },
        narrativa: 'La caja tiene un candado de cuatro dígitos. En la tapa dice: «Las respuestas del consejo, en orden, abren el camino».',
        preguntas: [
          {
            tipo: 'codigo',
            enunciado: 'Ingresen el código de cuatro dígitos.',
            respuesta: '2131',
            pista: 'Conviertan en números las letras de las preguntas 1 a 4: A = 1, B = 2, C = 3.',
            explicacion: 'Código 2 – 1 – 3 – 1: B, A, C, A. La caja se abre.',
          },
        ],
      },
    ],
    recompensa: {
      tipo: 'Propuesta sustentada',
      valor: '2 – 1 – 3 – 1',
      texto: 'Una idea viable responde a la necesidad, se organiza con los recursos disponibles, cuesta poco y es justa.',
    },
    evidencia: {
      id: 'emprendimiento',
      titulo: 'Viabilidad comunitaria',
      texto: 'La matriz del consejo favorece la recolección de agua lluvia (12 puntos) por su costo accesible y su viabilidad; los canales desde fuentes naturales (8 puntos) responden menos a la necesidad inmediata.',
    },
    dialogoFinal: [
      { quien: 'killa', texto: 'El candado se abrió. Y dentro de la caja hay algo más: un mensaje grabado desde las parcelas más altas… en inglés.' },
    ],
  },
];

/* ---------- RETO FINAL DE INGLÉS ---------- */
/* Audio: cuando tengan la grabación, guárdenla en assets/audio y escriban
   su ruta en «archivo», por ejemplo: archivo: 'assets/audio/mensaje-andes.mp3'.
   Mientras «archivo» esté vacío, el navegador lee el texto en voz alta. */
const MISION_INGLES = {
  id: 'ingles',
  medalla: 'Radio de los Andes',
  audioMedalla: 'assets/audio/17-ingles-medalla.mp3', // voz del narrador al ganar la medalla
  numero: 6,
  area: 'Inglés',
  titulo: 'El mensaje de los Andes',
  objetivo: 'Escuchar un mensaje en inglés y responder tres preguntas de comprensión para obtener la última pista.',
  color: '#8a4a3a',
  dialogoInicio: [
    { quien: 'killa', audio: 'assets/audio/15-ingles-entrar.mp3', texto: 'Escúchenlo con atención; pueden repetirlo las veces que necesiten. Las preguntas aparecerán cuando lo reproduzcan.' },
  ],
  retos: [
    {
      titulo: 'Listen carefully',
      guia: { quien: 'killa', texto: 'La grabación está en inglés. Escúchenla con atención; pueden repetirla las veces que quieran.' },
      narrativa: 'Una grabadora vieja, envuelta en un poncho. Rumi presiona el botón.',
      audio: {
        archivo: '',
        texto: `Hello, guardians of the quinoa. This is a message from the high fields of Lloa. Our main irrigation canal is blocked, and the water does not arrive easily to the plots on the hill. The main problem is the difference in height between the water source and the plots. Before we choose a new irrigation system, we must study the land, the slope, the location of the water sources, and the need to transport the water. Last season, some farmers received very little water because the distribution was not fair. To improve this situation, we will organize irrigation shifts and keep the canals clean. Please listen carefully, and help us decide. Every drop counts.`,
      },
      preguntas: [
        {
          tipo: 'opcion',
          enunciado: `1. An agricultural community had plots located in a high area, where water from the irrigation canals did not arrive easily. What was the main factor that made its distribution difficult?`,
          opciones: [
            { texto: `The lack of sunlight on the crops.`, porque: `Listen again: the message talks about the water source and the plots.` },
            { texto: `The difference in height between the water source and the plots.`, correcta: true },
            { texto: `The presence of crops of different species.`, porque: `The message does not mention different species.` },
            { texto: `The number of agricultural workers.`, porque: `The message does not mention workers.` },
          ],
          pista: `Listen for the sentence that begins with “The main problem is…”.`,
          explicacion: `Correct: the main problem is the difference in height.`,
        },
        {
          tipo: 'opcion',
          enunciado: `2. A community wanted to implement an irrigation system to supply agricultural plots located at a higher altitude than their water source. What should they consider before selecting the system?`,
          opciones: [
            { texto: `Only the size of the plots.`, porque: `The message lists more than one thing to study.` },
            { texto: `The type of crop and its coloration.`, porque: `Color is not mentioned in the message.` },
            { texto: `The land, the slope, the location of the water sources, and the need to transport the resource.`, correcta: true },
            { texto: `Only the number of farmers.`, porque: `The message lists more than one thing to study.` },
          ],
          pista: `Listen for “Before we choose a new irrigation system, we must study…”.`,
          explicacion: `Correct: land, slope, water sources and transport.`,
        },
        {
          tipo: 'opcion',
          enunciado: `3. The farmers in a high area received insufficient amounts of water because of an inadequate distribution of the resource. What measure helped improve this situation?`,
          opciones: [
            { texto: `To increase water consumption indiscriminately.`, porque: `Using more water does not make the distribution fair.` },
            { texto: `To organize irrigation shifts and improve distribution through proper canals.`, correcta: true },
            { texto: `To water only the plots closest to the source.`, porque: `That would make the distribution even less fair.` },
            { texto: `To suspend the maintenance of the canals.`, porque: `The message says to keep the canals clean.` },
          ],
          pista: `Listen for “To improve this situation, we will…”.`,
          explicacion: `Correct: irrigation shifts and clean canals.`,
        },
      ],
    },
  ],
  recompensa: {
    tipo: 'Pista final',
    valor: 'EVERY DROP COUNTS',
    texto: 'El agua debe llegar a las parcelas y repartirse con justicia: el canal y la organización van juntos.',
  },
  evidencia: {
    id: 'ingles',
    titulo: 'El mensaje de los Andes',
    texto: 'La dificultad principal es la diferencia de altura. Antes de elegir un sistema hay que estudiar el terreno, la pendiente y las fuentes; organizar turnos y mantener limpios los canales mejora la distribución.',
  },
  dialogoFinal: [
    { quien: 'rumi', texto: 'Ahora tienen todas las evidencias. Es momento de decidir el futuro del canal.' },
  ],
};

/* ---------- DECISIÓN FINAL: EL FUTURO DEL CANAL ---------- */
const DECISION = {
  evidenciasMinimas: 3,   // evidencias que deben seleccionar
  palabrasMinimas: 20,    // longitud mínima de la justificación
  introduccion: { quien: 'killa', audio: 'assets/audio/18-decision-killa.mp3', texto: 'Llegó el momento. Comparen las alternativas, elijan las evidencias que las respaldan y expliquen su decisión en pocas líneas.' },
  alternativas: [
    {
      id: 'A',
      nombre: 'Rehabilitación del canal',
      descripcion: 'Despejar la tierra, las piedras y la maleza, reparar los tramos dañados y devolver al canal su capacidad de conducir el agua por gravedad.',
      ventajas: [
        'Recupera la conducción por gravedad, sin bombas (Historia).',
        'Llega más agua a las parcelas altas, que la quinua necesita para formar sus granos (Biología).',
        'Las familias dejan de cargar el agua a mano (Física).',
      ],
      desventajas: [
        'Requiere materiales, herramientas y mucho trabajo comunitario.',
        'Sin reglas de reparto, el agua se sigue perdiendo: en Tumbaco la distribución solo alcanzó 37,95 %.',
        'Necesita mantenimiento periódico.',
      ],
      costo: 'Medio',
      resolucion: 'La comunidad convocó una minka y, en pocas semanas, el canal volvió a llevar agua hasta las parcelas altas. Rumi advierte que, sin reglas de reparto, las familias más cercanas a la fuente podrían tomar más de lo justo: el siguiente paso será organizarse.',
    },
    {
      id: 'B',
      nombre: 'Distribución por turnos',
      descripcion: 'Organizar horarios para que cada parcela reciba, por turnos, una parte justa del agua disponible.',
      ventajas: [
        'Costo bajo: solo requiere organización y acuerdos.',
        'Reparte el agua con equidad entre las familias (Matemáticas).',
        'Se puede aplicar de inmediato.',
      ],
      desventajas: [
        'No aumenta el agua: con el canal bloqueado hay muy poca para repartir.',
        'Si el agua no llega a las parcelas altas, los turnos no la hacen subir (Física).',
        'Exige control y que todos cumplan los horarios.',
      ],
      costo: 'Bajo',
      resolucion: 'La comunidad acordó turnos de riego y el reparto fue más justo. Pero por el canal bloqueado llega poca agua, y las parcelas más altas siguen esperando. Killa llevará las evidencias a la próxima asamblea para despejar el canal.',
    },
    {
      id: 'C',
      nombre: 'Propuesta combinada',
      descripcion: 'Rehabilitar el canal mediante una minka y, cuando el agua vuelva a llegar, repartirla con turnos de riego.',
      ventajas: [
        'Recupera el agua y, además, la reparte con justicia.',
        'Coincide con el mensaje de los Andes: turnos de riego y canales en buen estado.',
        'El trabajo comunitario reduce el costo de la rehabilitación.',
      ],
      desventajas: [
        'Es la alternativa que exige más organización.',
        'Necesita acuerdos sostenidos entre todas las familias.',
        'Combina los costos de las obras y del control de turnos.',
      ],
      costo: 'Medio',
      resolucion: 'La comunidad despejó el canal con una minka y acordó turnos de riego. El agua volvió a bajar por gravedad y cada familia sabe cuándo le toca regar. La quinua de las parcelas altas recuperó su hilo de agua.',
    },
  ],
  cierre: [
    { quien: 'killa', audio: 'assets/audio/19-cierre-killa.mp3', texto: 'Hemos escuchado su propuesta. Cuidar el agua y la quinua en Lloa exige conocer el pasado y el entorno.' },
    { quien: 'rumi', texto: 'Gracias, guardianes de la quinua. Con sus argumentos, nuestra comunidad podrá dar los siguientes pasos.' },
    { quien: 'killa', texto: 'Toda gota cuenta.' },
  ],
};
