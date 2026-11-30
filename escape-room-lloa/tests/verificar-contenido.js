// Revisa que js/missions.js esté bien escrito después de editarlo.
// Uso (necesita Node.js):  node tests/verificar-contenido.js
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const codigo = fs.readFileSync(path.join(__dirname, '..', 'js', 'missions.js'), 'utf8');
const ctx = {};
vm.runInNewContext(`${codigo}\nthis.datos = { PERSONAJES, DIALOGOS, MISIONES, MISION_INGLES, DECISION };`, ctx);
const { PERSONAJES, DIALOGOS, MISIONES, MISION_INGLES, DECISION } = ctx.datos;

const errores = [];
const revisarDialogo = (lineas, donde) => lineas.forEach((l, i) => {
  if (!PERSONAJES[l.quien]) errores.push(`${donde} línea ${i + 1}: personaje «${l.quien}» no existe`);
});

revisarDialogo(DIALOGOS.apertura, 'Apertura');
revisarDialogo(DECISION.cierre, 'Cierre');

const etapas = [...MISIONES, MISION_INGLES];
const ids = new Set();
for (const e of etapas) {
  if (ids.has(e.id)) errores.push(`id repetido: ${e.id}`);
  ids.add(e.id);
  revisarDialogo(e.dialogoInicio, `${e.id} inicio`);
  revisarDialogo(e.dialogoFinal, `${e.id} final`);
  if (!e.recompensa || !e.evidencia) errores.push(`${e.id}: falta recompensa o evidencia`);
  e.retos.forEach((reto, r) => reto.preguntas.forEach((p, j) => {
    const donde = `${e.id} reto ${r + 1} pregunta ${j + 1}`;
    if (!p.enunciado) errores.push(`${donde}: falta enunciado`);
    switch (p.tipo) {
      case 'opcion':
        if (p.opciones.filter(o => o.correcta).length !== 1) errores.push(`${donde}: debe tener exactamente una opción correcta`);
        break;
      case 'numero':
        if (typeof p.respuesta !== 'number') errores.push(`${donde}: la respuesta debe ser un número`);
        break;
      case 'numeros':
        if (!p.campos.every(c => typeof c.respuesta === 'number' && typeof c.tolerancia === 'number')) errores.push(`${donde}: campos sin respuesta o tolerancia`);
        break;
      case 'orden':
        if (p.elementos.length < 2 || new Set(p.elementos).size !== p.elementos.length) errores.push(`${donde}: elementos vacíos o repetidos`);
        break;
      case 'relacion':
        if (new Set(p.pares.map(x => x[1])).size !== p.pares.length) errores.push(`${donde}: significados repetidos`);
        break;
      case 'clasificar':
        if (!p.elementos.every(([, c]) => c >= 0 && c < p.categorias.length)) errores.push(`${donde}: categoría fuera de rango`);
        break;
      case 'codigo':
        if (!/^\d+$/.test(p.respuesta)) errores.push(`${donde}: el código debe tener solo dígitos`);
        break;
      default:
        errores.push(`${donde}: tipo desconocido «${p.tipo}»`);
    }
  }));
}

// Comprobación del cálculo de Física: a = F / m con los datos del informe.
const fisica = MISIONES.find(m => m.id === 'fisica');
const filas = fisica.retos[1].datos.tabla.filas;
fisica.retos[1].preguntas[0].campos.forEach((c, k) => {
  const [, masa, fuerza] = filas[k].map(x => parseFloat(x.replace(',', '.')));
  if (Math.abs(fuerza / masa - c.respuesta) > 0.001) errores.push(`Física ensayo ${k + 1}: ${fuerza}/${masa} ≠ ${c.respuesta}`);
});

if (!DECISION.alternativas.every(a => a.resolucion)) errores.push('Decisión: cada alternativa necesita una resolución');

if (errores.length) {
  console.error(`✗ ${errores.length} problema(s):\n- ${errores.join('\n- ')}`);
  process.exit(1);
}
const preguntas = etapas.reduce((n, e) => n + e.retos.reduce((m, r) => m + r.preguntas.length, 0), 0);
console.log(`✓ Contenido correcto: ${etapas.length} etapas, ${preguntas} preguntas.`);
