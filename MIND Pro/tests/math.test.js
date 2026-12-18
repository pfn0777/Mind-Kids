'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const html = fs.readFileSync(path.join(__dirname, '..', 'math_game.html'), 'utf8');
const m = html.match(/\/\* PURE_START[^*]*\*\/([\s\S]*?)\/\* PURE_END \*\//);
assert.ok(m, 'pure block markers present');
const consts = `const MS=1000, NUM_MIN=1, NUM_MAX=9, CHOICE_COUNT=4, WRONG_COUNT=3, PICK_TRIES=200, MATH_ANSWER_BASE_S=4, MATH_ANSWER_PER_NUM_S=0.5;`;
const api = new Function(consts + m[1] + '; return { makeSequence, sumOf, buildChoices, answerTimeMs };')();

const MAX_N = 20, SAMPLES = 500;

test('answerTimeMs: n=2 is 5000 ms', () => {
  assert.strictEqual(api.answerTimeMs(2), 5000);
  assert.strictEqual(api.answerTimeMs(10), 9000);
});

test('makeSequence: length n, numbers 1..9', () => {
  for (let n = 2; n <= MAX_N; n++) {
    const s = api.makeSequence(n);
    assert.strictEqual(s.length, n);
    assert.ok(s.every(v => Number.isInteger(v) && v >= 1 && v <= 9));
  }
});

test('buildChoices: 4 unique positive options with exactly one correct', () => {
  for (let n = 2; n <= MAX_N; n++) {
    for (let i = 0; i < SAMPLES; i++) {
      const seq = api.makeSequence(n);
      const correct = api.sumOf(seq);
      const ch = api.buildChoices(correct, seq);
      assert.strictEqual(ch.length, 4);
      assert.strictEqual(new Set(ch).size, 4);
      assert.ok(ch.every(v => Number.isInteger(v) && v > 0));
      assert.strictEqual(ch.filter(v => v === correct).length, 1);
    }
  }
});

test('buildChoices: wrong values are not always +-1', () => {
  let far = 0;
  for (let i = 0; i < SAMPLES; i++) {
    const seq = api.makeSequence(8);
    const c = api.sumOf(seq);
    if (api.buildChoices(c, seq).some(v => Math.abs(v - c) > 2)) far++;
  }
  assert.ok(far > SAMPLES / 2);
});
