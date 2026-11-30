'use strict';
/* ==========================================================
   MISIÓN LLOA: YAKU KAMACHIKKUNA · MOTOR DEL JUEGO
   ----------------------------------------------------------
   Este archivo controla las pantallas, el progreso guardado
   y la validación de respuestas. El contenido (textos,
   preguntas y respuestas) está en js/missions.js.

   Índice:
   1. Estado y guardado (localStorage)
   2. Utilidades
   3. Barra superior y mochila
   4. Pantallas: inicio, diálogo, mapa, misión, recompensa,
      decisión final y final
   5. Tipos de pregunta
   6. Audio del reto de inglés
   7. Arranque
   ========================================================== */

/* ---------- 1. ESTADO Y GUARDADO ---------- */
const CLAVE_GUARDADO = 'mision-lloa-juegos-progreso-v1'; // distinta de la versión 1: cada edición guarda su propio progreso
const ETAPAS = [...MISIONES, MISION_INGLES];   // 5 misiones + reto de inglés
const TOTAL_PASOS = ETAPAS.length + 1;           // + decisión final

const app = document.getElementById('app');
const ui = { orden: {}, limpiar: {}, lab: {}, cortes: {}, canal: {}, memo: {}, rapido: {}, res: {}, rel: {} };   // estado temporal que no se guarda
const TOTAL_PREGUNTAS = ETAPAS.reduce((n, e) => n + e.retos.reduce((m, r) => m + r.preguntas.length, 0), 0);
const GOTAS_MAXIMAS = TOTAL_PREGUNTAS * 3;

function estadoInicial() {
  return {
    inicio: null,
    fin: null,
    retoActual: 0,
    resueltas: {},        // preguntas resueltas: { 'historia-0-1': true }
    pistasVistas: {},     // pistas abiertas
    completadas: [],      // ids de etapas completadas
    dialogosVistos: [],
    audioEscuchado: false,
    pistasUsadas: 0,
    errores: 0,
    gotas: 0,             // puntos: 3 por acierto al primer intento, 1 después
    fallidas: {},         // preguntas con al menos un intento fallido
    extra: {},            // estado final de algunos juegos (canal, radio)
    borrador: { alternativa: null, evidencias: [], texto: '' },
    decision: null,
  };
}

function cargarEstado() {
  try {
    const guardado = JSON.parse(localStorage.getItem(CLAVE_GUARDADO));
    return guardado ? { ...estadoInicial(), ...guardado } : estadoInicial();
  } catch {
    return estadoInicial();
  }
}

function guardarEstado() {
  try { localStorage.setItem(CLAVE_GUARDADO, JSON.stringify(estado)); } catch { /* sin almacenamiento: el juego sigue sin guardar */ }
}

let estado = cargarEstado();

// Usa un <dialog> propio en lugar de confirm(), que algunos navegadores bloquean dentro de iframes.
function reiniciarPartida() {
  const dialogo = document.getElementById('confirmar');
  dialogo.returnValue = '';
  dialogo.addEventListener('close', () => {
    if (dialogo.returnValue !== 'si') return;
    try { localStorage.removeItem(CLAVE_GUARDADO); } catch { /* nada que borrar */ }
    estado = estadoInicial();
    Object.keys(ui).forEach(k => { ui[k] = {}; });
    mostrarInicio();
  }, { once: true });
  dialogo.showModal();
}

/* ---------- 2. UTILIDADES ---------- */
function crear(cadenaHtml) {
  const plantilla = document.createElement('template');
  plantilla.innerHTML = cadenaHtml.trim();
  return plantilla.content.firstElementChild;
}

function escapar(texto) {
  return String(texto).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

// Acepta «7,49», «7.49», «106700», «106 700» y «106.700».
function leerNumero(texto) {
  let t = String(texto).trim().replace(/\s/g, '');
  if (/^[1-9]\d{0,2}(\.\d{3})+(,\d+)?$/.test(t)) t = t.replace(/\./g, '').replace(',', '.');
  else t = t.replace(',', '.');
  const n = Number(t);
  return t === '' || Number.isNaN(n) ? null : n;
}

// Formato de los documentos del proyecto: miles con espacio y decimales con coma (12 000; 0,88).
// Se usa 'fr-FR' porque produce exactamente ese formato.
function formatearNumero(n) {
  return Number(n).toLocaleString('fr-FR', { maximumFractionDigits: 4 }).replace(/ | /g, ' ');
}

function contarPalabras(texto) {
  return (texto.trim().match(/\S+/g) || []).length;
}

// Mezcla estable: el mismo id produce siempre el mismo orden.
function mezclar(lista, semilla) {
  let h = 0;
  for (const c of semilla) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const azar = () => { h = (h * 1664525 + 1013904223) >>> 0; return h / 2 ** 32; };
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(azar() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  if (copia.length > 1 && copia.every((x, i) => x === lista[i])) copia.push(copia.shift());
  return copia;
}

/* Puzzle del canal: cada pieza conecta dos lados (N, S, E, O) según su giro. */
const LADOS = { N: [-1, 0], S: [1, 0], E: [0, 1], O: [0, -1] };
const OPUESTO = { N: 'S', S: 'N', E: 'O', O: 'E' };
function conexiones(tipo, giro) {
  if (tipo === 'I') return giro % 2 ? ['N', 'S'] : ['O', 'E'];
  if (tipo === 'L') return [['N', 'E'], ['E', 'S'], ['S', 'O'], ['O', 'N']][giro % 4];
  return [];
}
// Sigue el agua desde el manantial; devuelve las celdas mojadas y si llegó a los andenes.
function recorrerCanal(p, giros) {
  let [f, c] = p.inicio;
  let entra = p.entrada;
  const camino = [];
  while (f >= 0 && c >= 0 && f < p.piezas.length && c < p.piezas[0].length) {
    const con = conexiones(p.piezas[f][c], giros[f][c]);
    if (!con.includes(entra) || camino.some(([a, b]) => a === f && b === c)) break;
    camino.push([f, c]);
    const sale = con.find(d => d !== entra);
    if (f === p.fin[0] && c === p.fin[1]) return { camino, ok: sale === p.salida };
    f += LADOS[sale][0];
    c += LADOS[sale][1];
    entra = OPUESTO[sale];
  }
  return { camino, ok: false };
}

const idPregunta = (etapa, r, j) => `${etapa.id}-${r}-${j}`;
const etapaCompletada = etapa => estado.completadas.includes(etapa.id);
const etapaDesbloqueada = i => i === 0 || etapaCompletada(ETAPAS[i - 1]);
const decisionDesbloqueada = () => ETAPAS.every(etapaCompletada);

function retoCompleto(etapa, r) {
  const reto = etapa.retos[r];
  if (reto.audio && !estado.audioEscuchado) return false;
  return reto.preguntas.every((_, j) => estado.resueltas[idPregunta(etapa, r, j)]);
}

function primerRetoPendiente(etapa) {
  const i = etapa.retos.findIndex((_, r) => !retoCompleto(etapa, r));
  return i === -1 ? etapa.retos.length - 1 : i;
}

function cambiarPantalla(nodo) {
  if ('speechSynthesis' in window) speechSynthesis.cancel();
  guia.hidden = true;
  clearTimeout(guiaTemporizador);
  app.replaceChildren(nodo);
  window.scrollTo({ top: 0 });
  actualizarBarra();
  const titulo = nodo.querySelector('h1, h2');
  if (titulo) { titulo.tabIndex = -1; titulo.focus({ preventScroll: true }); }
}

function burbuja(linea) {
  const p = PERSONAJES[linea.quien];
  return `<div class="burbuja" data-quien="${linea.quien}">
      <img src="${p.imagen}" alt="" class="burbuja-retrato">
      <div class="burbuja-texto"><p class="burbuja-nombre">${p.nombre}</p><p>${linea.texto}</p></div>
    </div>`;
}

/* ---------- 2b. ESCENARIO VIVO Y GUÍA ---------- */
const escenario = document.getElementById('escenario');
const reducirMovimiento = matchMedia('(prefers-reduced-motion: reduce)').matches;

// La luz del paisaje avanza con la aventura: del amanecer al atardecer.
const MOMENTOS = ['manana', 'manana', 'mediodia', 'mediodia', 'tarde', 'tarde', 'atardecer'];
function ambientar(momento, conAgua = false) {
  escenario.dataset.momento = momento;
  escenario.dataset.agua = conAgua ? 'si' : 'no';
}

// Paralaje suave del paisaje al mover el mouse (solo con mouse y sin movimiento reducido).
if (!reducirMovimiento && matchMedia('(hover: hover) and (pointer: fine)').matches) {
  let pendiente = false;
  addEventListener('pointermove', e => {
    if (pendiente) return;
    pendiente = true;
    requestAnimationFrame(() => {
      escenario.style.setProperty('--px', (e.clientX / innerWidth - 0.5).toFixed(3));
      escenario.style.setProperty('--py', (e.clientY / innerHeight - 0.5).toFixed(3));
      pendiente = false;
    });
  }, { passive: true });
}

// Guía flotante: el personaje del reto explica, reacciona y da pistas.
const guia = document.getElementById('guia');
let guiaActual = 'rumi';
let guiaTemporizador = null;
function guiaDecir(quien, texto) {
  guiaActual = quien;
  const p = PERSONAJES[quien];
  guia.hidden = false;
  guia.dataset.quien = quien;
  guia.querySelector('img').src = p.imagen;
  guia.querySelector('.guia-nombre').textContent = p.nombre;
  guia.querySelector('.guia-texto').textContent = texto;
  guia.classList.add('abierta');
  guia.classList.remove('hablando');
  void guia.offsetWidth;
  guia.classList.add('hablando');
  clearTimeout(guiaTemporizador);
  guiaTemporizador = setTimeout(() => guia.classList.remove('abierta'), Math.max(6000, texto.split(' ').length * 420));
}
const azar = lista => lista[Math.floor(Math.random() * lista.length)];
function guiaReaccionar(tipo) {
  if (!guia.hidden) guiaDecir(guiaActual, azar(REACCIONES[tipo][guiaActual]));
}
guia.querySelector('.guia-retrato').addEventListener('click', () => {
  clearTimeout(guiaTemporizador);
  guia.classList.toggle('abierta');
});
guia.querySelector('.guia-cerrar').addEventListener('click', () => guia.classList.remove('abierta'));

/* Iconos de línea para cada etapa (24×24). */
const ICONOS = {
  historia: '<path d="M3 20h18M5 20v-3h4v-3h4v-3h4V8h2"/><path d="M15 4c1.5 1.2 1.5 2.8 0 4"/>',
  biologia: '<path d="M12 21V9"/><circle cx="12" cy="6" r="2.5"/><circle cx="8.5" cy="9" r="2"/><circle cx="15.5" cy="9" r="2"/><circle cx="12" cy="11.5" r="2"/><path d="M12 16c-2.5 0-4-1-5-3M12 18c2.5 0 4-1 5-3"/>',
  fisica: '<path d="M4 16h11"/><path d="m12 12 4 4-4 4"/><path d="M18 8c0 1.7-1.3 3-3 3s-3-1.3-3-3c0-2 3-5 3-5s3 3 3 5z"/>',
  matematicas: '<rect x="4" y="6" width="16" height="13" rx="2"/><path d="M4 12h16M9 6V3M15 6V3"/><path d="M8 15.5h2M14 15.5h2"/>',
  emprendimiento: '<rect x="5" y="10" width="14" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/><circle cx="12" cy="15" r="1.5"/>',
  ingles: '<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="14" width="4" height="6" rx="1.5"/><rect x="17" y="14" width="4" height="6" rx="1.5"/>',
  decision: '<path d="M12 4v16M7 20h10M5 8h14"/><path d="M5 8l-3 6a3 3 0 0 0 6 0zM19 8l-3 6a3 3 0 0 0 6 0z"/>',
};
const icono = id => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONOS[id]}</svg>`;

/* ---------- 3. BARRA SUPERIOR Y MOCHILA ---------- */
const barra = document.getElementById('barra');
const mochila = document.getElementById('mochila');

function actualizarBarra() {
  barra.hidden = !estado.inicio;
  const hechos = estado.completadas.length + (estado.decision ? 1 : 0);
  barra.querySelector('.progreso-relleno').style.transform = `scaleX(${hechos / TOTAL_PASOS})`;
  barra.querySelector('.progreso-texto').textContent = `${hechos}/${TOTAL_PASOS}`;
  barra.querySelector('.progreso').setAttribute('aria-valuenow', hechos);
  barra.querySelector('.gotas-numero').textContent = estado.gotas;
}

const ICONO_GOTA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5s7 7.7 7 12.8a7 7 0 0 1-14 0C5 10.2 12 2.5 12 2.5z"/></svg>';

barra.addEventListener('click', e => {
  const accion = e.target.closest('[data-accion]')?.dataset.accion;
  if (accion === 'mapa') mostrarMapa();
  if (accion === 'mochila') abrirMochila();
  if (accion === 'reiniciar') reiniciarPartida();
});

function abrirMochila() {
  const hechas = ETAPAS.filter(etapaCompletada);
  mochila.querySelector('.mochila-lista').innerHTML = hechas.length
    ? hechas.map(e => `<li style="--color-etapa:${e.color}">
        <p class="mochila-area">${e.area} · ${e.recompensa.tipo}</p>
        <p class="mochila-valor">${e.recompensa.valor}</p>
        <p class="mochila-evidencia"><strong>${e.evidencia.titulo}.</strong> ${e.evidencia.texto}</p>
      </li>`).join('')
    : '<li class="mochila-vacia">Aún no tienen evidencias. Completen la primera misión para empezar a llenar la mochila.</li>';
  mochila.showModal();
}
mochila.addEventListener('click', e => { if (e.target === mochila || e.target.closest('[data-cerrar]')) mochila.close(); });

/* ---------- 4. PANTALLAS ---------- */

/* 4.1 Inicio */
function mostrarInicio() {
  const hayPartida = !!estado.inicio;
  ambientar('amanecer');
  const nodo = crear(`<section class="pantalla inicio">
      <div class="inicio-velo" aria-hidden="true"></div>
      <div class="inicio-contenido">
        <p class="sobretitulo">Escape room educativo · Lloa, Pichincha</p>
        <h1>Misión Lloa <span>Yaku Kamachikkuna</span></h1>
        <p class="inicio-texto">El canal principal está bloqueado y el agua ya no llega a las parcelas altas de quinua. Superen cinco misiones, descifren un mensaje de los Andes y ayuden a la comunidad a tomar una decisión justa.</p>
        <div class="acciones">
          ${hayPartida
            ? '<button class="boton primario grande" data-continuar>Continuar misión</button><button class="boton secundario" data-nueva>Nueva partida</button>'
            : '<button class="boton primario grande" data-comenzar>COMENZAR MISIÓN</button>'}
        </div>
      </div>
    </section>`);
  nodo.querySelector('[data-comenzar]')?.addEventListener('click', () => {
    estado.inicio = Date.now();
    guardarEstado();
    mostrarDialogo(DIALOGOS.apertura, mostrarMapa, 'Ver el mapa de misiones');
  });
  nodo.querySelector('[data-continuar]')?.addEventListener('click', () => (estado.decision ? mostrarFinal() : mostrarMapa()));
  nodo.querySelector('[data-nueva]')?.addEventListener('click', reiniciarPartida);
  cambiarPantalla(nodo);
}

/* 4.2 Diálogo: Killa y Rumi en escena; quien habla pasa al frente */
function mostrarDialogo(lineas, alTerminar, textoFinal = 'Continuar') {
  let i = 0;
  const elenco = Object.keys(PERSONAJES).filter(q => lineas.some(l => l.quien === q));
  const nodo = crear(`<section class="pantalla dialogo" data-elenco="${elenco.length}">
      <div class="escena-personajes">
        ${elenco.map(q => `<figure class="personaje" data-quien="${q}">
            <img src="${PERSONAJES[q].imagen}" alt="${PERSONAJES[q].nombre}">
            <figcaption>${PERSONAJES[q].nombre}<small>${PERSONAJES[q].rol}</small></figcaption>
          </figure>`).join('')}
      </div>
      <div class="dialogo-caja">
        <h2 class="dialogo-nombre"></h2>
        <p class="dialogo-rol"></p>
        <p class="dialogo-texto" aria-live="polite"></p>
        <div class="dialogo-pie">
          <span class="dialogo-contador"></span>
          <div class="acciones">
            <button class="boton fantasma" data-saltar>Saltar</button>
            <button class="boton primario" data-siguiente></button>
          </div>
        </div>
      </div>
    </section>`);
  const texto = nodo.querySelector('.dialogo-texto');
  const siguiente = nodo.querySelector('[data-siguiente]');

  function pintar() {
    const linea = lineas[i];
    const p = PERSONAJES[linea.quien];
    nodo.dataset.quien = linea.quien;
    nodo.dataset.lado = elenco.indexOf(linea.quien) === 0 ? 'izquierda' : 'derecha';
    nodo.querySelectorAll('.personaje').forEach(f => f.classList.toggle('habla', f.dataset.quien === linea.quien));
    nodo.querySelector('.dialogo-nombre').textContent = p.nombre;
    nodo.querySelector('.dialogo-rol').textContent = p.rol;
    // Aparición gradual: cada palabra entra con un pequeño retraso.
    texto.innerHTML = linea.texto.split(' ').map((palabra, k) => `<span style="--k:${k}">${palabra}</span>`).join(' ');
    nodo.querySelector('.dialogo-contador').textContent = `${i + 1} / ${lineas.length}`;
    siguiente.textContent = i === lineas.length - 1 ? textoFinal : 'Siguiente';
    nodo.querySelector('[data-saltar]').hidden = i === lineas.length - 1;
  }
  siguiente.addEventListener('click', () => {
    if (i < lineas.length - 1) { i++; pintar(); siguiente.focus(); } else alTerminar();
  });
  nodo.querySelector('[data-saltar]').addEventListener('click', alTerminar);
  pintar();
  cambiarPantalla(nodo);
  siguiente.focus();
}

/* 4.3 Mapa de misiones */
function mostrarMapa() {
  const siguiente = ETAPAS.findIndex(e => !etapaCompletada(e));
  const paradas = ETAPAS.map((etapa, i) => {
    const hecha = etapaCompletada(etapa);
    const abierta = etapaDesbloqueada(i);
    const estadoTxt = hecha ? 'Completada' : abierta ? 'Disponible' : 'Bloqueada';
    return `<li>
        <button class="parada ${hecha ? 'hecha' : ''} ${i === siguiente ? 'siguiente' : ''}" data-etapa="${i}" ${abierta ? '' : 'disabled'} style="--color-etapa:${etapa.color}">
          <span class="parada-icono">${icono(etapa.id)}</span>
          <span class="parada-texto">
            <span class="parada-area">${etapa.numero <= 5 ? `Misión ${etapa.numero}` : 'Reto final'} · ${etapa.area}</span>
            <span class="parada-titulo">${etapa.titulo}</span>
            ${hecha ? `<span class="parada-clave">${etapa.recompensa.tipo}: <strong>${etapa.recompensa.valor}</strong></span>` : ''}
          </span>
          <span class="parada-estado">${estadoTxt}</span>
        </button>
      </li>`;
  }).join('');
  const decisionAbierta = decisionDesbloqueada();
  ambientar('manana');
  const nodo = crear(`<section class="pantalla mapa hoja">
      <header class="mapa-cabecera">
        <p class="sobretitulo">Mapa de la misión</p>
        <h2>El camino del agua</h2>
      </header>
      ${burbuja({ quien: siguiente === -1 ? 'killa' : 'rumi', texto: siguiente === -1
        ? (estado.decision ? 'La comunidad ya conoce su propuesta. Pueden revisar el final cuando quieran.' : 'Tienen todas las evidencias. La comunidad espera su decisión.')
        : siguiente === 0 ? 'Cada misión desbloquea la siguiente. Empiecen por la historia del agua.' : `Siguiente parada: ${ETAPAS[siguiente].area}. Revisen la mochila si necesitan recordar sus evidencias.` })}
      <ol class="sendero">
        ${paradas}
        <li>
          <button class="parada final ${decisionAbierta && !estado.decision ? 'siguiente' : ''} ${estado.decision ? 'hecha' : ''}" data-decision ${decisionAbierta ? '' : 'disabled'} style="--color-etapa:#c9a24a">
            <span class="parada-icono">${icono('decision')}</span>
            <span class="parada-texto">
              <span class="parada-area">Decisión final</span>
              <span class="parada-titulo">El futuro del canal</span>
            </span>
            <span class="parada-estado">${estado.decision ? 'Completada' : decisionAbierta ? 'Disponible' : 'Bloqueada'}</span>
          </button>
        </li>
      </ol>
    </section>`);
  nodo.querySelectorAll('[data-etapa]').forEach(b => b.addEventListener('click', () => abrirEtapa(ETAPAS[b.dataset.etapa])));
  nodo.querySelector('[data-decision]').addEventListener('click', () => (estado.decision ? mostrarFinal() : mostrarDecision()));
  cambiarPantalla(nodo);
}

function abrirEtapa(etapa) {
  estado.retoActual = primerRetoPendiente(etapa);
  guardarEstado();
  if (!estado.dialogosVistos.includes(etapa.id)) {
    estado.dialogosVistos.push(etapa.id);
    guardarEstado();
    mostrarDialogo(etapa.dialogoInicio, () => mostrarEtapa(etapa), 'Comenzar misión');
  } else {
    mostrarEtapa(etapa);
  }
}

/* 4.4 Misión: retos con preguntas */
function crearArchivo(datos) {
  const tabla = datos.tabla
    ? `<div class="tabla-contenedor"><table>
        <thead><tr>${datos.tabla.cabeceras.map(c => `<th scope="col">${c}</th>`).join('')}</tr></thead>
        <tbody>${datos.tabla.filas.map(f => `<tr>${f.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody>
      </table></div>`
    : '';
  return `<aside class="archivo">
      <p class="archivo-titulo">${datos.titulo}</p>
      <ul>${datos.lineas.map(l => `<li>${l}</li>`).join('')}</ul>
      ${tabla}
      ${datos.fuente ? `<p class="archivo-fuente">Fuente: ${datos.fuente}</p>` : ''}
    </aside>`;
}

function mostrarEtapa(etapa) {
  const r = estado.retoActual;
  const reto = etapa.retos[r];
  const limite = primerRetoPendiente(etapa);
  const pestañas = etapa.retos.map((rt, j) => `<button type="button" data-reto="${j}" ${j > limite ? 'disabled' : ''} ${j === r ? 'aria-current="step"' : ''} class="${retoCompleto(etapa, j) ? 'hecho' : ''}">
      <span>Reto ${j + 1}</span></button>`).join('');

  ambientar(MOMENTOS[etapa.numero]);
  const nodo = crear(`<section class="pantalla etapa hoja" style="--color-etapa:${etapa.color}">
      <header class="etapa-cabecera">
        <p class="sobretitulo">${etapa.numero <= 5 ? `Misión ${etapa.numero}` : 'Reto final'} · ${etapa.area}</p>
        <h2>${etapa.titulo}</h2>
        <p class="etapa-objetivo">${etapa.objetivo}</p>
        <nav class="retos-nav" aria-label="Retos de la misión">${pestañas}</nav>
      </header>
      <div class="reto ${reto.datos || reto.audio ? '' : 'sin-archivo'}">
        <div class="reto-lateral">
          <h3>Reto ${r + 1} · ${reto.titulo}</h3>
          ${reto.narrativa ? `<p class="narrativa">${reto.narrativa}</p>` : ''}
          ${reto.datos ? crearArchivo(reto.datos) : ''}
          <div class="audio-lugar"></div>
        </div>
        <div class="preguntas"></div>
      </div>
      <footer class="reto-pie">
        <button class="boton secundario" data-mapa>Volver al mapa</button>
        <p class="reto-estado" role="status"></p>
        <button class="boton primario" data-continuar></button>
      </footer>
    </section>`);

  const zonaPreguntas = nodo.querySelector('.preguntas');
  const botonContinuar = nodo.querySelector('[data-continuar]');
  const esUltimo = r === etapa.retos.length - 1;

  function actualizarPie() {
    const listo = retoCompleto(etapa, r);
    botonContinuar.disabled = !listo;
    botonContinuar.textContent = esUltimo ? 'Completar misión' : 'Siguiente reto';
    const resueltas = reto.preguntas.filter((_, j) => estado.resueltas[idPregunta(etapa, r, j)]).length;
    nodo.querySelector('.reto-estado').textContent = listo
      ? '¡Reto superado!'
      : `${resueltas} de ${reto.preguntas.length} resueltas`;
    nodo.querySelector('.reto-pie').classList.toggle('listo', listo);
  }

  function pintarPreguntas() {
    zonaPreguntas.replaceChildren();
    if (reto.audio && !estado.audioEscuchado) {
      zonaPreguntas.append(crear('<p class="aviso-bloqueo">Reproduzcan el mensaje para desbloquear las preguntas.</p>'));
      return;
    }
    reto.preguntas.forEach((p, j) => zonaPreguntas.append(crearPregunta(p, idPregunta(etapa, r, j), actualizarPie)));
  }

  if (reto.audio) {
    nodo.querySelector('.audio-lugar').append(crearAudio(reto.audio, () => {
      if (!estado.audioEscuchado) { estado.audioEscuchado = true; guardarEstado(); pintarPreguntas(); actualizarPie(); }
    }));
  }

  pintarPreguntas();
  actualizarPie();

  nodo.querySelectorAll('[data-reto]').forEach(b => b.addEventListener('click', () => {
    estado.retoActual = Number(b.dataset.reto);
    guardarEstado();
    mostrarEtapa(etapa);
  }));
  nodo.querySelector('[data-mapa]').addEventListener('click', mostrarMapa);
  botonContinuar.addEventListener('click', () => {
    if (!retoCompleto(etapa, r)) return;
    if (esUltimo) {
      if (!etapaCompletada(etapa)) estado.completadas.push(etapa.id);
      guardarEstado();
      mostrarRecompensa(etapa);
    } else {
      estado.retoActual = r + 1;
      guardarEstado();
      mostrarEtapa(etapa);
    }
  });
  cambiarPantalla(nodo);
  // El guía del reto se presenta y explica el juego.
  const lineaGuia = reto.guia || { quien: 'rumi', texto: reto.narrativa };
  setTimeout(() => guiaDecir(lineaGuia.quien, lineaGuia.texto), reducirMovimiento ? 0 : 450);
}

/* 4.5 Recompensa al completar una misión */
function mostrarRecompensa(etapa) {
  const i = ETAPAS.indexOf(etapa);
  const proxima = ETAPAS[i + 1];
  ambientar(MOMENTOS[etapa.numero]);
  const nodo = crear(`<section class="pantalla recompensa" style="--color-etapa:${etapa.color}">
      <div class="recompensa-tarjeta">
        <div class="sello" aria-hidden="true">
          <span class="onda"></span><span class="onda"></span>
          <svg viewBox="0 0 24 24"><path d="M12 3s6 6.6 6 11a6 6 0 0 1-12 0c0-4.4 6-11 6-11z"/><path d="m9 14 2 2 4-4"/></svg>
        </div>
        <p class="sobretitulo">${etapa.numero <= 5 ? `Misión ${etapa.numero} completada` : 'Reto final superado'}</p>
        <h2>${etapa.recompensa.tipo}</h2>
        <p class="recompensa-valor">${etapa.recompensa.valor}</p>
        <p class="recompensa-texto">${etapa.recompensa.texto}</p>
        <p class="recompensa-gotas">${ICONO_GOTA}<span>Llevan <strong>${estado.gotas}</strong> gotas de agua reunidas</span></p>
        <div class="evidencia-nueva">
          <p class="etiqueta">Nueva evidencia en la mochila</p>
          <h3>${etapa.evidencia.titulo}</h3>
          <p>${etapa.evidencia.texto}</p>
        </div>
      </div>
      <div class="burbujas">${etapa.dialogoFinal.map(burbuja).join('')}</div>
      <div class="acciones centrado">
        <button class="boton primario grande" data-seguir>${proxima ? `Continuar: ${proxima.area}` : 'Ir a la decisión final'}</button>
        <button class="boton secundario" data-mapa>Ver el mapa</button>
      </div>
    </section>`);
  nodo.querySelector('[data-seguir]').addEventListener('click', () => (proxima ? abrirEtapa(proxima) : mostrarDecision()));
  nodo.querySelector('[data-mapa]').addEventListener('click', mostrarMapa);
  cambiarPantalla(nodo);
}

/* 4.6 Decisión final: el futuro del canal */
function mostrarDecision() {
  if (!decisionDesbloqueada()) { mostrarMapa(); return; }
  const b = estado.borrador;
  const evidencias = ETAPAS.map(e => e.evidencia);
  ambientar('atardecer');
  const nodo = crear(`<section class="pantalla decision hoja">
      <header class="decision-cabecera">
        <p class="sobretitulo">Decisión final</p>
        <h2>El futuro del canal</h2>
        ${burbuja(DECISION.introduccion)}
      </header>
      <form class="decision-formulario" novalidate>
        <fieldset>
          <legend><span class="paso">1</span> Elijan una alternativa</legend>
          <div class="alternativas">
            ${DECISION.alternativas.map(a => `<label class="alternativa">
                <input type="radio" name="alternativa" value="${a.id}" ${b.alternativa === a.id ? 'checked' : ''}>
                <span class="alternativa-cabecera"><span class="alternativa-letra">${a.id}</span><span class="alternativa-nombre">${a.nombre}</span><span class="alternativa-costo">Costo ${a.costo.toLowerCase()}</span></span>
                <span class="alternativa-descripcion">${a.descripcion}</span>
                <span class="alternativa-lista pros"><span class="etiqueta">Ventajas</span>${a.ventajas.map(v => `<span>${v}</span>`).join('')}</span>
                <span class="alternativa-lista contras"><span class="etiqueta">Desventajas</span>${a.desventajas.map(v => `<span>${v}</span>`).join('')}</span>
              </label>`).join('')}
          </div>
        </fieldset>
        <fieldset>
          <legend><span class="paso">2</span> Seleccionen al menos ${DECISION.evidenciasMinimas} evidencias que respalden su decisión</legend>
          <div class="evidencias">
            ${evidencias.map(e => `<label class="evidencia-chip">
                <input type="checkbox" name="evidencia" value="${e.id}" ${b.evidencias.includes(e.id) ? 'checked' : ''}>
                <span><strong>${e.titulo}</strong><small>${e.texto}</small></span>
              </label>`).join('')}
          </div>
        </fieldset>
        <fieldset>
          <legend><span class="paso">3</span> Expliquen por qué su decisión es adecuada para la comunidad</legend>
          <label class="sr-only" for="justificacion">Justificación</label>
          <textarea id="justificacion" rows="4" placeholder="Por ejemplo: Elegimos… porque… Las evidencias muestran que…">${escapar(b.texto)}</textarea>
          <p class="contador"></p>
        </fieldset>
        <div class="decision-pie">
          <p class="decision-faltante" role="status"></p>
          <button class="boton primario grande" type="submit">Presentar propuesta</button>
        </div>
      </form>
    </section>`);
  const form = nodo.querySelector('form');
  const texto = nodo.querySelector('textarea');
  const enviar = form.querySelector('[type="submit"]');

  function revisar() {
    b.alternativa = form.querySelector('[name="alternativa"]:checked')?.value ?? null;
    b.evidencias = [...form.querySelectorAll('[name="evidencia"]:checked')].map(x => x.value);
    b.texto = texto.value;
    guardarEstado();
    const palabras = contarPalabras(b.texto);
    nodo.querySelector('.contador').textContent = `${palabras} / ${DECISION.palabrasMinimas} palabras mínimas`;
    nodo.querySelector('.contador').classList.toggle('ok', palabras >= DECISION.palabrasMinimas);
    const falta = [];
    if (!b.alternativa) falta.push('una alternativa');
    if (b.evidencias.length < DECISION.evidenciasMinimas) falta.push(`${DECISION.evidenciasMinimas - b.evidencias.length} evidencia(s) más`);
    if (palabras < DECISION.palabrasMinimas) falta.push(`${DECISION.palabrasMinimas - palabras} palabra(s) más`);
    nodo.querySelector('.decision-faltante').textContent = falta.length ? `Falta: ${falta.join(', ')}.` : 'Todo listo para presentar.';
    enviar.disabled = falta.length > 0;
  }
  form.addEventListener('input', revisar);
  form.addEventListener('change', revisar);
  form.addEventListener('submit', e => {
    e.preventDefault();
    revisar();
    if (enviar.disabled) return;
    estado.decision = { alternativa: b.alternativa, evidencias: [...b.evidencias], texto: b.texto.trim() };
    estado.fin = Date.now();
    guardarEstado();
    mostrarFinal();
  });
  revisar();
  cambiarPantalla(nodo);
}

/* 4.7 Final: resolución narrativa y resumen */
function mostrarFinal() {
  const d = estado.decision;
  const alt = DECISION.alternativas.find(a => a.id === d.alternativa);
  const usadas = ETAPAS.filter(e => d.evidencias.includes(e.evidencia.id)).map(e => e.evidencia.titulo);
  const minutos = estado.inicio && estado.fin ? Math.max(1, Math.round((estado.fin - estado.inicio) / 60000)) : null;
  // Si la comunidad rehabilita el canal (A o C), el agua vuelve a correr en el paisaje.
  ambientar('atardecer', alt.id !== 'B');
  const nodo = crear(`<section class="pantalla final">
      <div class="final-contenido hoja">
        <p class="sobretitulo">Misión cumplida</p>
        <h2>El futuro del canal</h2>
        <p class="final-resolucion">${alt.resolucion}</p>
        <div class="burbujas">${DECISION.cierre.map(burbuja).join('')}</div>
        <article class="resumen">
          <h3>Propuesta de los guardianes de la quinua</h3>
          <dl>
            <div><dt>Alternativa</dt><dd>${alt.id} · ${alt.nombre}</dd></div>
            <div><dt>Evidencias</dt><dd>${usadas.join(' · ')}</dd></div>
            <div><dt>Justificación</dt><dd class="justificacion">${escapar(d.texto)}</dd></div>
          </dl>
          <ul class="estadisticas">
            <li><strong>${estado.gotas}</strong> de ${GOTAS_MAXIMAS} gotas</li>
            <li><strong>${ETAPAS.length}</strong> misiones superadas</li>
            <li><strong>${estado.pistasUsadas}</strong> pistas usadas</li>
            <li><strong>${estado.errores}</strong> intentos fallidos</li>
            ${minutos ? `<li><strong>${minutos}</strong> min de juego</li>` : ''}
          </ul>
        </article>
        <div class="acciones centrado">
          <button class="boton primario" data-imprimir>Imprimir o guardar resumen</button>
          <button class="boton secundario" data-cambiar>Cambiar mi decisión</button>
          <button class="boton fantasma" data-reiniciar>Jugar de nuevo</button>
        </div>
      </div>
    </section>`);
  nodo.querySelector('[data-imprimir]').addEventListener('click', () => window.print());
  nodo.querySelector('[data-cambiar]').addEventListener('click', () => { estado.decision = null; guardarEstado(); mostrarDecision(); });
  nodo.querySelector('[data-reiniciar]').addEventListener('click', reiniciarPartida);
  cambiarPantalla(nodo);
}

/* ---------- 5. TIPOS DE PREGUNTA ---------- */
/* Cada tipo recibe: la pregunta (p), el contenedor (cuerpo) y un contexto (ctx)
   con ctx.resuelta, ctx.acertar(), ctx.fallar(texto), ctx.aviso(texto) y ctx.id. */
const TIPOS = {
  opcion(p, cuerpo, ctx) {
    const lista = crear('<div class="opciones"></div>');
    p.opciones.forEach((o, k) => {
      const boton = crear(`<button type="button" class="opcion"><span class="opcion-letra">${'ABCDE'[k]}</span><span>${o.texto}</span></button>`);
      if (ctx.resuelta) {
        boton.disabled = true;
        if (o.correcta) boton.classList.add('correcta');
      } else {
        boton.addEventListener('click', () => {
          if (o.correcta) return ctx.acertar();
          boton.classList.add('incorrecta');
          boton.disabled = true;
          ctx.fallar(o.porque);
        });
      }
      lista.append(boton);
    });
    cuerpo.append(lista);
  },

  numero(p, cuerpo, ctx) {
    const form = crear(`<form class="numero" novalidate>
        <input type="text" inputmode="decimal" autocomplete="off" placeholder="Respuesta" aria-label="Respuesta">
        ${p.unidad ? `<span class="unidad">${p.unidad}</span>` : ''}
        <button class="boton primario" type="submit">Comprobar</button>
      </form>`);
    const input = form.querySelector('input');
    if (ctx.resuelta) {
      input.value = formatearNumero(p.respuesta);
      input.disabled = true;
      form.querySelector('button').remove();
    }
    form.addEventListener('submit', e => {
      e.preventDefault();
      const valor = leerNumero(input.value);
      if (valor === null) return ctx.aviso('Escriban un número para comprobar.');
      if (Math.abs(valor - p.respuesta) <= (p.tolerancia ?? 0)) return ctx.acertar();
      const cerca = Math.abs(valor - p.respuesta) <= Math.abs(p.respuesta) * 0.1;
      ctx.fallar(cerca ? 'Están cerca: revisen el redondeo o las unidades.' : 'Ese valor no coincide. Revisen el procedimiento.');
      input.select();
    });
    cuerpo.append(form);
  },

  numeros(p, cuerpo, ctx) {
    const form = crear(`<form class="numeros" novalidate>
        <div class="numeros-campos">
          ${p.campos.map((c, k) => `<label class="campo">
              <span>${c.etiqueta}</span>
              <span class="campo-entrada"><input type="text" inputmode="decimal" autocomplete="off" data-k="${k}">${p.unidad ? `<small>${p.unidad}</small>` : ''}</span>
            </label>`).join('')}
        </div>
        <button class="boton primario" type="submit">Comprobar</button>
      </form>`);
    const inputs = [...form.querySelectorAll('input')];
    if (ctx.resuelta) {
      inputs.forEach((input, k) => { input.value = p.campos[k].mostrar ?? formatearNumero(p.campos[k].respuesta); input.disabled = true; });
      form.querySelector('button').remove();
    }
    form.addEventListener('submit', e => {
      e.preventDefault();
      const valores = inputs.map(i => leerNumero(i.value));
      if (valores.some(v => v === null)) return ctx.aviso('Completen todos los campos con un número.');
      const bien = valores.map((v, k) => Math.abs(v - p.campos[k].respuesta) <= p.campos[k].tolerancia);
      inputs.forEach((input, k) => input.classList.toggle('mal', !bien[k]));
      if (bien.every(Boolean)) return ctx.acertar();
      ctx.fallar(`${bien.filter(Boolean).length} de ${bien.length} valores son correctos. Revisen los campos marcados.`);
    });
    cuerpo.append(form);
  },

  orden(p, cuerpo, ctx) {
    if (ctx.resuelta) {
      cuerpo.append(crear(`<ol class="orden-final">${p.elementos.map(e => `<li>${e}</li>`).join('')}</ol>`));
      return;
    }
    const elegidos = (ui.orden[ctx.id] ||= []);
    const mezcla = mezclar(p.elementos, ctx.id);
    const caja = crear(`<div class="orden">
        <p class="orden-etiqueta">Toquen los elementos en el orden correcto:</p>
        <div class="orden-disponibles"></div>
        <p class="orden-etiqueta">Su secuencia (toquen un elemento para quitarlo):</p>
        <ol class="orden-secuencia"></ol>
        <button class="boton primario" type="button" data-comprobar>Comprobar orden</button>
      </div>`);
    const disponibles = caja.querySelector('.orden-disponibles');
    const secuencia = caja.querySelector('.orden-secuencia');
    const comprobar = caja.querySelector('[data-comprobar]');

    function pintar() {
      disponibles.replaceChildren(...mezcla.filter(e => !elegidos.includes(e)).map(e => {
        const chip = crear(`<button type="button" class="chip">${e}</button>`);
        chip.addEventListener('click', () => { elegidos.push(e); pintar(); });
        return chip;
      }));
      secuencia.replaceChildren(...p.elementos.map((_, k) => {
        const e = elegidos[k];
        if (!e) return crear('<li class="hueco"><span>—</span></li>');
        const li = crear(`<li><button type="button" class="chip colocado" aria-label="Quitar ${e}">${e}</button></li>`);
        li.querySelector('button').addEventListener('click', () => { elegidos.splice(k, 1); pintar(); });
        return li;
      }));
      comprobar.disabled = elegidos.length !== p.elementos.length;
    }
    comprobar.addEventListener('click', () => {
      const aciertos = elegidos.filter((e, k) => e === p.elementos[k]).length;
      if (aciertos === p.elementos.length) { delete ui.orden[ctx.id]; return ctx.acertar(); }
      ctx.fallar(`${aciertos} de ${p.elementos.length} elementos están en su posición correcta.`);
    });
    pintar();
    cuerpo.append(caja);
  },

  relacion(p, cuerpo, ctx) {
    if (ctx.resuelta) {
      cuerpo.append(crear(`<dl class="relacion-final">${p.pares.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>`));
      return;
    }
    const derechas = mezclar(p.pares.map(x => x[1]), ctx.id);
    const form = crear(`<form class="relacion" novalidate>
        ${p.pares.map(([a], k) => `<label class="relacion-fila">
            <span class="relacion-termino">${a}</span>
            <select data-k="${k}"><option value="">Elegir…</option>${derechas.map(d => `<option>${d}</option>`).join('')}</select>
          </label>`).join('')}
        <button class="boton primario" type="submit">Comprobar</button>
      </form>`);
    const selects = [...form.querySelectorAll('select')];
    form.addEventListener('submit', e => {
      e.preventDefault();
      if (selects.some(s => !s.value)) return ctx.aviso('Elijan una opción para cada término.');
      const bien = selects.map((s, k) => s.value === p.pares[k][1]);
      selects.forEach((s, k) => s.classList.toggle('mal', !bien[k]));
      if (bien.every(Boolean)) return ctx.acertar();
      ctx.fallar(`${bien.filter(Boolean).length} de ${bien.length} relaciones son correctas. Revisen las marcadas.`);
    });
    cuerpo.append(form);
  },

  clasificar(p, cuerpo, ctx) {
    const respuestas = p.elementos.map(() => null);
    const caja = crear(`<div class="clasificar">
        ${p.elementos.map(([texto, cat], k) => `<div class="clasificar-fila" data-k="${k}">
            <span class="clasificar-texto">${texto}</span>
            <span class="segmentado" role="group" aria-label="Categoría">
              ${p.categorias.map((c, ci) => `<button type="button" data-cat="${ci}" aria-pressed="${ctx.resuelta && ci === cat}" ${ctx.resuelta ? 'disabled' : ''}>${c}</button>`).join('')}
            </span>
          </div>`).join('')}
        ${ctx.resuelta ? '' : '<button class="boton primario" type="button" data-comprobar>Comprobar</button>'}
      </div>`);
    if (!ctx.resuelta) {
      caja.querySelectorAll('.clasificar-fila').forEach(fila => {
        const k = Number(fila.dataset.k);
        fila.querySelectorAll('[data-cat]').forEach(b => b.addEventListener('click', () => {
          respuestas[k] = Number(b.dataset.cat);
          fila.classList.remove('mal');
          fila.querySelectorAll('[data-cat]').forEach(x => x.setAttribute('aria-pressed', x === b));
        }));
      });
      caja.querySelector('[data-comprobar]').addEventListener('click', () => {
        if (respuestas.includes(null)) return ctx.aviso('Clasifiquen todos los elementos antes de comprobar.');
        const bien = respuestas.map((r, k) => r === p.elementos[k][1]);
        caja.querySelectorAll('.clasificar-fila').forEach((f, k) => f.classList.toggle('mal', !bien[k]));
        if (bien.every(Boolean)) return ctx.acertar();
        ctx.fallar(`${bien.filter(Boolean).length} de ${bien.length} elementos están bien clasificados. Revisen los marcados.`);
      });
    }
    cuerpo.append(caja);
  },

  /* ---------- Minijuegos interactivos ---------- */

  // Minka: tocar cada obstáculo para retirarlo; el agua avanza hasta el siguiente.
  limpiar(p, cuerpo, ctx) {
    const total = p.obstaculos.length;
    const posicion = k => 20 + k * (60 / Math.max(total - 1, 1));
    const quitados = ctx.resuelta ? p.obstaculos.map((_, k) => k) : (ui.limpiar[ctx.id] ||= []);
    const juego = crear(`<div class="limpiar">
        <div class="canal-escena">
          <span class="canal-etiqueta">Manantial</span>
          <div class="canal-lecho"><span class="canal-agua"></span></div>
          ${p.obstaculos.map((o, k) => `<button type="button" class="obstaculo ${o.forma}" data-k="${k}" style="--x:${posicion(k)}%" aria-label="Retirar obstáculo ${k + 1} de ${total}" ${quitados.includes(k) ? 'hidden' : ''}></button>`).join('')}
        </div>
        <p class="limpiar-contador" aria-live="polite"></p>
        <ul class="saberes">${quitados.map(k => `<li><strong>${p.obstaculos[k].titulo}:</strong> ${p.obstaculos[k].texto}</li>`).join('')}</ul>
      </div>`);
    const agua = juego.querySelector('.canal-agua');
    const contador = juego.querySelector('.limpiar-contador');
    const saberes = juego.querySelector('.saberes');

    function pintar() {
      const restantes = p.obstaculos.map((_, k) => k).filter(k => !quitados.includes(k));
      agua.style.transform = `scaleX(${restantes.length ? posicion(Math.min(...restantes)) / 100 - 0.04 : 1})`;
      contador.textContent = restantes.length ? `Obstáculos retirados: ${quitados.length} de ${total}` : 'Canal despejado: el agua vuelve a correr.';
    }
    juego.querySelectorAll('.obstaculo').forEach(b => b.addEventListener('click', () => {
      const k = Number(b.dataset.k);
      b.disabled = true;
      b.classList.add('saliendo');
      setTimeout(() => {
        b.hidden = true;
        quitados.push(k);
        saberes.append(crear(`<li><strong>${p.obstaculos[k].titulo}:</strong> ${p.obstaculos[k].texto}</li>`));
        pintar();
        if (quitados.length === total) { delete ui.limpiar[ctx.id]; setTimeout(ctx.acertar, 900); }
      }, 280);
    }));
    pintar();
    cuerpo.append(juego);
  },

  // Simulador: la pendiente cambia la velocidad del agua en el canal.
  pendiente(p, cuerpo, ctx) {
    const [minimo, maximo] = p.rango;
    const sim = crear(`<div class="sim-pendiente">
        <div class="sim-escena">
          <span class="sim-etiqueta">Manantial</span>
          <div class="sim-canal"><span class="sim-agua"></span><span class="sim-destino">16 fuentes</span></div>
          <span class="sim-charco"></span>
        </div>
        <div class="sim-controles">
          <label class="deslizador"><span>Pendiente del canal: <output></output></span>
            <input type="range" min="${p.min}" max="${p.max}" step="${p.paso}"></label>
          ${ctx.resuelta ? '' : '<div class="acciones"><button type="button" class="boton primario" data-abrir>Abrir el canal</button></div>'}
        </div>
      </div>`);
    const escena = sim.querySelector('.sim-escena');
    const input = sim.querySelector('input');
    const salida = sim.querySelector('output');
    input.value = ctx.resuelta ? (minimo + maximo) / 2 : p.inicial;
    input.disabled = ctx.resuelta;
    function pintar() {
      const v = Number(input.value);
      salida.textContent = `${v.toLocaleString('es-EC', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} %`;
      escena.style.setProperty('--inclinacion', `${v * 1.6}deg`);
      escena.style.setProperty('--velocidad', `${Math.min(14, 3 / Math.max(v, 0.2))}s`);
      escena.classList.toggle('estancada', v < minimo);
      escena.classList.toggle('erosion', v > maximo);
    }
    input.addEventListener('input', pintar);
    sim.querySelector('[data-abrir]')?.addEventListener('click', () => {
      const v = Number(input.value);
      if (v >= minimo && v <= maximo) return ctx.acertar();
      ctx.fallar(v < minimo ? p.mensajes.bajo : p.mensajes.alto);
    });
    pintar();
    cuerpo.append(sim);
  },

  // Sembrar la quinua a la altitud correcta.
  altitud(p, cuerpo, ctx) {
    const [minimo, maximo] = p.rango;
    const marcas = [5000, 4000, 3000, 2000, 1000, 0].filter(m => m <= p.max);
    const sim = crear(`<div class="sim-altitud ${ctx.resuelta ? 'sembrada' : ''}">
        <div class="montana">
          <ol class="escala" aria-hidden="true">${marcas.map(m => `<li>${formatearNumero(m)} m</li>`).join('')}</ol>
          <div class="montana-area">
            <span class="montana-forma"></span>
            <span class="planta-marcador" aria-hidden="true">
              <svg viewBox="0 0 40 60"><path d="M20 60V22" stroke="#5c5226" stroke-width="2.6" fill="none"/><path d="M20 46c-8-4-11-10-12-16 7 2 11 8 12 16zM20 38c8-4 11-10 12-16-7 2-11 8-12 16z" fill="#6f7d3c"/><g fill="#c9a24a"><circle cx="20" cy="20" r="6"/><circle cx="14.5" cy="13" r="5"/><circle cx="25.5" cy="13" r="5"/><circle cx="20" cy="7" r="5"/><circle cx="20" cy="2.5" r="2.5"/></g></svg>
            </span>
          </div>
        </div>
        <div class="sim-controles">
          <label class="deslizador"><span>Altitud: <output></output> msnm</span>
            <input type="range" min="${p.min}" max="${p.max}" step="${p.paso}"></label>
          ${ctx.resuelta ? '' : '<div class="acciones"><button type="button" class="boton primario" data-sembrar>Sembrar aquí</button></div>'}
        </div>
      </div>`);
    const input = sim.querySelector('input');
    input.value = ctx.resuelta ? (minimo + maximo) / 2 : p.inicial;
    input.disabled = ctx.resuelta;
    function pintar() {
      const v = Number(input.value);
      sim.querySelector('output').textContent = formatearNumero(v);
      sim.style.setProperty('--f', v / p.max);
      sim.classList.remove('marchita');
    }
    input.addEventListener('input', pintar);
    sim.querySelector('[data-sembrar]')?.addEventListener('click', () => {
      const v = Number(input.value);
      if (v >= minimo && v <= maximo) return ctx.acertar();
      sim.classList.add('marchita');
      ctx.fallar(`A ${formatearNumero(v)} msnm la quinua queda fuera de la franja donde se cultiva tradicionalmente en Ecuador. Prueben más ${v < minimo ? 'arriba' : 'abajo'}.`);
    });
    pintar();
    cuerpo.append(sim);
  },

  // Laboratorio virtual: jalar la patineta con 1 a 4 galones y anotar la fuerza.
  laboratorio(p, cuerpo, ctx) {
    const hechos = ctx.resuelta ? p.ensayos.map((_, k) => k) : (ui.lab[ctx.id] ||= []);
    const siguiente = () => Math.max(0, p.ensayos.findIndex((_, k) => !hechos.includes(k)));
    let elegido = siguiente();
    const lab = crear(`<div class="laboratorio">
        <div class="lab-escena">
          <div class="lab-movil">
            <div class="lab-patineta"><div class="lab-carga"></div><span class="lab-tabla"></span><span class="lab-rueda"></span><span class="lab-rueda"></span></div>
            <span class="lab-cuerda"></span>
            <div class="lab-dinamometro"><small>Dinamómetro</small><span class="lab-lectura">0,0 N</span></div>
          </div>
          <span class="lab-piso"></span>
        </div>
        ${ctx.resuelta ? '' : `<div class="lab-controles">
          <span class="segmentado" role="group" aria-label="Carga de la patineta">${p.ensayos.map((e, k) => `<button type="button" data-k="${k}">${e.galones} ${e.galones === 1 ? 'galón' : 'galones'}</button>`).join('')}</span>
          <button type="button" class="boton primario" data-jalar>Jalar la patineta</button>
        </div>`}
        <div class="tabla-contenedor"><table class="bitacora">
          <caption>Bitácora del laboratorio</caption>
          <thead><tr><th scope="col">Ensayo</th><th scope="col">Carga</th><th scope="col">Masa</th><th scope="col">Fuerza</th></tr></thead>
          <tbody></tbody>
        </table></div>
      </div>`);
    const escena = lab.querySelector('.lab-escena');
    const movil = lab.querySelector('.lab-movil');
    const lectura = lab.querySelector('.lab-lectura');
    const jalar = lab.querySelector('[data-jalar]');

    function pintar() {
      const e = p.ensayos[elegido];
      lab.querySelector('.lab-carga').innerHTML = '<span class="galon"></span>'.repeat(e.galones);
      lab.querySelectorAll('[data-k]').forEach(b => b.setAttribute('aria-pressed', Number(b.dataset.k) === elegido));
      lab.querySelector('tbody').innerHTML = [...hechos].sort((a, b) => a - b).map(k => {
        const x = p.ensayos[k];
        return `<tr><td>${k + 1}</td><td>${x.galones} ${x.galones === 1 ? 'galón' : 'galones'}</td><td>${x.galones * p.masaGalon} kg</td><td>${formatearNumero(x.fuerza)} N</td></tr>`;
      }).join('') || '<tr><td colspan="4" class="vacio">Aún no hay ensayos registrados.</td></tr>';
    }
    lab.querySelectorAll('[data-k]').forEach(b => b.addEventListener('click', () => {
      elegido = Number(b.dataset.k);
      lectura.textContent = '0,0 N';
      pintar();
    }));
    jalar?.addEventListener('click', async () => {
      const e = p.ensayos[elegido];
      const aceleracion = e.fuerza / (e.galones * p.masaGalon);
      jalar.disabled = true;
      lectura.textContent = `${formatearNumero(e.fuerza)} N`;
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
        const distancia = Math.max(40, escena.clientWidth - movil.offsetWidth - escena.clientWidth * 0.06);
        // Movimiento desde el reposo con aceleración constante: posición ∝ t² (curva cuadrática).
        await movil.animate([{ transform: 'translateX(0)' }, { transform: `translateX(${distancia}px)` }],
          { duration: 1100 * Math.sqrt(0.88 / aceleracion), easing: 'cubic-bezier(0.333, 0, 0.667, 0.333)', fill: 'forwards' }).finished;
        await new Promise(r => setTimeout(r, 450));
        await movil.animate([{ transform: `translateX(${distancia}px)` }, { transform: 'translateX(0)' }],
          { duration: 320, easing: 'cubic-bezier(0.23, 1, 0.32, 1)', fill: 'forwards' }).finished;
      }
      if (!hechos.includes(elegido)) hechos.push(elegido);
      jalar.disabled = false;
      if (hechos.length === p.ensayos.length) {
        pintar();
        delete ui.lab[ctx.id];
        setTimeout(ctx.acertar, 500);
        return;
      }
      elegido = siguiente();
      pintar();
    });
    pintar();
    cuerpo.append(lab);
  },

  // Tanque: llenar o vaciar hasta el volumen correcto.
  tanque(p, cuerpo, ctx) {
    const sim = crear(`<div class="sim-tanque">
        <div class="tanque" aria-hidden="true">
          <span class="tanque-agua"></span>
          <span class="tanque-tope">${formatearNumero(p.capacidad)} L</span>
          <span class="tanque-base">0 L</span>
        </div>
        <div class="sim-controles">
          <label class="deslizador"><span>Agua en el tanque: <output></output> L</span>
            <input type="range" min="0" max="${p.capacidad}" step="${p.paso}"></label>
          ${ctx.resuelta ? '' : `<div class="acciones">
            <button type="button" class="boton secundario pequeno" data-paso="-1">Abrir la llave (−${formatearNumero(p.paso)} L)</button>
            <button type="button" class="boton secundario pequeno" data-paso="1">Llenar (+${formatearNumero(p.paso)} L)</button>
            <button type="button" class="boton primario" data-comprobar>Comprobar nivel</button>
          </div>`}
        </div>
      </div>`);
    const input = sim.querySelector('input');
    input.value = ctx.resuelta ? p.respuesta : p.inicial;
    input.disabled = ctx.resuelta;
    function pintar() {
      const v = Number(input.value);
      sim.querySelector('output').textContent = formatearNumero(v);
      sim.querySelector('.tanque-agua').style.transform = `scaleY(${v / p.capacidad})`;
    }
    input.addEventListener('input', pintar);
    sim.querySelectorAll('[data-paso]').forEach(b => b.addEventListener('click', () => {
      input.value = Math.min(p.capacidad, Math.max(0, Number(input.value) + Number(b.dataset.paso) * p.paso));
      pintar();
    }));
    sim.querySelector('[data-comprobar]')?.addEventListener('click', () => {
      const v = Number(input.value);
      if (v === p.respuesta) return ctx.acertar();
      ctx.fallar(v > p.respuesta ? 'Hay más agua de la que corresponde. Revisen el cálculo.' : 'Falta agua en el tanque. Revisen el cálculo.');
    });
    pintar();
    cuerpo.append(sim);
  },

  // Dividir el terreno moviendo las cercas.
  dividir(p, cuerpo, ctx) {
    const partes = p.inicial.length + 1;
    const ideal = p.largo / partes;
    const cortes = ctx.resuelta ? p.inicial.map((_, k) => ideal * (k + 1)) : (ui.cortes[ctx.id] ||= [...p.inicial]);
    const sim = crear(`<div class="sim-dividir">
        <div class="terreno-marco">
          <span class="terreno-medida ancho">${p.ancho} m</span>
          <div class="terreno"></div>
          <span class="terreno-medida largo">${p.largo} m</span>
        </div>
        <div class="sim-controles">
          ${cortes.map((_, k) => `<label class="deslizador"><span>Cerca ${k + 1}: a <output></output> m del borde</span>
            <input type="range" min="1" max="${p.largo - 1}" step="1" ${ctx.resuelta ? 'disabled' : ''}></label>`).join('')}
          ${ctx.resuelta ? '' : '<div class="acciones"><button type="button" class="boton primario" data-comprobar>Colocar las cercas</button></div>'}
        </div>
      </div>`);
    const inputs = [...sim.querySelectorAll('input')];
    const largos = () => [0, ...cortes, p.largo].slice(1).map((b, k, arr) => b - (k ? arr[k - 1] : 0));
    function pintar() {
      sim.querySelector('.terreno').innerHTML = largos().map(l => `<span class="parcela" style="flex-grow:${l}"><span>${formatearNumero(l)} m</span></span>`).join('');
      inputs.forEach((input, k) => { input.value = cortes[k]; input.parentElement.querySelector('output').textContent = cortes[k]; });
    }
    inputs.forEach((input, k) => input.addEventListener('input', () => {
      const minimo = (cortes[k - 1] ?? 0) + 1;
      const maximo = (cortes[k + 1] ?? p.largo) - 1;
      cortes[k] = Math.min(maximo, Math.max(minimo, Number(input.value)));
      pintar();
    }));
    sim.querySelector('[data-comprobar]')?.addEventListener('click', () => {
      if (largos().every(l => l === ideal)) { delete ui.cortes[ctx.id]; return ctx.acertar(); }
      ctx.fallar('Las parcelas no tienen la misma área. Comparen sus largos: el ancho es igual para todas.');
    });
    pintar();
    cuerpo.append(sim);
  },

  /* ---------- Juegos de la edición «Juegos» ---------- */

  // Puzzle del canal: girar piezas hasta que el agua llegue del manantial a los andenes.
  canal(p, cuerpo, ctx) {
    const filas = p.piezas.length;
    const cols = p.piezas[0].length;
    const giros = ctx.resuelta ? (estado.extra[ctx.id] || p.giros).map(f => [...f]) : (ui.canal[ctx.id] ||= p.giros.map(f => [...f]));
    const celdas = [];
    for (let f = 0; f < filas; f++) for (let c = 0; c < cols; c++) celdas.push([f, c]);
    const juego = crear(`<div class="canal-juego">
        <div class="canal-tablero" style="--cols:${cols}">
          ${Array.from({ length: filas }, (_, f) => `<span class="canal-borde">${f === p.inicio[0] ? '<span class="canal-manantial">Manantial</span>' : ''}</span>`
            + Array.from({ length: cols }, (_, c) => p.piezas[f][c] === '.'
              ? '<span class="pieza roca" aria-hidden="true"></span>'
              : `<button type="button" class="pieza" data-f="${f}" data-c="${c}" aria-label="Pieza fila ${f + 1}, columna ${c + 1}: girar" ${ctx.resuelta ? 'disabled' : ''}>
                  <svg viewBox="0 0 100 100" aria-hidden="true">${p.piezas[f][c] === 'I' ? '<path class="t-piedra" d="M0 50H100"/><path class="t-lecho" d="M0 50H100"/><path class="t-agua" d="M0 50H100"/>' : '<path class="t-piedra" d="M50 0V50H100"/><path class="t-lecho" d="M50 0V50H100"/><path class="t-agua" d="M50 0V50H100"/>'}</svg>
                </button>`).join('')).join('')}
          <span class="canal-borde"></span>${Array.from({ length: cols }, (_, c) => `<span class="canal-pie">${c === p.fin[1] ? '<span class="canal-andenes">Andenes</span>' : ''}</span>`).join('')}
        </div>
      </div>`);

    function pintar() {
      const { camino, ok } = recorrerCanal(p, giros);
      juego.querySelectorAll('.pieza[data-f]').forEach(b => {
        const f = Number(b.dataset.f), c = Number(b.dataset.c);
        b.dataset.giro = giros[f][c] % 4;
        b.querySelector('svg').style.transform = `rotate(${giros[f][c] * 90}deg)`;
        const k = camino.findIndex(([a, d]) => a === f && d === c);
        b.classList.toggle('mojada', k !== -1);
        b.style.transitionDelay = k === -1 ? '0ms' : `${k * 70}ms`;
      });
      juego.classList.toggle('completo', ok);
      return ok;
    }
    juego.querySelectorAll('.pieza[data-f]').forEach(b => b.addEventListener('click', () => {
      giros[Number(b.dataset.f)][Number(b.dataset.c)]++;
      if (pintar()) {
        estado.extra[ctx.id] = giros.map(f => f.map(g => g % 4));
        delete ui.canal[ctx.id];
        juego.querySelectorAll('.pieza').forEach(x => { x.disabled = true; });
        setTimeout(ctx.acertar, 1100);
      }
    }));
    pintar();
    cuerpo.append(juego);
  },

  // Memorama: voltear dos cartas y encontrar las parejas.
  memorama(p, cuerpo, ctx) {
    const cartas = mezclar(p.pares.flatMap(([a, b], k) => [{ k, texto: a, lado: 0 }, { k, texto: b, lado: 1 }]), ctx.id);
    const halladas = ctx.resuelta ? p.pares.map((_, k) => k) : (ui.memo[ctx.id] ||= []);
    let abiertas = [];
    let intentos = 0;
    const juego = crear(`<div class="memorama">
        <div class="memorama-tablero">
          ${cartas.map((carta, i) => `<button type="button" class="carta" data-i="${i}" data-k="${carta.k}" aria-label="Carta ${i + 1}">
              <span class="carta-cara carta-dorso" aria-hidden="true"></span>
              <span class="carta-cara carta-frente" data-lado="${carta.lado}"><small>${p.etiquetas?.[carta.lado] ?? ''}</small>${carta.texto}</span>
            </button>`).join('')}
        </div>
        <p class="memorama-estado" aria-live="polite"></p>
      </div>`);
    const botones = [...juego.querySelectorAll('.carta')];
    function pintar() {
      botones.forEach(b => {
        const i = Number(b.dataset.i);
        const hallada = halladas.includes(cartas[i].k);
        b.classList.toggle('volteada', hallada || abiertas.includes(i));
        b.classList.toggle('hallada', hallada);
        b.disabled = ctx.resuelta || hallada;
        b.setAttribute('aria-label', hallada || abiertas.includes(i) ? cartas[i].texto : `Carta ${i + 1}, boca abajo`);
      });
      juego.querySelector('.memorama-estado').textContent = `Parejas: ${halladas.length} de ${p.pares.length}${intentos ? ` · Intentos: ${intentos}` : ''}`;
    }
    botones.forEach(b => b.addEventListener('click', () => {
      const i = Number(b.dataset.i);
      if (abiertas.length === 2 || abiertas.includes(i)) return;
      abiertas.push(i);
      pintar();
      if (abiertas.length < 2) return;
      intentos++;
      const [x, y] = abiertas;
      if (cartas[x].k === cartas[y].k) {
        halladas.push(cartas[x].k);
        abiertas = [];
        pintar();
        if (halladas.length === p.pares.length) { delete ui.memo[ctx.id]; setTimeout(ctx.acertar, 700); }
      } else {
        setTimeout(() => { abiertas = []; pintar(); }, 1100);
      }
    }));
    pintar();
    cuerpo.append(juego);
  },

  // Clasificación rápida: una carta a la vez, a la cesta correcta.
  rapido(p, cuerpo, ctx) {
    const cola = ctx.resuelta ? [] : (ui.rapido[ctx.id] ||= mezclar(p.elementos.map((_, k) => k), ctx.id));
    const juego = crear(`<div class="rapido">
        <div class="rapido-mesa">
          ${p.categorias.map((cat, ci) => `<div class="rapido-cesta" data-cat="${ci}"><p class="rapido-cesta-titulo">${cat}</p><ul></ul></div>`).join('')}
          <div class="rapido-centro"><div class="rapido-carta" aria-live="polite"></div></div>
        </div>
        ${ctx.resuelta ? '' : `<div class="rapido-botones">
          <button type="button" class="boton secundario" data-elegir="0">← ${p.categorias[0]}</button>
          <button type="button" class="boton secundario" data-elegir="1">${p.categorias[1]} →</button>
        </div>`}
      </div>`);
    const carta = juego.querySelector('.rapido-carta');
    const ordenadas = () => p.elementos.map((_, k) => k).filter(k => !cola.includes(k));
    function pintar() {
      juego.querySelectorAll('.rapido-cesta').forEach(cesta => {
        const ci = Number(cesta.dataset.cat);
        cesta.querySelector('ul').innerHTML = ordenadas().filter(k => p.elementos[k][1] === ci).map(k => `<li>${p.elementos[k][0]}</li>`).join('');
      });
      carta.hidden = !cola.length;
      if (cola.length) {
        carta.textContent = p.elementos[cola[0]][0];
        carta.classList.remove('entra');
        void carta.offsetWidth;
        carta.classList.add('entra');
      }
    }
    let ocupado = false;
    juego.querySelectorAll('[data-elegir]').forEach(b => b.addEventListener('click', async () => {
      if (ocupado || !cola.length) return;
      const ci = Number(b.dataset.elegir);
      if (p.elementos[cola[0]][1] !== ci) {
        carta.classList.remove('sacudir');
        void carta.offsetWidth;
        carta.classList.add('sacudir');
        return ctx.fallar('Esa carta no va en esa cesta. Piénsenlo otra vez.');
      }
      ocupado = true;
      cola.shift();
      if (!reducirMovimiento) {
        carta.classList.remove('entra');
        carta.animate([{ transform: 'none', opacity: 1 }, { transform: `translateX(${ci ? 140 : -140}%) rotate(${ci ? 14 : -14}deg)`, opacity: 0 }],
          { duration: 260, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' });
      }
      setTimeout(() => {
        ocupado = false;
        pintar();
        if (!cola.length) { delete ui.rapido[ctx.id]; setTimeout(ctx.acertar, 300); }
      }, reducirMovimiento ? 0 : 270);
    }));
    pintar();
    cuerpo.append(juego);
  },

  // Reservorio: programar la calculadora (fórmula y conversión) y elegir medidas.
  reservorio(p, cuerpo, ctx) {
    const s = ctx.resuelta
      ? { formula: true, factor: true, largo: 4, ancho: 3, alto: 1 }
      : (ui.res[ctx.id] ||= { formula: false, factor: false, largo: p.medidas.largo[3], ancho: p.medidas.ancho[3], alto: p.medidas.alto[3] });
    const factor = p.factores.find(f => f.correcta).valor;
    const juego = crear(`<div class="reservorio">
        <div class="res-paso" data-paso="formula">
          <p class="res-titulo"><span class="paso">1</span> ¿Qué fórmula calcula el volumen del reservorio?</p>
          <div class="res-chips">${p.formulas.map((o, k) => `<button type="button" class="chip-opcion" data-k="${k}">${o.texto}</button>`).join('')}</div>
        </div>
        <div class="res-paso" data-paso="factor">
          <p class="res-titulo"><span class="paso">2</span> ¿Cuántos litros caben en 1 m³?</p>
          <div class="res-chips">${p.factores.map((o, k) => `<button type="button" class="chip-opcion" data-k="${k}">${o.texto}</button>`).join('')}</div>
        </div>
        <div class="res-paso" data-paso="medidas">
          <p class="res-titulo"><span class="paso">3</span> Elijan las medidas. Meta: ${formatearNumero(p.objetivo)} L</p>
          <div class="res-obra">
            <div class="res-caja" aria-hidden="true"><span class="res-tapa"></span><span class="res-frente"><span class="res-agua"></span></span></div>
            <div class="res-lecturas">
              <p>Volumen: <strong class="res-volumen">—</strong></p>
              <p>Capacidad: <strong class="res-litros">—</strong></p>
            </div>
          </div>
          ${['largo', 'ancho', 'alto'].map(m => `<label class="deslizador"><span>${m[0].toUpperCase() + m.slice(1)}: <output></output> m</span>
            <input type="range" data-m="${m}" min="${p.medidas[m][0]}" max="${p.medidas[m][1]}" step="${p.medidas[m][2]}"></label>`).join('')}
          ${ctx.resuelta ? '' : '<div class="acciones"><button type="button" class="boton primario" data-construir>Construir el reservorio</button></div>'}
        </div>
      </div>`);
    const volumen = () => s.largo * s.ancho * s.alto;
    function pintar() {
      const pasoFormula = juego.querySelector('[data-paso="formula"]');
      const pasoFactor = juego.querySelector('[data-paso="factor"]');
      const pasoMedidas = juego.querySelector('[data-paso="medidas"]');
      pasoFormula.classList.toggle('hecho', s.formula);
      pasoFactor.classList.toggle('bloqueado', !s.formula);
      pasoFactor.classList.toggle('hecho', s.factor);
      pasoMedidas.classList.toggle('bloqueado', !s.factor);
      pasoFormula.querySelectorAll('.chip-opcion').forEach(b => { const o = p.formulas[b.dataset.k]; b.classList.toggle('correcta', s.formula && !!o.correcta); b.disabled = s.formula || ctx.resuelta; });
      pasoFactor.querySelectorAll('.chip-opcion').forEach(b => { const o = p.factores[b.dataset.k]; b.classList.toggle('correcta', s.factor && !!o.correcta); b.disabled = !s.formula || s.factor || ctx.resuelta; });
      juego.querySelectorAll('input[data-m]').forEach(input => {
        input.value = s[input.dataset.m];
        input.disabled = !s.factor || ctx.resuelta;
        input.parentElement.querySelector('output').textContent = formatearNumero(s[input.dataset.m]);
      });
      const v = volumen();
      juego.querySelector('.res-volumen').textContent = s.formula ? `${formatearNumero(v)} m³` : '—';
      juego.querySelector('.res-litros').textContent = s.factor ? `${formatearNumero(v * factor)} L` : '—';
      const caja = juego.querySelector('.res-caja');
      caja.style.setProperty('--l', s.largo / p.medidas.largo[1]);
      caja.style.setProperty('--a', s.ancho / p.medidas.ancho[1]);
      caja.style.setProperty('--h', s.alto / p.medidas.alto[1]);
      caja.style.setProperty('--lleno', Math.min(1, (v * factor) / p.objetivo));
    }
    function elegir(lista, clave, boton) {
      const o = lista[boton.dataset.k];
      if (!o.correcta) { boton.classList.add('incorrecta'); return ctx.fallar(o.porque); }
      s[clave] = true;
      pintar();
    }
    juego.querySelectorAll('[data-paso="formula"] .chip-opcion').forEach(b => b.addEventListener('click', () => elegir(p.formulas, 'formula', b)));
    juego.querySelectorAll('[data-paso="factor"] .chip-opcion').forEach(b => b.addEventListener('click', () => elegir(p.factores, 'factor', b)));
    juego.querySelectorAll('input[data-m]').forEach(input => input.addEventListener('input', () => { s[input.dataset.m] = Number(input.value); pintar(); }));
    juego.querySelector('[data-construir]')?.addEventListener('click', () => {
      const litros = volumen() * factor;
      if (Math.abs(litros - p.objetivo) < 1e-6) { delete ui.res[ctx.id]; return ctx.acertar(); }
      ctx.fallar(litros > p.objetivo ? `Su reservorio guarda ${formatearNumero(litros)} L: es demasiado grande.` : `Su reservorio guarda ${formatearNumero(litros)} L: es demasiado pequeño.`);
    });
    pintar();
    cuerpo.append(juego);
  },

  // Preguntas relámpago: contra reloj; un error o el tiempo agotado devuelven la pregunta al final.
  relampago(p, cuerpo, ctx) {
    const letraDe = q => 'ABCDE'[q.opciones.findIndex(o => o.correcta)];
    const letras = n => p.preguntas.slice(0, n).map((q, k) => (ctx.resuelta || s.hechas.includes(k) ? letraDe(q) : '_')).join(' · ');
    const s = ctx.resuelta ? { cola: [], hechas: p.preguntas.map((_, k) => k), activa: false } : (ui.rel[ctx.id] ||= { cola: p.preguntas.map((_, k) => k), hechas: [], activa: false });
    if (ctx.resuelta) {
      cuerpo.append(crear(`<ol class="relampago-final">${p.preguntas.map(q => `<li>${q.enunciado.replace(/^\d+\.\s*/, '')} <strong>${letraDe(q)}) ${q.opciones.find(o => o.correcta).texto}</strong></li>`).join('')}</ol>`));
      return;
    }
    const juego = crear(`<div class="relampago">
        <div class="relampago-cabecera">
          <span class="relampago-num"></span>
          <span class="relampago-tiempo" aria-hidden="true"><span></span></span>
        </div>
        <p class="relampago-enunciado"></p>
        <div class="opciones"></div>
        ${p.letras ? '<p class="relampago-letras"></p>' : ''}
        <div class="acciones"><button type="button" class="boton primario" data-empezar>¡Empezar la ronda!</button></div>
      </div>`);
    const barraTiempo = juego.querySelector('.relampago-tiempo span');
    let temporizador = null;
    function pintar() {
      juego.querySelector('.relampago-num').textContent = `Resueltas: ${s.hechas.length} de ${p.preguntas.length}`;
      if (p.letras) juego.querySelector('.relampago-letras').textContent = `Letras del consejo: ${letras(p.letras)}`;
    }
    function siguiente() {
      clearTimeout(temporizador);
      if (!juego.isConnected && s.activa) return;
      if (!s.cola.length) { delete ui.rel[ctx.id]; return ctx.acertar(); }
      const k = s.cola[0];
      const q = p.preguntas[k];
      juego.querySelector('.relampago-enunciado').textContent = q.enunciado;
      const caja = juego.querySelector('.opciones');
      caja.replaceChildren(...q.opciones.map((o, i) => {
        const b = crear(`<button type="button" class="opcion"><span class="opcion-letra">${'ABCDE'[i]}</span><span>${o.texto}</span></button>`);
        b.addEventListener('click', () => responder(o, b));
        return b;
      }));
      barraTiempo.style.animation = 'none';
      void barraTiempo.offsetWidth;
      barraTiempo.style.animation = `tiempo ${p.segundos}s linear forwards`;
      temporizador = setTimeout(() => {
        if (!juego.isConnected) return;
        s.cola.push(s.cola.shift());
        ctx.fallar('¡Se acabó el tiempo! La pregunta vuelve al final de la ronda.');
        setTimeout(siguiente, 1200);
      }, p.segundos * 1000);
      pintar();
    }
    function responder(o, b) {
      clearTimeout(temporizador);
      barraTiempo.style.animationPlayState = 'paused';
      juego.querySelectorAll('.opciones .opcion').forEach(x => { x.disabled = true; });
      if (o.correcta) {
        b.classList.add('correcta');
        s.hechas.push(s.cola.shift());
        pintar();
        setTimeout(siguiente, 700);
      } else {
        b.classList.add('incorrecta');
        s.cola.push(s.cola.shift());
        ctx.fallar(`${o.porque || ''} La pregunta vuelve al final de la ronda.`);
        setTimeout(siguiente, 1600);
      }
    }
    juego.querySelector('[data-empezar]').addEventListener('click', e => {
      e.currentTarget.parentElement.remove();
      s.activa = true;
      siguiente();
    });
    pintar();
    cuerpo.append(juego);
  },

  // Predicción: calcular primero y luego ver cómo el tanque lo comprueba.
  prediccion(p, cuerpo, ctx) {
    const e = p.escena;
    const multiplicador = e.multiplicador || 1;
    const juego = crear(`<div class="prediccion">
        <div class="sim-tanque">
          <div class="tanque" aria-hidden="true">
            <span class="tanque-agua"></span>
            <span class="tanque-tope">${formatearNumero(e.capacidad)} L</span>
            <span class="tanque-base">0 L</span>
          </div>
          <div class="prediccion-panel">
            <p class="prediccion-contador" aria-live="polite"></p>
            <form class="numero" novalidate>
              <input type="text" inputmode="decimal" autocomplete="off" placeholder="Su cálculo" aria-label="Su cálculo">
              <span class="unidad">${p.unidad}</span>
              <button class="boton primario" type="submit">Comprobar</button>
            </form>
          </div>
        </div>
      </div>`);
    const agua = juego.querySelector('.tanque-agua');
    const contador = juego.querySelector('.prediccion-contador');
    const input = juego.querySelector('input');
    const nivel = v => { agua.style.transform = `scaleY(${Math.min(1, v / e.capacidad)})`; };
    if (ctx.resuelta) {
      nivel(e.inicial + e.cambio * e.veces);
      contador.textContent = `Resultado: ${formatearNumero(p.respuesta)} ${p.unidad}`;
      input.value = formatearNumero(p.respuesta);
      input.disabled = true;
      juego.querySelector('button').remove();
    } else {
      nivel(e.inicial);
      contador.textContent = 'Escriban su cálculo y compruébenlo.';
    }
    juego.querySelector('form').addEventListener('submit', async ev => {
      ev.preventDefault();
      const valor = leerNumero(input.value);
      if (valor === null) return ctx.aviso('Escriban un número para comprobar.');
      if (Math.abs(valor - p.respuesta) > (p.tolerancia ?? 0)) {
        const cerca = Math.abs(valor - p.respuesta) <= Math.abs(p.respuesta) * 0.1;
        return ctx.fallar(cerca ? 'Están cerca: revisen el redondeo o las unidades.' : 'Ese valor no coincide. Revisen el procedimiento.');
      }
      input.disabled = true;
      juego.querySelector('button').disabled = true;
      // El tanque se llena paso a paso para comprobar el cálculo.
      for (let n = 1; n <= e.veces; n++) {
        await new Promise(r => setTimeout(r, reducirMovimiento ? 60 : 520));
        nivel(e.inicial + e.cambio * n);
        contador.textContent = `${e.etiqueta.replace('{n}', formatearNumero(n * multiplicador))}: ${formatearNumero(e.inicial + e.cambio * n)} L`;
      }
      setTimeout(ctx.acertar, reducirMovimiento ? 100 : 700);
    });
    cuerpo.append(juego);
  },

  codigo(p, cuerpo, ctx) {
    const n = p.respuesta.length;
    const form = crear(`<form class="codigo" novalidate>
        <div class="candado ${ctx.resuelta ? 'abierto' : ''}" aria-hidden="true">
          <svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2"/><path class="arco" d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>
        </div>
        <div class="digitos">
          ${Array.from({ length: n }, (_, k) => `<span class="dial">
              <button type="button" class="dial-flecha" data-d="1" aria-label="Subir dígito ${k + 1}" ${ctx.resuelta ? 'hidden' : ''}><svg viewBox="0 0 24 24"><path d="m6 15 6-6 6 6"/></svg></button>
              <input type="text" inputmode="numeric" maxlength="1" aria-label="Dígito ${k + 1}" autocomplete="off" placeholder="0">
              <button type="button" class="dial-flecha" data-d="-1" aria-label="Bajar dígito ${k + 1}" ${ctx.resuelta ? 'hidden' : ''}><svg viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg></button>
            </span>`).join('')}
        </div>
        ${ctx.resuelta ? '' : '<button class="boton primario" type="submit">Abrir candado</button>'}
      </form>`);
    const inputs = [...form.querySelectorAll('input')];
    if (ctx.resuelta) inputs.forEach((input, k) => { input.value = p.respuesta[k]; input.disabled = true; });
    inputs.forEach((input, k) => {
      input.addEventListener('input', () => {
        input.value = input.value.replace(/\D/g, '').slice(-1);
        if (input.value && inputs[k + 1]) inputs[k + 1].focus();
      });
      input.addEventListener('keydown', e => {
        if (e.key === 'Backspace' && !input.value && inputs[k - 1]) inputs[k - 1].focus();
      });
      input.addEventListener('focus', () => input.select()); // escribir reemplaza el dígito actual
      // Ruedas del candado: cada flecha gira el dígito de 0 a 9.
      input.parentElement.querySelectorAll('.dial-flecha').forEach(b => b.addEventListener('click', () => {
        input.value = String(((Number(input.value) || 0) + Number(b.dataset.d) + 10) % 10);
        input.classList.remove('gira');
        void input.offsetWidth;
        input.classList.add('gira');
      }));
    });
    form.addEventListener('submit', e => {
      e.preventDefault();
      const valor = inputs.map(i => i.value).join('');
      if (valor.length < n) return ctx.aviso(`Ingresen los ${n} dígitos.`);
      if (valor === p.respuesta) return ctx.acertar();
      ctx.fallar('El candado no se abre. Revisen el orden de las respuestas.');
      inputs.forEach(i => { i.value = ''; });
      inputs[0].focus();
    });
    cuerpo.append(form);
  },
};

function crearPregunta(p, id, alResolver) {
  const resuelta = !!estado.resueltas[id];
  const tarjeta = crear(`<article class="pregunta ${resuelta ? 'resuelta' : ''}" data-tipo="${p.tipo}" data-id="${id}">
      <p class="pregunta-enunciado">${p.enunciado}</p>
      <div class="pregunta-cuerpo"></div>
      <p class="pregunta-feedback" role="status" aria-live="polite"></p>
      <div class="pregunta-pista"></div>
    </article>`);
  const feedback = tarjeta.querySelector('.pregunta-feedback');
  const mostrar = (tipo, texto) => { feedback.className = `pregunta-feedback ${tipo}`; feedback.textContent = texto; };

  const ctx = {
    id,
    resuelta,
    acertar() {
      if (estado.resueltas[id] || !tarjeta.isConnected) return;
      const ganadas = estado.fallidas[id] ? 1 : 3;
      estado.resueltas[id] = true;
      estado.gotas += ganadas;
      guardarEstado();
      const nueva = crearPregunta(p, id, alResolver);
      nueva.classList.add('recien-resuelta');
      nueva.append(crear(`<span class="gotas-ganadas" aria-hidden="true">${ICONO_GOTA}+${ganadas}</span>`));
      tarjeta.replaceWith(nueva);
      actualizarBarra();
      guiaReaccionar('acierto');
      alResolver();
    },
    fallar(texto) {
      estado.errores++;
      estado.fallidas[id] = true;
      guardarEstado();
      guiaReaccionar('error');
      mostrar('error', `No es correcto. ${texto || 'Revisen el archivo y vuelvan a intentarlo.'}`);
      tarjeta.classList.remove('sacudir');
      void tarjeta.offsetWidth; // reinicia la animación
      tarjeta.classList.add('sacudir');
    },
    aviso(texto) { mostrar('info', texto); },
  };

  TIPOS[p.tipo](p, tarjeta.querySelector('.pregunta-cuerpo'), ctx);
  if (resuelta) mostrar('acierto', p.explicacion || 'Respuesta correcta.');

  // Sistema de pistas: se cuenta una vez por pregunta.
  const zonaPista = tarjeta.querySelector('.pregunta-pista');
  if (!resuelta && p.pista) {
    const verPista = () => { zonaPista.innerHTML = `<p class="pista-texto"><strong>Pista:</strong> ${p.pista}</p>`; };
    if (estado.pistasVistas[id]) verPista();
    else {
      const boton = crear('<button type="button" class="boton fantasma pequeno">Pedir una pista</button>');
      boton.addEventListener('click', () => {
        estado.pistasVistas[id] = true;
        estado.pistasUsadas++;
        guardarEstado();
        verPista();
        if (!guia.hidden) guiaDecir(guiaActual, `Pista: ${p.pista}`);
      });
      zonaPista.append(boton);
    }
  }
  return tarjeta;
}

/* ---------- 6. AUDIO DEL RETO DE INGLÉS ---------- */
/* Primero intenta reproducir el archivo de audio. Si no existe,
   usa la síntesis de voz del navegador para leer el texto en inglés. */
function crearAudio(audio, alEscuchar) {
  const nodo = crear(`<div class="audio">
      ${audio.frecuencia ? `<div class="radio">
        <div class="radio-dial" aria-hidden="true"><span class="radio-aguja"></span>${[88, 92, 96, 100, 104, 108].map(n => `<span>${n}</span>`).join('')}</div>
        <label class="deslizador"><span>Frecuencia: <output></output> FM</span>
          <input type="range" min="88" max="108" step="0.1" value="${estado.extra.radio ? audio.frecuencia : 88}"></label>
        <div class="radio-senal" aria-hidden="true">${'<span></span>'.repeat(5)}</div>
        <p class="radio-estado" role="status"></p>
      </div>` : ''}
      <div class="audio-onda" aria-hidden="true">${'<span></span>'.repeat(28)}</div>
      <div class="acciones">
        <button type="button" class="boton primario" data-reproducir>Escuchar el mensaje</button>
        <button type="button" class="boton fantasma pequeno" data-transcripcion>Ver transcripción (usa una pista)</button>
      </div>
      <p class="audio-estado" role="status"></p>
      <blockquote class="transcripcion" lang="en" hidden>${audio.texto}</blockquote>
    </div>`);
  const estadoAudio = nodo.querySelector('.audio-estado');
  const transcripcion = nodo.querySelector('.transcripcion');
  const reproducir = nodo.querySelector('[data-reproducir]');
  let sonido = null;

  const terminar = () => { nodo.classList.remove('sonando'); reproducir.textContent = 'Escuchar de nuevo'; };

  // Sintonizador: la señal crece al acercarse a la frecuencia; el mensaje se desbloquea al encontrarla.
  if (audio.frecuencia) {
    const dial = nodo.querySelector('.radio input');
    const pintarRadio = () => {
      const f = Number(dial.value);
      const senal = Math.max(0, 1 - Math.abs(f - audio.frecuencia) / 3);
      const encontrada = estado.extra.radio || Math.abs(f - audio.frecuencia) <= 0.15;
      nodo.querySelector('.radio output').textContent = f.toLocaleString('es-EC', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
      nodo.querySelector('.radio-aguja').style.left = `${((f - 88) / 20) * 100}%`;
      nodo.querySelectorAll('.radio-senal span').forEach((b, k) => b.classList.toggle('activa', encontrada || senal > (k + 1) / 5.5));
      nodo.style.setProperty('--estatica', encontrada ? 0 : (1 - senal).toFixed(2));
      if (encontrada && !estado.extra.radio) { estado.extra.radio = true; guardarEstado(); }
      reproducir.disabled = !encontrada;
      dial.disabled = !!estado.extra.radio;
      nodo.querySelector('.radio-estado').textContent = encontrada ? 'Señal encontrada: radio comunitaria de Lloa.' : senal > 0.6 ? 'Se escucha algo entre la estática…' : 'Solo se oye estática…';
    };
    dial.addEventListener('input', pintarRadio);
    pintarRadio();
  }
  const mostrarTranscripcion = () => { transcripcion.hidden = false; nodo.querySelector('[data-transcripcion]').hidden = true; };
  if (estado.pistasVistas['ingles-transcripcion']) mostrarTranscripcion();

  function hablar() {
    if (!('speechSynthesis' in window)) {
      estadoAudio.textContent = 'Este navegador no puede leer el mensaje en voz alta. Se muestra la transcripción.';
      mostrarTranscripcion();
      terminar();
      return;
    }
    speechSynthesis.cancel();
    const voz = new SpeechSynthesisUtterance(audio.texto);
    voz.lang = 'en-US';
    voz.rate = 0.88;
    const inglesa = speechSynthesis.getVoices().find(v => v.lang.startsWith('en'));
    if (inglesa) voz.voice = inglesa;
    voz.onend = terminar;
    voz.onerror = terminar;
    speechSynthesis.speak(voz);
    estadoAudio.textContent = 'Reproduciendo con la voz del navegador…';
  }

  reproducir.addEventListener('click', () => {
    nodo.classList.add('sonando');
    alEscuchar();
    if (sonido) { sonido.currentTime = 0; sonido.play(); return; }
    if (!audio.archivo) return hablar();
    const pista = new Audio(audio.archivo);
    pista.addEventListener('ended', terminar);
    pista.play()
      .then(() => { sonido = pista; estadoAudio.textContent = 'Reproduciendo el mensaje…'; })
      .catch(hablar);
  });
  nodo.querySelector('[data-transcripcion]').addEventListener('click', () => {
    if (!estado.pistasVistas['ingles-transcripcion']) {
      estado.pistasVistas['ingles-transcripcion'] = true;
      estado.pistasUsadas++;
      guardarEstado();
    }
    mostrarTranscripcion();
  });
  return nodo;
}

/* ---------- 7. ARRANQUE ---------- */
mostrarInicio();
