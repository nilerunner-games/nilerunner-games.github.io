'use strict';
var VERSION = '1.1.0';
var FEED = 'https://nilerunner-games.github.io/apps/fonebar/version.json';
var $ = function (id) { return document.getElementById(id); };
function webShim() {
  var KEY = 'fonebar.v1', st = null, subs = [];
  try { st = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { st = null; }
  function persist(s) { st = s; try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} subs.forEach(function (f) { f(s); }); }
  function mobile() { return /Android|iPhone|iPad|iPod/i.test(navigator.userAgent); }
  function go(u) { if (mobile()) location.href = u; else window.open(u, '_blank', 'noopener'); }
  return {
    isWeb: true,
    getState: function () { return Promise.resolve(st); },
    setState: function (patch) {
      patch = patch || {};
      if (patch.settings) { st.settings = Object.assign({}, st.settings, patch.settings); delete patch.settings; }
      persist(Object.assign({}, st, patch));
      return Promise.resolve(st);
    },
    resize: function () { return Promise.resolve(true); },
    hide: function () { return Promise.resolve(true); },
    openFull: function () { window.open(location.href, '_blank'); return Promise.resolve(true); },
    openExternal: function (u) { go(u); return Promise.resolve(true); },
    useSession: function () { return Promise.resolve(true); },
    appVersion: function () { return Promise.resolve(VERSION); },
    updateState: function () { return Promise.resolve({}); },
    updateCheck: function () {
      return fetch(FEED + '?t=' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.json(); })
        .then(function (j) { return { latest: j.version, current: VERSION, url: ((j.downloads || {}).web) || '', downloads: j.downloads || {} }; });
    },
    updateInstall: function () { return Promise.resolve({ ok: false, error: 'web' }); },
    onUpdateProgress: function () {},
    onState: function (cb) { subs.push(cb); }
  };
}
var FB = window.fb || webShim();
var DEF_APPS = [
  { name: 'جوجل بلاي', en: 'Google Play', url: 'https://play.google.com/store', icon: 'icons/play.png' },
  { name: 'جيميل', en: 'Gmail', url: 'https://mail.google.com/', icon: 'icons/gmail.png' },
  { name: 'يوتيوب', en: 'YouTube', url: 'https://m.youtube.com/', icon: 'icons/youtube.png' },
  { name: 'آب ستور', en: 'App Store', url: 'https://apps.apple.com/', icon: 'icons/appstore.png' },
  { name: 'واتساب', en: 'WhatsApp', url: 'https://web.whatsapp.com/', icon: 'icons/whatsapp.png' },
  { name: 'خرائط', en: 'Maps', url: 'https://www.google.com/maps', icon: 'icons/maps.png' },
  { name: 'ويكيبيديا', en: 'Wikipedia', url: 'https://ar.m.wikipedia.org/', icon: 'icons/wikipedia.png' },
  { name: 'إكس', en: 'X', url: 'https://x.com/', icon: 'icons/x.png' },
  { name: 'ريديت', en: 'Reddit', url: 'https://www.reddit.com/', icon: 'icons/reddit.png' },
  { name: 'ترجمة', en: 'Translate', url: 'https://translate.google.com/', icon: 'icons/translate.png' },
  { name: 'إنستجرام', en: 'Instagram', url: 'https://www.instagram.com/', icon: 'icons/instagram.png' },
  { name: 'تيك توك', en: 'TikTok', url: 'https://www.tiktok.com/', icon: 'icons/tiktok.png' }
];
var WALLS_D = ['linear-gradient(165deg,#12324f,#0b1220 55%,#3a1d4f)', 'linear-gradient(160deg,#0f766e,#052e2b 60%,#134e4a)', 'linear-gradient(160deg,#7c2d12,#1c1917 60%,#451a03)', 'linear-gradient(160deg,#1e3a8a,#0f172a 60%,#4c1d95)', 'linear-gradient(160deg,#be123c,#1f0a12 60%,#7f1d1d)', 'linear-gradient(160deg,#0f172a,#020617 60%,#1e293b)'];
var WALLS_L = ['linear-gradient(165deg,#cfe3ff,#eef3ff 55%,#ffe6f2)', 'linear-gradient(160deg,#ccfbf1,#ecfdf5 60%,#d1fae5)', 'linear-gradient(160deg,#ffedd5,#fef3c7 60%,#fee2e2)', 'linear-gradient(160deg,#e0e7ff,#eef2ff 60%,#ede9fe)', 'linear-gradient(160deg,#ffe4e6,#fff1f2 60%,#fecdd3)', 'linear-gradient(160deg,#e2e8f0,#f8fafc 60%,#e2e8f0)'];
function walls() { return document.documentElement.dataset.theme === 'light' ? WALLS_L : WALLS_D; }
var UA = {
  android: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Mobile Safari/537.36',
  iphone: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1',
  kindle: 'Mozilla/5.0 (Linux; U; en-US) AppleWebKit/528.5+ (KHTML, like Gecko, Safari/528.5+) Version/4.0 Kindle/3.0 (screen 600x800; rotate)',
  desktop: ''
};
var T = {
  ar: { hello: '', apps: 'التطبيقات', recents: 'المستخدمة حديثًا', clear: 'امسح', allApps: 'كل التطبيقات', search: 'دوّر على تطبيق',
    settings: 'الإعدادات', lang: 'اللغة', theme: 'الوضع', wall: 'الخلفية', ad: 'حجب الإعلانات', size: 'حجم النافذة', ua: 'الجهاز (UA)',
    pin: 'النافذة فوق الكل', ver: 'الإصدار', check: 'تحقق من التحديثات', on: 'مفتوح', off: 'مقفول', auto: 'تلقائي', light: 'فاتح', dark: 'غامق',
    small: 'صغير', phone: 'موبايل', large: 'كبير', android: 'أندرويد', iphone: 'آيفون', kindle: 'كيندل', desktop: 'كمبيوتر',
    name: 'الاسم', url: 'الرابط', icon: 'أيقونة (اختياري)', save: 'حفظ', del: 'امسح', newApp: 'ضيف تطبيق', editApp: 'عدّل التطبيق',
    latest: 'أنت على آخر نسخة', checking: 'بيتحقق…', found: 'فيه نسخة جديدة ', fail: 'مقدرتش أتحقق من التحديثات',
    notePlay: 'جوجل بلاي بيفتح كموقع بس. البرنامج ده مابيثبّتش تطبيقات أندرويد على الماك.',
    noteStore: 'روابط التثبيت هنا بتفتح آب ستور الرسمي على الماك.',
    limit: 'بيشتغل على مواقع الويب بس. الألعاب والتطبيقات اللي في المتصفح شغالة، وملفات APK لأ. بعض المواقع بترفض تشتغل جوه نافذة.',
    shade: 'لوحة التحكم', reload: 'تحديث', dim: 'خفت الشاشة', addApp: 'ضيف تطبيق', edit: 'عدّل', folder: 'حط في فولدر',
    dock: 'حطه في الدوك', cancel: 'إلغاء', newFolder: 'فولدر جديد', folderName: 'اسم الفولدر', move: 'انقل',
    notifNone: 'مفيش إشعارات جديدة', noResults: 'مفيش نتائج', play: 'تشغيل', openExt: 'افتح في المتصفح' },
  en: { hello: '', apps: 'Apps', recents: 'Recent', clear: 'Clear', allApps: 'All apps', search: 'Search apps',
    settings: 'Settings', lang: 'Language', theme: 'Theme', wall: 'Wallpaper', ad: 'Ad blocking', size: 'Window size', ua: 'Device (UA)',
    pin: 'Keep window on top', ver: 'Version', check: 'Check for updates', on: 'On', off: 'Off', auto: 'Auto', light: 'Light', dark: 'Dark',
    small: 'Small', phone: 'Phone', large: 'Large', android: 'Android', iphone: 'iPhone', kindle: 'Kindle', desktop: 'Desktop',
    name: 'Name', url: 'Link', icon: 'Icon (optional)', save: 'Save', del: 'Delete', newApp: 'Add app', editApp: 'Edit app',
    latest: 'You are on the latest version', checking: 'Checking…', found: 'New version ', fail: 'Could not check for updates',
    notePlay: 'Google Play opens as a website only. This app does not install Android apps on the Mac.',
    noteStore: 'Install links here open the real App Store app on the Mac.',
    limit: 'Websites only. Browser apps and games work, APK files do not, and some sites refuse to run in a window.',
    shade: 'Quick settings', reload: 'Reload', dim: 'Dim screen', addApp: 'Add app', edit: 'Edit', folder: 'Move to folder',
    dock: 'Put in dock', cancel: 'Cancel', newFolder: 'New folder', folderName: 'Folder name', move: 'Move',
    notifNone: 'No new notifications', noResults: 'Nothing found', play: 'Open', openExt: 'Open in browser' }
};
var S = { apps: [], folders: [], recents: [], settings: { theme: 'system', lang: 'ar', adblock: true, ua: 'android', size: 'phone', wall: 0, dock: [], dim: 0 } };
var editing = null, ctxApp = null, current = null, wv = null, drawerOn = false;
function L(k) { return (T[S.settings.lang] && T[S.settings.lang][k]) || T.ar[k] || k; }
function host(u) { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return ''; } }
function norm(u) { u = String(u || '').trim(); if (!u) return ''; if (!/^https?:\/\//i.test(u)) u = 'https://' + u; return u; }
function save(patch) { return FB.setState(patch).then(function (s) { if (s) S = s; }); }
function appName(a) { return (S.settings.lang === 'ar' ? (a.name || a.en) : (a.en || a.name)) || host(a.url); }
function appIcon(a) { return a.icon || (host(a.url) ? 'https://' + host(a.url) + '/favicon.ico' : ''); }
function s2Icon(u) { var h = host(u); return h ? 'https://www.google.com/s2/favicons?sz=64&domain=' + h : ''; }
function iconFallback(img, a, el) {
  img.onerror = function () {
    if (!img.dataset.fb && !a.icon) { img.dataset.fb = '1'; img.src = s2Icon(a.url); return; }
    img.remove(); if (el) el.textContent = appName(a).trim().charAt(0);
  };
}
function applyTheme() {
  var t = S.settings.theme;
  var dark = t === 'dark' || (t === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  document.documentElement.lang = S.settings.lang;
  document.documentElement.dir = S.settings.lang === 'ar' ? 'rtl' : 'ltr';
  document.body.style.setProperty('--wall', walls()[S.settings.wall || 0]);
  $('dim').style.opacity = String((S.settings.dim || 0) / 100);
  $('dim').hidden = !(S.settings.dim > 0);
}
function tick() {
  var d = new Date(), ar = S.settings.lang === 'ar';
  var t = d.toLocaleTimeString(ar ? 'ar-EG' : 'en-GB', { hour: '2-digit', minute: '2-digit', hour12: false });
  $('sbClock').textContent = t; $('bigClock').textContent = t;
  $('bigDate').textContent = d.toLocaleDateString(ar ? 'ar-EG' : 'en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
}
function battery() {
  if (!navigator.getBattery) { $('sbBattTxt').textContent = ''; $('sbBattFill').style.setProperty('--lvl', 0); return; }
  navigator.getBattery().then(function (b) {
    function paint() {
      $('sbBattTxt').textContent = Math.round(b.level * 100) + '%';
      $('sbBattFill').style.setProperty('--lvl', b.level);
    }
    paint(); b.addEventListener('levelchange', paint); b.addEventListener('chargingchange', paint);
  }).catch(function () {});
}
function wifi() { $('sbWifi').className = 'ic-wifi' + (navigator.onLine ? '' : ' off'); }
function tileEl(a, inDock) {
  var b = document.createElement('button');
  b.className = 'tile-app'; b.type = 'button';
  var ic = document.createElement('span'); ic.className = 'ic';
  var src = appIcon(a);
  if (src) {
    var img = document.createElement('img'); img.src = src; img.alt = '';
    iconFallback(img, a, ic);
    ic.appendChild(img);
  } else ic.textContent = appName(a).charAt(0);
  var lbl = document.createElement('span'); lbl.className = 'lbl'; lbl.textContent = appName(a);
  b.append(ic, lbl);
  b.onclick = function () { openApp(a); };
  var t = null;
  b.addEventListener('contextmenu', function (e) { e.preventDefault(); openCtx(a); });
  b.addEventListener('pointerdown', function () { t = setTimeout(function () { openCtx(a); }, 550); });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (ev) { b.addEventListener(ev, function () { clearTimeout(t); }); });
  return b;
}
function folderEl(f) {
  var b = document.createElement('button');
  b.className = 'tile-app'; b.type = 'button';
  var box = document.createElement('span'); box.className = 'folder-ic';
  f.apps.slice(0, 4).forEach(function (id) {
    var a = S.apps.find(function (x) { return x.id === id; });
    if (!a) return;
    var src = appIcon(a);
    if (src) { var img = document.createElement('img'); img.src = src; img.alt = ''; iconFallback(img, a, null); box.appendChild(img); }
    else { var sp = document.createElement('span'); sp.textContent = appName(a).charAt(0); box.appendChild(sp); }
  });
  var lbl = document.createElement('span'); lbl.className = 'lbl'; lbl.textContent = f.name;
  b.append(box, lbl);
  b.onclick = function () { openFolder(f); };
  b.addEventListener('contextmenu', function (e) { e.preventDefault(); if (confirm(L('del') + ' ' + f.name + '?')) { S.folders = S.folders.filter(function (x) { return x.id !== f.id; }); save({ folders: S.folders }).then(paintHome); } });
  return b;
}
function paintHome() {
  var dockIds = S.settings.dock || [];
  var inFolder = {};
  (S.folders || []).forEach(function (f) { f.apps.forEach(function (id) { inFolder[id] = 1; }); });
  var g = $('grid'); g.innerHTML = '';
  S.apps.forEach(function (a) {
    if (dockIds.indexOf(a.id) >= 0 || inFolder[a.id]) return;
    g.appendChild(tileEl(a));
  });
  (S.folders || []).forEach(function (f) { g.appendChild(folderEl(f)); });
  var d = $('dock'); d.innerHTML = '';
  dockIds.forEach(function (id) {
    var a = S.apps.find(function (x) { return x.id === id; });
    if (a) d.appendChild(tileEl(a, true));
  });
  paintDrawer();
}
function paintDrawer() {
  var g = $('dGrid'); if (!g) return;
  var q = ($('dSearch').value || '').trim().toLowerCase();
  g.innerHTML = '';
  var list = S.apps.filter(function (a) { return !q || appName(a).toLowerCase().indexOf(q) >= 0 || a.url.toLowerCase().indexOf(q) >= 0; });
  if (!list.length) { var p = document.createElement('div'); p.className = 'updmsg'; p.textContent = L('noResults'); g.appendChild(p); return; }
  list.forEach(function (a) { g.appendChild(tileEl(a)); });
}
function showScreen(which) {
  $('home').hidden = which !== 'home';
  $('drawer').hidden = which !== 'drawer';
  $('view').hidden = which !== 'view';
  $('recents').hidden = which !== 'recents';
  if (which !== 'view' && wv) { try { wv.remove(); } catch (e) {} wv = null; }
}
function openApp(a) {
  if (FB.isWeb) { FB.openExternal(norm(a.url)); return; }
  current = a;
  showScreen('view');
  $('urlChip').textContent = host(a.url);
  var recents = (S.recents || []).filter(function (id) { return id !== a.id; });
  recents.unshift(a.id);
  S.recents = recents.slice(0, 8);
  save({ recents: S.recents });
  var wrap = $('webwrap'); wrap.innerHTML = '';
  var part = 'persist:fb-' + a.id;
  FB.useSession(part);
  wv = document.createElement('webview');
  wv.setAttribute('partition', part);
  if (UA[S.settings.ua]) wv.setAttribute('useragent', UA[S.settings.ua]);
  wv.setAttribute('allowpopups', '');
  wv.src = norm(a.url);
  wv.addEventListener('page-title-updated', function (e) { if (e.title) $('urlChip').textContent = e.title; });
  wv.addEventListener('did-navigate', function (e) { try { $('urlChip').textContent = new URL(e.url).hostname.replace(/^www\./, ''); } catch (_) {} });
  wv.addEventListener('did-fail-load', function (e) {
    if (e.errorCode === -3) return;
    var wrap2 = $('webwrap'); wrap2.innerHTML = '';
    var box = document.createElement('div');
    box.style.cssText = 'padding:24px;text-align:center;color:#334155;font-family:system-ui';
    box.textContent = S.settings.lang === 'ar' ? 'الموقع مش راضي يفتح جوه البرنامج. جرّب تفتحه في المتصفح.' : 'This site will not load inside the app. Try opening it in your browser.';
    wrap2.appendChild(box); wv = null;
  });
  wv.addEventListener('new-window', function (e) { e.preventDefault(); FB.openExternal(e.url); });
  wv.addEventListener('will-navigate', function (e) { if (!/^https?:/i.test(e.url)) { e.preventDefault(); FB.openExternal(e.url); } });
  var h = host(a.url), noteEl = $('note');
  if (/play\.google\.com$/.test(h)) { noteEl.textContent = L('notePlay'); noteEl.hidden = false; }
  else if (/apps\.apple\.com$/.test(h)) { noteEl.textContent = L('noteStore'); noteEl.hidden = false; }
  else { noteEl.hidden = true; noteEl.textContent = ''; }
  wrap.appendChild(wv);
}
T.ar.home = 'الرئيسية'; T.en.home = 'Home';
T.ar.back = 'رجوع'; T.en.back = 'Back';
T.ar.updating = 'بيتحدّث…'; T.en.updating = 'Updating…';
T.ar.removeDock = 'شيله من الدوك'; T.en.removeDock = 'Remove from dock';
T.ar.updateAvail = 'نسخة جديدة متاحة: '; T.en.updateAvail = 'Update available: ';
T.ar.empty = 'مفيش حاجة هنا'; T.en.empty = 'Nothing here';

/* ---------- quick settings ---------- */
function setDim(v) {
  v = Math.max(0, Math.min(70, v || 0));
  S.settings.dim = v;
  $('dim').style.opacity = String(v / 100);
  $('dim').hidden = !(v > 0);
  save({ settings: { dim: v } });
}
function paintTiles() {
  var box = $('tiles'); if (!box) return;
  box.innerHTML = '';
  var dark = document.documentElement.dataset.theme === 'dark';
  function mk(icon, label, on, fn) {
    var b = document.createElement('button'); b.type = 'button';
    b.className = 'tile' + (on ? ' on' : '');
    var i = document.createElement('span'); i.className = 'ti'; i.textContent = icon;
    var s = document.createElement('span'); s.textContent = label;
    b.append(i, s); b.onclick = fn;
    return b;
  }
  box.appendChild(mk(dark ? '☾' : '☀', L(dark ? 'dark' : 'light'), dark, function () {
    S.settings.theme = dark ? 'light' : 'dark';
    save({ settings: { theme: S.settings.theme } }).then(function () { applyTheme(); paintTiles(); });
  }));
  box.appendChild(mk('⟳', L('reload'), false, function () { if (wv) wv.reload(); }));
  box.appendChild(mk('⤢', L(S.settings.size), false, function () {
    var o = ['small', 'phone', 'large']; var i = o.indexOf(S.settings.size);
    setSize(o[(i + 1) % 3]); paintTiles();
  }));
  box.appendChild(mk('◐', L('dim'), (S.settings.dim || 0) > 0, function () {
    setDim((S.settings.dim || 0) > 0 ? 0 : 45); paintTiles();
  }));
  box.appendChild(mk('▦', L('allApps'), false, function () { closeShade(); showScreen('drawer'); try { $('dSearch').focus(); } catch (e) {} }));
  box.appendChild(mk('＋', L('addApp'), false, function () { closeShade(); openEditor(null); }));
  box.appendChild(mk('⚙', L('settings'), false, function () { closeShade(); openSettings(); }));
  box.appendChild(mk('↗', L('openExt'), false, function () { if (current) FB.openExternal(current.url); }));
  var dr = $('dimRow');
  if (!dr) {
    dr = document.createElement('div'); dr.id = 'dimRow'; dr.className = 'dimrow';
    box.insertAdjacentElement('afterend', dr);
  }
  dr.innerHTML = '';
  var lab = document.createElement('span'); lab.textContent = L('dim');
  var r = document.createElement('input'); r.type = 'range'; r.min = '0'; r.max = '70';
  r.value = String(S.settings.dim || 0);
  r.oninput = function () { setDim(parseInt(r.value, 10) || 0); };
  dr.append(lab, r);
}
function paintNotif() {
  var box = $('notifBox'); if (!box) return;
  box.textContent = L('notifNone');
  if (!FB.isWeb) {
    FB.updateState().then(function (u) {
      if (u && u.latest && u.current && u.latest !== u.current) box.textContent = L('updateAvail') + u.latest;
    }).catch(function () {});
  }
}
function openShade() { $('shade').hidden = false; paintTiles(); paintNotif(); }
function closeShade() { $('shade').hidden = true; }
function toggleShade() { if ($('shade').hidden) openShade(); else closeShade(); }

/* ---------- recents ---------- */
function paintRecents() {
  var box = $('rList'); if (!box) return;
  box.innerHTML = '';
  var list = (S.recents || []).map(function (id) {
    return S.apps.find(function (x) { return x.id === id; });
  }).filter(Boolean);
  if (!list.length) {
    var p = document.createElement('div'); p.className = 'updmsg'; p.style.textAlign = 'center'; p.textContent = L('empty');
    box.appendChild(p); return;
  }
  list.forEach(function (a) {
    var card = document.createElement('button'); card.className = 'rcard'; card.type = 'button';
    var src = appIcon(a);
    if (src) { var img = document.createElement('img'); img.src = src; img.alt = ''; iconFallback(img, a, null); card.appendChild(img); }
    var t = document.createElement('span'); t.className = 't';
    var n = document.createElement('div'); n.className = 'n'; n.textContent = appName(a);
    var u = document.createElement('div'); u.className = 'u'; u.textContent = norm(a.url);
    t.append(n, u); card.appendChild(t);
    card.onclick = function () { openApp(a); };
    box.appendChild(card);
  });
}

/* ---------- long-press context menu ---------- */
function openCtx(a) {
  ctxApp = a;
  $('ctxTitle').textContent = appName(a);
  var inDock = (S.settings.dock || []).indexOf(a.id) >= 0;
  $('ctxDock').textContent = inDock ? L('removeDock') : L('dock');
  $('ctx').hidden = false;
}
function askText(title, val, cb) {
  var box = document.createElement('div'); box.className = 'ctx modal';
  var inner = document.createElement('div'); inner.className = 'ctx-box';
  var t = document.createElement('div'); t.className = 'ctx-title'; t.textContent = title;
  var inp = document.createElement('input'); inp.className = 'pinput'; inp.value = val || ''; inp.dir = 'auto';
  var ok = document.createElement('button'); ok.className = 'ctxbtn'; ok.textContent = L('save');
  var no = document.createElement('button'); no.className = 'ctxbtn ghost'; no.textContent = L('cancel');
  ok.onclick = function () { var v = inp.value.trim(); document.body.removeChild(box); if (v) cb(v); };
  no.onclick = function () { document.body.removeChild(box); };
  inp.onkeydown = function (e) { if (e.key === 'Enter') ok.onclick(); };
  inner.append(t, inp, ok, no); box.appendChild(inner); document.body.appendChild(box);
  setTimeout(function () { inp.focus(); }, 30);
}
function pickFolder(cb) {
  var box = document.createElement('div'); box.className = 'ctx modal';
  var inner = document.createElement('div'); inner.className = 'ctx-box';
  var t = document.createElement('div'); t.className = 'ctx-title'; t.textContent = L('folder');
  inner.appendChild(t);
  (S.folders || []).forEach(function (f) {
    var b = document.createElement('button'); b.className = 'ctxbtn'; b.textContent = f.name;
    b.onclick = function () { document.body.removeChild(box); cb(f); };
    inner.appendChild(b);
  });
  var nf = document.createElement('button'); nf.className = 'ctxbtn'; nf.textContent = '＋ ' + L('newFolder');
  nf.onclick = function () {
    document.body.removeChild(box);
    askText(L('folderName'), '', function (v) {
      var f = { id: 'f' + Date.now().toString(36), name: v, apps: [] };
      S.folders = (S.folders || []).concat([f]);
      cb(f);
    });
  };
  inner.appendChild(nf);
  var cn = document.createElement('button'); cn.className = 'ctxbtn ghost'; cn.textContent = L('cancel');
  cn.onclick = function () { document.body.removeChild(box); };
  inner.appendChild(cn);
  box.appendChild(inner); document.body.appendChild(box);
}
function openFolder(f) {
  var box = document.createElement('section'); box.className = 'sheet modal';
  var head = document.createElement('div'); head.className = 'sheet-head';
  var h = document.createElement('h2'); h.textContent = f.name;
  var x = document.createElement('button'); x.className = 'iconbtn'; x.textContent = '×';
  x.onclick = function () { document.body.removeChild(box); };
  head.append(h, x);
  var g = document.createElement('div'); g.className = 'grid fgrid';
  f.apps.forEach(function (id) {
    var a = S.apps.find(function (y) { return y.id === id; });
    if (a) g.appendChild(tileEl(a));
  });
  if (!f.apps.length) { var p = document.createElement('div'); p.className = 'updmsg'; p.textContent = L('empty'); g.appendChild(p); }
  box.append(head, g); document.body.appendChild(box);
}

/* ---------- editor ---------- */
function openEditor(a) {
  editing = a || null;
  $('fName').value = a ? (a.name || a.en || '') : '';
  $('fUrl').value = a ? a.url : '';
  $('fIcon').value = a ? (a.icon || '') : '';
  $('addDel').hidden = !a;
  $('addTitle').textContent = a ? L('editApp') : L('newApp');
  $('add').hidden = false;
  setTimeout(function () { $('fName').focus(); }, 30);
}
function addSave() {
  var name = $('fName').value.trim();
  var url = norm($('fUrl').value);
  if (!url) { $('fUrl').focus(); return; }
  var icon = $('fIcon').value.trim();
  if (editing) {
    editing.name = name || host(url); editing.url = url; editing.icon = icon;
  } else {
    S.apps.push({ id: 'a' + Date.now().toString(36), name: name || host(url), en: name || host(url), url: url, icon: icon });
  }
  save({ apps: S.apps }).then(function () { $('add').hidden = true; editing = null; paintHome(); paintRecents(); });
}
function addDelete() {
  if (!editing) return;
  var id = editing.id;
  S.apps = S.apps.filter(function (x) { return x.id !== id; });
  S.settings.dock = (S.settings.dock || []).filter(function (x) { return x !== id; });
  S.recents = (S.recents || []).filter(function (x) { return x !== id; });
  (S.folders || []).forEach(function (f) { f.apps = f.apps.filter(function (x) { return x !== id; }); });
  save({ apps: S.apps, folders: S.folders, recents: S.recents, settings: { dock: S.settings.dock } })
    .then(function () { $('add').hidden = true; editing = null; paintHome(); paintRecents(); });
}

/* ---------- settings ---------- */
function setSize(k) {
  S.settings.size = k; save({ settings: { size: k } });
  FB.resize(k); paintSettings();
  if (current) { var a = current; setTimeout(function () { openApp(a); }, 150); }
}
function setUA(k) {
  S.settings.ua = k; save({ settings: { ua: k } });
  paintSettings();
  if (current) { var a = current; setTimeout(function () { openApp(a); }, 60); }
}
function openSettings() { $('settings').hidden = false; paintLabels(); }
function paintWalls() {
  var box = $('wallBtns'); if (!box) return;
  box.innerHTML = '';
  walls().forEach(function (w, i) {
    var b = document.createElement('button'); b.type = 'button'; b.style.background = w;
    if ((S.settings.wall || 0) === i) b.className = 'on';
    b.onclick = function () { S.settings.wall = i; save({ settings: { wall: i } }); applyTheme(); paintWalls(); };
    box.appendChild(b);
  });
}
function paintSettings() {
  var s = S.settings;
  $('themeBtn').textContent = L(s.theme === 'system' ? 'auto' : s.theme === 'light' ? 'light' : 'dark');
  $('adBtn').textContent = s.adblock ? L('on') : L('off');
  $('sizeBtn').textContent = L(s.size);
  $('uaBtn').textContent = L(s.ua);
  $('pinBtn').textContent = s.pin ? L('on') : L('off');
  paintWalls();
}
function paintLabels() {
  $('setTitle').textContent = L('settings');
  $('lLang').textContent = L('lang'); $('lTheme').textContent = L('theme'); $('lWall').textContent = L('wall');
  $('lAd').textContent = L('ad'); $('lSize').textContent = L('size'); $('lUa').textContent = L('ua');
  $('lPin').textContent = L('pin'); $('lVer').textContent = L('ver'); $('updBtn').textContent = L('check');
  $('limitNote').textContent = L('limit');
  $('lName').textContent = L('name'); $('lUrl').textContent = L('url'); $('lIcon').textContent = L('icon');
  $('addSave').textContent = L('save'); $('addDel').textContent = L('del');
  $('addTitle').textContent = editing ? L('editApp') : L('newApp');
  $('langBtn').textContent = S.settings.lang === 'ar' ? 'EN' : 'عربي';
  $('shadeTitle').textContent = L('shade');
  $('dSearch').placeholder = L('search');
  $('recTitle').textContent = L('recents'); $('recClear').textContent = L('clear');
  $('drawerBtn').title = L('allApps');
  $('nvBack').title = L('back'); $('nvHome').title = L('home');
  $('nvRecents').title = L('recents'); $('nvDrawer').title = L('apps');
  $('navHomeTop').title = L('home'); $('navReload').title = L('reload'); $('navExt').title = L('openExt');
  $('ctxEdit').textContent = L('edit'); $('ctxFolder').textContent = L('folder');
  $('ctxDel').textContent = L('del'); $('ctxCancel').textContent = L('cancel');
  paintSettings();
}
function checkUpd() {
  $('updMsg').textContent = L('checking');
  if (FB.isWeb) {
    FB.updateCheck().then(function (u) {
      $('updMsg').textContent = (u && u.latest && u.latest !== VERSION) ? L('found') + u.latest : L('latest');
    }).catch(function () { $('updMsg').textContent = L('fail'); });
    return;
  }
  FB.updateCheck().then(function (u) {
    if (u && u.latest && u.latest !== u.current) {
      $('updMsg').textContent = L('found') + u.latest;
      $('updBtn').textContent = L('updating'); $('updBtn').disabled = true;
      FB.updateInstall().then(function (r) {
        if (!r || !r.ok) { $('updMsg').textContent = L('latest'); $('updBtn').textContent = L('check'); $('updBtn').disabled = false; }
      });
    } else { $('updMsg').textContent = (u && u.error) ? L('fail') : L('latest'); }
  }).catch(function () { $('updMsg').textContent = L('fail'); });
}

/* ---------- wiring ---------- */
function wire() {
  $('statusbar').onclick = toggleShade;
  $('shadeClose').onclick = closeShade;
  $('setClose').onclick = function () { $('settings').hidden = true; };
  $('addClose').onclick = function () { $('add').hidden = true; editing = null; };
  $('addSave').onclick = addSave;
  $('addDel').onclick = addDelete;
  $('langBtn').onclick = function () {
    S.settings.lang = S.settings.lang === 'ar' ? 'en' : 'ar';
    save({ settings: { lang: S.settings.lang } }).then(function () {
      applyTheme(); paintLabels(); paintHome(); paintRecents(); paintTiles();
    });
  };
  $('themeBtn').onclick = function () {
    var o = ['system', 'light', 'dark']; var i = o.indexOf(S.settings.theme);
    S.settings.theme = o[(i + 1) % 3];
    save({ settings: { theme: S.settings.theme } }).then(function () { applyTheme(); paintSettings(); });
  };
  $('adBtn').onclick = function () {
    S.settings.adblock = !S.settings.adblock;
    save({ settings: { adblock: S.settings.adblock } }).then(paintSettings);
  };
  $('sizeBtn').onclick = function () { var o = ['small', 'phone', 'large']; var i = o.indexOf(S.settings.size); setSize(o[(i + 1) % 3]); };
  $('uaBtn').onclick = function () { var o = ['android', 'iphone', 'kindle', 'desktop']; var i = o.indexOf(S.settings.ua); setUA(o[(i + 1) % 4]); };
  $('pinBtn').onclick = function () {
    S.settings.pin = !S.settings.pin;
    save({ settings: { pin: S.settings.pin } }).then(paintSettings);
  };
  $('updBtn').onclick = checkUpd;
  $('drawerBtn').onclick = function () { showScreen('drawer'); try { $('dSearch').focus(); } catch (e) {} };
  $('dSearch').oninput = paintDrawer;
  $('nvBack').onclick = function () {
    if (!$('view').hidden && wv && wv.canGoBack && wv.canGoBack()) { wv.goBack(); return; }
    showScreen('home'); paintHome();
  };
  $('nvHome').onclick = function () { showScreen('home'); paintHome(); };
  $('nvRecents').onclick = function () { paintRecents(); showScreen('recents'); };
  $('nvDrawer').onclick = function () { showScreen('drawer'); try { $('dSearch').focus(); } catch (e) {} };
  $('recClear').onclick = function () { S.recents = []; save({ recents: [] }).then(paintRecents); };
  $('navHomeTop').onclick = function () { showScreen('home'); paintHome(); };
  $('navReload').onclick = function () { if (wv) wv.reload(); };
  $('navExt').onclick = function () { if (current) FB.openExternal(current.url); };
  $('ctxEdit').onclick = function () { var a = ctxApp; $('ctx').hidden = true; openEditor(a); };
  $('ctxFolder').onclick = function () {
    var a = ctxApp; $('ctx').hidden = true; if (!a) return;
    pickFolder(function (f) {
      if (f.apps.indexOf(a.id) < 0) f.apps = f.apps.concat([a.id]);
      S.settings.dock = (S.settings.dock || []).filter(function (x) { return x !== a.id; });
      save({ folders: S.folders, settings: { dock: S.settings.dock } }).then(paintHome);
    });
  };
  $('ctxDock').onclick = function () {
    var a = ctxApp; $('ctx').hidden = true; if (!a) return;
    var d = (S.settings.dock || []).slice();
    var i = d.indexOf(a.id);
    if (i >= 0) d.splice(i, 1);
    else { if (d.length >= 4) d.shift(); d.push(a.id); }
    (S.folders || []).forEach(function (f) { f.apps = f.apps.filter(function (x) { return x !== a.id; }); });
    S.settings.dock = d;
    save({ settings: { dock: d }, folders: S.folders }).then(paintHome);
  };
  $('ctxDel').onclick = function () {
    var a = ctxApp; $('ctx').hidden = true; if (!a) return;
    S.apps = S.apps.filter(function (x) { return x.id !== a.id; });
    S.settings.dock = (S.settings.dock || []).filter(function (x) { return x !== a.id; });
    S.recents = (S.recents || []).filter(function (x) { return x !== a.id; });
    (S.folders || []).forEach(function (f) { f.apps = f.apps.filter(function (x) { return x !== a.id; }); });
    save({ apps: S.apps, folders: S.folders, recents: S.recents, settings: { dock: S.settings.dock } })
      .then(function () { paintHome(); paintRecents(); });
  };
  $('ctxCancel').onclick = function () { $('ctx').hidden = true; };
  $('ctx').onclick = function (e) { if (e.target === $('ctx')) $('ctx').hidden = true; };

  var sy = null;
  $('home').addEventListener('pointerdown', function (e) { sy = e.clientY; });
  $('home').addEventListener('pointerup', function (e) {
    if (sy != null && sy - e.clientY > 70) { showScreen('drawer'); try { $('dSearch').focus(); } catch (er) {} }
    sy = null;
  });
  $('drawer').addEventListener('pointerdown', function (e) { sy = e.clientY; });
  $('drawer').addEventListener('pointerup', function (e) {
    if (sy != null && e.clientY - sy > 70) { showScreen('home'); paintHome(); }
    sy = null;
  });

  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    var mods = document.querySelectorAll('.modal');
    if (mods.length) { document.body.removeChild(mods[mods.length - 1]); return; }
    if (!$('ctx').hidden) { $('ctx').hidden = true; return; }
    if (!$('shade').hidden) { closeShade(); return; }
    if (!$('add').hidden) { $('add').hidden = true; editing = null; return; }
    if (!$('settings').hidden) { $('settings').hidden = true; return; }
    if (!$('view').hidden || !$('drawer').hidden || !$('recents').hidden) { showScreen('home'); paintHome(); return; }
    FB.hide();
  });
}

/* ---------- boot ---------- */
FB.getState().then(function (s) {
  if (s) S = s;
  if (!S.apps || !S.apps.length) {
    S.apps = DEF_APPS.map(function (d, i) {
      return { id: 'd' + i + Date.now().toString(36), name: d.name, en: d.en, url: d.url, icon: d.icon || '' };
    });
    save({ apps: S.apps });
  }
  if (!S.folders) S.folders = [];
  if (!S.recents) S.recents = [];
  if (!S.settings.dock) {
    S.settings.dock = S.apps.slice(0, 4).map(function (a) { return a.id; });
    save({ settings: { dock: S.settings.dock } });
  }
  if (S.settings.dim == null) S.settings.dim = 0;
  if (S.settings.wall == null) S.settings.wall = 0;
  applyTheme(); tick(); setInterval(tick, 15000); battery(); wifi();
  window.addEventListener('online', wifi); window.addEventListener('offline', wifi);
  paintHome(); paintRecents(); paintTiles(); paintLabels(); wire();
  FB.appVersion().then(function (v) { $('verVal').textContent = v; });
  if (FB.isWeb && $('dlrow')) {
    FB.updateCheck().then(function (u) {
      var d = (u && u.downloads) || {};
      var box = $('dlrow'); box.innerHTML = '';
      var items = [['mac_intel', 'ماك Intel'], ['mac_arm', 'ماك Apple Silicon'], ['windows', 'ويندوز'], ['android', 'أندرويد APK']];
      items.forEach(function (it) {
        if (!d[it[0]]) return;
        var a2 = document.createElement('a');
        a2.href = d[it[0]]; a2.textContent = it[1]; a2.target = '_blank'; a2.rel = 'noopener';
        box.appendChild(a2);
      });
      if (box.children.length) box.hidden = false;
    }).catch(function () {});
  }
  FB.onState(function (s2) {
    S = s2;
    if (!S.settings.dock) S.settings.dock = [];
    applyTheme(); paintHome(); paintRecents(); paintLabels();
  });
  if (location.hash === '#full') FB.resize('large');
});
