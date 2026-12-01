/* NileRunner shared theme: follows system, remembered manual toggle (auto -> light -> dark) */
(function () {
  var s = document.currentScript, d = s.dataset, key = d.key + '.theme', root = document.documentElement;
  var mq = window.matchMedia ? matchMedia('(prefers-color-scheme: dark)') : { matches: false };
  var btn = null;
  function pref() { try { return localStorage.getItem(key) || 'auto'; } catch (e) { return 'auto'; } }
  var L = {
    ar: { auto: 'تلقائي', light: 'فاتح', dark: 'غامق', t: 'المظهر' },
    en: { auto: 'Auto', light: 'Light', dark: 'Dark', t: 'Theme' }
  };
  var IC = {
    auto: '<path d="M12 3a9 9 0 1 0 0 18V3z"/><circle cx="12" cy="12" r="9" fill="none"/>',
    light: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5" fill="none"/>',
    dark: '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/>'
  };
  function lang() { return (root.lang || 'ar').slice(0, 2) === 'en' ? 'en' : 'ar'; }
  function label() {
    if (!btn) return; var p = pref(), l = L[lang()];
    btn.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" stroke="currentColor" fill="currentColor" stroke-width="2" stroke-linecap="round" style="vertical-align:-3px;margin-inline-end:5px">' + IC[p] + '</svg>' + l[p];
    btn.setAttribute('aria-label', l.t + ': ' + l[p]);
  }
  function apply() {
    var p = pref(), dk = p === 'dark' || (p === 'auto' && mq.matches);
    root.setAttribute('data-theme', dk ? 'dark' : 'light'); root.style.colorScheme = dk ? 'dark' : 'light';
    var m = document.querySelector('meta[name=theme-color]');
    if (m) m.setAttribute('content', dk ? (d.dark || '#0b1220') : (d.light || '#ffffff'));
    label();
    try { window.dispatchEvent(new Event('themechange')); } catch (e) { }
  }
  function cycle() {
    var n = { auto: 'light', light: 'dark', dark: 'auto' }[pref()];
    try { localStorage.setItem(key, n); } catch (e) { }
    apply();
  }
  apply();
  if (mq.addEventListener) mq.addEventListener('change', function () { if (pref() === 'auto') apply(); });
  window.__theme = { cycle: cycle, apply: apply, pref: pref, relabel: label };
  document.addEventListener('DOMContentLoaded', function () {
    var host = d.mount && document.querySelector(d.mount);
    if (host) {
      btn = document.createElement('button'); btn.type = 'button'; btn.id = 'themeBtn';
      btn.className = d.class || ''; if (d.style) btn.setAttribute('style', d.style);
      btn.addEventListener('click', cycle);
      if (d.before && host.querySelector(d.before)) host.insertBefore(btn, host.querySelector(d.before)); else host.appendChild(btn);
      label();
    }
    new MutationObserver(label).observe(root, { attributes: true, attributeFilter: ['lang'] });
  });
})();
