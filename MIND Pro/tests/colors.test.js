'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const html = fs.readFileSync(path.join(__dirname, '..', 'colors_game.html'), 'utf8');
const m = html.match(/\/\* PURE_START[^*]*\*\/([\s\S]*?)\/\* PURE_END \*\//);
assert.ok(m, 'pure block markers present');
const consts = `const MS=1000, CHOICE_COUNT=4, COLOR_KEYS=['red','blue','green','yellow','purple','orange'], LEVEL_MAX=7, LEVEL_EVERY=5, TIME_BASE_S=5, TIME_STEP_S=0.5, MEANING_AFTER=15, MEANING_P=0.3, CONGRUENT_P=0.25;`;
const api = new Function(consts + m[1] + '; return { makeQuestion, confuseInk, levelFor, timeMs, pickRule };')();

const SAMPLES = 5000;

test('timeMs: auto-speedup 5000 -> 2000 ms', () => {
  assert.strictEqual(api.timeMs(0), 5000);
  assert.strictEqual(api.timeMs(4), 5000);
  assert.strictEqual(api.timeMs(5), 4500);
  assert.strictEqual(api.timeMs(30), 2000);
  assert.strictEqual(api.timeMs(100), 2000);
  assert.strictEqual(api.levelFor(100), 7);
});

for (const correct of [0, 20]) {
  test(`makeQuestion (correct=${correct}): 4 unique options, exactly one correct, both rules`, () => {
    let prev = null;
    for (let i = 0; i < SAMPLES; i++) {
      const q = api.makeQuestion(correct, prev);
      prev = q.word;
      assert.strictEqual(q.options.length, 4);
      assert.strictEqual(new Set(q.options).size, 4);
      assert.strictEqual(q.options.filter(k => k === q.answer).length, 1);
      assert.strictEqual(q.answer, q.rule === 'meaning' ? q.word : q.ink);
    }
  });
}

test('incongruent: word meaning and ink are both among the options', () => {
  let n = 0;
  for (let i = 0; i < SAMPLES; i++) {
    const q = api.makeQuestion(20, null);
    if (q.word === q.ink) continue;
    n++;
    assert.ok(q.options.includes(q.word) && q.options.includes(q.ink));
  }
  assert.ok(n > 0);
});

test('congruent share is about 25%', () => {
  let cong = 0;
  for (let i = 0; i < SAMPLES; i++) { const q = api.makeQuestion(0, null); if (q.word === q.ink) cong++; }
  const share = cong / SAMPLES;
  assert.ok(share >= 0.2 && share <= 0.3, 'share ' + share);
});

test('meaning rule: none before 15 correct, ~30% from 15', () => {
  for (let i = 0; i < SAMPLES; i++) assert.strictEqual(api.makeQuestion(14, null).rule, 'ink');
  let meaning = 0;
  for (let i = 0; i < SAMPLES; i++) if (api.makeQuestion(15, null).rule === 'meaning') meaning++;
  const share = meaning / SAMPLES;
  assert.ok(share >= 0.25 && share <= 0.35, 'share ' + share);
});

test('no two consecutive questions share the same word', () => {
  let prev = null;
  for (let i = 0; i < SAMPLES; i++) {
    const q = api.makeQuestion(i % 40, prev);
    assert.notStrictEqual(q.word, prev);
    prev = q.word;
  }
});

test('confuseInk: never the key itself, always a palette colour', () => {
  for (const k of ['red', 'blue', 'green', 'yellow', 'purple', 'orange']) {
    for (let i = 0; i < 200; i++) {
      const c = api.confuseInk(k);
      assert.notStrictEqual(c, k);
      assert.ok(['red', 'blue', 'green', 'yellow', 'purple', 'orange'].includes(c));
    }
  }
});
