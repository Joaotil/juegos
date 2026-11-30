/* ==========================================================
   MISIÓN LLOA: YAKU KAMACHIKKUNA · EDICIÓN JUEGOS · CONTENIDO
   ----------------------------------------------------------
   En esta edición la información de los documentos no se muestra
   como lectura: se descubre jugando. Cada reto es un juego.

   Tipos de juego disponibles:
   - 'canal'       → puzzle: girar piezas para llevar el agua del manantial a los andenes
   - 'pendiente'   → simulador de la pendiente de un canal. rango: [mínimo, máximo] correcto
   - 'limpiar'     → minka: tocar obstáculos del canal; cada uno revela un saber
   - 'memorama'    → encontrar parejas. pares: [['carta A', 'carta B'], ...]
   - 'prediccion'  → calcular, y ver la animación del tanque que comprueba el cálculo
   - 'altitud'     → mover la planta por la ladera. rango: [mínimo, máximo] en msnm
   - 'rapido'      → clasificar cartas una por una en dos cestas
   - 'orden'       → ordenar elementos (escríbanlos en el orden correcto)
   - 'laboratorio' → jalar la patineta con distintas cargas
   - 'reservorio'  → programar la calculadora y construir un reservorio
   - 'tanque'      → llenar o vaciar un tanque hasta el nivel correcto
   - 'dividir'     → mover cercas para dividir un terreno
   - 'relampago'   → preguntas contra reloj
   - 'codigo'      → candado de ruedas
   - 'opcion', 'numero', 'numeros' → preguntas clásicas (se usan poco)

   Campos comunes: enunciado, pista (la dice el guía), explicacion (al acertar).
   Si cambian el número o el orden de los juegos, pulsen «Reiniciar».
   ========================================================== */

/* ---------- PERSONAJES ---------- */
const PERSONAJES = {
  killa: { nombre: 'Killa', rol: 'Joven comentarista de Lloa', imagen: 'assets/characters/killa.svg' },
  rumi: { nombre: 'Rumi', rol: 'Agricultor de las parcelas altas', imagen: 'assets/characters/rumi.svg' },
};

/* ---------- DIÁLOGO DE APERTURA ---------- */
const DIALOGOS = {
  apertura: [
    { quien: 'killa', texto: '¡Hola, guardianes! Me llamo Killa y soy comentarista en la radio comunitaria de Lloa: cuento lo que pasa en nuestras parcelas.' },
    { quien: 'rumi', texto: 'Y yo soy Rumi. Siembro quinua en las parcelas altas desde que era niño, como mis padres y mis abuelos.' },
    { quien: 'killa', texto: 'Necesitamos su ayuda. En Lloa, el agua es el hilo que sostiene nuestra quinua… y ese hilo se está rompiendo.' },
    { quien: 'killa', texto: 'El canal principal está bloqueado: tierra, piedras y maleza cerraron su paso. Nuestras parcelas altas tienen poca agua y los cultivos sufren.' },
    { quien: 'rumi', texto: 'Si repartimos el agua sin pensar, unas familias tendrán suficiente y otras casi nada. Antes de decidir, hay que entender el agua.' },
    { quien: 'killa', texto: 'Aquí no van a leer: van a jugar. Construyan canales, siembren, experimenten y calculen. Desde hoy son los guardianes de la quinua.' },
    { quien: 'rumi', texto: 'Yo o Killa los acompañaremos en cada juego. Si se traban, toquen nuestro retrato o pidan una pista.' },
    { quien: 'killa', texto: 'Cada juego superado suma gotas de agua: 3 al primer intento y 1 si lo logran después. ¡Empecemos!' },
  ],
};

/* ---------- REACCIONES DEL GUÍA ---------- */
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

/* ---------- LAS CINCO MISIONES ---------- */
const MISIONES = [
  /* ===================== MISIÓN 1 · HISTORIA ===================== */
  {
    id: 'historia',
    numero: 1,
    area: 'Historia',
    titulo: 'El legado del agua',
    objetivo: 'Descubrir, construyendo y experimentando, cómo los pueblos andinos llevaban el agua a las zonas altas.',
    color: '#7a5234',
    dialogoInicio: [
      { quien: 'rumi', texto: 'Hace más de quinientos años, en Machu Picchu, los incas llevaron agua desde un manantial por un canal de piedra de 749 metros. Sin bombas. Sin motores.' },
      { quien: 'rumi', texto: 'Hoy ustedes serán los ingenieros. Vamos a construir ese canal.' },
    ],
    retos: [
      {
        titulo: 'Ingenieros incas',
        guia: { quien: 'rumi', texto: 'El manantial está arriba, a la izquierda; los andenes, abajo a la derecha. Toquen las piezas para girarlas hasta que el agua llegue.' },
        preguntas: [
          {
            tipo: 'canal',
            enunciado: 'Giren las piezas del canal de piedra para llevar el agua del manantial hasta los andenes.',
            piezas: [
              ['I', 'I', 'L', 'L', 'I'],
              ['L', '.', 'I', 'I', 'L'],
              ['I', 'L', 'L', 'I', 'L'],
              ['.', 'I', 'L', 'L', 'I'],
            ],
            giros: [
              [1, 1, 0, 2, 0],
              [3, 0, 0, 1, 2],
              [0, 2, 1, 1, 3],
              [0, 1, 0, 3, 0],
            ],
            inicio: [0, 0],
            entrada: 'O',
            fin: [3, 4],
            salida: 'S',
            pista: 'El agua siempre baja o avanza: sigan el camino desde el manantial pieza por pieza.',
            explicacion: '¡El agua llegó! Como en Machu Picchu, el canal nace en un manantial más alto: la gravedad hace todo el trabajo.',
          },
          {
            tipo: 'pendiente',
            enunciado: 'Ahora prueben la inclinación del canal. Muevan el control, observen el agua y encuentren la pendiente que la lleva a las 16 fuentes sin dañar el canal.',
            min: 0,
            max: 8,
            paso: 0.1,
            inicial: 0.3,
            rango: [1.0, 4.8],
            mensajes: {
              bajo: 'Con tan poca pendiente el agua casi no avanza: se estanca y se desborda antes de llegar.',
              alto: 'Con tanta pendiente el agua corre demasiado rápido y arrastra la piedra y la arcilla del canal.',
            },
            pista: 'Los incas daban a este canal una pendiente promedio de entre 1,0 % y 4,8 %.',
            explicacion: 'Entre 1,0 % y 4,8 % el agua avanza constante: ni se estanca ni destruye el canal. Esa era la pendiente del canal de Machu Picchu.',
          },
          {
            tipo: 'numero',
            enunciado: 'Con una pendiente de 1,0 %, el agua baja 1 m por cada 100 m. ¿Cuántos metros desciende a lo largo de los 749 m del canal?',
            respuesta: 7.49,
            tolerancia: 0.01,
            unidad: 'm',
            pista: 'Pendiente = desnivel ÷ distancia. Despejen el desnivel: 0,01 × 749.',
            explicacion: '0,01 × 749 = 7,49 m: un desnivel suave y constante basta para que el agua avance sola.',
          },
        ],
      },
      {
        titulo: 'Minka en el canal',
        guia: { quien: 'rumi', texto: 'Hoy hay minka, el trabajo de todos. Toquen cada obstáculo para sacarlo del canal: cada uno guarda un saber de nuestros abuelos.' },
        preguntas: [
          {
            tipo: 'limpiar',
            enunciado: 'Retiren los obstáculos que bloquean este tramo del canal.',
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
            tipo: 'memorama',
            enunciado: 'Memoria de los abuelos: encuentren cada saber andino con su significado.',
            etiquetas: ['Saber', 'Significado'],
            pares: [
              ['Ayni', 'Ayuda mutua entre familias'],
              ['Minka', 'Trabajo comunitario'],
              ['Andenes', 'Terrazas para cultivar en laderas'],
              ['Colcas', 'Depósitos de alimentos'],
            ],
            pista: 'Recuerden lo que descubrieron al limpiar el canal.',
            explicacion: 'Ingeniería y organización comunitaria iban siempre juntas.',
          },
        ],
      },
      {
        titulo: 'Ayer y hoy',
        guia: { quien: 'killa', texto: 'En Lloa, en el barrio San José del Cinto, se diseñó un sistema de riego moderno. ¿Se parece al de los incas? Descúbranlo jugando.' },
        preguntas: [
          {
            tipo: 'memorama',
            enunciado: 'Encuentren las parejas: cada parte del canal inca de Machu Picchu con su equivalente en el sistema de San José del Cinto (Lloa).',
            etiquetas: ['Incas', 'Lloa hoy'],
            pares: [
              ['Manantial en lo alto de la montaña', 'Dos captaciones de agua'],
              ['Canal de piedra y arcilla de 749 m', 'Tubería PVC de 546,77 m'],
              ['Reservorios de piedra', 'Reservorio con geomembrana'],
              ['16 fuentes en cascada', 'Red de distribución a las parcelas'],
              ['Andenes regados por el canal', 'Riego por aspersión'],
            ],
            pista: 'Piensen en el recorrido del agua: de dónde sale, por dónde viaja, dónde se guarda, cómo se reparte y cómo llega al cultivo.',
            explicacion: 'Cambiaron los materiales, pero el principio es el mismo: el agua baja por gravedad desde una fuente alta.',
          },
          {
            tipo: 'prediccion',
            enunciado: 'El reservorio de San José del Cinto guarda 106,70 m³. Calculen cuántos litros son y llenen el tanque para comprobarlo.',
            respuesta: 106700,
            tolerancia: 0,
            unidad: 'L',
            escena: { capacidad: 120000, inicial: 0, cambio: 106700, veces: 1, etiqueta: 'Reservorio lleno' },
            pista: '1 m³ equivale a 1000 litros.',
            explicacion: '106,70 m³ × 1000 = 106 700 L de agua para repartir entre las familias.',
          },
          {
            tipo: 'opcion',
            enunciado: 'En el sistema de riego de Tumbaco, de cada 100 litros, unos 79 llegan bien por el canal principal (78,82 %), pero solo unos 38 se reparten bien entre las parcelas (37,95 %). ¿Qué conclusión sacan?',
            opciones: [
              { texto: 'El canal principal pierde más agua que el reparto.', porque: 'Comparen: ¿en qué etapa llega menos agua?' },
              { texto: 'La mayor pérdida ocurre al repartir el agua; por eso se recomienda organizar turnos y mantener los canales.', correcta: true },
              { texto: 'El sistema funciona bien porque ambas cifras superan el 30 %.', porque: 'Si de 100 litros solo 38 se reparten bien, se pierde más de la mitad.' },
              { texto: 'El reparto no influye en el agua que recibe cada familia.', porque: 'El reparto es justamente la etapa en la que el agua llega, o no, a cada parcela.' },
            ],
            pista: 'Imaginen 100 litros: ¿en qué etapa se pierden más?',
            explicacion: 'Conducir bien no basta: el reparto también necesita organización.',
          },
        ],
      },
    ],
    recompensa: { tipo: 'Clave de riego ancestral', valor: 'GRAVEDAD', texto: 'El agua baja sola cuando se respeta la pendiente, y un canal se sostiene con trabajo comunitario.' },
    evidencia: {
      id: 'historia',
      titulo: 'Gravedad y minka',
      texto: 'Desde los incas hasta Lloa, el agua se conduce por gravedad. En Tumbaco se pierde más agua al repartir (37,95 % de eficiencia) que al conducir (78,82 %).',
    },
    dialogoFinal: [
      { quien: 'killa', texto: 'Ya saben llevar el agua. Ahora debemos ver cómo resiste la quinua en las parcelas altas.' },
      { quien: 'rumi', texto: 'He observado que algunos granos resisten mejor la sequía. Vamos a descubrir por qué.' },
    ],
  },

  /* ===================== MISIÓN 2 · BIOLOGÍA ===================== */
  {
    id: 'biologia',
    numero: 2,
    area: 'Biología',
    titulo: 'La vida en los Andes',
    objetivo: 'Sembrar, clasificar y calcular para entender cómo la quinua se adapta a la altura y a la escasez de agua.',
    color: '#5f6f37',
    dialogoInicio: [
      { quien: 'rumi', texto: 'La quinua es terca como la montaña: crece donde otros cultivos se rinden. Pero ¿dónde vive mejor y cuánta agua necesita?' },
    ],
    retos: [
      {
        titulo: 'Sembrar en la montaña',
        guia: { quien: 'killa', texto: 'Un estudio en inglés dice dónde se siembra la quinua en Ecuador. Tradúzcanlo y siembren la planta a la altura correcta.' },
        preguntas: [
          {
            tipo: 'altitud',
            enunciado: 'Pista del estudio: «Traditionally, quinoa is cultivated in Ecuador between 2400 to 3400 m a.s.l.» Muevan la planta y presionen «Sembrar aquí».',
            min: 0,
            max: 5000,
            paso: 100,
            inicial: 800,
            rango: [2400, 3400],
            pista: '«m a.s.l.» significa metros sobre el nivel del mar.',
            explicacion: 'Correcto: entre 2400 y 3400 msnm está la franja tradicional de la quinua en Ecuador (Hinojosa et al., 2021).',
          },
        ],
      },
      {
        titulo: '¿Dentro o fuera?',
        guia: { quien: 'rumi', texto: 'La quinua cambia: a veces por dentro, a veces por lo que pasa afuera. Lancen cada carta a su cesta.' },
        preguntas: [
          {
            tipo: 'rapido',
            enunciado: 'Clasifiquen cada cambio de la quinua: ¿nace dentro de la planta (endógeno) o lo provoca el entorno (exógeno)?',
            categorias: ['Endógena', 'Exógena'],
            elementos: [
              ['Semillas que salen blancas, rojas o negras de forma espontánea', 0],
              ['Exposición a radiación UV', 1],
              ['Un grano más grande que el de la planta madre', 0],
              ['Contacto con pesticidas o herbicidas', 1],
              ['Resistencia natural a una enfermedad', 0],
              ['Sequía, frío o temperaturas extremas', 1],
            ],
            pista: 'Pregúntense: ¿el cambio nace dentro de la planta o viene del ambiente?',
            explicacion: 'Lo interno y lo externo se combinan en la gran diversidad de la quinua.',
          },
          {
            tipo: 'opcion',
            enunciado: 'Rumi guarda cada año las semillas de las plantas que maduran antes y resisten mejor. ¿Qué mecanismo evolutivo está usando?',
            opciones: [
              { texto: 'Aislamiento geográfico', porque: 'El aislamiento depende de la separación entre terrenos, no de una elección humana.' },
              { texto: 'Mutación exógena', porque: 'Aquí nadie cambia el material genético: alguien elige qué plantas se reproducen.' },
              { texto: 'Selección artificial', correcta: true },
            ],
            pista: '¿Quién decide qué plantas se siembran de nuevo?',
            explicacion: 'Los agricultores también moldearon la quinua: su saber forma parte de su evolución.',
          },
        ],
      },
      {
        titulo: 'La familia de la quinua',
        guia: { quien: 'rumi', texto: 'Toda planta tiene familia. Armen la de la quinua, desde lo más grande hasta lo más pequeño.' },
        preguntas: [
          {
            tipo: 'orden',
            enunciado: 'Ordenen la clasificación de la quinua, de la categoría más general a la más específica.',
            elementos: ['Plantae', 'Magnoliophyta', 'Magnoliopsida', 'Caryophyllales', 'Amaranthaceae', 'Chenopodium', 'Chenopodium quinoa'],
            pista: 'Reino, división, clase, orden, familia, género y especie. Las terminaciones ayudan: -phyta (división), -opsida (clase), -ales (orden), -aceae (familia).',
            explicacion: 'Reino Plantae → división Magnoliophyta → clase Magnoliopsida → orden Caryophyllales → familia Amaranthaceae → género Chenopodium → especie Chenopodium quinoa.',
          },
        ],
      },
      {
        titulo: 'Agua para la cosecha',
        guia: { quien: 'killa', texto: 'En Puno midieron que cada kilo de quinua necesitó 0,566 m³ de agua de riego. Rumi quiere cosechar 50 kg: ¡llenemos su tanque!' },
        preguntas: [
          {
            tipo: 'prediccion',
            enunciado: 'Cada kilogramo de quinua necesitó 0,566 m³ de agua de riego. ¿Cuántos litros hacen falta para cosechar 50 kg? Calculen y comprueben llenando el tanque.',
            respuesta: 28300,
            tolerancia: 1,
            unidad: 'L',
            escena: { capacidad: 30000, inicial: 0, cambio: 5660, veces: 5, etiqueta: '{n} kg de quinua', multiplicador: 10 },
            pista: 'Primero conviertan 0,566 m³ a litros (1 m³ = 1000 L) y luego multipliquen por 50.',
            explicacion: '0,566 m³ = 566 L por kilo; 566 × 50 = 28 300 L.',
          },
          {
            tipo: 'opcion',
            enunciado: 'Un vecino dice: «La quinua resiste la sequía, así que no hace falta regarla». ¿Qué le responden?',
            opciones: [
              { texto: 'Tiene razón: la quinua no necesita agua.', porque: 'Acaban de ver cuánta agua pide cada kilo de grano.' },
              { texto: 'La tolera, pero sin agua suficiente su producción baja: necesita humedad para crecer y formar sus granos.', correcta: true },
              { texto: 'Solo necesita agua el día de la siembra.', porque: 'Necesita humedad para germinar, crecer y formar sus granos.' },
            ],
            pista: 'Tolerar algo no es lo mismo que producir bien.',
            explicacion: 'La quinua resiste, pero no hace milagros: el riego sigue siendo necesario.',
          },
        ],
      },
    ],
    recompensa: { tipo: 'Evidencia de resistencia', valor: '566 L/kg', texto: 'La quinua tolera la altura y la sequía, pero cada kilogramo de grano pide agua de riego.' },
    evidencia: {
      id: 'biologia',
      titulo: 'La quinua resiste, pero no sin agua',
      texto: 'Se cultiva entre 2400 y 3400 msnm y tolera la sequía, pero con poca agua su producción baja. En Puno necesitó 566 L de riego por kilogramo de grano.',
    },
    dialogoFinal: [
      { quien: 'killa', texto: 'La quinua resiste, pero necesita agua. Y llevarla hasta las parcelas altas cuesta esfuerzo.' },
      { quien: 'rumi', texto: 'Mientras el canal siga bloqueado, las familias suben galones a mano. Midamos ese esfuerzo.' },
    ],
  },

  /* ===================== MISIÓN 3 · FÍSICA ===================== */
  {
    id: 'fisica',
    numero: 3,
    area: 'Física',
    titulo: 'Transportar el agua',
    objetivo: 'Experimentar con la segunda ley de Newton en un laboratorio virtual y aplicar los resultados al transporte del agua.',
    color: '#4f6f84',
    dialogoInicio: [
      { quien: 'rumi', texto: 'En el colegio, el Grupo 2 jaló una patineta cargada con galones de agua y midió la fuerza. Hoy ustedes repetirán ese experimento.' },
    ],
    retos: [
      {
        titulo: 'Antes del experimento',
        guia: { quien: 'rumi', texto: 'Un buen científico predice antes de medir. ¿Qué creen que pasará?' },
        preguntas: [
          {
            tipo: 'opcion',
            enunciado: 'Predicción: si cargan la patineta con más galones y la jalan, ¿qué pasará con su aceleración?',
            opciones: [
              { texto: 'Aumentará, porque hay más agua empujando.', porque: 'El agua no empuja: es masa que hay que mover. Pónganlo a prueba en el laboratorio.' },
              { texto: 'Disminuirá, aunque haga falta más fuerza para moverla.', correcta: true },
              { texto: 'Será siempre la misma.', porque: 'Según F = m · a, si la masa cambia, algo más debe cambiar.' },
            ],
            pista: 'Segunda ley de Newton: a = F / m.',
            explicacion: 'Buena predicción. Ahora compruébenla en el laboratorio.',
          },
          {
            tipo: 'numero',
            enunciado: 'Cada galón tiene 6 L de agua y 1 L de agua tiene una masa de 1 kg. ¿Qué masa tienen 4 galones?',
            respuesta: 24,
            tolerancia: 0,
            unidad: 'kg',
            pista: '4 × 6 L, y cada litro pesa 1 kg.',
            explicacion: '4 × 6 L = 24 L = 24 kg.',
          },
        ],
      },
      {
        titulo: 'Laboratorio virtual',
        guia: { quien: 'killa', texto: '¡Al laboratorio! Elijan la carga, jalen la patineta y miren cómo se mueve y qué marca el dinamómetro.' },
        preguntas: [
          {
            tipo: 'laboratorio',
            enunciado: 'Elijan la carga, jalen la patineta y registren los cuatro ensayos.',
            masaGalon: 6,
            ensayos: [
              { galones: 1, fuerza: 5.3 },
              { galones: 2, fuerza: 6.7 },
              { galones: 3, fuerza: 9.4 },
              { galones: 4, fuerza: 11.63 },
            ],
            pista: 'Prueben las cuatro cargas: cada ensayo se anota solo en la bitácora.',
            explicacion: 'Bitácora completa: con más masa, la fuerza aumentó y la patineta tardó más en arrancar.',
          },
          {
            tipo: 'numeros',
            enunciado: 'Con los datos de su bitácora, calculen la aceleración de cada ensayo (a = F / m), con dos decimales.',
            unidad: 'm/s²',
            campos: [
              { etiqueta: 'Ensayo 1', respuesta: 0.883, tolerancia: 0.011, mostrar: '0,88' },
              { etiqueta: 'Ensayo 2', respuesta: 0.558, tolerancia: 0.011, mostrar: '0,56' },
              { etiqueta: 'Ensayo 3', respuesta: 0.522, tolerancia: 0.011, mostrar: '0,52' },
              { etiqueta: 'Ensayo 4', respuesta: 0.485, tolerancia: 0.011, mostrar: '0,48' },
            ],
            pista: 'Dividan la fuerza (N) entre la masa (kg) y redondeen a dos decimales.',
            explicacion: 'a₁ = 0,88 · a₂ ≈ 0,56 · a₃ = 0,52 · a₄ = 0,48 m/s²: su predicción se cumplió.',
          },
        ],
      },
      {
        titulo: 'Del laboratorio a Lloa',
        guia: { quien: 'rumi', texto: 'Piensen en mi familia subiendo galones cada día. ¿Qué nos dicen sus resultados?' },
        preguntas: [
          {
            tipo: 'opcion',
            enunciado: 'Con el canal bloqueado, una familia sube 120 L de agua al día (20 galones). ¿Qué conclusión del experimento aplica?',
            opciones: [
              { texto: 'Cuanta más agua se carga, menos fuerza se necesita.', porque: 'Su bitácora muestra lo contrario.' },
              { texto: 'Mover más masa exige más fuerza: cargar el agua a mano no es sostenible y conviene un sistema que la conduzca por gravedad.', correcta: true },
              { texto: 'Basta con jalar más rápido para que el esfuerzo desaparezca.', porque: 'Acelerar una masa mayor exige una fuerza mayor, no menor.' },
            ],
            pista: '120 L son 120 kg. ¿Qué pasó con la fuerza cada vez que aumentó la masa?',
            explicacion: 'El agua debe viajar por un canal, no sobre la espalda de las familias.',
          },
          {
            tipo: 'opcion',
            enunciado: 'El Grupo 2 advirtió que sus mediciones pueden tener errores. ¿Por qué?',
            opciones: [
              { texto: 'Usaron una balanza de mano en lugar de un dinamómetro calibrado, sobre una superficie irregular.', correcta: true },
              { texto: 'El agua cambió de masa durante el experimento.', porque: 'La masa de agua de cada galón no cambia al moverla.' },
              { texto: 'La patineta aumentó la gravedad.', porque: 'La gravedad no depende de la patineta.' },
            ],
            pista: 'Piensen en los instrumentos y en el piso del experimento.',
            explicacion: 'Reconocer las fuentes de error es parte de hacer ciencia.',
          },
        ],
      },
    ],
    recompensa: { tipo: 'Clave de transporte hídrico', valor: 'a = F / m', texto: 'A más masa, más fuerza: cargar el agua no alcanza para regar las parcelas altas.' },
    evidencia: {
      id: 'fisica',
      titulo: 'El esfuerzo de cargar agua',
      texto: 'En el laboratorio, mover 24 kg de agua exigió 11,63 N, frente a 5,3 N con 6 kg. Transportar el agua a mano no resuelve el problema de la comunidad.',
    },
    dialogoFinal: [
      { quien: 'rumi', texto: 'Ya sintieron cuánto pesa el agua. Ahora hay que contar cada litro: cuánta tenemos y cuánto nos dura.' },
    ],
  },

  /* ===================== MISIÓN 4 · MATEMÁTICAS ===================== */
  /* Las 10 preguntas del cuestionario están dentro de 4 juegos. */
  {
    id: 'matematicas',
    numero: 4,
    area: 'Matemáticas',
    titulo: 'El tiempo del agua',
    objetivo: 'Construir, llenar, vaciar y repartir para organizar el agua de riego entre las parcelas.',
    color: '#94722a',
    dialogoInicio: [
      { quien: 'killa', texto: 'Rumi necesita un reservorio nuevo de 12 000 litros. Antes de repartir el agua, ¡hay que construirlo!' },
    ],
    retos: [
      {
        titulo: 'Construye el reservorio',
        guia: { quien: 'rumi', texto: 'Primero programen la calculadora de obra; después elijan el largo, el ancho y la altura para que quepan 12 000 litros.' },
        preguntas: [
          {
            tipo: 'reservorio',
            enunciado: 'Construyan un reservorio rectangular con capacidad para exactamente 12 000 litros.',
            objetivo: 12000,
            formulas: [
              { texto: 'V = largo + ancho', porque: 'Sumar dos medidas no da un volumen: se necesitan tres dimensiones.' },
              { texto: 'V = masa × velocidad', porque: 'Eso es cantidad de movimiento, no volumen.' },
              { texto: 'V = largo × ancho × altura', correcta: true },
              { texto: 'V = largo ÷ altura', porque: 'Dividir dos medidas no da el espacio que ocupa el agua.' },
            ],
            factores: [
              { texto: '10 L', porque: 'Un cubo de 1 m de lado tiene 10 × 10 × 10 cubos de 1 dm, y 1 dm³ = 1 L.' },
              { texto: '100 L', porque: 'Un cubo de 1 m de lado tiene 10 × 10 × 10 cubos de 1 dm, y 1 dm³ = 1 L.' },
              { texto: '1 000 L', correcta: true, valor: 1000 },
              { texto: '10 000 L', porque: 'Un cubo de 1 m de lado tiene 10 × 10 × 10 cubos de 1 dm, y 1 dm³ = 1 L.' },
            ],
            medidas: {
              largo: [1, 6, 0.5, 2],
              ancho: [1, 6, 0.5, 2],
              alto: [0.5, 3, 0.5, 1],
            },
            pista: '12 000 L son 12 m³. Busquen tres medidas cuyo producto sea 12, por ejemplo 4 × 3 × 1.',
            explicacion: 'V = largo × ancho × altura, y cada m³ guarda 1 000 L: su reservorio mide 12 m³ = 12 000 L.',
          },
        ],
      },
      {
        titulo: 'El tanque de Rumi',
        guia: { quien: 'rumi', texto: 'El reservorio ya está lleno. Usen la llave y el grifo para dejar el agua justa.' },
        preguntas: [
          {
            tipo: 'tanque',
            enunciado: 'El reservorio almacena 12 000 litros y la familia usa 3 000 litros. Abran la llave y dejen en el tanque el agua que queda.',
            capacidad: 12000,
            inicial: 12000,
            paso: 500,
            respuesta: 9000,
            pista: 'Al agua almacenada réstenle la que se utilizó.',
            explicacion: '12 000 − 3 000 = 9 000 L.',
          },
          {
            tipo: 'tanque',
            enunciado: 'Otro día, el reservorio de 12 000 litros está lleno al 50 %. Vacíen el tanque y vuelvan a llenarlo hasta ese nivel.',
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
        titulo: 'Temporada de lluvias',
        guia: { quien: 'killa', texto: 'Llegaron las lluvias. Calculen primero y después dejen que pasen los días para comprobarlo.' },
        preguntas: [
          {
            tipo: 'prediccion',
            enunciado: 'Si se recolectan 2 500 litros de agua de lluvia cada día durante 4 días, ¿cuántos litros se almacenan?',
            respuesta: 10000,
            tolerancia: 0,
            unidad: 'L',
            escena: { capacidad: 12000, inicial: 0, cambio: 2500, veces: 4, etiqueta: 'Día {n}' },
            pista: 'Multipliquen lo recolectado por día por el número de días.',
            explicacion: '2 500 × 4 = 10 000 L.',
          },
          {
            tipo: 'prediccion',
            enunciado: 'Una parcela necesita 500 litros de agua diarios. ¿Cuántos litros necesitará durante 6 días?',
            respuesta: 3000,
            tolerancia: 0,
            unidad: 'L',
            escena: { capacidad: 6000, inicial: 0, cambio: 500, veces: 6, etiqueta: 'Día {n}' },
            pista: 'Multipliquen el consumo diario por el número de días.',
            explicacion: '500 × 6 = 3 000 L.',
          },
        ],
      },
      {
        titulo: 'Repartir y regar',
        guia: { quien: 'rumi', texto: 'Mi terreno se reparte entre tres familias. Muevan las cercas para que sea justo y luego respondan las preguntas relámpago de Killa.' },
        preguntas: [
          {
            tipo: 'dividir',
            enunciado: 'El terreno de Rumi mide 30 m de largo y 10 m de ancho (300 m²). Muevan las cercas para dividirlo en 3 parcelas iguales.',
            largo: 30,
            ancho: 10,
            inicial: [7, 22],
            pista: 'Todas las parcelas tienen el mismo ancho, así que basta con que tengan el mismo largo.',
            explicacion: 'Tres parcelas de 10 m × 10 m.',
          },
          {
            tipo: 'numero',
            enunciado: 'Si un agricultor tiene 300 m² de terreno y lo divide en 3 parcelas iguales, ¿cuántos metros cuadrados tendrá cada una?',
            respuesta: 100,
            tolerancia: 0,
            unidad: 'm²',
            pista: 'Dividan la superficie total entre el número de parcelas, o multipliquen el largo por el ancho de una parcela.',
            explicacion: '300 ÷ 3 = 100 m² por parcela.',
          },
          {
            tipo: 'relampago',
            enunciado: 'Preguntas relámpago: respondan antes de que se acabe el tiempo.',
            segundos: 25,
            preguntas: [
              {
                enunciado: '¿Cuál es el principal objetivo de un sistema de riego en las parcelas altas?',
                opciones: [
                  { texto: 'Aumentar la temperatura del terreno.', porque: 'El riego aporta agua, no calor.' },
                  { texto: 'Proporcionar agua a los cultivos cuando las lluvias son insuficientes.', correcta: true },
                  { texto: 'Eliminar la necesidad de preparar el suelo.', porque: 'El suelo se sigue preparando.' },
                  { texto: 'Evitar el crecimiento de las plantas.', porque: 'El objetivo es que crezcan.' },
                ],
              },
              {
                enunciado: '¿Cuál es la principal ventaja del riego por goteo en la quinua?',
                opciones: [
                  { texto: 'Distribuye el agua directamente cerca de las raíces.', correcta: true },
                  { texto: 'Inunda completamente la parcela.', porque: 'El goteo entrega poca agua y de forma controlada.' },
                  { texto: 'Elimina la necesidad de agua.', porque: 'Ningún sistema elimina la necesidad de agua.' },
                  { texto: 'Aumenta la evaporación.', porque: 'Al regar junto a las raíces, se pierde menos.' },
                ],
              },
              {
                enunciado: '¿Qué sucede si una parcela de quinua recibe menos agua de la necesaria?',
                opciones: [
                  { texto: 'Puede disminuir su desarrollo y producción.', correcta: true },
                  { texto: 'La planta deja de necesitar nutrientes.', porque: 'La falta de agua no elimina los nutrientes.' },
                  { texto: 'La cosecha aumenta automáticamente.', porque: 'Recuerden la evidencia de Biología.' },
                  { texto: 'El suelo produce agua por sí mismo.', porque: 'El suelo retiene humedad, pero no la produce.' },
                ],
              },
            ],
            pista: 'Si se equivocan o se acaba el tiempo, la pregunta vuelve al final de la ronda.',
            explicacion: '¡Ronda relámpago superada!',
          },
        ],
      },
    ],
    recompensa: { tipo: 'Plan de distribución', valor: 'TURNOS', texto: 'Medir el volumen, saber cuánto dura y repartir por igual: así se organizan los turnos de riego.' },
    evidencia: {
      id: 'matematicas',
      titulo: 'Las cuentas del agua',
      texto: 'Un reservorio de 12 000 L lleno al 50 % guarda 6 000 L; con una parcela que usa 500 L diarios, alcanza para 12 días. Medir y dividir permite organizar turnos justos.',
    },
    dialogoFinal: [
      { quien: 'killa', texto: 'Ya saben medir, calcular y repartir. Falta lo más difícil: elegir una solución viable para todas las familias.' },
    ],
  },

  /* ===================== MISIÓN 5 · EMPRENDIMIENTO Y GESTIÓN ===================== */
  {
    id: 'emprendimiento',
    numero: 5,
    area: 'Emprendimiento y Gestión',
    titulo: 'Una solución para la comunidad',
    objetivo: 'Evaluar ideas, clasificar recursos y abrir la propuesta del consejo comunitario.',
    color: '#2f4a3a',
    dialogoInicio: [
      { quien: 'rumi', texto: 'El consejo comunitario evaluó tres ideas y guardó su propuesta en una caja con candado. Solo quien entienda sus decisiones podrá abrirla.' },
    ],
    retos: [
      {
        titulo: 'La matriz del consejo',
        guia: { quien: 'rumi', texto: 'El consejo calificó cada idea del 1 al 3, pero borró los totales. Súmenlos y descubran qué idea ganó.' },
        datos: {
          titulo: 'Tablero del consejo',
          lineas: [
            'A: canales de captación desde fuentes naturales.',
            'B: venta e instalación de tanques y reservorios.',
            'C: servicio de recolección y distribución de agua lluvia.',
          ],
          tabla: {
            cabeceras: ['Criterio', 'A', 'B', 'C'],
            filas: [
              ['Responde a la necesidad inmediata', '1', '2', '3'],
              ['Viable con los recursos disponibles', '2', '3', '3'],
              ['Costo accesible', '2', '2', '3'],
              ['Equidad y sostenibilidad', '3', '3', '3'],
            ],
          },
        },
        preguntas: [
          {
            tipo: 'numeros',
            enunciado: 'Sumen los puntos de cada idea.',
            unidad: 'pts',
            campos: [
              { etiqueta: 'Idea A', respuesta: 8, tolerancia: 0, mostrar: '8' },
              { etiqueta: 'Idea B', respuesta: 10, tolerancia: 0, mostrar: '10' },
              { etiqueta: 'Idea C', respuesta: 12, tolerancia: 0, mostrar: '12' },
            ],
            pista: 'Sumen la columna de cada idea, de arriba hacia abajo.',
            explicacion: 'Idea A: 8 · Idea B: 10 · Idea C: 12 puntos. La recolección de agua lluvia es la más viable.',
          },
        ],
      },
      {
        titulo: '¿Bien o servicio?',
        guia: { quien: 'killa', texto: 'Un bien se puede tocar y llevar a casa; un servicio es un trabajo que alguien hace por ti. ¡Lancen cada carta a su cesta!' },
        preguntas: [
          {
            tipo: 'rapido',
            enunciado: 'Clasifiquen cada recurso de las ideas del consejo como bien o como servicio.',
            categorias: ['Bien', 'Servicio'],
            elementos: [
              ['Tanques, depósitos y reservorios', 0],
              ['Instalación y distribución de los tanques', 1],
              ['Tuberías, filtros y materiales de construcción', 0],
              ['Construcción de canales desde fuentes naturales', 1],
              ['Tanque de recolección de agua lluvia', 0],
              ['Recolección y reparto del agua lluvia a los agricultores', 1],
            ],
            pista: 'Un bien es tangible y pertenece a quien lo compra; un servicio ocurre mientras alguien lo realiza.',
            explicacion: 'Toda solución combina bienes (materiales) con servicios (trabajo e instalación).',
          },
        ],
      },
      {
        titulo: 'Asamblea relámpago',
        guia: { quien: 'killa', texto: 'La asamblea hace cinco preguntas rápidas. Fíjense en las letras de las cuatro primeras: abren el candado.' },
        preguntas: [
          {
            tipo: 'relampago',
            enunciado: 'Respondan las preguntas de la asamblea antes de que se acabe el tiempo.',
            segundos: 20,
            letras: 4,
            preguntas: [
              {
                enunciado: '1. ¿Cuál es el principal problema de las parcelas agrícolas altas?',
                opciones: [
                  { texto: 'Falta de maquinaria.', porque: 'No es el problema central de la misión.' },
                  { texto: 'Falta de agua para el riego.', correcta: true },
                  { texto: 'Exceso de cultivos.', porque: 'El problema es lo que los cultivos necesitan.' },
                ],
              },
              {
                enunciado: '2. ¿Qué civilización antigua destacó por construir canales para controlar y distribuir el agua?',
                opciones: [
                  { texto: 'Mesopotamia.', correcta: true },
                  { texto: 'Roma.', porque: 'Busquen la civilización que nació entre los ríos Tigris y Éufrates.' },
                  { texto: 'Grecia.', porque: 'Su nombre significa «tierra entre ríos».' },
                ],
              },
              {
                enunciado: '3. ¿Cuál es una alternativa sostenible para aprovechar el agua de lluvia?',
                opciones: [
                  { texto: 'Dejar que se desperdicie.', porque: 'Eso es lo contrario de aprovecharla.' },
                  { texto: 'Contaminar los ríos.', porque: 'Eso no es sostenible.' },
                  { texto: 'Recolectarla y almacenarla en reservorios.', correcta: true },
                ],
              },
              {
                enunciado: '4. ¿Qué sistema distribuye el agua directamente a las plantas y evita desperdicios?',
                opciones: [
                  { texto: 'Riego por goteo.', correcta: true },
                  { texto: 'Tala de árboles.', porque: 'La tala no distribuye agua.' },
                  { texto: 'Quema de terrenos.', porque: 'La quema no es un sistema de riego.' },
                ],
              },
              {
                enunciado: '5. ¿Qué construcción inca permitía cultivar en laderas empinadas y reducir la erosión?',
                opciones: [
                  { texto: 'Los andenes.', correcta: true },
                  { texto: 'Las colcas.', porque: 'Las colcas eran depósitos de alimentos.' },
                  { texto: 'Los acueductos romanos.', porque: 'Son una obra de Roma.' },
                ],
              },
            ],
            pista: 'Si se equivocan o se acaba el tiempo, la pregunta vuelve al final de la ronda.',
            explicacion: 'Asamblea superada. Letras del consejo: B · A · C · A.',
          },
          {
            tipo: 'codigo',
            enunciado: 'El candado tiene cuatro ruedas. En la tapa dice: «Las letras del consejo, convertidas en números, abren el camino».',
            respuesta: '2131',
            pista: 'A = 1, B = 2, C = 3. Usen las letras de las preguntas 1 a 4, en orden.',
            explicacion: 'Código 2 – 1 – 3 – 1. La caja se abre.',
          },
        ],
      },
    ],
    recompensa: { tipo: 'Propuesta sustentada', valor: '2 – 1 – 3 – 1', texto: 'Una idea viable responde a la necesidad, se organiza con los recursos disponibles, cuesta poco y es justa.' },
    evidencia: {
      id: 'emprendimiento',
      titulo: 'Viabilidad comunitaria',
      texto: 'La matriz del consejo favorece la recolección de agua lluvia (12 puntos) por su costo accesible y su viabilidad; los canales desde fuentes naturales (8 puntos) responden menos a la necesidad inmediata.',
    },
    dialogoFinal: [
      { quien: 'killa', texto: 'Dentro de la caja hay una vieja radio. ¡Alguien está transmitiendo un mensaje desde las parcelas más altas… en inglés!' },
    ],
  },
];

/* ---------- RETO FINAL DE INGLÉS ----------
   «frecuencia»: la emisora que deben sintonizar antes de escuchar.
   «archivo»: cuando tengan la grabación, escriban su ruta (por ejemplo 'assets/audio/mensaje-andes.mp3').
   Mientras esté vacío, el navegador lee el texto en voz alta. */
const MISION_INGLES = {
  id: 'ingles',
  numero: 6,
  area: 'Inglés',
  titulo: 'El mensaje de los Andes',
  objetivo: 'Sintonizar la radio, escuchar un mensaje en inglés y responder tres preguntas de comprensión.',
  color: '#8a4a3a',
  dialogoInicio: [
    { quien: 'killa', texto: 'Es la radio comunitaria, pero se escucha mal. Muevan el dial hasta que la señal esté completa.' },
  ],
  retos: [
    {
      titulo: 'Radio de los Andes',
      guia: { quien: 'killa', texto: 'Muevan el dial lentamente: cuando las cinco barras se llenen, encontraron la emisora.' },
      audio: {
        archivo: '',
        frecuencia: 96.3,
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
  recompensa: { tipo: 'Pista final', valor: 'EVERY DROP COUNTS', texto: 'El agua debe llegar a las parcelas y repartirse con justicia: el canal y la organización van juntos.' },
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
  evidenciasMinimas: 3,
  palabrasMinimas: 20,
  introduccion: { quien: 'killa', texto: 'Llegó el momento. Comparen las alternativas, elijan las evidencias que las respaldan y expliquen su decisión en pocas líneas.' },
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
    { quien: 'killa', texto: 'Hemos escuchado su propuesta. Cuidar el agua y la quinua en Lloa exige conocer el pasado y el entorno.' },
    { quien: 'rumi', texto: 'Gracias, guardianes de la quinua. Con sus argumentos, nuestra comunidad podrá dar los siguientes pasos.' },
    { quien: 'killa', texto: 'Toda gota cuenta.' },
  ],
};
