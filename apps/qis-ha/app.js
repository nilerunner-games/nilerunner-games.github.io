'use strict';
var $ = function (id) { return document.getElementById(id); };
var K = 'qis-ha.';
var T = {
  ar: {
    name: 'قيسها', tag: 'دفتر الضغط والسكر — من غير حساب ولا نت', upd: 'التحديثات', theme: 'الوضع',
    avg: 'متوسط آخر ٧ أيام', newRead: 'قراءة جديدة', now: 'دلوقتي',
    sys: 'الضغط العالي', dia: 'الضغط الواطي', pulse: 'النبض (اختياري)', sugar: 'السكر (اختياري)',
    fdate: 'التاريخ', ftime: 'الوقت', note: 'ملاحظة (اختياري)', save: 'سجّل القراءة',
    copy: 'انسخ ملخص للدكتور', clear: 'امسح الكل',
    saved: 'كل القراءات متخزنة على جهازك بس — مفيش حساب ولا نت.',
    disclaim: 'الأرقام دي من قراءاتك إنت، والتطبيق مش بديل عن الدكتور.',
    noReads: 'لسه مفيش قراءات. سجّل أول قراءة من الفورم فوق.',
    avgLbl: 'متوسط الضغط', cntLbl: 'عدد القراءات', pulseLbl: 'متوسط النبض', sugarLbl: 'متوسط السكر',
    lastLbl: 'آخر قراءة', none: '—', count: function (n) { return n === 0 ? 'مفيش قراءات' : n === 1 ? 'قراءة واحدة' : n === 2 ? 'قراءتان' : n <= 10 ? n + ' قراءات' : n + ' قراءة'; },
    sugarLine: function (v, l) { return 'متوسط السكر ' + v + ' · آخر قراءة ' + l; },
    ok: 'طبيعي', high: 'عالي', low: 'واطي',
    eSys: 'اكتب الضغط العالي (رقم بين 60 و260)', eDia: 'اكتب الضغط الواطي (رقم بين 30 و160)',
    eOrder: 'الضغط العالي لازم يكون أكبر من الواطي', eDate: 'اختار التاريخ والوقت',
    confirmClr: 'تمسح كل القراءات نهائي؟', copied: 'اتنسخ', copyFail: 'مقدرتش أنسخ، حدّد النص وانسخه يدوي',
    allPaid: '', pulseU: 'نبض', sugarU: 'سكر',
    head: function (n) { return 'قراءات الضغط — ملخص ' + n + ' قراءة (آخر ٧ أيام)'; },
    avgLine: function (a, b, c) { return 'المتوسط: ' + a + '/' + b + (c ? ' — متوسط النبض ' + c : ''); },
    disc: 'الملخص من تطبيق قيسها — الأرقام من قياسات المريض بنفسه.'
  },
  en: {
    name: 'Qis-ha', tag: 'Blood pressure & sugar notebook — no account, no internet', upd: 'Updates', theme: 'Theme',
    avg: 'Last 7 days average', newRead: 'New reading', now: 'Now',
    sys: 'Systolic', dia: 'Diastolic', pulse: 'Pulse (optional)', sugar: 'Sugar (optional)',
    fdate: 'Date', ftime: 'Time', note: 'Note (optional)', save: 'Save reading',
    copy: 'Copy summary for the doctor', clear: 'Clear all',
    saved: 'All readings stay on your device — no account, no internet.',
    disclaim: 'These numbers are your own readings. The app is not a substitute for a doctor.',
    noReads: 'No readings yet. Add your first one in the form above.',
    avgLbl: 'Average BP', cntLbl: 'Readings', pulseLbl: 'Average pulse', sugarLbl: 'Average sugar',
    lastLbl: 'Last reading', none: '—', count: function (n) { return n === 1 ? '1 reading' : n + ' readings'; },
    sugarLine: function (v, l) { return 'Average sugar ' + v + ' · last reading ' + l; },
    ok: 'Normal', high: 'High', low: 'Low',
    eSys: 'Enter systolic (a number from 60 to 260)', eDia: 'Enter diastolic (a number from 30 to 160)',
    eOrder: 'Systolic must be higher than diastolic', eDate: 'Pick the date and time',
    confirmClr: 'Delete every reading permanently?', copied: 'Copied', copyFail: 'Could not copy, select the text and copy it by hand',
    pulseU: 'pulse', sugarU: 'sugar',
    head: function (n) { return 'Blood pressure readings — summary of ' + n + ' (last 7 days)'; },
    avgLine: function (a, b, c) { return 'Average: ' + a + '/' + b + (c ? ' — average pulse ' + c : ''); },
    disc: 'Summary from the Qis-ha app — numbers measured by the patient.'
  }
};
var lang = 'ar'; try { lang = localStorage.getItem(K + 'ui') || 'ar'; } catch (e) {}
function L(k) { var d = T[lang] || T.ar; return d[k] !== undefined ? d[k] : T.ar[k]; }
var data = { list: [] };
try { var raw = JSON.parse(localStorage.getItem(K + 'data') || 'null'); if (raw && Array.isArray(raw.list)) data = raw; } catch (e) {}
function save() { try { localStorage.setItem(K + 'data', JSON.stringify(data)); } catch (e) {} }
var nf = function () { return new Intl.NumberFormat('en-US'); };
function num(n) { return nf().format(n); }
function uid() { return 'r' + Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36); }
function pad2(n) { return (n < 10 ? '0' : '') + n; }
function loc() { return lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB'; }
function fmtDay(d) { return d.toLocaleDateString(loc(), { weekday: 'long', day: 'numeric', month: 'long' }); }
function fmtTime(d) { return d.toLocaleTimeString(loc(), { hour: '2-digit', minute: '2-digit' }); }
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
function cls(sys, dia) { if (sys >= 140 || dia >= 90) return 'high'; if (sys < 90 || dia < 60) return 'low'; return 'ok'; }
function sugarCls(v) { if (!v) return ''; if (v >= 180) return 'high'; if (v < 70) return 'low'; return 'ok'; }
function sorted() { return data.list.slice().sort(function (a, b) { return b.ts - a.ts; }); }
function week() { var cut = Date.now() - 7 * 864e5; return sorted().filter(function (e) { return e.ts >= cut; }); }
function avg(arr) { if (!arr.length) return 0; var s = 0; for (var i = 0; i < arr.length; i++) s += arr[i]; return Math.round(s / arr.length); }

function renderStats() {
  var w = week(), box = $('statBox');
  $('cntPill').textContent = L('count')(w.length);
  var sys = avg(w.map(function (e) { return e.sys; })), dia = avg(w.map(function (e) { return e.dia; }));
  var pul = w.filter(function (e) { return e.pulse; }), sug = w.filter(function (e) { return e.sugar; });
  var last = sorted()[0], h = '';
  if (!w.length) {
    h = '<div class="stat big"><b>' + L('none') + '</b><span>' + esc(L('avgLbl')) + '</span></div>';
  } else {
    h = '<div class="stat big"><b dir="ltr">' + num(sys) + '/' + num(dia) + '</b><span>' + esc(L('avgLbl')) + '</span></div>' +
        '<div class="stat"><b>' + num(w.length) + '</b><span>' + esc(L('cntLbl')) + '</span></div>' +
        '<div class="stat"><b>' + (pul.length ? num(avg(pul.map(function (e) { return e.pulse; }))) : L('none')) + '</b><span>' + esc(L('pulseLbl')) + '</span></div>';
    if (sug.length || last) {
      var sl = L('sugarLine')(sug.length ? num(avg(sug.map(function (e) { return e.sugar; }))) : L('none'), last ? num(last.sys) + '/' + num(last.dia) : L('none'));
      h += '<p class="sub2">' + esc(sl) + '</p>';
    }
  }
  box.innerHTML = h;
}
function renderList() {
  var list = sorted(), sec = $('listSec');
  sec.hidden = !list.length;
  if (!list.length) { $('entries').innerHTML = '<div class="empty">' + esc(L('noReads')) + '</div>'; return; }
  var h = '', day = '';
  list.forEach(function (e) {
    var d = new Date(e.ts), dk = fmtDay(d);
    if (dk !== day) { h += '<div class="dayh">' + esc(dk) + '</div>'; day = dk; }
    var c = cls(e.sys, e.dia), chips = '';
    if (e.pulse) chips += '<span>' + esc(L('pulseU')) + ' ' + num(e.pulse) + '</span>';
    if (e.sugar) chips += '<span>' + esc(L('sugarU')) + ' ' + num(e.sugar) + ' <b style="color:inherit">' + esc(L(sugarCls(e.sugar))) + '</b></span>';
    if (e.note) chips += '<span>' + esc(e.note) + '</span>';
    h += '<div class="ent"><div class="main"><div class="read"><b dir="ltr">' + num(e.sys) + '/' + num(e.dia) + '</b><span class="flag ' + c + '">' + esc(L(c)) + '</span></div>' +
      '<div class="meta">' + esc(fmtTime(d)) + '</div>' + (chips ? '<div class="chips2">' + chips + '</div>' : '') + '</div>' +
      '<button class="del2" type="button" data-id="' + e.id + '" aria-label="delete">×</button></div>';
  });
  $('entries').innerHTML = h;
}
function renderAll() { renderStats(); renderList(); }

function fillNow() {
  var d = new Date();
  $('fDate').value = d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  $('fTime').value = pad2(d.getHours()) + ':' + pad2(d.getMinutes());
}
function addRead() {
  var sys = parseInt($('fSys').value, 10), dia = parseInt($('fDia').value, 10);
  var pul = parseInt($('fPulse').value, 10), sug = parseInt($('fSugar').value, 10);
  var dv = $('fDate').value, tv = $('fTime').value, err = '';
  if (!(sys >= 60 && sys <= 260)) err = L('eSys');
  else if (!(dia >= 30 && dia <= 160)) err = L('eDia');
  else if (sys <= dia) err = L('eOrder');
  else if (!dv || !tv) err = L('eDate');
  if (err) { $('fErr').textContent = err; return; }
  var ts = new Date(dv + 'T' + tv).getTime();
  data.list.push({ id: uid(), ts: ts, sys: sys, dia: dia, pulse: (pul > 0 ? pul : 0), sugar: (sug > 0 ? sug : 0), note: $('fNote').value.trim() });
  save(); renderAll();
  $('fErr').textContent = ''; $('fSys').value = ''; $('fDia').value = ''; $('fPulse').value = ''; $('fSugar').value = ''; $('fNote').value = '';
  fillNow(); $('fSys').focus();
}
function summary() {
  var w = week();
  if (!w.length) { toast(L('noReads')); return; }
  var sys = avg(w.map(function (e) { return e.sys; })), dia = avg(w.map(function (e) { return e.dia; }));
  var pul = w.filter(function (e) { return e.pulse; });
  var lines = [L('head')(num(w.length)), L('avgLine')(num(sys), num(dia), pul.length ? num(avg(pul.map(function (e) { return e.pulse; }))) : ''), ''];
  w.slice().sort(function (a, b) { return a.ts - b.ts; }).forEach(function (e) {
    var d = new Date(e.ts), row = fmtDay(d) + ' ' + fmtTime(d) + ' — ' + num(e.sys) + '/' + num(e.dia);
    if (e.pulse) row += ' — ' + L('pulseU') + ' ' + num(e.pulse);
    if (e.sugar) row += ' — ' + L('sugarU') + ' ' + num(e.sugar);
    if (e.note) row += ' (' + e.note + ')';
    lines.push(row);
  });
  lines.push('', L('disc'));
  copy(lines.join('\n'));
}
function applyI18n() {
  document.documentElement.lang = lang; document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  var els = document.querySelectorAll('[data-i18n]');
  for (var i = 0; i < els.length; i++) els[i].textContent = L(els[i].getAttribute('data-i18n'));
  $('langBtn').textContent = lang === 'ar' ? 'EN' : 'عربي';
  document.title = L('name') + (lang === 'ar' ? ' — دفتر الضغط والسكر' : ' — blood pressure notebook');
  renderAll();
}
function wire() {
  $('saveBtn').onclick = addRead;
  $('nowBtn').onclick = fillNow;
  $('copyBtn').onclick = summary;
  $('clrBtn').onclick = function () { if (!confirm(L('confirmClr'))) return; data.list = []; save(); renderAll(); };
  $('entries').addEventListener('click', function (e) {
    var b = e.target.closest('button[data-id]'); if (!b) return;
    var id = b.getAttribute('data-id');
    data.list = data.list.filter(function (x) { return x.id !== id; }); save(); renderAll();
  });
  $('fSys').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); $('fDia').focus(); } });
  $('fDia').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); addRead(); } });
  $('langBtn').onclick = function () { lang = lang === 'ar' ? 'en' : 'ar'; try { localStorage.setItem(K + 'ui', lang); } catch (e) {} applyI18n(); };
  $('themeBtn').onclick = function () {
    var t = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = t; try { localStorage.setItem(K + 'theme', t); } catch (e) {}
  };
}
fillNow(); wire(); applyI18n();
