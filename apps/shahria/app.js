'use strict';
var $ = function (id) { return document.getElementById(id); };
var K = 'shahria.';
var T = {
  ar: {
    name: 'الشهرية', tag: 'اعرف بتدفع كام في الشهر فعلاً', upd: 'التحديثات', theme: 'الوضع',
    monthlyLab: 'بتدفع في الشهر', addTitle: 'ضيف اشتراك', cancel: 'إلغاء',
    nm: 'اسم الاشتراك', amt: 'المبلغ', cyc: 'كل قد إيه', nxt: 'الجاي امتى (اختياري)',
    cycW: 'كل أسبوع', cycM: 'كل شهر', cycQ: 'كل 3 شهور', cycY: 'كل سنة',
    add: 'أضف', save: 'احفظ التعديل', due: 'اللي جاي في 30 يوم', top: 'أغلى اشتراكاتك في السنة',
    copySum: 'انسخ الملخص', clearAll: 'امسح الكل', savedHint: 'كل حاجة متخزنة على جهازك بس. مفيش حساب ولا نت.',
    cur: 'ج.م', eName: 'اكتب اسم الاشتراك', eAmt: 'اكتب مبلغ صحيح (أكبر من صفر)',
    empty: 'لسه مفيش اشتراكات. ابدأ باللي بتدفعه كل شهر.',
    none: 'مفيش حاجة جاية في 30 يوم',
    yLine: function (v) { return 'في السنة: ' + v + ' ج.م'; },
    cnt: function (n) { return n === 0 ? 'مفيش اشتراكات شغالة' : n === 1 ? 'اشتراك واحد شغال' : n === 2 ? 'اشتراكين شغالين' : n + ' اشتراكات شغالة'; },
    inDays: function (n) { return n === 0 ? 'النهاردة' : 'فاضل ' + n + ' يوم'; },
    late: function (n) { return 'متأخر ' + n + ' يوم'; },
    perMonth: 'في الشهر', perYear: 'في السنة', stopped: 'موقوف',
    toggleOff: 'وقفه', toggleOn: 'شغّله', edit: 'تعديل', del: 'حذف',
    saveIf: function (n, v) { return 'لو وقفت «' + n + '» توفر ' + v + ' ج.م في السنة'; },
    copied: 'اتنسخ', copyFail: 'مقدرتش أنسخ، حدّد النص وانسخه يدوي', confirmClr: 'تمسح كل الاشتراكات؟',
    copyHead: 'الشهرية — ملخص', copyDue: 'اللي جاي في 30 يوم:'
  },
  en: {
    name: 'El Shahria', tag: 'Know what you actually pay every month', upd: 'Updates', theme: 'Theme',
    monthlyLab: 'You pay each month', addTitle: 'Add a subscription', cancel: 'Cancel',
    nm: 'Subscription name', amt: 'Amount', cyc: 'Every', nxt: 'Next due (optional)',
    cycW: 'Every week', cycM: 'Every month', cycQ: 'Every 3 months', cycY: 'Every year',
    add: 'Add', save: 'Save change', due: 'Due in the next 30 days', top: 'Your most expensive, per year',
    copySum: 'Copy summary', clearAll: 'Clear all', savedHint: 'Everything stays on your device. No account, no internet.',
    cur: 'EGP', eName: 'Enter the subscription name', eAmt: 'Enter a valid amount (above zero)',
    empty: 'No subscriptions yet. Start with what you pay every month.',
    none: 'Nothing due in the next 30 days',
    yLine: function (v) { return 'Per year: ' + v + ' EGP'; },
    cnt: function (n) { return n === 0 ? 'No active subscriptions' : n === 1 ? '1 active subscription' : n + ' active subscriptions'; },
    inDays: function (n) { return n === 0 ? 'Today' : 'in ' + n + ' days'; },
    late: function (n) { return n + ' days late'; },
    perMonth: 'per month', perYear: 'per year', stopped: 'Paused',
    toggleOff: 'Pause', toggleOn: 'Resume', edit: 'Edit', del: 'Delete',
    saveIf: function (n, v) { return 'Drop "' + n + '" and you save ' + v + ' EGP a year'; },
    copied: 'Copied', copyFail: 'Could not copy, select the text and copy it by hand', confirmClr: 'Delete every subscription?',
    copyHead: 'El Shahria - summary', copyDue: 'Due in the next 30 days:'
  }
};
var lang = 'ar'; try { lang = localStorage.getItem(K + 'ui') || 'ar'; } catch (e) {}
function L(k) { var d = T[lang] || T.ar; return d[k] !== undefined ? d[k] : T.ar[k]; }
var DAY = 864e5;
var DB = { items: [] };
try { var raw = JSON.parse(localStorage.getItem(K + 'data') || 'null'); if (raw && Array.isArray(raw.items)) DB = raw; } catch (e) {}
function save() { try { localStorage.setItem(K + 'data', JSON.stringify(DB)); } catch (e) {} }
var nf = function (n) { return new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(Math.round(n || 0)); };
function loc() { return lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB'; }
function uid() { return 's' + Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36); }
function todayMid() { var d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }
function parseD(s) { if (!s) return null; var p = String(s).split('-'); if (p.length !== 3) return null; var d = new Date(+p[0], +p[1] - 1, +p[2]); return isNaN(d.getTime()) ? null : d; }
function fmtD(d) { return d ? d.toLocaleDateString(loc(), { day: 'numeric', month: 'short', year: 'numeric' }) : ''; }
function daysTo(d) { return Math.round((d.getTime() - todayMid().getTime()) / DAY); }
function addMonths(d, m) { var day = d.getDate(); var nd = new Date(d.getTime()); nd.setDate(1); nd.setMonth(nd.getMonth() + m); var last = new Date(nd.getFullYear(), nd.getMonth() + 1, 0).getDate(); nd.setDate(Math.min(day, last)); return nd; }
function step(d, c) { if (c === 'w') { var w = new Date(d.getTime()); w.setDate(w.getDate() + 7); return w; } if (c === 'q') return addMonths(d, 3); if (c === 'y') return addMonths(d, 12); return addMonths(d, 1); }
function perMonthFactor(c) { return c === 'w' ? 52 / 12 : c === 'q' ? 1 / 3 : c === 'y' ? 1 / 12 : 1; }
function monthlyOf(it) { return it.amt * perMonthFactor(it.cycle); }
function cycleLabel(c) { return c === 'w' ? L('cycW') : c === 'q' ? L('cycQ') : c === 'y' ? L('cycY') : L('cycM'); }
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
function ymd(d) { var m = d.getMonth() + 1, dd = d.getDate(); return d.getFullYear() + '-' + (m < 10 ? '0' : '') + m + '-' + (dd < 10 ? '0' : '') + dd; }
function rollover() {
  var t = todayMid(), changed = false;
  DB.items.forEach(function (it) {
    if (it.off || !it.next) return;
    var d = parseD(it.next), guard = 0;
    while (d && d.getTime() < t.getTime() && guard++ < 400) { d = step(d, it.cycle); changed = true; }
    if (d) it.next = ymd(d);
  });
  if (changed) save();
}
var editing = null;

function applyI18n() {
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  var els = document.querySelectorAll('[data-i18n]');
  for (var i = 0; i < els.length; i++) { els[i].textContent = L(els[i].getAttribute('data-i18n')); }
  $('curTxt').textContent = L('cur');
  $('langBtn').textContent = lang === 'ar' ? 'EN' : 'عربي';
  $('addBtn').textContent = editing ? L('save') : L('add');
}
function render() {
  var act = DB.items.filter(function (x) { return !x.off; });
  var monthly = act.reduce(function (a, x) { return a + monthlyOf(x); }, 0);
  $('mTot').textContent = nf(monthly);
  $('yTot').textContent = L('yLine')(nf(monthly * 12));
  $('cntTxt').textContent = L('cnt')(act.length);

  var up = act.filter(function (x) { return x.next; }).map(function (x) { return { it: x, d: parseD(x.next) }; })
    .filter(function (o) { return o.d && daysTo(o.d) <= 30; })
    .sort(function (a, b) { return a.d - b.d; });
  $('upSec').hidden = up.length === 0;
  $('upBox').innerHTML = up.map(function (o) {
    return '<div class="trip"><span class="d">' + esc(fmtD(o.d)) + '</span><span>' + esc(o.it.name) + '</span><span class="t">' + nf(o.it.amt) + ' ' + L('cur') + '</span></div>';
  }).join('');

  var top = act.slice().sort(function (a, b) { return monthlyOf(b) - monthlyOf(a); }).slice(0, 3);
  $('topSec').hidden = top.length === 0;
  $('topBox').innerHTML = top.map(function (x) {
    return '<div class="it"><div class="nm">' + esc(x.name) + '<small>' + esc(cycleLabel(x.cycle)) + '</small></div><div class="pr">' + nf(monthlyOf(x) * 12) + ' ' + L('cur') + ' / ' + L('perYear') + '</div></div>';
  }).join('');
  $('saveLine').textContent = top.length ? L('saveIf')(top[0].name, nf(monthlyOf(top[0]) * 12)) : '';

  $('listSec').hidden = DB.items.length === 0;
  $('list').innerHTML = DB.items.length ? DB.items.map(function (x) {
    var meta = cycleLabel(x.cycle) + ' · ' + L('perMonth') + ' ' + nf(monthlyOf(x));
    var nextTxt = '';
    if (x.next) { var d = parseD(x.next); var n = d ? daysTo(d) : null; if (n !== null) nextTxt = ' · ' + (n < 0 ? L('late')(-n) : L('inDays')(n)); }
    return '<div class="it' + (x.off ? ' done' : '') + '" data-id="' + x.id + '">' +
      '<div class="nm" data-act="edit">' + esc(x.name) + '<small>' + esc(meta) + esc(nextTxt) + (x.off ? ' · ' + L('stopped') : '') + '</small></div>' +
      '<div class="pr">' + nf(x.amt) + ' ' + L('cur') + '</div>' +
      '<button class="btn" data-act="toggle" type="button">' + (x.off ? L('toggleOn') : L('toggleOff')) + '</button>' +
      '<button class="x" data-act="del" type="button" title="' + L('del') + '">×</button></div>';
  }).join('') : '<p class="empty">' + L('empty') + '</p>';
}
function toast(msg) { var t = $('toast'); t.textContent = msg; t.hidden = false; clearTimeout(toast._t); toast._t = setTimeout(function () { t.hidden = true; }, 1900); }
function resetForm() {
  editing = null; $('sName').value = ''; $('sAmt').value = ''; $('sCyc').value = 'm'; $('sNext').value = ''; $('sErr').textContent = '';
  $('cancelEdit').hidden = true; $('addBtn').textContent = L('add');
}
function submit() {
  var name = $('sName').value.trim(), amt = parseFloat($('sAmt').value), cyc = $('sCyc').value, next = $('sNext').value;
  if (!name) { $('sErr').textContent = L('eName'); return; }
  if (!(amt > 0)) { $('sErr').textContent = L('eAmt'); return; }
  $('sErr').textContent = '';
  if (editing) {
    var it = DB.items.filter(function (x) { return x.id === editing; })[0];
    if (it) { it.name = name; it.amt = amt; it.cycle = cyc; it.next = next || ''; }
  } else {
    DB.items.push({ id: uid(), name: name, amt: amt, cycle: cyc, next: next || '', off: false });
  }
  save(); resetForm(); render();
}
function copySummary() {
  var act = DB.items.filter(function (x) { return !x.off; });
  var monthly = act.reduce(function (a, x) { return a + monthlyOf(x); }, 0);
  var lines = [L('copyHead'), L('monthlyLab') + ': ' + nf(monthly) + ' ' + L('cur'), L('yLine')(nf(monthly * 12)), ''];
  DB.items.forEach(function (x) { lines.push('• ' + x.name + ': ' + nf(x.amt) + ' ' + L('cur') + ' (' + cycleLabel(x.cycle) + ')' + (x.off ? ' [' + L('stopped') + ']' : '')); });
  var up = act.filter(function (x) { return x.next; }).map(function (x) { return { it: x, d: parseD(x.next) }; }).filter(function (o) { return o.d && daysTo(o.d) <= 30; }).sort(function (a, b) { return a.d - b.d; });
  if (up.length) { lines.push('', L('copyDue')); up.forEach(function (o) { lines.push('• ' + o.it.name + ' — ' + fmtD(o.d) + ' — ' + nf(o.it.amt) + ' ' + L('cur')); }); }
  var txt = lines.join('\n');
  var done = function () { toast(L('copied')); };
  var fail = function () { toast(L('copyFail')); };
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(done, fail);
  else { try { var ta = document.createElement('textarea'); ta.value = txt; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove(); done(); } catch (e) { fail(); } }
}
function init() {
  applyI18n(); rollover(); render();
  $('addBtn').onclick = submit;
  $('cancelEdit').onclick = function () { resetForm(); };
  $('sName').addEventListener('keydown', function (e) { if (e.key === 'Enter') submit(); });
  $('copyBtn').onclick = copySummary;
  $('clrBtn').onclick = function () { if (DB.items.length && confirm(L('confirmClr'))) { DB.items = []; save(); resetForm(); render(); } };
  $('list').addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('[data-act]') : null; if (!b) return;
    var row = b.closest('.it'); if (!row) return;
    var id = row.getAttribute('data-id');
    var it = DB.items.filter(function (x) { return x.id === id; })[0]; if (!it) return;
    var act = b.getAttribute('data-act');
    if (act === 'del') { DB.items = DB.items.filter(function (x) { return x.id !== id; }); save(); if (editing === id) resetForm(); render(); }
    else if (act === 'toggle') { it.off = !it.off; save(); render(); }
    else if (act === 'edit') {
      editing = id; $('sName').value = it.name; $('sAmt').value = it.amt; $('sCyc').value = it.cycle; $('sNext').value = it.next || '';
      $('sErr').textContent = ''; $('cancelEdit').hidden = false; $('addBtn').textContent = L('save');
      $('sName').focus(); window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  });
  $('langBtn').onclick = function () { lang = lang === 'ar' ? 'en' : 'ar'; try { localStorage.setItem(K + 'ui', lang); } catch (e) {} applyI18n(); render(); };
  $('themeBtn').onclick = function () {
    var d = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = d; try { localStorage.setItem(K + 'theme', d); } catch (e) {}
  };
}
init();
