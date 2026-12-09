'use strict';
var $ = function (id) { return document.getElementById(id); };
var K = 'hawwesh.';
var T = {
  ar: {
    name: 'حوش', tag: 'خطط لهدفك وشوف هوصل إمتى', upd: 'التحديثات', theme: 'الوضع',
    myGoal: 'هدفك', goalName: 'اسم الهدف', target: 'المبلغ المطلوب', byDate: 'عايز تخلص قبل (اختياري)',
    saveGoal: 'احفظ الهدف', newDep: 'حوشت مبلغ', amount: 'المبلغ', fdate: 'التاريخ', note: 'ملاحظة (اختياري)', add: 'أضف', now: 'دلوقتي',
    pace: 'السرعة المطلوبة', copySum: 'انسخ الملخص', clearAll: 'امسح كل الإيداعات',
    savedHint: 'هدفك وإيداعاتك متخزنين على جهازك بس. مفيش حساب ولا نت.',
    goalLab: 'هدفي', cur: 'ج.م', noGoal: 'حدّد هدفك تحت وابدأ تحوش',
    left: function (v) { return 'فاضل ' + v; }, done: 'وصلت للهدف!',
    eName: 'اكتب اسم الهدف', eTarget: 'اكتب المبلغ المطلوب (أكبر من صفر)', eAmt: 'اكتب مبلغ صحيح',
    eGoalFirst: 'حدّد هدفك الأول', confirmClr: 'تمسح كل الإيداعات؟',
    copied: 'اتنسخ', copyFail: 'مقدرتش أنسخ، حدّد النص وانسخه يدوي', added: 'تم',
    depCount: function (n) { return n === 0 ? 'مفيش إيداعات' : n === 1 ? 'إيداع واحد' : n === 2 ? 'إيداعين' : n <= 10 ? n + ' إيداعات' : n + ' إيداع'; },
    needPerMonth: function (v) { return 'عشان تخلص قبل التاريخ: حوش ' + v + ' في الشهر'; },
    actualPace: function (v) { return 'سرعتك الحالية: ' + v + ' في الشهر'; },
    project: function (d) { return 'لو كملت بنفس السرعة: هتوصل في ' + d; },
    noPace: 'سجّل إيداعين على الأقل عشان أعرف سرعتك',
    passedDate: 'التاريخ اللي حطيته عدّى، اختار تاريخ جديد',
    sinceStart: function (n) { return 'من أول إيداع (' + n + ' يوم)'; },
    copyHead: function (n) { return 'هدف «' + n + '»'; }, copySaved: 'اتحوش: ', copyTarget: 'المطلوب: ',
    copyLeft: 'فاضل: ', copyNeed: 'المطلوب شهريًا: ', copyProj: 'المتوقع: ',
    empty: 'لسه مفيش إيداعات. أول مبلغ تحوشه سجّله فوق.'
  },
  en: {
    name: 'Hawwesh', tag: 'Plan a goal and see when you will get there', upd: 'Updates', theme: 'Theme',
    myGoal: 'Your goal', goalName: 'Goal name', target: 'Amount needed', byDate: 'Finish before (optional)',
    saveGoal: 'Save goal', newDep: 'You saved', amount: 'Amount', fdate: 'Date', note: 'Note (optional)', add: 'Add', now: 'Now',
    pace: 'The pace you need', copySum: 'Copy summary', clearAll: 'Clear all deposits',
    savedHint: 'Your goal and deposits stay on your device. No account, no internet.',
    goalLab: 'My goal', cur: 'EGP', noGoal: 'Set your goal below and start saving',
    left: function (v) { return v + ' to go'; }, done: 'Goal reached!',
    eName: 'Enter the goal name', eTarget: 'Enter the amount needed (above zero)', eAmt: 'Enter a valid amount',
    eGoalFirst: 'Set your goal first', confirmClr: 'Delete every deposit?',
    copied: 'Copied', copyFail: 'Could not copy, select the text and copy it by hand', added: 'Saved',
    depCount: function (n) { return n === 1 ? '1 deposit' : n + ' deposits'; },
    needPerMonth: function (v) { return 'To finish on time: save ' + v + ' a month'; },
    actualPace: function (v) { return 'Your current pace: ' + v + ' a month'; },
    project: function (d) { return 'At this pace you arrive in ' + d; },
    noPace: 'Log at least two deposits so I can work out your pace',
    passedDate: 'That date has passed, pick a new one',
    sinceStart: function (n) { return 'since the first deposit (' + n + ' days)'; },
    copyHead: function (n) { return 'Goal "' + n + '"'; }, copySaved: 'Saved: ', copyTarget: 'Target: ',
    copyLeft: 'Left: ', copyNeed: 'Needed per month: ', copyProj: 'Projected: ',
    empty: 'No deposits yet. Add the first amount above.'
  }
};
var lang = 'ar'; try { lang = localStorage.getItem(K + 'ui') || 'ar'; } catch (e) {}
function L(k) { var d = T[lang] || T.ar; return d[k] !== undefined ? d[k] : T.ar[k]; }
var DB = { goal: { name: '', target: 0, deadline: '' }, deps: [] };
try { var raw = JSON.parse(localStorage.getItem(K + 'data') || 'null'); if (raw && Array.isArray(raw.deps)) DB = raw; } catch (e) {}
if (!DB.goal) DB.goal = { name: '', target: 0, deadline: '' };
function save() { try { localStorage.setItem(K + 'data', JSON.stringify(DB)); } catch (e) {} }
var nf = function (n) { return new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(Math.round(n || 0)); };
function uid() { return 'd' + Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36); }
function pad2(n) { return (n < 10 ? '0' : '') + n; }
function loc() { return lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB'; }
function fmtDay(d) { return d.toLocaleDateString(loc(), { day: 'numeric', month: 'long', year: 'numeric' }); }
function toast(m) { var t = $('toast'); t.textContent = m; t.hidden = false; clearTimeout(toast.id); toast.id = setTimeout(function () { t.hidden = true; }, 2200); }
function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
function copy(text) {
  function fb() {
    var ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select();
    var ok = false; try { ok = document.execCommand('copy'); } catch (e) {} document.body.removeChild(ta);
    toast(ok ? L('copied') : L('copyFail'));
  }
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { toast(L('copied')); }, fb); else fb();
}
var DAY = 864e5, MONTH = 30.44 * DAY;
function saved() { var s = 0; DB.deps.forEach(function (d) { s += Number(d.amt) || 0; }); return s; }
function target() { return Number(DB.goal.target) || 0; }
function remaining() { return Math.max(0, target() - saved()); }
function sortedDeps() { return DB.deps.slice().sort(function (a, b) { return b.ts - a.ts; }); }
function paceInfo() {
  var out = {};
  var s = saved(), rem = remaining(), t = target();
  if (t <= 0) return out;
  out.saved = s; out.rem = rem;
  if (DB.goal.deadline) {
    var dl = new Date(DB.goal.deadline + 'T00:00:00').getTime();
    var days = Math.ceil((dl - Date.now()) / DAY);
    out.daysLeft = days;
    if (days > 0) out.perMonthNeed = rem / (days / 30.44);
    out.deadlinePassed = days <= 0;
  }
  if (DB.deps.length >= 2) {
    var ds = DB.deps.map(function (d) { return d.ts; });
    var first = Math.min.apply(null, ds), last = Math.max.apply(null, ds);
    var spanDays = Math.max(1, (last - first) / DAY);
    var rate = s / (spanDays / 30.44);
    out.rate = rate; out.spanDays = Math.round(spanDays);
    if (rate > 0 && rem > 0) out.projectTs = Date.now() + (rem / rate) * MONTH;
  }
  return out;
}
function renderGoal() {
  var t = target(), s = saved(), rem = remaining();
  $('goalLab').textContent = DB.goal.name ? DB.goal.name : L('noGoal');
  $('savedTxt').textContent = nf(s);
  $('curTxt').textContent = L('cur');
  var pct = t > 0 ? Math.min(100, Math.round(s / t * 100)) : 0;
  $('barFill').style.width = pct + '%';
  $('leftTxt').textContent = t > 0 ? (rem > 0 ? L('left')(nf(rem) + ' ' + L('cur')) : L('done')) : '';
  $('pctTxt').textContent = t > 0 ? pct + '%' + (t > 0 ? ' · ' + nf(t) + ' ' + L('cur') : '') : '';
  $('gName').value = DB.goal.name || '';
  $('gTarget').value = target() || '';
  $('gDate').value = DB.goal.deadline || '';
}
function renderPace() {
  var t = target(), p = paceInfo(), box = $('paceBox'), sec = $('paceSec');
  if (t <= 0) { sec.hidden = true; return; }
  sec.hidden = false;
  var h = '';
  if (p.deadlinePassed) h += '<div class="kv"><span>' + esc(L('passedDate')) + '</span></div>';
  else if (p.perMonthNeed !== undefined) h += '<div class="kv"><span>' + esc(L('needPerMonth')(nf(p.perMonthNeed) + ' ' + L('cur'))) + '</span><b>' + nf(p.daysLeft) + (lang === 'ar' ? ' يوم' : ' days') + '</b></div>';
  if (p.rate !== undefined) h += '<div class="kv"><span>' + esc(L('actualPace')(nf(p.rate) + ' ' + L('cur'))) + '</span><b>' + esc(L('sinceStart')(p.spanDays)) + '</b></div>';
  if (p.projectTs) h += '<div class="kv"><span>' + esc(L('project')(fmtDay(new Date(p.projectTs)))) + '</span></div>';
  else if (remaining() > 0) h += '<div class="kv"><span>' + esc(L('noPace')) + '</span></div>';
  else h += '<div class="kv"><span>' + esc(L('done')) + '</span></div>';
  box.innerHTML = h;
}
function renderDeps() {
  var list = sortedDeps(), sec = $('listSec');
  sec.hidden = !list.length;
  $('deps').innerHTML = list.length ? list.map(function (d) {
    var dt = new Date(d.ts);
    return '<div class="dep"><div><div class="nm">' + (d.note ? esc(d.note) : esc(L('newDep'))) + '</div><div class="d">' + esc(fmtDay(dt)) + '</div></div>' +
      '<div class="pr">' + nf(d.amt) + ' ' + esc(L('cur')) + '</div><button class="x" type="button" data-del="' + d.id + '" aria-label="delete">×</button></div>';
  }).join('') : '<div class="empty">' + esc(L('empty')) + '</div>';
}
function renderAll() { renderGoal(); renderPace(); renderDeps(); }

function saveGoal() {
  var name = $('gName').value.trim(), t = parseFloat($('gTarget').value);
  if (!name) { $('gErr').textContent = L('eName'); return; }
  if (!(t > 0)) { $('gErr').textContent = L('eTarget'); return; }
  DB.goal.name = name; DB.goal.target = t; DB.goal.deadline = $('gDate').value || '';
  save(); $('gErr').textContent = ''; renderAll(); toast(L('added'));
}
function addDep() {
  if (target() <= 0) { $('dErr').textContent = L('eGoalFirst'); return; }
  var amt = parseFloat($('dAmt').value), dv = $('dDate').value;
  if (!(amt > 0)) { $('dErr').textContent = L('eAmt'); return; }
  var ts = dv ? new Date(dv + 'T12:00:00').getTime() : Date.now();
  DB.deps.push({ id: uid(), ts: ts, amt: amt, note: $('dNote').value.trim() });
  save(); $('dErr').textContent = ''; $('dAmt').value = ''; $('dNote').value = ''; fillNow(); renderAll(); toast(L('added'));
}
function fillNow() { var d = new Date(); $('dDate').value = d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }
function summary() {
  var p = paceInfo(), lines = [L('copyHead')(DB.goal.name || L('goalLab'))];
  lines.push(L('copySaved') + nf(saved()) + ' ' + L('cur'));
  lines.push(L('copyTarget') + nf(target()) + ' ' + L('cur'));
  lines.push(L('copyLeft') + nf(remaining()) + ' ' + L('cur'));
  if (p.perMonthNeed !== undefined && !p.deadlinePassed) lines.push(L('copyNeed') + nf(p.perMonthNeed) + ' ' + L('cur'));
  if (p.projectTs) lines.push(L('copyProj') + fmtDay(new Date(p.projectTs)));
  lines.push('');
  sortedDeps().forEach(function (d) { lines.push(fmtDay(new Date(d.ts)) + ' — ' + nf(d.amt) + ' ' + L('cur') + (d.note ? ' (' + d.note + ')' : '')); });
  copy(lines.join('\n'));
}
function applyI18n() {
  document.documentElement.lang = lang; document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  var els = document.querySelectorAll('[data-i18n]');
  for (var i = 0; i < els.length; i++) els[i].textContent = L(els[i].getAttribute('data-i18n'));
  $('langBtn').textContent = lang === 'ar' ? 'EN' : 'عربي';
  $('gName').placeholder = lang === 'ar' ? 'مثلاً: لابتوب جديد' : 'e.g. A new laptop';
  document.title = L('name') + (lang === 'ar' ? ' — خطط لهدفك وشوف هوصل إمتى' : ' — plan a goal and see when you arrive');
  renderAll();
}
function wire() {
  $('saveGoal').onclick = saveGoal;
  $('addDep').onclick = addDep;
  $('nowBtn').onclick = fillNow;
  $('copyBtn').onclick = summary;
  $('clrBtn').onclick = function () { if (!confirm(L('confirmClr'))) return; DB.deps = []; save(); renderAll(); };
  $('deps').addEventListener('click', function (e) {
    var b = e.target.closest('button[data-del]'); if (!b) return;
    var id = b.getAttribute('data-del');
    DB.deps = DB.deps.filter(function (d) { return d.id !== id; }); save(); renderAll();
  });
  $('langBtn').onclick = function () { lang = lang === 'ar' ? 'en' : 'ar'; try { localStorage.setItem(K + 'ui', lang); } catch (e) {} applyI18n(); };
  $('themeBtn').onclick = function () {
    var t = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = t; try { localStorage.setItem(K + 'theme', t); } catch (e) {}
  };
}
fillNow(); wire(); applyI18n();
