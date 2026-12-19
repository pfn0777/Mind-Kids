'use strict';
/* Validates MIND Pro/mind-pro-orbita.html (Orbita): inline script syntax, pure game logic evaluated with DOM stubs,
   adapt() bounds, file location. Plain Node, no deps. Run: node scripts/check-orbita.js */
const fs = require('fs'), path = require('path'), vm = require('vm');

const root = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8').replace(/\r\n/g, '\n');
const fails = [];
const ok = (c, msg) => { if (!c) fails.push(msg); };
const RUNS = 5000, LEVELS = Array.from({ length: 10 }, (_, i) => i + 1);
const SHARE = [0.3, 0.8], MEM = [3, 8], LVL = [1, 10], MAX_ANS = 99999, MIN_TYPE_N = 200, ADAPT_STREAK = 30;
const rnd = n => Math.floor(Math.random() * n), within = (v, [lo, hi]) => v >= lo && v <= hi;

const m = read('MIND Pro/mind-pro-orbita.html').match(/<\/section>\s*<script>([\s\S]*)<\/script>/);
if (!m) { console.error('FAIL: inline <script> not found in MIND Pro/mind-pro-orbita.html'); process.exit(1); }
const js = m[1];
try { new vm.Script(js); } catch (e) { fails.push('script syntax: ' + e.message); }
ok(!/Lm>=5/.test(js), 'hard-coded Lm>=5 left (use CFG.hideSumLvl)');
ok(read('.vercelignore').split('\n').includes('mind-pro-orbita.html') || fs.existsSync(path.join(root, 'MIND Pro', 'mind-pro-orbita.html')), 'Orbita must exist at MIND Pro/mind-pro-orbita.html (or be listed in .vercelignore)');
const land = js.match(/const LAND=matchMedia\('([^']+)'\)/);
ok(land && m.input.includes('@media ' + land[1] + '{'), 'landscape media query differs between CSS and JS (LAND)');

const slice = js.slice(js.indexOf("'use strict';"), js.indexOf('/* ================= holat'));
const adaptSrc = js.slice(js.indexOf('function adapt(c){'), js.indexOf('function sectorReport'));
let X = null;
try {
  const stubs = [{ addEventListener() {}, getElementById() { return null } }, { addEventListener() {}, Telegram: null }, { getItem() { return null }, setItem() {} }];
  X = new Function('document', 'window', 'localStorage', slice + adaptSrc + ';return{genSeries,makeRule,makeSignal,isTarget,CFG,data,adapt}')(...stubs);
} catch (e) { fails.push('logic slice failed to evaluate: ' + e.message); }

if (X) {
  const { genSeries, makeRule, makeSignal, isTarget, CFG, data, adapt } = X;
  ok(typeof CFG.hideSumLvl === 'number', 'CFG.hideSumLvl must be a number');
  for (const L of LEVELS) {
    let bad = 0, dup = 0, prev = makeRule(L, null);
    const byType = {};
    for (let i = 0; i < RUNS; i++) {
      const q = genSeries(L), r = makeRule(L, prev), t = byType[r.t] || (byType[r.t] = { n: 0, hit: 0 });
      if (q.shown.length !== 5 || !q.shown.every(x => Number.isInteger(x) && x >= 0) || !Number.isInteger(q.ans) || !within(q.ans, [1, MAX_ANS])) bad++;
      if (r.text === prev.text) dup++;
      prev = r; t.n++; if (isTarget(r, makeSignal(r))) t.hit++;
    }
    ok(!bad, `genSeries L${L}: ${bad}/${RUNS} series with bad shown terms or answer outside [1, ${MAX_ANS}]`);
    ok(!dup, `makeRule L${L}: ${dup} consecutive duplicate rule texts`);
    for (const [t, s] of Object.entries(byType)) ok(s.n < MIN_TYPE_N || within(s.hit / s.n, SHARE), `makeSignal L${L}/${t}: target share ${(s.hit / s.n).toFixed(2)} outside [${SHARE}]`);
  }
  const mk = good => ({ flight: { log: Array.from({ length: 6 }, (_, i) => ({ target: i % 2 === 0, responded: good === (i % 2 === 0) })), stray: good ? 0 : 6, collisions: good ? 0 : 9, completed: good ? 5 : 0, overshoot: good ? 0 : 5 }, mem: { correct: good ? 3 : 0, len: 3 }, logic: { ok: good } });
  const rndC = () => ({ flight: { log: Array.from({ length: rnd(8) }, () => ({ target: !!rnd(2), responded: !!rnd(2) })), stray: rnd(6), collisions: rnd(10), completed: rnd(5), overshoot: rnd(5) }, mem: { correct: rnd(4), len: 3 }, logic: { ok: !!rnd(2) } });
  for (const [tag, make, n] of [['perfect', () => mk(true), ADAPT_STREAK], ['bad', () => mk(false), ADAPT_STREAK], ['random', rndC, RUNS]]) {
    for (let i = 0; i < n; i++) {
      adapt(make());
      const L = data.levels;
      ok(within(L.memory, MEM), `adapt ${tag}#${i}: memory ${L.memory} outside [${MEM}]`);
      for (const k of ['flight', 'signal', 'math', 'logic']) ok(within(L[k], LVL), `adapt ${tag}#${i}: ${k} ${L[k]} outside [${LVL}]`);
    }
  }
}

if (fails.length) { fails.slice(0, 40).forEach(f => console.error('FAIL: ' + f)); console.error(`check-orbita: ${fails.length} failure(s)`); process.exit(1); }
console.log(`check-orbita: OK — script syntax, genSeries/makeRule/makeSignal x ${LEVELS.length} levels x ${RUNS} runs, adapt bounds, CFG.hideSumLvl, file location.`);
