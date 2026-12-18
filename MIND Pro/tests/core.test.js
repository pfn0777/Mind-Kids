const test = require('node:test');
const assert = require('node:assert/strict');
const MPCore = require('../shared/core.js');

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

function fakeTimers() {
  let id = 0;
  const to = new Map(), iv = new Map();
  return {
    setTimeout: (fn) => { to.set(++id, fn); return id; },
    clearTimeout: (h) => { to.delete(h); },
    setInterval: (fn) => { iv.set(++id, fn); return id; },
    clearInterval: (h) => { iv.delete(h); },
    fireTimeouts: () => { const l = [...to.values()]; to.clear(); l.forEach((f) => f()); },
    fireIntervals: () => { [...iv.values()].forEach((f) => f()); },
    counts: () => ({ to: to.size, iv: iv.size })
  };
}

const PLACEHOLDER = /\{(\w+)\}/g;
const placeholders = (s) => (s.match(PLACEHOLDER) || []).sort().join(',');

test('I18N: key sets equal across uz/ru/en', () => {
  const uz = Object.keys(MPCore.I18N.uz).sort();
  assert.deepEqual(Object.keys(MPCore.I18N.ru).sort(), uz);
  assert.deepEqual(Object.keys(MPCore.I18N.en).sort(), uz);
  assert.ok(uz.length > 0);
});

test('I18N: placeholders match across languages, no empty strings', () => {
  for (const key of Object.keys(MPCore.I18N.uz)) {
    for (const l of ['uz', 'ru', 'en']) {
      const v = MPCore.I18N[l][key];
      assert.equal(typeof v, 'string', l + '.' + key);
      assert.ok(v.trim().length > 0, 'empty ' + l + '.' + key);
      assert.equal(placeholders(v), placeholders(MPCore.I18N.uz[key]), 'placeholder ' + l + '.' + key);
    }
  }
});

test('I18N: finished and timeUp are separate keys', () => {
  assert.notEqual(MPCore.I18N.uz.finished, MPCore.I18N.uz.timeUp);
  assert.notEqual(MPCore.I18N.en.finished, MPCore.I18N.en.timeUp);
});

test('T: params, uz fallback, key + warn', () => {
  const c = MPCore.create({ storage: memStore({ mp_lang: 'ru' }) });
  assert.equal(c.T('levelN', { n: 4 }), 'Уровень 4');
  assert.equal(c.T('levelN'), 'Уровень {n}');
  c.extend({ uz: { onlyUz: 'Faqat uz' } });
  assert.equal(c.T('onlyUz'), 'Faqat uz');
  const calls = captureWarn(() => {
    assert.equal(c.T('no.such.key'), 'no.such.key');
    c.T('no.such.key');
  });
  assert.equal(calls.length, 1);
});

test('setLang: rejects invalid, saves valid, notifies', () => {
  const st = memStore();
  const c = MPCore.create({ storage: st });
  const seen = [];
  const off = c.onLangChange((l) => seen.push(l));
  const calls = captureWarn(() => assert.equal(c.setLang('de'), false));
  assert.equal(calls.length, 1);
  assert.equal(st.m.mp_lang, undefined);
  assert.equal(c.setLang('en'), true);
  assert.equal(st.m.mp_lang, 'en');
  assert.equal(c.getLang(), 'en');
  off();
  c.setLang('ru');
  assert.deepEqual(seen, ['en']);
});

test('initial lang order: mp_lang > brain_lang > Telegram > uz', () => {
  const tg = { app: { initDataUnsafe: { user: { language_code: 'ru-RU' } } } };
  assert.equal(MPCore.create({ storage: memStore({ mp_lang: 'en', brain_lang: 'ru' }), tg }).getLang(), 'en');
  assert.equal(MPCore.create({ storage: memStore({ brain_lang: 'ru' }), tg: null }).getLang(), 'ru');
  assert.equal(MPCore.create({ storage: memStore({ brain_lang: 'xx' }), tg }).getLang(), 'ru');
  assert.equal(MPCore.create({ storage: memStore(), tg: null }).getLang(), 'uz');
  assert.equal(MPCore.create({ storage: memStore({ mp_lang: 'zz' }), tg: { app: { initDataUnsafe: {} } } }).getLang(), 'uz');
});

test('applyI18n: no DOM does not throw', () => {
  const c = MPCore.create({ storage: memStore(), doc: null });
  c.applyI18n();
  c.applyI18n(null);
});

test('applyI18n: fills data-i18n and data-i18n-aria', () => {
  const c = MPCore.create({ storage: memStore({ mp_lang: 'en' }), doc: null });
  const el = { attrs: { 'data-i18n': 'start' }, textContent: '', getAttribute(k) { return this.attrs[k]; }, setAttribute(k, v) { this.attrs[k] = v; } };
  const al = { attrs: { 'data-i18n-aria': 'close' }, getAttribute(k) { return this.attrs[k]; }, setAttribute(k, v) { this.attrs[k] = v; } };
  const root = { querySelectorAll: (sel) => (sel === '[data-i18n]' ? [el] : [al]) };
  c.applyI18n(root);
  assert.equal(el.textContent, 'Start');
  assert.equal(al.attrs['aria-label'], 'Close');
});

test('Lives: 3 losses -> over, never below 0, reset', () => {
  const l = MPCore.createLives();
  assert.equal(l.max, 3);
  assert.equal(l.lose(), false);
  assert.equal(l.lose(), false);
  assert.equal(l.isOver(), false);
  assert.equal(l.lose(), true);
  assert.equal(l.isOver(), true);
  l.lose();
  assert.equal(l.left, 0);
  l.reset();
  assert.equal(l.left, 3);
});

test('Levels: up every N correct, wrong resets streak only, stops at max', () => {
  const lv = MPCore.createLevels({ upEvery: 2, max: 3 });
  assert.equal(lv.level, 1);
  lv.onCorrect();
  assert.equal(lv.level, 1);
  lv.onWrong();
  lv.onCorrect();
  assert.equal(lv.level, 1);
  lv.onCorrect();
  assert.equal(lv.level, 2);
  lv.onWrong();
  assert.equal(lv.level, 2);
  for (let i = 0; i < 20; i++) lv.onCorrect();
  assert.equal(lv.level, 3);
  lv.reset();
  assert.equal(lv.level, 1);
});

test('lerp: bounds and clamping', () => {
  assert.equal(MPCore.lerp(10, 20, 1), 10);
  assert.equal(MPCore.lerp(10, 20, 10), 20);
  assert.equal(MPCore.lerp(10, 20, 5.5), 15);
  assert.equal(MPCore.lerp(10, 20, 99), 20);
  assert.equal(MPCore.lerp(10, 20, -5), 10);
  assert.equal(MPCore.lerp(5, 9, 3, 3, 3), 5);
});

test('Round: stale later/every never fire after next()', () => {
  const tm = fakeTimers();
  const r = MPCore.createRound(tm);
  const t1 = r.next();
  let fired = 0;
  r.later(10, () => fired++);
  r.every(10, () => fired++);
  assert.equal(r.alive(t1), true);
  const t2 = r.next();
  assert.equal(r.alive(t1), false);
  assert.equal(r.alive(t2), true);
  assert.deepEqual(tm.counts(), { to: 0, iv: 0 });
  tm.fireTimeouts();
  tm.fireIntervals();
  assert.equal(fired, 0);
  r.later(10, () => fired++);
  tm.fireTimeouts();
  assert.equal(fired, 1);
});

test('Round: works with real timers', async () => {
  const r = MPCore.createRound();
  r.next();
  let fired = 0;
  r.later(5, () => fired++);
  r.next();
  await new Promise((res) => setTimeout(res, 30));
  assert.equal(fired, 0);
});

test('buildResult: accuracy and total=0', () => {
  const c = MPCore.create({ scoreManager: null });
  const calls = captureWarn(() => {
    const r = c.buildResult({ gameId: 'math_game', score: 5, level: 2, correct: 2, total: 3 });
    assert.equal(r.accuracy, 67);
    assert.equal(c.buildResult({ gameId: 'math_game', score: 0, correct: 0, total: 0 }).accuracy, 0);
  });
  assert.ok(calls.length >= 1);
});

test('buildResult: ScoreManager best/isNewBest/streak', () => {
  const sm = { record: (id, s) => ({ best: s, isNewBest: true, streak: 4 }) };
  const r = MPCore.buildResult({ gameId: 'iq_game', score: 9, level: 1, correct: 9, total: 10, extra: { a: 1 } }, { scoreManager: sm });
  assert.equal(r.best, 9);
  assert.equal(r.isNewBest, true);
  assert.equal(r.streak, 4);
  assert.deepEqual(r.extra, { a: 1 });
  assert.equal(r.accuracy, 90);
});

test('buildResult: no ScoreManager -> null/false/0', () => {
  const c = MPCore.create({ scoreManager: null });
  captureWarn(() => {
    const r = c.buildResult({ gameId: 'x', score: 1, correct: 1, total: 1 });
    assert.equal(r.best, null);
    assert.equal(r.isNewBest, false);
    assert.equal(r.streak, 0);
  });
});

test('visibility: no document -> no-op unsubscribe', () => {
  const c = MPCore.create({ doc: null });
  const off = c.onVisibilityPause({ pause() {}, resume() {} });
  assert.equal(typeof off, 'function');
  off();
});

test('visibility: hidden -> pause, visible -> resume, unsubscribe', () => {
  let handler = null;
  const doc = {
    hidden: false,
    addEventListener: (ev, fn) => { handler = fn; },
    removeEventListener: () => { handler = null; }
  };
  const c = MPCore.create({ doc });
  const log = [];
  const off = c.onVisibilityPause({ pause: () => log.push('p'), resume: () => log.push('r') });
  doc.hidden = true; handler();
  doc.hidden = false; handler();
  assert.deepEqual(log, ['p', 'r']);
  off();
  assert.equal(handler, null);
});
