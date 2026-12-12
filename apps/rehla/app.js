'use strict';
var $ = function (id) { return document.getElementById(id); };
var K = 'rehla.';
var CATS = [
  ['flight', 'طيران', 'Flight'], ['hotel', 'فندق', 'Hotel'], ['food', 'أكل', 'Food'],
  ['transport', 'مواصلات', 'Transport'], ['visa', 'تأشيرة', 'Visa'], ['shop', 'تسوق', 'Shopping'], ['other', 'غيرها', 'Other']
];
var T = {
  ar: {
    name: 'رحلة', tag: 'ميزانية سفرك قبل ما تحجز', upd: 'التحديثات', theme: 'الوضع',
    totalLab: 'التكلفة الكلية', tripTitle: 'بيانات الرحلة', tripName: 'اسم الرحلة (اختياري)',
    budget: 'ميزانيتك', people: 'عدد الأفراد', days: 'عدد الأيام',
    addTitle: 'ضيف بند', cancel: 'إلغاء', nm: 'اسم البند', amt: 'المبلغ', cat: 'التصنيف',
    add: 'أضف', save: 'احفظ التعديل', byCat: 'التكلفة بالتصنيف',
    copySum: 'انسخ الملخص', clearAll: 'امسح كل البنود',
    savedHint: 'كل حاجة متخزنة على جهازك بس. مفيش حساب ولا نت.',
    cur: 'ج.م', eName: 'اكتب اسم البند', eAmt: 'اكتب مبلغ صحيح (أكبر من صفر)',
    empty: 'لسه مفيش بنود. ابدأ بالطيران أو الفندق.',
    budLine: function (v) { return 'الميزانية: ' + v; },
    remLine: function (v) { return 'فاضل من ميزانيتك: ' + v; },
    overLine: function (v) { return 'زودت عن ميزانيتك: ' + v; },
    perLine: function (v) { return 'للفرد: ' + v; },
    dayLine: function (v) { return 'في اليوم: ' + v; },
    noBudget: 'حدّد ميزانيتك فوق عشان تعرف فاضل كام',
    del: 'حذف', edit: 'تعديل', copied: 'اتنسخ',
    copyFail: 'مقدرتش أنسخ، حدّد النص وانسخه يدوي', confirmClr: 'تمسح كل البنود؟',
    copyHead: 'رحلة — ملخص', copyTrip: 'الرحلة: ', copyTotal: 'التكلفة الكلية: ',
    copyCats: 'بالتصنيف:', share: function (p) { return p + '%'; }
  },
  en: {
    name: 'Rehla', tag: 'Know your trip cost before you book', upd: 'Updates', theme: 'Theme',
    totalLab: 'Total cost', tripTitle: 'Trip details', tripName: 'Trip name (optional)',
    budget: 'Your budget', people: 'Travellers', days: 'Days',
    addTitle: 'Add an item', cancel: 'Cancel', nm: 'Item name', amt: 'Amount', cat: 'Category',
    add: 'Add', save: 'Save change', byCat: 'Cost by category',
    copySum: 'Copy summary', clearAll: 'Clear all items',
    savedHint: 'Everything stays on your device. No account, no internet.',
    cur: 'EGP', eName: 'Enter the item name', eAmt: 'Enter a valid amount (above zero)',
    empty: 'No items yet. Start with the flight or the hotel.',
    budLine: function (v) { return 'Budget: ' + v; },
    remLine: function (v) { return 'Left from budget: ' + v; },
    overLine: function (v) { return 'Over budget by: ' + v; },
    perLine: function (v) { return 'Per person: ' + v; },
    dayLine: function (v) { return 'Per day: ' + v; },
    noBudget: 'Set your budget above to see what is left',
    del: 'Delete', edit: 'Edit', copied: 'Copied',
    copyFail: 'Could not copy, select the text and copy it by hand', confirmClr: 'Delete every item?',
    copyHead: 'Rehla - summary', copyTrip: 'Trip: ', copyTotal: 'Total cost: ',
    copyCats: 'By category:', share: function (p) { return p + '%'; }
  }
};
var lang = 'ar'; try { lang = localStorage.getItem(K + 'ui') || 'ar'; } catch (e) {}
function L(k) { var d = T[lang] || T.ar; return d[k] !== undefined ? d[k] : T.ar[k]; }
function catLabel(id) { for (var i = 0; i < CATS.length; i++) if (CATS[i][0] === id) return lang === 'ar' ? CATS[i][1] : CATS[i][2]; return id; }
var DB = { trip: { name: '', budget: 0, people: 1, days: 0 }, items: [] };
try { var raw = JSON.parse(localStorage.getItem(K + 'data') || 'null'); if (raw && Array.isArray(raw.items)) DB = raw; } catch (e) {}
if (!DB.trip) DB.trip = { name: '', budget: 0, people: 1, days: 0 };
function save() { try { localStorage.setItem(K + 'data', JSON.stringify(DB)); } catch (e) {} }
var nf = function (n) { return new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(Math.round(n || 0)); };
function uid() { return 'i' + Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36); }
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
var editing = null;

function applyI18n() {
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  var els = document.querySelectorAll('[data-i18n]');
  for (var i = 0; i < els.length; i++) els[i].textContent = L(els[i].getAttribute('data-i18n'));
  $('curTxt').textContent = L('cur');
  $('langBtn').textContent = lang === 'ar' ? 'EN' : 'عربي';
  $('addBtn').textContent = editing ? L('save') : L('add');
  var sel = $('fCat'), keep = sel.value || 'flight', html = '';
  for (var c = 0; c < CATS.length; c++) html += '<option value="' + CATS[c][0] + '">' + esc(catLabel(CATS[c][0])) + '</option>';
  sel.innerHTML = html; sel.value = keep;
}
function render() {
  var total = DB.items.reduce(function (a, x) { return a + x.amt; }, 0);
  var budget = +DB.trip.budget || 0, people = +DB.trip.people || 1, days = +DB.trip.days || 0;
  $('tTot').textContent = nf(total);
  $('budTxt').textContent = budget > 0 ? L('budLine')(nf(budget) + ' ' + L('cur')) : L('noBudget');
  if (budget > 0) {
    var rest = budget - total;
    $('remTxt').textContent = rest >= 0 ? L('remLine')(nf(rest) + ' ' + L('cur')) : L('overLine')(nf(-rest) + ' ' + L('cur'));
  } else $('remTxt').textContent = '';
  $('perTxt').textContent = people > 1 ? L('perLine')(nf(total / people) + ' ' + L('cur')) : '';
  $('dayTxt').textContent = days > 0 ? L('dayLine')(nf(total / days) + ' ' + L('cur')) : '';

  var by = {};
  DB.items.forEach(function (x) { by[x.cat] = (by[x.cat] || 0) + x.amt; });
  var keys = CATS.map(function (c) { return c[0]; }).filter(function (k) { return by[k]; })
    .sort(function (a, b) { return by[b] - by[a]; });
  $('catSec').hidden = keys.length === 0;
  $('catBox').innerHTML = keys.map(function (k) {
    var pct = total ? Math.round(by[k] / total * 100) : 0;
    return '<div class="trip"><span>' + esc(catLabel(k)) + '</span><span class="d">' + L('share')(pct) + '</span><span class="t">' + nf(by[k]) + ' ' + L('cur') + '</span></div>' +
      '<div class="bar" style="margin:0 0 8px"><i style="width:' + pct + '%"></i></div>';
  }).join('');

  $('listSec').hidden = DB.items.length === 0;
  $('list').innerHTML = DB.items.map(function (x) {
    return '<div class="it" data-id="' + x.id + '">' +
      '<div class="nm" data-act="edit">' + esc(x.name) + '<small>' + esc(catLabel(x.cat)) + '</small></div>' +
      '<div class="pr">' + nf(x.amt) + ' ' + L('cur') + '</div>' +
      '<button class="x" data-act="del" type="button" title="' + L('del') + '">×</button></div>';
  }).join('');
}
function toast(msg) { var t = $('toast'); t.textContent = msg; t.hidden = false; clearTimeout(toast._t); toast._t = setTimeout(function () { t.hidden = true; }, 1900); }
function fillTrip() {
  $('tName').value = DB.trip.name || '';
  $('tBudget').value = DB.trip.budget || '';
  $('tPeople').value = DB.trip.people || 1;
  $('tDays').value = DB.trip.days || '';
}
function resetForm() {
  editing = null; $('fName').value = ''; $('fAmt').value = ''; $('fCat').value = 'flight'; $('fErr').textContent = '';
  $('cancelEdit').hidden = true; $('addBtn').textContent = L('add');
}
function submit() {
  var name = $('fName').value.trim(), amt = parseFloat($('fAmt').value), cat = $('fCat').value;
  if (!name) { $('fErr').textContent = L('eName'); return; }
  if (!(amt > 0)) { $('fErr').textContent = L('eAmt'); return; }
  $('fErr').textContent = '';
  if (editing) {
    var it = DB.items.filter(function (x) { return x.id === editing; })[0];
    if (it) { it.name = name; it.amt = amt; it.cat = cat; }
  } else {
    DB.items.push({ id: uid(), name: name, amt: amt, cat: cat });
  }
  save(); resetForm(); render();
}
function copySummary() {
  var total = DB.items.reduce(function (a, x) { return a + x.amt; }, 0);
  var budget = +DB.trip.budget || 0, people = +DB.trip.people || 1, days = +DB.trip.days || 0;
  var lines = [L('copyHead')];
  if (DB.trip.name) lines.push(L('copyTrip') + DB.trip.name);
  lines.push(L('copyTotal') + nf(total) + ' ' + L('cur'));
  if (budget > 0) lines.push(total <= budget ? L('remLine')(nf(budget - total) + ' ' + L('cur')) : L('overLine')(nf(total - budget) + ' ' + L('cur')));
  if (people > 1) lines.push(L('perLine')(nf(total / people) + ' ' + L('cur')));
  if (days > 0) lines.push(L('dayLine')(nf(total / days) + ' ' + L('cur')));
  lines.push('', L('copyCats'));
  DB.items.forEach(function (x) { lines.push('• ' + x.name + ' (' + catLabel(x.cat) + '): ' + nf(x.amt) + ' ' + L('cur')); });
  var txt = lines.join('\n');
  var done = function () { toast(L('copied')); }, fail = function () { toast(L('copyFail')); };
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(done, fail);
  else { try { var ta = document.createElement('textarea'); ta.value = txt; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove(); done(); } catch (e) { fail(); } }
}
function init() {
  applyI18n(); fillTrip(); render();
  ['tName', 'tBudget', 'tPeople', 'tDays'].forEach(function (id) {
    $(id).addEventListener('input', function () {
      DB.trip.name = $('tName').value;
      DB.trip.budget = parseFloat($('tBudget').value) || 0;
      DB.trip.people = parseInt($('tPeople').value, 10) || 1;
      DB.trip.days = parseInt($('tDays').value, 10) || 0;
      save(); render();
    });
  });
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
    else if (act === 'edit') {
      editing = id; $('fName').value = it.name; $('fAmt').value = it.amt; $('fCat').value = it.cat;
      $('fErr').textContent = ''; $('cancelEdit').hidden = false; $('addBtn').textContent = L('save');
      $('fName').focus();
    }
  });
  $('langBtn').onclick = function () { lang = lang === 'ar' ? 'en' : 'ar'; try { localStorage.setItem(K + 'ui', lang); } catch (e) {} applyI18n(); render(); };
  $('themeBtn').onclick = function () {
    var d = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = d; try { localStorage.setItem(K + 'theme', d); } catch (e) {}
  };
}
init();
