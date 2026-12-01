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
const CLAVE_GUARDADO = 'mision-lloa-progreso-v1';
const ETAPAS = [...MISIONES, MISION_INGLES];   // 5 misiones + reto de inglés
const TOTAL_PASOS = ETAPAS.length + 1;           // + decisión final

const app = document.getElementById('app');
const ui = { orden: {}, limpiar: {}, lab: {}, cortes: {} };   // estado temporal que no se guarda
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

// Voces grabadas del guion: suena el audio de la línea que lo tenga.
let vozActual = null;
function detenerVoz() { if (vozActual) { vozActual.pause(); vozActual = null; } }
function reproducirVoz(ruta) {
  detenerVoz();
  if (!ruta) return;
  vozActual = new Audio(ruta);
  vozActual.play().catch(() => {}); // si el navegador bloquea el sonido, el juego sigue en silencio
}

function cambiarPantalla(nodo) {
  detenerVoz();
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

/* Logos de línea para cada misión (24×24). También son las medallas. */
const ICONOS = {
  // Canal de riego entre dos bordes de tierra, con agua
  historia: '<path d="M2 20h20"/><path d="M4 20 8.5 5M20 20 15.5 5M8.5 5h7"/><path d="M6.6 16c1.8-1 3.6-1 5.4 0s3.6 1 5.4 0"/><path d="M7.9 11c1.4-.8 2.7-.8 4.1 0s2.7.8 4.1 0"/>',
  // Quinua y ADN cruzados
  biologia: '<g transform="rotate(-38 12 12)"><path d="M9.6 2.5c0 3 4.8 4.5 4.8 9.5s-4.8 6.5-4.8 9.5"/><path d="M14.4 2.5c0 3-4.8 4.5-4.8 9.5s4.8 6.5 4.8 9.5"/><path d="M10.2 6.4h3.6M10.2 17.6h3.6"/></g><g transform="rotate(38 12 12)"><path d="M12 22V10.5"/><circle cx="12" cy="7.6" r="1.8"/><circle cx="10.1" cy="10.2" r="1.4"/><circle cx="13.9" cy="10.2" r="1.4"/><circle cx="12" cy="4.6" r="1.2"/></g>',
  // Galón sobre una patineta
  fisica: '<path d="M2.5 15.5c.5 1 1 1.5 2 1.5h15c1 0 1.5-.5 2-1.5"/><circle cx="7" cy="19.6" r="1.4"/><circle cx="17" cy="19.6" r="1.4"/><rect x="8" y="7" width="8" height="8" rx="1.5"/><path d="M10.5 7V4.5h3V7M16 9h1.5v3H16"/>',
  // Reservorio de agua
  matematicas: '<ellipse cx="12" cy="5.5" rx="7" ry="2.5"/><path d="M5 5.5v12c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5v-12"/><path d="M5 12c2.3 1.2 4.7 1.2 7 0s4.7-1.2 7 0"/>',
  // Tres hojas: las tres soluciones del consejo
  emprendimiento: '<path d="M12 21v-9"/><path d="M12 12c-2.6-1.6-2.6-5.4 0-8.5 2.6 3.1 2.6 6.9 0 8.5z"/><path d="M12 16c-3.2.6-6.3-1-7.3-4.3 3.2-.8 6.3.6 7.3 4.3zM12 16c3.2.6 6.3-1 7.3-4.3-3.2-.8-6.3.6-7.3 4.3z"/>',
  // Radio
  ingles: '<rect x="3" y="8" width="18" height="12" rx="2"/><path d="m7 8 10-5"/><circle cx="8.5" cy="14" r="3"/><path d="M15 12h3M15 15h3M15 18h3"/>',
  // Cofre del tesoro: la decisión final
  decision: '<path d="M4 11h16v8a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z"/><path d="M4 11V9a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v2M4 14h16"/><rect x="10.5" y="12" width="3" height="4" rx=".8"/>',
  // Objetos del experimento de Física
  dinamometro: '<path d="M12 2v3"/><rect x="8" y="5" width="8" height="11" rx="2"/><path d="M10 9h4M10 12h4"/><path d="M12 16v3a2 2 0 1 1-2 2"/>',
  cuerda: '<path d="M3 10c2-3 4-3 6 0s4 3 6 0 4-3 6 0"/><path d="M3 15c2-3 4-3 6 0s4 3 6 0 4-3 6 0"/>',
  patineta: '<path d="M2.5 11.5c.5 1 1 1.5 2 1.5h15c1 0 1.5-.5 2-1.5"/><circle cx="7" cy="16.5" r="1.8"/><circle cx="17" cy="16.5" r="1.8"/>',
  galon: '<rect x="6" y="7" width="12" height="14" rx="2"/><rect x="9.5" y="3.5" width="4" height="3.5" rx="1"/><path d="M15 7V5h3v4M6 13h12"/>',
};
const icono = id => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONOS[id]}</svg>`;
// Medalla: el logo de la misión dentro de un disco dorado con cinta.
const medalla = (etapa, clase = '') => `<span class="medalla ${clase}" style="--color-etapa:${etapa.color}" aria-hidden="true"><span class="medalla-cinta"></span><span class="medalla-disco">${icono(etapa.id)}</span></span>`;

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
  mochila.querySelector('.mochila-medallas').innerHTML = ETAPAS.map(e => etapaCompletada(e)
    ? `<li>${medalla(e)}<span>${e.medalla}</span></li>`
    : `<li class="pendiente">${medalla(e)}<span>${e.area}</span></li>`).join('');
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
            <button class="boton fantasma" data-escuchar hidden>Escuchar de nuevo</button>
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
    nodo.querySelector('[data-escuchar]').hidden = !linea.audio;
    reproducirVoz(linea.audio);
    nodo.querySelector('[data-saltar]').hidden = i === lineas.length - 1;
  }
  siguiente.addEventListener('click', () => {
    if (i < lineas.length - 1) { i++; pintar(); siguiente.focus(); } else alTerminar();
  });
  nodo.querySelector('[data-escuchar]').addEventListener('click', () => reproducirVoz(lineas[i].audio));
  nodo.querySelector('[data-saltar]').addEventListener('click', alTerminar);
  pintar();
  cambiarPantalla(nodo);
  reproducirVoz(lineas[i].audio);
  siguiente.focus();
}

/* 4.3 Mapa del tesoro: un sendero que sube hasta las parcelas altas de Lloa.
   Puntos en % del mapa (x, y): inicio, las 6 etapas y el tesoro (decisión final). */
const PUNTOS_MAPA = [[57, 95], [26, 83], [72, 71], [28, 59], [72, 47], [28, 35], [70, 23], [38, 9]];
const ANCHO_MAPA = 400;
const ALTO_MAPA = 900;
const aMapa = ([x, y]) => [x * ANCHO_MAPA / 100, y * ALTO_MAPA / 100];
function tramoMapa(a, b) {
  const [x1, y1] = aMapa(a);
  const [x2, y2] = aMapa(b);
  const ym = (y1 + y2) / 2;
  return `M${x1} ${y1}C${x1} ${ym} ${x2} ${ym} ${x2} ${y2}`;
}

// Dibujo del mapa en estilo tinta sepia y acuarela. Cada pieza se dibuja con
// su base en (0, 0) y se coloca con g(x, y, escala, contenido).
const TINTA = '#5b3b1e';
const g = (x, y, s, contenido) => `<g transform="translate(${x} ${y}) scale(${s})">${contenido}</g>`;
const deco = {
  roca: (x, y, s = 1) => g(x, y, s, `<path d="M-14 0q3-12 14-11q11 1 14 11z" fill="#bcae93" fill-opacity=".75" stroke="${TINTA}" stroke-width="1.3"/><path d="M-5-6l5 2M4-8l3 4" stroke="${TINTA}" stroke-width=".9"/>`),
  grieta: (x, y, s = 1) => g(x, y, s, `<path d="M0 0l12 6-4 8 14 5M8 3l-6 9" stroke="${TINTA}" stroke-width="1.2" fill="none" opacity=".55"/>`),
  pasto: (x, y, s = 1) => g(x, y, s, `<path d="M0 0l-5-11M0 0v-14M0 0l5-10M6 0l3-8" stroke="#6b7a36" stroke-width="1.6" stroke-linecap="round"/>`),
  arbusto: (x, y, s = 1) => g(x, y, s, `<path d="M-16 0q-4-12 6-14q2-10 12-6q10-3 11 7q8 3 3 13z" fill="#7a9a4c" fill-opacity=".6" stroke="${TINTA}" stroke-width="1.2"/>`),
  arbol: (x, y, s = 1) => g(x, y, s, `<path d="M0 0v-16" stroke="${TINTA}" stroke-width="2.2"/><path d="M-13-14q-6-14 7-18q3-13 15-6q12-1 9 13q4 11-10 11z" fill="#4f7d4a" fill-opacity=".62" stroke="${TINTA}" stroke-width="1.3"/><path d="M-4-24q3 2 6 0M2-17q3 2 6 0" stroke="${TINTA}" stroke-width=".8" fill="none"/>`),
  flor: (x, y, c, s = 1) => g(x, y, s, `<path d="M0 0v-11" stroke="#5c7a3a" stroke-width="1.4"/><circle cy="-13" r="3.8" fill="${c}" stroke="${TINTA}" stroke-width=".8"/>`),
  quinua: (x, y, c, s = 1) => g(x, y, s, `<path d="M0 0v-22" stroke="${TINTA}" stroke-width="1.5"/><path d="M0-8l-5-4M0-13l5-4" stroke="#6b7a36" stroke-width="1.4"/><path d="M0-22c-5-2-6-8-3-12c1-4 5-6 3-10c4 3 6 6 4 10c3 4 2 10-4 12z" fill="${c}" fill-opacity=".85" stroke="${TINTA}" stroke-width="1"/>`),
  llama: (x, y, s = 1) => g(x, y, s, `<ellipse cx="-2" cy="-12" rx="11" ry="6" fill="#f3e9d2" stroke="${TINTA}" stroke-width="1.2"/><path d="M6-15 7-30q1-3 4-2l1 3-3 2-1 13" fill="#f3e9d2" stroke="${TINTA}" stroke-width="1.2" stroke-linejoin="round"/><path d="M10-31l1-4M-10-7v7M-5-7v7M2-7v7M7-8v8" stroke="${TINTA}" stroke-width="1.3" stroke-linecap="round"/>`),
  casa: (x, y, s = 1) => g(x, y, s, `<path d="M-14 0v-12h28v12z" fill="#d9b48a" fill-opacity=".85" stroke="${TINTA}" stroke-width="1.2"/><path d="M-18-11 0-24l18 13z" fill="#c9a24a" fill-opacity=".85" stroke="${TINTA}" stroke-width="1.2"/><path d="M-3 0v-7h6v7" fill="${TINTA}"/><path d="M-12-14l-2 3M-6-18l-2 4M6-18l2 4M12-14l2 3" stroke="${TINTA}" stroke-width=".8"/>`),
  nube: (x, y, s = 1) => g(x, y, s, `<path d="M0 0q2-8 10-6q4-8 12-2q8-2 8 6z" fill="#fffaf0" fill-opacity=".75" stroke="${TINTA}" stroke-width="1"/>`),
  condor: (x, y, s = 1) => g(x, y, s, `<path d="M-14 0q7-6 14 0q7-6 14 0" stroke="${TINTA}" stroke-width="1.5" fill="none" stroke-linecap="round"/>`),
  terrazas: (x, y, w, colores) => colores.map((c, k) => `<path d="M${x + k * 5} ${y + k * 12}q${(w - k * 10) / 2}-8 ${w - k * 10} 0v10q-${(w - k * 10) / 2}-8-${w - k * 10} 0z" fill="${c}" fill-opacity=".75" stroke="${TINTA}" stroke-width="1"/>`).join(''),
  texto: (x, y, t, clase = '') => `<text x="${x}" y="${y}" text-anchor="middle" class="mapa-texto ${clase}">${t}</text>`,
};
// Una zona por misión: florece cuando se gana su medalla. La 0 es el inicio seco.
const ZONAS_MAPA = [
  deco.grieta(55, 800) + deco.grieta(292, 812) + deco.roca(112, 806) + deco.roca(282, 790, 1.1) + deco.grieta(150, 884, 0.8) + deco.pasto(250, 885, 0.8),
  deco.pasto(40, 770) + deco.pasto(355, 735) + deco.arbusto(372, 778, 0.8) + deco.roca(45, 793, 0.7) + deco.llama(322, 768) + deco.pasto(345, 790, 0.8),
  deco.arbusto(40, 655) + deco.arbusto(72, 694, 0.8) + deco.casa(45, 612) + deco.arbol(372, 692) + deco.pasto(350, 660) + deco.flor(25, 700, '#e8b9c9'),
  `<path d="M22 470c14 22-10 40 4 62s-8 42 8 66" stroke="#7fa6bd" stroke-width="8" fill="none" opacity=".55" stroke-linecap="round"/><path d="M22 470c14 22-10 40 4 62s-8 42 8 66" stroke="${TINTA}" stroke-width=".8" fill="none" opacity=".6"/>`
    + deco.texto(52, 475, 'quebrada', 'pequeno') + deco.arbol(365, 562, 1.1) + deco.arbol(338, 602, 0.8) + deco.arbusto(58, 594, 0.8) + deco.flor(80, 470, '#f2c14e') + deco.texto(352, 615, 'bosque', 'pequeno'),
  deco.flor(35, 402, '#e8b9c9') + deco.flor(58, 452, '#f2c14e') + deco.flor(40, 476, '#d97b5a') + deco.arbol(52, 388, 0.9) + deco.arbusto(374, 476, 0.9) + deco.llama(362, 404, 0.9) + deco.flor(76, 430, '#e8b9c9'),
  deco.quinua(330, 372, '#c9a24a') + deco.quinua(350, 380, '#a5432f') + deco.quinua(372, 370, '#d8b45a') + deco.flor(28, 290, '#e8b9c9') + deco.casa(44, 378, 0.9) + deco.quinua(390, 382, '#b8743c', 0.9),
  deco.terrazas(8, 238, 118, ['#c9a24a', '#a65f39', '#8e9a4b', '#d3b160']) + deco.quinua(372, 258, '#c9a24a') + deco.quinua(352, 266, '#a5432f') + deco.condor(312, 152) + deco.condor(340, 168, 0.7) + deco.flor(386, 206, '#f2c14e'),
  `<g transform="translate(345 46)"><circle r="17" fill="#f6d77a" fill-opacity=".9" stroke="${TINTA}" stroke-width="1.2"/><path d="M0-24v-6M0 24v6M-24 0h-6M24 0h6M-17-17l-4-4M17 17l4 4M17-17l4-4M-17 17l-4 4" stroke="${TINTA}" stroke-width="1.3" stroke-linecap="round"/></g>`
    + `<path d="M110 140 200 28l90 112z" fill="#a8a28c" fill-opacity=".55" stroke="${TINTA}" stroke-width="1.4" stroke-linejoin="round"/><path d="M200 28l-22 28 11-4 11 9 11-9 11 4z" fill="#fffaf0" stroke="${TINTA}" stroke-width="1"/><path d="M212 64l20 30M222 62l26 38M232 76l20 30M244 92l14 20" stroke="${TINTA}" stroke-width=".8" opacity=".55"/>`
    + deco.nube(52, 46) + deco.nube(258, 26, 0.8) + deco.texto(262, 66, 'Guagua Pichincha', 'pequeno')
    + deco.terrazas(6, 100, 118, ['#c9a24a', '#a65f39', '#8e9a4b', '#d3b160']) + deco.terrazas(270, 104, 124, ['#d3b160', '#984a32', '#c9a24a', '#7f8f45'])
    + deco.quinua(30, 168, '#c9a24a') + deco.quinua(52, 172, '#a5432f') + deco.quinua(342, 170, '#d8b45a') + deco.quinua(366, 166, '#b8743c') + deco.texto(332, 192, 'parcelas altas'),
];
// Piezas fijas del pergamino: marco, rosa de los vientos y cartela.
const ADORNOS_MAPA = `
  <rect x="9" y="9" width="382" height="882" fill="none" stroke="${TINTA}" stroke-width="2" opacity=".75"/>
  <rect x="15" y="15" width="370" height="870" fill="none" stroke="${TINTA}" stroke-width=".8" opacity=".6"/>
  ${[[15, 15, 1, 1], [385, 15, -1, 1], [15, 885, 1, -1], [385, 885, -1, -1]].map(([x, y, sx, sy]) => `<path transform="translate(${x} ${y}) scale(${sx} ${sy})" d="M0 22c0-12 10-22 22-22M4 14c4-6 8-9 14-10M0 0l10 10" stroke="${TINTA}" stroke-width="1.2" fill="none"/>`).join('')}
  <g transform="translate(350 842)">
    <circle r="22" fill="#f3e6c6" stroke="${TINTA}" stroke-width="1.2"/><circle r="16" fill="none" stroke="${TINTA}" stroke-width=".6"/>
    <path d="M0-30 5-5 0 0-5-5z" fill="#a5432f" stroke="${TINTA}" stroke-width=".8"/><path d="M0 30 5 5 0 0-5 5z" fill="#efe2c4" stroke="${TINTA}" stroke-width=".8"/>
    <path d="M-30 0-5 5 0 0-5-5zM30 0 5 5 0 0 5-5z" fill="#efe2c4" stroke="${TINTA}" stroke-width=".8"/>
    <text y="-33" text-anchor="middle" class="mapa-texto">N</text>
  </g>
  <g transform="translate(66 868)">
    <path d="M-54-14h108l-8 14 8 14h-108l8-14z" fill="#efe2c4" stroke="${TINTA}" stroke-width="1.2"/>
    <text y="6" text-anchor="middle" class="mapa-texto titulo">Mapa de Lloa</text>
  </g>`;

function mostrarMapa() {
  const hechos = estado.completadas.length;
  const siguiente = ETAPAS.findIndex(e => !etapaCompletada(e));
  const decisionAbierta = decisionDesbloqueada();
  // Nivel de avance: cuántas zonas del mapa ya florecieron.
  const nivel = hechos + (estado.decision ? 1 : 0);
  const estadoZona = z => (z <= nivel ? 'viva' : z === nivel + 1 ? 'cerca' : 'lejos');
  const tramos = PUNTOS_MAPA.slice(1).map((p, k) => {
    const estadoTramo = k < nivel ? 'agua' : k === nivel ? 'siguiente' : 'pendiente';
    const d = tramoMapa(PUNTOS_MAPA[k], p);
    return `<path class="camino-sendero" d="${d}"/>${estadoTramo === 'agua' ? `<path class="camino-agua" d="${d}"/><path class="camino-brillo" d="${d}"/>` : estadoTramo === 'siguiente' ? `<path class="camino-siguiente" d="${d}"/>` : ''}`;
  }).join('');

  const puntos = ETAPAS.map((etapa, i) => {
    const hecha = etapaCompletada(etapa);
    const abierta = etapaDesbloqueada(i);
    const [x, y] = PUNTOS_MAPA[i + 1];
    const estadoTxt = hecha ? `Medalla: ${etapa.medalla}` : abierta ? 'Disponible' : 'Bloqueada';
    return `<li class="punto ${x > 50 ? 'izquierda' : ''} ${hecha ? 'hecho' : ''} ${i === siguiente ? 'siguiente' : ''}" style="left:${x}%;top:${y}%;--color-etapa:${etapa.color}">
        <button type="button" class="punto-boton" data-etapa="${i}" ${abierta ? '' : 'disabled'}>
          ${hecha ? medalla(etapa, 'mini') : `<span class="punto-icono">${icono(etapa.id)}</span>`}
          <span class="punto-etiqueta">
            <span class="punto-area"><span class="punto-num">${etapa.numero <= 5 ? `Misión ${etapa.numero}` : 'Reto final'} · </span>${etapa.area}</span>
            <span class="punto-titulo">${etapa.titulo}</span>
            <span class="punto-estado">${estadoTxt}</span>
          </span>
        </button>
      </li>`;
  }).join('');
  const [tx, ty] = PUNTOS_MAPA[7];
  const [ix, iy] = PUNTOS_MAPA[0];

  ambientar('manana');
  const nodo = crear(`<section class="pantalla mapa hoja">
      <header class="mapa-cabecera">
        <p class="sobretitulo">Mapa del tesoro</p>
        <h2>Hacia las parcelas altas de Lloa</h2>
      </header>
      ${burbuja({ quien: siguiente === -1 ? 'killa' : 'rumi', texto: siguiente === -1
        ? (estado.decision ? '¡Llegaron al tesoro! Las parcelas altas ya tienen su propuesta. Pueden revisar el final cuando quieran.' : 'Tienen las seis medallas. El tesoro de las parcelas altas los espera: la decisión final.')
        : siguiente === 0 ? 'Sigan el sendero desde el canal bloqueado. Cada medalla acerca el agua a las parcelas altas.' : `Siguiente parada: ${ETAPAS[siguiente].area}. Miren cómo el agua ya avanza por el sendero.` })}
      <div class="pergamino">
      <span class="rodillo arriba" aria-hidden="true"></span>
      <div class="mapa-tesoro">
        <svg class="mapa-dibujo" viewBox="0 0 ${ANCHO_MAPA} ${ALTO_MAPA}" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <radialGradient id="papelMapa" cx="50%" cy="45%" r="75%">
              <stop offset="0" stop-color="#f4e7c5"/><stop offset="0.7" stop-color="#e8d3a3"/><stop offset="1" stop-color="#c9a464"/>
            </radialGradient>
            <linearGradient id="verdorMapa" x1="0" y1="1" x2="0" y2="0">
              <stop offset="0" stop-color="#c8a96e" stop-opacity=".25"/><stop offset="0.45" stop-color="#b9c47e" stop-opacity=".18"/><stop offset="0.85" stop-color="#8fb86a" stop-opacity=".32"/>
            </linearGradient>
            <filter id="fibrasMapa" x="0" y="0" width="100%" height="100%">
              <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="7"/>
              <feColorMatrix values="0 0 0 0 0.36  0 0 0 0 0.24  0 0 0 0 0.12  0 0 0 0.16 0"/>
            </filter>
          </defs>
          <rect width="${ANCHO_MAPA}" height="${ALTO_MAPA}" fill="url(#papelMapa)"/>
          <rect width="${ANCHO_MAPA}" height="${ALTO_MAPA}" fill="url(#verdorMapa)"/>
          <rect width="${ANCHO_MAPA}" height="${ALTO_MAPA}" filter="url(#fibrasMapa)"/>
          <circle cx="300" cy="560" r="46" fill="#8a5a2b" opacity=".05"/><circle cx="90" cy="250" r="30" fill="#8a5a2b" opacity=".05"/><circle cx="230" cy="760" r="24" fill="#8a5a2b" opacity=".06"/>
          ${ZONAS_MAPA.map((z, k) => `<g class="zona ${k === 0 ? 'viva' : estadoZona(k)}">${z}</g>`).join('')}
          ${ADORNOS_MAPA}
          ${tramos}
        </svg>
        <ol class="mapa-puntos">
          <li class="punto partida" style="left:${ix}%;top:${iy}%"><span class="punto-inicio">Inicio · canal bloqueado</span></li>
          ${puntos}
          <li class="punto tesoro ${decisionAbierta ? 'abierto' : ''} ${decisionAbierta && !estado.decision ? 'siguiente' : ''} ${estado.decision ? 'hecho' : ''}" style="left:${tx}%;top:${ty}%;--color-etapa:#c9a24a">
            <button type="button" class="punto-boton" data-decision ${decisionAbierta ? '' : 'disabled'}>
              <span class="punto-icono">${icono('decision')}</span>
              <span class="punto-etiqueta">
                <span class="punto-area">El tesoro · Parcelas altas</span>
                <span class="punto-titulo">El futuro del canal</span>
                <span class="punto-estado">${estado.decision ? 'Propuesta presentada' : decisionAbierta ? 'Disponible' : `${hechos} de ${ETAPAS.length} medallas`}</span>
              </span>
            </button>
          </li>
        </ol>
      </div>
      <span class="rodillo abajo" aria-hidden="true"></span>
      </div>
    </section>`);
  nodo.querySelectorAll('[data-etapa]').forEach(b => b.addEventListener('click', () => abrirEtapa(ETAPAS[b.dataset.etapa])));
  nodo.querySelector('[data-decision]').addEventListener('click', () => (estado.decision ? mostrarFinal() : mostrarDecision()));
  cambiarPantalla(nodo);
  // El pergamino se desenrolla la primera vez y cada vez que hay una medalla nueva.
  if (!reducirMovimiento && ui.mapaNivel !== nivel) desenrollarMapa(nodo);
  ui.mapaNivel = nivel;
}

function desenrollarMapa(nodo) {
  const mapa = nodo.querySelector('.mapa-tesoro');
  const mitad = mapa.offsetHeight / 2;
  const curva = { duration: 1200, easing: 'cubic-bezier(0.77, 0, 0.175, 1)', fill: 'backwards' };
  nodo.querySelector('.rodillo.arriba').animate([{ transform: `translateY(${mitad}px)` }, { transform: 'none' }], curva);
  nodo.querySelector('.rodillo.abajo').animate([{ transform: `translateY(${-mitad}px)` }, { transform: 'none' }], curva);
  mapa.animate([{ clipPath: 'inset(50% 0 50% 0)' }, { clipPath: 'inset(0 0 0 0)' }], curva);
  // Las paradas aparecen de abajo hacia arriba, siguiendo el sendero.
  [...nodo.querySelectorAll('.punto')].reverse().forEach((p, k) => p.animate(
    [{ opacity: 0, transform: 'scale(0.85)' }, { opacity: 1, transform: 'none' }],
    { duration: 320, delay: 1000 + k * 70, easing: 'cubic-bezier(0.23, 1, 0.32, 1)', fill: 'backwards' }));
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

// Apartado del experimento: fotos y pasos a la izquierda; objetos y fórmulas a la derecha.
function crearExperimento(x) {
  return `<div class="experimento">
      <div class="exp-columna">
        <h4 class="exp-titulo">Cómo lo hicimos</h4>
        <div class="exp-fotos">${x.fotos.map(f => `<figure><img src="${f.src}" alt="${f.alt}" loading="lazy"><figcaption>${f.pie}</figcaption></figure>`).join('')}</div>
        <ol class="exp-pasos">${x.pasos.map(p => `<li>${p}</li>`).join('')}</ol>
      </div>
      <div class="exp-columna">
        <h4 class="exp-titulo">Para qué sirvió cada objeto</h4>
        <ul class="exp-objetos">${x.objetos.map(o => `<li><span class="exp-icono">${icono(o.icono)}</span><span><strong>${o.nombre}</strong>${o.texto}</span></li>`).join('')}</ul>
        <h4 class="exp-titulo">Las fórmulas</h4>
        <div class="exp-formulas">${x.formulas.map(f => `<p><span class="exp-formula">${f.formula}</span>${f.texto}</p>`).join('')}</div>
        <div class="tabla-contenedor"><table>
          <thead><tr>${x.tabla.cabeceras.map(c => `<th scope="col">${c}</th>`).join('')}</tr></thead>
          <tbody>${x.tabla.filas.map(f => `<tr>${f.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody>
        </table></div>
        <p class="exp-idea">${x.idea}</p>
      </div>
      <p class="archivo-fuente exp-fuente">Fuente: ${x.fuente}</p>
    </div>`;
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
      <div class="reto ${reto.datos || reto.audio ? '' : 'sin-archivo'} ${reto.experimento ? 'con-experimento' : ''}">
        <div class="reto-lateral">
          <h3>Reto ${r + 1} · ${reto.titulo}</h3>
          ${reto.narrativa ? `<p class="narrativa">${reto.narrativa}</p>` : ''}
          ${reto.datos ? crearArchivo(reto.datos) : ''}
          ${reto.experimento ? crearExperimento(reto.experimento) : ''}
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
          ${medalla(etapa, 'grande')}
        </div>
        <p class="sobretitulo">${etapa.numero <= 5 ? `Misión ${etapa.numero} completada` : 'Reto final superado'}</p>
        <h2>Medalla: ${etapa.medalla}</h2>
        <p class="recompensa-clave">${etapa.recompensa.tipo}: <strong class="recompensa-valor">${etapa.recompensa.valor}</strong></p>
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
  reproducirVoz(etapa.audioMedalla);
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
  reproducirVoz(DECISION.introduccion.audio);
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
  reproducirVoz(DECISION.cierre.find(l => l.audio)?.audio);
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
  if (p.audio) {
    const escuchar = crear('<button type="button" class="boton secundario pequeno pregunta-audio">Escuchar la pregunta</button>');
    escuchar.addEventListener('click', () => reproducirVoz(p.audio));
    tarjeta.querySelector('.pregunta-enunciado').after(escuchar);
  }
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
