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
      case 'limpiar':
        if (!p.obstaculos.length || !p.obstaculos.every(o => ['piedra', 'rama', 'lodo', 'maleza'].includes(o.forma) && o.titulo && o.texto)) errores.push(`${donde}: obstáculos incompletos`);
        break;
      case 'pendiente':
      case 'altitud':
        if (!(p.rango[0] >= p.min && p.rango[1] <= p.max && p.rango[0] < p.rango[1])) errores.push(`${donde}: rango fuera de los límites`);
        if (p.inicial >= p.rango[0] && p.inicial <= p.rango[1]) errores.push(`${donde}: el valor inicial ya es correcto`);
        break;
      case 'laboratorio':
        if (!p.ensayos.every(e => e.galones > 0 && e.fuerza > 0)) errores.push(`${donde}: ensayos incompletos`);
        break;
      case 'tanque':
        if (p.respuesta % p.paso || p.respuesta > p.capacidad || p.inicial === p.respuesta) errores.push(`${donde}: respuesta inalcanzable o igual al valor inicial`);
        break;
      case 'dividir': {
        const ideal = p.largo / (p.inicial.length + 1);
        if (!Number.isInteger(ideal)) errores.push(`${donde}: el largo no se divide en partes enteras`);
        break;
      }
      case 'canal': {
        const n = p.piezas.length, m = p.piezas[0].length;
        const conexiones = (t, g) => t === 'I' ? (g % 2 ? ['N', 'S'] : ['O', 'E']) : t === 'L' ? [['N', 'E'], ['E', 'S'], ['S', 'O'], ['O', 'N']][g % 4] : [];
        const LADOS = { N: [-1, 0], S: [1, 0], E: [0, 1], O: [0, -1] }, OP = { N: 'S', S: 'N', E: 'O', O: 'E' };
        const dfs = (f, c, entra, vis) => {
          if (f < 0 || c < 0 || f >= n || c >= m || vis.has(f + ',' + c)) return false;
          for (let g = 0; g < 4; g++) {
            const con = conexiones(p.piezas[f][c], g);
            if (!con.includes(entra)) continue;
            const sale = con.find(d => d !== entra);
            if (f === p.fin[0] && c === p.fin[1] && sale === p.salida) return true;
            vis.add(f + ',' + c);
            if (dfs(f + LADOS[sale][0], c + LADOS[sale][1], OP[sale], vis)) return true;
            vis.delete(f + ',' + c);
          }
          return false;
        };
        if (!dfs(p.inicio[0], p.inicio[1], p.entrada, new Set())) errores.push(`${donde}: el canal no tiene solución`);
        if (p.giros.length !== n || p.giros.some(f => f.length !== m)) errores.push(`${donde}: «giros» no coincide con «piezas»`);
        break;
      }
      case 'memorama':
        if (p.pares.length < 2 || new Set(p.pares.flat()).size !== p.pares.length * 2) errores.push(`${donde}: cartas repetidas o insuficientes`);
        break;
      case 'rapido':
        if (!p.elementos.every(([, c]) => c === 0 || c === 1)) errores.push(`${donde}: cada carta debe ir a la cesta 0 o 1`);
        break;
      case 'reservorio': {
        const rango = ([a, b, s]) => Array.from({ length: Math.round((b - a) / s) + 1 }, (_, k) => a + k * s);
        const posible = rango(p.medidas.largo).some(l => rango(p.medidas.ancho).some(a => rango(p.medidas.alto).some(h => Math.abs(l * a * h * 1000 - p.objetivo) < 1e-6)));
        if (!posible) errores.push(`${donde}: ninguna combinación de medidas alcanza el objetivo`);
        if (p.formulas.filter(o => o.correcta).length !== 1 || p.factores.filter(o => o.correcta).length !== 1) errores.push(`${donde}: debe haber una fórmula y un factor correctos`);
        break;
      }
      case 'relampago':
        if (!p.preguntas.every(q => q.opciones.filter(o => o.correcta).length === 1)) errores.push(`${donde}: cada pregunta necesita una opción correcta`);
        break;
      case 'prediccion':
        if (Math.abs(p.escena.inicial + p.escena.cambio * p.escena.veces - p.respuesta) > (p.tolerancia || 0)) errores.push(`${donde}: la animación del tanque no termina en la respuesta`);
        break;
      default:
        errores.push(`${donde}: tipo desconocido «${p.tipo}»`);
    }
  }));
}

// Comprobación del cálculo de Física: a = F / m con los datos del laboratorio.
const preguntasFisica = MISIONES.find(m => m.id === 'fisica').retos[1].preguntas;
const lab = preguntasFisica.find(p => p.tipo === 'laboratorio');
preguntasFisica.find(p => p.tipo === 'numeros').campos.forEach((c, k) => {
  const { galones, fuerza } = lab.ensayos[k];
  const a = fuerza / (galones * lab.masaGalon);
  if (Math.abs(a - c.respuesta) > 0.001) errores.push(`Física ensayo ${k + 1}: ${fuerza}/${galones * lab.masaGalon} ≠ ${c.respuesta}`);
});

if (!DECISION.alternativas.every(a => a.resolucion)) errores.push('Decisión: cada alternativa necesita una resolución');

if (errores.length) {
  console.error(`✗ ${errores.length} problema(s):\n- ${errores.join('\n- ')}`);
  process.exit(1);
}
const preguntas = etapas.reduce((n, e) => n + e.retos.reduce((m, r) => m + r.preguntas.length, 0), 0);
console.log(`✓ Contenido correcto: ${etapas.length} etapas, ${preguntas} preguntas.`);
