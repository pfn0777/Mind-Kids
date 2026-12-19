'use strict';
/* Validates Orbita sound (MIND Pro/mind-pro-orbita.html, Phase 2a/2b-1): S1 static rules, SFX/echo validation and the Snd engine
   run against a fake AudioContext and a fake clock. Plain Node, no deps. Run: node scripts/check-orbita-audio.js */
const fs = require('fs'), path = require('path'), { isDeepStrictEqual } = require('util'), fails = [], warns = [], ok = (c, msg) => { if (!c) fails.push(msg); };
const html = fs.readFileSync(path.join(__dirname, '..', 'MIND Pro', 'mind-pro-orbita.html'), 'utf8').replace(/\r\n/g, '\n'), m = html.match(/<\/section>\s*<script>([\s\S]*)<\/script>/);
if (!m) { console.error('FAIL: inline <script> not found in MIND Pro/mind-pro-orbita.html'); process.exit(1); }
const js = m[1], slice = js.slice(js.indexOf("'use strict';"), js.indexOf('/* ================= holat')), board = fs.readFileSync(path.join(__dirname, 'sfx-board.html'), 'utf8');
const UI_IDS = ['click', 'pause', 'resume'], CLICK_TAPS = ['startBtn', 'goFly', 'nextSec', 'homeBtn', 'againBtn', 'menuBtn', 'quitBtn', 'yesQuit', 'noQuit'], SILENT_TAPS = ['pauseBtn', 'resumeBtn', 'bS'];
const UNLOCK_EVENTS = ['pointerdown', 'pointerup', 'touchend', 'keydown', 'click'], EXPECTED_WARN = /^snd (load|save)|^snd: unknown id/, NOISE_TYPES = ['lowpass', 'bandpass', 'highpass'];
const WIRED_IDS = 'codeTick,key,lock,orbNeg,orbPos,pause,resume', PLAY_CALLS = 11, FB_MAX = .9, VOL_MAX = .22, AST_VOL_MAX = .35;
const S1_FIXED = { codeTick: { n: [{ f: 440, d: .05, vol: .06 }] }, key: { n: [{ f: 620, d: .04, vol: .08 }] }, click: { ui: 1, n: [{ f: 560, d: .06, vol: .1 }] }, cd: { n: [{ f: 440, d: .08, vol: .12 }] } };
class FakeCtx {
  constructor() { FakeCtx.made++; this.state = 'suspended'; this.currentTime = 0; this.sampleRate = 8000; this.destination = {}; this.calls = []; }
  node(kind) {
    FakeCtx.nodes++; FakeCtx.kinds[kind] = (FakeCtx.kinds[kind] || 0) + 1; const fin = (...a) => a.forEach(v => { if (!Number.isFinite(v)) throw new RangeError('non-finite audio value'); });
    const p = () => ({ value: 0, ramps: [], setValueAtTime: fin, linearRampToValueAtTime: fin, exponentialRampToValueAtTime(v, t) { fin(v, t); if (v <= 0) throw new RangeError('exp ramp to <= 0'); this.ramps.push(v); } });
    const n = { kind, to: [], connect(d) { if (!d) throw new TypeError('connect to nothing'); this.to.push(d); }, start: fin, stop: fin, gain: p(), frequency: p(), detune: p(), Q: p(), delayTime: p() };
    FakeCtx.all.push(n); return n;
  }
  createDelay(max) { const n = this.node('delay'); n.max = max; return n; }
  createBuffer(_c, n) { return { getChannelData: () => new Float32Array(n) }; }
  resume() { this.state = 'running'; this.calls.push('resume'); return Promise.resolve(); }
  suspend() { this.state = 'suspended'; this.calls.push('suspend'); return Promise.resolve(); }
}
[['Oscillator', 'osc'], ['Gain', 'gain'], ['BufferSource', 'src'], ['BiquadFilter', 'filter'], ['DynamicsCompressor', 'comp']].forEach(([k, kind]) => { FakeCtx.prototype['create' + k] = function () { return this.node(kind); }; });
const boot = stored => {
  FakeCtx.made = FakeCtx.nodes = 0; FakeCtx.kinds = {}; FakeCtx.all = [];
  const bad = () => { if (stored instanceof Error) throw stored; };
  const ls = { v: stored, writes: [], getItem() { bad(); return this.v; }, setItem(k, v) { bad(); this.writes.push(k); this.v = v; } }, reg = {};
  const doc = { addEventListener(ev, fn, o) { (reg[ev] = reg[ev] || []).push({ fn, o }); }, getElementById() { return null; } };
  const X = new Function('document', 'window', 'localStorage', slice + ';return{Snd,SFX,CFG}')(doc, { addEventListener() {}, AudioContext: FakeCtx }, ls);
  let t = 1000; X.Snd.now = () => t; X.Snd.log = []; X.ls = ls; X.reg = reg; X.tick = ms => { t += ms; };
  X.gap = () => { t += 1000; if (X.Snd.ctx) X.Snd.ctx.currentTime += 10; };
  return X;
};
/* ---- static rules (S1) ---- */
const tapDef = (js.match(/function tap\(el,fn,snd\)\{[^\n]*\}\n/) || [''])[0], rest = js.replace(tapDef, '');
ok((tapDef.match(/Snd\.play\(snd\)/g) || []).length === 2, 'tap(el,fn,snd) must call Snd.play(snd) exactly twice (pointerdown + click paths)');
let X = boot(null), S = X.Snd;
const { SFX, CFG } = X, A = CFG.audio, used = [];
for (const [, a] of rest.matchAll(/Snd\.play\(([^)]*)\)/g)) {
  const l = a.match(/^'(\w+)'$/), c = a.match(/^[\w.]+[<>=!]+\w+\?'(\w+)':'(\w+)'$/);
  if (l) used.push(l[1]); else if (c) used.push(c[1], c[2]); else fails.push(`Snd.play argument must be a literal id or cond?'a':'b': Snd.play(${a})`);
}
const tapArg = n => ((js.match(new RegExp("tap\\(\\$\\('" + n + "'\\),([^;\\n]*)\\)")) || [])[1] || '');
CLICK_TAPS.forEach(n => ok(/,'click'$/.test(tapArg(n)), `tap(#${n}) must pass 'click' as 3rd argument`));
SILENT_TAPS.forEach(n => ok(tapArg(n) && !/,'\w+'$/.test(tapArg(n)), `tap(#${n}) must stay silent`));
used.forEach(id => ok(id in SFX, `Snd.play('${id}') has no SFX entry`));
ok((js.match(/Snd\.play\(/g) || []).length === PLAY_CALLS && [...new Set(used)].sort().join() === WIRED_IDS, `Snd.play call sites must stay as in 2a: ${PLAY_CALLS} calls, ids ${WIRED_IDS} (2b-2 wires more)`);
ok((rest.match(/Snd\.play\('codeTick'\)/g) || []).length === 1, "Snd.play('codeTick') must have exactly one call site");
ok((rest.match(/Snd\.play\('key'\)/g) || []).length === 4, "Snd.play('key') must be in exactly 4 closures (add, del, ok, key)");
ok(/function collect\(o\)\{\n Snd\.play\(o\.v>0\?'orbPos':'orbNeg'\);/.test(js) && used.filter(i => /^orb/.test(i)).length === 2, "orb sound must be exactly Snd.play(o.v>0?'orbPos':'orbNeg') as collect()'s first statement");
const showSig = (js.match(/function showSig\(g\)\{[^\n]*\}/) || [''])[0], onset = js.split('\n').filter(l => l.includes('F.sig=Object.assign'));
ok(showSig && !/Snd\./.test(showSig), 'showSig() must not play sound (signal onset is silent)');
ok(onset.length === 1 && !/Snd\./.test(onset[0]), 'the F.sig=Object.assign line must not play sound');
Object.keys(SFX).forEach(k => ok(!/\d$|sym/i.test(k), `SFX key "${k}" must not be symbol-specific`));
ok(Object.keys(SFX).filter(k => SFX[k].ui).sort().join() === UI_IDS.join(), 'only click/pause/resume may carry ui:1');
Object.keys(S1_FIXED).forEach(k => ok(isDeepStrictEqual(SFX[k], S1_FIXED[k]), `neutral recipe "${k}" must keep its exact 2a values (S1 guard)`));
/* ---- SFX + echo validation (2b-1) ---- */
const pos = v => Number.isFinite(v) && v > 0, bad = (o, k) => k in o && !pos(o[k]);
for (const [id, e] of Object.entries(SFX)) {
  ok(e.fx === undefined || e.fx === 1, `${id}: fx must be 1`);
  const loud = v => v <= (id === 'ast' ? AST_VOL_MAX : VOL_MAX);
  e.n.forEach((n, i) => {
    ok(pos(n.f) && pos(n.d) && pos(n.vol) && loud(n.vol), `${id}.n[${i}]: f/d/vol must be > 0 and vol within the cap`);
    ok(!('det' in n) || (n.det >= 0 && n.det <= A.detMax), `${id}.n[${i}]: det must be within 0..detMax`);
    ['to', 'lp', 'lpTo', 'q'].forEach(k => ok(!bad(n, k), `${id}.n[${i}]: ${k} must be > 0`)); ok(!('lpTo' in n) || 'lp' in n, `${id}.n[${i}]: lpTo needs lp`);
  });
  const z = e.noise; if (z) ok(['lp', 'd', 'vol'].every(k => pos(z[k])) && !bad(z, 'lpTo') && !bad(z, 'q') && (!z.type || NOISE_TYPES.includes(z.type)) && loud(z.vol), `${id}.noise: invalid lp/lpTo/q/d/vol/type`);
}
ok(A.echo.fb >= 0 && A.echo.fb < FB_MAX && A.echo.mix >= 0 && A.echo.mix <= 1 && pos(A.echo.time) && A.echo.time < A.delayMax, 'CFG.audio.echo: fb must be < .9, mix 0..1, time < delayMax');
ok(/^const CFG=.*;$/m.test(html) && html.includes('/* ================= ovoz ================= */') && html.includes('/* ================= signal qoidalari'), 'sfx-board markers (const CFG=, ovoz and signal qoidalari banners) missing');
const grp = (board.match(/^const GROUPS=(.*);$/m) || [])[1], ids = grp ? [].concat(...new Function('return ' + grp)().map(g => g[1])) : [];
ok(ids.slice().sort().join() === Object.keys(SFX).sort().join(), 'sfx-board GROUPS must list every SFX id exactly once');
ok(!/setOn|mpro_orbita_snd/.test(board) && /Snd\.on\s*=\s*true/.test(board), 'sfx-board must force Snd.on=true without setOn / the storage key');
/* ---- engine (fake AudioContext + fake clock) ---- */
const realWarn = console.warn; console.warn = (...a) => warns.push(a.join(' '));
const last = () => S.log[S.log.length - 1], use = v => { X = boot(v); S = X.Snd; }, lastNode = k => FakeCtx.all.filter(n => n.kind === k).slice(-1)[0];
const sends = () => FakeCtx.all.filter(n => n.to.includes(S.send)).length, kinds = () => Object.assign({}, FakeCtx.kinds);
use(null); S.play('click');
ok(last().why === 'gesture' && !last().ok && FakeCtx.made === 0 && FakeCtx.nodes === 0, 'before a gesture: why=gesture, 0 contexts, 0 nodes');
UNLOCK_EVENTS.forEach(ev => ok((X.reg[ev] || []).some(r => r.o && r.o.capture && r.o.passive), `unlock listener missing for ${ev} (capture+passive)`));
X.reg.touchend.forEach(r => r.fn()); S.unlock(); S.unlock();
ok(FakeCtx.made === 1 && S.ctx.state === 'running', 'unlock must create exactly one running AudioContext');
const dl = S.send && S.send.to[0], fbg = dl && dl.to.find(n => n.to.includes(dl)), wet = dl && dl.to.find(n => n.to.includes(S.mg));
ok(FakeCtx.kinds.delay === 1 && dl && fbg && wet && dl.kind === 'delay' && dl.max === A.delayMax && dl.delayTime.value === A.echo.time && fbg.gain.value === A.echo.fb && wet.gain.value === A.echo.mix, 'echo bus must be built once: send -> delay <-> feedback gain, delay -> wet gain -> master (CFG.audio.echo values)');
let n0 = FakeCtx.nodes; S.play('click');
ok(last().ok && FakeCtx.nodes > n0 && last().f[0] === SFX.click.n[0].f && 'why' in last() && lastNode('osc').detune.value === 0, 'log entry must be {id,ok,why,f}; click must create nodes and no detune');
let ui = 0; S.ui = () => { ui++; }; n0 = FakeCtx.nodes; S.setOn(false);
ok(X.ls.v === '0' && X.ls.writes.join() === 'mpro_orbita_snd' && !S.on && ui === 1, 'setOn(false) must persist "0" under mpro_orbita_snd and call ui()');
X.gap(); S.play('hit'); ok(last().why === 'off' && FakeCtx.nodes === n0, 'muted: why=off and no new nodes');
X.gap(); S.setOn(true); ok(X.ls.v === '1' && last().id === 'click' && last().ok && FakeCtx.made === 1, 'setOn(true) must persist "1", reuse the context and play click');
use('0'); S.unlock(); S.play('click');
ok(!S.on && FakeCtx.made === 0 && last().why === 'off', 'stored "0": unlock must not create a context, play -> off');
S.setOn(true); ok(FakeCtx.made === 1 && last().ok, 'turning sound on must create the context and play click');
const w0 = warns.length; use(new Error('blocked')); S.unlock(); S.setOn(false); S.play('nope');
ok(!S.on && warns.length - w0 === 3, 'blocked localStorage (load + save) and an unknown id must each console.warn once, not throw');
use(null); S.unlock(); S.isPaused = () => true;
for (const id of Object.keys(SFX)) { X.gap(); S.play(id); ok(last().ok === !!SFX[id].ui && (SFX[id].ui || last().why === 'paused'), `paused: ${id} must be ${SFX[id].ui ? 'played (ui)' : 'blocked (why=paused)'}`); }
S.isPaused = () => false;
for (const id of ['hit', 'win']) { X.gap(); S.play(id); X.tick(A.throttleMs - 1); S.play(id); const th = last(); X.tick(2); S.play(id); ok(th.why === 'throttle' && last().ok, `throttle(${id}): +59 ms must be blocked, +61 ms must pass`); }
for (const ids of [['click', 'pause', 'resume', 'codeTick', 'lock', 'key', 'orbPos', 'orbNeg'], ['win', 'gate', 'ok', 'sector', 'flightEnd', 'record', 'wrong', 'bad']]) {
  X.gap(); const res = ids.map(id => (S.play(id), last()));
  ok(res.filter(r => r.ok).length === A.maxVoices && res.slice(A.maxVoices).every(r => r.why === 'voices'), `polyphony: ${ids[0]}... 8 simultaneous ids -> ${A.maxVoices} ok, rest why=voices (det/fx must not change it)`);
}
X.gap(); S.play('click'); ok(last().ok, 'voices must free up as audio time passes');
for (const id of Object.keys(SFX)) {
  X.gap(); const e = SFX[id], b = kinds(), s0 = sends(), d = k => (FakeCtx.kinds[k] || 0) - (b[k] || 0), v = e.n.length + (e.noise ? 1 : 0);
  const osc = e.n.reduce((a, n) => a + (n.det ? 2 : 1), 0), flt = e.n.filter(n => n.lp).length + (e.noise ? 1 : 0);
  try { S.play(id); } catch (err) { fails.push(`play(${id}) threw: ${err.message}`); }
  ok(last().id === id && last().ok && d('osc') === osc && d('filter') === flt && d('src') === (e.noise ? 1 : 0) && d('gain') === v, `play(${id}) must create ${osc} osc (det -> 2 each), ${flt} filters, ${e.noise ? 1 : 0} noise, ${v} voice gains`);
  ok(sends() - s0 === (e.fx ? v : 0), `play(${id}): ${e.fx ? 'every voice gain must feed the echo send' : 'non-fx sound must not touch the echo send'}`);
}
X.gap(); S.play('wrong'); const dets = FakeCtx.all.filter(n => n.kind === 'osc').slice(-2).map(o => o.detune.value).sort((a, b) => a - b);
ok(dets.join() === [-SFX.wrong.n[0].det / 2, SFX.wrong.n[0].det / 2].join() && lastNode('filter').Q.value === SFX.wrong.n[0].q, 'det must detune two oscillators by -det/2 and +det/2; q must set the filter Q');
X.gap(); S.play('go'); ok(lastNode('filter').type === 'bandpass' && lastNode('filter').frequency.ramps.includes(SFX.go.noise.lpTo), 'noise type and lpTo sweep must reach the filter');
X.gap(); S.play('over'); ok(lastNode('filter').frequency.ramps.includes(SFX.over.n[0].lpTo), 'note lpTo must sweep the lowpass');
ok(FakeCtx.kinds.delay === 1, 'echo bus must still be built only once after many plays');
for (let i = 0; i < A.logMax + 20; i++) S.play('click');
ok(S.log.length === A.logMax, 'Snd.log must be capped at CFG.audio.logMax');
X.gap(); S.vis(true); ok(S.ctx.state === 'suspended' && S.ctx.calls.includes('suspend'), 'vis(true) must suspend the context');
X.gap(); S.play('click'); ok(last().why === 'ctx', 'hidden page: no sound (why=ctx)'); S.vis(false); ok(S.ctx.state === 'running', 'vis(false) must resume the context');
const sus = S.ctx.suspend; S.ctx.suspend = () => Promise.resolve(); S.vis(true); X.gap(); S.play('click');
ok(S.ctx.state === 'running' && last().why === 'ctx', 'hidden page with async suspend (state still running) must still block new sound'); S.ctx.suspend = sus; S.vis(false);
S.setOn(false); S.vis(true); S.vis(false); ok(S.ctx.state === 'suspended', 'vis(false) must not resume while muted');
console.warn = realWarn;
warns.filter(w => !EXPECTED_WARN.test(w)).forEach(w => fails.push('unexpected console.warn: ' + w));
if (fails.length) { fails.slice(0, 40).forEach(f => console.error('FAIL: ' + f)); console.error(`check-orbita-audio: ${fails.length} failure(s)`); process.exit(1); }
console.log(`check-orbita-audio: OK — S1 static rules, ${Object.keys(SFX).length} SFX ids validated (det/lp/q/noise/fx/echo), engine gates + det/filter/echo-send wiring on a fake AudioContext.`);
