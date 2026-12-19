/**
 * ScoreManager — score storage + streak for MIND Pro games.
 * Keys: mp_scores (array of {game,score,user_id,timestamp}), mp_streak ({count,last}), mp_migrated (flag).
 * Browser: window.ScoreManager. Node: module.exports (falls back to in-memory storage).
 * ScoreManager.create(storage) builds an isolated instance (storage = {getItem,setItem}).
 */
(function () {
  var TAG = '[mindpro] score';
  var SCORES_KEY = 'mp_scores';
  var STREAK_KEY = 'mp_streak';
  var MIGRATED_KEY = 'mp_migrated';
  var MAX_RECORDS = 1000;
  var DAY_MS = 86400000;
  var LOCAL_USER = 'local';

  function fmtPlain(v) { return v + ''; }

  var GAMES = {
    colors_game: { file: 'colors_game.html', dir: 'max', legacy: ['colors_best'],       fmt: fmtPlain },
    fly_game:    { file: 'fly_game.html',    dir: 'max', legacy: ['fly_best'],          fmt: fmtPlain },
    iq_game:     { file: 'iq_game.html',     dir: 'max', legacy: ['iq_best'],           fmt: fmtPlain },
    math_game:   { file: 'math_game.html',   dir: 'max', legacy: ['math_best_score'],   fmt: fmtPlain },
    mental_math: { file: 'mental_math.html', dir: 'max', legacy: ['mental_best_score'], fmt: fmtPlain },
    rotating_numbers: { file: 'Aylanuvchi sonlar.html', dir: 'max', legacy: [], fmt: fmtPlain },   // old lives-mode key, kept so its records stay readable
    rotating_60: { file: 'Aylanuvchi sonlar.html', dir: 'max', legacy: [], fmt: fmtPlain }
  };

  function memoryStorage() {
    var m = {};
    return {
      getItem: function (k) { return Object.prototype.hasOwnProperty.call(m, k) ? m[k] : null; },
      setItem: function (k, v) { m[k] = String(v); }
    };
  }

  function browserStorage() {
    // accessing window.localStorage itself can throw (blocked cookies / private mode)
    try {
      if (typeof window !== 'undefined' && window.localStorage) return window.localStorage;
    } catch (e) {
      console.warn(TAG + ' localStorage unavailable, using memory', e);
    }
    return null;
  }

  function create(injected) {
    var store = injected || null;
    var warned = {};

    function warnOnce(where, e) {
      if (warned[where]) return;
      warned[where] = true;
      console.warn(TAG + ' ' + where, e);
    }

    function storage() {
      if (!store) store = browserStorage() || memoryStorage();
      return store;
    }

    function todayStr(d) {
      d = d || new Date();
      var m = d.getMonth() + 1, day = d.getDate();
      return d.getFullYear() + '-' + (m < 10 ? '0' : '') + m + '-' + (day < 10 ? '0' : '') + day;
    }

    function readJSON(key, fallback) {
      try {
        var raw = storage().getItem(key);
        return raw ? JSON.parse(raw) : fallback;
      } catch (e) {
        warnOnce('read ' + key + ' failed', e);
        return fallback;
      }
    }

    function writeJSON(key, val) {
      try {
        storage().setItem(key, JSON.stringify(val));
        return true;
      } catch (e) {
        warnOnce('write ' + key + ' failed', e);
        return false;
      }
    }

    function userId() {
      try {
        var id = (typeof window !== 'undefined' && window.TG && window.TG.userId) ? window.TG.userId() : null;
        return id || LOCAL_USER;
      } catch (e) {
        warnOnce('userId failed', e);
        return LOCAL_USER;
      }
    }

    function readStreak() {
      var st = readJSON(STREAK_KEY, null);
      if (!st || typeof st.count !== 'number') st = { count: 0, last: null };
      return st;
    }

    var SM = {
      GAMES: GAMES,
      create: create,

      getScores: function () {
        SM.migrate();
        var arr = readJSON(SCORES_KEY, []);
        return Array.isArray(arr) ? arr : [];
      },

      /** @returns {{best:(number|null), isNewBest:boolean, streak:number}} */
      record: function (game, score) {
        score = Number(score);
        if (!game || isNaN(score)) return { best: SM.best(game), isNewBest: false, streak: SM.getStreak().count };
        var scores = SM.getScores();
        var prevBest = SM.best(game);
        scores.push({ game: game, score: score, user_id: userId(), timestamp: Date.now() });
        if (scores.length > MAX_RECORDS) scores = scores.slice(scores.length - MAX_RECORDS);
        writeJSON(SCORES_KEY, scores);
        var st = SM._touchStreak();
        var dir = (GAMES[game] || {}).dir || 'max';
        var isNewBest = prevBest === null || (dir === 'max' ? score > prevBest : score < prevBest);
        return { best: isNewBest ? score : prevBest, isNewBest: isNewBest, streak: st.count };
      },

      /** Best score for a game; null when none (also for unknown games). */
      best: function (game) {
        var dir = (GAMES[game] || {}).dir || 'max';
        var vals = SM.getScores()
          .filter(function (s) { return s && s.game === game; })
          .map(function (s) { return Number(s.score); })
          .filter(function (v) { return !isNaN(v); });
        if (!vals.length) return null;
        return dir === 'max' ? Math.max.apply(null, vals) : Math.min.apply(null, vals);
      },

      /** Formatted best, or an em dash when none. */
      bestFmt: function (game) {
        var b = SM.best(game);
        if (b === null) return '—';
        var g = GAMES[game];
        return g && g.fmt ? g.fmt(b) : String(b);
      },

      /** @returns {{count:number,last:(string|null),playedToday:boolean}} 0 if neither today nor yesterday was played. */
      getStreak: function () {
        var st = readStreak();
        var today = todayStr();
        var yest = todayStr(new Date(Date.now() - DAY_MS));
        if (st.last !== today && st.last !== yest) return { count: 0, last: st.last, playedToday: false };
        return { count: st.count, last: st.last, playedToday: st.last === today };
      },

      _touchStreak: function () {
        var st = readStreak();
        var today = todayStr();
        if (st.last === today) return st;
        var yest = todayStr(new Date(Date.now() - DAY_MS));
        st.count = (st.last === yest) ? st.count + 1 : 1;
        st.last = today;
        writeJSON(STREAK_KEY, st);
        return st;
      },

      /** One-time import of the games' old best keys into mp_scores (old keys are only read). */
      migrate: function () {
        try {
          if (storage().getItem(MIGRATED_KEY)) return;
        } catch (e) {
          warnOnce('migrate read failed', e);
          return;
        }
        var scores = readJSON(SCORES_KEY, []);
        if (!Array.isArray(scores)) scores = [];
        var uid = userId();
        var now = Date.now();
        Object.keys(GAMES).forEach(function (game) {
          GAMES[game].legacy.forEach(function (key) {
            var raw = null;
            try { raw = storage().getItem(key); } catch (e) { warnOnce('legacy read failed', e); }
            if (raw === null || raw === '') return;
            var val = parseFloat(raw);
            if (isNaN(val)) return;
            var exists = scores.some(function (s) { return s && s.game === game && Number(s.score) === val; });
            if (!exists) scores.push({ game: game, score: val, user_id: uid, timestamp: now, migrated: true });
          });
        });
        if (!writeJSON(SCORES_KEY, scores)) return;
        try { storage().setItem(MIGRATED_KEY, '1'); } catch (e) { warnOnce('migrate flag failed', e); }
      }
    };
    return SM;
  }

  var ScoreManager = create(null);

  if (typeof window !== 'undefined') window.ScoreManager = ScoreManager;
  if (typeof module !== 'undefined' && module.exports) module.exports = ScoreManager;
})();
