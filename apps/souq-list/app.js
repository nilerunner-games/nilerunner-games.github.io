'use strict';
var $ = function (id) { return document.getElementById(id); };
var K = 'souq-list.';
var T = {
  ar: {
    name: 'قايمة السوق', tag: 'قايمة بميزانية وتكلفة أول بأول', upd: 'التحديثات', theme: 'الوضع',
    thisTrip: 'مشتريات السوق', egp: 'ج.م', budgetLbl: 'ميزانية', noBudget: 'حدّد ميزانية السوق',
    left: function (v) { return 'فاضل ' + v + ' ج.م'; }, over: function (v) { return 'زادت ' + v + ' ج.م عن الميزانية'; },
    addItem: 'أضف حاجة', itemName: 'الحاجة', qty: 'الكمية', price: 'السعر', add: 'أضف',
    copyList: 'انسخ القايمة', finish: 'خلصت الشراء', clearList: 'امسح القايمة',
    savedHint: 'القايمة وميزانيتها متخزنين على جهازك بس. «خلصت الشراء» بيحفظ الجولة ويجهّز قايمة جديدة.',
    lastTrips: 'آخر جولات السوق', freqLbl: 'اللي بتجيبه دايمًا',
    empty: 'القايمة فاضية. اكتب الحاجة والكمية والسعر واضغط أضف.',
    count: function (n) { return n === 0 ? 'فاضية' : n === 1 ? 'حاجة واحدة' : n === 2 ? 'حاجتين' : n <= 10 ? n + ' حاجات' : n + ' حاجة'; },
    eName: 'اكتب اسم الحاجة', ePrice: 'اكتب سعر صحيح (أكبر من صفر)', eQty: 'الكمية لازم تكون 1 أو أكتر',
    confirmClr: 'تمسح القايمة كلها؟', confirmRestore: 'القايمة الحالية هتتستبدل بقايمة الجولة دي. متأكد؟',
    copied: 'اتنسخ', copyFail: 'مقدرتش أنسخ، حدّد النص وانسخه يدوي', saved: 'تم الحفظ',
    tripLine: function (n, t) { return n + ' حاجة · ' + t + ' ج.م'; },
    restore: 'رجّع القايمة', noTrips: 'لسه مفيش جولات محفوظة.',
    copyHead: 'قايمة السوق', copyTotal: 'الإجمالي: ', copyBudget: 'الميزانية: ', copyLeft: 'فاضل: ',
    bought: 'اتشترى'
  },
  en: {
    name: 'Souq List', tag: 'A shopping list with a budget and a running total', upd: 'Updates', theme: 'Theme',
    thisTrip: 'This shopping trip', egp: 'EGP', budgetLbl: 'Budget', noBudget: 'Set a budget for the trip',
    left: function (v) { return v + ' EGP left'; }, over: function (v) { return v + ' EGP over budget'; },
    addItem: 'Add an item', itemName: 'Item', qty: 'Qty', price: 'Price', add: 'Add',
    copyList: 'Copy the list', finish: 'Done shopping', clearList: 'Clear the list',
    savedHint: 'The list and its budget stay on your device. "Done shopping" saves the trip and starts a fresh list.',
    lastTrips: 'Recent shopping trips', freqLbl: 'You often buy',
    empty: 'The list is empty. Type the item, quantity and price, then Add.',
    count: function (n) { return n === 1 ? '1 item' : n + ' items'; },
    eName: 'Enter the item name', ePrice: 'Enter a valid price (above zero)', eQty: 'Quantity must be 1 or more',
    confirmClr: 'Clear the whole list?', confirmRestore: 'The current list will be replaced by that trip. Sure?',
    copied: 'Copied', copyFail: 'Could not copy, select the text and copy it by hand', saved: 'Saved',
    tripLine: function (n, t) { return n + ' items · ' + t + ' EGP'; },
    restore: 'Load this list', noTrips: 'No saved trips yet.',
    copyHead: 'Shopping list', copyTotal: 'Total: ', copyBudget: 'Budget: ', copyLeft: 'Left: ',
    bought: 'bought'
  }
};
var lang = 'ar'; try { lang = localStorage.getItem(K + 'ui') || 'ar'; } catch (e) {}
function L(k) { var d = T[lang] || T.ar; return d[k] !== undefined ? d[k] : T.ar[k]; }
var DB = { budget: 0, items: [], trips: [] };
try { var raw = JSON.parse(localStorage.getItem(K + 'data') || 'null'); if (raw && Array.isArray(raw.items)) DB = raw; } catch (e) {}
if (!Array.isArray(DB.trips)) DB.trips = [];
function save() { try { localStorage.setItem(K + 'data', JSON.stringify(DB)); } catch (e) {} }
var nf = function (n) { return new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 }).format(n || 0); };
function uid() { return 'i' + Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36); }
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
function total() { var s = 0; DB.items.forEach(function (i) { s += (Number(i.qty) || 0) * (Number(i.price) || 0); }); return s; }
function fmtDate(d) { return d.toLocaleDateString(lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB', { day: 'numeric', month: 'long' }); }

function renderBudget() {
  var t = total(), b = Number(DB.budget) || 0;
  $('totalTxt').textContent = nf(t);
  $('fBudget').value = b > 0 ? b : '';
  var fill = $('barFill');
  if (b > 0) {
    var pct = Math.min(100, Math.round(t / b * 100));
    fill.style.width = pct + '%';
    fill.className = t > b ? 'over' : '';
    $('leftTxt').textContent = t > b ? L('over')(nf(t - b)) : L('left')(nf(b - t));
  } else {
    fill.style.width = '0%'; fill.className = '';
    $('leftTxt').textContent = L('noBudget');
  }
  $('cntPill').textContent = L('count')(DB.items.length);
}
function renderFreq() {
  var seen = {}, out = [];
  DB.trips.slice(0, 12).forEach(function (tr) { (tr.items || []).forEach(function (i) { var k = i.name.trim(); if (!k) return; if (!seen[k]) { seen[k] = { name: k, price: i.price, n: 0 }; out.push(seen[k]); } seen[k].n++; seen[k].price = i.price; }); });
  out.sort(function (a, b) { return b.n - a.n; });
  var top = out.slice(0, 6), box = $('freq');
  if (!top.length) { box.innerHTML = ''; box.hidden = true; return; }
  box.hidden = false;
  box.innerHTML = '<span class="mini" style="align-self:center;margin:0">' + esc(L('freqLbl')) + ':</span>' +
    top.map(function (o, idx) { return '<button type="button" data-f="' + idx + '">' + esc(o.name) + ' · ' + nf(o.price) + '</button>'; }).join('');
  box.onclick = function (e) {
    var b = e.target.closest('button[data-f]'); if (!b) return;
    var o = top[+b.getAttribute('data-f')];
    DB.items.push({ id: uid(), name: o.name, qty: 1, price: o.price, done: false });
    save(); renderAll(); toast(L('saved'));
  };
}
function renderItems() {
  var sec = $('listSec');
  sec.hidden = !DB.items.length;
  $('histSec').hidden = !DB.trips.length;
  if (!DB.items.length) { $('items').innerHTML = '<div class="empty">' + esc(L('empty')) + '</div>'; }
  else {
    $('items').innerHTML = DB.items.map(function (i) {
      var line = (Number(i.qty) || 0) * (Number(i.price) || 0);
      return '<div class="it' + (i.done ? ' done' : '') + '"><input class="cb" type="checkbox" data-id="' + i.id + '"' + (i.done ? ' checked' : '') + '>' +
        '<div class="nm">' + esc(i.name) + '<small>' + nf(i.qty) + ' × ' + nf(i.price) + ' ' + esc(L('egp')) + '</small></div>' +
        '<div class="pr">' + nf(line) + '</div><button class="x" type="button" data-del="' + i.id + '" aria-label="delete">×</button></div>';
    }).join('');
  }
  $('trips').innerHTML = DB.trips.length ? DB.trips.map(function (tr) {
    return '<div class="trip"><span class="d">' + esc(fmtDate(new Date(tr.ts))) + '</span><span>' + esc(L('tripLine')(tr.items.length, nf(tr.total))) + '</span>' +
      '<span class="t"><button class="btn" type="button" data-tr="' + tr.id + '">' + esc(L('restore')) + '</button></span></div>';
  }).join('') : '<div class="empty">' + esc(L('noTrips')) + '</div>';
}
function renderAll() { renderBudget(); renderFreq(); renderItems(); }

function addItem() {
  var name = $('fName').value.trim(), qty = parseInt($('fQty').value, 10), price = parseFloat($('fPrice').value);
  var err = '';
  if (!name) err = L('eName'); else if (!(qty >= 1)) err = L('eQty'); else if (!(price > 0)) err = L('ePrice');
  if (err) { $('fErr').textContent = err; return; }
  DB.items.push({ id: uid(), name: name, qty: qty, price: price, done: false });
  save(); $('fErr').textContent = '';
  $('fName').value = ''; $('fQty').value = '1'; $('fPrice').value = '';
  $('fName').focus(); renderAll();
}
function finish() {
  if (!DB.items.length) { toast(L('empty')); return; }
  DB.trips.unshift({ id: uid(), ts: Date.now(), total: total(), items: DB.items.map(function (i) { return { name: i.name, qty: i.qty, price: i.price }; }) });
  DB.trips = DB.trips.slice(0, 10);
  DB.items = []; save(); renderAll(); toast(L('saved'));
}
function copyList() {
  if (!DB.items.length) { toast(L('empty')); return; }
  var lines = [L('copyHead')];
  DB.items.forEach(function (i) { lines.push((i.done ? '✓ ' : '• ') + i.name + ' — ' + nf(i.qty) + ' × ' + nf(i.price) + ' = ' + nf((Number(i.qty) || 0) * (Number(i.price) || 0)) + ' ' + L('egp')); });
  lines.push('', L('copyTotal') + nf(total()) + ' ' + L('egp'));
  var b = Number(DB.budget) || 0;
  if (b > 0) {
    lines.push(L('copyBudget') + nf(b) + ' ' + L('egp'));
    lines.push(total() > b ? L('over')(nf(total() - b)) : L('copyLeft') + nf(b - total()) + ' ' + L('egp'));
  }
  copy(lines.join('\n'));
}
function applyI18n() {
  document.documentElement.lang = lang; document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  var els = document.querySelectorAll('[data-i18n]');
  for (var i = 0; i < els.length; i++) els[i].textContent = L(els[i].getAttribute('data-i18n'));
  $('langBtn').textContent = lang === 'ar' ? 'EN' : 'عربي';
  $('fName').placeholder = lang === 'ar' ? 'مثلاً: طماطم' : 'e.g. Tomatoes';
  document.title = L('name') + (lang === 'ar' ? ' — قايمة مشتريات بميزانية' : ' — a shopping list with a budget');
  renderAll();
}
function wire() {
  $('addBtn').onclick = addItem;
  $('fName').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); $('fPrice').focus(); } });
  $('fPrice').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); addItem(); } });
  $('fBudget').addEventListener('input', function () { DB.budget = parseFloat(this.value) || 0; save(); renderBudget(); });
  $('items').addEventListener('change', function (e) {
    var cb = e.target.closest('input[type=checkbox]'); if (!cb) return;
    var id = cb.getAttribute('data-id');
    DB.items.forEach(function (i) { if (i.id === id) i.done = cb.checked; }); save(); renderItems();
  });
  $('items').addEventListener('click', function (e) {
    var b = e.target.closest('button[data-del]'); if (!b) return;
    var id = b.getAttribute('data-del');
    DB.items = DB.items.filter(function (i) { return i.id !== id; }); save(); renderAll();
  });
  $('trips').addEventListener('click', function (e) {
    var b = e.target.closest('button[data-tr]'); if (!b) return;
    if (DB.items.length && !confirm(L('confirmRestore'))) return;
    var id = b.getAttribute('data-tr'), tr = null;
    DB.trips.forEach(function (t) { if (t.id === id) tr = t; });
    if (!tr) return;
    DB.items = tr.items.map(function (i) { return { id: uid(), name: i.name, qty: i.qty, price: i.price, done: false }; });
    save(); renderAll(); window.scrollTo({ top: 0, behavior: 'smooth' });
  });
  $('copyBtn').onclick = copyList;
  $('doneBtn').onclick = finish;
  $('clrBtn').onclick = function () { if (!confirm(L('confirmClr'))) return; DB.items = []; save(); renderAll(); };
  $('langBtn').onclick = function () { lang = lang === 'ar' ? 'en' : 'ar'; try { localStorage.setItem(K + 'ui', lang); } catch (e) {} applyI18n(); };
  $('themeBtn').onclick = function () {
    var t = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = t; try { localStorage.setItem(K + 'theme', t); } catch (e) {}
  };
}
wire(); applyI18n();
