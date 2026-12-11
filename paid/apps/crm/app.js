/* رحّال — إدارة عملاء مكتب السفر والتوظيف: كل البيانات على الجهاز، بدون إنترنت */
(function () {
  const ICON = (n) => '<svg class="ic" aria-hidden="true"><use href="#i-' + n + '"/></svg>';
  'use strict';
  const KEY = 'rahhal.db.v1';
  const STATUSES = [
    { id: 'new', ar: 'جديد', cls: 's1' },
    { id: 'deposit', ar: 'دفع مقدم', cls: 's2' },
    { id: 'docs', ar: 'مستندات', cls: 's3' },
    { id: 'visa', ar: 'فيزا', cls: 's4' },
    { id: 'travelled', ar: 'سافر', cls: 's5' },
    { id: 'done', ar: 'تم', cls: 's6' }
  ];
  const DOCS = ['الجواز', 'صورة شخصية', 'التأشيرة', 'تذكرة الطيران', 'الفحص الطبي', 'العقد', 'الفيش والتشبيه'];

  const DEF = {
    clients: [],
    settings: { officeName: '', officePhone: '', officeAddr: '', currency: 'ج.م' },
    license: { name: '', code: '', active: false, trial: true }
  };

  let DB = load();
  let view = 'dash';
  let currentId = null;
  let editingId = null;
  let filter = { q: '', status: 'all', sort: 'recent' };

  const $ = (id) => document.getElementById(id);
  const uid = () => 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

  function load() {
    try {
      const raw = window.FZSecure ? window.FZSecure.read() : localStorage.getItem(KEY);
      if (!raw) return JSON.parse(JSON.stringify(DEF));
      const o = JSON.parse(raw);
      o.clients = Array.isArray(o.clients) ? o.clients : [];
      o.settings = Object.assign({}, DEF.settings, o.settings || {});
      o.license = Object.assign({}, DEF.license, o.license || {});
      return o;
    } catch (e) { return JSON.parse(JSON.stringify(DEF)); }
  }
  function save() { try { if (window.FZSecure) return window.FZSecure.write(JSON.stringify(DB)); localStorage.setItem(KEY, JSON.stringify(DB)); } catch (e) { alert('مساحة التخزين خلصت — نزّل نسخة احتياطية وامسح بيانات قديمة.'); } }

  /* ---------------------------- حسابات ---------------------------- */
  const paidOf = (c) => (Number(c.deposit) || 0) + (c.payments || []).reduce((s, p) => s + (Number(p.amount) || 0), 0);
  const balanceOf = (c) => Math.max(0, (Number(c.total) || 0) - paidOf(c));
  const money = (n) => {
    const v = Math.round(Number(n) || 0);
    return v.toLocaleString('ar-EG') + ' ' + (DB.settings.currency || 'ج.م');
  };
  const todayISO = () => new Date().toISOString().slice(0, 10);
  const fmtDate = (iso) => {
    if (!iso) return '—';
    const d = new Date(iso + 'T00:00:00');
    if (isNaN(d)) return iso;
    return new Intl.DateTimeFormat('ar-EG', { day: 'numeric', month: 'short', year: 'numeric' }).format(d);
  };
  const statusOf = (id) => STATUSES.find((s) => s.id === id) || STATUSES[0];
  const isActive = (c) => c.active !== false;
  const activeClients = () => DB.clients.filter(isActive);
  function addNote(c, text) {
    const line = new Intl.DateTimeFormat('ar-EG', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date()) + ': ' + text;
    c.notes = (c.notes ? c.notes + '\n' : '') + line;
  }
  const daysTo = (iso) => {
    if (!iso) return null;
    const d = new Date(iso + 'T00:00:00');
    if (isNaN(d)) return null;
    const t = new Date(); t.setHours(0, 0, 0, 0);
    return Math.round((d - t) / 86400000);
  };
  const trialLimit = 8;
  const isLicensed = () => {
    const l = DB.license || {};
    if (!l.active) return false;
    if (l.expires && Date.now() > new Date(l.expires).getTime()) return false;
    return true;
  };

  function openLicCard() {
    show('settings');
    const card = $('licCard');
    if (card) card.scrollIntoView({ behavior: 'smooth', block: 'center' });
    const inp = $('licCode');
    if (inp) setTimeout(() => inp.focus({ preventScroll: true }), 260);
  }

  function updateLicUI() {
    const ok = isLicensed();
    const bar = $('licBar');
    if (bar) bar.hidden = ok;
    const topBtn = $('licTopBtn');
    if (topBtn) {
      topBtn.classList.toggle('done', ok);
      const t = $('licTopText');
      if (t) t.textContent = ok ? 'الترخيص مفعّل' : 'أدخل كود الترخيص';
    }
    const bt = $('licBarText');
    if (bt && !ok) {
      const used = (DB.clients || []).length;
      bt.textContent = 'نسخة تجريبية — ' + used + ' من ' + trialLimit + ' عملاء، أدخل الكود';
    }
  }

  /* ---------------------------- الرسم ---------------------------- */
  function show(name) {
    view = name;
    document.querySelectorAll('.view').forEach((v) => v.classList.toggle('active', v.id === 'view-' + name));
    document.querySelectorAll('.tab').forEach((b) => b.classList.toggle('active', b.dataset.view === name || (name === 'client' && b.dataset.view === 'clients')));
    window.scrollTo({ top: 0, behavior: 'smooth' });
    render();
  }

  function render() {
    updateLicUI();
    if (view === 'dash') renderDash();
    if (view === 'clients') renderClients();
    if (view === 'client') renderClient();
    if (view === 'reports') renderReports();
    if (view === 'settings') renderSettings();
  }

  function statCard(label, value, cls) {
    return '<div class="stat ' + (cls || '') + '"><b>' + value + '</b><span>' + label + '</span></div>';
  }

  function renderDash() {
    const total = activeClients().reduce((s, c) => s + (Number(c.total) || 0), 0);
    const paid = activeClients().reduce((s, c) => s + paidOf(c), 0);
    const due = activeClients().reduce((s, c) => s + balanceOf(c), 0);
    const missingDocs = DB.clients.filter((c) => DOCS.some((d) => !(c.docs || {})[d])).length;
    const cancelled = DB.clients.filter((c) => !isActive(c)).length;
    $('stats').innerHTML =
      statCard('إجمالي العقود', money(total)) +
      statCard('المحصّل', money(paid), 'ok') +
      statCard('المستحق', money(due), 'gold') +
      statCard('عملاء', String(activeClients().length)) +
      statCard('ملفات ناقصة المستندات', String(missingDocs), missingDocs ? 'bad' : '') +
      (cancelled ? statCard('حجوزات ملغاة', String(cancelled), 'bad') : '');

    const dues = activeClients()
      .filter((c) => balanceOf(c) > 0 && c.due)
      .map((c) => ({ c: c, d: daysTo(c.due) }))
      .sort((a, b) => a.d - b.d)
      .slice(0, 8);
    const ul = $('duesList');
    ul.innerHTML = '';
    if (!dues.length) ul.innerHTML = '<li class="mini">مفيش مواعيد دفعات مسجلة.</li>';
    dues.forEach(({ c, d }) => {
      const li = document.createElement('li');
      li.innerHTML = '<div><div class="who">' + esc(c.name) + '</div><div class="sub">' +
        (d < 0 ? 'متأخر ' + Math.abs(d) + ' يوم' : d === 0 ? 'النهاردة' : 'بعد ' + d + ' يوم') +
        ' · ' + fmtDate(c.due) + '</div></div>' +
        '<div class="amt ' + (d < 0 ? 'bad' : '') + '">' + money(balanceOf(c)) + '</div>';
      li.addEventListener('click', () => openClient(c.id));
      ul.appendChild(li);
    });
    $('dueCount').textContent = dues.length ? dues.length + ' مستحق' : '';

    const recent = DB.clients.slice().sort((a, b) => (b.created || '').localeCompare(a.created || '')).slice(0, 6);
    const rl = $('recentList');
    rl.innerHTML = '';
    if (!recent.length) rl.innerHTML = '<li class="mini">ابدأ بإضافة أول عميل.</li>';
    recent.forEach((c) => {
      const li = document.createElement('li');
      li.innerHTML = '<div><div class="who">' + esc(c.name) + '</div><div class="sub">' +
        esc(c.dest || '—') + ' · ' + statusOf(c.status).ar + '</div></div>' +
        '<div class="amt">' + money(balanceOf(c)) + '</div>';
      li.addEventListener('click', () => openClient(c.id));
      rl.appendChild(li);
    });
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
  }

  function filtered() {
    const q = filter.q.trim().toLowerCase();
    let list = DB.clients.filter((c) => {
      if (filter.status !== 'all' && c.status !== filter.status) return false;
      if (!q) return true;
      return [c.name, c.phone, c.passport, c.dest, c.service].join(' ').toLowerCase().includes(q);
    });
    if (filter.sort === 'balance') list.sort((a, b) => balanceOf(b) - balanceOf(a));
    else if (filter.sort === 'trip') list.sort((a, b) => (a.start || '9999').localeCompare(b.start || '9999'));
    else if (filter.sort === 'name') list.sort((a, b) => String(a.name).localeCompare(String(b.name), 'ar'));
    else list.sort((a, b) => (b.created || '').localeCompare(a.created || ''));
    return list;
  }

  function renderClients() {
    const list = filtered();
    const ul = $('clientsList');
    ul.innerHTML = '';
    $('listEmpty').hidden = list.length > 0;
    list.forEach((c) => {
      const st = statusOf(c.status);
      const bal = balanceOf(c);
      const li = document.createElement('li');
      li.innerHTML = '<div><div class="name">' + esc(c.name) + ' <span class="tag ' + st.cls + '">' + st.ar + '</span>' +
        (isActive(c) ? '' : ' <span class="tag" style="color:var(--bad2);border-color:var(--badb)">ملغي</span>') + '</div>' +
        '<div class="meta"><span>' + esc(c.phone || '—') + '</span><span>' + esc(c.dest || '—') + '</span>' +
        '<span>' + (c.start ? 'سفر ' + fmtDate(c.start) : 'لم يحدد') + '</span>' + (c.end ? '<span>رجوع ' + fmtDate(c.end) + '</span>' : '') + '</div></div>' +
        '<div class="amt ' + (bal > 0 ? '' : 'ok') + '">' + (bal > 0 ? money(bal) : 'مسدد') + '</div>';
      li.addEventListener('click', () => openClient(c.id));
      ul.appendChild(li);
    });
  }

  function openClient(id) {
    currentId = id;
    show('client');
  }

  function renderClient() {
    const c = DB.clients.find((x) => x.id === currentId);
    if (!c) { show('clients'); return; }
    const st = statusOf(c.status);
    $('cName').innerHTML = esc(c.name) + ' <span class="tag ' + st.cls + '">' + st.ar + '</span>' +
      (isActive(c) ? '' : ' <span class="tag" style="color:var(--bad2);border-color:var(--badb)">ملغي</span>');
    $('bookState').textContent = isActive(c) ? 'الحجز شغّال' : ('الحجز ملغي' + (c.cancelReason ? ' — ' + c.cancelReason : ''));
    $('cInfo').innerHTML =
      kv('التليفون', c.phone) + kv('رقم الجواز/البطاقة', c.passport) + kv('الوجهة', c.dest) +
      kv('الخدمة', c.service) + kv('السفر', fmtDate(c.start)) + kv('الرجوع', fmtDate(c.end)) +
      kv('موعد الدفعة الجاية', fmtDate(c.due));
    $('cMoney').innerHTML =
      '<div><span>الإجمالي</span><b>' + money(c.total) + '</b></div>' +
      '<div><span>المدفوع</span><b style="color:var(--ok)">' + money(paidOf(c)) + '</b></div>' +
      '<div><span>الباقي</span><b style="color:var(--gold)">' + money(balanceOf(c)) + '</b></div>';

    const body = $('payBody');
    body.innerHTML = '';
    const pays = (c.payments || []).slice().sort((a, b) => (b.date || '').localeCompare(a.date || ''));
    $('payEmpty').hidden = pays.length > 0;
    if (Number(c.deposit) > 0) {
      const tr = document.createElement('tr');
      tr.innerHTML = '<td>' + fmtDate(c.created ? c.created.slice(0, 10) : '') + '</td><td class="num">' + money(c.deposit) + '</td><td>مقدم</td><td></td>';
      body.appendChild(tr);
    }
    pays.forEach((p) => {
      const tr = document.createElement('tr');
      tr.innerHTML = '<td>' + fmtDate(p.date) + '</td><td class="num">' + money(p.amount) + '</td><td>' + esc(p.note || '') + '</td>' +
        '<td><button class="miniBtn" data-del="' + p.id + '" type="button">حذف</button></td>';
      body.appendChild(tr);
    });
    body.querySelectorAll('[data-del]').forEach((b) => b.addEventListener('click', () => {
      c.payments = (c.payments || []).filter((p) => p.id !== b.dataset.del);
      save(); renderClient();
    }));

    const box = $('docsBox');
    box.innerHTML = '';
    let have = 0;
    DOCS.forEach((d) => {
      const done = !!(c.docs || {})[d];
      if (done) have++;
      const lab = document.createElement('label');
      lab.innerHTML = '<input type="checkbox" ' + (done ? 'checked' : '') + '> ' + d;
      lab.querySelector('input').addEventListener('change', (e) => {
        c.docs = c.docs || {};
        c.docs[d] = e.target.checked;
        save(); $('docsCount').textContent = DOCS.filter((x) => c.docs[x]).length + ' من ' + DOCS.length; renderDash();
      });
      box.appendChild(lab);
    });
    $('docsCount').textContent = have + ' من ' + DOCS.length;
    $('cNotes').value = c.notes || '';
  }

  function kv(k, v) { return '<div><span>' + k + '</span><b>' + esc(v || 'لم يحدد') + '</b></div>'; }

  /* ---------------------------- التقارير ---------------------------- */
  function renderReports() {
    const total = DB.clients.reduce((s, c) => s + (Number(c.total) || 0), 0);
    const paid = DB.clients.reduce((s, c) => s + paidOf(c), 0);
    const due = DB.clients.reduce((s, c) => s + balanceOf(c), 0);
    $('repStats').innerHTML =
      statCard('عدد العملاء', String(DB.clients.length)) +
      statCard('إجمالي العقود', money(total)) +
      statCard('المحصّل', money(paid), 'ok') +
      statCard('المستحق', money(due), 'gold');

    const byStatus = STATUSES.map((s) => ({ s: s, n: DB.clients.filter((c) => c.status === s.id).length }));
    const maxN = Math.max(1, ...byStatus.map((x) => x.n));
    $('statusBars').innerHTML = byStatus.map((x) =>
      '<li><div class="barTop"><span>' + x.s.ar + '</span><span>' + x.n + '</span></div>' +
      '<div class="track"><div class="fill" style="width:' + (x.n / maxN * 100) + '%"></div></div></li>').join('');

    drawChart();
  }

  function monthSeries() {
    const now = new Date();
    const months = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      months.push({ key: d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'), label: new Intl.DateTimeFormat('ar-EG', { month: 'short' }).format(d), sum: 0 });
    }
    DB.clients.forEach((c) => {
      (c.payments || []).forEach((p) => {
        const k = (p.date || '').slice(0, 7);
        const m = months.find((x) => x.key === k);
        if (m) m.sum += Number(p.amount) || 0;
      });
    });
    return months;
  }

  function drawChart() {
    const cv = $('chart'); const cssv = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
    const months = monthSeries();
    const w = cv.clientWidth || 600, h = 200;
    cv.width = w * 2; cv.height = h * 2;
    const ctx = cv.getContext('2d');
    ctx.scale(2, 2);
    ctx.clearRect(0, 0, w, h);
    const max = Math.max(1, ...months.map((m) => m.sum));
    const bw = (w - 40) / months.length;
    ctx.strokeStyle = cssv('--line'); ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(30, h - 30); ctx.lineTo(w - 5, h - 30); ctx.stroke();
    months.forEach((m, i) => {
      const bh = (m.sum / max) * (h - 60);
      const x = 35 + i * bw;
      const y = h - 30 - bh;
      const g = ctx.createLinearGradient(0, y, 0, h - 30);
      g.addColorStop(0, '#f5c76a'); g.addColorStop(1, '#8a6a24');
      ctx.fillStyle = g;
      ctx.fillRect(x, y, bw * 0.55, bh);
      ctx.fillStyle = cssv('--muted'); ctx.font = '11px Segoe UI'; ctx.textAlign = 'center';
      ctx.fillText(m.label, x + bw * 0.275, h - 12);
      if (m.sum > 0) { ctx.fillStyle = cssv('--text'); ctx.fillText(Math.round(m.sum / 1000) + 'k', x + bw * 0.275, y - 5); }
    });
    $('chartNote').textContent = 'آخر 6 شهور — إجمالي المحصّل ' + money(months.reduce((s, m) => s + m.sum, 0));
  }

  /* ---------------------------- الإعدادات ---------------------------- */
  function renderSettings() {
    const s = DB.settings;
    $('officeName').value = s.officeName || '';
    $('officePhone').value = s.officePhone || '';
    $('officeAddr').value = s.officeAddr || '';
    $('currency').value = s.currency || 'ج.م';
    $('licName').value = DB.license.name || '';
    const exp = DB.license && DB.license.expires ? new Date(DB.license.expires) : null;
    const expired = exp && Date.now() > exp.getTime();
    $('licState').textContent = isLicensed()
      ? 'الترخيص مفعّل لـ ' + (DB.license.name || '—') + (exp ? ' — ينتهي في ' + exp.toLocaleDateString('ar-EG') : ' — بدون تاريخ انتهاء')
      : expired
        ? 'الترخيص انتهى في ' + exp.toLocaleDateString('ar-EG') + ' — جدد من الموقع، وبياناتك زي ما هي.'
        : 'نسخة مجانية: تقدر تضيف لحد ' + trialLimit + ' عملاء. بعدها فعّل الترخيص من الموقع وتفضل بياناتك زي ما هي.';
  }

  /* ---------------------------- طباعة ---------------------------- */
  function printHTML(html) {
    const area = $('printArea');
    area.innerHTML = html;
    setTimeout(() => window.print(), 120);
  }

  function receiptHTML(c) {
    const s = DB.settings;
    const rows = (c.payments || []).map((p) => '<tr><td>' + fmtDate(p.date) + '</td><td>' + money(p.amount) + '</td><td>' + esc(p.note || '') + '</td></tr>').join('');
    return '<div class="rc"><h2>' + esc(s.officeName || 'مكتب السفر') + '</h2>' +
      '<div>' + esc(s.officeAddr || '') + ' ' + esc(s.officePhone || '') + '</div><div class="line"></div>' +
      '<div class="big">إيصال — ' + esc(c.name) + '</div>' +
      '<div>التاريخ: ' + fmtDate(todayISO()) + '</div><div class="line"></div>' +
      '<table><tr><td>الوجهة</td><td>' + esc(c.dest || '—') + '</td></tr>' +
      '<tr><td>الخدمة</td><td>' + esc(c.service || '—') + '</td></tr>' +
      '<tr><td>الإجمالي</td><td>' + money(c.total) + '</td></tr>' +
      '<tr><td>المدفوع</td><td>' + money(paidOf(c)) + '</td></tr>' +
      '<tr><td><b>الباقي</b></td><td><b>' + money(balanceOf(c)) + '</b></td></tr></table>' +
      (rows ? '<div class="line"></div><table><tr><th>التاريخ</th><th>المبلغ</th><th>ملاحظة</th></tr>' + rows + '</table>' : '') +
      '<div class="line"></div><div>شكراً لتعاملكم معنا</div></div>';
  }

  function reportHTML() {
    const total = DB.clients.reduce((s, c) => s + (Number(c.total) || 0), 0);
    const paid = DB.clients.reduce((s, c) => s + paidOf(c), 0);
    const rows = DB.clients.map((c) => '<tr><td>' + esc(c.name) + '</td><td>' + esc(c.phone || '') + '</td><td>' + esc(c.dest || '') + '</td>' +
      '<td>' + statusOf(c.status).ar + '</td><td>' + money(c.total) + '</td><td>' + money(paidOf(c)) + '</td><td>' + money(balanceOf(c)) + '</td></tr>').join('');
    return '<h1>' + esc(DB.settings.officeName || 'تقرير العملاء') + '</h1>' +
      '<div>' + fmtDate(todayISO()) + '</div>' +
      '<h2>إجمالي العقود ' + money(total) + ' · المحصّل ' + money(paid) + ' · المستحق ' + money(total - paid) + '</h2>' +
      '<table><tr><th>العميل</th><th>التليفون</th><th>الوجهة</th><th>الحالة</th><th>الإجمالي</th><th>المدفوع</th><th>الباقي</th></tr>' + rows + '</table>';
  }

  /* ---------------------------- التصدير ---------------------------- */
  function download(name, content, type) {
    const blob = new Blob([content], { type: type || 'text/plain;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }

  function exportCsv() {
    const head = ['الاسم', 'التليفون', 'الجواز', 'الوجهة', 'الخدمة', 'السفر', 'الرجوع', 'الإجمالي', 'المدفوع', 'الباقي', 'الحالة', 'موعد الدفعة'];
    const lines = [head.join(',')];
    DB.clients.forEach((c) => {
      const row = [c.name, c.phone, c.passport, c.dest, c.service, c.start, c.end, c.total, paidOf(c), balanceOf(c), statusOf(c.status).ar, c.due];
      lines.push(row.map((v) => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"').join(','));
    });
    download('rahhal-clients-' + todayISO() + '.csv', '\uFEFF' + lines.join('\r\n'), 'text/csv;charset=utf-8');
  }

  /* ---------------------------- الترخيص ---------------------------- */
  /* ---------- تفعيل أونلاين (أكواد قصيرة) + تحقق أوفلاين من التوكن ---------- */
  const ACTIVATE_URL = 'https://script.google.com/macros/s/AKfycbxMfiXhQwpM0PnvZc3J7EXlEc80MyTgwcSj_6dXWRzeZBYmtkdiIySXryVQTTqq8EwH1g/exec';
  const LICENSE_KEYS = [
    'MCowBQYDK2VwAyEA+broSRbBdTgQpNRtTmu09xX3/1KTED9gOVFdAgtFXUE=',
    'MCowBQYDK2VwAyEA+tnXYMLPiKGfEb85Qu0mLeKdnwWZHOxh3LmiwUCnRDw='
  ];
  const SHORT_CODE = /^[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/;

  function deviceId() {
    let id = '';
    try { id = localStorage.getItem('device.id') || ''; } catch (e) {}
    if (!id) {
      const rnd = (window.crypto && crypto.randomUUID) ? crypto.randomUUID().replace(/-/g, '') : String(Math.random()).slice(2) + Date.now().toString(36);
      id = 'd' + rnd.slice(0, 24);
      try { localStorage.setItem('device.id', id); } catch (e) {}
    }
    return id;
  }

  function normCode(v) {
    return String(v || '').replace(/[\s"'`]+/g, '').toUpperCase();
  }

  async function verifyToken(token) {
    const parts = String(token || '').trim().split('.');
    if (parts.length !== 2) return { ok: false, reason: 'format' };
    const payloadBytes = b64urlToBytes(parts[0]);
    const sig = b64urlToBytes(parts[1]);
    let good = false;
    const signedStr = new TextEncoder().encode(parts[0]);
    for (const k of LICENSE_KEYS) {
      try {
        if (await edVerify(k, sig, signedStr) || await edVerify(k, sig, payloadBytes)) { good = true; break; }
      } catch (e) {}
    }
    if (!good) return { ok: false, reason: 'signature' };
    let data;
    try { data = JSON.parse(new TextDecoder().decode(payloadBytes)); } catch (e) { return { ok: false, reason: 'format' }; }
    if (data.p !== PRODUCT_ID) return { ok: false, reason: 'product' };
    const exp = data.e ? data.e * 1000 : 0;
    if (exp && Date.now() > exp) return { ok: false, reason: 'expired', expires: exp };
    if (data.d && data.d !== '*' && data.d !== deviceId()) return { ok: false, reason: 'device' };
    return { ok: true, name: data.n || '', expires: exp || null, plan: data.plan || '' };
  }

  async function activateOnline(code) {
    const url = ACTIVATE_URL + '?a=activate&code=' + encodeURIComponent(code) + '&d=' + encodeURIComponent(deviceId()) + '&p=' + encodeURIComponent(PRODUCT_ID);
    let res;
    try {
      const r = await fetch(url, { method: 'GET', cache: 'no-store' });
      res = await r.json();
    } catch (e) {
      return { ok: false, reason: 'network', msg: 'مش قادر أوصل لسيرفر التفعيل — اتأكد من النت وجرّب تاني.' };
    }
    if (!res || res.ok !== true) {
      const reason = (res && res.reason) || 'invalid';
      const msgs = {
        used: ['الكود ده مستخدم قبل كده على جهاز تاني.', 'This code has already been used on another device.'],
        product: ['الكود ده مش للبرنامج ده.', 'This code is not for this app.'],
        invalid: ['الكود مش صحيح — راجع الحروف والأرقام.', 'Invalid code — check the characters.'],
        args: ['بيانات ناقصة — جرّب تاني.', 'Missing details — try again.']
      };
      const m = msgs[reason] || msgs.invalid;
      return { ok: false, reason, msg: m[0] };
    }
    const v = await verifyToken(res.token);
    if (!v.ok) {
      const bad = 'التوكن مش صحيح أو منتهي أو مش للجهاز ده.';
      return { ok: false, reason: v.reason, msg: bad };
    }
    return { ok: true, name: v.name, expires: v.expires, token: res.token, plan: res.plan || v.plan };
  }

  /* تحقق أوفلاين Ed25519: الكود = base64url(payload).base64url(signature)
     payload = {"n":"اسم المكتب","p":"tourism-crm"} — التوقيع على نص الـ payload نفسه. */
  const PRODUCT_ID = 'tourism-crm';
  const LICENSE_PUBKEY_DER = 'MCowBQYDK2VwAyEA+tnXYMLPiKGfEb85Qu0mLeKdnwWZHOxh3LmiwUCnRDw=';

  function b64ToBytes(b64) {
    const bin = atob(b64);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }
  function b64urlToBytes(s) {
    s = String(s).replace(/-/g, '+').replace(/_/g, '/');
    while (s.length % 4) s += '=';
    return b64ToBytes(s);
  }

  /* Ed25519 verify in plain BigInt: Electron 33 / older WebViews have no Ed25519 in WebCrypto. */
  const ED = (function () {
    const P = (1n << 255n) - 19n, L = (1n << 252n) + 27742317777372353535851937790883648493n;
    const mod = (a) => { const r = a % P; return r >= 0n ? r : r + P; };
    function pow(b, e) { let r = 1n; b = mod(b); while (e > 0n) { if (e & 1n) r = mod(r * b); b = mod(b * b); e >>= 1n; } return r; }
    const inv = (a) => pow(a, P - 2n);
    const D = mod(-121665n * inv(121666n));
    const I = pow(2n, (P - 1n) / 4n);
    function add(a, b) {
      const x1 = a[0], y1 = a[1], x2 = b[0], y2 = b[1];
      const t = mod(D * x1 * x2 * y1 * y2);
      return [mod((x1 * y2 + x2 * y1) * inv(1n + t)), mod((y1 * y2 + x1 * x2) * inv(1n - t))];
    }
    function mul(k, pt) { let r = [0n, 1n], q = pt; while (k > 0n) { if (k & 1n) r = add(r, q); q = add(q, q); k >>= 1n; } return r; }
    const le = (u8) => { let n = 0n; for (let i = u8.length - 1; i >= 0; i--) n = (n << 8n) | BigInt(u8[i]); return n; };
    function decode(u8) {
      const b = Uint8Array.from(u8); const sign = (b[31] >> 7) & 1; b[31] &= 127;
      const y = le(b); if (y >= P) return null;
      const y2 = mod(y * y); const x2 = mod((y2 - 1n) * inv(D * y2 + 1n));
      let x = pow(x2, (P + 3n) / 8n);
      if (mod(x * x) !== x2) x = mod(x * I);
      if (mod(x * x) !== x2) return null;
      if (x === 0n && sign) return null;
      if (Number(x & 1n) !== sign) x = mod(-x);
      return [x, y];
    }
    const B = decode(Uint8Array.from([0x58, 0x66, 0x66, 0x66, 0x66, 0x66, 0x66, 0x66, 0x66, 0x66, 0x66, 0x66, 0x66, 0x66, 0x66, 0x66, 0x66, 0x66, 0x66, 0x66, 0x66, 0x66, 0x66, 0x66, 0x66, 0x66, 0x66, 0x66, 0x66, 0x66, 0x66, 0x66]));
    async function verify(pub, sig, msg) {
      if (sig.length !== 64 || pub.length !== 32) return false;
      const A = decode(pub), R = decode(sig.slice(0, 32)); const S = le(sig.slice(32));
      if (!A || !R || S >= L) return false;
      const buf = new Uint8Array(64 + msg.length); buf.set(sig.slice(0, 32), 0); buf.set(pub, 32); buf.set(msg, 64);
      const h = le(new Uint8Array(await crypto.subtle.digest('SHA-512', buf))) % L;
      const l = mul(S, B), r = add(R, mul(h, A));
      return l[0] === r[0] && l[1] === r[1];
    }
    return { verify };
  })();
  async function edVerify(keyB64, sig, msg) {
    try {
      const key = await crypto.subtle.importKey('spki', b64ToBytes(keyB64), { name: 'Ed25519' }, false, ['verify']);
      return await crypto.subtle.verify({ name: 'Ed25519' }, key, sig, msg);
    } catch (e) {
      return ED.verify(b64ToBytes(keyB64).slice(-32), sig, msg);
    }
  }
  async function verifyLicense(code) {
    const clean = String(code || '').replace(/[\s"'`]+/g, '');
    const parts = clean.split('.');
    if (parts.length !== 2 || !parts[0] || !parts[1]) return { ok: false, reason: 'format', msg: 'صيغة الكود غير صحيحة — انسخه زي ما هو.' };
    try {
      if (!(window.crypto && crypto.subtle)) return { ok: false, reason: 'nocrypto', msg: 'المتصفح ده مش بيدعم التحقق — استخدم نسخة البرنامج.' };
      const payloadBytes = new TextEncoder().encode(parts[0]);
      const sig = b64urlToBytes(parts[1]);
      const good = await edVerify(LICENSE_PUBKEY_DER, sig, payloadBytes);
      if (!good) return { ok: false, reason: 'signature', msg: 'الكود مش صحيح. راجع إنك نسخته كامل.' };
      const data = JSON.parse(new TextDecoder().decode(b64urlToBytes(parts[0])));
      if (data.p !== PRODUCT_ID) return { ok: false, reason: 'product', msg: 'الكود ده مش لبرنامج رحّال.' };
      if (data.e) {
        const expires = data.e * 1000;
        if (Date.now() > expires) return { ok: false, reason: 'expired', name: data.n, expires, msg: 'الترخيص انتهى في ' + new Date(expires).toLocaleDateString('ar-EG') + ' — جدد من الموقع.' };
        return { ok: true, name: data.n || '', expires, msg: 'تم تفعيل الترخيص لـ ' + (data.n || '') + ' لحد ' + new Date(expires).toLocaleDateString('ar-EG') };
      }
      return { ok: true, name: data.n || '', expires: null, msg: 'تم تفعيل الترخيص لـ ' + (data.n || '') };
    } catch (e) { return { ok: false, reason: 'error', msg: 'مش قادر أقرأ الكود — تأكد إنه متنسخش صح.' }; }
  }

  /* ---------------------------- الأحداث ---------------------------- */
  function fillStatusSelect(sel, withAll) {
    sel.innerHTML = (withAll ? '<option value="all">كل الحالات</option>' : '') +
      STATUSES.map((s) => '<option value="' + s.id + '">' + s.ar + '</option>').join('');
  }

  function openModal(id) { $(id).hidden = false; }
  function closeModal(id) { $(id).hidden = true; }

  function openClientForm(c) {
    editingId = c ? c.id : null;
    $('modalTitle').textContent = c ? 'تعديل بيانات العميل' : 'عميل جديد';
    $('fName').value = c ? c.name || '' : '';
    $('fPhone').value = c ? c.phone || '' : '';
    $('fPassport').value = c ? c.passport || '' : '';
    $('fDest').value = c ? c.dest || '' : '';
    $('fService').value = c ? c.service || '' : '';
    $('fStart').value = c ? c.start || '' : '';
    $('fEnd').value = c ? c.end || '' : '';
    $('fStartOn').checked = !!(c && c.start);
    $('fEndOn').checked = !!(c && c.end);
    $('fStart').disabled = !$('fStartOn').checked;
    $('fEnd').disabled = !$('fEndOn').checked;
    $('fCancelled').checked = !!(c && c.active === false);
    $('fCancelReason').value = c ? (c.cancelReason || '') : '';
    $('fCancelReason').disabled = !$('fCancelled').checked;
    $('fTotal').value = c ? c.total || 0 : 0;
    $('fDeposit').value = c ? c.deposit || 0 : 0;
    $('fStatus').value = c ? c.status || 'new' : 'new';
    $('fDue').value = c ? c.due || '' : '';
    openModal('clientModal');
  }

  function saveClientForm() {
    const name = $('fName').value.trim();
    if (!name) { $('fName').focus(); return; }
    const data = {
      name: name,
      phone: $('fPhone').value.trim(),
      passport: $('fPassport').value.trim(),
      dest: $('fDest').value.trim(),
      service: $('fService').value.trim(),
      start: $('fStartOn').checked ? $('fStart').value : '',
      end: $('fEndOn').checked ? $('fEnd').value : '',
      total: Number($('fTotal').value) || 0,
      deposit: Number($('fDeposit').value) || 0,
      status: $('fStatus').value,
      due: $('fDue').value
    };
    if (editingId) {
      const c = DB.clients.find((x) => x.id === editingId);
      const changes = [];
      if ((c.start || '') !== (data.start || '')) changes.push('تاريخ السفر اتغير من ' + (c.start || '—') + ' إلى ' + (data.start || '—'));
      if ((c.end || '') !== (data.end || '')) changes.push('تاريخ الرجوع اتغير من ' + (c.end || '—') + ' إلى ' + (data.end || '—'));
      if ((c.total || 0) !== (data.total || 0)) changes.push('الإجمالي اتغير من ' + (c.total || 0) + ' إلى ' + (data.total || 0));
      const wasCancelled = c.active === false;
      const nowCancelled = $('fCancelled').checked;
      if (wasCancelled !== nowCancelled) changes.push(nowCancelled ? 'الحجز اتلغى' + ($('fCancelReason').value ? ' — السبب: ' + $('fCancelReason').value : '') : 'إعادة تنشيط الحجز');
      c.active = !nowCancelled;
      c.cancelReason = nowCancelled ? $('fCancelReason').value : '';
      Object.assign(c, data);
      changes.forEach((t) => addNote(c, t));
      save(); closeModal('clientModal'); render();
    } else {
      if (!isLicensed() && DB.clients.length >= trialLimit) {
        alert('النسخة المجانية لحد ' + trialLimit + ' عملاء. فعّل الترخيص من الإعدادات — السعر وطريقة الشراء على الموقع.');
        return;
      }
      const c = Object.assign({ id: uid(), created: new Date().toISOString(), payments: [], docs: {}, notes: '' }, data);
      DB.clients.unshift(c);
      save(); closeModal('clientModal');
      currentId = c.id; show('client');
    }
  }

  function wire() {
    document.querySelectorAll('.tab').forEach((b) => b.addEventListener('click', () => show(b.dataset.view)));
    document.querySelectorAll('[data-view]').forEach((b) => {
      if (b.classList.contains('tab')) return;
      b.addEventListener('click', () => show(b.dataset.view));
    });
    $('newClientBtn').addEventListener('click', () => openClientForm(null));
    $('closeModal').addEventListener('click', () => closeModal('clientModal'));
    $('closePay').addEventListener('click', () => closeModal('payModal'));
    function cleanLicInput(el) {
      if (!el) return;
      const v = String(el.value || '').replace(/[\s"'`]+/g, '');
      if (v !== el.value) el.value = v;
    }
    ['licCode'].forEach((id) => {
      const el = $(id);
      if (!el) return;
      el.removeAttribute('maxlength');
      el.setAttribute('autocomplete', 'off');
      el.setAttribute('spellcheck', 'false');
      el.setAttribute('dir', 'ltr');
      el.addEventListener('input', () => cleanLicInput(el));
      el.addEventListener('paste', () => setTimeout(() => cleanLicInput(el), 0));
      el.addEventListener('blur', () => cleanLicInput(el));
    });
    $('licTopBtn').addEventListener('click', openLicCard);
    $('licBarBtn').addEventListener('click', openLicCard);
    $('saveClient').addEventListener('click', saveClientForm);
    $('fStartOn').addEventListener('change', (e) => {
      $('fStart').disabled = !e.target.checked;
      if (!e.target.checked) $('fStart').value = '';
    });
    $('fEndOn').addEventListener('change', (e) => {
      $('fEnd').disabled = !e.target.checked;
      if (!e.target.checked) $('fEnd').value = '';
    });
    $('fCancelled').addEventListener('change', (e) => {
      $('fCancelReason').disabled = !e.target.checked;
      if (!e.target.checked) $('fCancelReason').value = '';
    });
    $('editClientBtn').addEventListener('click', () => openClientForm(DB.clients.find((x) => x.id === currentId)));
    $('delClientBtn').addEventListener('click', () => {
      if (!confirm('تحذف العميل ده وكل دفعاته؟')) return;
      DB.clients = DB.clients.filter((x) => x.id !== currentId);
      save(); show('clients');
    });
    $('addPayBtn').addEventListener('click', () => {
      $('pAmount').value = balanceOf(DB.clients.find((x) => x.id === currentId)) || 0;
      $('pDate').value = todayISO();
      $('pNote').value = '';
      openModal('payModal');
    });
    $('savePay').addEventListener('click', () => {
      const c = DB.clients.find((x) => x.id === currentId);
      const amount = Number($('pAmount').value) || 0;
      if (!c || amount <= 0) return;
      c.payments = c.payments || [];
      c.payments.push({ id: uid(), amount: amount, date: $('pDate').value || todayISO(), note: $('pNote').value.trim() });
      if (c.status === 'new') c.status = 'deposit';
      save(); closeModal('payModal'); renderClient();
    });
    $('saveNotes').addEventListener('click', () => {
      const c = DB.clients.find((x) => x.id === currentId);
      if (!c) return;
      c.notes = $('cNotes').value;
      save();
      $('saveNotes').textContent = 'اتحفظ';
      setTimeout(() => { $('saveNotes').textContent = 'حفظ'; }, 1500);
    });
    $('cancelBookBtn').addEventListener('click', () => {
      const c = DB.clients.find((x) => x.id === currentId);
      if (!c) return;
      if (!isActive(c)) { addNote(c, 'إعادة تنشيط الحجز'); c.active = true; c.cancelReason = ''; save(); renderClient(); return; }
      const reason = prompt('سبب إلغاء الحجز؟ (مثلاً: رفض الفيزا، العميل غيّر رأيه)');
      if (reason === null) return;
      c.active = false; c.cancelReason = reason || ''; c.cancelledAt = new Date().toISOString();
      addNote(c, 'الحجز اتلغى' + (reason ? ' — السبب: ' + reason : ''));
      save(); renderClient();
    });
    $('receiptBtn').addEventListener('click', () => {
      const c = DB.clients.find((x) => x.id === currentId);
      if (c) printHTML(receiptHTML(c));
    });
    $('printFileBtn').addEventListener('click', () => {
      const c = DB.clients.find((x) => x.id === currentId);
      if (c) printHTML(receiptHTML(c));
    });
    $('printReport').addEventListener('click', () => printHTML(reportHTML()));
    $('exportCsv').addEventListener('click', exportCsv);

    $('search').addEventListener('input', (e) => { filter.q = e.target.value; renderClients(); });
    $('statusFilter').addEventListener('change', (e) => { filter.status = e.target.value; renderClients(); });
    $('sortBy').addEventListener('change', (e) => { filter.sort = e.target.value; renderClients(); });

    ['officeName', 'officePhone', 'officeAddr', 'currency'].forEach((id) => {
      $(id).addEventListener('input', (e) => { DB.settings[id] = e.target.value; save(); });
    });

    $('backupBtn').addEventListener('click', () => {
      download('rahhal-backup-' + todayISO() + '.json', JSON.stringify(DB, null, 2), 'application/json');
      $('backupMsg').textContent = 'نزلت النسخة — احفظها في مكان آمن.';
    });
    $('restoreFile').addEventListener('change', (e) => {
      const f = e.target.files && e.target.files[0];
      if (!f) return;
      const r = new FileReader();
      r.onload = () => {
        try {
          const o = JSON.parse(r.result);
          if (!o || !Array.isArray(o.clients)) throw new Error('bad');
          if (!confirm('الاسترجاع هيمسح البيانات الحالية ويحل محلها النسخة دي. تكمل؟')) return;
          DB = { clients: o.clients, settings: Object.assign({}, DEF.settings, o.settings || {}), license: Object.assign({}, DEF.license, o.license || {}) };
          save(); $('backupMsg').textContent = 'تم استرجاع ' + o.clients.length + ' عميل.'; render();
        } catch (err) { $('backupMsg').textContent = 'الملف مش نسخة احتياطية صحيحة.'; }
      };
      r.readAsText(f);
    });

    $('licBtn').addEventListener('click', async () => {
      cleanLicInput($('licCode'));
      const code = normCode($('licCode').value);
      const name = $('licName').value.trim();
      let res;
      if (SHORT_CODE.test(code)) {
        $('licMsg').textContent = 'بفعّل الكود على النت…';
        if (window.rahhalLicense && window.rahhalLicense.activateShort) {
          const r = await window.rahhalLicense.activateShort(code);
          const em = { used: 'الكود ده مستخدم قبل كده على جهاز تاني.', product: 'الكود ده مش للبرنامج ده.', network: 'مش قادر أوصل لسيرفر التفعيل — اتأكد من النت وجرّب تاني.' };
          res = r && r.ok ? { ok: true, name: r.name, expires: r.expires || null, msg: 'تم التفعيل لـ ' + (r.name || name || ''), token: '' } : { ok: false, msg: em[r && r.reason] || 'الكود مش صحيح — راجع الحروف والأرقام.' };
        } else { res = await activateOnline(code); }
      } else {
        res = await verifyLicense(code);
      }
      if (!res.ok) { $('licMsg').textContent = res.msg; return; }
      if (name && res.name && name.toLowerCase() !== String(res.name).toLowerCase()) {
        $('licMsg').textContent = 'الكود مسجل باسم "' + res.name + '" — اكتب نفس الاسم.';
        return;
      }
      DB.license = { name: res.name || name, code: code, active: true, trial: false, expires: res.expires || null, token: res.token || '' };
      try { if (res.token && window.rahhalLicense && window.rahhalLicense.check) window.rahhalLicense.check(res.token); } catch (e) {}
      save(); $('licMsg').textContent = res.msg; renderSettings(); updateLicUI();
    });

    $('resetAll').addEventListener('click', () => {
      if (!confirm('ده هيمسح كل العملاء والدفعات من الجهاز. متأكد؟')) return;
      DB = JSON.parse(JSON.stringify(DEF)); save(); show('dash');
    });

    window.addEventListener('resize', () => { if (view === 'reports') drawChart(); });
    window.addEventListener('themechange', () => { if (view === 'reports') drawChart(); });
  }

  async function recheckLicense() {
    // نسخة سطح المكتب: لو الترخيص اتفعّل من شاشة التفعيل قبل فتح البرنامج، اعرضه هنا كمان
    try {
      if (window.rahhalLicense && window.rahhalLicense.status) {
        const st = await window.rahhalLicense.status();
        if (st && st.ok) {
          DB.license = Object.assign({}, DB.license, { name: st.name || '', active: true, trial: false, expires: st.expires || null, token: DB.license && DB.license.token || 'desktop' });
          save();
          if (typeof renderSettings === 'function') renderSettings();
          if (typeof updateLicUI === 'function') updateLicUI();
          return;
        }
      }
    } catch (e) {}
    if (!DB.license || !DB.license.token) return;
    const v = await verifyToken(DB.license.token);
    if (!v.ok) { DB.license.active = false; save(); }
    else {
      DB.license.active = true;
      DB.license.name = v.name || DB.license.name;
      DB.license.expires = v.expires || null;
      save();
    }
  }

  function init() {
    fillStatusSelect($('statusFilter'), true);
    fillStatusSelect($('fStatus'), false);
    wire();
    recheckLicense().finally(() => show('dash'));
  }

  window.__rahhal = { DB: () => DB, save: save, show: show, openClientForm: openClientForm };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
