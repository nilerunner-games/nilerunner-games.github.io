/* FreeZone secure shell v2 — passcode lock + encryption at rest for the paid apps.
   Loads app.js only after the vault is unlocked. Exposes window.FZSecure. */
(function () {
  'use strict';
  var S = document.currentScript, D = (S && S.dataset) || {};
  var APP = D.app || 'app', APPJS = D.appjs || 'app.js', VER = D.ver || '';
  var NAME_AR = D.nameAr || 'التطبيق', NAME_EN = D.nameEn || 'the app';
  var KEY = 'fz.vault.v2.' + APP, META = 'fz.meta.v2.' + APP, MIG = 'fz.migrate.' + APP;
  var V = window.VaultCore;

  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); return true; } catch (e) { return null; } }
  function lsd(k) { try { localStorage.removeItem(k); } catch (e) {} }

  var lang = 'ar';
  try { lang = (ls(APP + '.lang') === 'en') ? 'en' : 'ar'; } catch (e) {}

  var L = {
    ar: {
      app: NAME_AR, lockTitle: 'التطبيق مقفول', enterPin: 'اكتب كود القفل', pinPh: 'كود القفل', unlock: 'افتح',
      wrong: 'الكود غلط — جرّب تاني', wait: 'استنى {s} ثانية وحاول تاني', forgot: 'نسيت الكود؟',
      forgotHint: 'استخدم كود الاسترداد اللي طبعته وقت التثبيت.',
      recTitle: 'كود الاسترداد', recPh: 'كود الاسترداد', recOpen: 'افتح بالكود', recWrong: 'الكود مش صح',
      recNone: 'مفيش كود استرداد محفوظ للتطبيق ده. النسخة الاحتياطية اللي على فلاشة بتفتح بكود القفل أو كود الاسترداد اللي اتعملت بيه.',
      setupTitle: 'تأمين {app}', setupSub: 'كل بيانات {app} هتتخزن مشفّرة على الجهاز، ومحدش يفتحها من غير الكود بتاعك.',
      pinNew: 'اختار كود قفل (6 خانات على الأقل)', pinNew2: 'اكتبه تاني', pinHint: 'تلميح يفتكرك بالكود (اختياري)',
      pinShort: 'الكود لازم 6 خانات على الأقل', pinMismatch: 'الكودين مش زي بعض',
      start: 'ابدأ', back: 'رجوع', done: 'تمام', cancel: 'إلغاء', close: 'إغلاق', next: 'التالي',
      recIntro: 'كود الاسترداد هو طريقك الوحيد لو نسيت كود القفل. اطبعه أو اكتبه على ورقة وسيبه في مكان آمن — من غير الكود ومن غير نسخة احتياطية مفيش طريقة نرجّع البيانات.',
      recShow: 'كود الاسترداد بتاعك', recPrint: 'اطبع الكود', recCopy: 'انسخ', recCopied: 'اتنسخ',
      recConfirm: 'اكتب آخر 8 حروف من الكود عشان نتأكد إنك حفظته', recConfirmPh: 'آخر 8 حروف',
      recOk: 'الكود محفوظ صح', recBad: 'الكود مش مطابق — بص على الورقة واكتبه تاني',
      opening: 'بيفتح…', lockNow: 'اقفل دلوقتي', lockedIdle: 'اتقفل تلقائي بعد فترة من غير استخدام',
      cleared: 'مفيش بيانات للتطبيق على الجهاز ده',
      clearedSub: 'شكل المتصفح مسح بيانات الموقع (تنضيف بيانات، وضع تصفح خاص، أو متصفح جديد). مفيش حاجة اتمسحت من عندنا — البيانات كانت على الجهاز بس.',
      restoreFile: 'رجّع من نسخة احتياطية', damaged: 'البيانات المشفّرة تالفة',
      damagedSub: 'الملف اللي على الجهاز اتغيّر أو اتقطع، فالكود مش هيفتحه. ارجّع من نسخة احتياطية أو من النسخة اللي على فلاشة.',
      snapLatest: 'رجّع آخر نسخة تلقائية', quota: 'مساحة المتصفح خلصت — آخر تغيير مش اتحفظ. نزّل نسخة احتياطية حالاً وامسح بيانات قديمة.',
      fileBad: 'الملف ده مش نسخة احتياطية صحيحة', needPin: 'اكتب كود القفل بتاع النسخة',
      print: 'اطبع', printed: 'ورقة كود الاسترداد', printedNote: 'احتفظ بالورقة دي في مكان آمن. من غيرها ومن غير نسخة احتياطية مفيش طريقة لفتح البيانات لو نسيت الكود.',
      secTitle: 'الأمان والنسخ الاحتياطي', curPin: 'الكود الحالي', newPin: 'الكود الجديد', chgPin: 'غيّر الكود', pinChanged: 'اتغيّر الكود',
      idle: 'يقفل لوحده بعد', min: 'دقيقة', never: 'ما يقفلش لوحده',
      tabPin: 'كود القفل', tabRec: 'كود الاسترداد', tabSnap: 'نسخ محفوظة', tabFile: 'نسخة على فلاشة', tabInfo: 'معلومات',
      snapNow: 'اعمل نسخة دلوقتي', snapNone: 'مفيش نسخ محفوظة على الجهاز', snapRestore: 'استعادة',
      snapRestoreWarn: 'البيانات الحالية هتتبدل بالنسخة دي. نسخة من الوضع الحالي بتتحفظ الأول.', snapDone: 'اتعملت نسخة',
      exportT: 'نزّل نسخة مشفّرة', exportSub: 'ملف واحد تحطه على فلاشة أو درايف، بيفتح بكود القفل أو كود الاسترداد.',
      importT: 'رجّع من ملف', importSub: 'اختار ملف نسخة احتياطية (.fzbak) — بيفتح بكود القفل أو كود الاسترداد بتاع وقت ما اتعمل.',
      exportBtn: 'نزّل النسخة', importBtn: 'اختار ملف', lastExport: 'آخر نسخة على فلاشة', neverExp: 'ولا مرة',
      banner: 'بقالك {d} يوم من غير نسخة على فلاشة أو درايف. لو الجهاز ضاع، النسخة دي هي اللي هتنقذك.',
      bannerBtn: 'نزّل نسخة', bannerLater: 'بعدين', ver: 'الإصدار', noRec: 'مفيش كود استرداد', hasRec: 'كود الاسترداد محفوظ',
      hintShow: 'تلميحك', importOk: 'اترجع', err: 'حصلت مشكلة — جرّب تاني', needFile: 'اختار ملف الأول',
      created: 'اتعمل في', device: 'رقم الجهاز', dataSize: 'حجم البيانات', pass: 'الكود',
      auto: 'تلقائية', manual: 'يدوية', pre: 'قبل تغيير', snapAt: 'نسخة', recRegen: 'كود استرداد جديد',
      recRegenWarn: 'الكود القديم هيتلغي. لو مطبوع عندك، ارميه بعد ما تطبع الجديد.',
      recSaved: 'حفظت الكود', setupDone: 'التطبيق جاهز ومقفول'
    },
    en: {
      app: NAME_EN, lockTitle: 'App locked', enterPin: 'Enter your passcode', pinPh: 'Passcode',
      wrong: 'Wrong passcode — try again', wait: 'Wait {s}s and try again', forgot: 'Forgot the passcode?',
      forgotHint: 'Use the recovery code you printed when you set this up.',
      recTitle: 'Recovery code', recPh: 'Recovery code', recOpen: 'Unlock with code', recWrong: 'That code is not right',
      recNone: 'No recovery code is saved for this app. A backup file opens with the passcode or the recovery code it was made with.',
      setupTitle: 'Secure {app}', setupSub: 'Everything in {app} is stored encrypted on this device. Nobody opens it without your passcode.',
      pinNew: 'Choose a passcode (6 characters or more)', pinNew2: 'Type it again', pinHint: 'A hint that reminds you of it (optional)',
      pinShort: 'Use at least 6 characters', pinMismatch: 'The two passcodes differ',
      start: 'Start', back: 'Back', done: 'Done', cancel: 'Cancel', close: 'Close', next: 'Next',
      recIntro: 'The recovery code is your only way back if you forget the passcode. Print it or write it on paper and keep it safe — without it, and without a backup, the data cannot be recovered.',
      recShow: 'Your recovery code', recPrint: 'Print the code', recCopy: 'Copy', recCopied: 'Copied',
      recConfirm: 'Type the last 8 characters to prove you saved it', recConfirmPh: 'Last 8 characters',
      recOk: 'Saved correctly', recBad: 'Does not match — check the paper and type it again',
      opening: 'Opening…', lockNow: 'Lock now', lockedIdle: 'Locked automatically after a period of no use',
      cleared: 'No app data on this device',
      clearedSub: 'The browser appears to have cleared the site data (clear browsing data, private window, or a new browser). Nothing was deleted on our side — the data lived only on this device.',
      restoreFile: 'Restore from a backup', damaged: 'The encrypted data is damaged',
      damagedSub: 'The stored file changed or was cut short, so the passcode cannot open it. Restore a backup or the file copy you kept.',
      snapLatest: 'Restore the latest automatic copy', quota: 'Browser storage is full — the last change was not saved. Download a backup now and clear old data.',
      fileBad: 'That file is not a valid backup', needPin: 'Enter the passcode of that backup',
      print: 'Print', printed: 'Recovery code sheet', printedNote: 'Keep this sheet somewhere safe. Without it and without a backup there is no way to open the data if you forget the passcode.',
      secTitle: 'Security & backup', curPin: 'Current passcode', newPin: 'New passcode', chgPin: 'Change passcode', pinChanged: 'Passcode changed',
      idle: 'Lock automatically after', min: 'min', never: 'Never lock by itself',
      tabPin: 'Passcode', tabRec: 'Recovery code', tabSnap: 'Saved copies', tabFile: 'File copy', tabInfo: 'Info',
      snapNow: 'Make a copy now', snapNone: 'No copies saved on this device', snapRestore: 'Restore',
      snapRestoreWarn: 'Current data will be replaced by this copy. A copy of the current state is saved first.', snapDone: 'Copy made',
      exportT: 'Download an encrypted copy', exportSub: 'One file for a USB stick or Drive. It opens with the passcode or the recovery code.',
      importT: 'Restore from a file', importSub: 'Pick a backup file (.fzbak). It opens with the passcode or recovery code it was made with.',
      exportBtn: 'Download copy', importBtn: 'Choose file', lastExport: 'Last file copy', neverExp: 'never',
      banner: 'No file copy for {d} days. If this device is lost, that copy is what saves you.',
      bannerBtn: 'Download copy', bannerLater: 'Later', ver: 'Version', noRec: 'No recovery code', hasRec: 'Recovery code saved',
      hintShow: 'Your hint', importOk: 'Restored', err: 'Something went wrong — try again', needFile: 'Choose a file first',
      created: 'Set up on', device: 'Device', dataSize: 'Data size', pass: 'Passcode',
      auto: 'automatic', manual: 'manual', pre: 'before change', snapAt: 'Copy', recRegen: 'New recovery code',
      recRegenWarn: 'The old code stops working. Throw away the old printout once you print the new one.',
      recSaved: 'I saved it', setupDone: 'The app is ready and locked'
    }
  };
  function t(k, vars) {
    var s = (L[lang] && L[lang][k]) || L.ar[k] || k;
    if (vars) Object.keys(vars).forEach(function (v) { s = s.replace('{' + v + '}', vars[v]); });
    return s;
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  var vault = null, dek = null, mem = null, lastSealed = null, chain = Promise.resolve();
  var meta = {}, fails = 0, blockedUntil = 0, idleTimer = null, idleMs = 10 * 60 * 1000, busy = false, booted = false;
  var today = function () { return new Date().toISOString().slice(0, 10); };

  function readMig() { try { var m = sessionStorage.getItem(MIG); return m ? JSON.parse(m) : null; } catch (e) { return null; } }
  function readMeta() { try { meta = JSON.parse(ls(META) || '{}') || {}; } catch (e) { meta = {}; } }
  function writeMeta() { try { ls(META, JSON.stringify(meta)); } catch (e) {} }
  function cookieSeen() {
    try {
      if (document.cookie.indexOf('fz_' + APP + '=1') >= 0) return true;
      document.cookie = 'fz_' + APP + '=1;path=/;max-age=31536000;SameSite=Lax';
    } catch (e) {}
    return false;
  }

  var shell = null, card = null;
  function buildShell() {
    if (shell) return;
    shell = document.createElement('div');
    shell.className = 'fzShell';
    shell.id = 'fzShell';
    shell.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
    shell.innerHTML = '<div class="fzCard" id="fzCard"></div>';
    document.body.appendChild(shell);
    card = shell.firstChild;
    document.documentElement.classList.add('fzLocked');
  }
  function hideShell() {
    var s = shell; shell = null; card = null;
    document.documentElement.classList.remove('fzLocked');
    if (s) { s.classList.add('fzOut'); setTimeout(function () { try { s.remove(); } catch (e) {} }, 220); }
  }
  function logo() {
    return '<div class="fzLogo"><svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M6 10V8a6 6 0 0 1 12 0v2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><rect x="4" y="10" width="16" height="11" rx="2.5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="15.5" r="1.6" fill="currentColor"/></svg></div>';
  }
  function langBtn() { return '<button class="fzLang" type="button" data-fz="lang">' + (lang === 'ar' ? 'English' : 'العربية') + '</button>'; }
  function render(html) { buildShell(); card.innerHTML = html; wireShell(); }
  function err(msg) { var e = document.getElementById('fzErr'); if (e) e.textContent = msg || ''; }
  function btnBusy(id, on, label) { var b = document.getElementById(id); if (!b) return; b.disabled = !!on; if (label) b.textContent = label; }

  function wireShell() {
    if (!card) return;
    var b = card.querySelector('[data-fz]');
    if (!b) return;
    Array.prototype.forEach.call(card.querySelectorAll('[data-fz]'), function (el) {
      el.addEventListener('click', function () {
        var a = el.getAttribute('data-fz');
        if (a === 'lang') {
          lang = lang === 'ar' ? 'en' : 'ar';
          try { ls(APP + '.lang', lang); } catch (e) {}
          document.documentElement.lang = lang;
          document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
          if (shell) shell.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
          if (booted) { renderSec(); } else { route(); }
        } else if (a === 'forgot') { screenForgot(''); }
        else if (a === 'back') { screenUnlock(''); }
      });
    });
  }

  /* ------------------------------ screens ------------------------------ */
  function screenUnlock(msg) {
    readMeta();
    render(
      '<div class="fzHead">' + logo() + '<h1>' + esc(t('app')) + '</h1><p class="fzSub">' + esc(t('lockTitle')) + '</p></div>' +
      '<form class="fzForm" id="fzForm">' +
      '<label class="fzF"><span>' + esc(t('enterPin')) + '</span>' +
      '<input id="fzPin" type="password" autocomplete="current-password" spellcheck="false" autofocus placeholder="' + esc(t('pinPh')) + '"></label>' +
      (meta.hint ? '<p class="fzMini">' + esc(t('hintShow')) + ': ' + esc(meta.hint) + '</p>' : '') +
      '<button class="fzBtn" type="submit" id="fzGo">' + esc(t('unlock')) + '</button>' +
      '<p class="fzErr" id="fzErr">' + esc(msg || '') + '</p></form>' +
      '<div class="fzFoot"><button class="fzLink" type="button" data-fz="forgot">' + esc(t('forgot')) + '</button>' + langBtn() + '</div>'
    );
    var f = document.getElementById('fzForm');
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      if (busy) return;
      var v = document.getElementById('fzPin').value;
      if (!v) return;
      var wait = Math.ceil((blockedUntil - Date.now()) / 1000);
      if (wait > 0) return err(t('wait', { s: wait }));
      busy = true; btnBusy('fzGo', true, t('opening'));
      V.openPin(vault, v).then(function (r) {
        dek = r.dek; mem = r.text; lastSealed = null; fails = 0; blockedUntil = 0; busy = false;
        unlockOk();
      }).catch(function () {
        busy = false; btnBusy('fzGo', false);
        fails++;
        if (fails >= 5) blockedUntil = Date.now() + Math.min(300, 5 * Math.pow(2, fails - 5)) * 1000;
        err(t('wrong'));
        var el = document.getElementById('fzPin');
        if (el) { el.value = ''; el.focus(); }
        if (shell) { shell.classList.add('fzShake'); setTimeout(function () { shell.classList.remove('fzShake'); }, 420); }
      });
    });
    var i = document.getElementById('fzPin');
    if (i) setTimeout(function () { try { i.focus(); } catch (e) {} }, 60);
  }

  function screenForgot(msg) {
    render(
      '<div class="fzHead">' + logo() + '<h1>' + esc(t('recTitle')) + '</h1><p class="fzSub">' + esc(t('forgotHint')) + '</p></div>' +
      (vault && vault.rec
        ? '<form class="fzForm" id="fzRecForm"><label class="fzF"><span>' + esc(t('recPh')) + '</span>' +
          '<input id="fzRec" dir="ltr" autocomplete="off" spellcheck="false" placeholder="XXXX-XXXX-XXXX-XXXX-XXXX-XXXX" class="fzCode"></label>' +
          '<button class="fzBtn" type="submit" id="fzRecGo">' + esc(t('recOpen')) + '</button>' +
          '<p class="fzErr" id="fzErr">' + esc(msg || '') + '</p></form>'
        : '<p class="fzNote">' + esc(t('recNone')) + '</p>') +
      '<div class="fzFoot"><button class="fzLink" type="button" data-fz="back">' + esc(t('back')) + '</button>' + langBtn() + '</div>'
    );
    var f = document.getElementById('fzRecForm');
    if (f) f.addEventListener('submit', function (e) {
      e.preventDefault();
      if (busy) return;
      var c = document.getElementById('fzRec').value;
      if (!c) return;
      busy = true; btnBusy('fzRecGo', true, t('opening'));
      V.openRec(vault, c).then(function (r) {
        dek = r.dek; mem = r.text; lastSealed = null; busy = false;
        screenNewPin(''); // opened by recovery -> must set a new passcode
      }).catch(function () { busy = false; btnBusy('fzRecGo', false); err(t('recWrong')); });
    });
  }

  function screenSetup(msg) {
    render(
      '<div class="fzHead">' + logo() + '<h1>' + esc(t('setupTitle', { app: t('app') })) + '</h1><p class="fzSub">' + esc(t('setupSub', { app: t('app') })) + '</p></div>' +
      '<form class="fzForm" id="fzSetForm">' +
      '<label class="fzF"><span>' + esc(t('pinNew')) + '</span><input id="fzP1" type="password" autocomplete="new-password" spellcheck="false" autofocus></label>' +
      '<label class="fzF"><span>' + esc(t('pinNew2')) + '</span><input id="fzP2" type="password" autocomplete="new-password" spellcheck="false"></label>' +
      '<label class="fzF"><span>' + esc(t('pinHint')) + '</span><input id="fzHint" maxlength="40" autocomplete="off"></label>' +
      '<button class="fzBtn" type="submit" id="fzSetGo">' + esc(t('start')) + '</button>' +
      '<p class="fzErr" id="fzErr">' + esc(msg || '') + '</p></form>' +
      '<div class="fzFoot">' + langBtn() + '</div>'
    );
    document.getElementById('fzSetForm').addEventListener('submit', function (e) {
      e.preventDefault();
      if (busy) return;
      var p1 = document.getElementById('fzP1').value, p2 = document.getElementById('fzP2').value;
      var hint = document.getElementById('fzHint').value.trim();
      if (p1.length < 6) return err(t('pinShort'));
      if (p1 !== p2) return err(t('pinMismatch'));
      busy = true; btnBusy('fzSetGo', true, t('opening'));
      var rec = V.newRecoveryCode();
      var mig = readMig();
      V.create({ app: APP, pass: p1, text: (mig && mig.db) || '{}', recoveryCode: rec, hint: hint }).then(function (r) {
        if (mig && mig.dev) { try { ls('device.id', mig.dev); } catch (e) {} }
        vault = r.vault; dek = r.dek; mem = (mig && mig.db) || '{}';
        meta = { created: new Date().toISOString(), hint: hint, exports: '', idle: 10 };
        writeMeta(); cookieSeen();
        sealNow().then(function () { busy = false; screenRecovery(rec, true); });
      }).catch(function (e) { busy = false; btnBusy('fzSetGo', false); err(t('err')); });
    });
  }

  function screenNewPin(msg) {
    render(
      '<div class="fzHead">' + logo() + '<h1>' + esc(t('pinNew')) + '</h1><p class="fzSub">' + esc(t('recTitle')) + '</p></div>' +
      '<form class="fzForm" id="fzNpForm">' +
      '<label class="fzF"><span>' + esc(t('pinNew')) + '</span><input id="fzNp1" type="password" autocomplete="new-password" autofocus></label>' +
      '<label class="fzF"><span>' + esc(t('pinNew2')) + '</span><input id="fzNp2" type="password" autocomplete="new-password"></label>' +
      '<button class="fzBtn" type="submit" id="fzNpGo">' + esc(t('done')) + '</button>' +
      '<p class="fzErr" id="fzErr">' + esc(msg || '') + '</p></form>'
    );
    document.getElementById('fzNpForm').addEventListener('submit', function (e) {
      e.preventDefault();
      if (busy) return;
      var p1 = document.getElementById('fzNp1').value, p2 = document.getElementById('fzNp2').value;
      if (p1.length < 6) return err(t('pinShort'));
      if (p1 !== p2) return err(t('pinMismatch'));
      busy = true; btnBusy('fzNpGo', true, t('opening'));
      V.setPin(vault, dek, p1, meta.hint || '').then(function (v) {
        vault = v; return sealNow();
      }).then(function () { busy = false; unlockOk(); })
        .catch(function () { busy = false; btnBusy('fzNpGo', false); err(t('err')); });
    });
  }

  function screenRecovery(code, firstRun) {
    var last8 = V.normCode(code).slice(-8);
    render(
      '<div class="fzHead">' + logo() + '<h1>' + esc(t('recShow')) + '</h1><p class="fzSub">' + esc(t('recIntro')) + '</p></div>' +
      '<div class="fzCodeBox" id="fzCodeBox">' + esc(code) + '</div>' +
      '<div class="fzRow"><button class="fzBtn2" type="button" id="fzPrint">' + esc(t('recPrint')) + '</button>' +
      '<button class="fzBtn2" type="button" id="fzCopy">' + esc(t('recCopy')) + '</button></div>' +
      '<form class="fzForm" id="fzCForm"><label class="fzF"><span>' + esc(t('recConfirm')) + '</span>' +
      '<input id="fzC8" dir="ltr" autocomplete="off" spellcheck="false" class="fzCode" placeholder="' + esc(t('recConfirmPh')) + '"></label>' +
      '<button class="fzBtn" type="submit" id="fzCGo">' + esc(firstRun ? t('start') : t('done')) + '</button>' +
      '<p class="fzErr" id="fzErr"></p></form>'
    );
    document.getElementById('fzCopy').addEventListener('click', function () {
      try {
        navigator.clipboard.writeText(code).then(function () { err(t('recCopied')); }, function () {});
      } catch (e) {}
    });
    document.getElementById('fzPrint').addEventListener('click', function () { printSheet(code); });
    document.getElementById('fzCForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var v = V.normCode(document.getElementById('fzC8').value);
      if (v !== last8) return err(t('recBad'));
      if (firstRun) {
        meta.recAt = new Date().toISOString(); writeMeta();
        var mig = readMig();
        if (mig && mig.from) { try { sessionStorage.removeItem(MIG); } catch (e) {} window.name = 'FZACK1'; location.replace(mig.from); return; }
        unlockOk();
      }
      else { renderSec(); }
    });
  }

  function screenCleared(corrupt) {
    readMeta();
    render(
      '<div class="fzHead">' + logo() + '<h1>' + esc(t(corrupt ? 'damaged' : 'cleared')) + '</h1><p class="fzSub">' + esc(t(corrupt ? 'damagedSub' : 'clearedSub')) + '</p></div>' +
      '<div class="fzForm">' +
      (meta.created ? '<p class="fzMini">' + esc(t('created')) + ': ' + esc(new Date(meta.created).toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-GB')) + '</p>' : '') +
      '<button class="fzBtn" type="button" id="fzRestore">' + esc(t('restoreFile')) + '</button>' +
      (corrupt ? '<button class="fzBtn2" type="button" id="fzSnap">' + esc(t('snapLatest')) + '</button>' : '') +
      '<p class="fzErr" id="fzErr"></p></div>' +
      '<div class="fzFoot">' + langBtn() + '</div>'
    );
    document.getElementById('fzRestore').addEventListener('click', function () { pickFile(); });
    var sn = document.getElementById('fzSnap');
    if (sn) sn.addEventListener('click', function () { restoreLatestSnap(); });
  }

  function printSheet(code) {
    var w = window.open('', '_blank');
    if (!w) { try { navigator.clipboard.writeText(code); } catch (e) {} return err(t('recCopied')); }
    var when = new Date().toLocaleString(lang === 'ar' ? 'ar-EG' : 'en-GB');
    w.document.write('<!doctype html><html dir="' + (lang === 'ar' ? 'rtl' : 'ltr') + '"><head><meta charset="utf-8"><title>' +
      esc(t('printed')) + ' — ' + esc(t('app')) + '</title><style>body{font:16px/1.6 system-ui,sans-serif;padding:36px;max-width:640px;margin:auto;color:#111}' +
      'h1{font-size:20px;margin:0 0 4px}.code{font:600 22px/1.6 ui-monospace,Menlo,monospace;letter-spacing:.12em;border:2px dashed #333;border-radius:10px;padding:14px;text-align:center;margin:18px 0}' +
      'p{margin:8px 0}small{color:#555}</style></head><body><h1>' + esc(t('app')) + '</h1><p>' + esc(t('printed')) + ' — ' + esc(when) + '</p>' +
      '<div class="code">' + esc(code) + '</div><p>' + esc(t('printedNote')) + '</p>' +
      '<p><small>FreeZone — Designed by Mohamed Elaidy</small></p></body></html>');
    w.document.close();
    setTimeout(function () { try { w.print(); } catch (e) {} }, 350);
  }

  /* ------------------------------ sealing ------------------------------ */
  function quotaAlert() {
    if (document.getElementById('fzQuota')) return;
    var d = document.createElement('div');
    d.id = 'fzQuota';
    d.className = 'fzQuota';
    d.innerHTML = '<div><b>' + esc(t('quota')) + '</b><div class="fzRow"><button class="fzBtn" type="button" id="fzQuotaBk">' + esc(t('quotaBtn')) + '</button>' +
      '<button class="fzBtn2" type="button" id="fzQuotaX">' + esc(t('close')) + '</button></div></div>';
    document.body.appendChild(d);
    document.getElementById('fzQuotaBk').addEventListener('click', function () { exportBackup(); });
    document.getElementById('fzQuotaX').addEventListener('click', function () { d.remove(); });
  }

  function sealNow() {
    if (!vault || !dek) return Promise.resolve(false);
    var text = mem == null ? '{}' : mem;
    return V.reseal(vault, dek, text).then(function (v) {
      var s = V.pack(v);
      var ok = ls(KEY, s);
      if (ok === null) { quotaAlert(); return false; }
      vault = v; lastSealed = text; return true;
    }).catch(function () { return false; });
  }
  function flush() {
    chain = chain.then(function () { return sealNow(); }).catch(function () {});
    return chain;
  }

  /* ------------------------------ snapshots ------------------------------ */
  function idb() {
    return new Promise(function (res, rej) {
      var r = indexedDB.open('fz-snap', 1);
      r.onupgradeneeded = function () { var db = r.result; if (!db.objectStoreNames.contains('snaps')) db.createObjectStore('snaps', { keyPath: 'id' }); };
      r.onsuccess = function () { res(r.result); };
      r.onerror = function () { rej(r.error); };
    });
  }
  function snapPut(kind) {
    if (!vault) return Promise.resolve();
    return idb().then(function (db) {
      return new Promise(function (res, rej) {
        var tx = db.transaction('snaps', 'readwrite'), st = tx.objectStore('snaps');
        var rec = { id: APP + ':' + Date.now(), app: APP, ts: Date.now(), kind: kind, vault: V.pack(vault) };
        st.put(rec);
        tx.oncomplete = function () { res(rec); };
        tx.onerror = function () { rej(tx.error); };
      });
    }).then(function () { return snapPrune(); }).catch(function () {});
  }
  function snapList() {
    return idb().then(function (db) {
      return new Promise(function (res) {
        var tx = db.transaction('snaps', 'readonly'), st = tx.objectStore('snaps'), out = [];
        var rq = st.openCursor();
        rq.onsuccess = function () {
          var c = rq.result;
          if (c) { if (c.value.app === APP) out.push(c.value); c.continue(); } else res(out.sort(function (a, b) { return b.ts - a.ts; }));
        };
        rq.onerror = function () { res([]); };
      });
    }).catch(function () { return []; });
  }
  function snapPrune() {
    return snapList().then(function (list) {
      var extra = list.slice(5);
      if (!extra.length) return;
      return idb().then(function (db) {
        var tx = db.transaction('snaps', 'readwrite'), st = tx.objectStore('snaps');
        extra.forEach(function (r) { st.delete(r.id); });
      });
    }).catch(function () {});
  }
  function dailySnap() {
    if (!vault) return;
    var day = today();
    if (meta.lastSnapDay === day) return;
    meta.lastSnapDay = day; writeMeta();
    snapPut('auto');
  }

  /* ------------------------------ files ------------------------------ */
  function download(name, text, mime) {
    try {
      var b = new Blob([text], { type: mime || 'application/octet-stream' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(b); a.download = name;
      document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1200);
      return true;
    } catch (e) { return false; }
  }
  function exportBackup() {
    if (!vault) return;
    var day = today();
    var payload = { format: 'fz-backup', v: 1, app: APP, name: t('app'), created: new Date().toISOString(), vault: vault };
    download('FreeZone-' + APP + '-' + day + '.fzbak', JSON.stringify(payload), 'application/json');
    meta.exports = day; writeMeta();
    if (typeof window.__fzOnExport === 'function') { try { window.__fzOnExport(); } catch (e) {} }
  }
  function pickFile() {
    var inp = document.createElement('input');
    inp.type = 'file'; inp.accept = '.fzbak,application/json';
    inp.addEventListener('change', function () {
      var f = inp.files && inp.files[0];
      if (!f) return;
      var fr = new FileReader();
      fr.onload = function () { importText(String(fr.result)); };
      fr.readAsText(f);
    });
    inp.click();
  }
  function importText(txt) {
    var p;
    try { p = JSON.parse(txt); } catch (e) { return toast(t('fileBad')); }
    if (!p || p.format !== 'fz-backup' || !p.vault) return toast(t('fileBad'));
    if (p.app !== APP) return toast(t('wrongVault', { a: p.app }));
    var v;
    try { v = V.unpack(JSON.stringify(p.vault)); } catch (e) { return toast(t('fileBad')); }
    askSecret(t('needPin'), '').then(function (secret) {
      return V.openPin(v, secret).then(function (r) { return { r: r, via: 'pin' }; },
        function () { return v.rec ? V.openRec(v, secret).then(function (r) { return { r: r, via: 'rec' }; }) : Promise.reject(new Error('bad')); });
    }).then(function (o) {
      var prev = vault ? snapPut('pre') : Promise.resolve();
      return prev.then(function () {
        vault = v; dek = o.r.dek; mem = o.r.text; lastSealed = null;
        if (!meta.created) { meta = { created: new Date().toISOString() }; writeMeta(); }
        cookieSeen();
        return sealNow().then(function () {
          if (o.via === 'rec') { busy = false; screenNewPin(t('importOk')); return; }
          hideShell(); booted = false; unlockOk();
        });
      });
    }).catch(function () { toast(t('err')); });
  }

  /* ------------------------------ app boot ------------------------------ */
  function loadApp() {
    if (document.getElementById('fzApp')) return;
    var s = document.createElement('script');
    s.id = 'fzApp'; s.src = APPJS + (VER ? '?v=' + VER : '');
    s.async = false;
    s.onerror = function () { toast(t('err')); };
    document.body.appendChild(s);
  }
  function unlockOk() {
    readMeta();
    hideShell();
    dailySnap();
    weeklyPrompt();
    loadApp();
    startIdle();
  }
  function startIdle() {
    clearTimeout(idleTimer);
    var m = Number(meta.idle);
    idleMs = (m === 0 ? 0 : (m || 10) * 60000);
    if (!idleMs) return;
    ['pointerdown', 'keydown', 'touchstart', 'wheel'].forEach(function (ev) {
      document.addEventListener(ev, bumpIdle, { passive: true });
    });
    bumpIdle();
  }
  function bumpIdle() {
    clearTimeout(idleTimer);
    if (!idleMs || !vault || shell) return;
    idleTimer = setTimeout(function () { lockNow(true); }, idleMs);
  }
  function lockNow(auto) {
    if (!vault) return;
    if (typeof window.__fzBeforeLock === 'function') { try { window.__fzBeforeLock(); } catch (e) {} }
    flush().then(function () { screenUnlock(auto ? t('lockedIdle') : ''); });
  }
  function weeklyPrompt() {
    if (!meta.exports) { meta.exports = today(); writeMeta(); return; }
    var days = Math.floor((Date.now() - new Date(meta.exports + 'T00:00:00').getTime()) / 86400000);
    if (days < 7) return;
    if (document.getElementById('fzWeek')) return;
    var d = document.createElement('div');
    d.id = 'fzWeek'; d.className = 'fzBanner';
    d.innerHTML = '<span>' + esc(t('banner', { d: days })) + '</span>' +
      '<button type="button" id="fzWeekGo">' + esc(t('bannerBtn')) + '</button>' +
      '<button type="button" id="fzWeekX" aria-label="close">×</button>';
    document.body.appendChild(d);
    document.getElementById('fzWeekGo').addEventListener('click', function () { exportBackup(); d.remove(); });
    document.getElementById('fzWeekX').addEventListener('click', function () { d.remove(); });
  }

  /* ------------------------------ small ui ------------------------------ */
  function toast(msg) {
    var d = document.createElement('div');
    d.className = 'fzToast'; d.textContent = msg;
    document.body.appendChild(d);
    setTimeout(function () { d.classList.add('fzOut'); setTimeout(function () { d.remove(); }, 250); }, 2600);
  }
  function askSecret(title, kind) {
    return new Promise(function (res) {
      buildShell();
      var prev = card.innerHTML;
      card.innerHTML = '<div class="fzHead">' + logo() + '<h1>' + esc(title) + '</h1></div>' +
        '<form class="fzForm" id="fzAsk"><label class="fzF"><input id="fzAskIn" type="password" autocomplete="off" spellcheck="false" autofocus></label>' +
        '<button class="fzBtn" type="submit">' + esc(t('done')) + '</button>' +
        '<button class="fzBtn2" type="button" id="fzAskX">' + esc(t('cancel')) + '</button></form>';
      setTimeout(function () { try { document.getElementById('fzAskIn').focus(); } catch (e) {} }, 50);
      document.getElementById('fzAsk').addEventListener('submit', function (e) {
        e.preventDefault();
        var v = document.getElementById('fzAskIn').value;
        if (!v) return;
        res(v);
      });
      document.getElementById('fzAskX').addEventListener('click', function () { card.innerHTML = prev; res(''); });
    });
  }
  function restoreLatestSnap() {
    snapList().then(function (list) {
      if (!list.length) return toast(t('snapNone'));
      askSecret(t('needPin'), '').then(function (secret) {
        return V.openPin(V.unpack(list[0].vault), secret);
      }).then(function (r) {
        vault = V.unpack(list[0].vault); dek = r.dek; mem = r.text; lastSealed = null;
        return sealNow().then(function () { unlockOk(); });
      }).catch(function () { toast(t('err')); });
    });
  }

  /* ------------------------------ security panel ------------------------------ */
  var tab = 'pin';
  function renderSec(msg) {
    buildShell();
    readMeta();
    var body = '';
    if (tab === 'pin') {
      body = '<form class="fzForm" id="fzChg">' +
        '<label class="fzF"><span>' + esc(t('curPin')) + '</span><input id="fzCur" type="password" autocomplete="off"></label>' +
        '<label class="fzF"><span>' + esc(t('newPin')) + '</span><input id="fzN1" type="password" autocomplete="new-password"></label>' +
        '<label class="fzF"><span>' + esc(t('pinNew2')) + '</span><input id="fzN2" type="password" autocomplete="new-password"></label>' +
        '<button class="fzBtn" type="submit" id="fzChgGo">' + esc(t('chgPin')) + '</button>' +
        '<p class="fzErr" id="fzErr">' + esc(msg || '') + '</p></form>' +
        '<div class="fzSep"></div><label class="fzF"><span>' + esc(t('idle')) + '</span><select id="fzIdle">' +
        [5, 10, 30, 0].map(function (m) { var cur = Number(meta.idle) || 10; return '<option value="' + m + '"' + (cur === m ? ' selected' : '') + '>' + (m ? m + ' ' + t('min') : t('never')) + '</option>'; }).join('') +
        '</select></label>';
    } else if (tab === 'rec') {
      body = '<p class="fzNote">' + esc(t('recIntro')) + '</p>' +
        '<p class="fzMini">' + esc(vault && vault.rec ? t('hasRec') : t('noRec')) + '</p>' +
        '<button class="fzBtn2" type="button" id="fzRecNew">' + esc(t('recRegen')) + '</button>' +
        '<p class="fzMini">' + esc(t('recRegenWarn')) + '</p>';
    } else if (tab === 'snap') {
      body = '<div id="fzSnapList" class="fzList"><p class="fzMini">…</p></div>' +
        '<button class="fzBtn2" type="button" id="fzSnapNow">' + esc(t('snapNow')) + '</button>';
    } else if (tab === 'file') {
      body = '<p class="fzMini"><b>' + esc(t('exportT')) + '</b><br>' + esc(t('exportSub')) + '</p>' +
        '<button class="fzBtn" type="button" id="fzExp">' + esc(t('exportBtn')) + '</button>' +
        '<p class="fzMini">' + esc(t('lastExport')) + ': ' + esc(meta.exports || t('neverExp')) + '</p>' +
        '<div class="fzSep"></div><p class="fzMini"><b>' + esc(t('importT')) + '</b><br>' + esc(t('importSub')) + '</p>' +
        '<button class="fzBtn2" type="button" id="fzImp">' + esc(t('importBtn')) + '</button>';
    } else {
      body = '<dl class="fzDl">' +
        '<dt>' + esc(t('appName')) + '</dt><dd>' + esc(t('app')) + '</dd>' +
        '<dt>' + esc(t('ver')) + '</dt><dd>' + esc(VER || '—') + '</dd>' +
        '<dt>' + esc(t('created')) + '</dt><dd>' + esc(meta.created ? new Date(meta.created).toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-GB') : '—') + '</dd>' +
        '<dt>' + esc(t('device')) + '</dt><dd dir="ltr">' + esc((ls('device.id') || '').slice(0, 10) || '—') + '</dd>' +
        '<dt>' + esc(t('dataSize')) + '</dt><dd>' + esc(Math.round((mem || '').length / 1024) + ' KB') + '</dd>' +
        '<dt>' + esc(t('recTitle')) + '</dt><dd>' + esc(vault && vault.rec ? t('hasRec') : t('noRec')) + '</dd></dl>';
    }
    var tabs = [['pin', 'tabPin'], ['rec', 'tabRec'], ['snap', 'tabSnap'], ['file', 'tabFile'], ['info', 'tabInfo']];
    card.innerHTML = '<div class="fzHead fzSecHead">' + logo() + '<h1>' + esc(t('secTitle')) + '</h1></div>' +
      '<div class="fzTabs">' + tabs.map(function (x) {
        return '<button type="button" class="fzTab' + (tab === x[0] ? ' on' : '') + '" data-tab="' + x[0] + '">' + esc(t(x[1])) + '</button>';
      }).join('') + '</div><div class="fzSecBody">' + body + '</div>' +
      '<div class="fzFoot"><button class="fzBtn2" type="button" id="fzSecClose">' + esc(t('close')) + '</button>' +
      '<button class="fzLink" type="button" id="fzSecLock">' + esc(t('lockNow')) + '</button>' + langBtn() + '</div>';
    wireShell();
    Array.prototype.forEach.call(card.querySelectorAll('[data-tab]'), function (b) {
      b.addEventListener('click', function () { tab = b.getAttribute('data-tab'); renderSec(); });
    });
    document.getElementById('fzSecClose').addEventListener('click', function () { hideShell(); });
    document.getElementById('fzSecLock').addEventListener('click', function () { lockNow(false); });
    var chg = document.getElementById('fzChg');
    if (chg) chg.addEventListener('submit', function (e) {
      e.preventDefault();
      var cur = document.getElementById('fzCur').value, a = document.getElementById('fzN1').value, b = document.getElementById('fzN2').value;
      if (a.length < 6) return err(t('pinShort'));
      if (a !== b) return err(t('pinMismatch'));
      btnBusy('fzChgGo', true, t('opening'));
      V.openPin(vault, cur).then(function () {
        return V.setPin(vault, dek, a, meta.hint || '');
      }).then(function (v) { vault = v; return sealNow(); })
        .then(function () { snapPut('pre'); renderSec(t('pinChanged')); })
        .catch(function () { btnBusy('fzChgGo', false); err(t('wrong')); });
    });
    var idle = document.getElementById('fzIdle');
    if (idle) idle.addEventListener('change', function () {
      meta.idle = Number(idle.value) || 0; writeMeta(); startIdle();
    });
    var rn = document.getElementById('fzRecNew');
    if (rn) rn.addEventListener('click', function () {
      askSecret(t('curPin'), '').then(function (secret) {
        return V.openPin(vault, secret).then(function () {
          var code = V.newRecoveryCode();
          return V.setRec(vault, dek, code).then(function (v) {
            vault = v; return sealNow().then(function () { return code; });
          });
        });
      }).then(function (code) { if (code) { snapPut('pre'); screenRecovery(code, false); } })
        .catch(function () { toast(t('wrong')); });
    });
    var exp = document.getElementById('fzExp');
    if (exp) exp.addEventListener('click', function () { exportBackup(); renderSec(t('lastExport') + ': ' + meta.exports); });
    var imp = document.getElementById('fzImp');
    if (imp) imp.addEventListener('click', function () { pickFile(); });
    var sn = document.getElementById('fzSnapNow');
    if (sn) sn.addEventListener('click', function () { snapPut('manual').then(function () { renderSec(t('snapDone')); }); });
    var listEl = document.getElementById('fzSnapList');
    if (listEl) snapList().then(function (list) {
      if (!list.length) { listEl.innerHTML = '<p class="fzMini">' + esc(t('snapNone')) + '</p>'; return; }
      listEl.innerHTML = list.map(function (r, i) {
        var d = new Date(r.ts).toLocaleString(lang === 'ar' ? 'ar-EG' : 'en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
        return '<div class="fzSnapRow"><span>' + esc(d) + ' · ' + esc(t(r.kind === 'auto' ? 'auto' : r.kind === 'pre' ? 'pre' : 'manual')) + '</span>' +
          '<button type="button" data-snap="' + i + '">' + esc(t('snapRestore')) + '</button></div>';
      }).join('');
      Array.prototype.forEach.call(listEl.querySelectorAll('[data-snap]'), function (b) {
        b.addEventListener('click', function () {
          var r = list[Number(b.getAttribute('data-snap'))];
          if (!confirm(t('snapRestoreWarn'))) return;
          askSecret(t('needPin'), '').then(function (secret) {
            var sv = V.unpack(r.vault);
            return V.openPin(sv, secret).then(function (o) {
              return { sv: sv, o: o };
            });
          }).then(function (x) {
            return snapPut('pre').then(function () {
              vault = x.sv; dek = x.o.dek; mem = x.o.text; lastSealed = null;
              return sealNow().then(function () { hideShell(); booted = false; unlockOk(); location.reload(); });
            });
          }).catch(function () { toast(t('err')); });
        });
      });
    });
  }

  /* ------------------------------ public api + boot ------------------------------ */
  window.FZSecure = {
    read: function () { return mem; },
    write: function (str) { mem = String(str); flush(); },
    lock: function () { lockNow(false); },
    openPanel: function () { tab = 'pin'; renderSec(); },
    export: exportBackup,
    snap: function () { return snapPut('manual'); },
    meta: function () { return meta; }
  };
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') flush(); });
  window.addEventListener('pagehide', function () { flush(); });

  function route() {
    var raw = ls(KEY);
    if (raw) {
      try { vault = V.unpack(raw); } catch (e) { return screenCleared(true); }
      return V.sha256(vault.data.ct).then(function (h) {
        if (vault.sum && h !== vault.sum) return screenCleared(true);
        screenUnlock('');
      }).catch(function () { screenUnlock(''); });
    }
    readMeta();
    if (readMig()) return screenSetup('');
    if (meta.created || cookieSeen()) return screenCleared(false);
    screenSetup('');
  }

  function addHeaderButton() {
    if (!D.mount) return;
    var host = document.querySelector(D.mount);
    if (!host) return;
    if (host.querySelector('.fzSecBtn')) return;
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'fzSecBtn';
    b.innerHTML = '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path d="M6 10V8a6 6 0 0 1 12 0v2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><rect x="4" y="10" width="16" height="11" rx="2.5" fill="none" stroke="currentColor" stroke-width="2"/></svg><span>' + esc(lang === 'ar' ? 'الأمان' : 'Security') + '</span>';
    b.addEventListener('click', function () { window.FZSecure.openPanel(); });
    host.appendChild(b);
  }
  window.__fzAddHeader = addHeaderButton;
  setTimeout(function () { try { addHeaderButton(); } catch (e) {} }, 400);

  document.documentElement.lang = lang;
  if (document.body) route();
  else document.addEventListener('DOMContentLoaded', route);
})();
