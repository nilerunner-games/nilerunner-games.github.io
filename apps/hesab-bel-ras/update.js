var VERSION = '1.0.0';
var FEED = 'https://nilerunner-games.github.io/apps/hesab-bel-ras/version.json';
(function () {
  'use strict';
  var bar = document.getElementById('updBar'), btn = document.getElementById('updBtn');
  var cur = document.getElementById('curVer'), foot = document.getElementById('verFoot'), chk = document.getElementById('checkUpdBtn');
  var ar = (document.documentElement.lang || 'ar') === 'ar';
  var TX = { newv: ['فيه نسخة جديدة ', 'New version '], get: ['تحميل', 'Download'], latest: ['أنت على آخر نسخة', 'You are on the latest version'], check: ['التحديثات', 'Updates'], ver: ['الإصدار ', 'Version '], fail: ['مقدرتش أتحقق من التحديثات', 'Could not check for updates'] };
  function L(k) { return TX[k][ar ? 0 : 1]; }
  function tag() { if (cur) cur.textContent = L('ver') + VERSION; if (foot) foot.textContent = L('ver') + VERSION; }
  function cmp(a, b) { var x = String(a).split('.').map(Number), y = String(b).split('.').map(Number); for (var i = 0; i < 3; i++) { if ((x[i] || 0) > (y[i] || 0)) return 1; if ((x[i] || 0) < (y[i] || 0)) return -1; } return 0; }
  var feed = null;
  function show(txt, label, fn) { bar.hidden = false; document.getElementById('updTxt').textContent = txt; btn.textContent = label; btn.onclick = fn; }
  function load(manual) {
    fetch(FEED + '?t=' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (j) {
      feed = j; tag(); links(j);
      if (cmp(j.version, VERSION) > 0) {
        var d = (j.downloads || {});
        var url = /Android/i.test(navigator.userAgent) && d.android ? d.android : (d.mac_intel || d.windows || '');
        show(L('newv') + j.version, L('get'), function () {
          if (window.desktop && window.desktop.updateInstall) {
            btn.disabled = true; btn.textContent = L('get');
            if (window.desktop.onUpdateProgress) window.desktop.onUpdateProgress(function (p) { btn.textContent = (p.stage === 'download' ? p.pct + '%' : p.stage); });
            window.desktop.updateInstall().then(function (r) { if (!r || !r.ok) { btn.disabled = false; btn.textContent = L('get'); if (url) window.open(url, '_blank'); } });
            return;
          }
          if (url) window.open(url, '_blank');
        });
      } else if (manual) {
        show(L('latest'), 'OK', function () { bar.hidden = true; });
      }
    }).catch(function () { if (manual) show(L('fail'), 'OK', function () { bar.hidden = true; }); tag(); });
  }
  var DL = { mac_intel: ['ماك (Intel)', 'Mac (Intel)'], mac_arm: ['ماك (Apple Silicon)', 'Mac (Apple Silicon)'], windows: ['ويندوز', 'Windows'], android: ['أندرويد (APK)', 'Android (APK)'] };
  function links(j) {
    var box = document.getElementById('dl'); if (!box) return;
    box.innerHTML = ''; var d = (j && j.downloads) || {};
    Object.keys(DL).forEach(function (k, i) {
      if (!d[k]) return;
      var a = document.createElement('a'); a.href = d[k]; a.textContent = DL[k][ar ? 0 : 1]; if (i === 0) a.className = 'p';
      box.appendChild(a);
    });
  }
  if (chk) chk.onclick = function () { load(true); };
  tag(); load(false);
  document.getElementById('langBtn').addEventListener('click', function () { setTimeout(function () { ar = (document.documentElement.lang || 'ar') === 'ar'; tag(); }, 0); });
})();
