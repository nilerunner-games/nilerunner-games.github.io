/* التحديثات: شريط «فيه نسخة جديدة» + زرار «تحقق من التحديثات» ظاهر دايماً */
const VERSION = '2.1.0';
const UPDATE_FEED = (typeof window !== 'undefined' && window.FZ_FEED) || 'version.json';

(function () {
  'use strict';
  var bar = document.getElementById('updBar');
  var btn = document.getElementById('updBtn');
  var verTag = document.getElementById('verTag');
  if (verTag) verTag.textContent = 'الإصدار ' + VERSION;
  window.APP_VERSION = VERSION;

  var waiting = null;
  var refreshing = false;
  var dlUrl = '';

  function setBar(text, url) {
    if (text && bar) { var sp = bar.querySelector('span'); if (sp) sp.textContent = text; }
    if (url && btn) { dlUrl = url; btn.textContent = 'تحميل'; }
    if (bar) bar.hidden = false;
  }

  function applyHotUpdate() {
    var j = window.__lastFeed;
    if (!j || !j.bundle || !window.rahhalLicense || !window.rahhalLicense.updateBundle) return false;
    setBar('بينزّل التحديث ' + j.version + ' ويتحقق منه…');
    if (btn) { btn.textContent = 'بنزّل…'; btn.disabled = true; }
    window.rahhalLicense.updateBundle({ url: j.bundle.url, sha256: j.bundle.sha256, sig: j.bundle.sig, version: j.version })
      .then(function (r) {
        if (r && r.ok) { setBar('خلص التحديث — بيفتح النسخة الجديدة…'); setTimeout(function () { window.rahhalLicense.reloadApp(); }, 600); }
        else {
          var why = (r && r.reason) || 'error';
          setBar('التحديث مش نافع (' + why + ') — نزّل النسخة من الموقع.');
          if (btn) { btn.textContent = 'تحميل'; btn.disabled = false; }
        }
      })
      .catch(function () { setBar('التحديث مش نافع — نزّل النسخة من الموقع.'); if (btn) { btn.textContent = 'تحميل'; btn.disabled = false; } });
    return true;
  }
  window.applyHotUpdate = applyHotUpdate;

  if (btn) {
    btn.addEventListener('click', function () {
      if (dlUrl && applyHotUpdate()) return;
      if (dlUrl) { window.open(dlUrl, '_blank'); return; }
      if (waiting) {
        refreshing = true;
        waiting.postMessage({ type: 'SKIP_WAITING' });
        setTimeout(function () { location.reload(); }, 1200);
        return;
      }
      location.reload();
    });
  }

  function newer(a, b) {
    var x = String(a).split('.').map(Number), y = String(b).split('.').map(Number);
    for (var i = 0; i < 3; i++) {
      if ((x[i] || 0) > (y[i] || 0)) return true;
      if ((x[i] || 0) < (y[i] || 0)) return false;
    }
    return false;
  }

  function pickDownload(d) {
    if (!d) return '';
    var ua = navigator.userAgent || '';
    if (/Win/i.test(ua)) return d.windows || d.web || '';
    if (/Mac/i.test(ua)) return /arm64|aarch64/i.test(ua) ? (d.mac_arm || d.web || '') : (d.mac_intel || d.mac_arm || d.web || '');
    if (/Android/i.test(ua)) return d.android || d.web || '';
    if (/iPhone|iPad/i.test(ua)) return d.ios || d.web || '';
    return d.web || d.windows || '';
  }

  function setStatus(txt) {
    var a = document.getElementById('updStatus');
    var b = document.getElementById('updStatus2');
    if (a) a.textContent = txt;
    if (b) b.textContent = txt;
  }

  function checkFeed() {
    return fetch(UPDATE_FEED + '?t=' + Date.now(), { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) {
        if (!j || !j.version) return { status: 'error', remote: '' };
        if (newer(j.version, VERSION)) {
          var url = pickDownload(j.downloads || {});
          window.__lastFeed = j;
          var hot = !!(j.bundle && j.bundle.url && window.rahhalLicense && window.rahhalLicense.updateBundle);
          setBar('فيه نسخة جديدة (' + j.version + ')' + (hot ? ' — اضغط تحديث وهو ينزّلها ويشتغل لوحده.' : ' — نزّلها من هنا.'), url);
          return { status: 'update', remote: j.version, url: url };
        }
        return { status: 'latest', remote: j.version };
      })
      .catch(function () { return { status: 'error', remote: '' }; });
  }

  window.checkForUpdates = checkFeed;

  function wireCheckButtons() {
    var cur = document.getElementById('curVer');
    if (cur) cur.textContent = 'الإصدار الحالي ' + VERSION;
    var cur2 = document.getElementById('curVer2');
    if (cur2) cur2.textContent = 'الإصدار الحالي ' + VERSION;
    [document.getElementById('checkUpdBtn'), document.getElementById('checkUpdBtn2')].forEach(function (b) {
      if (!b) return;
      b.addEventListener('click', function () {
        setStatus('بتحقق من الموقع…');
        checkFeed().then(function (r) {
          if (r.status === 'latest') setStatus('إنت على آخر إصدار (' + VERSION + ').');
          else if (r.status === 'update') setStatus('فيه نسخة جديدة ' + r.remote + ' — شوف الشريط اللي فوق.');
          else setStatus('مش قادر أوصل للموقع — جرّب تاني.');
        });
      });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wireCheckButtons);
  else wireCheckButtons();

  setTimeout(function () { checkFeed(); }, 2500);
  setInterval(function () { checkFeed(); }, 6 * 60 * 60 * 1000);

  function initSW() {
    if (!('serviceWorker' in navigator) || !/^https?:$/.test(location.protocol)) return;
    navigator.serviceWorker.addEventListener('controllerchange', function () {
      if (refreshing) location.reload();
    });
    navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(function (reg) {
      function hook(r) {
        if (r.waiting && navigator.serviceWorker.controller) { waiting = r.waiting; setBar('فيه نسخة جديدة من البرنامج.'); }
        r.addEventListener('updatefound', function () {
          var nw = r.installing;
          if (!nw) return;
          nw.addEventListener('statechange', function () {
            if (nw.state === 'installed' && navigator.serviceWorker.controller) {
              waiting = nw;
              setBar('فيه نسخة جديدة من البرنامج.');
            }
          });
        });
      }
      hook(reg);
      reg.update().catch(function () {});
      document.addEventListener('visibilitychange', function () {
        if (document.visibilityState === 'visible') reg.update().catch(function () {});
      });
      setInterval(function () { reg.update().catch(function () {}); }, 6 * 60 * 60 * 1000);
    }).catch(function () {});
  }
  initSW();
})();
