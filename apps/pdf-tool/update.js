/* Update handling for أدوات PDF.
   The service worker caches the app; when a new worker installs we show an
   Arabic "تحديث" banner and reload into the new version when tapped. */

const VERSION = '1.0.2';

(function () {
  const bar = document.getElementById('updBar');
  const btn = document.getElementById('updBtn');
  const txt = document.getElementById('updTxt');
  const ver = document.getElementById('verTag');
  if (ver) ver.textContent = 'الإصدار ' + VERSION;

  let waiting = null;
  let refreshing = false;

  function showBar(worker) {
    waiting = worker;
    if (bar) bar.hidden = false;
  }

  btn.addEventListener('click', () => {
    if (!waiting) { location.reload(); return; }
    refreshing = true;
    waiting.postMessage({ type: 'SKIP_WAITING' });
    setTimeout(() => location.reload(), 1200);
  });

  if (!('serviceWorker' in navigator)) return;

  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (refreshing) location.reload();
  });

  navigator.serviceWorker.register('sw.js').then((reg) => {
    function check(reg2) {
      if (reg2.waiting && navigator.serviceWorker.controller) showBar(reg2.waiting);
      reg2.addEventListener('updatefound', () => {
        const nw = reg2.installing;
        if (!nw) return;
        nw.addEventListener('statechange', () => {
          if (nw.state === 'installed' && navigator.serviceWorker.controller) showBar(nw);
        });
      });
    }
    check(reg);
    reg.update().catch(() => {});
    // re-check when the tab comes back, and every 6 hours
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') reg.update().catch(() => {});
    });
    setInterval(() => reg.update().catch(() => {}), 6 * 60 * 60 * 1000);
  }).catch(() => {});
})();
