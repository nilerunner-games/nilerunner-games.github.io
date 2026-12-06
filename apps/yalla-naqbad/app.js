'use strict';
var $ = function (id) { return document.getElementById(id); };
var K = 'yalla-naqbad.';
var T = {
  ar: {
    name: 'يلا نقبض', tag: 'دفتر الجمعية — من غير حساب ولا نت', upd: 'التحديثات', theme: 'الوضع',
    myGam: 'جمعياتي', newGam: '+ جمعية جديدة', chooseGam: 'اختار الجمعية', newGam2: 'جمعية جديدة',
    empty: 'لسه مفيش جمعية. اضغط «جمعية جديدة» وسجّل الأعضاء والقسط.',
    gName: 'اسم الجمعية', gAmount: 'القسط (ج.م)', gPeriod: 'الدور كل', perM: 'شهر', perW: 'أسبوع', gStart: 'تاريخ أول دور',
    gMembers: 'الأعضاء بترتيب القبض', addM: '+ عضو', shuf: 'اسحب الترتيب عشوائي', save: 'ابدأ الجمعية', cancel: 'إلغاء',
    remind: 'انسخ رسالة التذكير', sched: 'انسخ جدول القبض', del: 'امسح الجمعية', saved: 'كل البيانات متخزنة على جهازك بس.',
    phName: 'اسم العضو', phGam: 'مثلاً: جمعية الشلة',
    eName: 'اكتب اسم الجمعية', eAmt: 'اكتب القسط بالجنيه (رقم أكبر من صفر)', eDate: 'اختار تاريخ أول دور',
    eMem: 'لازم عضوين على الأقل', eEmpty: 'فيه عضو من غير اسم', eDup: 'فيه اسمين متشابهين: غيّر واحد منهم',
    pre: function (n, a, p) { return 'كل عضو بيدفع ' + a + ' ج.م كل ' + (p === 'w' ? 'أسبوع' : 'شهر') + '، والقابض بياخد ' + n + ' ج.م.'; },
    turn: 'الدور ', collects: 'بيقبض', now: 'دلوقتي', paidOf: function (a, b) { return 'دفع ' + a + ' من ' + b; },
    sumTitle: function (n, m) { return 'الدور ' + n + ' من ' + m; }, will: 'القابض: ', pool: 'المبلغ المجمّع', done: 'الجمعية خلصت', before: 'لسه ماابتدتش، أول دور ',
    received: 'استلم المبلغ', copied: 'اتنسخ', copyFail: 'مقدرتش أنسخ، حدّد النص وانسخه يدوي',
    confirmDel: 'تمسح الجمعية دي نهائي؟', allPaid: 'الكل دفع، مفيش حد متأخر.', cur: 'ج.م', fin: 'خلصت',
    remTxt: function (g, d, w, pay, late, amt) { return 'تذكير جمعية «' + g + '»\nدور ' + d + ': ' + w + ' هيقبض ' + pay + ' ج.م.\nالقسط ' + amt + ' ج.م. لسه ماسدّدش: ' + late.join('، ') + '.'; },
    schTitle: function (g) { return 'جدول جمعية «' + g + '»'; }, got: 'استلم', notYet: 'لسه'
  },
  en: {
    name: 'Yalla Naqbad', tag: 'Gameya notebook — no account, no internet', upd: 'Updates', theme: 'Theme',
    myGam: 'My gameyas', newGam: '+ New gameya', chooseGam: 'Pick a gameya', newGam2: 'New gameya',
    empty: 'No gameya yet. Tap "New gameya" and add the members and the installment.',
    gName: 'Gameya name', gAmount: 'Installment (EGP)', gPeriod: 'Turn every', perM: 'month', perW: 'week', gStart: 'First turn date',
    gMembers: 'Members in collection order', addM: '+ Member', shuf: 'Draw order at random', save: 'Start gameya', cancel: 'Cancel',
    remind: 'Copy reminder message', sched: 'Copy payout schedule', del: 'Delete gameya', saved: 'All data stays on your device only.',
    phName: 'Member name', phGam: 'e.g. Friends gameya',
    eName: 'Enter a gameya name', eAmt: 'Enter the installment in EGP (a number above zero)', eDate: 'Pick the first turn date',
    eMem: 'You need at least two members', eEmpty: 'A member has no name', eDup: 'Two names are the same: change one',
    pre: function (n, a, p) { return 'Each member pays ' + a + ' EGP every ' + (p === 'w' ? 'week' : 'month') + ', and the collector gets ' + n + ' EGP.'; },
    turn: 'Turn ', collects: 'collects', now: 'now', paidOf: function (a, b) { return a + ' of ' + b + ' paid'; },
    sumTitle: function (n, m) { return 'Turn ' + n + ' of ' + m; }, will: 'Collector: ', pool: 'Pool', done: 'Gameya finished', before: 'Not started yet, first turn ',
    received: 'Received payout', copied: 'Copied', copyFail: 'Could not copy, select the text and copy it by hand',
    confirmDel: 'Delete this gameya permanently?', allPaid: 'Everyone paid, nobody is late.', cur: 'EGP', fin: 'done',
    remTxt: function (g, d, w, pay, late, amt) { return 'Gameya "' + g + '" reminder\nTurn ' + d + ': ' + w + ' collects ' + pay + ' EGP.\nInstallment ' + amt + ' EGP. Still unpaid: ' + late.join(', ') + '.'; },
    schTitle: function (g) { return 'Gameya "' + g + '" schedule'; }, got: 'received', notYet: 'pending'
  }
};
var lang = 'ar'; try { lang = localStorage.getItem(K + 'ui') || 'ar'; } catch (e) {}
function L(k) { var d = T[lang] || T.ar; return d[k] !== undefined ? d[k] : T.ar[k]; }
var data = { list: [], cur: null };
try { var raw = JSON.parse(localStorage.getItem(K + 'data') || 'null'); if (raw && Array.isArray(raw.list)) data = raw; } catch (e) {}
function save() { try { localStorage.setItem(K + 'data', JSON.stringify(data)); } catch (e) {} }
var draft = [''];
var nf = function () { return new Intl.NumberFormat('en-US'); };
function money(n) { return nf().format(n); }
function num(n) { return nf().format(n); }
function uid() { return 'g' + Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36); }
function cur() { for (var i = 0; i < data.list.length; i++) if (data.list[i].id === data.cur) return data.list[i]; return null; }
function pad2(n) { return (n < 10 ? '0' : '') + n; }
function turnDate(g, t) {
  var p = g.start.split('-').map(Number);
  if (g.period === 'w') return new Date(p[0], p[1] - 1, p[2] + 7 * t);
  var first = new Date(p[0], p[1] - 1 + t, 1);
  var dim = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  first.setDate(Math.min(p[2], dim));
  return first;
}
function fmtDate(d) { return d.toLocaleDateString(lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' }); }
function curTurn(g) {
  var now = new Date(); now.setHours(0, 0, 0, 0);
  if (now < turnDate(g, 0)) return -1;
  var t = 0;
  for (var i = 0; i < g.members.length; i++) { if (turnDate(g, i) <= now) t = i; }
  return t;
}
function paidCount(g, t) { var c = 0; for (var i = 0; i < g.members.length; i++) if (g.paid[t + ':' + i]) c++; return c; }
function toast(msg) { var t = $('toast'); t.textContent = msg; t.hidden = false; clearTimeout(toast.id); toast.id = setTimeout(function () { t.hidden = true; }, 2200); }
function copy(text) {
  function fallback() {
    var ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select();
    var ok = false; try { ok = document.execCommand('copy'); } catch (e) {} document.body.removeChild(ta);
    toast(ok ? L('copied') : L('copyFail'));
  }
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { toast(L('copied')); }, fallback); else fallback();
}
function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

function renderList() {
  var has = data.list.length > 0;
  $('emptyBox').hidden = has || !$('formCard').hidden;
  $('pickWrap').hidden = !has;
  var s = $('gamSel'); s.innerHTML = '';
  data.list.forEach(function (g) { var o = document.createElement('option'); o.value = g.id; o.textContent = g.name; if (g.id === data.cur) o.selected = true; s.appendChild(o); });
}
function renderDetail() {
  var g = cur(), box = $('detail');
  if (!g || !$('formCard').hidden) { box.hidden = true; return; }
  box.hidden = false;
  var m = g.members.length, pool = g.amount * m, t = curTurn(g), shown = t < 0 ? 0 : t;
  var sum = '';
  if (t < 0) sum = '<small>' + esc(g.name) + '</small><h3>' + esc(L('before')) + esc(fmtDate(turnDate(g, 0))) + '</h3><div class="amt">' + money(pool) + ' ' + L('cur') + '</div>';
  else {
    var pc = paidCount(g, shown), allDone = true;
    for (var i = 0; i < m; i++) if (!g.got[i]) allDone = false;
    var finished = allDone && (new Date() > turnDate(g, m - 1));
    sum = '<small>' + esc(g.name) + ' · ' + esc(L('sumTitle')(num(shown + 1), num(m))) + ' · ' + esc(fmtDate(turnDate(g, shown))) + '</small>' +
      '<h3>' + esc(finished ? L('done') : L('will') + g.members[shown]) + '</h3>' +
      '<div class="amt">' + money(pool) + ' ' + L('cur') + '</div>' +
      '<small>' + esc(L('paidOf')(num(pc), num(m))) + '</small><div class="prog"><i style="width:' + Math.round(pc / m * 100) + '%"></i></div>';
  }
  $('sum').innerHTML = sum;
  var h = '';
  for (var k = 0; k < m; k++) {
    var pcn = paidCount(g, k), isNow = k === t;
    h += '<details class="turn"' + (isNow || (t < 0 && k === 0) ? ' open' : '') + ' data-t="' + k + '"><summary><span class="tn">' + num(k + 1) + '</span><span class="tw">' + esc(g.members[k]) + '</span><span class="td">' + esc(fmtDate(turnDate(g, k))) + '</span>' +
      (isNow ? '<span class="tnow">' + esc(L('now')) + '</span>' : '') + '<span class="tc' + (pcn === m ? ' done' : '') + '">' + esc(L('paidOf')(num(pcn), num(m))) + '</span></summary><div class="tbody">';
    for (var j = 0; j < m; j++) {
      var on = !!g.paid[k + ':' + j];
      h += '<label class="chk' + (on ? ' paid' : '') + '"><input type="checkbox" data-k="' + k + '" data-j="' + j + '"' + (on ? ' checked' : '') + '><span>' + esc(g.members[j]) + '</span></label>';
    }
    h += '<label class="chk col"><input type="checkbox" data-got="' + k + '"' + (g.got[k] ? ' checked' : '') + '><span>' + esc(L('received')) + ': ' + esc(g.members[k]) + ' (' + money(pool) + ' ' + L('cur') + ')</span></label></div></details>';
  }
  $('turns').innerHTML = h;
}
function renderAll() { renderList(); renderDetail(); }

function drawMembers() {
  var h = '';
  draft.forEach(function (n, i) {
    h += '<div class="mrow"><span class="no">' + num(i + 1) + '</span><input type="text" maxlength="30" autocomplete="off" data-i="' + i + '" value="' + esc(n) + '" placeholder="' + esc(L('phName')) + '">' +
      '<button class="btn" type="button" data-up="' + i + '"' + (i === 0 ? ' disabled' : '') + '>↑</button><button class="btn" type="button" data-dn="' + i + '"' + (i === draft.length - 1 ? ' disabled' : '') + '>↓</button>' +
      '<button class="btn" type="button" data-rm="' + i + '"' + (draft.length <= 2 ? ' disabled' : '') + '>×</button></div>';
  });
  $('mList').innerHTML = h;
  preview();
}
function preview() {
  var a = parseInt($('fAmount').value, 10);
  $('fPreview').textContent = a > 0 && draft.length >= 2 ? L('pre')(money(a * draft.length), money(a), $('fPeriod').value) : '';
}
function openForm() {
  draft = ['', '', ''];
  $('fName').value = ''; $('fAmount').value = ''; $('fPeriod').value = 'm';
  var d = new Date(); $('fStart').value = d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  $('fErr').textContent = '';
  $('formCard').hidden = false; drawMembers(); renderAll();
  $('fName').focus();
}
function closeForm() { $('formCard').hidden = true; renderAll(); }
function shuffle() {
  var a = draft.slice(), i, j, r = new Uint32Array(a.length);
  (window.crypto || window.msCrypto).getRandomValues(r);
  for (i = a.length - 1; i > 0; i--) { j = r[i] % (i + 1); var x = a[i]; a[i] = a[j]; a[j] = x; }
  draft = a; drawMembers();
}
function create() {
  var name = $('fName').value.trim(), amt = parseInt($('fAmount').value, 10), st = $('fStart').value, err = '';
  var names = draft.map(function (n) { return n.trim(); });
  if (!name) err = L('eName'); else if (!(amt > 0)) err = L('eAmt'); else if (!st) err = L('eDate');
  else if (names.length < 2) err = L('eMem'); else if (names.some(function (n) { return !n; })) err = L('eEmpty');
  else { var seen = {}; names.forEach(function (n) { var k2 = n.toLowerCase(); if (seen[k2]) err = L('eDup'); seen[k2] = 1; }); }
  if (err) { $('fErr').textContent = err; return; }
  var g = { id: uid(), name: name, amount: amt, period: $('fPeriod').value, start: st, members: names, paid: {}, got: {} };
  data.list.push(g); data.cur = g.id; save(); closeForm();
}
function late(g, t) { var r = []; for (var i = 0; i < g.members.length; i++) if (!g.paid[t + ':' + i]) r.push(g.members[i]); return r; }
function reminder() {
  var g = cur(); if (!g) return;
  var t = Math.max(0, curTurn(g)), l = late(g, t);
  if (!l.length) { toast(L('allPaid')); return; }
  copy(L('remTxt')(g.name, fmtDate(turnDate(g, t)), g.members[t], money(g.amount * g.members.length), l, money(g.amount)));
}
function schedule() {
  var g = cur(); if (!g) return;
  var lines = [L('schTitle')(g.name) + ' — ' + money(g.amount) + ' ' + L('cur')];
  g.members.forEach(function (n, i) { lines.push(num(i + 1) + ') ' + fmtDate(turnDate(g, i)) + ' — ' + n + ' — ' + money(g.amount * g.members.length) + ' ' + L('cur') + ' (' + (g.got[i] ? L('got') : L('notYet')) + ')'); });
  copy(lines.join('\n'));
}
function applyI18n() {
  document.documentElement.lang = lang; document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  var els = document.querySelectorAll('[data-i18n]');
  for (var i = 0; i < els.length; i++) els[i].textContent = L(els[i].getAttribute('data-i18n'));
  $('langBtn').textContent = lang === 'ar' ? 'EN' : 'عربي';
  $('fName').placeholder = L('phGam');
  document.title = L('name') + (lang === 'ar' ? ' — مفكرة الجمعية الشهرية' : ' — Gameya notebook');
  renderAll(); if (!$('formCard').hidden) drawMembers();
}
function wire() {
  $('newBtn').onclick = openForm; $('cancelBtn').onclick = closeForm; $('saveBtn').onclick = create;
  $('addM').onclick = function () { draft.push(''); drawMembers(); var ins = $('mList').querySelectorAll('input'); ins[ins.length - 1].focus(); };
  $('shufM').onclick = shuffle;
  $('fAmount').oninput = preview; $('fPeriod').onchange = preview;
  $('mList').addEventListener('input', function (e) { var i = e.target.getAttribute('data-i'); if (i !== null) draft[+i] = e.target.value; });
  $('mList').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    var up = b.getAttribute('data-up'), dn = b.getAttribute('data-dn'), rm = b.getAttribute('data-rm'), i;
    if (up !== null) { i = +up; var x = draft[i]; draft[i] = draft[i - 1]; draft[i - 1] = x; }
    else if (dn !== null) { i = +dn; var y = draft[i]; draft[i] = draft[i + 1]; draft[i + 1] = y; }
    else if (rm !== null) draft.splice(+rm, 1);
    drawMembers();
  });
  $('gamSel').onchange = function () { data.cur = this.value; save(); renderDetail(); };
  $('turns').addEventListener('change', function (e) {
    var g = cur(), el = e.target; if (!g) return;
    var openSet = {}; var ds = $('turns').querySelectorAll('details'); for (var i = 0; i < ds.length; i++) if (ds[i].open) openSet[ds[i].getAttribute('data-t')] = 1;
    if (el.hasAttribute('data-got')) { var k0 = el.getAttribute('data-got'); if (el.checked) g.got[k0] = 1; else delete g.got[k0]; }
    else { var key = el.getAttribute('data-k') + ':' + el.getAttribute('data-j'); if (el.checked) g.paid[key] = 1; else delete g.paid[key]; }
    save(); renderDetail();
    ds = $('turns').querySelectorAll('details'); for (var q = 0; q < ds.length; q++) ds[q].open = !!openSet[ds[q].getAttribute('data-t')];
  });
  $('remBtn').onclick = reminder; $('schBtn').onclick = schedule;
  $('delBtn').onclick = function () {
    var g = cur(); if (!g || !confirm(L('confirmDel'))) return;
    data.list = data.list.filter(function (x) { return x.id !== g.id; }); data.cur = data.list.length ? data.list[0].id : null; save(); renderAll();
  };
  $('langBtn').onclick = function () { lang = lang === 'ar' ? 'en' : 'ar'; try { localStorage.setItem(K + 'ui', lang); } catch (e) {} applyI18n(); };
  $('themeBtn').onclick = function () {
    var t = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = t; try { localStorage.setItem(K + 'theme', t); } catch (e) {}
  };
}
if (!data.cur && data.list.length) data.cur = data.list[0].id;
wire(); applyI18n();
