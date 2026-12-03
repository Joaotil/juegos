/* Prueba automática: juega el escape room completo de principio a fin.
   Uso:  node tests/recorrido.js [carpeta-capturas] [ancho] [alto]
   Requiere Playwright (npm i playwright). Falla si hay errores de consola
   o si el juego no llega a la pantalla de resultados. */
const { chromium } = require('playwright');
const path = require('path');
const assert = require('assert');

const OUT = process.argv[2] || path.join(__dirname, 'capturas');
const W = +(process.argv[3] || 1440), H = +(process.argv[4] || 900);
const URL = 'file://' + path.join(__dirname, '..', 'index.html');

(async () => {
  require('fs').mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: W, height: H }, reducedMotion: process.env.MOTION ? 'no-preference' : 'reduce' });
  const errors = [];
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', e => errors.push(String(e)));
  await page.goto(URL);
  await page.waitForSelector('.card--welcome');
  await page.screenshot({ path: `${OUT}/00-bienvenida.png` });
  await page.fill('.team input', 'Equipo de prueba');
  await page.click('[data-act="new"]');

  const shots = new Set();
  const snap = async name => { if (!shots.has(name)) { shots.add(name); await page.screenshot({ path: `${OUT}/${String(shots.size).padStart(2, '0')}-${name}.png` }); } };

  for (let guard = 0; guard < 600; guard++) {
    await page.waitForTimeout(120);
    if (await page.$('.card--results')) break;
    if (await page.isVisible('#dialogue.is-open')) { await snap('dialogo'); await page.click('.dlg-next'); continue; }
    if (await page.$('.reward.is-in')) { await snap('recompensa'); await page.click('.reward button'); continue; }
    const card = await page.$('#stage .card:not(.is-leaving):not(.is-solved)');
    if (!card) continue;
    const cls = await card.getAttribute('class');
    const type = [...cls.matchAll(/card--(\w+)/g)].pop()?.[1];
    await page.waitForTimeout(250);
    if (type === 'map') { await snap('mapa'); await page.click('.card--map .go'); continue; }
    await snap(type);
    if (type === 'acta') {
      await page.evaluate(() => {
        const fair = GAME_DATA.finale.acta.fair;
        document.querySelectorAll('.crit').forEach(l => { if (fair.includes(l.textContent.trim())) l.querySelector('input').checked = true; });
      });
      await page.fill('.just textarea', 'Elegimos criterios que consideran la necesidad real de cada familia y la convivencia.');
      await page.click('.acta-check');
      await page.waitForSelector('.btn--sign:not([hidden])');
      const b = await page.$('.btn--sign'); const box = await b.boundingBox();
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      await page.mouse.down(); await page.waitForTimeout(1700); await page.mouse.up();
      await page.waitForSelector('.card.is-solved');
      continue;
    }
    // Resuelve el reto dentro de la página usando los datos del juego
    await page.evaluate(async type => {
      const s = Game.state, D = GAME_DATA;
      const step = s.phase === 'mission' ? D.missions[s.mission].steps[s.step] : null;
      const sleep = ms => new Promise(r => setTimeout(r, ms));
      const click = el => el.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      const card = document.querySelector('#stage .card:not(.is-leaving)');
      const check = () => card.querySelector('.check-btn')?.click();
      if (type === 'choice' || type === 'case') {
        for (const stage of card.querySelectorAll('.case-stage, .card-body')) {
          for (const o of stage.querySelectorAll('.option')) {
            if (card.classList.contains('is-solved')) return;
            if (o.disabled) continue;
            o.click(); await sleep(60);
            if (o.classList.contains('is-correct')) break;
          }
          if (type === 'choice') break;
        }
      } else if (type === 'match') {
        step.pairs.forEach((_, i) => { card.querySelector(`.m-left [data-i="${i}"]`).click(); card.querySelector(`.m-right [data-i="${i}"]`).click(); });
        check();
      } else if (type === 'order') {
        for (let t = 0; t < step.items.length; t++) {
          for (;;) {
            const lis = [...card.querySelectorAll('.order li')];
            const pos = lis.findIndex(li => li.dataset.t === step.items[t]);
            if (pos <= t) break;
            card.querySelector(`[data-up="${pos}"]`).click();
          }
        }
        check();
      } else if (type === 'sort') {
        for (let b = 0; b < step.bins.length; b++) {
          step.items.forEach((it, i) => { if (it.bin === b) card.querySelector(`.pool .chip[data-i="${i}"]`)?.click(); });
          card.querySelector(`[data-bin="${b}"] .bin-head`).click();
        }
        check();
      } else if (type === 'fill') {
        const answers = step.parts.filter(p => typeof p === 'object').map(p => p.answer);
        answers.forEach((a, k) => {
          card.querySelector(`.blank[data-b="${k}"]`).click();
          [...card.querySelectorAll('.bank .chip')].find(c => c.textContent === a && !c.disabled).click();
        });
        check();
      } else if (type === 'hotspots') {
        for (const h of document.querySelectorAll('.scene-layer:last-child .hot.is-active')) { click(h); await sleep(80); }
      } else if (type === 'numeric') {
        card.querySelectorAll('input').forEach((inp, i) => { inp.value = String(step.problems[i].answer).replace('.', ','); inp.dispatchEvent(new Event('input')); });
        check();
      } else if (type === 'cart') {
        const r = card.querySelector('#force'); r.value = step.m * step.targetA; r.dispatchEvent(new Event('input'));
        card.querySelector('.sim-go').click();
      } else if (type === 'turns') {
        const total = step.families.reduce((a, f) => a + f.area, 0);
        step.families.forEach((f, i) => {
          let diff = (f.area / total * step.totalMinutes - step.start) / step.step;
          while (diff > 0) { card.querySelector(`[data-inc="${i}"]`).click(); diff--; }
          while (diff < 0) { card.querySelector(`[data-dec="${i}"]`).click(); diff++; }
        });
        check();
      } else if (type === 'gates') {
        for (const r of step.rounds) {
          r.targets.forEach(t => click(card.querySelector(`.g-gate[data-g="${t}"]`)));
          card.querySelector('.g-go').click();
          await sleep(100);
          for (let k = 0; k < 100 && card.classList.contains('is-busy'); k++) await sleep(100);
        }
      } else if (type === 'memory') {
        const mems = [...card.querySelectorAll('.mem')];
        const front = m => m.querySelector('.mem-front').textContent;
        for (const [a, b] of step.pairs) {
          mems.find(m => front(m) === a).click(); await sleep(30);
          mems.find(m => front(m) === b).click(); await sleep(60);
        }
      } else if (type === 'matrix') {
        const totals = step.solutions.map(x => x.scores.reduce((a, b) => a + b, 0));
        card.querySelectorAll('tfoot input').forEach((inp, i) => inp.value = totals[i]);
        card.querySelector(`.mx-pick[data-s="${totals.indexOf(Math.max(...totals))}"]`).click();
        check();
      }
    }, type);
  }

  await page.waitForSelector('.card--results', { timeout: 5000 });
  await page.waitForTimeout(600);
  await page.screenshot({ path: `${OUT}/99-resultados.png` });
  const st = await page.evaluate(() => Game.state);
  console.log(`Fase: ${st.phase} · puntos ${st.score}/${st.maxScore} · llaves ${st.keys.join(', ')} · errores consola: ${errors.length}`);
  assert.strictEqual(st.phase, 'done');
  assert.strictEqual(st.keys.length, 5);
  assert.ok(st.acta.criteria.length >= 4, 'acta firmada');

  // Guardado: al recargar, la bienvenida ofrece continuar
  await page.reload();
  await page.waitForSelector('[data-act="continue"]');
  assert.deepStrictEqual(errors, [], 'errores de consola:\n' + errors.join('\n'));
  console.log('OK: recorrido completo sin errores.');
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
