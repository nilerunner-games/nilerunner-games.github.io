/* حضرتك / Hadretak — clinic appointments. All data stays on the device. */
(function () {
  'use strict';
  const KEY = 'hadretak.db.v1';
  const PRODUCT_ID = 'hadretak-clinic';
  const TRIAL_LIMIT = 30;
  const ACTIVATE_URL = 'https://script.google.com/macros/s/AKfycbxMfiXhQwpM0PnvZc3J7EXlEc80MyTgwcSj_6dXWRzeZBYmtkdiIySXryVQTTqq8EwH1g/exec';
  const LICENSE_KEYS = [
    'MCowBQYDK2VwAyEA+broSRbBdTgQpNRtTmu09xX3/1KTED9gOVFdAgtFXUE=',
    'MCowBQYDK2VwAyEA+tnXYMLPiKGfEb85Qu0mLeKdnwWZHOxh3LmiwUCnRDw='
  ];
  const SHORT_CODE = /^[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/;
  const TYPES = ['exam', 'consult', 'follow'];
  const STATUS = ['booked', 'arrived', 'in', 'done', 'cancelled', 'noshow'];

  const I = {
    ar: {
      title: 'حضرتك', sub: 'مواعيد العيادة والكشف والتحصيل', upd: 'التحديثات', newAppt: 'ميعاد جديد',
      today: 'النهارده', cal: 'الجدول', pat: 'المرضى', rep: 'التقارير', set: 'الإعدادات',
      theme_auto: 'تلقائي', theme_light: 'فاتح', theme_dark: 'غامق',
      next: 'الدور الجاي', noNext: 'مفيش حد مستني دلوقتي', callNext: 'نادي التالي',
      booked: 'محجوز', arrived: 'وصل', in: 'جوه', done: 'خلص', cancelled: 'ملغي', noshow: 'ما حضرش',
      exam: 'كشف', consult: 'استشارة', follow: 'متابعة',
      sToday: 'ميعاد النهارده', sWaiting: 'مستنيين', sDone: 'خلصوا', sIncome: 'المحصّل النهارده',
      none: 'مفيش مواعيد النهارده. اضغط «ميعاد جديد».', btnArrive: 'وصل', btnIn: 'دخل', btnDone: 'خلص ودفع', btnNo: 'ما حضرش', btnCancel: 'إلغاء',
      btnEdit: 'تعديل', btnWa: 'واتساب', remTomorrow: 'تذكير بكرة بالواتساب', remNone: 'مفيش مواعيد بكرة.', remTitle: 'مواعيد بكرة', send: 'ابعت',
      date: 'التاريخ', prev: 'اليوم اللي قبله', nextDay: 'اليوم اللي بعده', goToday: 'النهارده', free: 'فاضي', closed: 'خارج ساعات الشغل',
      patient: 'المريض', newPatient: '+ مريض جديد', pickPatient: 'اختار المريض', time: 'الساعة', type: 'نوع الزيارة', fee: 'الكشف (ج.م)', paid: 'المدفوع (ج.م)', note: 'ملاحظات',
      name: 'الاسم', phone: 'الموبايل', age: 'السن', save: 'حفظ', cancel: 'إلغاء', del: 'حذف', close: 'إغلاق', delAsk: 'متأكد من الحذف؟',
      needName: 'اكتب اسم المريض.', needPatient: 'اختار مريض أو أضف مريض جديد.', needTime: 'اختار الساعة.', taken: 'الساعة دي محجوزة لمريض تاني. اختار ساعة تانية.',
      phoneBad: 'رقم الموبايل غير صحيح.', search: 'ابحث بالاسم أو الموبايل…', visits: 'الزيارات', totalPaid: 'إجمالي المدفوع', lastVisit: 'آخر زيارة', noVisits: 'مفيش زيارات لسه.', noPatients: 'مفيش مرضى لسه. أضف أول مريض من «ميعاد جديد».',
      call: 'اتصال', trialMsg: (u) => 'نسخة تجريبية: ' + u + ' من ' + TRIAL_LIMIT + ' مريض. أدخل كود الترخيص', enterCode: 'أدخل الكود',
      trialFull: 'النسخة التجريبية لحد ' + TRIAL_LIMIT + ' مريض. فعّل الترخيص من الإعدادات، وبياناتك تفضل زي ما هي.',
      rToday: 'النهارده', r7: 'آخر 7 أيام', rMonth: 'الشهر ده', income: 'المحصّل', visitsN: 'زيارات', noshowRate: 'نسبة عدم الحضور', avgFee: 'متوسط الكشف', chart14: 'المحصّل آخر 14 يوم', outstanding: 'متبقي غير مدفوع', byType: 'حسب نوع الزيارة',
      clinicName: 'اسم العيادة', doctor: 'اسم الدكتور', startH: 'بداية الشغل', endH: 'نهاية الشغل', slot: 'مدة الكشف (دقيقة)', feeDef: 'سعر الكشف الافتراضي (ج.م)', feeConsult: 'سعر الاستشارة', feeFollow: 'سعر المتابعة',
      remText: 'نص رسالة التذكير', remDefault: 'أهلاً {name}، بنفكرك بميعادك في {clinic} يوم {date} الساعة {time}. لو مش هتقدر تيجي بلغنا.',
      remPrivacy: 'الرسالة بتتفتح في واتساب وانت اللي بتضغط إرسال. ماتكتبش تشخيص أو تفاصيل طبية في النص.', clearWarn: 'كل السجلات متخزنة على الجهاز ده في بيانات المتصفح. لو مسحت بيانات المتصفح أو الموقع، كل المرضى والمواعيد بيتمسحوا. نزّل نسخة احتياطية الأول.', backupWarn: 'ملف النسخة الاحتياطية فيه أسماء وتليفونات وملاحظات المرضى بدون تشفير. احفظه في مكان آمن ومتشاركوش.', restoreAsk: 'الاسترجاع هيستبدل كل المرضى والمواعيد الحاليين بالنسخة دي. متأكد؟', remHelp: 'المتغيرات: {name} {clinic} {date} {time}', appearance: 'الشكل', language: 'اللغة',
      backup: 'نسخة احتياطية', export: 'تنزيل نسخة احتياطية', import: 'استرجاع من نسخة', csv: 'تصدير المرضى CSV', importBad: 'الملف مش نسخة صحيحة.', importOk: 'تم الاسترجاع.',
      reset: 'مسح كل البيانات', resetAsk: 'ده هيمسح كل المرضى والمواعيد من الجهاز. متأكد؟',
      license: 'الترخيص', licName: 'اسم العيادة (زي ما في الكود)', licCode: 'كود الترخيص', licBtn: 'فعّل', licOk: 'تم التفعيل لـ ', licOn: 'الترخيص مفعّل لـ ', licOff: 'نسخة تجريبية: لحد ' + TRIAL_LIMIT + ' مريض. الاشتراك: 149 جنيه في الشهر أو 1,490 جنيه في السنة. طريقة الشراء على الموقع.',
      licWorking: 'بفعّل الكود…', licNet: 'مش قادر أوصل لسيرفر التفعيل. اتأكد من النت وجرّب تاني.', licInvalid: 'الكود مش صحيح. راجع الحروف والأرقام.', licUsed: 'الكود ده مستخدم على جهاز تاني.', licProduct: 'الكود ده مش للبرنامج ده.', licExpired: 'الترخيص انتهى. جدّد من الموقع.', licNameMismatch: 'الكود مسجل باسم تاني. اكتب نفس الاسم.',
      updates: 'التحديثات', checkUpd: 'تحقق من التحديثات', credit: 'تصميم محمد العايدي', privacy: 'بياناتك على جهازك ومحدش بيشوفها',
      egp: 'ج.م', waMsgPre: 'تذكير', ok: 'تمام', today_: 'النهارده', tomorrow_: 'بكرة', printDay: 'اطبع جدول اليوم'
    },
    en: {
      title: 'Hadretak', sub: 'Clinic appointments, visits and fees', upd: 'Updates', newAppt: 'New appointment',
      today: 'Today', cal: 'Schedule', pat: 'Patients', rep: 'Reports', set: 'Settings',
      theme_auto: 'Auto', theme_light: 'Light', theme_dark: 'Dark',
      next: 'Next up', noNext: 'Nobody is waiting right now', callNext: 'Call next',
      booked: 'Booked', arrived: 'Arrived', in: 'In room', done: 'Done', cancelled: 'Cancelled', noshow: 'No-show',
      exam: 'Exam', consult: 'Consultation', follow: 'Follow-up',
      sToday: 'Today\'s bookings', sWaiting: 'Waiting', sDone: 'Finished', sIncome: 'Collected today',
      none: 'No appointments today. Tap "New appointment".', btnArrive: 'Arrived', btnIn: 'In room', btnDone: 'Finish & pay', btnNo: 'No-show', btnCancel: 'Cancel',
      btnEdit: 'Edit', btnWa: 'WhatsApp', remTomorrow: 'Remind tomorrow on WhatsApp', remNone: 'No appointments tomorrow.', remTitle: 'Tomorrow\'s appointments', send: 'Send',
      date: 'Date', prev: 'Previous day', nextDay: 'Next day', goToday: 'Today', free: 'Free', closed: 'Outside working hours',
      patient: 'Patient', newPatient: '+ New patient', pickPatient: 'Choose patient', time: 'Time', type: 'Visit type', fee: 'Fee (EGP)', paid: 'Paid (EGP)', note: 'Notes',
      name: 'Name', phone: 'Mobile', age: 'Age', save: 'Save', cancel: 'Cancel', del: 'Delete', close: 'Close', delAsk: 'Delete this?',
      needName: 'Enter the patient name.', needPatient: 'Choose a patient or add a new one.', needTime: 'Choose a time.', taken: 'That time is taken by another patient. Pick another time.',
      phoneBad: 'Mobile number looks wrong.', search: 'Search by name or mobile…', visits: 'Visits', totalPaid: 'Total paid', lastVisit: 'Last visit', noVisits: 'No visits yet.', noPatients: 'No patients yet. Add the first one from "New appointment".',
      call: 'Call', trialMsg: (u) => 'Trial: ' + u + ' of ' + TRIAL_LIMIT + ' patients. Enter license code', enterCode: 'Enter code',
      trialFull: 'The trial is limited to ' + TRIAL_LIMIT + ' patients. Activate a license in Settings. Your data stays as is.',
      rToday: 'Today', r7: 'Last 7 days', rMonth: 'This month', income: 'Collected', visitsN: 'Visits', noshowRate: 'No-show rate', avgFee: 'Average fee', chart14: 'Collected, last 14 days', outstanding: 'Unpaid balance', byType: 'By visit type',
      clinicName: 'Clinic name', doctor: 'Doctor name', startH: 'Opening hour', endH: 'Closing hour', slot: 'Visit length (minutes)', feeDef: 'Default exam fee (EGP)', feeConsult: 'Consultation fee', feeFollow: 'Follow-up fee',
      remText: 'Reminder message', remDefault: 'Hello {name}, a reminder of your appointment at {clinic} on {date} at {time}. Please let us know if you cannot make it.',
      remPrivacy: 'The message opens in WhatsApp and you press send there. Do not put a diagnosis or medical details in the text.', clearWarn: 'Every record lives in the browser data on this device. If you clear the browser or site data, all patients and appointments are wiped. Download a backup first.', backupWarn: 'The backup file holds patient names, phones and notes, unencrypted. Keep it somewhere safe and do not share it.', restoreAsk: 'Restore replaces all current patients and appointments with this backup. Sure?', remHelp: 'Variables: {name} {clinic} {date} {time}', appearance: 'Appearance', language: 'Language',
      backup: 'Backup', export: 'Download backup', import: 'Restore from backup', csv: 'Export patients CSV', importBad: 'That file is not a valid backup.', importOk: 'Restored.',
      reset: 'Erase all data', resetAsk: 'This erases all patients and appointments from this device. Sure?',
      license: 'License', licName: 'Clinic name (as in the code)', licCode: 'License code', licBtn: 'Activate', licOk: 'Activated for ', licOn: 'License active for ', licOff: 'Trial: up to ' + TRIAL_LIMIT + ' patients. Subscription: 149 EGP per month or 1,490 EGP per year. How to buy is on the website.',
      licWorking: 'Activating…', licNet: 'Cannot reach the activation server. Check your connection and retry.', licInvalid: 'Invalid code. Check the characters.', licUsed: 'This code is already used on another device.', licProduct: 'This code is not for this app.', licExpired: 'The license has expired. Renew from the website.', licNameMismatch: 'The code is registered to a different name. Enter the same name.',
      updates: 'Updates', checkUpd: 'Check for updates', credit: 'Designed by Mohamed Elaidy', privacy: 'Your data stays on your device',
      egp: 'EGP', waMsgPre: 'Reminder', ok: 'OK', today_: 'Today', tomorrow_: 'Tomorrow', printDay: 'Print today\'s list'
    }
  };

  const DEF = () => ({
    patients: [], appts: [],
    settings: { clinicName: '', doctor: '', startH: 10, endH: 20, slot: 20, fee: { exam: 200, consult: 150, follow: 100 }, remText: '' },
    license: { name: '', active: false, token: '', expires: null }
  });

  let DB = load();
  let view = 'today';
  let calDate = ymd(new Date());
  let patQ = '';
  let patOpen = null;
  let lang = (localStorage.getItem('hadretak.lang') || 'ar') === 'en' ? 'en' : 'ar';
  const $ = (id) => document.getElementById(id);
  const uid = () => 'x' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const t = (k) => { const v = I[lang][k]; return v === undefined ? I.ar[k] : v; };

  function load() {
    try {
      const o = JSON.parse((window.FZSecure ? window.FZSecure.read() : localStorage.getItem(KEY)) || 'null');
      if (!o) return DEF();
      const d = DEF();
      d.patients = Array.isArray(o.patients) ? o.patients : [];
      d.appts = Array.isArray(o.appts) ? o.appts : [];
      d.settings = Object.assign(d.settings, o.settings || {});
      d.settings.fee = Object.assign({ exam: 200, consult: 150, follow: 100 }, (o.settings && o.settings.fee) || {});
      d.license = Object.assign(d.license, o.license || {});
      return d;
    } catch (e) { return DEF(); }
  }
  function save() { try { if (window.FZSecure) return window.FZSecure.write(JSON.stringify(DB)); localStorage.setItem(KEY, JSON.stringify(DB)); } catch (e) { alert('Storage full / مساحة التخزين خلصت'); } }

  function pad(n) { return String(n).padStart(2, '0'); }
  function ymd(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function addDays(s, n) { const d = new Date(s + 'T12:00:00'); d.setDate(d.getDate() + n); return ymd(d); }
  function nowHM() { const d = new Date(); return pad(d.getHours()) + ':' + pad(d.getMinutes()); }
  function fmtDate(s) { return new Date(s + 'T12:00:00').toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-GB', { weekday: 'long', day: 'numeric', month: 'long' }); }
  function fmtTime(hm) {
    const [h, m] = hm.split(':').map(Number);
    const ap = h >= 12 ? (lang === 'ar' ? 'م' : 'PM') : (lang === 'ar' ? 'ص' : 'AM');
    return ((h % 12) || 12) + ':' + pad(m) + ' ' + ap;
  }
  function money(n) { return (Math.round(Number(n) || 0)).toLocaleString(lang === 'ar' ? 'ar-EG' : 'en-US') + ' ' + t('egp'); }
  function num(n) { return Number(n).toLocaleString(lang === 'ar' ? 'ar-EG' : 'en-US'); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
  function pat(id) { return DB.patients.find((p) => p.id === id); }
  function normPhone(p) {
    let d = String(p || '').replace(/[^\d+]/g, '');
    if (d.startsWith('+')) d = d.slice(1);
    else if (d.startsWith('00')) d = d.slice(2);
    else if (/^01\d{9}$/.test(d)) d = '2' + d;
    return d;
  }
  function phoneOk(p) { const d = normPhone(p); return d.length >= 10 && d.length <= 15; }
  function isLicensed() { return !!(DB.license && DB.license.active); }

  /* ------------------------------ theme + lang ------------------------------ */
  function applyTheme() {
    const pref = localStorage.getItem('hadretak.theme') || 'auto';
    const dark = pref === 'dark' || (pref === 'auto' && window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    $('themeLbl').textContent = t('theme_' + pref);
    const mc = document.querySelector('meta[name=theme-color]'); if (mc) mc.content = dark ? '#0a1517' : '#0e8f80';
  }
  function cycleTheme() {
    const cur = localStorage.getItem('hadretak.theme') || 'auto';
    const nx = cur === 'auto' ? 'light' : cur === 'light' ? 'dark' : 'auto';
    localStorage.setItem('hadretak.theme', nx); applyTheme();
  }
  if (window.matchMedia) {
    const mq = matchMedia('(prefers-color-scheme: dark)');
    const f = () => { if ((localStorage.getItem('hadretak.theme') || 'auto') === 'auto') applyTheme(); };
    if (mq.addEventListener) mq.addEventListener('change', f); else if (mq.addListener) mq.addListener(f);
  }
  function applyLang() {
    document.documentElement.lang = lang; document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    $('appTitle').textContent = t('title'); $('appSub').textContent = t('sub');
    $('updLbl').textContent = t('upd'); $('newApptLbl').textContent = t('newAppt');
    $('langBtn').textContent = lang === 'ar' ? 'EN' : 'ع';
    $('foot').innerHTML = esc(t('credit')) + ' · ' + esc(t('privacy')) + ' · <span id="verTag"></span>';
    if (window.APP_VERSION) $('verTag').textContent = (lang === 'ar' ? 'الإصدار ' : 'v') + window.APP_VERSION;
    document.title = lang === 'ar' ? 'حضرتك — مواعيد العيادة | Hadretak' : 'Hadretak — clinic appointments';
    renderTabs(); applyTheme(); updateLicBar();
  }

  /* ------------------------------ appointments ------------------------------ */
  function apptsOn(d) { return DB.appts.filter((a) => a.date === d).sort((a, b) => a.time.localeCompare(b.time)); }
  function typeFee(ty) { return Number(DB.settings.fee[ty]) || 0; }
  function chip(st) { return '<span class="chip st-' + st + '">' + esc(t(st)) + '</span>'; }
  function setStatus(id, st) {
    const a = DB.appts.find((x) => x.id === id); if (!a) return;
    a.status = st; save(); render();
  }
  function waLink(a, p) {
    const s = DB.settings;
    const tpl = s.remText || t('remDefault');
    const msg = tpl.replace(/\{name\}/g, p.name).replace(/\{clinic\}/g, s.clinicName || (lang === 'ar' ? 'العيادة' : 'the clinic')).replace(/\{date\}/g, fmtDate(a.date)).replace(/\{time\}/g, fmtTime(a.time));
    return 'https://wa.me/' + normPhone(p.phone) + '?text=' + encodeURIComponent(msg);
  }

  /* ------------------------------ views ------------------------------ */
  function show(v) {
    view = v;
    ['today', 'cal', 'pat', 'rep', 'set'].forEach((x) => { $('v-' + x).hidden = x !== v; });
    render();
    window.scrollTo(0, 0);
  }
  function renderTabs() {
    const items = [['today', 'today'], ['cal', 'cal'], ['pat', 'users'], ['rep', 'chart'], ['set', 'gear']];
    $('tabs').innerHTML = items.map((it) => '<button type="button" data-v="' + it[0] + '"' + (view === it[0] ? ' class="on"' : '') + '><svg class="ic"><use href="#i-' + it[1] + '"/></svg>' + esc(t(it[0])) + '</button>').join('');
  }
  function render() {
    renderTabs();
    if (view === 'today') renderToday();
    else if (view === 'cal') renderCal();
    else if (view === 'pat') renderPat();
    else if (view === 'rep') renderRep();
    else renderSet();
  }

  function apptRow(a, withActions) {
    const p = pat(a.pid) || { name: '?', phone: '' };
    let acts = '';
    if (withActions) {
      if (a.status === 'booked') acts += btn('arrive', a.id, t('btnArrive'), 'primary') + btn('noshow', a.id, t('btnNo')) + btn('cancel', a.id, t('btnCancel'));
      else if (a.status === 'arrived') acts += btn('in', a.id, t('btnIn'), 'primary') + btn('cancel', a.id, t('btnCancel'));
      else if (a.status === 'in') acts += btn('done', a.id, t('btnDone'), 'primary');
      acts += btn('edit', a.id, t('btnEdit'));
    }
    return '<div class="appt"><div class="tm">' + esc(fmtTime(a.time)) + '</div><div><div class="nm">' + esc(p.name) + ' ' + chip(a.status) + '</div><div class="meta">' + esc(t(a.type)) + ' · ' + esc(money(a.fee)) + (a.note ? ' · ' + esc(a.note) : '') + '</div></div><div class="act">' + acts + '</div></div>';
  }
  function btn(act, id, label, cls) { return '<button class="btn sm ' + (cls || '') + '" data-act="' + act + '" data-id="' + id + '" type="button">' + esc(label) + '</button>'; }

  function renderToday() {
    const d = ymd(new Date());
    const list = apptsOn(d);
    const live = list.filter((a) => a.status !== 'cancelled' && a.status !== 'noshow');
    const waiting = list.filter((a) => a.status === 'arrived');
    const done = list.filter((a) => a.status === 'done');
    const income = list.reduce((s, a) => s + (Number(a.paid) || 0), 0);
    const nextA = waiting[0] || list.find((a) => a.status === 'booked');
    let html = '<div class="stats">' +
      stat(t('sToday'), num(live.length)) + stat(t('sWaiting'), num(waiting.length)) + stat(t('sDone'), num(done.length)) + stat(t('sIncome'), money(income), true) + '</div>';
    const inRoom = list.find((a) => a.status === 'in');
    if (inRoom) {
      const p = pat(inRoom.pid) || { name: '?' };
      html += '<div class="next"><div class="grow"><span class="mini">' + esc(t('in')) + '</span><br><b>' + esc(p.name) + '</b></div>' + btn('done', inRoom.id, t('btnDone'), 'primary') + '</div>';
    } else if (nextA) {
      const p = pat(nextA.pid) || { name: '?' };
      html += '<div class="next"><div class="grow"><span class="mini">' + esc(t('next')) + '</span><br><b>' + esc(p.name) + '</b> <span class="mini">' + esc(fmtTime(nextA.time)) + ' · ' + esc(t(nextA.status)) + '</span></div>' +
        (nextA.status === 'arrived' ? btn('in', nextA.id, t('callNext'), 'primary') : btn('arrive', nextA.id, t('btnArrive'), 'primary')) + '</div>';
    } else html += '<div class="next"><span class="grow">' + esc(t('noNext')) + '</span></div>';
    html += '<div class="card"><div class="row" style="justify-content:space-between"><h2>' + esc(fmtDate(d)) + '</h2><span class="row no-print"><button class="btn sm" id="remBtn" type="button"><svg class="ic"><use href="#i-wa"/></svg> ' + esc(t('remTomorrow')) + '</button><button class="btn sm" id="printDay" type="button">' + esc(t('printDay')) + '</button></span></div>' +
      (list.length ? list.map((a) => apptRow(a, true)).join('') : '<div class="empty">' + esc(t('none')) + '</div>') + '</div>';
    $('v-today').innerHTML = html;
    const rb = $('remBtn'); if (rb) rb.onclick = openReminders;
    const pd = $('printDay'); if (pd) pd.onclick = () => window.print();
  }
  function stat(l, v, hl) { return '<div class="stat' + (hl ? ' hl' : '') + '"><span>' + esc(l) + '</span><b>' + esc(v) + '</b></div>'; }

  function slotsFor(date) {
    const s = DB.settings; const out = [];
    const step = Math.max(5, Number(s.slot) || 20);
    for (let m = Number(s.startH) * 60; m < Number(s.endH) * 60; m += step) out.push(pad(Math.floor(m / 60)) + ':' + pad(m % 60));
    return out;
  }
  function renderCal() {
    const list = apptsOn(calDate).filter((a) => a.status !== 'cancelled');
    const slots = slotsFor(calDate);
    const isToday = calDate === ymd(new Date());
    let html = '<div class="datenav"><button class="btn" id="dPrev" type="button">' + (lang === 'ar' ? '→' : '←') + '</button><input type="date" id="dPick" value="' + calDate + '"><button class="btn" id="dNext" type="button">' + (lang === 'ar' ? '←' : '→') + '</button><button class="btn" id="dToday" type="button">' + esc(t('goToday')) + '</button><b>' + esc(fmtDate(calDate)) + '</b></div>';
    html += '<div class="card"><div class="slots">';
    const taken = {};
    list.forEach((a) => { taken[a.time] = a; });
    const extra = list.filter((a) => slots.indexOf(a.time) < 0);
    slots.forEach((s) => {
      const a = taken[s];
      const past = isToday && s < nowHM();
      if (a) { const p = pat(a.pid) || { name: '?' }; html += '<button class="slot busy" data-edit="' + a.id + '" type="button">' + esc(fmtTime(s)) + '<br>' + esc(p.name) + '</button>'; }
      else html += '<button class="slot free' + (past ? ' past' : '') + '" data-new="' + s + '" type="button">' + esc(fmtTime(s)) + '</button>';
    });
    html += '</div></div>';
    if (extra.length) html += '<div class="card">' + extra.map((a) => apptRow(a, true)).join('') + '</div>';
    $('v-cal').innerHTML = html;
    $('dPrev').onclick = () => { calDate = addDays(calDate, -1); renderCal(); };
    $('dNext').onclick = () => { calDate = addDays(calDate, 1); renderCal(); };
    $('dToday').onclick = () => { calDate = ymd(new Date()); renderCal(); };
    $('dPick').onchange = (e) => { if (e.target.value) { calDate = e.target.value; renderCal(); } };
  }

  function patStats(p) {
    const vs = DB.appts.filter((a) => a.pid === p.id && a.status !== 'cancelled');
    const done = vs.filter((a) => a.status === 'done');
    return { n: done.length, paid: vs.reduce((s, a) => s + (Number(a.paid) || 0), 0), last: done.map((a) => a.date).sort().pop() || '' };
  }
  function renderPat() {
    if (patOpen) return renderPatient(patOpen);
    const q = patQ.trim().toLowerCase();
    const list = DB.patients.filter((p) => !q || p.name.toLowerCase().includes(q) || String(p.phone || '').includes(q)).sort((a, b) => a.name.localeCompare(b.name, lang));
    let html = '<div class="card"><input id="patQ" type="search" placeholder="' + esc(t('search')) + '" value="' + esc(patQ) + '"></div><div class="card plist">';
    html += list.length ? list.map((p) => { const s = patStats(p); return '<div class="p" data-p="' + p.id + '"><div class="av">' + esc(p.name.trim().charAt(0)) + '</div><div class="grow"><b>' + esc(p.name) + '</b><div class="mini">' + esc(p.phone || '') + ' · ' + esc(t('visits')) + ': ' + num(s.n) + '</div></div></div>'; }).join('') : '<div class="empty">' + esc(t('noPatients')) + '</div>';
    html += '</div>';
    $('v-pat').innerHTML = html;
    const qi = $('patQ'); qi.oninput = () => { patQ = qi.value; const pos = qi.selectionStart; renderPat(); const n = $('patQ'); n.focus(); try { n.setSelectionRange(pos, pos); } catch (e) {} };
  }
  function renderPatient(id) {
    const p = pat(id); if (!p) { patOpen = null; return renderPat(); }
    const s = patStats(p);
    const vs = DB.appts.filter((a) => a.pid === id).sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time));
    let html = '<div class="card"><div class="row"><button class="btn sm" id="pBack" type="button">' + (lang === 'ar' ? '→' : '←') + '</button><h2 style="margin:0" class="grow">' + esc(p.name) + '</h2><button class="btn sm" id="pEdit" type="button">' + esc(t('btnEdit')) + '</button></div>' +
      '<div class="kv"><div><span>' + esc(t('phone')) + '</span><b dir="ltr">' + esc(p.phone || '-') + '</b></div><div><span>' + esc(t('age')) + '</span><b>' + esc(p.age || '-') + '</b></div><div><span>' + esc(t('visits')) + '</span><b>' + num(s.n) + '</b></div><div><span>' + esc(t('totalPaid')) + '</span><b>' + esc(money(s.paid)) + '</b></div><div><span>' + esc(t('lastVisit')) + '</span><b>' + esc(s.last ? fmtDate(s.last) : '-') + '</b></div></div>' +
      (p.note ? '<p class="mini">' + esc(p.note) + '</p>' : '') +
      '<div class="row">' + (p.phone ? '<a class="btn" href="tel:+' + esc(normPhone(p.phone)) + '">' + esc(t('call')) + '</a><a class="btn wa" target="_blank" rel="noopener" href="https://wa.me/' + esc(normPhone(p.phone)) + '">' + esc(t('btnWa')) + '</a>' : '') + '<button class="btn primary" id="pNew" type="button"><svg class="ic"><use href="#i-plus"/></svg> ' + esc(t('newAppt')) + '</button></div></div>' +
      '<div class="card"><h2>' + esc(t('visits')) + '</h2>' + (vs.length ? vs.map((a) => '<div class="appt" style="grid-template-columns:1fr auto"><div><div class="nm">' + esc(fmtDate(a.date)) + ' · ' + esc(fmtTime(a.time)) + ' ' + chip(a.status) + '</div><div class="meta">' + esc(t(a.type)) + ' · ' + esc(money(a.paid)) + (a.note ? ' · ' + esc(a.note) : '') + '</div></div><div class="act">' + btn('edit', a.id, t('btnEdit')) + '</div></div>').join('') : '<div class="empty">' + esc(t('noVisits')) + '</div>') + '</div>';
    $('v-pat').innerHTML = html;
    $('pBack').onclick = () => { patOpen = null; renderPat(); };
    $('pEdit').onclick = () => openPatientForm(p);
    $('pNew').onclick = () => openApptForm(null, { pid: id });
  }

  function sumPaid(list) { return list.reduce((s, a) => s + (Number(a.paid) || 0), 0); }
  function renderRep() {
    const today = ymd(new Date());
    const week0 = addDays(today, -6);
    const month0 = today.slice(0, 8) + '01';
    const inR = (a, from) => a.date >= from && a.date <= today;
    const block = (from) => {
      const l = DB.appts.filter((a) => inR(a, from));
      const doneL = l.filter((a) => a.status === 'done');
      const ns = l.filter((a) => a.status === 'noshow').length;
      const denom = l.filter((a) => a.status !== 'cancelled').length;
      return { income: sumPaid(l), n: doneL.length, ns: denom ? Math.round(ns * 100 / denom) : 0, avg: doneL.length ? sumPaid(doneL) / doneL.length : 0 };
    };
    const B = [[t('rToday'), block(today)], [t('r7'), block(week0)], [t('rMonth'), block(month0)]];
    let html = '<div class="card"><table><tr><th></th>' + B.map((b) => '<th>' + esc(b[0]) + '</th>').join('') + '</tr>' +
      '<tr><td>' + esc(t('income')) + '</td>' + B.map((b) => '<td><b>' + esc(money(b[1].income)) + '</b></td>').join('') + '</tr>' +
      '<tr><td>' + esc(t('visitsN')) + '</td>' + B.map((b) => '<td>' + num(b[1].n) + '</td>').join('') + '</tr>' +
      '<tr><td>' + esc(t('avgFee')) + '</td>' + B.map((b) => '<td>' + esc(money(b[1].avg)) + '</td>').join('') + '</tr>' +
      '<tr><td>' + esc(t('noshowRate')) + '</td>' + B.map((b) => '<td>' + num(b[1].ns) + '%</td>').join('') + '</tr></table></div>';
    const days = []; for (let i = 13; i >= 0; i--) days.push(addDays(today, -i));
    const vals = days.map((d) => sumPaid(DB.appts.filter((a) => a.date === d)));
    const mx = Math.max.apply(null, vals.concat([1]));
    html += '<div class="card"><h2>' + esc(t('chart14')) + '</h2><div class="chartwrap"><div class="chart">' + vals.map((v, i) => '<div class="bar" title="' + esc(days[i] + ': ' + money(v)) + '" style="height:' + Math.max(2, Math.round(v * 100 / mx)) + '%"><i>' + num(Number(days[i].slice(8))) + '</i></div>').join('') + '</div></div></div>';
    const out = DB.appts.filter((a) => a.status === 'done').reduce((s, a) => s + Math.max(0, (Number(a.fee) || 0) - (Number(a.paid) || 0)), 0);
    const byT = TYPES.map((ty) => { const l = DB.appts.filter((a) => a.type === ty && a.status === 'done'); return '<tr><td>' + esc(t(ty)) + '</td><td>' + num(l.length) + '</td><td>' + esc(money(sumPaid(l))) + '</td></tr>'; }).join('');
    html += '<div class="card"><h2>' + esc(t('byType')) + '</h2><table>' + byT + '</table><p class="mini">' + esc(t('outstanding')) + ': <b>' + esc(money(out)) + '</b></p></div>';
    $('v-rep').innerHTML = html;
  }

  function renderSet() {
    const s = DB.settings; const hours = []; for (let h = 0; h <= 24; h++) hours.push(h);
    const opt = (v) => hours.map((h) => '<option value="' + h + '"' + (Number(v) === h ? ' selected' : '') + '>' + pad(h) + ':00</option>').join('');
    const lic = isLicensed()
      ? '<p class="mini"><b>' + esc(t('licOn') + (DB.license.name || '')) + '</b>' + (DB.license.expires ? ' · ' + esc(new Date(DB.license.expires).toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-GB')) : '') + '</p>'
      : '<p class="mini">' + esc(t('licOff')) + '</p>';
    $('v-set').innerHTML =
      '<div class="card"><h2>' + esc(t('set')) + '</h2><div class="grid2"><label class="f">' + esc(t('clinicName')) + '<input id="sClinic" value="' + esc(s.clinicName) + '"></label><label class="f">' + esc(t('doctor')) + '<input id="sDoc" value="' + esc(s.doctor) + '"></label>' +
      '<label class="f">' + esc(t('startH')) + '<select id="sStart">' + opt(s.startH) + '</select></label><label class="f">' + esc(t('endH')) + '<select id="sEnd">' + opt(s.endH) + '</select></label>' +
      '<label class="f">' + esc(t('slot')) + '<input id="sSlot" type="number" min="5" max="120" step="5" value="' + esc(s.slot) + '"></label></div>' +
      '<div class="grid2" style="margin-top:10px"><label class="f">' + esc(t('feeDef')) + '<input id="sFeeE" type="number" min="0" value="' + esc(s.fee.exam) + '"></label><label class="f">' + esc(t('feeConsult')) + '<input id="sFeeC" type="number" min="0" value="' + esc(s.fee.consult) + '"></label><label class="f">' + esc(t('feeFollow')) + '<input id="sFeeF" type="number" min="0" value="' + esc(s.fee.follow) + '"></label></div>' +
      '<label class="f" style="margin-top:10px">' + esc(t('remText')) + '<textarea id="sRem" placeholder="' + esc(t('remDefault')) + '">' + esc(s.remText) + '</textarea></label><p class="mini">' + esc(t('remHelp')) + '</p><p class="mini">' + esc(t('remPrivacy')) + '</p>' +
      '<div class="row end" style="margin-top:8px"><button class="btn primary" id="sSave" type="button">' + esc(t('save')) + '</button><span class="mini" id="sMsg"></span></div></div>' +
      '<div class="card"><h2>' + esc(t('appearance')) + ' / ' + esc(t('language')) + '</h2><div class="row"><button class="btn" id="sTheme" type="button"></button><button class="btn" id="sLang" type="button"></button></div></div>' +
      '<div class="card"><h2>' + esc(t('license')) + '</h2>' + lic +
      '<div class="grid2"><label class="f">' + esc(t('licName')) + '<input id="licName" value="' + esc(DB.license.name) + '"></label><label class="f">' + esc(t('licCode')) + '<input id="licCode" dir="ltr" autocomplete="off" spellcheck="false"></label></div><div class="row end"><button class="btn primary" id="licBtn" type="button"><svg class="ic"><use href="#i-key"/></svg> ' + esc(t('licBtn')) + '</button></div><p class="mini" id="licMsg"></p></div>' +
      '<div class="card" id="updCard"><h2>' + esc(t('updates')) + '</h2><div class="row"><button class="btn primary" id="checkUpdBtn2" type="button"><svg class="ic"><use href="#i-refresh"/></svg> ' + esc(t('checkUpd')) + '</button><span class="mini" id="curVer"></span></div><p class="mini" id="updStatus"></p></div>' +
      '<div class="card"><h2>' + esc(t('backup')) + '</h2><p class="mini warn">' + esc(t('clearWarn')) + '</p><div class="row"><button class="btn" id="bExp" type="button">' + esc(t('export')) + '</button><button class="btn" id="bImp" type="button">' + esc(t('import')) + '</button><button class="btn" id="bCsv" type="button">' + esc(t('csv')) + '</button><input type="file" id="bFile" accept="application/json" hidden></div><p class="mini">' + esc(t('backupWarn')) + '</p><p class="mini" id="bMsg"></p>' +
      '<div class="row end"><button class="btn danger" id="bReset" type="button">' + esc(t('reset')) + '</button></div></div>';
    $('sTheme').textContent = t('appearance') + ': ' + t('theme_' + (localStorage.getItem('hadretak.theme') || 'auto'));
    $('sLang').textContent = lang === 'ar' ? 'English' : 'العربية';
    $('sTheme').onclick = () => { cycleTheme(); renderSet(); };
    $('sLang').onclick = toggleLang;
    $('sSave').onclick = () => {
      const n = (id) => Number($(id).value) || 0;
      let a = n('sStart'), b = n('sEnd'); if (b <= a) b = Math.min(24, a + 1);
      DB.settings = Object.assign(DB.settings, { clinicName: $('sClinic').value.trim(), doctor: $('sDoc').value.trim(), startH: a, endH: b, slot: Math.max(5, n('sSlot') || 20), remText: $('sRem').value.trim(), fee: { exam: n('sFeeE'), consult: n('sFeeC'), follow: n('sFeeF') } });
      save(); $('sMsg').textContent = '✓ ' + t('ok');
    };
    $('licBtn').onclick = activate;
    $('bExp').onclick = exportJson; $('bCsv').onclick = exportCsv;
    $('bImp').onclick = () => $('bFile').click();
    $('bFile').onchange = importJson;
    $('bReset').onclick = () => { if (!confirm(t('resetAsk'))) return; DB = DEF(); save(); render(); };
    if (window.APP_VERSION) $('curVer').textContent = (lang === 'ar' ? 'الإصدار الحالي ' : 'Current version ') + window.APP_VERSION;
    if (typeof window.__wireUpd === 'function') window.__wireUpd();
  }

  /* ------------------------------ forms ------------------------------ */
  function openModal(html) { $('sheet').innerHTML = html; $('modal').hidden = false; }
  function closeModal() { $('modal').hidden = true; $('sheet').innerHTML = ''; }

  function openApptForm(a, pre) {
    pre = pre || {};
    const isNew = !a;
    const cur = a || { id: '', pid: pre.pid || '', date: pre.date || (view === 'cal' ? calDate : ymd(new Date())), time: pre.time || '', type: 'exam', fee: typeFee('exam'), paid: 0, status: 'booked', note: '' };
    const pOpts = '<option value="">' + esc(t('pickPatient')) + '</option>' + DB.patients.slice().sort((x, y) => x.name.localeCompare(y.name, lang)).map((p) => '<option value="' + p.id + '"' + (p.id === cur.pid ? ' selected' : '') + '>' + esc(p.name) + (p.phone ? ' · ' + esc(p.phone) : '') + '</option>').join('');
    const tOpts = TYPES.map((ty) => '<option value="' + ty + '"' + (ty === cur.type ? ' selected' : '') + '>' + esc(t(ty)) + '</option>').join('');
    const sOpts = STATUS.map((st) => '<option value="' + st + '"' + (st === cur.status ? ' selected' : '') + '>' + esc(t(st)) + '</option>').join('');
    openModal('<h2>' + esc(isNew ? t('newAppt') : t('btnEdit')) + '</h2>' +
      '<div class="grid2"><label class="f">' + esc(t('patient')) + '<select id="aP">' + pOpts + '</select></label><div style="display:flex;align-items:end"><button class="btn" id="aNewP" type="button">' + esc(t('newPatient')) + '</button></div>' +
      '<label class="f">' + esc(t('date')) + '<input id="aD" type="date" value="' + cur.date + '"></label><label class="f">' + esc(t('time')) + '<input id="aT" type="time" value="' + cur.time + '"></label>' +
      '<label class="f">' + esc(t('type')) + '<select id="aTy">' + tOpts + '</select></label><label class="f">' + esc(t('btnDone').split(' ')[0] === '' ? '' : (lang === 'ar' ? 'الحالة' : 'Status')) + '<select id="aS">' + sOpts + '</select></label>' +
      '<label class="f">' + esc(t('fee')) + '<input id="aF" type="number" min="0" value="' + esc(cur.fee) + '"></label><label class="f">' + esc(t('paid')) + '<input id="aPd" type="number" min="0" value="' + esc(cur.paid) + '"></label></div>' +
      '<label class="f" style="margin-top:10px">' + esc(t('note')) + '<textarea id="aN">' + esc(cur.note) + '</textarea></label><p class="mini" id="aErr" style="color:var(--bad)"></p>' +
      '<div class="row end">' + (isNew ? '' : '<button class="btn danger" id="aDel" type="button" style="margin-inline-end:auto">' + esc(t('del')) + '</button>') + '<button class="btn" id="aCancel" type="button">' + esc(t('cancel')) + '</button><button class="btn primary" id="aSave" type="button">' + esc(t('save')) + '</button></div>');
    $('aTy').onchange = () => { if (isNew || Number($('aF').value) === 0) $('aF').value = typeFee($('aTy').value); };
    $('aCancel').onclick = closeModal;
    $('aNewP').onclick = () => { const keep = readApptDraft(); closeModal(); openPatientForm(null, (np) => { openApptForm(a, Object.assign(keep, { pid: np.id })); }); };
    if (!isNew) $('aDel').onclick = () => { if (!confirm(t('delAsk'))) return; DB.appts = DB.appts.filter((x) => x.id !== a.id); save(); closeModal(); render(); };
    $('aSave').onclick = () => {
      const err = (m) => { $('aErr').textContent = m; };
      const pid = $('aP').value, date = $('aD').value, time = $('aT').value, status = $('aS').value;
      if (!pid) return err(t('needPatient'));
      if (!date || !time) return err(t('needTime'));
      const clash = DB.appts.find((x) => x.date === date && x.time === time && x.status !== 'cancelled' && x.status !== 'noshow' && (!a || x.id !== a.id));
      if (clash && status !== 'cancelled' && status !== 'noshow') return err(t('taken'));
      let fee = Number($('aF').value) || 0, paid = Number($('aPd').value) || 0;
      if (status === 'done' && paid === 0 && fee > 0 && isNew === false && cur.status !== 'done') paid = fee;
      const rec = { id: a ? a.id : uid(), pid, date, time, type: $('aTy').value, fee, paid, status, note: $('aN').value.trim() };
      if (a) Object.assign(a, rec); else DB.appts.push(rec);
      save(); closeModal(); if (view === 'cal') calDate = date; render();
    };
  }
  function readApptDraft() {
    const g = (id) => ($(id) ? $(id).value : '');
    return { date: g('aD'), time: g('aT') };
  }

  function openPatientForm(p, done) {
    openModal('<h2>' + esc(p ? t('btnEdit') : t('newPatient').replace('+ ', '')) + '</h2>' +
      '<div class="grid2"><label class="f">' + esc(t('name')) + '<input id="pN" value="' + esc(p ? p.name : '') + '"></label><label class="f">' + esc(t('phone')) + '<input id="pPh" dir="ltr" inputmode="tel" value="' + esc(p ? p.phone : '') + '"></label><label class="f">' + esc(t('age')) + '<input id="pAg" type="number" min="0" max="120" value="' + esc(p ? p.age : '') + '"></label></div>' +
      '<label class="f" style="margin-top:10px">' + esc(t('note')) + '<textarea id="pNo">' + esc(p ? p.note : '') + '</textarea></label><p class="mini" id="pErr" style="color:var(--bad)"></p>' +
      '<div class="row end">' + (p ? '<button class="btn danger" id="pDel" type="button" style="margin-inline-end:auto">' + esc(t('del')) + '</button>' : '') + '<button class="btn" id="pCancel" type="button">' + esc(t('cancel')) + '</button><button class="btn primary" id="pSave" type="button">' + esc(t('save')) + '</button></div>');
    $('pCancel').onclick = closeModal;
    if (p) $('pDel').onclick = () => { if (!confirm(t('delAsk'))) return; DB.patients = DB.patients.filter((x) => x.id !== p.id); DB.appts = DB.appts.filter((x) => x.pid !== p.id); patOpen = null; save(); closeModal(); render(); };
    $('pSave').onclick = () => {
      const name = $('pN').value.trim(), phone = $('pPh').value.trim();
      if (!name) return ($('pErr').textContent = t('needName'));
      if (phone && !phoneOk(phone)) return ($('pErr').textContent = t('phoneBad'));
      if (!p && !isLicensed() && DB.patients.length >= TRIAL_LIMIT) return ($('pErr').textContent = t('trialFull'));
      const rec = { id: p ? p.id : uid(), name, phone, age: $('pAg').value, note: $('pNo').value.trim() };
      if (p) Object.assign(p, rec); else DB.patients.push(rec);
      save(); closeModal();
      if (done) done(rec); else render();
    };
  }

  function openReminders() {
    const d = addDays(ymd(new Date()), 1);
    const list = apptsOn(d).filter((a) => a.status === 'booked');
    openModal('<h2>' + esc(t('remTitle')) + ' · ' + esc(fmtDate(d)) + '</h2><p class="mini">' + esc(t('remPrivacy')) + '</p>' + (list.length ? list.map((a) => {
      const p = pat(a.pid); if (!p) return '';
      return '<div class="appt" style="grid-template-columns:1fr auto"><div><div class="nm">' + esc(p.name) + '</div><div class="meta">' + esc(fmtTime(a.time)) + ' · ' + esc(p.phone || '') + '</div><div class="mini" style="margin-top:4px">' + esc(decodeURIComponent(waLink(a, p).split('?text=')[1] || '')) + '</div></div><div class="act">' + (p.phone && phoneOk(p.phone) ? '<a class="btn wa sm" target="_blank" rel="noopener" href="' + esc(waLink(a, p)) + '">' + esc(t('send')) + '</a>' : '<span class="mini">' + esc(t('phoneBad')) + '</span>') + '</div></div>';
    }).join('') : '<div class="empty">' + esc(t('remNone')) + '</div>') + '<div class="row end"><button class="btn" id="mClose" type="button">' + esc(t('close')) + '</button></div>');
    $('mClose').onclick = closeModal;
  }

  /* ------------------------------ backup ------------------------------ */
  function download(name, content, type) {
    const b = new Blob([content], { type: type }); const u = URL.createObjectURL(b);
    const a = document.createElement('a'); a.href = u; a.download = name; document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(u); a.remove(); }, 500);
  }
  function exportJson() { const o = { app: 'hadretak', v: 1, patients: DB.patients, appts: DB.appts, settings: DB.settings }; download('hadretak-backup-' + ymd(new Date()) + '.json', JSON.stringify(o, null, 1), 'application/json'); }
  function exportCsv() {
    const q = (v) => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';
    const rows = [[t('name'), t('phone'), t('age'), t('visits'), t('totalPaid')].map(q).join(',')];
    DB.patients.forEach((p) => { const s = patStats(p); rows.push([p.name, p.phone, p.age, s.n, s.paid].map(q).join(',')); });
    download('hadretak-patients-' + ymd(new Date()) + '.csv', '\ufeff' + rows.join('\r\n'), 'text/csv;charset=utf-8');
  }
  function importJson(e) {
    const f = e.target.files && e.target.files[0]; if (!f) return;
    const r = new FileReader();
    r.onload = () => {
      try {
        const o = JSON.parse(String(r.result));
        if (!o || o.app !== 'hadretak' || !Array.isArray(o.patients) || !Array.isArray(o.appts)) throw new Error('bad');
        const okP = o.patients.every((x) => x && typeof x.id === 'string' && typeof x.name === 'string');
        const okA = o.appts.every((x) => x && typeof x.id === 'string' && typeof x.pid === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(String(x.date)) && /^\d{2}:\d{2}$/.test(String(x.time)));
        if (!okP || !okA) throw new Error('bad');
        if (!confirm(t('restoreAsk'))) return;
        DB.patients = o.patients; DB.appts = o.appts; DB.settings = Object.assign(DB.settings, o.settings || {}); save(); render();
        const m = $('bMsg'); if (m) m.textContent = t('importOk');
      } catch (er) { const m = $('bMsg'); if (m) m.textContent = t('importBad'); }
    };
    r.readAsText(f); e.target.value = '';
  }

  /* ------------------------------ license ------------------------------ */
  function b64ToBytes(b64) { const bin = atob(b64); const out = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i); return out; }
  function b64urlToBytes(s) { s = String(s).replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; return b64ToBytes(s); }
  function deviceId() {
    let id = ''; try { id = localStorage.getItem('device.id') || ''; } catch (e) {}
    if (!id) { const rnd = (window.crypto && crypto.randomUUID) ? crypto.randomUUID().replace(/-/g, '') : String(Math.random()).slice(2) + Date.now().toString(36); id = 'd' + rnd.slice(0, 24); try { localStorage.setItem('device.id', id); } catch (e) {} }
    return id;
  }
  /* Ed25519 verify in plain BigInt: Electron 33 / older WebViews have no Ed25519 in WebCrypto. */
  const ED = (function () {
    const P = (1n << 255n) - 19n, L = (1n << 252n) + 27742317777372353535851937790883648493n;
    const mod = (a) => { const r = a % P; return r >= 0n ? r : r + P; };
    function pow(b, e) { let r = 1n; b = mod(b); while (e > 0n) { if (e & 1n) r = mod(r * b); b = mod(b * b); e >>= 1n; } return r; }
    const inv = (a) => pow(a, P - 2n);
    const D = mod(-121665n * inv(121666n));
    const I = pow(2n, (P - 1n) / 4n);
    function add(a, b) {
      const x1 = a[0], y1 = a[1], x2 = b[0], y2 = b[1];
      const t = mod(D * x1 * x2 * y1 * y2);
      return [mod((x1 * y2 + x2 * y1) * inv(1n + t)), mod((y1 * y2 + x1 * x2) * inv(1n - t))];
    }
    function mul(k, pt) { let r = [0n, 1n], q = pt; while (k > 0n) { if (k & 1n) r = add(r, q); q = add(q, q); k >>= 1n; } return r; }
    const le = (u8) => { let n = 0n; for (let i = u8.length - 1; i >= 0; i--) n = (n << 8n) | BigInt(u8[i]); return n; };
    function decode(u8) {
      const b = Uint8Array.from(u8); const sign = (b[31] >> 7) & 1; b[31] &= 127;
      const y = le(b); if (y >= P) return null;
      const y2 = mod(y * y); const x2 = mod((y2 - 1n) * inv(D * y2 + 1n));
      let x = pow(x2, (P + 3n) / 8n);
      if (mod(x * x) !== x2) x = mod(x * I);
      if (mod(x * x) !== x2) return null;
      if (x === 0n && sign) return null;
      if (Number(x & 1n) !== sign) x = mod(-x);
      return [x, y];
    }
    const B = decode(Uint8Array.from([0x58, 0x66, 0x66, 0x66, 0x66, 0x66, 0x66, 0x66, 0x66, 0x66, 0x66, 0x66, 0x66, 0x66, 0x66, 0x66, 0x66, 0x66, 0x66, 0x66, 0x66, 0x66, 0x66, 0x66, 0x66, 0x66, 0x66, 0x66, 0x66, 0x66, 0x66, 0x66]));
    async function verify(pub, sig, msg) {
      if (sig.length !== 64 || pub.length !== 32) return false;
      const A = decode(pub), R = decode(sig.slice(0, 32)); const S = le(sig.slice(32));
      if (!A || !R || S >= L) return false;
      const buf = new Uint8Array(64 + msg.length); buf.set(sig.slice(0, 32), 0); buf.set(pub, 32); buf.set(msg, 64);
      const h = le(new Uint8Array(await crypto.subtle.digest('SHA-512', buf))) % L;
      const l = mul(S, B), r = add(R, mul(h, A));
      return l[0] === r[0] && l[1] === r[1];
    }
    return { verify };
  })();
  async function edVerify(keyB64, sig, msg) {
    try {
      const key = await crypto.subtle.importKey('spki', b64ToBytes(keyB64), { name: 'Ed25519' }, false, ['verify']);
      return await crypto.subtle.verify({ name: 'Ed25519' }, key, sig, msg);
    } catch (e) {
      return ED.verify(b64ToBytes(keyB64).slice(-32), sig, msg);
    }
  }
  async function verifyToken(token) {
    const parts = String(token || '').trim().split('.');
    if (parts.length !== 2) return { ok: false, reason: 'invalid' };
    let good = false;
    const signed = new TextEncoder().encode(parts[0]); const sig = b64urlToBytes(parts[1]); const raw = b64urlToBytes(parts[0]);
    for (const k of LICENSE_KEYS) {
      try {
        if (await edVerify(k, sig, signed) || await edVerify(k, sig, raw)) { good = true; break; }
      } catch (e) {}
    }
    if (!good) return { ok: false, reason: 'invalid' };
    let d; try { d = JSON.parse(new TextDecoder().decode(raw)); } catch (e) { return { ok: false, reason: 'invalid' }; }
    if (d.p !== PRODUCT_ID) return { ok: false, reason: 'product' };
    const exp = d.e ? d.e * 1000 : 0;
    if (exp && Date.now() > exp) return { ok: false, reason: 'expired' };
    if (d.d && d.d !== '*' && d.d !== deviceId()) return { ok: false, reason: 'used' };
    return { ok: true, name: d.n || '', expires: exp || null };
  }
  async function activate() {
    const msg = $('licMsg'); const code = String($('licCode').value || '').replace(/[\s"'`]+/g, '').toUpperCase();
    const name = $('licName').value.trim();
    if (!code) return;
    msg.textContent = t('licWorking');
    let token = code, v;
    try {
      if (SHORT_CODE.test(code)) {
        let res;
        try { const r = await fetch(ACTIVATE_URL + '?a=activate&code=' + encodeURIComponent(code) + '&d=' + encodeURIComponent(deviceId()) + '&p=' + encodeURIComponent(PRODUCT_ID), { cache: 'no-store' }); res = await r.json(); }
        catch (e) { msg.textContent = t('licNet'); return; }
        if (!res || res.ok !== true) { const rs = (res && res.reason) || 'invalid'; msg.textContent = rs === 'used' ? t('licUsed') : rs === 'product' ? t('licProduct') : t('licInvalid'); return; }
        token = res.token;
      } else {
        token = String(document.getElementById('licCode').value || '').replace(/[\s"'`]+/g, '');
      }
      v = await verifyToken(token);
    } catch (e) { msg.textContent = t('licInvalid'); return; }
    if (!v.ok) { msg.textContent = v.reason === 'expired' ? t('licExpired') : v.reason === 'product' ? t('licProduct') : v.reason === 'used' ? t('licUsed') : t('licInvalid'); return; }
    if (name && v.name && name.toLowerCase() !== String(v.name).toLowerCase()) { msg.textContent = t('licNameMismatch'); return; }
    DB.license = { name: v.name || name, active: true, token: token, expires: v.expires };
    save(); renderSet(); updateLicBar(); $('licMsg').textContent = t('licOk') + (v.name || '');
  }
  async function recheckLicense() {
    if (!DB.license || !DB.license.token) return;
    if (!(window.crypto && crypto.subtle)) return;
    const v = await verifyToken(DB.license.token);
    if (!v.ok) { DB.license.active = false; save(); } else { DB.license.active = true; DB.license.expires = v.expires; save(); }
  }
  function updateLicBar() {
    const bar = $('licBar');
    if (isLicensed()) { bar.hidden = true; return; }
    bar.hidden = false;
    $('licBarText').textContent = t('trialMsg')(DB.patients.length);
    $('licBarBtn').textContent = t('enterCode');
  }

  /* ------------------------------ wiring ------------------------------ */
  function toggleLang() { lang = lang === 'ar' ? 'en' : 'ar'; localStorage.setItem('hadretak.lang', lang); applyLang(); render(); }
  function onAct(act, id) {
    if (act === 'arrive') setStatus(id, 'arrived');
    else if (act === 'in') setStatus(id, 'in');
    else if (act === 'noshow') setStatus(id, 'noshow');
    else if (act === 'cancel') setStatus(id, 'cancelled');
    else if (act === 'edit') openApptForm(DB.appts.find((x) => x.id === id));
    else if (act === 'done') {
      const a = DB.appts.find((x) => x.id === id); if (!a) return;
      const p = pat(a.pid) || { name: '?' };
      openModal('<h2>' + esc(t('btnDone')) + '</h2><p><b>' + esc(p.name) + '</b></p><div class="grid2"><label class="f">' + esc(t('fee')) + '<input id="dF" type="number" min="0" value="' + esc(a.fee) + '"></label><label class="f">' + esc(t('paid')) + '<input id="dP" type="number" min="0" value="' + esc(a.paid || a.fee) + '"></label></div><div class="row end"><button class="btn" id="dC" type="button">' + esc(t('cancel')) + '</button><button class="btn primary" id="dS" type="button">' + esc(t('save')) + '</button></div>');
      $('dC').onclick = closeModal;
      $('dS').onclick = () => { a.fee = Number($('dF').value) || 0; a.paid = Number($('dP').value) || 0; a.status = 'done'; save(); closeModal(); render(); };
    }
  }
  function wire() {
    $('themeBtn').onclick = cycleTheme;
    $('langBtn').onclick = toggleLang;
    $('newApptBtn').onclick = () => openApptForm(null);
    $('licBarBtn').onclick = () => { show('set'); setTimeout(() => { const c = $('licCode'); if (c) c.focus(); }, 50); };
    $('checkUpdBtn').onclick = () => { show('set'); };
    $('tabs').onclick = (e) => { const b = e.target.closest('button[data-v]'); if (b) { if (b.dataset.v !== 'pat') patOpen = null; show(b.dataset.v); } };
    $('modal').onclick = (e) => { if (e.target === $('modal')) closeModal(); };
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !$('modal').hidden) closeModal(); });
    document.addEventListener('click', (e) => {
      const b = e.target.closest('[data-act]'); if (b) { onAct(b.dataset.act, b.dataset.id); return; }
      const n = e.target.closest('[data-new]'); if (n) { openApptForm(null, { date: calDate, time: n.dataset.new }); return; }
      const ed = e.target.closest('[data-edit]'); if (ed) { openApptForm(DB.appts.find((x) => x.id === ed.dataset.edit)); return; }
      const p = e.target.closest('[data-p]'); if (p) { patOpen = p.dataset.p; renderPat(); }
    });
  }
  function init() {
    wire(); applyLang();
    recheckLicense().finally(() => { updateLicBar(); show('today'); });
    setInterval(() => { if (view === 'today' && $('modal').hidden) renderToday(); }, 60000);
  }
  window.__hadretak = { DB: () => DB, save: save, show: show, render: render, setLang: (l) => { lang = l; localStorage.setItem('hadretak.lang', l); applyLang(); render(); } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
