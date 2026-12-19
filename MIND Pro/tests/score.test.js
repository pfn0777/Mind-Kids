const test = require('node:test');
const assert = require('node:assert');
const ScoreManager = require('../shared/scoreManager.js');

function memStore(seed) {
  const m = Object.assign({}, seed || {});
  return {
    m,
    getItem: (k) => (k in m ? m[k] : null),
    setItem: (k, v) => { m[k] = String(v); }
  };
}

function captureWarn(fn) {
  const orig = console.warn;
  const calls = [];
  console.warn = (...a) => calls.push(a);
  try { fn(); } finally { console.warn = orig; }
  return calls;
}

test('record stores a new best', () => {
  const sm = ScoreManager.create(memStore());
  const r = sm.record('colors_game', 10);
  assert.strictEqual(r.isNewBest, true);
  assert.strictEqual(r.best, 10);
  assert.strictEqual(sm.best('colors_game'), 10);
});

test('smaller score does not break the record', () => {
  const sm = ScoreManager.create(memStore());
  sm.record('math_game', 20);
  const r = sm.record('math_game', 5);
  assert.strictEqual(r.isNewBest, false);
  assert.strictEqual(r.best, 20);
  assert.strictEqual(sm.best('math_game'), 20);
});

test('best() for unknown game returns null without throwing', () => {
  const sm = ScoreManager.create(memStore());
  assert.strictEqual(sm.best('no_such_game'), null);
  assert.strictEqual(sm.bestFmt('no_such_game'), '—');
});

test('bestFmt formats the best value', () => {
  const sm = ScoreManager.create(memStore());
  assert.strictEqual(sm.bestFmt('iq_game'), '—');
  sm.record('iq_game', 7);
  assert.strictEqual(sm.bestFmt('iq_game'), '7');
});

test('GAMES lists only MIND Pro games', () => {
  assert.deepStrictEqual(
    Object.keys(ScoreManager.GAMES).sort(),
    ['colors_game', 'fly_game', 'iq_game', 'math_game', 'mental_math', 'rotating_60', 'rotating_numbers']
  );
});

test('record does not throw when storage throws, and warns', () => {
  const bad = {
    getItem() { throw new Error('denied'); },
    setItem() { throw new Error('quota'); }
  };
  const sm = ScoreManager.create(bad);
  let r;
  const calls = captureWarn(() => { r = sm.record('fly_game', 3); });
  assert.ok(r && typeof r.isNewBest === 'boolean');
  assert.ok(calls.length > 0);
  assert.ok(String(calls[0][0]).includes('[mindpro]'));
});

test('corrupted JSON in storage does not throw', () => {
  const sm = ScoreManager.create(memStore({ mp_scores: '{not json', mp_streak: '][' }));
  let r;
  const calls = captureWarn(() => { r = sm.record('mental_math', 4); });
  assert.strictEqual(r.isNewBest, true);
  assert.ok(calls.length > 0);
  assert.strictEqual(sm.best('mental_math'), 4);
});

test('getStreak: 0 initially, 1 after first record, playedToday', () => {
  const sm = ScoreManager.create(memStore());
  assert.strictEqual(sm.getStreak().count, 0);
  sm.record('colors_game', 1);
  const st = sm.getStreak();
  assert.strictEqual(st.count, 1);
  assert.strictEqual(st.playedToday, true);
});

test('getStreak continues from yesterday and resets after a gap', () => {
  const d = (n) => {
    const x = new Date(Date.now() - n * 86400000);
    return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0');
  };
  const sm = ScoreManager.create(memStore({ mp_streak: JSON.stringify({ count: 3, last: d(1) }) }));
  assert.strictEqual(sm.getStreak().count, 3);
  assert.strictEqual(sm.record('colors_game', 1).streak, 4);
  const old = ScoreManager.create(memStore({ mp_streak: JSON.stringify({ count: 9, last: d(5) }) }));
  assert.strictEqual(old.getStreak().count, 0);
});

test('migrate imports legacy keys once and keeps them', () => {
  const store = memStore({ colors_best: '12' });
  const sm = ScoreManager.create(store);
  assert.strictEqual(sm.best('colors_game'), 12);
  assert.strictEqual(store.m.colors_best, '12');
  assert.strictEqual(store.m.mp_migrated, '1');
});

test('non-numeric score is ignored', () => {
  const sm = ScoreManager.create(memStore());
  const r = sm.record('colors_game', 'abc');
  assert.strictEqual(r.isNewBest, false);
  assert.strictEqual(sm.best('colors_game'), null);
});
