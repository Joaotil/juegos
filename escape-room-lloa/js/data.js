/* =========================================================================
   YAKU ÑAN: EL SECRETO DE LAS ACEQUIAS — Contenido del juego
   -------------------------------------------------------------------------
   Todo el texto, juegos, respuestas y pistas viven aquí para que el docente
   pueda editarlos sin tocar el motor (game.js).

   Fuentes: guion "Yaku Ñan", ficha de Historia, ficha 001 de Biología
   (Castro-Albán et al., 2023), informe de Física (4 ensayos), Quizizz de
   10 preguntas, matriz de viabilidad y documento de Inglés.

   Diálogo: [hablante, texto, audio opcional]. Hablantes: killa, inti, sisa, yaku, narr.
   El audio (p. ej. 'yaku-01') es assets/sounds/yaku/yaku-01.m4a.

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
    ['killa', '¡Hola! Soy Killa, agricultor de Lloa. Cultivo quinua en estas montañas y sé lo importante que es el agua.'],
    ['inti',  'Yo soy Inti, el más curioso de la comunidad. ¡Me encargo de investigar y encontrar las pistas!'],
    ['sisa',  'Mi nombre es Sisa. Soy dirigente comunitario: organizo a los vecinos y busco soluciones para todos.'],
    ['yaku',  '¡Y tampoco se olviden de mí! Soy Yaku, una pequeña gota de agua. Mi recorrido debería continuar por estas acequias hasta llegar a los cultivos, pero ahora encuentro obstáculos por todas partes.', 'yaku-01'],
    ['killa', 'Pero tenemos un problema. Esta mañana el agua no llegaba a mis terrenos.'],
    ['killa', 'Seguí la acequia y la encontré tapada con tierra, piedras, hojas y basura. Si no hacemos algo, perderemos la quinua.'],
    ['yaku',  'Claro. Antes podía recorrer las acequias sin dificultades, pero ahora encuentro basura, piedras y sedimentos que impiden que el agua avance correctamente. Si las acequias no reciben mantenimiento, muchos cultivos pueden quedarse sin el agua que necesitan.', 'yaku-02'],
    ['sisa',  'En el centro comunitario encontré este cuaderno. Tiene seis registros y cada uno esconde una evidencia.'],
    ['yaku',  '¡Eso significa que podremos descubrir cómo recuperar mi recorrido!', 'yaku-03'],
    ['inti',  '¡Necesitamos tu ayuda! Supera las seis misiones y juntos encontraremos la mejor solución.'],
    ['yaku',  '¡Vamos! Cada pista que encontremos será un paso más para que pueda volver a recorrer los campos de quinua.', 'yaku-04']
  ],

  missions: [
    /* ============================================================ 1 */
    {
      id: 'historia', subject: 'Historia', title: 'El legado del agua',
      scene: 'historia', guide: 'sisa',
      objective: 'Descubre los secretos del agua andina y abre el sello del cronista.',
      intro: [
        ['sisa',  'El primer registro habla de nuestros antepasados y de cómo aprovechaban el agua.'],
        ['killa', 'Construyeron canales increíbles… y sabían que había que cuidarlos.'],
        ['yaku',  '¡Exactamente! Mi recorrido por las acequias es parte de una historia mucho más antigua. Las personas han buscado diferentes maneras de transportar y aprovechar el agua.', 'yaku-05'],
        ['inti',  '¡Descubre sus secretos y abre el sello del cronista!']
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
        ['sisa', '¡Primera evidencia conseguida!'],
        ['inti', 'Miren esa plantita de quinua junto a la acequia… ¿qué necesitará para crecer?']
      ]
    },

    /* ============================================================ 2 */
    {
      id: 'biologia', subject: 'Biología', title: 'La vida en los Andes',
      scene: 'biologia', guide: 'killa',
      objective: 'Haz crecer la quinua y descubre cómo cambia según su ambiente.',
      intro: [
        ['killa', 'La quinua necesita agua, luz, nutrientes y buen suelo para crecer.'],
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
        ['killa', 'Para limpiar la acequia hay que mover piedras, tierra y herramientas…'],
        ['inti',  '¡Eso es Física: fuerza, masa y aceleración!'],
        ['yaku',  '¡Por fin! Quiero descubrir qué tiene que ver una fuerza con mi recorrido.', 'yaku-08']
      ]
    },

    /* ============================================================ 3 */
    {
      id: 'fisica', subject: 'Física', title: 'La fuerza que mueve el agua',
      scene: 'fisica', guide: 'inti',
      objective: 'Carga el carrito, gana la carrera y abre el acelerómetro.',
      intro: [
        ['inti', 'En nuestro experimento, un carrito llevó recipientes con agua en cuatro ensayos.'],
        ['sisa', 'La segunda ley de Newton dice: F = m × a.'],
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
        ['sisa', '¡Tercera evidencia!'],
        ['yaku',  '¡Cada vez estamos más cerca! Pero todavía necesitamos saber cuánta agua circula y cuánto tiempo necesitamos para llenar un espacio determinado.', 'yaku-10'],
        ['sisa', 'Eso lo resolveremos con Matemáticas.']
      ]
    },

    /* ============================================================ 4 */
    {
      id: 'matematicas', subject: 'Matemáticas', title: 'El tiempo del agua',
      scene: 'matematicas', guide: 'sisa',
      objective: 'Retira los 10 obstáculos de la acequia resolviendo cada problema.',
      intro: [
        ['sisa',  'La acequia tiene diez tramos bloqueados.'],
        ['killa', 'Cada problema que resuelvas retira un obstáculo.'],
        ['yaku',  '¡Y yo avanzaré un poquito más! Recuerda: caudal Q = V / t.']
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
        }
      ],
      evidence: { title: 'El tiempo del agua', text: 'Una obstrucción del 25 % baja el flujo de 240 a 180 L/min. Trabajando juntos, 8 agricultores limpian 1.200 m en 6 horas.' },
      outro: [
        ['sisa',  '¡Cuarta evidencia! Juntos, 8 agricultores limpian 1.200 metros en solo 6 horas.'],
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
        ['inti', 'Las calificamos de 1 a 3 en cuatro criterios: necesidad inmediata, recursos, costo y sostenibilidad.'],
        ['yaku', '¡Recuerden que no sirve limpiar una sola vez y olvidarse!']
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
        ['sisa', '¡Quinta evidencia!'],
        ['inti', 'La última pista está escrita… ¡en inglés!'],
        ['yaku', '¿Ahora también tengo que aprender otro idioma?']
      ]
    },

    /* ============================================================ 6 */
    {
      id: 'ingles', subject: 'Inglés', title: 'The last clue',
      scene: 'ingles', guide: 'inti',
      objective: 'Find the hidden words and rebuild the secret message.',
      intro: [
        ['inti',  'Encontré un sobre escondido en la última página del cuaderno.'],
        ['killa', 'El mensaje habla del agua y de los canales de riego.'],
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
        ['sisa', '¡Tenemos las seis evidencias!'],
        ['yaku',  '¡Por fin! ¡Ya quiero volver a recorrer los campos!', 'yaku-16']
      ]
    }
  ],

  /* ================================================================ FINAL */
  final: {
    title: 'El futuro de las acequias',
    decision: 'Servicio comunitario de mantenimiento',
    intro: [
      ['inti',  'Con las seis evidencias, ahora toca decidir.'],
      ['killa', 'Necesitamos una solución que podamos mantener y que beneficie a todos.'],
      ['yaku',  'Yo quiero volver a recorrer las acequias sin encontrar obstáculos. Pero también quiero que las personas comprendan que el agua es un recurso que debemos cuidar.', 'yaku-15'],
      ['sisa',  'Elige la mejor alternativa y justifícala con al menos dos evidencias.']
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
    after: [
      ['sisa', '¡Buena decisión! Con organización y participación podemos recuperar nuestras acequias.'],
      ['inti', 'Y recuerda: el mantenimiento debe ser periódico.'],
      ['yaku',  '¡Entonces todavía tengo esperanza de volver a recorrer las acequias!', 'yaku-14']
    ]
  },

  ending: [
    ['killa', '¡Gracias! El agua vuelve a llegar a nuestra quinua.'],
    ['yaku',  'Y yo aprendí que no basta con que el agua exista. También necesitamos personas que se preocupen por cuidar y mantener los caminos por donde circula.', 'yaku-17'],
    ['yaku',  '¡Mi recorrido no termina aquí! Mientras las personas cuiden las acequias, podré seguir llevando vida a los cultivos.', 'yaku-18'],
    ['sisa',  'Una comunidad organizada puede resolver sus problemas.'],
    ['inti',  '¡El agua es vida, cuidarla es responsabilidad de todos!']
  ]
};
