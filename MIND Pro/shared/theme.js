/**
 * Theme — dark mode. Priority: manual choice (localStorage 'mp_theme') > Telegram colorScheme > light.
 * Sets data-theme="dark|light" on <html>; pages style via [data-theme="dark"] selectors.
 */
(function () {
  var KEY = 'mp_theme';
  var TAG = '[mindpro] theme';
  var warned = {};

  function warnOnce(where, e) {
    if (warned[where]) return;
    warned[where] = true;
    console.warn(TAG + ' ' + where, e);
  }

  function stored() {
    try { return localStorage.getItem(KEY); } catch (e) { warnOnce('read failed', e); return null; }
  }

  function isDark() {
    var s = stored();
    if (s === 'dark') return true;
    if (s === 'light') return false;
    return !!(window.TG && window.TG.colorScheme() === 'dark');
  }

  function apply() {
    var dark = isDark();
    try {
      document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
    } catch (e) {
      warnOnce('apply failed', e);
    }
    return dark;
  }

  window.Theme = {
    isDark: isDark,
    apply: apply,
    toggle: function () {
      try { localStorage.setItem(KEY, isDark() ? 'light' : 'dark'); } catch (e) { warnOnce('write failed', e); }
      return apply();
    }
  };

  apply();
  if (window.TG) {
    window.TG.onThemeChanged(function () {
      if (!stored()) apply();
    });
  }
})();
