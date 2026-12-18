/**
 * TG — Telegram Web App wrapper. Outside Telegram (plain browser) every method is a safe no-op.
 * Load after telegram-web-app.js (works without it too).
 */
(function () {
  var TAG = '[mindpro] telegram';
  var NOTIFY_TYPES = ['success', 'error', 'warning'];
  var DEFAULT_IMPACT = 'light';
  var warned = {};

  function warnOnce(where, e) {
    if (warned[where]) return;
    warned[where] = true;
    console.warn(TAG + ' ' + where, e);
  }

  var tg = null;
  try {
    tg = (window.Telegram && window.Telegram.WebApp) ? window.Telegram.WebApp : null;
  } catch (e) {
    warnOnce('sdk access failed', e);
  }

  var backCb = null;

  window.TG = {
    app: tg,

    isTelegram: !!(tg && tg.initData),

    /** ready() + expand(). */
    init: function () {
      if (!tg) return;
      try { tg.ready(); } catch (e) { warnOnce('ready failed', e); }
      try { tg.expand(); } catch (e) { warnOnce('expand failed', e); }
    },

    /** Telegram user id (string) or null. */
    userId: function () {
      try {
        var u = tg && tg.initDataUnsafe && tg.initDataUnsafe.user;
        return u && u.id ? String(u.id) : null;
      } catch (e) {
        warnOnce('userId failed', e);
        return null;
      }
    },

    /** type: 'success'|'error'|'warning' (notification) or 'light'|'medium'|'heavy'|'rigid'|'soft' (impact). */
    haptic: function (type) {
      if (!tg || !tg.HapticFeedback) return;
      try {
        if (NOTIFY_TYPES.indexOf(type) !== -1) tg.HapticFeedback.notificationOccurred(type);
        else tg.HapticFeedback.impactOccurred(type || DEFAULT_IMPACT);
      } catch (e) {
        warnOnce('haptic failed', e);
      }
    },

    /** BackButton: show true/false; onClick is registered once. */
    backButton: function (show, onClick) {
      if (!tg || !tg.BackButton) return;
      try {
        if (tg.isVersionAtLeast && !tg.isVersionAtLeast('6.1')) return;
        if (onClick && !backCb) {
          backCb = onClick;
          tg.BackButton.onClick(onClick);
        }
        if (show) tg.BackButton.show(); else tg.BackButton.hide();
      } catch (e) {
        warnOnce('backButton failed', e);
      }
    },

    /** 'dark' | 'light' | null. */
    colorScheme: function () {
      return (tg && tg.colorScheme) ? tg.colorScheme : null;
    },

    onThemeChanged: function (cb) {
      if (!tg || !tg.onEvent) return;
      try { tg.onEvent('themeChanged', cb); } catch (e) { warnOnce('onEvent failed', e); }
    }
  };

  window.TG.init();
})();
