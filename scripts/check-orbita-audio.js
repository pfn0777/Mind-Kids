'use strict';
/* Validates Orbita sound (mind-pro-orbita.html, Phase 2a): S1 static rules on the inline script + the Snd engine
   run against a fake AudioContext and a fake clock. Plain Node, no deps. Run: node scripts/check-orbita-audio.js */
const fs = require('fs'), path = require('path'), fails = [], warns = [], ok = (c, msg) => { if (!c) fails.push(msg); };
const m = fs.readFileSync(path.join(__dirname, '..', 'mind-pro-orbita.html'), 'utf8').replace(/\r\n/g, '\n').match(/<\/section>\s*<script>([\s\S]*)<\/script>/);
if (!m) { console.error('FAIL: inline <script> not found in mind-pro-orbita.html'); process.exit(1); }
const js = m[1], slice = js.slice(js.indexOf("'use strict';"), js.indexOf('/* ================= holat'));
const UI_IDS = ['click', 'pause', 'resume'], CLICK_TAPS = ['startBtn', 'goFly', 'nextSec', 'homeBtn', 'againBtn', 'quitBtn', 'yesQuit', 'noQuit'], SILENT_TAPS = ['pauseBtn', 'resumeBtn', 'exitBtn', 'bS'];
const UNLOCK_EVENTS = ['pointerdown', 'pointerup', 'touchend', 'keydown', 'click'], EXPECTED_WARN = /^snd (load|save)|^snd: unknown id/;
class FakeCtx {
  constructor() { FakeCtx.made++; this.state = 'suspended'; this.currentTime = 0; this.sampleRate = 8000; this.destination = {}; this.calls = []; }
  node() {
    FakeCtx.nodes++; const fin = (...a) => a.forEach(v => { if (!Number.isFinite(v)) throw new RangeError('non-finite audio value'); });
    const p = () => ({ value: 0, setValueAtTime: fin, linearRampToValueAtTime: fin, exponentialRampToValueAtTime(v, t) { fin(v, t); if (v <= 0) throw new RangeError('exp ramp to <= 0'); } });
    return { connect() {}, start: fin, stop: fin, gain: p(), frequency: p() };
  }
  createBuffer(_c, n) { return { getChannelData: () => new Float32Array(n) }; }
  resume() { this.state = 'running'; this.calls.push('resume'); return Promise.resolve(); }
  suspend() { this.state = 'suspended'; this.calls.push('suspend'); return Promise.resolve(); }
}
['Oscillator', 'Gain', 'BufferSource', 'BiquadFilter', 'DynamicsCompressor'].forEach(k => { FakeCtx.prototype['create' + k] = function () { return this.node(); }; });
const boot = stored => {
  FakeCtx.made = FakeCtx.nodes = 0;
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
const { SFX, CFG } = X, used = [];
for (const [, a] of rest.matchAll(/Snd\.play\(([^)]*)\)/g)) {
  const l = a.match(/^'(\w+)'$/), c = a.match(/^[\w.]+[<>=!]+\w+\?'(\w+)':'(\w+)'$/);
  if (l) used.push(l[1]); else if (c) used.push(c[1], c[2]); else fails.push(`Snd.play argument must be a literal id or cond?'a':'b': Snd.play(${a})`);
}
const tapArg = n => ((js.match(new RegExp("tap\\(\\$\\('" + n + "'\\),([^;\\n]*)\\)")) || [])[1] || '');
CLICK_TAPS.forEach(n => ok(/,'click'$/.test(tapArg(n)), `tap(#${n}) must pass 'click' as 3rd argument`));
SILENT_TAPS.forEach(n => ok(tapArg(n) && !/,'\w+'$/.test(tapArg(n)), `tap(#${n}) must stay silent`));
used.forEach(id => ok(id in SFX, `Snd.play('${id}') has no SFX entry`));
ok((rest.match(/Snd\.play\('codeTick'\)/g) || []).length === 1, "Snd.play('codeTick') must have exactly one call site");
ok((rest.match(/Snd\.play\('key'\)/g) || []).length === 4, "Snd.play('key') must be in exactly 4 closures (add, del, ok, key)");
ok(/function collect\(o\)\{\n Snd\.play\(o\.v>0\?'orbPos':'orbNeg'\);/.test(js) && used.filter(i => /^orb/.test(i)).length === 2, "orb sound must be exactly Snd.play(o.v>0?'orbPos':'orbNeg') as collect()'s first statement");
const showSig = (js.match(/function showSig\(g\)\{[^\n]*\}/) || [''])[0], onset = js.split('\n').filter(l => l.includes('F.sig=Object.assign'));
ok(showSig && !/Snd\./.test(showSig), 'showSig() must not play sound (signal onset is silent)');
ok(onset.length === 1 && !/Snd\./.test(onset[0]), 'the F.sig=Object.assign line must not play sound');
Object.keys(SFX).forEach(k => ok(!/\d$|sym/i.test(k), `SFX key "${k}" must not be symbol-specific`));
ok(Object.keys(SFX).filter(k => SFX[k].ui).sort().join() === UI_IDS.join(), 'only click/pause/resume may carry ui:1');
/* ---- engine (fake AudioContext + fake clock) ---- */
const realWarn = console.warn; console.warn = (...a) => warns.push(a.join(' '));
const last = () => S.log[S.log.length - 1], use = v => { X = boot(v); S = X.Snd; };
use(null); S.play('click');
ok(last().why === 'gesture' && !last().ok && FakeCtx.made === 0 && FakeCtx.nodes === 0, 'before a gesture: why=gesture, 0 contexts, 0 nodes');
UNLOCK_EVENTS.forEach(ev => ok((X.reg[ev] || []).some(r => r.o && r.o.capture && r.o.passive), `unlock listener missing for ${ev} (capture+passive)`));
X.reg.touchend.forEach(r => r.fn()); S.unlock(); S.unlock();
ok(FakeCtx.made === 1 && S.ctx.state === 'running', 'unlock must create exactly one running AudioContext');
let n0 = FakeCtx.nodes; S.play('click');
ok(last().ok && FakeCtx.nodes > n0 && last().f[0] === SFX.click.n[0].f && 'why' in last(), 'log entry must be {id,ok,why,f} and click must create nodes');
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
S.isPaused = () => false; X.gap(); S.play('hit'); X.tick(CFG.audio.throttleMs - 1); S.play('hit'); const th = last(); X.tick(2); S.play('hit');
ok(th.why === 'throttle' && last().ok, 'throttle: same id +59 ms must be blocked, +61 ms must pass');
X.gap(); const res = ['click', 'pause', 'resume', 'codeTick', 'lock', 'key', 'orbPos', 'orbNeg'].map(id => (S.play(id), last()));
ok(res.filter(r => r.ok).length === CFG.audio.maxVoices && res.slice(CFG.audio.maxVoices).every(r => r.why === 'voices'), `polyphony: 8 simultaneous ids -> ${CFG.audio.maxVoices} ok, rest why=voices`);
X.gap(); S.play('click'); ok(last().ok, 'voices must free up as audio time passes');
for (const id of Object.keys(SFX)) { X.gap(); n0 = FakeCtx.nodes; try { S.play(id); } catch (e) { fails.push(`play(${id}) threw: ${e.message}`); } ok(last().id === id && last().ok && FakeCtx.nodes > n0, `play(${id}) must succeed and create >=1 node`); }
for (let i = 0; i < CFG.audio.logMax + 20; i++) S.play('click');
ok(S.log.length === CFG.audio.logMax, 'Snd.log must be capped at CFG.audio.logMax');
X.gap(); S.vis(true); ok(S.ctx.state === 'suspended' && S.ctx.calls.includes('suspend'), 'vis(true) must suspend the context');
X.gap(); S.play('click'); ok(last().why === 'ctx', 'hidden page: no sound (why=ctx)'); S.vis(false); ok(S.ctx.state === 'running', 'vis(false) must resume the context');
const sus = S.ctx.suspend; S.ctx.suspend = () => Promise.resolve(); S.vis(true); X.gap(); S.play('click');
ok(S.ctx.state === 'running' && last().why === 'ctx', 'hidden page with async suspend (state still running) must still block new sound'); S.ctx.suspend = sus; S.vis(false);
S.setOn(false); S.vis(true); S.vis(false); ok(S.ctx.state === 'suspended', 'vis(false) must not resume while muted');
console.warn = realWarn;
warns.filter(w => !EXPECTED_WARN.test(w)).forEach(w => fails.push('unexpected console.warn: ' + w));
if (fails.length) { fails.slice(0, 40).forEach(f => console.error('FAIL: ' + f)); console.error(`check-orbita-audio: ${fails.length} failure(s)`); process.exit(1); }
console.log(`check-orbita-audio: OK — S1 static rules, ${Object.keys(SFX).length} SFX ids, gesture/mute/pause/throttle/polyphony/visibility gates on a fake AudioContext.`);
