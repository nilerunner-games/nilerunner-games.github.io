/* شريط التحديث: لما تتنزّل نسخة جديدة بيظهر زرار «تحديث» بالعربي */
const VERSION = '1.0.1';

(function () {
  const bar = document.getElementById('updBar');
  const btn = document.getElementById('updBtn');
  const ver = document.getElementById('verTag');
  if (ver) ver.textContent = 'الإصدار ' + VERSION;

  let waiting = null;
  let refreshing = false;

  function showBar(worker) {
    waiting = worker;
    if (bar) bar.hidden = false;
  }

  if (btn) btn.addEventListener('click', () => {
    if (!waiting) { location.reload(); return; }
    refreshing = true;
    waiting.postMessage({ type: 'SKIP_WAITING' });
    setTimeout(() => location.reload(), 1200);
  });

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
})();
