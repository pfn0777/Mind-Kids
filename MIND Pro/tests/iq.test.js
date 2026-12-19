'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const html = fs.readFileSync(path.join(__dirname, '..', 'iq_game.html'), 'utf8');
const m = html.match(/\/\* PURE_START[^*]*\*\/([\s\S]*?)\/\* PURE_END \*\//);
assert.ok(m, 'pure block markers present');
const api = new Function(m[1] + '; return { memoMs, IQ_MEMO_BASE_S, IQ_MEMO_PER_N_S };')();

test('memo constants', () => {
  assert.equal(api.IQ_MEMO_BASE_S, 2);
  assert.equal(api.IQ_MEMO_PER_N_S, 0.5);
});

test('memoMs values', () => {
  assert.equal(api.memoMs(3), 3500);
  assert.equal(api.memoMs(4), 4000);
  assert.equal(api.memoMs(10), 7000);
});

test('memoMs grows monotonically', () => {
  for (let n = 1; n < 30; n++) assert.ok(api.memoMs(n + 1) > api.memoMs(n));
});
