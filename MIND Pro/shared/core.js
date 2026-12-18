/**
 * MPCore — shared game core for MIND Pro: i18n (uz/ru/en), lives, levels, token-guarded round timers,
 * result contract, visibility pause.
 * Keys: mp_lang (selected language); legacy brain_lang is only read.
 * Browser: window.MPCore. Node: module.exports. MPCore.create(opts) builds an isolated instance:
 * opts = {storage:{getItem,setItem}, tg, scoreManager, doc, timers:{setTimeout,clearTimeout,setInterval,clearInterval}}.
 */
(function () {
  var TAG = '[mindpro] core';
  var LANG_KEY = 'mp_lang';
  var LEGACY_LANG_KEY = 'brain_lang';
  var LANGS = ['uz', 'ru', 'en'];
  var DEFAULT_LANG = 'uz';
  var LIVES_DEFAULT = 3;
  var LEVEL_MIN = 1;
  var LEVEL_MAX = 10;
  var LEVEL_UP_EVERY = 3;
  var PERCENT = 100;
  var LANG_CODE_LEN = 2;

  var I18N = {
    uz: {
      start: 'Boshlash', play: "O'ynash", playAgain: "Qayta o'ynash", menu: 'Menyu', home: 'Bosh sahifa',
      nextGame: "Keyingi o'yin", back: 'Orqaga', close: 'Yopish', finish: 'Tugatish', help: 'Yordam',
      result: 'Natija', score: 'Ball', yourScore: 'Ballingiz:', best: 'Rekord', newRecord: 'Yangi rekord!',
      level: 'Daraja', levelN: 'Daraja {n}', lives: 'Jonlar', livesLeft: 'Jonlar: {n}',
      correct: "To'g'ri", wrong: "Noto'g'ri", correctAnswers: "To'g'ri javoblar:", accuracy: 'Aniqlik',
      streak: 'Ketma-ketlik', streakDays: '{n} kun', timeUp: 'Vaqt tugadi!', finished: 'Tugatildi',
      gameOver: "O'yin tugadi", pause: 'Pauza', resume: 'Davom etish', time: 'Vaqt', language: 'Til',
      langUz: "O'zbekcha", langRu: 'Русский', langEn: 'English'
    },
    ru: {
      start: 'Начать', play: 'Играть', playAgain: 'Играть снова', menu: 'Меню', home: 'Главная',
      nextGame: 'Следующая игра', back: 'Назад', close: 'Закрыть', finish: 'Завершить', help: 'Помощь',
      result: 'Результат', score: 'Счёт', yourScore: 'Ваш счёт:', best: 'Рекорд', newRecord: 'Новый рекорд!',
      level: 'Уровень', levelN: 'Уровень {n}', lives: 'Жизни', livesLeft: 'Жизни: {n}',
      correct: 'Верно', wrong: 'Неверно', correctAnswers: 'Правильных ответов:', accuracy: 'Точность',
      streak: 'Серия', streakDays: '{n} дн.', timeUp: 'Время вышло!', finished: 'Завершено',
      gameOver: 'Игра окончена', pause: 'Пауза', resume: 'Продолжить', time: 'Время', language: 'Язык',
      langUz: "O'zbekcha", langRu: 'Русский', langEn: 'English'
    },
    en: {
      start: 'Start', play: 'Play', playAgain: 'Play again', menu: 'Menu', home: 'Home',
      nextGame: 'Next game', back: 'Back', close: 'Close', finish: 'Finish', help: 'Help',
      result: 'Result', score: 'Score', yourScore: 'Your score:', best: 'Best', newRecord: 'New record!',
      level: 'Level', levelN: 'Level {n}', lives: 'Lives', livesLeft: 'Lives: {n}',
      correct: 'Correct', wrong: 'Wrong', correctAnswers: 'Correct answers:', accuracy: 'Accuracy',
      streak: 'Streak', streakDays: '{n} days', timeUp: "Time's up!", finished: 'Finished',
      gameOver: 'Game over', pause: 'Pause', resume: 'Resume', time: 'Time', language: 'Language',
      langUz: "O'zbekcha", langRu: 'Русский', langEn: 'English'
    }
  };

  var warned = {};
  function warnOnce(where, e) {
    if (warned[where]) return;
    warned[where] = true;
    console.warn(TAG + ' ' + where, e === undefined ? '' : e);
  }

  function isLang(l) { return LANGS.indexOf(l) !== -1; }

  function browserStorage() {
    try {
      if (typeof window !== 'undefined' && window.localStorage) return window.localStorage;
    } catch (e) {
      warnOnce('localStorage unavailable', e);
    }
    return null;
  }

  function lerp(a, b, level, min, max) {
    min = min === undefined ? LEVEL_MIN : min;
    max = max === undefined ? LEVEL_MAX : max;
    if (max === min) return a;
    var t = (level - min) / (max - min);
    if (t < 0) t = 0;
    if (t > 1) t = 1;
    return a + (b - a) * t;
  }

  function createLives(n) {
    var max = n === undefined ? LIVES_DEFAULT : n;
    var lives = { left: max, max: max };
    lives.lose = function () {
      if (lives.left > 0) lives.left--;
      return lives.left === 0;
    };
    lives.reset = function () { lives.left = max; };
    lives.isOver = function () { return lives.left === 0; };
    return lives;
  }

  function createLevels(opts) {
    opts = opts || {};
    var min = opts.min === undefined ? LEVEL_MIN : opts.min;
    var max = opts.max === undefined ? LEVEL_MAX : opts.max;
    var upEvery = opts.upEvery === undefined ? LEVEL_UP_EVERY : opts.upEvery;
    var lv = { level: min, streak: 0 };
    lv.onCorrect = function () {
      lv.streak++;
      if (lv.streak >= upEvery && lv.level < max) {
        lv.level++;
        lv.streak = 0;
      }
      return lv.level;
    };
    lv.onWrong = function () { lv.streak = 0; return lv.level; };
    lv.reset = function () { lv.level = min; lv.streak = 0; };
    return lv;
  }

  function create(opts) {
    opts = opts || {};
    var store = opts.storage || null;
    var lang = null;
    var listeners = [];
    var dict = { uz: {}, ru: {}, en: {} };
    LANGS.forEach(function (l) { Object.keys(I18N[l]).forEach(function (k) { dict[l][k] = I18N[l][k]; }); });

    function storage() {
      if (!store) store = browserStorage();
      return store;
    }

    function readKey(key) {
      try {
        var s = storage();
        return s ? s.getItem(key) : null;
      } catch (e) {
        warnOnce('read ' + key + ' failed', e);
        return null;
      }
    }

    function tgLang() {
      try {
        var tg = opts.tg !== undefined ? opts.tg : (typeof window !== 'undefined' ? window.TG : null);
        var app = tg && tg.app;
        if (typeof app === 'function') app = app();
        var code = app && app.initDataUnsafe && app.initDataUnsafe.user && app.initDataUnsafe.user.language_code;
        return code ? String(code).slice(0, LANG_CODE_LEN).toLowerCase() : null;
      } catch (e) {
        warnOnce('tg language failed', e);
        return null;
      }
    }

    function detectLang() {
      var cands = [readKey(LANG_KEY), readKey(LEGACY_LANG_KEY), tgLang()];
      for (var i = 0; i < cands.length; i++) if (isLang(cands[i])) return cands[i];
      return DEFAULT_LANG;
    }

    function getLang() {
      if (!lang) lang = detectLang();
      return lang;
    }

    function setLang(l) {
      if (!isLang(l)) {
        warnOnce('setLang rejected ' + l);
        return false;
      }
      lang = l;
      try {
        var s = storage();
        if (s) s.setItem(LANG_KEY, l);
      } catch (e) {
        warnOnce('write ' + LANG_KEY + ' failed', e);
      }
      listeners.slice().forEach(function (fn) {
        try { fn(l); } catch (e) { warnOnce('lang listener failed', e); }
      });
      return true;
    }

    function onLangChange(fn) {
      listeners.push(fn);
      return function () {
        var i = listeners.indexOf(fn);
        if (i !== -1) listeners.splice(i, 1);
      };
    }

    function T(key, params) {
      var cur = dict[getLang()];
      var str = cur && typeof cur[key] === 'string' ? cur[key] : null;
      if (str === null) str = typeof dict[DEFAULT_LANG][key] === 'string' ? dict[DEFAULT_LANG][key] : null;
      if (str === null) {
        warnOnce('missing key ' + key);
        return key;
      }
      if (!params) return str;
      return str.replace(/\{(\w+)\}/g, function (m, name) {
        return Object.prototype.hasOwnProperty.call(params, name) ? String(params[name]) : m;
      });
    }

    function extend(add) {
      if (!add || typeof add !== 'object') return;
      LANGS.forEach(function (l) {
        if (!add[l]) return;
        Object.keys(add[l]).forEach(function (k) { dict[l][k] = add[l][k]; });
      });
    }

    function getDoc() {
      return opts.doc !== undefined ? opts.doc : (typeof document !== 'undefined' ? document : null);
    }

    function applyI18n(root) {
      try {
        var r = root || getDoc();
        if (!r || typeof r.querySelectorAll !== 'function') return;
        r.querySelectorAll('[data-i18n]').forEach(function (el) { el.textContent = T(el.getAttribute('data-i18n')); });
        r.querySelectorAll('[data-i18n-aria]').forEach(function (el) { el.setAttribute('aria-label', T(el.getAttribute('data-i18n-aria'))); });
      } catch (e) {
        warnOnce('applyI18n failed', e);
      }
    }

    function createRound(inject) {
      var tm = inject || opts.timers || {};
      var st = tm.setTimeout || setTimeout, ct = tm.clearTimeout || clearTimeout;
      var si = tm.setInterval || setInterval, ci = tm.clearInterval || clearInterval;
      var token = 0;
      var timeouts = [], intervals = [];
      var round = {};
      Object.defineProperty(round, 'token', { get: function () { return token; }, enumerable: true });
      round.alive = function (tok) { return tok === token; };
      round.clearAll = function () {
        timeouts.forEach(function (h) { ct(h); });
        intervals.forEach(function (h) { ci(h); });
        timeouts = [];
        intervals = [];
      };
      round.next = function () {
        token++;
        round.clearAll();
        return token;
      };
      round.later = function (ms, fn) {
        var tok = token;
        var h = st(function () {
          var i = timeouts.indexOf(h);
          if (i !== -1) timeouts.splice(i, 1);
          if (round.alive(tok)) fn();
        }, ms);
        timeouts.push(h);
        return h;
      };
      round.every = function (ms, fn) {
        var tok = token;
        var h = si(function () {
          if (round.alive(tok)) fn();
          else ci(h);
        }, ms);
        intervals.push(h);
        return h;
      };
      return round;
    }

    function getScoreManager() {
      if (opts.scoreManager) return opts.scoreManager;
      return typeof window !== 'undefined' && window.ScoreManager ? window.ScoreManager : null;
    }

    function buildResult(data, o) {
      data = data || {};
      var sm = (o && o.scoreManager) || getScoreManager();
      var total = Number(data.total) || 0;
      var correct = Number(data.correct) || 0;
      var res = {
        gameId: data.gameId, score: data.score, level: data.level, correct: correct, total: total,
        accuracy: total > 0 ? Math.round((correct / total) * PERCENT) : 0,
        best: null, isNewBest: false, streak: 0
      };
      if (data.extra !== undefined) res.extra = data.extra;
      if (!sm || typeof sm.record !== 'function') {
        warnOnce('ScoreManager missing');
        return res;
      }
      try {
        var r = sm.record(data.gameId, data.score);
        res.best = r.best;
        res.isNewBest = !!r.isNewBest;
        res.streak = r.streak || 0;
      } catch (e) {
        warnOnce('ScoreManager.record failed', e);
      }
      return res;
    }

    function onVisibilityPause(h) {
      var doc = getDoc();
      if (!doc || typeof doc.addEventListener !== 'function') return function () {};
      function handler() {
        try {
          if (doc.hidden || doc.visibilityState === 'hidden') { if (h && h.pause) h.pause(); }
          else if (h && h.resume) h.resume();
        } catch (e) {
          warnOnce('visibility handler failed', e);
        }
      }
      doc.addEventListener('visibilitychange', handler);
      return function () { doc.removeEventListener('visibilitychange', handler); };
    }

    return {
      create: create, I18N: dict, LANGS: LANGS,
      T: T, getLang: getLang, setLang: setLang, onLangChange: onLangChange, applyI18n: applyI18n, extend: extend,
      createLives: createLives, createLevels: createLevels, lerp: lerp,
      createRound: createRound, buildResult: buildResult, onVisibilityPause: onVisibilityPause
    };
  }

  var MPCore = create();

  if (typeof window !== 'undefined') window.MPCore = MPCore;
  if (typeof module !== 'undefined' && module.exports) module.exports = MPCore;
})();
