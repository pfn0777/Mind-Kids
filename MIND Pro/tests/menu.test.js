'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const DIR = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(DIR, 'index.html'), 'utf8');
const SM = require(path.join(DIR, 'shared', 'scoreManager.js'));

const hrefs = [...html.matchAll(/href(?:="|: ')([^"'#][^"']*\.html)["']/g)].map(m => decodeURIComponent(m[1]));

test('menu: every linked html file exists', () => {
  assert.ok(hrefs.length >= 7, 'at least 7 links');
  for (const h of hrefs) assert.ok(fs.existsSync(path.join(DIR, h)), `missing file ${h}`);
});

test('menu: every ScoreManager game file is linked', () => {
  const games = (SM.GAMES || (SM.default && SM.default.GAMES));
  assert.ok(games, 'ScoreManager.GAMES exported');
  for (const [id, g] of Object.entries(games)) assert.ok(hrefs.includes(g.file), `${id} (${g.file}) not linked`);
});

test('menu: orbita is linked last', () => {
  assert.strictEqual(hrefs[hrefs.length - 1], 'mind-pro-orbita.html');
});

test('menu: no hex colours outside sprite refs', () => {
  const stripped = html.replace(/href="#[^"]*"/g, '').replace(/id="#?[^"]*"/g, '');
  const found = stripped.match(/#[0-9a-fA-F]{3,8}\b/g);
  assert.strictEqual(found, null, `hex colours: ${found}`);
});
