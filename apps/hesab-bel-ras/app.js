'use strict';
var $ = function (id) { return document.getElementById(id); };
var T = {
  ar: {
    name: 'حساب بالراس', tag: 'تدريب حساب ذهني سريع — من غير نت', upd: 'التحديثات', theme: 'الوضع',
    pickMode: 'اختار التمرين', pickTable: 'اختار الجدول', level: 'المستوى', time: 'الوقت', start: 'يلا نبدأ',
    setupHint: '٦٠ ثانية، وكل إجابة صح بنقطة. النتايج بتتحفظ على جهازك بس، مفيش حساب ولا نت.',
    padHint: 'اكتب الجواب بالأرقام واضغط ✓ — أو Enter من الكيبورد.',
    result: 'النتيجة', missed: 'راجع الحاجات دي', again: 'تاني', change: 'غيّر التمرين',
    m_add: 'جمع', m_sub: 'طرح', m_mul: 'ضرب', m_div: 'قسمة', m_table: 'جدول الضرب', m_mix: 'مختلط',
    l_easy: 'سهل', l_mid: 'متوسط', l_hard: 'صعب', t_60: '60 ثانية', t_120: '120 ثانية',
    best: 'أفضل نتيجة: ', bestNone: 'لسه مفيش نتيجة', newBest: 'رقم قياسي جديد!',
    score: 'النقطة', right: 'صح', wrong: 'غلط', acc: 'الدقة', qn: 'س ', mode: 'التمرين'
  },
  en: {
    name: 'Hesab Bel Ras', tag: 'Fast mental-math practice — works offline', upd: 'Updates', theme: 'Theme',
    pickMode: 'Pick a drill', pickTable: 'Pick a table', level: 'Level', time: 'Time', start: "Let's go",
    setupHint: '60 seconds, one point per correct answer. Results are saved on your device only: no account, no internet.',
    padHint: 'Type the answer and press ✓ — or Enter on the keyboard.',
    result: 'Result', missed: 'Review these', again: 'Again', change: 'Change drill',
    m_add: 'Add', m_sub: 'Subtract', m_mul: 'Multiply', m_div: 'Divide', m_table: 'Times table', m_mix: 'Mixed',
    l_easy: 'Easy', l_mid: 'Medium', l_hard: 'Hard', t_60: '60 seconds', t_120: '120 seconds',
    best: 'Best: ', bestNone: 'No score yet', newBest: 'New personal best!',
    score: 'Score', right: 'Correct', wrong: 'Wrong', acc: 'Accuracy', qn: 'Q ', mode: 'Drill'
  }
};
var lang = 'ar'; try { lang = localStorage.getItem('hesab-bel-ras.ui') || 'ar'; } catch (e) {}
function L(k) { var d = T[lang] || T.ar; return d[k] !== undefined ? d[k] : (T.ar[k] !== undefined ? T.ar[k] : k); }
var sel = { mode: 'add', level: 'easy', time: 60, table: 2 };
var G = null, tickId = null, lock = false;

function rnd(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
function range(lv) { return lv === 'easy' ? [1, 9] : lv === 'mid' ? [10, 49] : [50, 199]; }
function gen() {
  var m = sel.mode, lv = sel.level;
  if (m === 'mix') m = ['add', 'sub', 'mul', 'div'][rnd(0, 3)];
  if (m === 'table') { var t = sel.table, tb = rnd(1, 12); return { op: '×', ans: t * tb, text: t + ' × ' + tb }; }
  if (m === 'add') { var r = range(lv), a = rnd(r[0], r[1]), b = rnd(r[0], r[1]); return { op: '+', ans: a + b, text: a + ' + ' + b }; }
  if (m === 'sub') {
    var r2 = range(lv), x = rnd(r2[0], r2[1]), y = rnd(r2[0], r2[1]);
    if (y > x) { var t2 = x; x = y; y = t2; }
    if (x === y && x > r2[0]) x = x + 1;
    return { op: '−', ans: x - y, text: x + ' − ' + y };
  }
  if (m === 'mul') { var r3 = lv === 'easy' ? [1, 5] : lv === 'mid' ? [1, 10] : [2, 15], a3 = rnd(r3[0], r3[1]), b3 = rnd(r3[0], r3[1]); return { op: '×', ans: a3 * b3, text: a3 + ' × ' + b3 }; }
  var rb = lv === 'easy' ? [2, 5] : lv === 'mid' ? [2, 9] : [2, 12], b4 = rnd(rb[0], rb[1]), q = lv === 'easy' ? rnd(1, 5) : lv === 'mid' ? rnd(1, 10) : rnd(2, 12);
  return { op: '÷', ans: q, text: (b4 * q) + ' ÷ ' + b4 };
}
function bestKey() { return sel.mode + '|' + sel.level + (sel.mode === 'table' ? '|' + sel.table : ''); }
function bests() { try { return JSON.parse(localStorage.getItem('hesab-bel-ras.best') || '{}') || {}; } catch (e) { return {}; } }
function saveBest(b) { try { localStorage.setItem('hesab-bel-ras.best', JSON.stringify(b)); } catch (e) {} }
function modeLabel() {
  if (sel.mode === 'table') return L('m_table') + ' ' + sel.table;
  return L('m_' + sel.mode);
}
function paintBest() {
  var b = bests()[bestKey()];
  $('bestPill').textContent = b ? L('best') + b : L('bestNone');
}
function chips(box, items, cur, onPick) {
  box.innerHTML = '';
  items.forEach(function (it) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'chip' + (it.k === cur ? ' on' : '');
    b.textContent = it.t;
    b.onclick = function () { onPick(it.k); };
    box.appendChild(b);
  });
}
function buildSetup() {
  chips($('modes'), [{ k: 'add', t: L('m_add') }, { k: 'sub', t: L('m_sub') }, { k: 'mul', t: L('m_mul') }, { k: 'div', t: L('m_div') }, { k: 'table', t: L('m_table') }, { k: 'mix', t: L('m_mix') }], sel.mode, function (k) { sel.mode = k; buildSetup(); });
  $('tableWrap').hidden = sel.mode !== 'table';
  var tabs = [];
  for (var i = 1; i <= 12; i++) tabs.push({ k: i, t: '×' + i });
  chips($('tables'), tabs, sel.table, function (k) { sel.table = k; buildSetup(); });
  chips($('levels'), [{ k: 'easy', t: L('l_easy') }, { k: 'mid', t: L('l_mid') }, { k: 'hard', t: L('l_hard') }], sel.level, function (k) { sel.level = k; buildSetup(); });
  chips($('times'), [{ k: 60, t: L('t_60') }, { k: 120, t: L('t_120') }], sel.time, function (k) { sel.time = k; buildSetup(); });
  paintBest();
}
function paintTimer() {
  var pct = Math.max(0, Math.min(100, G.left / sel.time * 100));
  $('barFill').style.width = pct + '%';
  $('timerPill').textContent = String(Math.ceil(G.left));
  $('timerPill').classList.toggle('low', G.left <= 10);
}
function tick() {
  if (!G) return;
  G.left -= 0.1;
  if (G.left <= 0) { G.left = 0; paintTimer(); finish(); return; }
  paintTimer();
}
function nextQ() {
  G.n++;
  G.cur = gen();
  G.typed = '';
  $('qText').textContent = G.cur.text;
  $('ansBox').textContent = '—';
  $('ansBox').className = 'ans';
  $('qPill').textContent = L('qn') + G.n;
  $('scorePill').textContent = String(G.score);
}
function start() {
  G = { score: 0, right: 0, wrong: 0, n: 0, missed: [], typed: '', cur: null, left: sel.time };
  lock = false;
  $('setupCard').hidden = true;
  $('resCard').hidden = true;
  $('playCard').hidden = false;
  $('timerPill').classList.remove('low');
  nextQ();
  paintTimer();
  if (tickId) clearInterval(tickId);
  tickId = setInterval(tick, 100);
}
function typeDigit(d) {
  if (!G || lock) return;
  if (G.typed.length >= 4) return;
  G.typed = (G.typed === '0' ? '' : G.typed) + d;
  $('ansBox').textContent = G.typed;
}
function back() {
  if (!G || lock) return;
  G.typed = G.typed.slice(0, -1);
  $('ansBox').textContent = G.typed || '—';
}
function submit() {
  if (!G || lock || !G.typed) return;
  var ok = Number(G.typed) === G.cur.ans;
  lock = true;
  if (ok) {
    G.right++;
    G.score++;
    $('ansBox').classList.add('ok');
  } else {
    G.wrong++;
    if (G.missed.indexOf(G.cur.text) < 0) G.missed.push(G.cur.text);
    $('ansBox').textContent = String(G.cur.ans);
    $('ansBox').classList.add('no');
  }
  $('scorePill').textContent = String(G.score);
  setTimeout(function () { lock = false; if (G) nextQ(); }, ok ? 170 : 620);
}
function stat(label, value) {
  var d = document.createElement('div');
  d.className = 'stat';
  var b = document.createElement('b'); b.textContent = String(value);
  var s = document.createElement('span'); s.textContent = label;
  d.append(b, s);
  $('rStats').appendChild(d);
}
function finish() {
  if (tickId) { clearInterval(tickId); tickId = null; }
  if (!G) return;
  var answered = G.right + G.wrong;
  var acc = answered ? Math.round(G.right / answered * 100) : 0;
  var k = bestKey(), b = bests(), prev = b[k] || 0, isNew = G.score > prev;
  if (isNew) { b[k] = G.score; saveBest(b); }
  $('playCard').hidden = true;
  $('resCard').hidden = false;
  $('rStats').innerHTML = '';
  stat(L('score'), G.score);
  stat(L('right'), G.right);
  stat(L('wrong'), G.wrong);
  stat(L('acc'), acc + '%');
  var mb = $('missed'); mb.innerHTML = '';
  if (G.missed.length) {
    $('missedWrap').hidden = false;
    G.missed.slice(0, 12).forEach(function (t) {
      var s = document.createElement('span'); s.textContent = t; mb.appendChild(s);
    });
  } else { $('missedWrap').hidden = true; }
  $('bestLine').textContent = (isNew ? L('newBest') : L('best') + prev) + ' — ' + modeLabel() + ' · ' + L('l_' + sel.level);
  paintBest();
  G = null;
  lock = false;
}
function applyI18n() {
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  var els = document.querySelectorAll('[data-i18n]');
  for (var i = 0; i < els.length; i++) els[i].textContent = L(els[i].getAttribute('data-i18n'));
  $('langBtn').textContent = lang === 'ar' ? 'EN' : 'عربي';
  buildSetup();
}
function wire() {
  var pad = $('pad');
  ['1', '2', '3', '4', '5', '6', '7', '8', '9', '←', '0', '✓'].forEach(function (k) {
    var b = document.createElement('button');
    b.type = 'button';
    b.textContent = k;
    if (k === '✓') b.className = 'ok';
    if (k === '←') b.className = 'del';
    b.onclick = function () { if (k === '←') back(); else if (k === '✓') submit(); else typeDigit(k); };
    pad.appendChild(b);
  });
  $('startBtn').onclick = start;
  $('againBtn').onclick = start;
  $('changeBtn').onclick = function () { $('resCard').hidden = true; $('setupCard').hidden = false; buildSetup(); };
  $('langBtn').onclick = function () {
    lang = lang === 'ar' ? 'en' : 'ar';
    try { localStorage.setItem('hesab-bel-ras.ui', lang); } catch (e) {}
    applyI18n();
    if (G) nextQ();
  };
  $('themeBtn').onclick = function () {
    var t = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = t;
    try { localStorage.setItem('hesab-bel-ras.theme', t); } catch (e) {}
  };
  document.addEventListener('keydown', function (e) {
    if (!G) return;
    if (e.key >= '0' && e.key <= '9' && e.key.length === 1) { typeDigit(e.key); e.preventDefault(); }
    else if (e.key === 'Backspace') { back(); e.preventDefault(); }
    else if (e.key === 'Enter') { submit(); e.preventDefault(); }
  });
}
applyI18n();
wire();
