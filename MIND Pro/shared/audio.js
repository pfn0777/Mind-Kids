/**
 * SoundFX — synthesized Web Audio sounds. No files. Mute state in localStorage 'mp_sound' ('off' = muted).
 * AudioContext is created lazily on first sound (autoplay policy).
 */
(function () {
  var KEY = 'mp_sound';
  var TAG = '[mindpro] audio';
  var PEAK_GAIN = 0.22;
  var FLOOR_GAIN = 0.0001;
  var ATTACK_S = 0.02;
  var STOP_PAD_S = 0.05;
  var SCALE = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25, 783.99];
  var ctx = null;
  var ctxFailed = false;
  var warned = {};

  function warnOnce(where, e) {
    if (warned[where]) return;
    warned[where] = true;
    console.warn(TAG + ' ' + where, e);
  }

  function enabled() {
    try { return localStorage.getItem(KEY) !== 'off'; } catch (e) { warnOnce('read failed', e); return true; }
  }

  function ac() {
    if (!ctx && !ctxFailed) {
      try {
        var AC = window.AudioContext || window.webkitAudioContext;
        if (AC) ctx = new AC();
        else ctxFailed = true;
      } catch (e) {
        ctxFailed = true;
        warnOnce('AudioContext failed', e);
        return null;
      }
    }
    if (ctx && ctx.state === 'suspended') {
      try { ctx.resume(); } catch (e) { warnOnce('resume failed', e); }
    }
    return ctx;
  }

  function tone(freq, dur, delay, type) {
    var c = ac();
    if (!c) return;
    try {
      var o = c.createOscillator();
      var g = c.createGain();
      o.type = type || 'sine';
      o.frequency.value = freq;
      var t = c.currentTime + (delay || 0);
      g.gain.setValueAtTime(FLOOR_GAIN, t);
      g.gain.exponentialRampToValueAtTime(PEAK_GAIN, t + ATTACK_S);
      g.gain.exponentialRampToValueAtTime(FLOOR_GAIN, t + dur);
      o.connect(g);
      g.connect(c.destination);
      o.start(t);
      o.stop(t + dur + STOP_PAD_S);
    } catch (e) {
      warnOnce('tone failed', e);
    }
  }

  window.SoundFX = {
    enabled: enabled,

    /** Toggle mute; returns new enabled state. */
    toggle: function () {
      try { localStorage.setItem(KEY, enabled() ? 'off' : 'on'); } catch (e) { warnOnce('write failed', e); }
      return enabled();
    },

    success: function () {
      if (!enabled()) return;
      tone(523.25, 0.15, 0);
      tone(659.25, 0.15, 0.10);
      tone(783.99, 0.25, 0.20);
    },

    fail: function () {
      if (!enabled()) return;
      tone(196.0, 0.20, 0, 'square');
      tone(146.83, 0.30, 0.15, 'square');
    },

    tap: function () {
      if (!enabled()) return;
      tone(440, 0.06, 0, 'triangle');
    },

    /** Note by index (any integer, wraps over 9 pentatonic notes). */
    note: function (i) {
      if (!enabled()) return;
      var n = SCALE.length;
      tone(SCALE[(((Number(i) || 0) % n) + n) % n], 0.18, 0, 'triangle');
    }
  };
})();
