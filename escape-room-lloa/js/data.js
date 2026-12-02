/* =========================================================================
   YAKU ÑAN: EL SECRETO DE LAS ACEQUIAS — Contenido del juego
   -------------------------------------------------------------------------
   Todo el texto, preguntas y respuestas viven aquí para que el docente
   pueda editarlos sin tocar el motor (game.js).

   Fuentes:
   - Guion teatral "Yaku Ñan: El secreto de las acequias" (diálogos).
   - Ficha de Historia "El legado del agua" (Misión 1).
   - Ficha de Biología 001 (Castro-Albán et al., 2023) + guion (Misión 2).
   - Informe de Física, 2.ª ley de Newton, tabla real de 4 ensayos (Misión 3).
   - Quizizz de 10 preguntas sobre acequias / ARCA (Misión 4).
   - Matriz de viabilidad y "Preguntas para la sala" (Misión 5).
   - Documento de Inglés "4 Key Ideas" + lectura del guion (Misión 6).

   Formato de diálogo: [hablante, texto]
   Hablantes: narr, killa, inti, sisa, yaku, visit, act (acotación escénica)
   ========================================================================= */

const GAME_DATA = {
  title: 'Yaku Ñan',
  subtitle: 'El secreto de las acequias',
  tagline: 'Misión Lloa — Guardianes de la Quinua',
  course: '3.º de Bachillerato General Unificado',
  motto: '¡El agua es vida, cuidarla es responsabilidad de todos!',

  /* ---------------------------------------------------------------- */
  characters: {
    narr:  { name: 'Narrador',  role: 'Guía de la historia',
             desc: 'Presenta la historia, describe las acciones y conecta los acontecimientos.',
             func: 'Te acompaña entre escena y escena.' },
    killa: { name: 'Killa',     role: 'Agricultor de Lloa',
             desc: 'Agricultor de Lloa que cultiva quinua y conoce la importancia del agua.',
             func: 'Descubre la acequia obstruida y defiende sus cultivos.' },
    inti:  { name: 'Inti',      role: 'Joven investigador',
             desc: 'Joven curioso de la comunidad, encargado de investigar y encontrar las pistas.',
             func: 'Revisa tus respuestas y encuentra el último mensaje.' },
    sisa:  { name: 'Sisa',      role: 'Dirigente comunitario',
             desc: 'Dirigente comunitario que organiza a los habitantes y busca soluciones.',
             func: 'Guarda el cuaderno con los seis registros y entrega las evidencias.' },
    yaku:  { name: 'Yaku',      role: 'Gota de agua',
             desc: 'Una gota de agua que puede hablar y que representa el recorrido del agua por las acequias.',
             func: 'Quiere volver a recorrer los campos de quinua.' },
    visit: { name: 'Visitante', role: 'Tu equipo',
             desc: 'Participante que deberá resolver los desafíos y ayudar a la comunidad.',
             func: 'Supera las seis misiones y toma la decisión final.' }
  },

  /* ---------------------------------------------------------------- */
  intro: [
    'En las montañas de los Andes ecuatorianos se encuentra Lloa, una comunidad donde la agricultura es una de las principales actividades de sus habitantes.',
    'Allí, Killa trabaja diariamente en sus terrenos, donde cultiva quinua, un alimento andino que necesita condiciones adecuadas para crecer.',
    'Sin embargo, el agua que permite mantener sus cultivos está llegando con dificultad.',
    'Una mañana, mientras Killa revisaba sus terrenos, notó que el agua no circulaba como de costumbre. Caminó siguiendo el recorrido de la acequia hasta encontrar acumulaciones de tierra, piedras, hojas y basura.'
  ],

  problem: [
    ['killa', '¡Esto no puede seguir así! La acequia está obstruida y el agua apenas llega a los cultivos. Si no hacemos algo pronto, nuestra producción de quinua podría verse afectada.'],
    ['act',   'Inti se acerca mientras observa la acequia.'],
    ['inti',  '¿Qué ocurrió, Killa? Ayer pasé por aquí y el agua todavía circulaba.'],
    ['killa', 'Ese es precisamente el problema, Inti. Las acequias necesitan mantenimiento. No podemos esperar a que se deterioren completamente para actuar.'],
    ['act',   'Yaku aparece desde un costado.'],
    ['yaku',  '¡Y tampoco se olviden de mí! Soy Yaku, una pequeña gota de agua. Mi recorrido debería continuar por estas acequias hasta llegar a los cultivos, pero ahora encuentro obstáculos por todas partes.'],
    ['inti',  '¡Una gota que habla! Esto sí que es extraño. ¿Puedes contarnos qué está pasando?'],
    ['yaku',  'Claro. Antes podía recorrer las acequias sin dificultades, pero ahora encuentro basura, piedras y sedimentos que impiden que el agua avance correctamente. Si las acequias no reciben mantenimiento, muchos cultivos pueden quedarse sin el agua que necesitan.'],
    ['killa', 'Entonces tenemos que encontrar una solución antes de que el problema empeore.'],
    ['act',   'En ese momento aparece Sisa con un antiguo cuaderno que encontró en el centro comunitario.'],
    ['sisa',  '¡Esperen! Creo que tengo algo que puede ayudarnos. Encontré este cuaderno entre los documentos de nuestra comunidad. Tiene seis registros relacionados con el agua, la agricultura y el mantenimiento de las acequias.'],
    ['inti',  '¿Y qué dicen esos registros?'],
    ['sisa',  'Cada uno contiene una pista que debemos descubrir mediante diferentes conocimientos. Hay seis desafíos y necesitamos resolverlos todos para completar el registro.'],
    ['yaku',  '¡Eso significa que podremos descubrir cómo recuperar mi recorrido!'],
    ['killa', 'Pero no podemos hacerlo solos. Necesitamos a alguien que nos ayude a investigar y resolver los desafíos.'],
    ['act',   'El visitante se acerca al grupo.'],
    ['inti',  '¡Tú! Justamente necesitamos ayuda. ¿Estarías dispuesto a acompañarnos?'],
    ['sisa',  'Tendrás que superar seis misiones. Cada una te permitirá conseguir una evidencia para encontrar la mejor solución al problema de nuestras acequias.'],
    ['yaku',  '¡Vamos! Cada pista que encontremos será un paso más para que pueda volver a recorrer los campos de quinua.'],
    ['narr',  'Así comienza la investigación. El visitante acepta ayudar a los habitantes de Lloa y se prepara para descubrir el secreto de las acequias. Sisa abre el cuaderno y encuentra el primer registro.']
  ],

  /* ================================================================
     MISIONES
     Tipos de etapa:
       sort    -> clasificar tarjetas en grupos (arrastrar o tocar)
       match   -> relacionar: cada grupo acepta una sola tarjeta
       order   -> ordenar una secuencia
       quiz    -> preguntas: single | multi | fill
       numeric -> candado numérico (con tabla opcional)
     ================================================================ */
  missions: [
    /* ---------------------------------------------------------- 1 */
    {
      id: 'historia', subject: 'Historia', title: 'El legado del agua',
      scene: 'historia', guide: 'sisa', icon: 'scroll',
      objective: 'Analiza las fuentes históricas sobre el agua en los Andes.',
      intro: [
        ['sisa',  'El primer registro habla de nuestros antepasados y de los conocimientos que desarrollaron para aprovechar el agua. Antes de buscar soluciones, debemos comprender cómo las comunidades han utilizado los sistemas de riego a lo largo del tiempo.'],
        ['killa', 'Nuestros antepasados construyeron sistemas para conducir el agua hacia los terrenos agrícolas. Gracias a estos conocimientos, muchas comunidades pudieron desarrollar la agricultura y aprovechar mejor los recursos naturales.'],
        ['inti',  'También debemos recordar que estos sistemas necesitan mantenimiento. No basta con construirlos; debemos conservarlos para que sigan funcionando.'],
        ['yaku',  '¡Exactamente! Mi recorrido por las acequias es parte de una historia mucho más antigua. Las personas han buscado diferentes maneras de transportar y aprovechar el agua.'],
        ['sisa',  'Visitante, observa la información histórica que tienes delante. Debes analizar los acontecimientos, reconocer la importancia de los sistemas de riego y responder correctamente las preguntas.'],
        ['inti',  'Si consigues resolverlas, encontrarás la primera evidencia del cuaderno.']
      ],
      stages: [
        {
          type: 'sort', title: 'Crítica de fuentes',
          instr: 'Lee las dos fuentes y clasifica cada idea según la fuente que la expresa.',
          passage: [
            { h: 'Fuente A · Pedro Cieza de León, Crónica del Perú, 1553',
              t: '«En todo este reino del Perú… tenían tan grandes acequias de agua para regar sus heredades, que es cosa de espanto verlas, porque las traían por lugares ásperos y por sierras tan altas que parece imposible poderse hacer… Con estas acequias se regaban grandes provincias, y todo el año había mantenimiento. Ningún cacique ni particular osaba tomar el agua fuera de su turno, que para ello había leyes y guardas rigurosas.»' },
            { h: 'Fuente B · Adaptado de Wright y Valencia Zegarra, Tipón, 2006',
              t: '«La ingeniería incaica representa una obra maestra de planificación de recursos. Las fuentes demuestran que los canales no solo tenían un fin práctico de irrigación, sino también ceremonial. El control y distribución del agua estaba intrínsecamente ligado al poder teocrático del Inca, sirviendo como una demostración física de su capacidad para ordenar el caos de la naturaleza y legitimar su dominio sobre los pueblos.»' }
          ],
          bins: [ { id: 'A', label: 'Fuente A · Cronista del siglo XVI' }, { id: 'B', label: 'Fuente B · Investigadores del siglo XXI' } ],
          items: [
            { t: 'Admira las acequias llevadas por sierras tan altas que parecía imposible construirlas.', bin: 'A' },
            { t: 'Con las acequias se regaban grandes provincias y todo el año había mantenimiento.', bin: 'A' },
            { t: 'Nadie tomaba el agua fuera de su turno: había leyes y guardas rigurosas.', bin: 'A' },
            { t: 'Los canales tenían también un fin ceremonial.', bin: 'B' },
            { t: 'El control del agua estaba ligado al poder teocrático del Inca.', bin: 'B' },
            { t: 'Distribuir el agua servía para legitimar su dominio sobre los pueblos.', bin: 'B' }
          ],
          hints: [
            'La Fuente A es un cronista que describe con admiración lo que ve y las normas del reparto del agua.',
            'La Fuente B interpreta un significado religioso y político: poder, ceremonia y legitimidad.'
          ],
          success: 'La Fuente A destaca la admiración y las normas; la Fuente B, el significado religioso y político del agua.'
        },
        {
          type: 'sort', title: 'El pasado en el presente',
          instr: '¿Qué sigue vivo desde los tiempos andinos y qué problema es nuevo? Clasifica cada tarjeta.',
          bins: [ { id: 'P', label: 'Permanencias · siguen vivas hoy' }, { id: 'C', label: 'Cambios · problemas actuales' } ],
          items: [
            { t: 'Limpieza comunitaria de los canales', bin: 'P' },
            { t: 'Turnos para distribuir el agua', bin: 'P' },
            { t: 'Trabajo colectivo para conservar las fuentes hídricas', bin: 'P' },
            { t: 'Uso de acequias, canales de riego y reservorios', bin: 'P' },
            { t: 'Contaminación por productos químicos', bin: 'C' },
            { t: 'Sobreexplotación de aguas subterráneas', bin: 'C' },
            { t: 'Crecimiento de las ciudades', bin: 'C' },
            { t: 'Cambio climático', bin: 'C' }
          ],
          hints: [
            'Las permanencias son prácticas comunitarias que nuestros abuelos ya hacían.',
            'Los cambios son problemas que no existían en la época incaica, como los químicos o el crecimiento urbano.'
          ],
          success: 'Las mingas, los turnos y el trabajo colectivo siguen vivos. ¡Son parte de nuestro legado!'
        },
        {
          type: 'quiz', title: 'El sello del cronista',
          instr: 'Responde las preguntas del registro histórico para abrir el sello.',
          questions: [
            { q: '¿Qué cultura construyó los Puquios de Nazca, en la región de Ica (Perú)?',
              options: ['La cultura inca', 'La cultura Nasca', 'La cultura cañari', 'La cultura quitu'], answer: 1,
              explain: 'Los puquios no pertenecen al periodo inca: los construyó la cultura Nasca en el periodo Intermedio Temprano, entre los siglos V y VII d. C.' },
            { q: '¿Qué desafío geográfico resolvieron los Puquios de Nazca?',
              options: ['Lluvias excesivas que inundaban los cultivos', 'Un clima extremadamente seco y la escasez de agua superficial', 'El frío de los glaciares', 'La falta de caminos entre los pueblos'], answer: 1,
              explain: 'En un desierto con pocas lluvias, construyeron canales subterráneos que captaban el agua de los acuíferos y la llevaban a las zonas agrícolas.' },
            { q: 'Causas: ¿por qué el Estado Inca necesitaba controlar rígidamente el agua?',
              options: ['Porque el agua era indispensable para la agricultura y la alimentación, y su reparto organizado evitaba conflictos', 'Porque quería venderla a otros pueblos', 'Porque el agua solo se usaba en ceremonias', 'Porque no existían acequias'], answer: 0,
              explain: 'El agua era indispensable para la agricultura, la alimentación y el crecimiento de las poblaciones.' },
            { q: 'Consecuencias: ¿qué impacto generó ese control del agua?',
              options: ['Desapareció el trabajo comunitario', 'Organizó el trabajo comunitario, mejoró la producción de alimentos y fortaleció la autoridad del Inca', 'Se abandonaron los cultivos', 'Cada familia tomó el agua cuando quiso'], answer: 1,
              explain: 'También generó dependencia de las autoridades encargadas de distribuir el agua.' }
          ],
          hints: [
            'Revisa el periodo: los puquios son anteriores a los incas.',
            'Piensa en para qué sirve el agua en una sociedad agrícola y en quién organizaba el trabajo.'
          ],
          success: 'Sello histórico abierto.'
        }
      ],
      evidence: {
        title: 'El legado del agua',
        text: 'Desde nuestros antepasados, la limpieza de canales, los turnos de agua y el trabajo colectivo mantienen vivas las acequias.'
      },
      outro: [
        ['visit', '¡Listo! He encontrado la respuesta.'],
        ['sisa',  '¡Excelente! Primera evidencia conseguida.'],
        ['act',   'Sisa entrega la primera tarjeta y la coloca sobre el cuaderno.'],
        ['killa', 'Ahora sabemos que cuidar las acequias también significa conservar los conocimientos y el trabajo de las generaciones anteriores.'],
        ['yaku',  'Y todavía hay mucho por descubrir. ¡Continuemos!'],
        ['act',   'Al intentar avanzar, Inti observa una pequeña planta de quinua junto a la acequia.'],
        ['inti',  'Miren esta planta. Está creciendo cerca del recorrido del agua. ¿Saben qué relación tiene con nuestro problema?'],
        ['killa', 'Muchísima. La quinua es un cultivo andino que puede adaptarse a determinadas condiciones ambientales, pero necesita recursos y cuidados para desarrollarse correctamente.'],
        ['sisa',  'Entonces, el segundo registro debe ayudarnos a comprender esa relación.']
      ]
    },

    /* ---------------------------------------------------------- 2 */
    {
      id: 'biologia', subject: 'Biología', title: 'La vida en los Andes',
      scene: 'biologia', guide: 'killa', icon: 'leaf',
      objective: 'Relaciona las necesidades de la quinua con su ambiente.',
      intro: [
        ['killa', 'La quinua es importante para nuestra comunidad porque forma parte de nuestra producción agrícola y alimentación. Sin embargo, para desarrollarse necesita condiciones adecuadas, como nutrientes, luz, agua y un suelo apropiado.'],
        ['yaku',  'Yo también formo parte de ese proceso. El agua es fundamental para los seres vivos y participa en diferentes funciones de las plantas.'],
        ['inti',  'Además, debemos comprender que los organismos se relacionan con el ambiente. Si alteramos sus condiciones, podemos afectar su desarrollo.'],
        ['sisa',  'Visitante, en este desafío tendrás que relacionar las características de los seres vivos con su ambiente. Analiza la información sobre la quinua, sus necesidades y la importancia del agua.'],
        ['killa', 'Recuerda que proteger las acequias también ayuda a conservar las condiciones necesarias para la agricultura.']
      ],
      stages: [
        {
          type: 'match', title: 'Lo que necesita la quinua',
          instr: 'Relaciona cada necesidad de la planta de quinua con la función que cumple.',
          bins: [ { id: 'agua', label: '💧 Agua' }, { id: 'luz', label: '☀️ Luz' }, { id: 'nut', label: '🌱 Nutrientes' }, { id: 'suelo', label: '🟫 Suelo apropiado' } ],
          items: [
            { t: 'Transporta los nutrientes desde las raíces y participa en la fotosíntesis.', bin: 'agua' },
            { t: 'Aporta la energía que la planta usa en la fotosíntesis para producir su alimento.', bin: 'luz' },
            { t: 'Permiten formar tallos, hojas y panojas durante el crecimiento.', bin: 'nut' },
            { t: 'Sostiene las raíces y almacena el agua y los minerales.', bin: 'suelo' }
          ],
          hints: [
            'La fotosíntesis necesita dos cosas de esta lista: una da energía y la otra es materia prima que además transporta nutrientes.',
            'El suelo es el "hogar" de las raíces: las sostiene y guarda agua y minerales.'
          ],
          success: 'Agua, luz, nutrientes y suelo: si falta uno, la quinua no se desarrolla bien.'
        },
        {
          type: 'quiz', title: 'La ficha de investigación',
          instr: 'Lee el resumen de la fuente científica y responde.',
          passage: [
            { h: 'Ficha 001 · Castro-Albán, Castro-Gómez y Alvarado-Capó (2023)',
              t: 'Variabilidad morfoagronómica de quinua (Chenopodium quinoa Willd.) nativa tipo Chimborazo en Ecuador. Agronomía Mesoamericana, 34(3). La investigación se realizó con 100 plantas de quinua nativa de Chimborazo (cantón Colta). Los investigadores identificaron diferencias en la altura, el color del tallo, el tamaño de las hojas y las panojas, y los días necesarios para la cosecha. Estas variaciones demuestran que dentro de una misma población de quinua pueden existir plantas con características diferentes.' }
          ],
          questions: [
            { q: '¿Cuál es el nombre científico de la quinua estudiada?',
              options: ['Zea mays', 'Chenopodium quinoa Willd.', 'Solanum tuberosum', 'Phaseolus vulgaris'], answer: 1,
              explain: 'Chenopodium quinoa Willd. es la quinua, un cultivo andino.' },
            { q: '¿Qué encontraron los investigadores al estudiar 100 plantas de quinua nativa de Chimborazo?',
              options: ['Que todas las plantas eran idénticas', 'Diferencias en altura, color del tallo, tamaño de hojas y panojas, y días a la cosecha', 'Que la quinua no necesita agua', 'Que la quinua solo crece en la Costa'], answer: 1,
              explain: 'Dentro de una misma población pueden existir plantas con características diferentes: eso es variabilidad.' },
            { q: '¿Por qué es valiosa esa variabilidad de la quinua?',
              options: ['Porque permite conservar características útiles para mejorar la producción y la adaptación al ambiente', 'Porque hace que la quinua sea más difícil de cultivar', 'Porque elimina la necesidad de riego', 'No tiene ninguna utilidad'], answer: 0,
              explain: 'La ficha observa que algunas características pueden ser útiles para mejorar la producción y la adaptación a las condiciones ambientales.' },
            { q: 'Si una acequia obstruida altera las condiciones del ambiente, ¿qué le ocurre a la quinua?',
              options: ['Crece más rápido', 'No le pasa nada', 'Su desarrollo se afecta porque deja de recibir el agua que necesita', 'Se transforma en otra especie'], answer: 2,
              explain: 'Los organismos se relacionan con su ambiente: si alteramos sus condiciones, podemos afectar su desarrollo.' }
          ],
          hints: [
            'Toda la información está en la ficha: léela con calma.',
            'Recuerda lo que dijo Inti: si alteramos las condiciones del ambiente, afectamos el desarrollo de los organismos.'
          ],
          success: 'Ficha de investigación descifrada.'
        },
        {
          type: 'order', title: 'La cadena del problema',
          instr: 'Ordena la cadena de causas y efectos, desde la acequia obstruida hasta la cosecha.',
          items: [
            'Se acumulan basura, piedras y sedimentos en la acequia.',
            'El agua no circula y apenas llega a los cultivos.',
            'El suelo pierde humedad.',
            'La quinua no recibe el agua que necesita y su desarrollo se afecta.',
            'Baja la producción de quinua de la comunidad.'
          ],
          hints: [
            'Empieza por lo que Killa encontró en la acequia.',
            'El último eslabón afecta a toda la comunidad: la producción.'
          ],
          success: '¡Cadena reconstruida! Ahora sabemos por qué el agua debe llegar a los cultivos.'
        }
      ],
      evidence: {
        title: 'La vida en los Andes',
        text: 'La quinua necesita agua, luz, nutrientes y un suelo apropiado. Si la acequia se obstruye, el cultivo no se desarrolla.'
      },
      outro: [
        ['visit', '¡He terminado!'],
        ['inti',  'Vamos a comprobarlo… ¡Correcto! Aquí está la segunda evidencia.'],
        ['act',   'Inti guarda la tarjeta junto a la primera.'],
        ['yaku',  '¡Qué bien! Ahora sabemos por qué es importante que el agua llegue a los cultivos.'],
        ['killa', 'Pero todavía no sabemos cómo organizar el trabajo para limpiar las acequias. Necesitamos mover materiales, retirar piedras y transportar herramientas.'],
        ['inti',  'Eso me recuerda algo. En nuestro proyecto realizamos un experimento para comprender cómo se mueven los objetos cuando aplicamos una fuerza.'],
        ['sisa',  '¡Entonces el siguiente registro debe estar relacionado con la Física!'],
        ['yaku',  '¡Por fin! Quiero descubrir qué tiene que ver una fuerza con mi recorrido.']
      ]
    },

    /* ---------------------------------------------------------- 3 */
    {
      id: 'fisica', subject: 'Física', title: 'La fuerza que mueve el agua',
      scene: 'fisica', guide: 'inti', icon: 'cart',
      objective: 'Analiza los cuatro ensayos del carrito con la 2.ª ley de Newton.',
      intro: [
        ['killa', 'Para realizar el mantenimiento de las acequias necesitamos transportar herramientas y materiales. Comprender cómo se mueven los objetos puede ayudarnos a organizar mejor estas actividades.'],
        ['inti',  'En nuestro experimento utilizamos un carrito que transportaba recipientes de agua. Realizamos cuatro ensayos para estudiar la relación entre la masa, la fuerza y la aceleración.'],
        ['yaku',  '¿Y cómo se relacionan esas tres cosas?'],
        ['inti',  'Mediante la segunda ley de Newton. Esta establece que la fuerza neta aplicada sobre un objeto es igual al producto de su masa por su aceleración.'],
        ['sisa',  'Su expresión matemática es F = m × a. F es la fuerza en newtons (N), m la masa en kilogramos (kg) y a la aceleración en metros por segundo al cuadrado (m/s²).'],
        ['killa', 'Visitante, ahora tendrás que analizar los resultados de nuestros cuatro ensayos. Observa los datos de masa, fuerza y aceleración obtenidos con el carrito.'],
        ['yaku',  '¡No olvides utilizar las unidades correctas! Los resultados nos ayudarán a comprender mejor el movimiento del carrito.']
      ],
      stages: [
        {
          type: 'numeric', title: 'La fuerza de cada ensayo',
          instr: 'En el informe, la fuerza registrada corresponde al peso de cada recipiente: F = P = m · g, con g = 9,81 m/s². Calcula la fuerza de cada ensayo (redondea a dos decimales).',
          table: {
            head: ['Ensayo', 'Masa m (kg)', 'g (m/s²)', 'Fuerza F (N)'],
            rows: [ ['1', '0,170', '9,81', '{F1}'], ['2', '0,300', '9,81', '{F2}'], ['3', '0,560', '9,81', '{F3}'], ['4', '0,375', '9,81', '{F4}'] ]
          },
          fields: [
            { id: 'F1', answer: 1.67, tol: 0.011, unit: 'N' },
            { id: 'F2', answer: 2.94, tol: 0.011, unit: 'N' },
            { id: 'F3', answer: 5.49, tol: 0.011, unit: 'N' },
            { id: 'F4', answer: 3.68, tol: 0.011, unit: 'N' }
          ],
          hints: [
            'Multiplica la masa por 9,81. Ejemplo del ensayo 1: 0,170 × 9,81 = 1,6677…',
            'Redondea a dos decimales: 1,6677 se escribe 1,67. Puedes usar coma o punto.'
          ],
          success: 'Fuerzas registradas: 1,67 N · 2,94 N · 5,49 N · 3,68 N.'
        },
        {
          type: 'numeric', title: 'Despeja la aceleración',
          instr: 'Usa la segunda ley de Newton despejada, a = F / m, con las fuerzas que obtuviste. Calcula la aceleración de cada ensayo (dos decimales).',
          table: {
            head: ['Ensayo', 'Fuerza F (N)', 'Masa m (kg)', 'Aceleración a (m/s²)'],
            rows: [ ['1', '1,67', '0,170', '{a1}'], ['2', '2,94', '0,300', '{a2}'], ['3', '5,49', '0,560', '{a3}'], ['4', '3,68', '0,375', '{a4}'] ]
          },
          fields: [
            { id: 'a1', answer: 9.82, tol: 0.021, unit: 'm/s²' },
            { id: 'a2', answer: 9.80, tol: 0.021, unit: 'm/s²' },
            { id: 'a3', answer: 9.80, tol: 0.021, unit: 'm/s²' },
            { id: 'a4', answer: 9.81, tol: 0.021, unit: 'm/s²' }
          ],
          hints: [
            'Divide la fuerza para la masa. Ensayo 1: 1,67 ÷ 0,170.',
            'Todos los resultados están muy cerca de 9,8 m/s².'
          ],
          success: 'Aceleraciones: 9,82 · 9,80 · 9,80 · 9,81 m/s².'
        },
        {
          type: 'quiz', title: 'Compara los ensayos',
          instr: 'Compara los cuatro ensayos y explica la relación entre fuerza, masa y aceleración.',
          questions: [
            { q: '¿Qué ensayo necesitó la mayor fuerza y por qué?',
              options: ['El ensayo 1, porque tenía la menor masa', 'El ensayo 3, porque transportaba la mayor masa (0,560 kg)', 'El ensayo 4, porque fue el último', 'Todos necesitaron la misma fuerza'], answer: 1,
              explain: 'A mayor masa, mayor fuerza: el ensayo 3 registró 5,49 N.' },
            { q: 'Si la masa permanece constante y aumenta la fuerza, ¿qué sucede con la aceleración?',
              options: ['Disminuye', 'Permanece igual', 'Aumenta en la misma proporción, porque a = F / m', 'Se vuelve cero'], answer: 2,
              explain: 'La aceleración es directamente proporcional a la fuerza neta cuando la masa no cambia.' },
            { q: '¿Por qué la aceleración salió casi igual (≈ 9,8 m/s²) en los cuatro ensayos?',
              options: ['Porque el carrito siempre iba a la misma velocidad', 'Porque la fuerza registrada era el peso (P = m · g): al dividirla para la masa se obtiene la gravedad', 'Porque el dinamómetro estaba dañado', 'Porque los recipientes estaban vacíos'], answer: 1,
              explain: 'El informe recomienda medir también la fuerza horizontal de tracción y el tiempo para calcular la aceleración real del carrito.' }
          ],
          hints: [
            'Busca en la tabla la masa más grande.',
            'Mira la fórmula a = F / m: si el numerador crece y el denominador no cambia…'
          ],
          success: 'Has completado el desafío de Física.'
        }
      ],
      evidence: {
        title: 'La fuerza que mueve el agua',
        text: 'Mover más masa exige más fuerza (F = m · a). Retirar piedras, sedimentos y transportar herramientas requiere organizar el trabajo.'
      },
      outro: [
        ['visit', '¡Ya tengo los resultados!'],
        ['inti',  'Revisemos… ¡Lo conseguiste! Has completado el desafío de Física.'],
        ['sisa',  'Aquí tienes la tercera evidencia.'],
        ['killa', 'Ahora comprendemos mejor cómo actúan las fuerzas y cómo podemos aplicar estos conocimientos a las actividades de mantenimiento.'],
        ['yaku',  '¡Cada vez estamos más cerca! Pero todavía necesitamos saber cuánto tiempo tarda el agua en recorrer nuestros sistemas.'],
        ['inti',  'Es verdad. No podemos organizar el riego sin comprender cuánta agua circula y cuánto tiempo necesitamos para cada tarea.'],
        ['sisa',  '¡El siguiente registro es de Matemáticas! Abrámoslo.']
      ]
    },

    /* ---------------------------------------------------------- 4 */
    {
      id: 'matematicas', subject: 'Matemáticas', title: 'El tiempo del agua',
      scene: 'matematicas', guide: 'sisa', icon: 'gate',
      objective: 'Abre las 10 compuertas de la acequia resolviendo cada problema.',
      intro: [
        ['sisa',  'Para aprovechar correctamente el agua necesitamos realizar cálculos. Uno de los conceptos más importantes es el caudal, que representa el volumen de agua que circula durante un determinado tiempo.'],
        ['yaku',  '¡Yo conozco muy bien ese recorrido! Cuando el caudal cambia, también puede cambiar el tiempo que tarda el agua en llegar a un espacio.'],
        ['killa', 'Por eso necesitamos calcularlo. Si conocemos el volumen y el tiempo, podemos determinar el caudal: Q = V / t.'],
        ['sisa',  'Visitante, la acequia tiene diez compuertas cerradas. Cada problema resuelto abre una compuerta y deja pasar a Yaku.'],
        ['killa', 'Analiza los datos y realiza las operaciones necesarias.']
      ],
      stages: [
        {
          type: 'quiz', gates: true, title: 'Las diez compuertas',
          instr: 'Resuelve cada problema para abrir la compuerta y que el agua avance.',
          questions: [
            { q: '¿Qué sucede cuando una acequia presenta grietas o filtraciones?',
              options: ['Aumenta la cantidad de agua disponible.', 'Se pierde agua antes de llegar a los cultivos.', 'Mejora la fertilidad del suelo.', 'Se elimina la necesidad de mantenimiento.'], answer: 1,
              explain: 'El agua se escapa por las grietas y no llega completa a los cultivos.' },
            { q: '¿Cuáles de los siguientes factores pueden provocar obstrucciones en las acequias?',
              options: ['La acumulación de basura, piedras y sedimentos.', 'La utilización de reservorios.', 'La distribución del agua.', 'La organización de mingas.'], answer: 0,
              explain: 'Basura, piedras y sedimentos bloquean el paso del agua.' },
            { q: 'Una acequia presenta tres problemas: pierde 20 litros de agua por minuto, tiene sedimentos que reducen su capacidad y posee basura que bloquea el paso. ¿Qué medidas ayudan a solucionar estos problemas? Selecciona dos.',
              options: ['Retirar los sedimentos acumulados.', 'Aumentar el caudal sin limpiar el canal.', 'Ignorar las filtraciones.', 'Retirar la basura y reparar las grietas.'], answer: [0, 3],
              explain: 'Retirar sedimentos recupera la capacidad; retirar basura y reparar grietas evita bloqueos y pérdidas.' },
            { type: 'fill', q: 'La falta de mantenimiento de las acequias puede provocar ___, dificultando la circulación del agua.',
              options: ['Obstrucciones', 'Mayor producción', 'Filtración natural beneficiosa', 'Mayor fertilidad'], answer: 0,
              explain: 'Sin mantenimiento se acumulan materiales que obstruyen el canal.' },
            { q: '¿Por qué la obstrucción de las acequias representa un problema para los agricultores de Lloa?',
              options: ['Porque impide cultivar cualquier tipo de producto.', 'Porque aumenta las precipitaciones.', 'Porque elimina las fuentes naturales de agua.', 'Porque puede disminuir la producción y generar pérdidas económicas.'], answer: 3,
              explain: 'Menos agua en los cultivos significa menos producción y pérdidas para las familias.' },
            { q: 'Una acequia transporta 240 litros de agua por minuto. Si una obstrucción reduce el flujo en un 25 %, ¿cuántos litros se transportarán por minuto?',
              options: ['210 litros', '200 litros', '160 litros', '180 litros'], answer: 3,
              explain: '25 % de 240 = 60 L. Entonces 240 − 60 = 180 L por minuto (o 240 × 0,75 = 180).' },
            { q: 'Una comunidad debe limpiar 1.200 metros de acequia. Si 8 agricultores trabajan al mismo ritmo y cada uno limpia 25 metros por hora, ¿cuántas horas necesitan para terminar?',
              options: ['6 horas', '8 horas', '5 horas', '10 horas'], answer: 0,
              explain: 'Juntos limpian 8 × 25 = 200 m por hora. 1.200 ÷ 200 = 6 horas.' },
            { q: '¿Quiénes deben participar en el mantenimiento de los sistemas de riego comunitarios? Selecciona dos respuestas.',
              options: ['Los agricultores y usuarios del agua.', 'Únicamente los turistas.', 'Las juntas administradoras de los sistemas de riego.', 'Solamente los comerciantes.'], answer: [0, 2],
              explain: 'El mantenimiento es responsabilidad de quienes usan el agua y de las juntas que administran el sistema.' },
            { q: '¿En qué períodos es importante realizar la limpieza de los canales de riego, según la ARCA?',
              options: ['Antes y después del período invernal.', 'Solamente durante el verano.', 'Únicamente cuando no existe agua.', 'Cada diez años.'], answer: 0,
              explain: 'La limpieza antes y después del invierno prepara el canal para las lluvias y retira lo que estas arrastran.' },
            { q: '¿Qué se consigue al conservar adecuadamente las acequias?',
              options: ['Evitar por completo las lluvias.', 'Eliminar la necesidad de cultivar.', 'Mantener la circulación del agua y favorecer la producción agrícola.', 'Transformar los canales artificiales en naturales.'], answer: 2,
              explain: '¡Compuerta final abierta! El agua circula y los cultivos producen.' }
          ],
          hints: [
            'En los porcentajes: calcula cuánto es el 25 % y réstalo del total.',
            'En el problema del trabajo: suma primero lo que limpian todos juntos en una hora.',
            'En las preguntas de "selecciona dos", ambas respuestas deben ayudar de verdad a la acequia.'
          ],
          success: '¡Las diez compuertas están abiertas!'
        }
      ],
      evidence: {
        title: 'El tiempo del agua',
        text: 'Una obstrucción del 25 % baja el flujo de 240 a 180 L/min. Trabajando juntos, 8 agricultores limpian 1.200 m en 6 horas.'
      },
      outro: [
        ['visit', '¡He terminado!'],
        ['inti',  'Comprobemos los resultados.'],
        ['sisa',  '¡Correcto! Con un 25 % de obstrucción la acequia pasa de 240 a 180 litros por minuto, y 8 agricultores trabajando juntos limpian 1.200 metros en solo 6 horas.'],
        ['yaku',  '¡Ahora sabemos cuánta agua se pierde cuando me bloquean el paso! Esto nos ayudará a comprender mejor el aprovechamiento del agua.'],
        ['killa', 'Sin embargo, conocer los cálculos no es suficiente. También debemos decidir cómo vamos a solucionar el problema de las acequias.'],
        ['sisa',  'Precisamente. Tenemos que pensar en los recursos, la organización y los costos que implica mantenerlas.'],
        ['inti',  'Entonces, el siguiente desafío será de Emprendimiento y Gestión.']
      ]
    },

    /* ---------------------------------------------------------- 5 */
    {
      id: 'emprendimiento', subject: 'Emprendimiento y Gestión', title: 'Una solución para todos',
      scene: 'emprendimiento', guide: 'sisa', icon: 'chart',
      objective: 'Completa la matriz de viabilidad y elige la propuesta más viable.',
      intro: [
        ['sisa',  'Hemos investigado el problema y reunido información, pero ahora necesitamos convertir nuestros conocimientos en una propuesta que realmente funcione.'],
        ['killa', 'No podemos elegir cualquier solución. Debemos pensar en las necesidades de los agricultores y en los recursos que tenemos disponibles.'],
        ['yaku',  'También debemos evitar que el problema vuelva a repetirse. No serviría de mucho limpiar las acequias una sola vez y olvidarnos de ellas.'],
        ['inti',  'Por eso hemos preparado una matriz de viabilidad. Nos permitirá analizar las alternativas considerando cuatro criterios importantes.'],
        ['sisa',  'Necesidad inmediata, recursos y organización disponibles, costo accesible, y equidad y sostenibilidad.'],
        ['killa', 'Cada criterio se califica del 1 al 3, donde 1 es bajo, 2 es medio y 3 es alto.'],
        ['sisa',  'Tu misión consiste en comparar las tres alternativas, sumar los resultados e identificar cuál es la propuesta más viable para nuestra comunidad.']
      ],
      stages: [
        {
          type: 'numeric', title: 'Matriz de viabilidad',
          instr: 'Suma las calificaciones de cada alternativa para obtener su puntaje total.',
          alternatives: true,
          table: {
            head: ['Criterio', 'A · Mingas periódicas', 'B · Servicio especializado', 'C · Equipo comunitario permanente'],
            rows: [
              ['Responde a la necesidad inmediata', '3', '1', '2'],
              ['Es viable con los recursos y organizaciones disponibles', '2', '2', '2'],
              ['Mantiene un costo accesible', '2', '3', '1'],
              ['Favorece la equidad y sostenibilidad', '3', '2', '3'],
              ['Total', '{TA}', '{TB}', '{TC}']
            ]
          },
          fields: [
            { id: 'TA', answer: 10, tol: 0 },
            { id: 'TB', answer: 8, tol: 0 },
            { id: 'TC', answer: 8, tol: 0 }
          ],
          hints: [
            'Suma la columna de cada alternativa, de arriba hacia abajo.',
            'Alternativa A: 3 + 2 + 2 + 3.'
          ],
          success: 'Totales: A = 10 · B = 8 · C = 8.'
        },
        {
          type: 'quiz', title: 'Preguntas para la sala',
          instr: 'Responde las preguntas del grupo de Emprendimiento para abrir el último candado.',
          questions: [
            { q: 'Según la matriz de viabilidad, ¿cuál es la propuesta más viable para la comunidad?',
              options: ['A · Mingas periódicas (10 puntos)', 'B · Servicio especializado (8 puntos)', 'C · Equipo comunitario permanente (8 puntos)', 'Ninguna, las tres tienen el mismo puntaje'], answer: 0,
              explain: 'Las mingas obtienen el mayor puntaje: responden a la necesidad inmediata (3) y favorecen la equidad y sostenibilidad (3).' },
            { q: '¿Qué beneficio busca generar el uso de sistemas de riego que aprovechan la energía solar?',
              options: ['Aumentar el consumo de agua.', 'Optimizar el uso del agua en los cultivos.', 'Eliminar la producción agrícola.', 'Incrementar los costos de producción.'], answer: 1,
              explain: 'El riego solar busca usar el agua de forma eficiente.' },
            { q: '¿Cuál es la finalidad de transformar la quinua resistente a la sequía en productos procesados?',
              options: ['Utilizarla únicamente para consumo animal.', 'Reducir la producción agrícola.', 'Comercializar productos nutritivos y generar ingresos.', 'Reemplazar los sistemas de riego.'], answer: 2,
              explain: 'Dar valor agregado a la quinua genera ingresos para las familias.' },
            { q: '¿Qué se busca conseguir mediante la construcción de reservorios y sistemas de recolección pluvial?',
              options: ['Almacenar agua para abastecer los cultivos.', 'Aumentar la contaminación del agua.', 'Disminuir las áreas de cultivo.', 'Evitar la organización comunitaria.'], answer: 0,
              explain: 'Los reservorios guardan agua de lluvia para los cultivos.' },
            { q: '¿Qué característica tienen en común las tres propuestas de solución?',
              options: ['Buscan mejorar la producción agrícola y enfrentar los efectos de la sequía.', 'Se enfocan únicamente en aumentar el comercio.', 'Eliminan la necesidad de utilizar agua en los cultivos.', 'Reemplazan la agricultura por otras actividades.'], answer: 0,
              explain: 'Todas apuntan a mejorar la producción y enfrentar la sequía.' }
          ],
          hints: [
            'Compara los totales que acabas de calcular.',
            'Las propuestas buscan cuidar el agua y mejorar la producción, nunca reducirla.'
          ],
          success: '¡Excelente trabajo!'
        }
      ],
      evidence: {
        title: 'Una solución para todos',
        text: 'Matriz de viabilidad: Mingas periódicas 10 puntos; Servicio especializado 8; Equipo comunitario permanente 8.'
      },
      outro: [
        ['visit', '¡He terminado de comparar las alternativas!'],
        ['sisa',  'Vamos a revisar tu análisis. ¡Excelente trabajo! Has conseguido la quinta evidencia.'],
        ['inti',  'Ahora tenemos una idea más clara de cómo podemos organizar el mantenimiento.'],
        ['yaku',  '¡Eso significa que pronto podré volver a recorrer las acequias!'],
        ['killa', 'Todavía no cantes victoria, Yaku. Nos falta una última misión.'],
        ['inti',  'Es verdad. El cuaderno tiene seis registros y solamente hemos conseguido cinco.'],
        ['sisa',  'La última pista está escrita en otro idioma. Necesitaremos nuestros conocimientos de Inglés.'],
        ['yaku',  '¡No entiendo! ¿Ahora también tengo que aprender otro idioma para llegar a los cultivos?'],
        ['inti',  '(Ríe). No te preocupes, nosotros nos encargaremos de eso.']
      ]
    },

    /* ---------------------------------------------------------- 6 */
    {
      id: 'ingles', subject: 'Inglés', title: 'The last clue',
      scene: 'ingles', guide: 'inti', icon: 'letter',
      objective: 'Read the hidden message and answer in English.',
      intro: [
        ['narr',  'Mientras los habitantes revisaban las cinco evidencias, Inti encontró un pequeño sobre escondido en la última página del cuaderno. En su interior había un mensaje escrito en inglés.'],
        ['inti',  '¡Aquí está! Esta debe ser la última pista.'],
        ['sisa',  '¿Puedes leerlo?'],
        ['inti',  'Lo intentaré. El mensaje habla sobre el agua, la agricultura y la importancia de mantener limpios los canales de riego.'],
        ['yaku',  '¡Eso tiene que ver conmigo! ¡Léelo, por favor!'],
        ['killa', 'Visitante, necesitamos tu ayuda. Para conseguir la última evidencia tendrás que demostrar tus conocimientos de Inglés.']
      ],
      stages: [
        {
          type: 'quiz', title: 'The importance of water',
          instr: 'Read the message and answer the questions.',
          passage: [
            { h: 'THE IMPORTANCE OF WATER',
              t: 'Water is essential for agriculture. Farmers need water to grow crops such as quinoa. Irrigation canals help transport water to the fields. However, these canals need regular maintenance. People should remove garbage, stones and mud to keep the water flowing. Community work helps protect water resources and agriculture.' }
          ],
          questions: [
            { q: 'Why is water important for agriculture?',
              options: ['Because farmers need water to grow crops such as quinoa.', 'Because water makes the canals dirty.', 'Because quinoa grows better without water.', 'Because farmers sell water to tourists.'], answer: 0,
              explain: '"Farmers need water to grow crops such as quinoa."' },
            { q: 'What do irrigation canals transport?',
              options: ['Garbage and stones.', 'Water to the fields.', 'Quinoa to the market.', 'People to the city.'], answer: 1,
              explain: '"Irrigation canals help transport water to the fields."' },
            { q: 'What should people remove from the canals?',
              options: ['Water and fish.', 'Quinoa plants.', 'Garbage, stones and mud.', 'Nothing at all.'], answer: 2,
              explain: '"People should remove garbage, stones and mud to keep the water flowing."' },
            { q: 'Why is community work important?',
              options: ['It helps protect water resources and agriculture.', 'It makes the canals longer.', 'It stops the rain.', 'It is not important.'], answer: 0,
              explain: '"Community work helps protect water resources and agriculture."' }
          ],
          hints: [
            'Every answer is written in the text. Look for the same key words.',
            'Question 4: look at the last sentence of the message.'
          ],
          success: 'Message decoded!'
        },
        {
          type: 'match', title: '4 Key Ideas',
          instr: 'Match each key idea with its description.',
          bins: [
            { id: 'k1', label: 'Cleaning and maintaining the irrigation canals' },
            { id: 'k2', label: 'Taking care of water and using it responsibly' },
            { id: 'k3', label: 'Growing and caring for quinoa' },
            { id: 'k4', label: 'Community involvement and farming in Lloa' }
          ],
          items: [
            { t: 'Remove trash, mud, rocks, and leaves so water can flow through properly.', bin: 'k1' },
            { t: 'Avoid wasting water and protect the sources that supply the irrigation canals.', bin: 'k2' },
            { t: 'Prepare the soil, plant the seeds, control weeds, and look after the crop as it grows.', bin: 'k3' },
            { t: 'Take part in community workdays (mingas), support local farmers, and keep the parish’s farming traditions alive.', bin: 'k4' }
          ],
          hints: [
            'Look for key words: "flow" goes with canals, "seeds" goes with quinoa.',
            '"Mingas" are community workdays.'
          ],
          success: 'All key ideas matched!'
        }
      ],
      evidence: {
        title: 'The last clue',
        text: 'Canals need regular maintenance. Community work helps protect water resources and agriculture.'
      },
      outro: [
        ['visit', '¡He terminado la última misión!'],
        ['inti',  'Revisemos las respuestas… ¡Todas son correctas!'],
        ['sisa',  '¡Lo conseguimos! Tenemos las seis evidencias.'],
        ['killa', 'Ahora sí podemos descubrir qué debemos hacer para solucionar el problema de nuestras acequias.'],
        ['yaku',  '¡Por fin! ¡Ya quiero volver a recorrer los campos!']
      ]
    }
  ],

  /* ================================================================
     DECISIÓN FINAL
     ================================================================ */
  final: {
    title: 'El futuro de las acequias',
    decision: 'Servicio comunitario de mantenimiento',
    intro: [
      ['narr',  'Con las seis evidencias reunidas, los habitantes se acercan al cuaderno para revisar toda la información. Ahora tienen conocimientos históricos, biológicos, físicos, matemáticos, económicos y lingüísticos que les permiten comprender mejor la situación.'],
      ['inti',  'Tenemos todas las pistas, pero todavía debemos tomar una decisión. ¿Cuál de las alternativas será la más conveniente?'],
      ['killa', 'Recuerden que nuestra prioridad es que el agua llegue correctamente a los cultivos de quinua. Necesitamos una solución que podamos mantener y que beneficie a todos los agricultores.'],
      ['yaku',  'Yo quiero volver a recorrer las acequias sin encontrar obstáculos. Pero también quiero que las personas comprendan que el agua es un recurso que debemos cuidar.'],
      ['sisa',  'Visitante, ahora tienes la responsabilidad de ayudarnos a elegir. Elige la alternativa más viable y justifica tu decisión utilizando al menos dos evidencias obtenidas durante las misiones.']
    ],
    alternatives: [
      { id: 'A', name: 'Mingas periódicas', tag: 'Servicio comunitario de mantenimiento',
        text: 'Jornadas comunitarias para retirar basura, hojas, piedras y sedimentos, y revisar el estado de las acequias.', correct: true },
      { id: 'B', name: 'Servicio especializado', tag: 'Contratación externa',
        text: 'Contratar un equipo especializado para realizar la limpieza, reparación y revisión de las acequias.',
        feedback: [['sisa', 'Revisa la quinta evidencia: el servicio especializado obtuvo solo 8 puntos y apenas 1 en "responde a la necesidad inmediata".'], ['killa', 'Necesitamos una solución que responda ya al problema y que podamos sostener entre todos.']] },
      { id: 'C', name: 'Equipo comunitario permanente', tag: 'Grupo de vigilancia',
        text: 'Un grupo encargado de revisar periódicamente las acequias, coordinar las limpiezas y comunicar los daños.',
        feedback: [['sisa', 'Es una idea valiosa, pero en la matriz obtuvo 8 puntos y solo 1 en "mantiene un costo accesible".'], ['inti', 'Busca la alternativa con el puntaje más alto de la matriz.']] }
    ],
    /* Argumentos: las 6 evidencias (válidas) + distractores. */
    distractors: [
      { t: 'El servicio especializado obtuvo 3 puntos en costo accesible.', why: 'Ese dato apoya la alternativa B, no las mingas periódicas.' },
      { t: 'Basta con limpiar las acequias una sola vez.', why: 'Yaku lo dijo: no serviría limpiar una sola vez y olvidarnos. El mantenimiento debe ser periódico.' },
      { t: 'La quinua puede crecer sin agua.', why: 'La evidencia de Biología demuestra lo contrario: la quinua necesita agua para desarrollarse.' }
    ],
    after: [
      ['sisa',  'Interesante propuesta. Gracias por explicarnos por qué consideras que es la mejor opción.'],
      ['killa', 'Estoy de acuerdo. Una buena solución debe responder a las necesidades de los agricultores y permitir que nuestras acequias se mantengan en buenas condiciones.'],
      ['inti',  'Además, no debemos olvidar que el mantenimiento debe ser periódico. Las acequias necesitan revisiones y limpieza para evitar nuevas obstrucciones.'],
      ['yaku',  '¡Entonces todavía tengo esperanza de volver a recorrer los campos!'],
      ['sisa',  'Así será. Con organización, compromiso y participación comunitaria podemos comenzar a recuperar nuestras acequias.']
    ]
  },

  ending: [
    ['narr',  'Después de superar los seis desafíos y analizar las diferentes alternativas, el visitante ha conseguido ayudar a la comunidad de Lloa. Sus conocimientos y las evidencias reunidas permitieron tomar una decisión para mejorar el mantenimiento de las acequias.'],
    ['killa', 'Hoy comprendimos que el agua es fundamental para nuestra agricultura. Cuidar las acequias significa proteger nuestros cultivos de quinua y el trabajo de nuestras familias.'],
    ['inti',  'También aprendimos que cada asignatura nos aporta conocimientos diferentes. La Historia nos permitió conocer el legado de los sistemas de riego; la Biología nos ayudó a comprender las necesidades de los cultivos; la Física y las Matemáticas nos permitieron analizar el movimiento y el aprovechamiento del agua.'],
    ['sisa',  'Por otra parte, Emprendimiento nos enseñó a evaluar soluciones y organizar nuestros recursos, mientras que el Inglés nos permitió comprender información sobre el cuidado del agua.'],
    ['yaku',  'Y yo aprendí que no basta con que el agua exista. También necesitamos personas que se preocupen por cuidarla y mantener los caminos por donde circula.'],
    ['killa', '¡Gracias por ayudarnos! Ahora tenemos una propuesta para comenzar a solucionar nuestro problema.'],
    ['inti',  'Recuerda que el cuidado del agua es responsabilidad de todos.'],
    ['sisa',  'Una comunidad organizada puede enfrentar sus dificultades y construir soluciones que beneficien a las futuras generaciones.'],
    ['yaku',  '¡Mi recorrido no termina aquí! Mientras las personas cuiden las acequias, podré seguir llevando vida a los cultivos.'],
    ['narr',  'Y así, en las montañas de Lloa, los habitantes comprendieron que el secreto de las acequias no estaba únicamente en el agua, sino en el conocimiento, la organización y el compromiso de quienes la utilizan.']
  ]
};
