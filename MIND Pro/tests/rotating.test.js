'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const html = fs.readFileSync(path.join(__dirname, '..', 'Aylanuvchi sonlar.html'), 'utf8');
const m = html.match(/\/\* PURE_START[^*]*\*\/([\s\S]*?)\/\* PURE_END \*\//);
assert.ok(m, 'pure block markers present');
const api = new Function(m[1] + '; return { levelCfg, layoutSlots, makeItems, clampDt, stepAngle, tickTime, penalize, hitRadius, nearest, RN_TOTAL_S, RN_PENALTY_S, RN_HIT_PX, RN_DT_MAX_S };')();

test('levelCfg: count, speed and time per level', () => {
  assert.deepStrictEqual(api.levelCfg(1), { n: 15, spd: 1 });
  assert.deepStrictEqual(api.levelCfg(2), { n: 20, spd: 1 });
  assert.deepStrictEqual(api.levelCfg(6), { n: 40, spd: 1 });
  assert.deepStrictEqual(api.levelCfg(7), { n: 40, spd: 1.25 });
  assert.deepStrictEqual(api.levelCfg(50), { n: 40, spd: 3 });
  assert.deepStrictEqual(api.levelCfg(1000), api.levelCfg(50));
});

test('levelCfg: speed never decreases, no per-level timer', () => {
  let prev = 0;
  for (let L = 1; L <= 40; L++) {
    const c = api.levelCfg(L);
    assert.strictEqual(c.timeS, undefined);
    assert.ok(c.spd >= prev);
    prev = c.spd;
  }
});

test('layoutSlots: ring counts sum to n for 15..40', () => {
  for (let n = 15; n <= 40; n++) {
    const l = api.layoutSlots(n);
    assert.strictEqual(l.counts.reduce((a, b) => a + b, 0), n, 'n=' + n);
    assert.strictEqual(l.counts.length, l.k);
    assert.strictEqual(l.radii.length, l.k);
    assert.ok(l.counts.every(c => c > 0));
    assert.ok(l.fs > 0);
  }
});

test('makeItems: numbers 1..n unique, neighbouring rings turn opposite ways', () => {
  for (const n of [15, 25, 40]) {
    const { items } = api.makeItems(n);
    assert.strictEqual(items.length, n);
    assert.deepStrictEqual(items.map(i => i.n).sort((a, b) => a - b), Array.from({ length: n }, (_, i) => i + 1));
    const byR = new Map();
    items.forEach(i => byR.set(i.r, i.w));
    const ws = Array.from(byR.values());
    for (let i = 1; i < ws.length; i++) assert.ok(ws[i] * ws[i - 1] < 0);
  }
});

test('nearest: inside / outside radius, closest wins, found items ignored', () => {
  const items = [
    { n: 1, x: 100, y: 100, found: false },
    { n: 2, x: 110, y: 100, found: false },
    { n: 3, x: 200, y: 200, found: false }
  ];
  assert.strictEqual(api.nearest(items, 100, 100, 22).n, 1);
  assert.strictEqual(api.nearest(items, 108, 100, 22).n, 2);
  assert.strictEqual(api.nearest(items, 122, 100, 22).n, 2);
  assert.strictEqual(api.nearest(items, 133, 100, 22), null);
  assert.strictEqual(api.nearest(items, 150, 150, 22), null);
  items[1].found = true;
  assert.strictEqual(api.nearest(items, 110, 100, 22).n, 1);
  items[0].found = true;
  assert.strictEqual(api.nearest(items, 110, 100, 22), null);
  assert.strictEqual(api.nearest([], 0, 0, 22), null);
});

test('hitRadius: at least 22 px (44 px target), grows with big glyphs', () => {
  assert.strictEqual(api.hitRadius(10), api.RN_HIT_PX);
  assert.ok(api.hitRadius(14) >= 22);
  assert.strictEqual(api.hitRadius(60), 30);
});

test('one shared 60 s timer; penalty is 3 s', () => {
  assert.strictEqual(api.RN_TOTAL_S, 60);
  assert.strictEqual(api.RN_PENALTY_S, 3);
  assert.strictEqual(api.penalize(api.RN_TOTAL_S), 57);
});

test('penalize / tickTime never go below 0', () => {
  assert.strictEqual(api.penalize(30), 30 - api.RN_PENALTY_S);
  assert.strictEqual(api.penalize(2), 0);
  assert.strictEqual(api.penalize(0), 0);
  assert.strictEqual(api.tickTime(1, 0.5), 0.5);
  assert.strictEqual(api.tickTime(0.1, 0.5), 0);
});

test('clampDt and stepAngle: no jumps when speed changes', () => {
  assert.strictEqual(api.clampDt(16), 0.016);
  assert.strictEqual(api.clampDt(5000), api.RN_DT_MAX_S);
  assert.strictEqual(api.clampDt(-5), 0);
  // same dt, different speed: the step is proportional to the speed, never a reset from t=0
  const a0 = 1.5, w = 0.2, dt = 0.016;
  const d1 = api.stepAngle(a0, w, 1, dt) - a0;
  const d3 = api.stepAngle(a0, w, 3, dt) - a0;
  assert.ok(Math.abs(d3 - 3 * d1) < 1e-12);
  assert.ok(Math.abs(d1) < 0.01);
});
