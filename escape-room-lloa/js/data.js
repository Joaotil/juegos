/* =========================================================================
   YAKU ÑAN: EL SECRETO DE LAS ACEQUIAS — Contenido del juego
   -------------------------------------------------------------------------
   Todo el texto, juegos, respuestas y pistas viven aquí para que el docente
   pueda editarlos sin tocar el motor (game.js).

   Fuentes: guion "Yaku Ñan", ficha de Historia, ficha 001 de Biología
   (Castro-Albán et al., 2023), informe de Física (4 ensayos), Quizizz de
   10 preguntas, matriz de viabilidad y documento de Inglés.

   Diálogo: [hablante, texto, audio opcional]. Hablantes: killa, inti, sisa, yaku, narr.
   El audio (p. ej. 'yaku-01', 'sisa-05', 'killa-03' o 'narr-02') es assets/sounds/<personaje>/<audio>.mp3.

   Tipos de juego (campo "type"):
     memory    memoria: voltear cartas y encontrar parejas
     swipe     deslizar cada tarjeta a la izquierda o a la derecha
     dial      candado de dígitos que se descubren con acertijos
     grow      hacer crecer la quinua relacionando necesidades y funciones
     spot      encontrar las diferencias entre dos plantas
     order     ordenar fichas de dominó (causa y efecto)
     keypad    calcular y escribir el resultado en un teclado
     race      carrera de carritos: elegir cuál gana
     canal     limpiar la acequia respondiendo preguntas
     coins     contar monedas de la matriz y elegir la ganadora
     wheel     ruleta de preguntas
     words     sopa de letras
     cloze     completar un mensaje con palabras
     match     relacionar tarjetas (arrastrar o tocar)
   ========================================================================= */

const GAME_DATA = {
  title: 'Yaku Ñan',
  subtitle: 'El secreto de las acequias',
  tagline: 'Misión Lloa · Guardianes de la Quinua',
  motto: '¡El agua es vida, cuidarla es responsabilidad de todos!',

  characters: {
    killa: { name: 'Killa', role: 'Agricultor de Lloa' },
    inti:  { name: 'Inti',  role: 'Joven investigador' },
    sisa:  { name: 'Sisa',  role: 'Dirigente comunitario' },
    yaku:  { name: 'Yaku',  role: 'Gota de agua' },
    narr:  { name: 'Narrador', role: '' }
  },

  /* Los personajes se presentan y Killa (personaje principal) explica el problema */
  intro: [
    ['narr',  'En las montañas de los Andes ecuatorianos se encuentra Lloa, una comunidad donde la agricultura es una de las principales actividades de sus habitantes. Allí, Killa trabaja diariamente en sus terrenos, donde cultiva quinua, un alimento andino que necesita condiciones adecuadas para crecer. Sin embargo, el agua que permite mantener sus cultivos está llegando con dificultad.', 'narr-01'],
    ['killa', '¡Hola! Soy Killa, agricultor de Lloa. Cultivo quinua en estas montañas y sé lo importante que es el agua.'],
    ['inti',  'Yo soy Inti, el más curioso de la comunidad. ¡Me encargo de investigar y encontrar las pistas!'],
    ['sisa',  'Mi nombre es Sisa. Soy dirigente comunitario: organizo a los vecinos y busco soluciones para todos.'],
    ['killa', 'Pero tenemos un problema. Esta mañana seguí la acequia y la encontré tapada con tierra, piedras, hojas y basura.'],
    ['killa', '¡Esto no puede seguir así! La acequia está obstruida y el agua apenas llega a los cultivos. Si no hacemos algo pronto, nuestra producción de quinua podría verse afectada.', 'killa-01'],
    ['inti',  '¿Qué ocurrió, Killa? Ayer pasé por aquí y el agua todavía circulaba.', 'inti-01'],
    ['killa', 'Ese es precisamente el problema, Inti. Las acequias necesitan mantenimiento. No podemos esperar a que se deterioren completamente para actuar.', 'killa-02'],
    ['yaku',  '¡Y tampoco se olviden de mí! Soy Yaku, una pequeña gota de agua. Mi recorrido debería continuar por estas acequias hasta llegar a los cultivos, pero ahora encuentro obstáculos por todas partes.', 'yaku-01'],
    ['inti',  '¡Una gota que habla! Esto sí que es extraño. ¿Puedes contarnos qué está pasando?', 'inti-02'],
    ['yaku',  'Claro. Antes podía recorrer las acequias sin dificultades, pero ahora encuentro basura, piedras y sedimentos que impiden que el agua avance correctamente. Si las acequias no reciben mantenimiento, muchos cultivos pueden quedarse sin el agua que necesitan.', 'yaku-02'],
    ['killa', 'Entonces tenemos que encontrar una solución antes de que el problema empeore.', 'killa-03'],
    ['sisa',  '¡Esperen! Creo que tengo algo que puede ayudarnos. Encontré este cuaderno entre los documentos de nuestra comunidad. Tiene seis registros relacionados con el agua, la agricultura y el mantenimiento de las acequias.', 'sisa-01'],
    ['inti',  '¿Y qué dicen esos registros?', 'inti-03'],
    ['sisa',  'Cada uno contiene una pista que debemos descubrir mediante diferentes conocimientos. Hay seis desafíos y necesitamos resolverlos todos para completar el registro.', 'sisa-02'],
    ['yaku',  '¡Eso significa que podremos descubrir cómo recuperar mi recorrido!', 'yaku-03'],
    ['inti',  '¡Tú! Justamente necesitamos ayuda. ¿Estarías dispuesto a acompañarnos?', 'inti-04'],
    ['yaku',  '¡Vamos! Cada pista que encontremos será un paso más para que pueda volver a recorrer los campos de quinua.', 'yaku-04'],
    ['narr',  'Así comienza la investigación. El visitante acepta ayudar a los habitantes de Lloa y se prepara para descubrir el secreto de las acequias. Sisa abre el cuaderno y encuentra el primer registro.', 'narr-02']
  ],

  missions: [
    /* ============================================================ 1 */
    {
      id: 'historia', subject: 'Historia', title: 'El legado del agua',
      scene: 'historia', guide: 'sisa',
      objective: 'Descubre los secretos del agua andina y abre el sello del cronista.',
      intro: [
        ['sisa',  'El primer registro habla de nuestros antepasados y de cómo aprovechaban el agua.'],
        ['killa', 'Nuestros antepasados construyeron sistemas para conducir el agua hacia los terrenos agrícolas. Gracias a estos conocimientos, muchas comunidades pudieron desarrollar la agricultura y aprovechar mejor los recursos naturales.', 'killa-04'],
        ['inti',  'También debemos recordar que estos sistemas necesitan mantenimiento. No basta con construirlos; debemos conservarlos para que sigan funcionando.', 'inti-05'],
        ['yaku',  '¡Exactamente! Mi recorrido por las acequias es parte de una historia mucho más antigua. Las personas han buscado diferentes maneras de transportar y aprovechar el agua.', 'yaku-05'],
        ['sisa',  'Visitante, observa la información histórica que tienes delante. Debes analizar los acontecimientos, reconocer la importancia de los sistemas de riego y responder correctamente las preguntas.', 'sisa-03'],
        ['sisa',  'Si consigues resolverlas, encontrarás la primera evidencia del cuaderno.', 'sisa-04']
      ],
      stages: [
        {
          type: 'memory', title: 'Memoria del cronista',
          instr: 'Voltea las cartas y encuentra las parejas.',
          pairs: [
            ['Pedro Cieza de León', 'Crónica del Perú, 1553'],
            ['Wright y Valencia', 'Tipón, 2006'],
            ['Puquios de Nazca', 'Cultura Nasca'],
            ['Siglos V a VII d. C.', 'Periodo Intermedio Temprano'],
            ['Fuente A', 'Admiración y leyes para repartir el agua'],
            ['Fuente B', 'El agua como ceremonia y poder']
          ],
          hints: ['Cada autor va con su obra y su año.', 'La Fuente A es el cronista; la Fuente B, los investigadores que hablan de ceremonia y poder.'],
          success: '¡Todas las parejas encontradas!'
        },
        {
          type: 'swipe', title: '¿Sigue vivo o es nuevo?',
          instr: 'Desliza cada tarjeta: a la izquierda si es una práctica que sigue viva desde los tiempos andinos; a la derecha si es un problema actual.',
          left: 'Sigue viva', right: 'Problema nuevo',
          items: [
            { t: 'Limpieza comunitaria de los canales', side: 'left' },
            { t: 'Contaminación por productos químicos', side: 'right' },
            { t: 'Turnos para distribuir el agua', side: 'left' },
            { t: 'Crecimiento de las ciudades', side: 'right' },
            { t: 'Trabajo colectivo para cuidar las fuentes de agua', side: 'left' },
            { t: 'Sobreexplotación de aguas subterráneas', side: 'right' },
            { t: 'Uso de acequias y reservorios', side: 'left' },
            { t: 'Cambio climático', side: 'right' }
          ],
          hints: ['Lo que hacían nuestros abuelos (mingas, turnos) sigue vivo.', 'Los químicos, las ciudades y el clima son problemas de hoy.'],
          success: 'Las mingas, los turnos y el trabajo colectivo siguen vivos.'
        },
        {
          type: 'dial', title: 'El sello del cronista',
          instr: 'Resuelve los acertijos para descubrir los cuatro dígitos del candado.',
          clues: [
            '¿Cuántas fuentes históricas compararon a los incas? (Cieza y Wright)',
            '¿En qué siglo empezaron a construirse los puquios? (convierte el número romano a cifra)',
            'Último dígito del año en que Cieza de León escribió su crónica.',
            '¿Cuántas prácticas que siguen vivas encontraste en el juego anterior?'
          ],
          code: '2534',
          hints: ['Primer dígito: Fuente A y Fuente B.', 'V en números romanos es 5; la crónica es de 1553.'],
          success: '¡Sello abierto!'
        }
      ],
      evidence: { title: 'El legado del agua', text: 'Desde nuestros antepasados, la limpieza de canales, los turnos de agua y el trabajo colectivo mantienen vivas las acequias.' },
      outro: [
        ['sisa',  '¡Excelente! Primera evidencia conseguida.', 'sisa-05'],
        ['narr',  'El visitante ha conseguido su primera evidencia. Ahora, mientras los habitantes continúan investigando, Inti observa una pequeña planta de quinua junto a la acequia. Su presencia le recuerda que el agua no solamente recorre los campos, sino que también es fundamental para la vida y el desarrollo de los cultivos.', 'narr-03'],
        ['inti',  'Miren esta planta. Está creciendo cerca del recorrido del agua. ¿Saben qué relación tiene con nuestro problema?', 'inti-06'],
        ['sisa',  'Entonces, el segundo registro debe ayudarnos a comprender esa relación.', 'sisa-06']
      ]
    },

    /* ============================================================ 2 */
    {
      id: 'biologia', subject: 'Biología', title: 'La vida en los Andes',
      scene: 'biologia', guide: 'killa',
      objective: 'Haz crecer la quinua y descubre cómo cambia según su ambiente.',
      intro: [
        ['killa', 'La quinua es importante para nuestra comunidad porque forma parte de nuestra producción agrícola y alimentación. Sin embargo, para desarrollarse necesita condiciones adecuadas, como luz, nutrientes, agua y un suelo apropiado.', 'killa-05'],
        ['yaku',  'Yo también formo parte de ese proceso. El agua es fundamental para los seres vivos y participa en diferentes funciones de las plantas.', 'yaku-06'],
        ['inti',  'Si cambia su ambiente, cambia su desarrollo. ¡Ayúdala a crecer!']
      ],
      stages: [
        {
          type: 'grow', title: 'Haz crecer la quinua',
          instr: 'Lee cada función y toca la necesidad de la planta que la cumple. ¡Con cada acierto la quinua crece!',
          needs: [ { id: 'agua', label: 'Agua' }, { id: 'luz', label: 'Luz' }, { id: 'nut', label: 'Nutrientes' }, { id: 'suelo', label: 'Suelo' } ],
          items: [
            { t: 'Sostiene las raíces y guarda el agua y los minerales.', need: 'suelo' },
            { t: 'Transporta los nutrientes desde las raíces y participa en la fotosíntesis.', need: 'agua' },
            { t: 'Permiten formar tallos, hojas y panojas.', need: 'nut' },
            { t: 'Da la energía para que la planta fabrique su alimento.', need: 'luz' }
          ],
          hints: ['El suelo es el hogar de las raíces.', 'La luz da energía; el agua transporta.'],
          success: '¡La quinua creció sana!'
        },
        {
          type: 'spot', title: 'La lupa del investigador',
          instr: 'Dos quinuas nativas de Chimborazo, ¡pero no son iguales! Encuentra las 4 diferencias en la planta de la derecha.',
          diffs: [
            { id: 'altura', label: 'Altura de la planta' },
            { id: 'tallo', label: 'Color del tallo' },
            { id: 'hojas', label: 'Tamaño de las hojas' },
            { id: 'panoja', label: 'Tamaño de la panoja' }
          ],
          note: 'Castro-Albán et al. (2023) estudiaron 100 plantas de quinua (Chenopodium quinoa Willd.) y encontraron estas variaciones. Esa variabilidad ayuda a mejorar la producción y la adaptación al ambiente.',
          hints: ['Mira la regla de la derecha: ¿llegan a la misma altura?', 'Compara el color del tallo, las hojas y el racimo de granos (panoja).'],
          success: '¡Encontraste las 4 diferencias!'
        },
        {
          type: 'order', title: 'El dominó del problema',
          instr: 'Ordena las fichas de dominó: desde la acequia tapada hasta la cosecha.',
          items: [
            'Se acumulan basura, piedras y sedimentos en la acequia.',
            'El agua no circula y apenas llega a los cultivos.',
            'El suelo pierde humedad.',
            'La quinua no recibe agua y su desarrollo se afecta.',
            'Baja la producción de quinua de la comunidad.'
          ],
          hints: ['Empieza por lo que Killa encontró en la acequia.', 'La última ficha afecta a toda la comunidad.'],
          success: '¡Las fichas cayeron en orden!'
        }
      ],
      evidence: { title: 'La vida en los Andes', text: 'La quinua necesita agua, luz, nutrientes y un suelo apropiado. Si la acequia se obstruye, el cultivo no se desarrolla.' },
      outro: [
        ['inti',  '¡Segunda evidencia!'],
        ['yaku',  '¡Qué bien! Ahora sabemos por qué es importante que el agua llegue a los cultivos.', 'yaku-07'],
        ['narr',  'Después de comprender la importancia de la quinua y su relación con el ambiente, los habitantes descubren que necesitan organizar el trabajo para limpiar las acequias. Para ello deberán transportar herramientas y materiales. Inti recuerda entonces un experimento que realizaron con un carrito y recipientes de agua.', 'narr-04'],
        ['sisa',  'Pero todavía no sabemos cómo organizar el trabajo para limpiar las acequias. Necesitamos mover materiales, retirar piedras y transportar herramientas.', 'sisa-12'],
        ['inti',  'Eso me recuerda algo. En nuestro proyecto realizamos un experimento para comprender cómo se mueven los objetos cuando aplicamos una fuerza.', 'inti-15'],
        ['yaku',  '¡Por fin! Quiero descubrir qué tiene que ver una fuerza con mi recorrido.', 'yaku-08']
      ]
    },

    /* ============================================================ 3 */
    {
      id: 'fisica', subject: 'Física', title: 'La fuerza que mueve el agua',
      scene: 'fisica', guide: 'inti',
      objective: 'Carga el carrito, gana la carrera y abre el acelerómetro.',
      intro: [
        ['killa', 'Para realizar el mantenimiento de las acequias necesitamos transportar herramientas y materiales. Comprender cómo se mueven los objetos puede ayudarnos a organizar mejor estas actividades.', 'killa-06'],
        ['inti',  'En nuestro experimento utilizamos un carrito que transportaba recipientes de agua. Realizamos cuatro ensayos para estudiar la relación entre la masa, la fuerza y la aceleración.', 'inti-08'],
        ['inti',  '¿Y cómo se relacionan esas tres cosas?', 'inti-09'],
        ['inti',  'Mediante la segunda ley de Newton. Esta establece que la fuerza neta aplicada sobre un objeto es igual al producto de su masa por su aceleración.', 'inti-10'],
        ['sisa', 'Su expresión matemática es F = m × a.'],
        ['inti',  'Donde F representa la fuerza en newtons, m representa la masa en kilogramos y a representa la aceleración en metros por segundo al cuadrado.', 'inti-11'],
        ['yaku',  '¡No olvides utilizar las unidades correctas! Los resultados nos ayudarán a comprender mejor el movimiento del carrito.', 'yaku-09']
      ],
      stages: [
        {
          type: 'keypad', title: 'Carga el carrito', token: 'bottle',
          instr: 'La fuerza que registró el dinamómetro es el peso de cada recipiente: F = m · g, con g = 9,81 m/s². Calcula y escribe la fuerza (dos decimales) para subir cada botella al carrito.',
          items: [
            { label: 'Ensayo 1', data: 'm = 0,170 kg', ask: 'F = 0,170 × 9,81 =', answer: 1.67, tol: 0.011, unit: 'N' },
            { label: 'Ensayo 2', data: 'm = 0,300 kg', ask: 'F = 0,300 × 9,81 =', answer: 2.94, tol: 0.011, unit: 'N' },
            { label: 'Ensayo 3', data: 'm = 0,560 kg', ask: 'F = 0,560 × 9,81 =', answer: 5.49, tol: 0.011, unit: 'N' },
            { label: 'Ensayo 4', data: 'm = 0,375 kg', ask: 'F = 0,375 × 9,81 =', answer: 3.68, tol: 0.011, unit: 'N' }
          ],
          hints: ['Multiplica la masa por 9,81 y redondea a dos decimales.', 'Ensayo 1: 0,170 × 9,81 = 1,6677… → 1,67'],
          success: '¡Carrito cargado! 1,67 N · 2,94 N · 5,49 N · 3,68 N'
        },
        {
          type: 'race', title: 'La carrera de carritos',
          instr: 'Predice el resultado de cada carrera usando a = F / m.',
          rounds: [
            { q: '¿Qué ensayo necesitó MÁS fuerza para moverse?', a: { label: 'Ensayo 1', sub: '0,170 kg' }, b: { label: 'Ensayo 3', sub: '0,560 kg' }, answer: 'b',
              explain: 'A mayor masa, mayor fuerza: el ensayo 3 necesitó 5,49 N.' },
            { q: 'Misma masa (0,300 kg). ¿Qué carrito acelera más?', a: { label: 'Carrito A', sub: 'F = 2,94 N' }, b: { label: 'Carrito B', sub: 'F = 5,88 N' }, answer: 'b',
              explain: 'Con la masa constante, si la fuerza aumenta, la aceleración aumenta en la misma proporción.' },
            { q: 'Misma fuerza (2,94 N). ¿Qué carrito acelera más?', a: { label: 'Carrito A', sub: 'm = 0,300 kg' }, b: { label: 'Carrito B', sub: 'm = 0,560 kg' }, answer: 'a',
              explain: 'Con la misma fuerza, el carrito con menos masa acelera más.' }
          ],
          hints: ['a = F / m: más fuerza → más aceleración.', 'Más masa → menos aceleración.'],
          success: '¡Ganaste las tres carreras!'
        },
        {
          type: 'keypad', title: 'El acelerómetro', token: 'gauge',
          instr: 'Despeja la aceleración: a = F / m. Escribe el resultado (dos decimales) para abrir el acelerómetro.',
          items: [
            { label: 'Ensayo 1', data: 'F = 1,67 N · m = 0,170 kg', ask: 'a = 1,67 ÷ 0,170 =', answer: 9.82, tol: 0.021, unit: 'm/s²' },
            { label: 'Ensayo 3', data: 'F = 5,49 N · m = 0,560 kg', ask: 'a = 5,49 ÷ 0,560 =', answer: 9.80, tol: 0.021, unit: 'm/s²' }
          ],
          note: '¿Por qué sale casi 9,8 m/s² en todos? Porque la fuerza medida era el peso (P = m · g): al dividirla para la masa se obtiene la gravedad. Para medir la aceleración real del carrito habría que medir la fuerza de tracción y el tiempo.',
          hints: ['Divide la fuerza para la masa.', 'Los dos resultados están muy cerca de 9,8.'],
          success: '¡Acelerómetro abierto!'
        }
      ],
      evidence: { title: 'La fuerza que mueve el agua', text: 'Mover más masa exige más fuerza (F = m · a). Retirar piedras, sedimentos y transportar herramientas requiere organizar el trabajo.' },
      outro: [
        ['inti',  'Revisemos los resultados.', 'inti-14'],
        ['inti',  '¡Lo conseguiste! Has completado el desafío de Física.', 'inti-12'],
        ['sisa', 'Aquí tienes la tercera evidencia.'],
        ['inti',  'Ahora comprendemos mejor cómo actúan las fuerzas y cómo podemos aplicar estos conocimientos a las actividades de mantenimiento.', 'inti-20'],
        ['yaku',  '¡Cada vez estamos más cerca! Pero todavía necesitamos saber cuánta agua circula y cuánto tiempo necesitamos para llenar un espacio determinado.', 'yaku-10'],
        ['inti',  'Es verdad. No podemos organizar el riego sin comprender cuánta agua circula y cuánto tiempo necesitamos para llenar un espacio determinado.', 'inti-13'],
        ['narr',  'El visitante ha conseguido la tercera evidencia y ahora comprende cómo actúan las fuerzas sobre los objetos. Sin embargo, todavía necesita descubrir cuánto tiempo tarda el agua en llenar un depósito y cómo pueden aprovecharla mejor. Para responder estas preguntas deberán utilizar sus conocimientos matemáticos.', 'narr-05'],
        ['inti',  '¡El siguiente registro es de Matemáticas! Abrámoslo.', 'inti-16']
      ]
    },

    /* ============================================================ 4 */
    {
      id: 'matematicas', subject: 'Matemáticas', title: 'El tiempo del agua',
      scene: 'matematicas', guide: 'sisa',
      objective: 'Retira los 10 obstáculos de la acequia resolviendo cada problema.',
      intro: [
        ['killa', 'Para aprovechar correctamente el agua necesitamos realizar cálculos. Uno de los conceptos más importantes es el caudal, que representa el volumen de agua que circula durante un determinado tiempo.', 'killa-07'],
        ['sisa',  'Por eso necesitamos calcularlo. Si conocemos el volumen y el tiempo, podemos determinar el caudal y comprender mejor cómo aprovechar el agua.', 'sisa-07'],
        ['sisa',  'La fórmula que debemos utilizar es: caudal es igual a volumen sobre tiempo. Q = V / t.', 'sisa-08'],
        ['yaku',  '¡La acequia tiene diez tramos bloqueados! Cada problema que resuelvas retira un obstáculo.'],
        ['sisa',  'Visitante, observa el problema matemático que hemos preparado.', 'sisa-09'],
        ['killa', 'Analiza los datos y realiza las operaciones necesarias.', 'killa-08']
      ],
      stages: [
        {
          type: 'canal', title: 'Limpia la acequia',
          instr: 'Resuelve cada problema para retirar el obstáculo y que Yaku avance.',
          questions: [
            { q: '¿Qué sucede cuando una acequia presenta grietas o filtraciones?',
              options: ['Aumenta la cantidad de agua disponible.', 'Se pierde agua antes de llegar a los cultivos.', 'Mejora la fertilidad del suelo.', 'Se elimina la necesidad de mantenimiento.'], answer: 1,
              explain: 'El agua se escapa por las grietas y no llega completa.' },
            { q: '¿Cuáles de los siguientes factores pueden provocar obstrucciones en las acequias?',
              options: ['La acumulación de basura, piedras y sedimentos.', 'La utilización de reservorios.', 'La distribución del agua.', 'La organización de mingas.'], answer: 0,
              explain: 'Basura, piedras y sedimentos bloquean el paso del agua.' },
            { q: 'Una acequia pierde 20 litros de agua por minuto, tiene sedimentos que reducen su capacidad y basura que bloquea el paso. ¿Qué medidas ayudan? Selecciona dos.',
              options: ['Retirar los sedimentos acumulados.', 'Aumentar el caudal sin limpiar el canal.', 'Ignorar las filtraciones.', 'Retirar la basura y reparar las grietas.'], answer: [0, 3],
              explain: 'Retirar sedimentos, basura y reparar grietas recupera la acequia.' },
            { type: 'fill', q: 'La falta de mantenimiento de las acequias puede provocar ___, dificultando la circulación del agua.',
              options: ['Obstrucciones', 'Mayor producción', 'Filtración natural beneficiosa', 'Mayor fertilidad'], answer: 0,
              explain: 'Sin mantenimiento se acumulan materiales que obstruyen el canal.' },
            { q: '¿Por qué la obstrucción de las acequias es un problema para los agricultores de Lloa?',
              options: ['Porque impide cultivar cualquier tipo de producto.', 'Porque aumenta las precipitaciones.', 'Porque elimina las fuentes naturales de agua.', 'Porque puede disminuir la producción y generar pérdidas económicas.'], answer: 3,
              explain: 'Menos agua significa menos producción y pérdidas para las familias.' },
            { type: 'number', q: 'Una acequia transporta 240 litros de agua por minuto. Si una obstrucción reduce el flujo en un 25 %, ¿cuántos litros se transportarán por minuto?',
              answer: 180, tol: 0, unit: 'litros',
              explain: '25 % de 240 = 60. Entonces 240 − 60 = 180 litros por minuto.' },
            { type: 'number', q: 'Una comunidad debe limpiar 1.200 metros de acequia. Si 8 agricultores trabajan al mismo ritmo y cada uno limpia 25 metros por hora, ¿cuántas horas necesitan?',
              answer: 6, tol: 0, unit: 'horas',
              explain: 'Juntos limpian 8 × 25 = 200 m por hora. 1.200 ÷ 200 = 6 horas.' },
            { q: '¿Quiénes deben participar en el mantenimiento de los sistemas de riego comunitarios? Selecciona dos.',
              options: ['Los agricultores y usuarios del agua.', 'Únicamente los turistas.', 'Las juntas administradoras de los sistemas de riego.', 'Solamente los comerciantes.'], answer: [0, 2],
              explain: 'Es tarea de quienes usan el agua y de las juntas que la administran.' },
            { q: '¿En qué períodos es importante limpiar los canales de riego, según la ARCA?',
              options: ['Antes y después del período invernal.', 'Solamente durante el verano.', 'Únicamente cuando no existe agua.', 'Cada diez años.'], answer: 0,
              explain: 'Antes y después del invierno, para preparar el canal y retirar lo que arrastran las lluvias.' },
            { q: '¿Qué se consigue al conservar adecuadamente las acequias?',
              options: ['Evitar por completo las lluvias.', 'Eliminar la necesidad de cultivar.', 'Mantener la circulación del agua y favorecer la producción agrícola.', 'Transformar los canales artificiales en naturales.'], answer: 2,
              explain: '¡Acequia limpia! El agua circula y los cultivos producen.' }
          ],
          hints: ['Porcentajes: calcula el 25 % y réstalo del total.', 'Trabajo en equipo: suma lo que limpian todos juntos en una hora.', 'En "selecciona dos", ambas deben ayudar a la acequia.'],
          success: '¡La acequia está limpia!'
        },
        {
          type: 'keypad', title: 'El depósito', token: 'bottle',
          instr: 'Una acequia permite llenar un depósito de 120 litros en 4 minutos. Usa Q = V / t para resolver.',
          items: [
            { label: 'Caudal', data: 'V = 120 L · t = 4 min', ask: 'Q = 120 ÷ 4 =', answer: 30, tol: 0, unit: 'L/min' },
            { label: 'Tiempo', data: 'V = 240 L · Q = 30 L/min', ask: 't = 240 ÷ 30 =', answer: 8, tol: 0, unit: 'min' }
          ],
          note: 'Conocer el caudal permite organizar el riego: saber cuánta agua llega y cuánto tiempo toma regar cada terreno.',
          hints: ['Caudal = volumen ÷ tiempo.', 'Para el tiempo, despeja: t = V ÷ Q.'],
          success: '¡Depósito lleno! 30 L/min · 8 minutos.'
        }
      ],
      evidence: { title: 'El tiempo del agua', text: 'Una obstrucción del 25 % baja el flujo de 240 a 180 L/min. Trabajando juntos, 8 agricultores limpian 1.200 m en 6 horas.' },
      outro: [
        ['sisa',  'Comprobemos los resultados.', 'sisa-10'],
        ['sisa',  '¡Correcto! El caudal es de 30 litros por minuto, y llenar 240 litros tomaría 8 minutos, manteniendo el mismo caudal.', 'sisa-11'],
        ['yaku',  '¡Ahora sabemos calcular cuánto tiempo necesito para llenar un depósito! Esto nos ayudará a comprender mejor el aprovechamiento del agua.', 'yaku-11'],
        ['killa', 'Ahora debemos decidir cómo organizar el mantenimiento.']
      ]
    },

    /* ============================================================ 5 */
    {
      id: 'emprendimiento', subject: 'Emprendimiento y Gestión', title: 'Una solución para todos',
      scene: 'emprendimiento', guide: 'sisa',
      objective: 'Cuenta los puntos de la matriz y gira la ruleta de la sala.',
      intro: [
        ['sisa', 'Tenemos tres alternativas para mantener las acequias.'],
        ['yaku', '¡Recuerden que no sirve limpiar una sola vez y olvidarse!'],
        ['sisa',  'Necesitamos una matriz de viabilidad. Nos permitirá analizar las alternativas considerando cuatro criterios importantes.', 'sisa-13'],
        ['sisa',  'Los criterios son: necesidad inmediata, ¿la propuesta resuelve el problema actual?; recursos y organización disponibles, ¿contamos con los recursos y las personas necesarias?; costo accesible, ¿podemos financiar o realizar la propuesta?; y equidad y sostenibilidad, ¿beneficia a la comunidad y puede mantenerse a largo plazo?', 'sisa-14'],
        ['sisa',  'Cada criterio debe calificarse del 1 al 3, donde 1 es bajo, 2 es medio y 3 es alto.', 'sisa-15'],
        ['sisa',  'Tu misión consiste en comparar las tres alternativas, asignar una puntuación del 1 al 3 a cada criterio y sumar los resultados.', 'sisa-16'],
        ['sisa',  'Después, identifica cuál es la propuesta más viable para nuestra comunidad y explica por qué.', 'sisa-17']
      ],
      stages: [
        {
          type: 'coins', title: 'El tesoro de la matriz',
          instr: 'Cada moneda es un punto. Cuenta las monedas de cada alternativa, escribe su total y elige la más viable.',
          criteria: ['Responde a la necesidad inmediata', 'Viable con los recursos y organizaciones disponibles', 'Mantiene un costo accesible', 'Favorece la equidad y sostenibilidad'],
          cols: [
            { id: 'A', name: 'Mingas periódicas', scores: [3, 2, 2, 3] },
            { id: 'B', name: 'Servicio especializado', scores: [1, 2, 3, 2] },
            { id: 'C', name: 'Equipo comunitario permanente', scores: [2, 2, 1, 3] }
          ],
          winner: 'A',
          hints: ['Suma las monedas de cada columna de arriba hacia abajo.', 'La alternativa A tiene 3 + 2 + 2 + 3 monedas.'],
          success: 'Mingas periódicas: ¡10 puntos!'
        },
        {
          type: 'wheel', title: 'La ruleta de la sala',
          instr: 'Gira la ruleta y responde la pregunta que salga. ¡Responde las cuatro!',
          questions: [
            { q: '¿Qué beneficio busca generar el uso de sistemas de riego que aprovechan la energía solar?',
              options: ['Aumentar el consumo de agua.', 'Optimizar el uso del agua en los cultivos.', 'Eliminar la producción agrícola.', 'Incrementar los costos de producción.'], answer: 1,
              explain: 'El riego solar busca usar el agua de forma eficiente.' },
            { q: '¿Cuál es la finalidad de transformar la quinua resistente a la sequía en productos procesados?',
              options: ['Utilizarla únicamente para consumo animal.', 'Reducir la producción agrícola.', 'Comercializar productos nutritivos y generar ingresos.', 'Reemplazar los sistemas de riego.'], answer: 2,
              explain: 'Dar valor agregado a la quinua genera ingresos.' },
            { q: '¿Qué se busca conseguir mediante la construcción de reservorios y sistemas de recolección pluvial?',
              options: ['Almacenar agua para abastecer los cultivos.', 'Aumentar la contaminación del agua.', 'Disminuir las áreas de cultivo.', 'Evitar la organización comunitaria.'], answer: 0,
              explain: 'Los reservorios guardan agua de lluvia para los cultivos.' },
            { q: '¿Qué característica tienen en común las tres propuestas de solución?',
              options: ['Buscan mejorar la producción agrícola y enfrentar los efectos de la sequía.', 'Se enfocan únicamente en aumentar el comercio.', 'Eliminan la necesidad de utilizar agua en los cultivos.', 'Reemplazan la agricultura por otras actividades.'], answer: 0,
              explain: 'Todas apuntan a mejorar la producción y enfrentar la sequía.' }
          ],
          hints: ['Las propuestas siempre buscan cuidar el agua y mejorar la producción.', 'Descarta las opciones que dañan o reducen algo.'],
          success: '¡Ruleta completada!'
        }
      ],
      evidence: { title: 'Una solución para todos', text: 'Matriz de viabilidad: Mingas periódicas 10 puntos; Servicio especializado 8; Equipo comunitario permanente 8.' },
      outro: [
        ['sisa',  'Vamos a revisar tu análisis. ¡Excelente trabajo! Has conseguido la quinta evidencia.', 'sisa-18'],
        ['killa', 'Todavía no cantes victoria. Nos falta una última misión.'],
        ['sisa',  'Es verdad. El cuaderno tiene seis registros y solamente hemos conseguido cinco. La última pista está escrita en otro idioma. Necesitaremos nuestros conocimientos de Inglés.', 'sisa-19'],
        ['yaku', '¿Ahora también tengo que aprender otro idioma?'],
        ['inti',  'No te preocupes, nosotros nos encargaremos de eso.', 'inti-17']
      ]
    },

    /* ============================================================ 6 */
    {
      id: 'ingles', subject: 'Inglés', title: 'The last clue',
      scene: 'ingles', guide: 'inti',
      objective: 'Find the hidden words and rebuild the secret message.',
      intro: [
        ['narr',  'El visitante ha analizado las diferentes alternativas y ha conseguido la quinta evidencia. Sin embargo, todavía falta una última pista para completar el antiguo registro. Mientras los habitantes revisaban las evidencias, Inti encuentra un pequeño sobre escondido en la última página del cuaderno. En su interior hay un mensaje escrito en inglés.', 'narr-06'],
        ['inti',  '¡Aquí está! Esta debe ser la última pista.', 'inti-18'],
        ['sisa',  '¿Puedes leerlo?'],
        ['inti',  'Lo intentaré. El mensaje habla sobre el agua, la agricultura y la importancia de mantener limpios los canales de riego.', 'inti-19'],
        ['yaku',  '¡Eso tiene que ver conmigo! ¡Léelo, por favor!', 'yaku-12'],
        ['yaku',  '¡Espero que puedas encontrar todas las respuestas! ¡Esta es nuestra última oportunidad!', 'yaku-13']
      ],
      stages: [
        {
          type: 'words', title: 'Word search',
          instr: 'Find the 8 hidden words. Drag across the letters, or tap the first and the last letter.',
          words: ['WATER', 'QUINOA', 'CANALS', 'FIELDS', 'GARBAGE', 'STONES', 'MUD', 'MINGA'],
          size: 10,
          hints: ['Words go left to right or top to bottom.', 'Look for the Q of QUINOA first: it is rare!'],
          success: 'All words found!'
        },
        {
          type: 'cloze', title: 'The secret message',
          instr: 'Rebuild the message: tap a blank, then tap the right word.',
          text: 'Water is essential for [agriculture]. Farmers need water to grow crops such as [quinoa]. Irrigation canals help transport water to the [fields]. However, these canals need regular [maintenance]. People should remove [garbage], stones and [mud] to keep the water flowing. [Community] work helps protect water resources and agriculture.',
          extra: ['money', 'rice', 'city'],
          hints: ['Quinoa is a crop; fields are where crops grow.', 'Garbage and mud block the canals.'],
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
          hints: ['"Flow" goes with canals; "seeds" goes with quinoa.', '"Mingas" are community workdays.'],
          success: 'All key ideas matched!'
        }
      ],
      evidence: { title: 'The last clue', text: 'Canals need regular maintenance. Community work helps protect water resources and agriculture.' },
      outro: [
        ['sisa',  '¡Por fin! Tenemos las seis evidencias. Ahora sí podemos descubrir qué debemos hacer para solucionar el problema de nuestras acequias.', 'sisa-20'],
        ['yaku',  '¡Por fin! ¡Ya quiero volver a recorrer los campos!', 'yaku-16']
      ]
    }
  ],

  /* ================================================================ FINAL */
  final: {
    title: 'El futuro de las acequias',
    decision: 'Servicio comunitario de mantenimiento',
    intro: [
      ['narr',  '¡Felicitaciones! El visitante ha conseguido superar los seis desafíos y reunir todas las evidencias del registro. Ahora los habitantes de Lloa cuentan con información suficiente para analizar las alternativas y tomar una decisión que permita mejorar el mantenimiento de las acequias.', 'narr-07'],
      ['inti',  'Tenemos todas las pistas, pero todavía debemos tomar una decisión. ¿Cuál de las alternativas será la más conveniente?', 'inti-21'],
      ['killa', 'Recuerden que nuestra prioridad es que el agua llegue correctamente a los cultivos de quinua. Necesitamos una solución que podamos mantener y que beneficie a todos los agricultores.', 'killa-09'],
      ['yaku',  'Yo quiero volver a recorrer las acequias sin encontrar obstáculos. Pero también quiero que las personas comprendan que el agua es un recurso que debemos cuidar.', 'yaku-15'],
      ['sisa',  'Visitante, ahora tienes la responsabilidad de ayudarnos a elegir. Estas son las tres alternativas que analizamos.', 'sisa-21'],
      ['sisa',  'Mingas periódicas: jornadas comunitarias para limpiar las acequias y revisar su estado.', 'sisa-22'],
      ['sisa',  'Servicio especializado: contratación de un equipo que realice la limpieza, reparación y revisión.', 'sisa-23'],
      ['sisa',  'Equipo comunitario permanente: un grupo encargado de vigilar el estado de las acequias, organizar limpiezas y comunicar los daños.', 'sisa-24'],
      ['inti',  'Elige la mejor alternativa y justifícala con al menos dos evidencias.']
    ],
    alternatives: [
      { id: 'A', name: 'Mingas periódicas', text: 'Jornadas comunitarias para retirar basura, hojas, piedras y sedimentos, y revisar las acequias.', correct: true },
      { id: 'B', name: 'Servicio especializado', text: 'Contratar un equipo especializado para limpiar, reparar y revisar las acequias.',
        feedback: [['sisa', 'Revisa la matriz: el servicio especializado sacó 8 puntos y apenas 1 en necesidad inmediata.']] },
      { id: 'C', name: 'Equipo comunitario permanente', text: 'Un grupo que revisa periódicamente las acequias, coordina limpiezas y comunica daños.',
        feedback: [['sisa', 'Buena idea, pero en la matriz sacó 8 puntos y solo 1 en costo accesible.']] }
    ],
    distractors: [
      { t: 'El servicio especializado obtuvo 3 puntos en costo accesible.', why: 'Ese dato apoya la alternativa B, no las mingas.' },
      { t: 'Basta con limpiar las acequias una sola vez.', why: 'El mantenimiento debe ser periódico.' },
      { t: 'La quinua puede crecer sin agua.', why: 'La quinua necesita agua para desarrollarse.' }
    ],
    ask: [['sisa',  '¡Interesante propuesta! ¿Podrías explicarnos por qué consideras que es la mejor opción?', 'sisa-25']],
    after: [
      ['killa', 'Estoy de acuerdo. Una buena solución debe responder a las necesidades de los agricultores y mantener nuestras acequias en buenas condiciones.'],
      ['inti',  'Además, no debemos olvidar que el mantenimiento debe ser periódico. Las acequias necesitan revisiones y limpieza para evitar nuevas obstrucciones.', 'inti-22'],
      ['yaku',  '¡Entonces todavía tengo esperanza de volver a recorrer las acequias!', 'yaku-14'],
      ['sisa',  'Así será. Con organización, compromiso y participación comunitaria podemos comenzar a recuperar nuestras acequias.', 'sisa-26']
    ]
  },

  ending: [
    ['narr',  'Después de superar los seis desafíos y analizar las diferentes alternativas, el visitante ha conseguido ayudar a la comunidad de Lloa. Sus conocimientos y las evidencias reunidas permitieron tomar una decisión para mejorar el mantenimiento de las acequias.', 'narr-08'],
    ['killa', 'Hoy comprendimos que el agua es fundamental para nuestra agricultura. Cuidar las acequias significa proteger nuestros cultivos de quinua y el trabajo de nuestras familias.', 'killa-10'],
    ['inti',  'También aprendimos que cada asignatura nos aporta conocimientos diferentes. La Historia nos permitió conocer el legado de los sistemas de riego; la Biología nos ayudó a comprender las necesidades de los cultivos; la Física y las Matemáticas nos permitieron analizar el movimiento y el aprovechamiento del agua.', 'inti-23'],
    ['sisa',  'Por otra parte, Emprendimiento nos enseñó a evaluar soluciones y organizar nuestros recursos, mientras que el Inglés nos permitió comprender información sobre el cuidado del agua.', 'sisa-27'],
    ['yaku',  'Y yo aprendí que no basta con que el agua exista. También necesitamos personas que se preocupen por cuidar y mantener los caminos por donde circula.', 'yaku-17'],
    ['killa', '¡Gracias por ayudarnos! Ahora tenemos una propuesta para comenzar a solucionar nuestro problema.', 'killa-11'],
    ['inti',  'Recuerda que el cuidado del agua es responsabilidad de todos.', 'inti-24'],
    ['sisa',  'Una comunidad organizada puede enfrentar sus dificultades y construir soluciones que beneficien a las futuras generaciones.', 'sisa-28'],
    ['yaku',  '¡Mi recorrido no termina aquí! Mientras las personas cuiden las acequias, podré seguir llevando vida a los cultivos.', 'yaku-18'],
    ['inti',  '¡El agua es vida, cuidarla es responsabilidad de todos!'],
    ['narr',  'Y así, en las montañas de Lloa, los habitantes comprendieron que el secreto de las acequias no estaba únicamente en el agua, sino en el conocimiento, la organización y el compromiso de quienes la utilizan. El visitante consiguió reunir las seis evidencias y ayudar a la comunidad a encontrar un camino hacia una agricultura más sostenible. ¡Misión cumplida!', 'narr-09']
  ]
};
