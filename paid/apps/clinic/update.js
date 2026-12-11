/* التحديثات: شريط «فيه نسخة جديدة» + زرار «تحقق من التحديثات» ظاهر دايماً */
const VERSION = '2.0.0';
const UPDATE_FEED = (typeof window !== 'undefined' && window.FZ_FEED) || 'version.json';

(function () {
  'use strict';
  var EN = false; try { EN = localStorage.getItem('hadretak.lang') === 'en'; } catch (e) {}
  function L(ar, en) { return EN ? en : ar; }
  var bar = document.getElementById('updBar');
  var btn = document.getElementById('updBtn');
  var verTag = document.getElementById('verTag');
  if (verTag) verTag.textContent = L('الإصدار ', 'Version ') + VERSION;
  window.APP_VERSION = VERSION;

  var waiting = null;
  var refreshing = false;
  var dlUrl = '';

  function setBar(text, url) {
    if (text && bar) { var sp = bar.querySelector('span'); if (sp) sp.textContent = text; }
    if (url && btn) { dlUrl = url; btn.textContent = L('تحميل', 'Download'); }
    if (bar) bar.hidden = false;
  }

  function applyHotUpdate() {
    var j = window.__lastFeed;
    if (!j || !j.bundle || !window.hadretakLicense || !window.hadretakLicense.updateBundle) return false;
    setBar(L('بينزّل التحديث ' + j.version + ' ويتحقق منه…', 'Downloading update ' + j.version + '…'));
    if (btn) { btn.textContent = L('بنزّل…', 'Downloading…'); btn.disabled = true; }
    window.hadretakLicense.updateBundle({ url: j.bundle.url, sha256: j.bundle.sha256, sig: j.bundle.sig, version: j.version })
      .then(function (r) {
        if (r && r.ok) { setBar(L('خلص التحديث — بيفتح النسخة الجديدة…', 'Update done, reopening…')); setTimeout(function () { window.hadretakLicense.reloadApp(); }, 600); }
        else {
          var why = (r && r.reason) || 'error';
          setBar(L('التحديث مش نافع (' + why + ') — نزّل النسخة من الموقع.', 'Update failed (' + why + '), download from the site.'));
          if (btn) { btn.textContent = L('تحميل', 'Download'); btn.disabled = false; }
        }
      })
      .catch(function () { setBar(L('التحديث مش نافع — نزّل النسخة من الموقع.', 'Update failed, download from the site.')); if (btn) { btn.textContent = L('تحميل', 'Download'); btn.disabled = false; } });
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
          var hot = !!(j.bundle && j.bundle.url && window.hadretakLicense && window.hadretakLicense.updateBundle);
          setBar(L('فيه نسخة جديدة (' + j.version + ')' + (hot ? ' — اضغط تحديث وهو ينزّلها ويشتغل لوحده.' : ' — نزّلها من هنا.'), 'New version (' + j.version + ') available' + (hot ? ', press Update.' : ', download it here.')), url);
          return { status: 'update', remote: j.version, url: url };
        }
        return { status: 'latest', remote: j.version };
      })
      .catch(function () { return { status: 'error', remote: '' }; });
  }

  window.checkForUpdates = checkFeed;

  function wireCheckButtons() {
    var cur = document.getElementById('curVer');
    if (cur) cur.textContent = L('الإصدار الحالي ', 'Current version ') + VERSION;
    var cur2 = document.getElementById('curVer2');
    if (cur2) cur2.textContent = L('الإصدار الحالي ', 'Current version ') + VERSION;
    [document.getElementById('checkUpdBtn'), document.getElementById('checkUpdBtn2')].forEach(function (b) {
      if (!b || b.__w) return;
      b.__w = true;
      b.addEventListener('click', function () {
        setStatus(L('بتحقق من الموقع…', 'Checking…'));
        checkFeed().then(function (r) {
          if (r.status === 'latest') setStatus(L('إنت على آخر إصدار (' + VERSION + ').', 'You are on the latest version (' + VERSION + ').'));
          else if (r.status === 'update') setStatus(L('فيه نسخة جديدة ' + r.remote + ' — شوف الشريط اللي فوق.', 'New version ' + r.remote + ', see the bar above.'));
          else setStatus(L('مش قادر أوصل للموقع — جرّب تاني.', 'Could not reach the site, try again.'));
        });
      });
    });
  }
  window.__wireUpd = wireCheckButtons;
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
        if (r.waiting && navigator.serviceWorker.controller) { waiting = r.waiting; setBar(L('فيه نسخة جديدة من البرنامج.', 'A new version of the app is available.')); }
        r.addEventListener('updatefound', function () {
          var nw = r.installing;
          if (!nw) return;
          nw.addEventListener('statechange', function () {
            if (nw.state === 'installed' && navigator.serviceWorker.controller) {
              waiting = nw;
              setBar(L('فيه نسخة جديدة من البرنامج.', 'A new version of the app is available.'));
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
