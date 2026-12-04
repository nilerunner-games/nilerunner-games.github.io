/* فايدتها — كل الحساب على جهازك، مفيش أي بيانات بتتبعت لأي مكان. */
'use strict';
const $ = (s) => document.querySelector(s);
const F = window.Fayda;
const LS = 'faydetha.v1';
let st = { tab: 'one', f: {} };
try { Object.assign(st, JSON.parse(localStorage.getItem(LS) || '{}')); } catch (e) {}
const save = () => { try { localStorage.setItem(LS, JSON.stringify(st)); } catch (e) {} };

const IDS = ['oPrice', 'oDown', 'oPmt', 'oMonths', 'oFees', 'fAmount', 'fFlat', 'fYears', 'fFee', 'aPrice', 'aDown', 'aPmt', 'aMonths', 'aFees', 'bPrice', 'bDown', 'bPmt', 'bMonths', 'bFees', 'dep'];
IDS.forEach((id) => { if (st.f && st.f[id] != null) $('#' + id).value = st.f[id]; });

function num(v) {
  if (v == null) return NaN;
  const s = String(v).replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[٫]/g, '.').replace(/[٬,\s]/g, '').replace('%', '');
  if (s === '') return NaN;
  return /^\d*\.?\d+$|^\d+\.$/.test(s) ? parseFloat(s) : NaN;
}
const fmt = (n) => Number(n).toLocaleString('en-US', { maximumFractionDigits: 0 });
const pct = (x) => '\u2066' + (x * 100).toLocaleString('en-US', { maximumFractionDigits: 1, minimumFractionDigits: 1 }) + '%\u2069';
function el(tag, cls, txt) { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
function kv(parent, k, v, strong) { const r = el('div', 'kv'); r.appendChild(el('span', 'k', k)); const b = el('b', strong ? 'v hi' : 'v', v); b.dir = 'rtl'; r.appendChild(b); parent.appendChild(r); }

function getOffer(p) {
  const g = (s) => $('#' + p + s).value.trim();
  const price = num(g('Price')), pmt = num(g('Pmt')), months = num(g('Months'));
  const down = g('Down') === '' ? 0 : num(g('Down')), fees = g('Fees') === '' ? 0 : num(g('Fees'));
  if ([price, pmt, months].some(isNaN) || isNaN(down) || isNaN(fees)) return null;
  return { price, pmt, months, down, fees };
}
function verdict(box, apr) {
  const d = num($('#dep').value);
  if (isNaN(d) || isNaN(apr)) return;
  const v = el('div', 'verdict ' + (apr * 100 > d ? 'bad' : 'good'));
  v.textContent = apr * 100 > d
    ? 'الفايدة الحقيقية (' + pct(apr) + ') أعلى من فايدة وديعتك (' + d.toLocaleString('en-US') + '%). لو معاك الكاش، الدفع كاش أوفر.'
    : 'الفايدة الحقيقية (' + pct(apr) + ') أقل من فايدة وديعتك (' + d.toLocaleString('en-US') + '%). التقسيط أوفر لو فلوسك فعلاً بتجيب العائد ده.';
  box.appendChild(v);
}
function card(o, title) {
  const c = el('div', 'out');
  if (title) c.appendChild(el('div', 'outlbl', title));
  c.appendChild(el('div', 'outlbl', 'الفايدة الحقيقية في السنة'));
  const big = el('div', 'bigpct', isNaN(o.apr) ? '—' : pct(o.apr)); big.dir = 'ltr'; c.appendChild(big);
  if (o.extra <= 0) c.appendChild(el('p', 'note', 'مفيش زيادة عن سعر الكاش، يعني من غير فايدة.'));
  kv(c, 'الفايدة الفعلية بعد التراكم الشهري', isNaN(o.eff) ? '—' : pct(o.eff));
  kv(c, 'فايدة «على الورق» (زي ما بتتقال)', pct(o.flat) + ' في السنة');
  kv(c, 'هتدفع كله', fmt(o.total) + ' ج');
  kv(c, 'الزيادة عن الكاش', fmt(o.extra) + ' ج · ' + pct(o.extraPct));
  kv(c, 'الممول فعلاً', fmt(o.financed) + ' ج');
  return c;
}
function renderOne() {
  const box = $('#resOne'); box.textContent = '';
  const raw = getOffer('o');
  if (!raw) { box.appendChild(el('div', 'out ph', 'املا السعر والقسط وعدد الشهور وهتظهر النتيجة هنا.')); return; }
  const o = F.offer(raw);
  if (!o.ok) { box.appendChild(el('div', 'out ph', o.err || 'راجع الأرقام.')); return; }
  box.appendChild(card(o)); verdict(box, o.apr);
}
function renderFlat() {
  const box = $('#resFlat'); box.textContent = '';
  const amount = num($('#fAmount').value), flat = num($('#fFlat').value), years = num($('#fYears').value);
  const fp = $('#fFee').value.trim() === '' ? 0 : num($('#fFee').value);
  if ([amount, flat, years, fp].some(isNaN)) { box.appendChild(el('div', 'out ph', 'املا المبلغ والفايدة والمدة وهتظهر النتيجة هنا.')); return; }
  const o = F.flatLoan({ amount, flat, years, feePct: fp });
  if (!o.ok) { box.appendChild(el('div', 'out ph', 'راجع الأرقام.')); return; }
  const c = el('div', 'out');
  c.appendChild(el('div', 'outlbl', 'الفايدة الحقيقية في السنة'));
  const big = el('div', 'bigpct', isNaN(o.apr) ? '—' : pct(o.apr)); big.dir = 'ltr'; c.appendChild(big);
  kv(c, 'الفايدة المعلنة (اسمية، ثابتة)', flat.toLocaleString('en-US') + '% في السنة');
  kv(c, 'القسط الشهري', fmt(o.pmt) + ' ج × ' + o.n + ' شهر');
  kv(c, 'إجمالي الفوايد', fmt(o.interest) + ' ج');
  if (o.fee > 0) kv(c, 'المصاريف', fmt(o.fee) + ' ج');
  kv(c, 'هتدفع كله', fmt(o.total) + ' ج');
  kv(c, 'الفايدة الفعلية بعد التراكم الشهري', isNaN(o.eff) ? '—' : pct(o.eff));
  box.appendChild(c); verdict(box, o.apr);
}
function renderCmp() {
  const box = $('#resCmp'); box.textContent = '';
  const ra = getOffer('a'), rb = getOffer('b');
  if (!ra || !rb) { box.appendChild(el('div', 'out ph', 'املا العرضين وهتظهر المقارنة هنا.')); return; }
  const a = F.offer(ra), b = F.offer(rb);
  if (!a.ok || !b.ok) { box.appendChild(el('div', 'out ph', (a.err || b.err) || 'راجع الأرقام.')); return; }
  const g = el('div', 'cmpgrid'); g.appendChild(card(a, 'العرض (أ)')); g.appendChild(card(b, 'العرض (ب)')); box.appendChild(g);
  const dt = a.total - b.total;
  let m;
  if (Math.abs(dt) < 0.5 && !(Math.abs(a.apr - b.apr) > 0.0005)) m = 'العرضين نفس التكلفة.';
  else {
    const w = a.apr < b.apr || (a.apr === b.apr && a.total < b.total) ? 'أ' : 'ب';
    const lower = w === 'أ' ? a : b, other = w === 'أ' ? b : a;
    m = 'العرض (' + w + ') أرخص بفايدة حقيقية ' + pct(lower.apr) + ' مقابل ' + pct(other.apr) + '.';
    if (Math.abs(dt) >= 0.5) m += ' الفرق في إجمالي المدفوع ' + fmt(Math.abs(dt)) + ' ج ' + (dt > 0 ? 'لصالح (ب)' : 'لصالح (أ)') + '.';
    if ((a.price !== b.price)) m += ' ملحوظة: سعر الكاش مختلف بين العرضين.';
  }
  box.appendChild(el('div', 'verdict good', m));
  verdict(box, Math.min(isNaN(a.apr) ? 9 : a.apr, isNaN(b.apr) ? 9 : b.apr));
}
function render() { renderOne(); renderFlat(); renderCmp(); }

function setTab(t) {
  st.tab = t; save();
  document.querySelectorAll('.tab').forEach((x) => x.classList.toggle('on', x.dataset.t === t));
  ['one', 'flat', 'cmp'].forEach((k) => { $('#pane-' + k).hidden = k !== t; });
}
$('#tabs').addEventListener('click', (e) => { const b = e.target.closest('.tab'); if (b) setTab(b.dataset.t); });
IDS.forEach((id) => $('#' + id).addEventListener('input', () => { st.f = st.f || {}; st.f[id] = $('#' + id).value; save(); render(); }));
setTab(st.tab || 'one'); render();

if (/^https?:/.test(location.protocol)) {
  fetch('version.json', { cache: 'no-store' }).then((r) => r.json()).then((v) => {
    const d = v.downloads || {};
    [['#dlMacIntel', 'mac_intel'], ['#dlMacArm', 'mac_arm'], ['#dlWin', 'windows'], ['#dlMobile', 'android']].forEach(([s, k]) => { if (d[k]) $(s).href = d[k]; });
  }).catch(() => {});
}
