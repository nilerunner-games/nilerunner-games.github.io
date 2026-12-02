/* تفقيطة — كل الحساب على جهازك، مفيش أي بيانات بتتبعت لأي مكان. */
'use strict';
const $ = (s) => document.querySelector(s);
const T = window.Tafqeet;
const LS = 'tafqeta.v1';
let st = { cur: 'EGP', lang: 'ar', mode: 'raf', wrap: true, adj: false, hist: [] };
try { Object.assign(st, JSON.parse(localStorage.getItem(LS) || '{}')); } catch (e) {}
const save = () => { try { localStorage.setItem(LS, JSON.stringify(st)); } catch (e) {} };

const cur = $('#cur');
Object.keys(T.CUR).forEach((k) => { const o = document.createElement('option'); o.value = k; o.textContent = T.CUR[k].label; cur.appendChild(o); });
cur.value = st.cur; $('#lang').value = st.lang; $('#mode').value = st.mode; $('#wrap').checked = st.wrap; $('#adj').checked = st.adj;

function opts() {
  return { currency: st.cur, lang: st.lang, mode: st.mode, wrap: st.wrap, adj: st.adj };
}
function words(v) { return T.toWords(v, opts()); }

let tab = 'one';
function syncOpts() {
  const ar = st.lang === 'ar';
  $('#modeBox').hidden = !ar;
  $('#adjBox').hidden = !(ar && st.cur === 'EGP');
  $('#wrapLbl').textContent = ar ? '«فقط … لا غير»' : '"Only … ." at the start and end';
}
function render() {
  syncOpts();
  const lang = st.lang, dirv = lang === 'ar' ? 'rtl' : 'ltr';
  // one
  const r = words($('#amt').value);
  const out = $('#out'), note = $('#amtNote');
  out.dir = dirv;
  note.hidden = true;
  if (r.empty) { out.textContent = 'اكتب المبلغ فوق وهيظهر هنا'; out.dir = 'rtl'; out.classList.add('ph'); }
  else if (r.error) { out.textContent = r.error; out.dir = 'rtl'; out.classList.add('ph'); }
  else {
    out.textContent = r.text; out.classList.remove('ph');
    if (r.rounded) { note.hidden = false; note.textContent = 'اتقرّب المبلغ لأقرب وحدة فرعية: ' + T.formatNum($('#amt').value, opts()); }
  }
  $('#copyBtn').disabled = $('#saveBtn').disabled = !(r.text);
  // cheque
  const c = words($('#cAmt').value);
  $('#qWords').textContent = c.text || '\u00a0'; $('#qWords').dir = dirv;
  $('#qNum').textContent = c.text ? T.formatNum($('#cAmt').value, opts()) : '—';
  $('#qPayee').textContent = $('#cPayee').value.trim() || '\u00a0';
  $('#qDate').textContent = $('#cDate').value ? $('#cDate').value.split('-').reverse().join('/') : '—';
  $('#copyChq').disabled = $('#printBtn').disabled = !c.text;
  // bulk
  renderBulk();
  renderHist();
}
function parseBulk() {
  return $('#bulk').value.split(/\r?\n/).map((l) => l.trim()).filter(Boolean).map((l) => {
    let name = '', amt = l;
    const m = l.match(/^(.*?)[,،;\t]\s*([0-9٠-٩][0-9٠-٩.,٬٫\s]*)$/);
    if (m) { name = m[1].trim(); amt = m[2]; }
    return { name, amt: amt.trim(), r: words(amt) };
  });
}
function renderBulk() {
  const rows = parseBulk(), tb = $('#bulkTbl tbody');
  tb.textContent = '';
  rows.forEach((x, i) => {
    const tr = document.createElement('tr');
    const cells = [String(i + 1), x.name, x.r.text ? T.formatNum(x.amt, opts()) : x.amt, x.r.text || x.r.error || ''];
    cells.forEach((v, j) => { const td = document.createElement('td'); td.textContent = v; if (j === 2) td.dir = 'ltr'; if (j === 3) td.dir = st.lang === 'ar' ? 'rtl' : 'ltr'; if (!x.r.text && j === 3) td.className = 'bad'; tr.appendChild(td); });
    tb.appendChild(tr);
  });
  const ok = rows.filter((x) => x.r.text).length;
  $('#bulkCount').textContent = rows.length ? ok + ' من ' + rows.length + ' سطر جاهز' : '';
  $('#bulkCopy').disabled = $('#bulkCsv').disabled = !ok;
}
function renderHist() {
  const ul = $('#hist'); ul.textContent = '';
  $('#histBox').hidden = !st.hist.length;
  st.hist.forEach((h) => {
    const li = document.createElement('li');
    const a = document.createElement('b'); a.dir = 'ltr'; a.textContent = h.n;
    const t = document.createElement('span'); t.textContent = h.t;
    li.appendChild(a); li.appendChild(t);
    li.addEventListener('click', () => copy(h.t));
    ul.appendChild(li);
  });
}
function copy(t) {
  const done = () => toast('اتنسخ');
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(done, () => fallback(t));
  else fallback(t);
  function fallback(s) { const a = document.createElement('textarea'); a.value = s; document.body.appendChild(a); a.select(); try { document.execCommand('copy'); done(); } catch (e) {} a.remove(); }
}
let tt;
function toast(m) {
  let el = $('#toast'); if (!el) { el = document.createElement('div'); el.id = 'toast'; document.body.appendChild(el); }
  el.textContent = m; el.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => el.classList.remove('on'), 1400);
}

$('#tabs').addEventListener('click', (e) => {
  const b = e.target.closest('.tab'); if (!b) return;
  tab = b.dataset.t;
  document.querySelectorAll('.tab').forEach((x) => x.classList.toggle('on', x === b));
  ['one', 'chq', 'bulk'].forEach((k) => { $('#pane-' + k).hidden = k !== tab; });
});
$('#cur').onchange = () => { st.cur = cur.value; save(); render(); };
$('#lang').onchange = (e) => { st.lang = e.target.value; save(); render(); };
$('#mode').onchange = (e) => { st.mode = e.target.value; save(); render(); };
$('#wrap').onchange = (e) => { st.wrap = e.target.checked; save(); render(); };
$('#adj').onchange = (e) => { st.adj = e.target.checked; save(); render(); };
['#amt', '#cAmt', '#cPayee', '#cDate', '#bulk'].forEach((s) => $(s).addEventListener('input', render));
$('#copyBtn').onclick = () => copy($('#out').textContent);
$('#saveBtn').onclick = () => {
  const r = words($('#amt').value); if (!r.text) return;
  st.hist = [{ n: T.formatNum($('#amt').value, opts()) + ' ' + (st.cur === 'NONE' ? '' : st.cur), t: r.text }].concat(st.hist.filter((h) => h.t !== r.text)).slice(0, 12);
  save(); renderHist(); toast('اتحفظ');
};
$('#histClear').onclick = () => { st.hist = []; save(); renderHist(); };
$('#copyChq').onclick = () => copy($('#qWords').textContent);
$('#printBtn').onclick = () => { document.body.classList.add('printing'); window.print(); setTimeout(() => document.body.classList.remove('printing'), 500); };
$('#bulkCopy').onclick = () => copy(parseBulk().filter((x) => x.r.text).map((x) => (x.name ? x.name + '\t' : '') + T.formatNum(x.amt, opts()) + '\t' + x.r.text).join('\n'));
$('#bulkCsv').onclick = () => {
  const q = (s) => '"' + String(s).replace(/"/g, '""') + '"';
  const csv = '\ufeff' + ['الاسم,المبلغ,بالحروف'].concat(parseBulk().filter((x) => x.r.text).map((x) => [q(x.name), q(T.formatNum(x.amt, opts())), q(x.r.text)].join(','))).join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  a.download = 'tafqeta.csv'; document.body.appendChild(a); a.click(); a.remove();
};
(function () { const d = new Date(), p = (n) => String(n).padStart(2, '0'); $('#cDate').value = d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()); })();
render();

/* روابط التحميل بتتحدّث لوحدها من آخر إصدار منشور */
if (/^https?:/.test(location.protocol)) {
  fetch('version.json', { cache: 'no-store' }).then((r) => r.json()).then((v) => {
    const d = v.downloads || {};
    [['#dlMacIntel', 'mac_intel'], ['#dlMacArm', 'mac_arm'], ['#dlWin', 'windows'], ['#dlMobile', 'android']].forEach(([s, k]) => { if (d[k]) $(s).href = d[k]; });
  }).catch(() => {});
}
