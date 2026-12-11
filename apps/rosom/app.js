'use strict';
var $ = function (id) { return document.getElementById(id); };
var K = 'rosom.';
var T = {
  ar: {
    name: 'رسوم', tag: 'مصاريف المدرسة على مدار السنة', upd: 'التحديثات', theme: 'الوضع',
    totalLab: 'إجمالي السنة', addTitle: 'ضيف مصروف', cancel: 'إلغاء',
    nm: 'اسم المصروف', amt: 'المبلغ', dueDate: 'تاريخ الاستحقاق', child: 'الطالب (اختياري)',
    add: 'أضف', save: 'احفظ التعديل',
    upcoming: 'اللي جاي في 60 يوم', months: 'شهر بشهر', kids: 'لكل طالب',
    copySum: 'انسخ الملخص', clearAll: 'امسح الكل',
    savedHint: 'كل حاجة متخزنة على جهازك بس. مفيش حساب ولا نت.',
    cur: 'ج.م', eName: 'اكتب اسم المصروف', eAmt: 'اكتب مبلغ صحيح (أكبر من صفر)', eDue: 'اختار تاريخ الاستحقاق',
    empty: 'لسه مفيش مصاريف. ابدأ بقسط المدرسة الأول.',
    none: 'مفيش حاجة مستحقة في 60 يوم',
    paid: function (v) { return 'مدفوع ' + v; }, rem: function (v) { return 'متبقي ' + v; },
    overdue: function (n) { return 'متأخر ' + n + ' يوم'; },
    inDays: function (n) { return n === 0 ? 'النهاردة' : 'فاضل ' + n + ' يوم'; },
    paidFlag: 'مدفوع', unpaid: 'لسه', paidBtn: 'علّمه مدفوع', unpayBtn: 'رجّعه',
    edit: 'تعديل', del: 'حذف', count: function (n) { return n + ' بند'; },
    kidLine: function (n, v) { return n + ': ' + v; }, noKid: 'من غير طالب',
    copied: 'اتنسخ', copyFail: 'مقدرتش أنسخ، حدّد النص وانسخه يدوي', confirmClr: 'تمسح كل المصاريف؟',
    copyHead: 'رسوم — ملخص', copyTotal: 'الإجمالي: ', copyPaid: 'مدفوع: ', copyRem: 'متبقي: ',
    copyMonths: 'شهر بشهر:', copyUp: 'اللي جاي:'
  },
  en: {
    name: 'Rosoom', tag: 'School fees across the whole year', upd: 'Updates', theme: 'Theme',
    totalLab: 'Year total', addTitle: 'Add an expense', cancel: 'Cancel',
    nm: 'Expense name', amt: 'Amount', dueDate: 'Due date', child: 'Student (optional)',
    add: 'Add', save: 'Save change',
    upcoming: 'Due in the next 60 days', months: 'Month by month', kids: 'Per student',
    copySum: 'Copy summary', clearAll: 'Clear all',
    savedHint: 'Everything stays on your device. No account, no internet.',
    cur: 'EGP', eName: 'Enter the expense name', eAmt: 'Enter a valid amount (above zero)', eDue: 'Pick the due date',
    empty: 'No expenses yet. Start with the school installment.',
    none: 'Nothing due in the next 60 days',
    paid: function (v) { return 'Paid ' + v; }, rem: function (v) { return 'Left ' + v; },
    overdue: function (n) { return n + ' days late'; },
    inDays: function (n) { return n === 0 ? 'Today' : 'in ' + n + ' days'; },
    paidFlag: 'Paid', unpaid: 'Unpaid', paidBtn: 'Mark paid', unpayBtn: 'Undo',
    edit: 'Edit', del: 'Delete', count: function (n) { return n === 1 ? '1 item' : n + ' items'; },
    kidLine: function (n, v) { return n + ': ' + v; }, noKid: 'No student',
    copied: 'Copied', copyFail: 'Could not copy, select the text and copy it by hand', confirmClr: 'Delete every expense?',
    copyHead: 'Rosoom - summary', copyTotal: 'Total: ', copyPaid: 'Paid: ', copyRem: 'Left: ',
    copyMonths: 'Month by month:', copyUp: 'Coming up:'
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
function uid() { return 'r' + Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36); }
function todayMid() { var d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }
function parseD(s) { if (!s) return null; var p = String(s).split('-'); if (p.length !== 3) return null; var d = new Date(+p[0], +p[1] - 1, +p[2]); return isNaN(d.getTime()) ? null : d; }
function fmtD(d) { return d ? d.toLocaleDateString(loc(), { day: 'numeric', month: 'short', year: 'numeric' }) : ''; }
function fmtMonth(d) { return d ? d.toLocaleDateString(loc(), { month: 'long', year: 'numeric' }) : ''; }
function daysTo(d) { return Math.round((d.getTime() - todayMid().getTime()) / DAY); }
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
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
  var total = DB.items.reduce(function (a, x) { return a + x.amt; }, 0);
  var paid = DB.items.reduce(function (a, x) { return a + (x.paid ? x.amt : 0); }, 0);
  $('tTot').textContent = nf(total);
  $('paidTxt').textContent = L('paid')(nf(paid) + ' ' + L('cur'));
  $('remTxt').textContent = L('rem')(nf(total - paid) + ' ' + L('cur'));

  // upcoming 60 days (unpaid, with a date)
  var up = DB.items.filter(function (x) { return !x.paid && x.due; })
    .map(function (x) { return { it: x, d: parseD(x.due) }; })
    .filter(function (o) { return o.d && daysTo(o.d) <= 60; })
    .sort(function (a, b) { return a.d - b.d; });
  $('upSec').hidden = up.length === 0;
  $('upBox').innerHTML = up.map(function (o) {
    var n = daysTo(o.d);
    var when = n < 0 ? L('overdue')(-n) : L('inDays')(n);
    return '<div class="trip"><span class="d">' + esc(fmtD(o.d)) + '</span><span>' + esc(o.it.name) + (o.it.child ? ' · ' + esc(o.it.child) : '') + ' <span class="d">' + esc(when) + '</span></span><span class="t">' + nf(o.it.amt) + ' ' + L('cur') + '</span></div>';
  }).join('');

  // month by month
  var byMonth = {};
  DB.items.forEach(function (x) {
    var d = parseD(x.due); if (!d) return;
    var key = d.getFullYear() + '-' + (d.getMonth() + 1);
    if (!byMonth[key]) byMonth[key] = { d: new Date(d.getFullYear(), d.getMonth(), 1), sum: 0, n: 0, paid: 0 };
    byMonth[key].sum += x.amt; byMonth[key].n++; if (x.paid) byMonth[key].paid += x.amt;
  });
  var mkeys = Object.keys(byMonth).sort(function (a, b) { return byMonth[a].d - byMonth[b].d; });
  $('monSec').hidden = mkeys.length === 0;
  $('monBox').innerHTML = mkeys.map(function (k) {
    var m = byMonth[k];
    var rest = m.sum - m.paid;
    return '<div class="trip"><span class="d">' + esc(fmtMonth(m.d)) + '</span><span class="d">' + esc(L('count')(m.n)) + (rest > 0 ? ' · ' + esc(L('rem')(nf(rest))) : ' · ' + esc(L('paidFlag'))) + '</span><span class="t">' + nf(m.sum) + ' ' + L('cur') + '</span></div>';
  }).join('');

  // per student
  var kids = {};
  DB.items.forEach(function (x) { var k = (x.child || '').trim() || L('noKid'); kids[k] = (kids[k] || 0) + x.amt; });
  var kkeys = Object.keys(kids);
  $('kidSec').hidden = kkeys.length < 2;
  $('kidBox').innerHTML = kkeys.map(function (k) {
    return '<div class="trip"><span>' + esc(k) + '</span><span class="t">' + nf(kids[k]) + ' ' + L('cur') + '</span></div>';
  }).join('');

  // list
  $('listSec').hidden = DB.items.length === 0;
  var sorted = DB.items.slice().sort(function (a, b) {
    var da = parseD(a.due), db = parseD(b.due);
    if (a.paid !== b.paid) return a.paid ? 1 : -1;
    if (da && db) return da - db;
    return 0;
  });
  $('list').innerHTML = sorted.map(function (x) {
    var d = parseD(x.due); var n = d ? daysTo(d) : null;
    var meta = (d ? fmtD(d) : '') + (n !== null && !x.paid ? ' · ' + (n < 0 ? L('overdue')(-n) : L('inDays')(n)) : '') + (x.child ? ' · ' + x.child : '');
    return '<div class="it' + (x.paid ? ' done' : '') + '" data-id="' + x.id + '">' +
      '<div class="nm" data-act="edit">' + esc(x.name) + '<small>' + esc(meta) + '</small></div>' +
      '<div class="pr">' + nf(x.amt) + ' ' + L('cur') + '</div>' +
      '<button class="btn" data-act="pay" type="button">' + (x.paid ? L('unpayBtn') : L('paidBtn')) + '</button>' +
      '<button class="x" data-act="del" type="button" title="' + L('del') + '">×</button></div>';
  }).join('');
}
function toast(msg) { var t = $('toast'); t.textContent = msg; t.hidden = false; clearTimeout(toast._t); toast._t = setTimeout(function () { t.hidden = true; }, 1900); }
function resetForm() {
  editing = null; $('fName').value = ''; $('fAmt').value = ''; $('fDue').value = ''; $('fChild').value = ''; $('fErr').textContent = '';
  $('cancelEdit').hidden = true; $('addBtn').textContent = L('add');
}
function submit() {
  var name = $('fName').value.trim(), amt = parseFloat($('fAmt').value), due = $('fDue').value, child = $('fChild').value.trim();
  if (!name) { $('fErr').textContent = L('eName'); return; }
  if (!(amt > 0)) { $('fErr').textContent = L('eAmt'); return; }
  if (!due) { $('fErr').textContent = L('eDue'); return; }
  $('fErr').textContent = '';
  if (editing) {
    var it = DB.items.filter(function (x) { return x.id === editing; })[0];
    if (it) { it.name = name; it.amt = amt; it.due = due; it.child = child; }
  } else {
    DB.items.push({ id: uid(), name: name, amt: amt, due: due, child: child, paid: false });
  }
  save(); resetForm(); render();
}
function copySummary() {
  var total = DB.items.reduce(function (a, x) { return a + x.amt; }, 0);
  var paid = DB.items.reduce(function (a, x) { return a + (x.paid ? x.amt : 0); }, 0);
  var lines = [L('copyHead'), L('copyTotal') + nf(total) + ' ' + L('cur'), L('copyPaid') + nf(paid) + ' ' + L('cur'), L('copyRem') + nf(total - paid) + ' ' + L('cur'), ''];
  var byMonth = {};
  DB.items.forEach(function (x) { var d = parseD(x.due); if (!d) return; var k = d.getFullYear() + '-' + (d.getMonth() + 1); if (!byMonth[k]) byMonth[k] = { d: new Date(d.getFullYear(), d.getMonth(), 1), sum: 0 }; byMonth[k].sum += x.amt; });
  var mk = Object.keys(byMonth).sort(function (a, b) { return byMonth[a].d - byMonth[b].d; });
  if (mk.length) { lines.push(L('copyMonths')); mk.forEach(function (k) { lines.push('• ' + fmtMonth(byMonth[k].d) + ': ' + nf(byMonth[k].sum) + ' ' + L('cur')); }); lines.push(''); }
  lines.push(L('copyUp'));
  DB.items.filter(function (x) { return !x.paid && x.due; }).sort(function (a, b) { return parseD(a.due) - parseD(b.due); }).slice(0, 8).forEach(function (x) {
    lines.push('• ' + x.name + ' — ' + fmtD(parseD(x.due)) + ' — ' + nf(x.amt) + ' ' + L('cur') + (x.child ? ' (' + x.child + ')' : ''));
  });
  var txt = lines.join('\n');
  var done = function () { toast(L('copied')); };
  var fail = function () { toast(L('copyFail')); };
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(done, fail);
  else { try { var ta = document.createElement('textarea'); ta.value = txt; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove(); done(); } catch (e) { fail(); } }
}
function init() {
  applyI18n(); render();
  $('addBtn').onclick = submit;
  $('cancelEdit').onclick = function () { resetForm(); };
  $('fName').addEventListener('keydown', function (e) { if (e.key === 'Enter') submit(); });
  $('copyBtn').onclick = copySummary;
  $('clrBtn').onclick = function () { if (DB.items.length && confirm(L('confirmClr'))) { DB.items = []; save(); resetForm(); render(); } };
  $('list').addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('[data-act]') : null; if (!b) return;
    var row = b.closest('.it'); if (!row) return;
    var id = row.getAttribute('data-id');
    var it = DB.items.filter(function (x) { return x.id === id; })[0]; if (!it) return;
    var act = b.getAttribute('data-act');
    if (act === 'del') { DB.items = DB.items.filter(function (x) { return x.id !== id; }); save(); if (editing === id) resetForm(); render(); }
    else if (act === 'pay') { it.paid = !it.paid; save(); render(); }
    else if (act === 'edit') {
      editing = id; $('fName').value = it.name; $('fAmt').value = it.amt; $('fDue').value = it.due || ''; $('fChild').value = it.child || '';
      $('fErr').textContent = ''; $('cancelEdit').hidden = false; $('addBtn').textContent = L('save');
      $('fName').focus(); window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  });
  $('langBtn').onclick = function () { lang = lang === 'ar' ? 'en' : 'ar'; try { localStorage.setItem(K + 'ui', lang); } catch (e) {} applyI18n(); render(); };
  $('themeBtn').onclick = function () {
    var d = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = d; try { localStorage.setItem(K + 'theme', d); } catch (e) {}
  };
}
init();
