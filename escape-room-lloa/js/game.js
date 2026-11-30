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
const ui = { orden: {} };                        // estado temporal que no se guarda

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
    ui.orden = {};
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

function formatearNumero(n) {
  return Number(n).toLocaleString('es-EC', { maximumFractionDigits: 4 });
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

function cambiarPantalla(nodo) {
  if ('speechSynthesis' in window) speechSynthesis.cancel();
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
}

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
  const nodo = crear(`<section class="pantalla inicio">
      <div class="inicio-fondo">
        <img src="assets/backgrounds/lloa.svg" alt="">
        <div class="nubes" aria-hidden="true"><span></span><span></span><span></span></div>
      </div>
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

/* 4.2 Diálogo con Killa o Rumi */
function mostrarDialogo(lineas, alTerminar, textoFinal = 'Continuar') {
  let i = 0;
  const nodo = crear(`<section class="pantalla dialogo">
      <div class="dialogo-escena">
        <img class="dialogo-retrato" alt="">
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
      </div>
    </section>`);
  const retrato = nodo.querySelector('.dialogo-retrato');
  const texto = nodo.querySelector('.dialogo-texto');
  const siguiente = nodo.querySelector('[data-siguiente]');

  function pintar() {
    const linea = lineas[i];
    const p = PERSONAJES[linea.quien];
    nodo.dataset.quien = linea.quien;
    retrato.src = p.imagen;
    retrato.alt = `Retrato de ${p.nombre}`;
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
  const nodo = crear(`<section class="pantalla mapa">
      <div class="mapa-banner">
        <img src="assets/backgrounds/lloa.svg" alt="Parcelas de quinua en terrazas, el volcán al fondo y el canal principal bloqueado por piedras.">
        <div class="mapa-banner-texto">
          <p class="sobretitulo">Mapa de la misión</p>
          <h2>El camino del agua</h2>
        </div>
      </div>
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

  const nodo = crear(`<section class="pantalla etapa" style="--color-etapa:${etapa.color}">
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
}

/* 4.5 Recompensa al completar una misión */
function mostrarRecompensa(etapa) {
  const i = ETAPAS.indexOf(etapa);
  const proxima = ETAPAS[i + 1];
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
  const nodo = crear(`<section class="pantalla decision">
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
  const nodo = crear(`<section class="pantalla final">
      <div class="final-banner">
        <img src="assets/backgrounds/lloa.svg" alt="">
        <div class="nubes" aria-hidden="true"><span></span><span></span></div>
      </div>
      <div class="final-contenido">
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

  codigo(p, cuerpo, ctx) {
    const n = p.respuesta.length;
    const form = crear(`<form class="codigo" novalidate>
        <div class="candado ${ctx.resuelta ? 'abierto' : ''}" aria-hidden="true">
          <svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2"/><path class="arco" d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>
        </div>
        <div class="digitos">
          ${Array.from({ length: n }, (_, k) => `<input type="text" inputmode="numeric" maxlength="1" aria-label="Dígito ${k + 1}" autocomplete="off">`).join('')}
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
      estado.resueltas[id] = true;
      guardarEstado();
      const nueva = crearPregunta(p, id, alResolver);
      nueva.classList.add('recien-resuelta');
      tarjeta.replaceWith(nueva);
      alResolver();
    },
    fallar(texto) {
      estado.errores++;
      guardarEstado();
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
