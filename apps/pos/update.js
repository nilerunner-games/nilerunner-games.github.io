/* شريط التحديث: بيظهر زرار «تحديث» بالعربي لما تتنزّل نسخة جديدة،
   وكمان بيسأل موقع البرنامج لو فيه إصدار أحدث وبيوَدّي على التحميل المناسب للجهاز. */
const VERSION = '1.0.1';
const UPDATE_FEED = 'https://nilerunner-games.github.io/apps/pos/version.json';

(function () {
  const bar = document.getElementById('updBar');
  const btn = document.getElementById('updBtn');
  const ver = document.getElementById('verTag');
  if (ver) ver.textContent = 'الإصدار ' + VERSION;

  let waiting = null;
  let refreshing = false;

  function showBar(worker, text, downloadUrl) {
    waiting = worker || null;
    if (text) {
      const span = bar && bar.querySelector('span');
      if (span) span.textContent = text;
    }
    if (downloadUrl && btn) {
      btn.textContent = 'تحميل';
      btn.onclick = () => window.open(downloadUrl, '_blank');
    }
    if (bar) bar.hidden = false;
  }

  if (btn) btn.addEventListener('click', () => {
    if (btn.onclick) return;
    if (!waiting) { location.reload(); return; }
    refreshing = true;
    waiting.postMessage({ type: 'SKIP_WAITING' });
    setTimeout(() => location.reload(), 1200);
  });

  /* ---- فحص الإصدار من الموقع (بيشتغل في المتصفح وفي نسخة سطح المكتب) ---- */
  function pickDownload(d) {
    if (!d) return '';
    const ua = navigator.userAgent || '';
    if (/Win/i.test(ua)) return d.windows || '';
    if (/Mac/i.test(ua)) {
      const arm = /arm64|aarch64/i.test(ua) || (navigator.userAgentData && navigator.userAgentData.architecture === 'arm');
      return arm ? (d.mac_arm || '') : (d.mac_intel || d.mac_arm || '');
    }
    return d.windows || d.mac_intel || '';
  }
  function newer(remote, local) {
    const a = String(remote).split('.').map(Number), b = String(local).split('.').map(Number);
    for (let i = 0; i < 3; i++) { if ((a[i] || 0) > (b[i] || 0)) return true; if ((a[i] || 0) < (b[i] || 0)) return false; }
    return false;
  }
  function checkFeed() {
    if (refreshing || !window.fetch) return;
    fetch(UPDATE_FEED + '?t=' + Date.now(), { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => {
        if (!j || !j.version) return;
        if (!newer(j.version, VERSION)) return;
        const dl = pickDownload(j.downloads || {});
        if (dl) showBar(null, 'فيه نسخة جديدة (' + j.version + ') — نزّلها من هنا.', dl);
        else showBar(null, 'فيه نسخة جديدة (' + j.version + ').');
      })
      .catch(() => {});
  }
  setTimeout(checkFeed, 2500);
  setInterval(checkFeed, 6 * 60 * 60 * 1000);

  /* ---- تحديث الـ PWA نفسه ---- */
  /* ---- زرار «تحقق من التحديثات» ظاهر دايماً ---- */
window.APP_VERSION = VERSION;
async function __doCheck() {
  try {
    const r = await fetch(UPDATE_FEED + '?t=' + Date.now(), { cache: 'no-store' });
    if (!r.ok) return { status: 'error', remote: '' };
    const j = await r.json();
    if (!j || !j.version) return { status: 'error', remote: '' };
    if (newer(j.version, VERSION)) {
      const dl = pickDownload(j.downloads || {});
      if (dl) showBar(null, 'فيه نسخة جديدة (' + j.version + ') — نزّلها من هنا.', dl);
      return { status: 'update', remote: j.version };
    }
    return { status: 'latest', remote: j.version };
  } catch (e) { return { status: 'error', remote: '' }; }
}
window.checkForUpdates = __doCheck;
function __wireCheck() {
  const status = document.getElementById('updStatus');
  const cur = document.getElementById('curVer');
  if (cur) cur.textContent = 'الإصدار الحالي ' + VERSION;
  [document.getElementById('checkUpdBtn'), document.getElementById('checkUpdBtn2')].filter(Boolean).forEach((b) => {
    b.addEventListener('click', async () => {
      if (status) status.textContent = 'بتحقق من الموقع…';
      const r = await __doCheck();
      if (status) {
        status.textContent = r.status === 'latest' ? 'إنت على آخر إصدار (' + VERSION + ').'
          : r.status === 'update' ? 'فيه نسخة جديدة ' + r.remote + ' — شوف الشريط اللي فوق.'
          : 'مش قادر أوصل للموقع — اتأكد من النت وجرّب تاني.';
      }
    });
  });
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', __wireCheck); else __wireCheck();
})();

  if (!('serviceWorker' in navigator)) return;

  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (refreshing) location.reload();
  });

  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then((reg) => {
    function check(r) {
      if (r.waiting && navigator.serviceWorker.controller) showBar(r.waiting);
      r.addEventListener('updatefound', () => {
        const nw = r.installing;
        if (!nw) return;
        nw.addEventListener('statechange', () => {
          if (nw.state === 'installed' && navigator.serviceWorker.controller) showBar(nw);
        });
      });
    }
    check(reg);
    reg.update().catch(() => {});
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') reg.update().catch(() => {});
    });
    setInterval(() => reg.update().catch(() => {}), 6 * 60 * 60 * 1000);
  }).catch(() => {});
