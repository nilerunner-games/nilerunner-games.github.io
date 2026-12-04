'use strict';
var VERSION = '1.0.0';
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
  { name: 'جوجل بلاي', en: 'Google Play', url: 'https://play.google.com/store' },
  { name: 'جيميل', en: 'Gmail', url: 'https://mail.google.com/' },
  { name: 'يوتيوب', en: 'YouTube', url: 'https://m.youtube.com/' },
  { name: 'آب ستور', en: 'App Store', url: 'https://apps.apple.com/' },
  { name: 'واتساب', en: 'WhatsApp', url: 'https://web.whatsapp.com/' },
  { name: 'خرائط', en: 'Maps', url: 'https://www.google.com/maps' },
  { name: 'ويكيبيديا', en: 'Wikipedia', url: 'https://ar.m.wikipedia.org/' },
  { name: 'إكس', en: 'X', url: 'https://x.com/' },
  { name: 'ريديت', en: 'Reddit', url: 'https://www.reddit.com/' },
  { name: 'ترجمة', en: 'Translate', url: 'https://translate.google.com/' },
  { name: 'إنستجرام', en: 'Instagram', url: 'https://www.instagram.com/' },
  { name: 'تيك توك', en: 'TikTok', url: 'https://www.tiktok.com/' }
];
var UA = {
  android: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Mobile Safari/537.36',
  iphone: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1',
  kindle: 'Mozilla/5.0 (Linux; U; en-US) AppleWebKit/528.5+ (KHTML, like Gecko, Safari/528.5+) Version/4.0 Kindle/3.0 (screen 600x800; rotate)',
  desktop: ''
};
var SIZE = { small: [360, 620], phone: [404, 720], large: [470, 840] };
var T = {
  ar: {
    hello: 'أهلاً', hint: 'اضغط على أي أيقونة تفتح الموقع جوه شاشة الموبايل', addApp: 'ضيف تطبيق', home: 'الرئيسية',
    back: 'رجوع', reload: 'تحديث', dev: 'الحجم والجهاز', settings: 'الإعدادات', lang: 'اللغة', theme: 'الوضع',
    ad: 'حجب الإعلانات', size: 'الحجم', ua: 'الجهاز', pin: 'النافذة فوق الكل', ver: 'الإصدار', check: 'تحقق من التحديثات',
    on: 'مفتوح', off: 'مقفول', auto: 'تلقائي', light: 'فاتح', dark: 'غامق', small: 'صغير', phone: 'موبايل', large: 'كبير',
    android: 'أندرويد', iphone: 'آيفون', kindle: 'كيندل', desktop: 'كمبيوتر', name: 'الاسم', url: 'الرابط',
    icon: 'أيقونة (اختياري)', save: 'حفظ', del: 'امسح', newApp: 'ضيف تطبيق', editApp: 'عدّل التطبيق',
    badUrl: 'اكتب رابط صحيح يبدأ بـ https://', latest: 'أنت على آخر نسخة', checking: 'بيتحقق…', found: 'فيه نسخة جديدة ',
    updating: 'بينزّل التحديث…', fail: 'مقدرتش أتحقق من التحديثات', needUrl: 'محتاج رابط', openExt: 'افتح في المتصفح',
    bigWin: 'افتح نافذة كبيرة', notePlay: 'جوجل بلاي بيفتح كموقع بس. البرنامج ده مابيثبّتش تطبيقات أندرويد على الماك.', noteStore: 'روابط التثبيت هنا بتفتح آب ستور الرسمي على الماك.', limit: 'بيشتغل على مواقع الويب بس. الألعاب والتطبيقات اللي في المتصفح شغالة، وملفات APK لأ.'
  },
  en: {
    hello: 'Hello', hint: 'Tap any icon to open that site in a phone-sized screen', addApp: 'Add app', home: 'Home',
    back: 'Back', reload: 'Reload', dev: 'Size & device', settings: 'Settings', lang: 'Language', theme: 'Theme',
    ad: 'Ad blocking', size: 'Window size', ua: 'Device', pin: 'Keep window on top', ver: 'Version', check: 'Check for updates',
    on: 'On', off: 'Off', auto: 'Auto', light: 'Light', dark: 'Dark', small: 'Small', phone: 'Phone', large: 'Large',
    android: 'Android', iphone: 'iPhone', kindle: 'Kindle', desktop: 'Desktop', name: 'Name', url: 'Link',
    icon: 'Icon (optional)', save: 'Save', del: 'Delete', newApp: 'Add app', editApp: 'Edit app',
    badUrl: 'Enter a valid link starting with https://', latest: 'You are on the latest version', checking: 'Checking…', found: 'New version ',
    updating: 'Downloading update…', fail: 'Could not check for updates', needUrl: 'A link is required', openExt: 'Open in browser',
    bigWin: 'Open a big window', notePlay: 'Google Play opens as a website only. This app does not install Android apps on the Mac.', noteStore: 'Install links here open the real App Store app on the Mac.', limit: 'Websites only. Browser apps and browser games work; APK files do not.'
  }
};
var S = { apps: [], settings: { theme: 'system', lang: 'ar', adblock: true, ua: 'android', size: 'phone' } };
var editing = null, current = null, wv = null;

function L(k) { return (T[S.settings.lang] && T[S.settings.lang][k]) || T.ar[k] || k; }
function host(u) { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return ''; } }
function norm(u) { u = String(u || '').trim(); if (!u) return ''; if (!/^https?:\/\//i.test(u)) u = 'https://' + u; return u; }
function save(patch) { return FB.setState(patch).then(function (s) { if (s) S = s; }); }

function applyTheme() {
  var t = S.settings.theme;
  var dark = t === 'dark' || (t === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  document.documentElement.lang = S.settings.lang;
  document.documentElement.dir = S.settings.lang === 'ar' ? 'rtl' : 'ltr';
}
function clock() {
  var d = new Date();
  $('clock').textContent = d.toLocaleTimeString(S.settings.lang === 'ar' ? 'ar-EG' : 'en-GB', { hour: '2-digit', minute: '2-digit' });
}
function paintLabels() {
  $('hello').textContent = L('hello');
  $('hint').textContent = L('hint');
  $('addLbl').textContent = L('addApp');
  $('navHome').title = L('home'); $('navHome2').textContent = L('home');
  $('navBack').textContent = L('back'); $('navReload').title = L('reload');
  $('navExt').title = L('openExt'); $('navMenu').textContent = L('dev');
  $('setTitle').textContent = L('settings');
  $('lLang').textContent = L('lang'); $('lTheme').textContent = L('theme'); $('lAd').textContent = L('ad');
  $('lSize').textContent = L('size'); $('lUa').textContent = L('ua'); $('lPin').textContent = L('pin');
  $('lVer').textContent = L('ver'); $('updBtn').textContent = L('check');
  $('limitNote').textContent = L('limit');
  $('lName').textContent = L('name'); $('lUrl').textContent = L('url'); $('lIcon').textContent = L('icon');
  $('addSave').textContent = L('save'); $('addDel').textContent = L('del');
  $('addTitle').textContent = editing ? L('editApp') : L('newApp');
  $('langBtn').textContent = S.settings.lang === 'ar' ? 'EN' : 'عربي';
  paintSettings();
}
function paintSettings() {
  var s = S.settings;
  $('themeBtn').textContent = L(s.theme === 'system' ? 'auto' : s.theme === 'light' ? 'light' : 'dark');
  $('adBtn').textContent = s.adblock ? L('on') : L('off');
  $('sizeBtn').textContent = L(s.size);
  $('uaBtn').textContent = L(s.ua);
  $('pinBtn2').textContent = s.pin ? L('on') : L('off');
  if ($('pinBtn')) $('pinBtn').textContent = s.pin ? L('on') : L('off');
  $('devFull').textContent = L('bigWin');
}
function paintGrid() {
  var g = $('grid'); g.innerHTML = '';
  S.apps.forEach(function (a) {
    var b = document.createElement('button');
    b.className = 'tile'; b.type = 'button';
    var ic = document.createElement('span'); ic.className = 'ic';
    var h = host(a.url);
    var src = a.icon || (h ? 'https://' + h + '/favicon.ico' : '');
    if (src) {
      var img = document.createElement('img'); img.src = src; img.alt = '';
      img.onerror = function () { img.remove(); ic.textContent = (a.name || a.en || '?').trim().charAt(0); };
      ic.appendChild(img);
    } else { ic.textContent = (a.name || '?').charAt(0); }
    var lbl = document.createElement('span'); lbl.className = 'lbl';
    lbl.textContent = (S.settings.lang === 'ar' ? (a.name || a.en) : (a.en || a.name)) || h;
    b.append(ic, lbl);
    b.onclick = function () { openApp(a); };
    b.oncontextmenu = function (e) { e.preventDefault(); openEditor(a); };
    g.appendChild(b);
  });
}
function showView(on) {
  $('home').hidden = on; $('view').hidden = !on;
  if (!on && wv) { try { wv.remove(); } catch (e) {} wv = null; current = null; }
}
function openApp(a) {
  if (FB.isWeb) { FB.openExternal(norm(a.url)); return; }
  current = a;
  showView(true);
  $('devMenu').hidden = true;
  $('urlChip').textContent = host(a.url);
  var wrap = $('webwrap'); wrap.innerHTML = '';
  var part = 'persist:fb-' + a.id;
  FB.useSession(part);
  wv = document.createElement('webview');
  wv.setAttribute('partition', part);
  if (UA[S.settings.ua]) wv.setAttribute('useragent', UA[S.settings.ua]);
  wv.setAttribute('allowpopups', '');
  wv.src = norm(a.url);
  wv.addEventListener('did-start-loading', function () { $('urlChip').textContent = host(a.url); });
  wv.addEventListener('page-title-updated', function (e) { if (e.title) $('urlChip').textContent = e.title; });
  wv.addEventListener('did-navigate', function (e) { try { $('urlChip').textContent = new URL(e.url).hostname.replace(/^www\./, ''); } catch (_) {} });
  wv.addEventListener('did-fail-load', function (e) {
    if (e.errorCode === -3) return;
    var wrap2 = $('webwrap');
    wrap2.innerHTML = '';
    var box = document.createElement('div');
    box.style.cssText = 'padding:24px;text-align:center;color:#334155;font-family:system-ui';
    box.textContent = (S.settings.lang === 'ar' ? 'الموقع مش راضي يفتح جوه البرنامج. جرّب تفتحه في المتصفح.' : 'This site will not load inside the app. Try opening it in your browser.');
    wrap2.appendChild(box); wv = null;
  });
  wv.addEventListener('new-window', function (e) { e.preventDefault(); FB.openExternal(e.url); });
  wv.addEventListener('will-navigate', function (e) {
    if (!/^https?:/i.test(e.url)) { e.preventDefault(); FB.openExternal(e.url); }
  });
  var noteEl = $('note');
  var hh = host(a.url);
  if (/play\.google\.com$/.test(hh)) { noteEl.textContent = L('notePlay'); noteEl.hidden = false; }
  else if (/apps\.apple\.com$/.test(hh)) { noteEl.textContent = L('noteStore'); noteEl.hidden = false; }
  else { noteEl.hidden = true; noteEl.textContent = ''; }
  wrap.appendChild(wv);
}
function paintSegs() {
  var sb = $('sizeBtns'); sb.innerHTML = '';
  ['small', 'phone', 'large'].forEach(function (k) {
    var b = document.createElement('button'); b.textContent = L(k);
    if (S.settings.size === k) b.className = 'on';
    b.onclick = function () { setSize(k); };
    sb.appendChild(b);
  });
  var ub = $('uaBtns'); ub.innerHTML = '';
  ['android', 'iphone', 'kindle', 'desktop'].forEach(function (k) {
    var b = document.createElement('button'); b.textContent = L(k);
    if (S.settings.ua === k) b.className = 'on';
    b.onclick = function () { setUA(k); };
    ub.appendChild(b);
  });
}
function setSize(k) {
  S.settings.size = k; save({ settings: { size: k } });
  FB.resize(k); paintSettings(); paintSegs();
  if (current) { var a = current; setTimeout(function () { openApp(a); }, 150); }
}
function setUA(k) {
  S.settings.ua = k; save({ settings: { ua: k } });
  paintSettings(); paintSegs();
  if (current) { var a = current; setTimeout(function () { openApp(a); }, 60); }
}
function openEditor(a) {
  editing = a || null;
  $('fName').value = a ? (a.name || '') : '';
  $('fUrl').value = a ? a.url : '';
  $('fIcon').value = a ? (a.icon || '') : '';
  $('addDel').hidden = !a;
  $('addTitle').textContent = a ? L('editApp') : L('newApp');
  $('add').hidden = false;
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
  save({ apps: S.apps }).then(function () { paintGrid(); $('add').hidden = true; editing = null; });
}
function addDelete() {
  if (!editing) return;
  S.apps = S.apps.filter(function (x) { return x.id !== editing.id; });
  save({ apps: S.apps }).then(function () { paintGrid(); $('add').hidden = true; editing = null; });
}
function checkUpd() {
  if (FB.isWeb) {
    $('updMsg').textContent = L('checking');
    FB.updateCheck().then(function (u) {
      if (u && u.latest && u.latest !== VERSION) { $('updMsg').textContent = L('found') + u.latest; }
      else { $('updMsg').textContent = L('latest'); }
    }).catch(function () { $('updMsg').textContent = L('fail'); });
    return;
  }
  $('updMsg').textContent = L('checking');
  FB.updateCheck().then(function (u) {
    if (u && u.latest && u.latest !== u.current) { $('updMsg').textContent = L('found') + u.latest; $('updBtn').textContent = L('updating'); $('updBtn').disabled = true;
      FB.updateInstall().then(function (r) { if (!r || !r.ok) { $('updMsg').textContent = L('latest'); $('updBtn').textContent = L('check'); $('updBtn').disabled = false; } });
    } else { $('updMsg').textContent = u && u.error ? L('fail') : L('latest'); }
  }).catch(function () { $('updMsg').textContent = L('fail'); });
}
function wire() {
  $('btnSettings').onclick = function () { $('settings').hidden = false; paintLabels(); };
  $('setClose').onclick = function () { $('settings').hidden = true; };
  $('btnHide').onclick = function () { FB.hide(); };
  $('btnAdd').onclick = function () { openEditor(null); };
  $('addClose').onclick = function () { $('add').hidden = true; editing = null; };
  $('addSave').onclick = addSave;
  $('addDel').onclick = addDelete;
  $('navHome').onclick = function () { showView(false); paintGrid(); };
  $('navHome2').onclick = function () { showView(false); paintGrid(); };
  $('navBack').onclick = function () { if (wv && wv.canGoBack()) wv.goBack(); };
  $('navReload').onclick = function () { if (wv) wv.reload(); };
  $('navExt').onclick = function () { if (current) FB.openExternal(current.url); };
  $('navMenu').onclick = function () { $('devMenu').hidden = !$('devMenu').hidden; paintSegs(); };
  $('devFull').onclick = function () { FB.openFull(); };
  $('langBtn').onclick = function () { S.settings.lang = S.settings.lang === 'ar' ? 'en' : 'ar'; save({ settings: { lang: S.settings.lang } }); applyTheme(); paintLabels(); paintGrid(); };
  $('themeBtn').onclick = function () {
    var order = ['system', 'light', 'dark'];
    var i = order.indexOf(S.settings.theme);
    S.settings.theme = order[(i + 1) % 3];
    save({ settings: { theme: S.settings.theme } }); applyTheme(); paintSettings();
  };
  $('adBtn').onclick = function () { S.settings.adblock = !S.settings.adblock; save({ settings: { adblock: S.settings.adblock } }); paintSettings(); };
  $('sizeBtn').onclick = function () { var o = ['small', 'phone', 'large']; var i = o.indexOf(S.settings.size); setSize(o[(i + 1) % 3]); };
  $('uaBtn').onclick = function () { var o = ['android', 'iphone', 'kindle', 'desktop']; var i = o.indexOf(S.settings.ua); setUA(o[(i + 1) % 4]); };
  $('pinBtn2').onclick = $('pinBtn').onclick = function () {
    S.settings.pin = !S.settings.pin; save({ settings: { pin: S.settings.pin } }); paintSettings();
  };
  $('updBtn').onclick = checkUpd;
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      if (!$('add').hidden) { $('add').hidden = true; editing = null; }
      else if (!$('settings').hidden) $('settings').hidden = true;
      else if (!current) FB.hide();
      else showView(false);
    }
  });
}
FB.getState().then(function (s) {
  if (s) S = s;
  if (!S.apps || !S.apps.length) {
    S.apps = DEF_APPS.map(function (d, i) { return { id: 'd' + i + Date.now().toString(36), name: d.name, en: d.en, url: d.url, icon: '' }; });
    save({ apps: S.apps });
  }
  applyTheme(); clock(); setInterval(clock, 20000); paintLabels(); paintGrid(); wire();
  FB.appVersion().then(function (v) { $('verVal').textContent = v; });
  if (FB.isWeb && $('dlrow')) {
    FB.updateCheck().then(function (u) {
      var d = (u && u.downloads) || {};
      var box = $('dlrow'); box.innerHTML = '';
      var items = [['mac_intel', 'ماك Intel'], ['mac_arm', 'ماك Apple Silicon'], ['windows', 'ويندوز'], ['android', 'أندرويد APK']];
      items.forEach(function (it) {
        if (!d[it[0]]) return;
        var a2 = document.createElement('a'); a2.href = d[it[0]]; a2.textContent = it[1]; a2.target = '_blank'; a2.rel = 'noopener';
        box.appendChild(a2);
      });
      if (box.children.length) box.hidden = false;
    }).catch(function () {});
  }
  FB.onState(function (s2) { S = s2; paintGrid(); paintSettings(); });
  if (location.hash === '#full') { FB.resize('large'); }
});
