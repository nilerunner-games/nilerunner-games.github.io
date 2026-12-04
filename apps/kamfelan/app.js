/* كام فعلاً؟ — real cost of installments and loans. All math is local. */
(function () {
  'use strict';
  var KEY = 'kamfelan.state', UIKEY = 'kamfelan.ui';
  var $ = function (id) { return document.getElementById(id); };
  var TX = {
    ar: {
      appName: 'كام فعلاً؟', tagline: 'التكلفة الحقيقية للقسط والقرض', checkUpd: 'التحديثات',
      mFlat: 'فايدة مسطحة', mCash: 'كاش مقابل تقسيط', mDec: 'فايدة متناقصة', mCmp: 'قارن عرضين',
      schedule: 'جدول السداد', copy: 'نسخ الملخص', pdf: 'طباعة / PDF', copied: 'اتنسخ',
      note: 'الحسابات تقديرية على أساس سداد شهري منتظم، والبنك أو الشركة ممكن يضيف مصاريف تانية. راجع العقد قبل ما توقّع.',
      privacy: 'كل الحسابات بتتم على جهازك. مفيش حاجة بتتبعت لأي مكان.',
      egp: 'ج.م', mo: 'شهر', pct: '%',
      tFlat: 'عرض بفايدة مسطحة', hFlat: 'الفايدة المسطحة بتتحسب على المبلغ كله طول المدة، حتى وإنت بتسدد منه. هنحسبلك الفايدة الحقيقية.',
      tCash: 'سعر الكاش مقابل سعر التقسيط', hCash: 'المحل قالك سعر كاش وسعر بالتقسيط؟ اعرف الزيادة دي تعادل فايدة سنوية كام.',
      tDec: 'قرض بفايدة متناقصة', hDec: 'الفايدة بتتحسب على الرصيد المتبقي بس، زي أغلب قروض البنوك.',
      tCmp: 'قارن بين عرضين', hCmp: 'نفس المبلغ ونفس المدة، وكل عرض بنوعه. هنقولك الأرخص فعلاً.',
      amount: 'المبلغ المطلوب', flatRate: 'الفايدة المسطحة في السنة %', rate: 'الفايدة في السنة %', months: 'المدة بالشهور', fee: 'مصاريف إدارية % (بتتخصم من أول المبلغ)',
      cashPrice: 'سعر الكاش', down: 'المقدم', monthly: 'القسط الشهري', n: 'عدد الأقساط', type: 'نوع الفايدة', flat: 'مسطحة', dec: 'متناقصة',
      offer: 'العرض', offerA: 'العرض الأول', offerB: 'العرض التاني', common: 'بيانات مشتركة',
      installment: 'القسط الشهري', totalPaid: 'إجمالي اللي هتدفعه (شامل المصاريف)', cost: 'تكلفة التمويل', realRate: 'الفايدة الحقيقية في السنة (اسمية)', eff: 'الفايدة الفعلية في السنة (مركبة شهرياً)',
      received: 'الصافي بعد المصاريف', extra: 'الزيادة عن سعر الكاش', extraPct: 'نسبة الزيادة', financed: 'المبلغ الممول',
      vFlat: function (q, r) { return 'الفايدة المسطحة ' + q + ' بتساوي فايدة حقيقية حوالي ' + r + ' في السنة. العرض أغلى مما شكله.'; },
      vCash: function (r) { return 'زيادة التقسيط دي بتعادل فايدة حقيقية حوالي ' + r + ' في السنة.'; },
      vDec: function (r) { return 'الفايدة الحقيقية شاملة المصاريف حوالي ' + r + ' في السنة.'; },
      vCmp: function (w, d) { return w + ' هو الأرخص، وبيوفرلك حوالي ' + d + ' على المدة كلها.'; },
      vTie: 'العرضين تكلفتهم متقاربة جداً.',
      sMonth: 'الشهر', sPay: 'القسط', sInt: 'فايدة', sPrin: 'أصل', sBal: 'المتبقي', schedHint: 'التوزيع بالفايدة الحقيقية',
      maxm: 'أقصى مدة 600 شهر.', bad: 'اكتب أرقام صحيحة أكبر من صفر.', noRate: 'الأقساط مجموعها أقل من أو يساوي المبلغ، يعني مفيش فايدة.',
      sum: 'ملخص', asBase: 'الحساب على أقساط بتتدفع آخر كل شهر. الاسمية = الفايدة الشهرية × 12، والفعلية بتحسب التراكم الشهري.', asFee0: 'بدون مصاريف إدارية.', asFee: function (p, a) { return 'المصاريف الإدارية ' + p + '% (' + a + ') مدفوعة مقدماً وداخلة في التكلفة.'; }, asCash: 'بدون مصاريف إضافية، والمقدم مخصوم من السعر قبل حساب الفايدة.'
    },
    en: {
      appName: 'Kam Fe3lan?', tagline: 'The real cost of installments and loans', checkUpd: 'Updates',
      mFlat: 'Flat rate', mCash: 'Cash vs installments', mDec: 'Declining rate', mCmp: 'Compare two offers',
      schedule: 'Payment schedule', copy: 'Copy summary', pdf: 'Print / PDF', copied: 'Copied',
      note: 'Estimates assume regular monthly payments. The bank or store may add other charges. Read the contract before you sign.',
      privacy: 'Everything is calculated on your device. Nothing is sent anywhere.',
      egp: 'EGP', mo: 'mo', pct: '%',
      tFlat: 'Flat-rate offer', hFlat: 'A flat rate is charged on the full amount for the whole term, even as you pay it down. We work out the real rate.',
      tCash: 'Cash price vs installment price', hCash: 'The store gave a cash price and an installment price? See what yearly rate that markup really equals.',
      tDec: 'Declining-balance loan', hDec: 'Interest is charged on the remaining balance only, like most bank loans.',
      tCmp: 'Compare two offers', hCmp: 'Same amount and term, each offer with its own type. We show which one is really cheaper.',
      amount: 'Amount', flatRate: 'Flat rate per year %', rate: 'Rate per year %', months: 'Term in months', fee: 'Admin fee % (taken from the amount upfront)',
      cashPrice: 'Cash price', down: 'Down payment', monthly: 'Monthly installment', n: 'Number of installments', type: 'Rate type', flat: 'Flat', dec: 'Declining',
      offer: 'Offer', offerA: 'Offer 1', offerB: 'Offer 2', common: 'Shared details',
      installment: 'Monthly installment', totalPaid: 'Total you will pay (fees included)', cost: 'Cost of financing', realRate: 'Real yearly rate (nominal)', eff: 'Effective yearly rate (compounded monthly)',
      received: 'You actually receive', extra: 'Extra over cash price', extraPct: 'Markup', financed: 'Amount financed',
      vFlat: function (q, r) { return 'The quoted flat rate of ' + q + ' equals a real rate of about ' + r + ' per year. It is dearer than it looks.'; },
      vCash: function (r) { return 'That installment markup equals a real rate of about ' + r + ' per year.'; },
      vDec: function (r) { return 'The real rate including fees is about ' + r + ' per year.'; },
      vCmp: function (w, d) { return w + ' is cheaper and saves you about ' + d + ' over the full term.'; },
      vTie: 'The two offers cost almost the same.',
      sMonth: 'Month', sPay: 'Payment', sInt: 'Interest', sPrin: 'Principal', sBal: 'Balance', schedHint: 'Split at the real rate',
      maxm: 'Maximum term is 600 months.', bad: 'Enter valid numbers above zero.', noRate: 'The installments add up to no more than the amount, so there is no interest.',
      sum: 'Summary', asBase: 'Assumes payments at the end of each month. Nominal = monthly rate × 12; effective includes monthly compounding.', asFee0: 'No admin fee.', asFee: function (p, a) { return 'Admin fee ' + p + '% (' + a + ') paid upfront and counted in the cost.'; }, asCash: 'No extra fees; the down payment is taken off the price before the rate is worked out.'
    }
  };
  var ui = 'ar', S = { mode: 'flat', v: {} };
  try { ui = localStorage.getItem(UIKEY) || 'ar'; var raw = localStorage.getItem(KEY); if (raw) S = Object.assign(S, JSON.parse(raw)); } catch (e) {}
  var T = function () { return TX[ui]; };
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }

  var DEF = { amount: 100000, flatRate: 15, months: 36, fee: 0, cashPrice: 30000, down: 5000, monthly: 1300, n: 24, rate: 22,
    a_type: 'flat', a_rate: 15, a_fee: 0, b_type: 'dec', b_rate: 27, b_fee: 0 };
  var MODES = {
    flat: { t: 'tFlat', h: 'hFlat', f: ['amount', 'flatRate', 'months', 'fee'] },
    cash: { t: 'tCash', h: 'hCash', f: ['cashPrice', 'down', 'monthly', 'n'] },
    dec: { t: 'tDec', h: 'hDec', f: ['amount', 'rate', 'months', 'fee'] },
    cmp: { t: 'tCmp', h: 'hCmp', f: ['amount', 'months', '#offerA', 'a_type', 'a_rate', 'a_fee', '#offerB', 'b_type', 'b_rate', 'b_fee'] }
  };
  var LABEL = function (k) { var t = T(); return { a_type: t.type, b_type: t.type, a_rate: t.rate, b_rate: t.rate, a_fee: t.fee, b_fee: t.fee }[k] || t[k]; };

  /* ---------- math ---------- */
  function pmt(P, i, n) { return i === 0 ? P / n : P * i / (1 - Math.pow(1 + i, -n)); }
  function solve(P, pay, n) {
    if (pay * n <= P + 1e-9) return 0;
    var lo = 0, hi = 1;
    while (pmt(P, hi, n) < pay && hi < 1e6) hi *= 2;
    for (var k = 0; k < 200; k++) { var mid = (lo + hi) / 2; if (pmt(P, mid, n) < pay) lo = mid; else hi = mid; }
    return (lo + hi) / 2;
  }
  function offer(type, P, rate, n, fee) {
    var r = rate / 100, f = fee / 100, net = P * (1 - f), pay, total;
    if (type === 'flat') { total = P + P * r * n / 12; pay = total / n; }
    else { pay = pmt(P, r / 12, n); total = pay * n; }
    var feeAmt = P * f, i = solve(net, pay, n);
    return { pay: pay, total: total + feeAmt, net: net, fee: feeAmt, feePct: fee, i: i, apr: i * 12, ear: Math.pow(1 + i, 12) - 1, cost: total + feeAmt - P, P: P, n: n };
  }
  function sched(net, pay, i, n) {
    var rows = [], bal = net;
    for (var m = 1; m <= n; m++) {
      var int = bal * i, pr = pay - int; bal = Math.max(0, bal - pr);
      rows.push([m, pay, int, pr, m === n ? 0 : bal]);
    }
    return rows;
  }

  /* ---------- format ---------- */
  var nf0 = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });
  var nf2 = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2, minimumFractionDigits: 2 });
  var money = function (x) { return '<bdi dir="ltr">' + nf0.format(Math.round(x)) + '</bdi> ' + T().egp; };
  var moneyT = function (x) { return nf0.format(Math.round(x)) + ' ' + T().egp; };
  var pctH = function (x) { return '<bdi dir="ltr">' + nf2.format(x * 100) + '%</bdi>'; };
  var pctT = function (x) { return nf2.format(x * 100) + '%'; };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };

  /* ---------- UI ---------- */
  function val(k) { var v = S.v[k]; return v === undefined || v === '' ? DEF[k] : v; }
  function renderFields() {
    var m = MODES[S.mode], t = T(), h = '';
    $('inTitle').textContent = t[m.t]; $('inHint').textContent = t[m.h];
    m.f.forEach(function (k) {
      if (k.charAt(0) === '#') { h += '<div class="grp">' + t[k.slice(1)] + '</div>'; return; }
      if (/_type$/.test(k)) {
        h += '<label><span>' + LABEL(k) + '</span><select data-k="' + k + '"><option value="flat"' + (val(k) === 'flat' ? ' selected' : '') + '>' + t.flat + '</option><option value="dec"' + (val(k) === 'dec' ? ' selected' : '') + '>' + t.dec + '</option></select></label>';
      } else {
        h += '<label><span>' + LABEL(k) + '</span><input data-k="' + k + '" type="number" inputmode="decimal" min="0" step="any" dir="ltr" value="' + esc(val(k)) + '"></label>';
      }
    });
    $('fields').innerHTML = h;
    Array.prototype.forEach.call($('fields').querySelectorAll('[data-k]'), function (el) {
      el.addEventListener('input', function () { S.v[el.getAttribute('data-k')] = el.value; save(); calc(); });
      el.addEventListener('change', function () { S.v[el.getAttribute('data-k')] = el.value; save(); calc(); });
    });
  }
  var lastSummary = '';
  function kpi(label, html, hot) { return '<div class="kpi' + (hot ? ' hot' : '') + '"><small>' + label + '</small><b>' + html + '</b></div>'; }
  function offerKpis(o, t, showRecv) {
    return kpi(t.installment, money(o.pay)) + kpi(t.totalPaid, money(o.total)) + (showRecv ? kpi(t.received, money(o.net)) : '') + kpi(t.cost, money(o.cost)) +
      kpi(t.realRate, pctH(o.apr), true) + kpi(t.eff, pctH(o.ear));
  }
  function showTable(o) {
    var t = T(), rows = sched(o.net, o.pay, o.i, o.n);
    var h = '<caption class="hint" style="caption-side:top;padding:6px">' + t.schedHint + '</caption><thead><tr><th>' + t.sMonth + '</th><th>' + t.sPay + '</th><th>' + t.sInt + '</th><th>' + t.sPrin + '</th><th>' + t.sBal + '</th></tr></thead><tbody>';
    rows.forEach(function (r) { h += '<tr><td>' + r[0] + '</td><td>' + nf0.format(Math.round(r[1])) + '</td><td>' + nf0.format(Math.round(r[2])) + '</td><td>' + nf0.format(Math.round(r[3])) + '</td><td>' + nf0.format(Math.round(r[4])) + '</td></tr>'; });
    $('sched').innerHTML = h + '</tbody>'; $('tableCard').hidden = false;
  }
  function calc() {
    var t = T(), R = $('result'), n = function (k) { return parseFloat(val(k)); }, mode = S.mode;
    var need = MODES[mode].f.filter(function (k) { return k.charAt(0) !== '#' && !/_type$/.test(k); });
    var okv = need.every(function (k) { var x = n(k); return isFinite(x) && x >= 0; });
    var cap = ['months', 'n'].every(function (k) { return need.indexOf(k) < 0 || n(k) <= 600; });
    if (!cap) { R.innerHTML = '<div class="empty">' + t.maxm + '</div>'; $('tableCard').hidden = true; lastSummary = ''; return; }
    var pos = ['amount', 'months', 'n', 'cashPrice', 'monthly'].every(function (k) { return need.indexOf(k) < 0 || n(k) > 0; });
    if (!okv || !pos) { R.innerHTML = '<div class="empty">' + t.bad + '</div>'; $('tableCard').hidden = true; lastSummary = ''; return; }
    var h = '', sum = '', o;
    if (mode === 'flat' || mode === 'dec') {
      var mo = Math.round(n('months')); if (mo < 1) mo = 1;
      o = offer(mode, n('amount'), n(mode === 'flat' ? 'flatRate' : 'rate'), mo, n('fee'));
      h = '<h2>' + t.sum + '</h2><p class="hint">' + moneyHtmlLine(n('amount'), mo) + '</p><div class="kpis">' + offerKpis(o, t, n('fee') > 0) + '</div>' + assump(feeLine(o));
      var vt = mode === 'flat' ? t.vFlat(pctH(n('flatRate') / 100), pctH(o.apr)) : t.vDec(pctH(o.apr));
      h += '<div class="verdict">' + vt + '</div>';
      sum = t[MODES[mode].t] + ': ' + moneyT(n('amount')) + ' / ' + mo + ' ' + t.mo + '\n' + t.installment + ': ' + moneyT(o.pay) + '\n' + t.totalPaid + ': ' + moneyT(o.total) + '\n' + t.realRate + ': ' + pctT(o.apr) + '\n' + t.eff + ': ' + pctT(o.ear) + '\n' + feeLine(o);
      showTable(o);
    } else if (mode === 'cash') {
      var C = n('cashPrice'), D = n('down'), M = n('monthly'), k = Math.round(n('n')); if (k < 1) k = 1;
      var P = C - D;
      if (P <= 0) { R.innerHTML = '<div class="empty">' + t.bad + '</div>'; $('tableCard').hidden = true; lastSummary = ''; return; }
      var total = D + M * k, i = solve(P, M, k);
      o = { pay: M, total: total, net: P, i: i, apr: i * 12, ear: Math.pow(1 + i, 12) - 1, cost: total - C, n: k };
      h = '<h2>' + t.sum + '</h2><div class="kpis">' + kpi(t.financed, money(P)) + kpi(t.totalPaid, money(total)) + kpi(t.extra, money(total - C)) + kpi(t.extraPct, pctH((total - C) / C)) + kpi(t.realRate, pctH(o.apr), true) + kpi(t.eff, pctH(o.ear)) + '</div>' + assump(t.asCash);
      h += '<div class="verdict' + (i === 0 ? ' good' : '') + '">' + (i === 0 ? t.noRate : t.vCash(pctH(o.apr))) + '</div>';
      sum = t.tCash + ': ' + moneyT(C) + ', ' + t.down + ' ' + moneyT(D) + ', ' + moneyT(M) + ' x ' + k + '\n' + t.extra + ': ' + moneyT(total - C) + '\n' + t.realRate + ': ' + pctT(o.apr);
      if (i > 0) showTable(o); else $('tableCard').hidden = true;
    } else {
      var mo2 = Math.round(n('months')); if (mo2 < 1) mo2 = 1, P = n('amount');
      var A = offer(val('a_type'), n('amount'), n('a_rate'), mo2, n('a_fee')), B = offer(val('b_type'), n('amount'), n('b_rate'), mo2, n('b_fee'));
      var d = Math.abs(A.cost - B.cost), tie = d < Math.max(1, n('amount') * 0.0005), aw = A.cost < B.cost;
      h = '<h2>' + t.sum + '</h2><div class="cmpgrid">' +
        '<div class="offer' + (!tie && aw ? ' win' : '') + '"><h3>' + t.offerA + ' · ' + (val('a_type') === 'flat' ? t.flat : t.dec) + '</h3><div class="kpis">' + offerKpis(A, t, n('a_fee') > 0) + '</div>' + assump(feeLine(A)) + '</div>' +
        '<div class="offer' + (!tie && !aw ? ' win' : '') + '"><h3>' + t.offerB + ' · ' + (val('b_type') === 'flat' ? t.flat : t.dec) + '</h3><div class="kpis">' + offerKpis(B, t, n('b_fee') > 0) + '</div>' + assump(feeLine(B)) + '</div></div>';
      h += '<div class="verdict good">' + (tie ? t.vTie : t.vCmp(aw ? t.offerA : t.offerB, money(d))) + '</div>';
      sum = t.tCmp + ': ' + moneyT(n('amount')) + ' / ' + mo2 + ' ' + t.mo + '\n' + t.offerA + ': ' + t.installment + ' ' + moneyT(A.pay) + ', ' + t.realRate + ' ' + pctT(A.apr) + '\n' + t.offerB + ': ' + t.installment + ' ' + moneyT(B.pay) + ', ' + t.realRate + ' ' + pctT(B.apr);
      $('tableCard').hidden = true;
    }
    R.innerHTML = h; lastSummary = sum;
  }
  function feeLine(o) { var t = T(); return o.fee > 0 ? t.asFee(pctT(o.feePct / 100).replace(/\.00%$/, '').replace('%', ''), moneyT(o.fee)) : t.asFee0; }
  function assump(extra) { return '<p class="hint assump">' + extra + ' ' + T().asBase + '</p>'; }
  function moneyHtmlLine(a, m) { return money(a) + ' · <bdi dir="ltr">' + m + '</bdi> ' + T().mo; }

  function applyUI() {
    var t = T(), r = document.documentElement;
    r.lang = ui; r.dir = ui === 'ar' ? 'rtl' : 'ltr';
    Array.prototype.forEach.call(document.querySelectorAll('[data-i18n]'), function (el) { var v = t[el.getAttribute('data-i18n')]; if (typeof v === 'string') el.textContent = v; });
    document.title = ui === 'ar' ? 'كام فعلاً؟ — اعرف التكلفة الحقيقية للقسط والقرض' : 'Kam Fe3lan? — the real cost of installments and loans';
    $('uiLang').textContent = ui === 'ar' ? 'EN' : 'عربي';
    var cur = $('curVer'); if (cur) cur.textContent = (ui === 'ar' ? 'الإصدار الحالي ' : 'Current version ') + (window.APP_VERSION || '');
    renderFields(); calc();
    if (window.__theme) window.__theme.relabel();
  }
  $('uiLang').addEventListener('click', function () { ui = ui === 'ar' ? 'en' : 'ar'; try { localStorage.setItem(UIKEY, ui); } catch (e) {} applyUI(); });
  Array.prototype.forEach.call(document.querySelectorAll('#modes button'), function (b) {
    b.addEventListener('click', function () { S.mode = b.getAttribute('data-mode'); save(); markModes(); renderFields(); calc(); });
  });
  function markModes() { Array.prototype.forEach.call(document.querySelectorAll('#modes button'), function (b) { b.classList.toggle('on', b.getAttribute('data-mode') === S.mode); }); }
  $('pdfBtn').addEventListener('click', function () { window.print(); });
  $('copyBtn').addEventListener('click', function () {
    if (!lastSummary) return; var b = $('copyBtn'), old = b.textContent;
    var done = function () { b.textContent = T().copied; setTimeout(function () { b.textContent = old; }, 1400); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(lastSummary).then(done, done); else done();
  });
  if (!MODES[S.mode]) S.mode = 'flat';
  markModes(); applyUI();
  window.__kf = { offer: offer, solve: solve, pmt: pmt };
})();
