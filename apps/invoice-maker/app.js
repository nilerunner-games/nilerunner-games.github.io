/* فاتورة — كل الحسابات والرسم على جهاز المستخدم. مفيش أي بيانات بتطلع لأي سيرفر. */
'use strict';

const $ = (s) => document.querySelector(s);
const cv = $('#sheet');
const fmtDate = (iso) => {
  if (!iso) return '—';
  const p = String(iso).split('-');
  return p.length === 3 ? `${p[2]}/${p[1]}/${p[0]}` : String(iso);
};
const money = (n) => (Math.round(n * 100) / 100).toLocaleString('en-EG', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const state = {
  items: [{ desc: 'خدمات تصميم', qty: 1, price: 0 }],
  seller: { name: '', addr: '', tax: '', phone: '' },
  buyer: { name: '', addr: '', tax: '' },
  meta: { num: '', date: '', due: '', notes: 'الدفع خلال 15 يوم من تاريخ الفاتورة.' },
  discount: 0,
  vat: 14,
  exempt: false
};

function today() {
  const d = new Date();
  return d.toISOString().slice(0, 10);
}

function nextNumber() {
  const year = new Date().getFullYear();
  let seq = Number(localStorage.getItem('inv-seq') || '0') + 1;
  return { num: `INV-${year}-${String(seq).padStart(4, '0')}`, seq };
}

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem('inv-state') || 'null');
    if (saved) {
      state.seller = { ...state.seller, ...saved.seller };
      state.buyer = { ...state.buyer, ...saved.buyer };
      state.discount = saved.discount || 0;
      state.vat = saved.vat ?? 14;
      state.exempt = !!saved.exempt;
      state.meta.notes = saved.meta?.notes ?? state.meta.notes;
      state.meta.num = saved.meta?.num || nextNumber().num;
    } else {
      state.meta.num = nextNumber().num;
    }
  } catch (_) { state.meta.num = nextNumber().num; }
  state.meta.date = today();
  state.meta.due = today();
}

function save() {
  const payload = {
    seller: state.seller, buyer: state.buyer,
    discount: state.discount, vat: state.vat, exempt: state.exempt,
    meta: { num: state.meta.num, notes: state.meta.notes }
  };
  localStorage.setItem('inv-state', JSON.stringify(payload));
}

function totals() {
  const sub = state.items.reduce((s, it) => s + (Number(it.qty) || 0) * (Number(it.price) || 0), 0);
  const disc = sub * (Number(state.discount) || 0) / 100;
  const base = sub - disc;
  const vatVal = state.exempt ? 0 : base * (Number(state.vat) || 0) / 100;
  return { sub, disc, base, vatVal, total: base + vatVal };
}

/* ---------- الرسم ---------- */
const W = 1240, H = 1754; // A4 عند 150dpi
const M = 80;

function drawSheet() {
  const ctx = cv.getContext('2d');
  cv.width = W; cv.height = H;
  ctx.direction = 'rtl';
  ctx.textBaseline = 'alphabetic';

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, W, H);

  // شريط علوي
  ctx.fillStyle = '#0b1220';
  ctx.fillRect(0, 0, W, 12);

  // العنوان
  ctx.fillStyle = '#0b1220';
  ctx.font = 'bold 46px "SF Arabic", Tahoma, Arial';
  ctx.textAlign = 'right';
  ctx.fillText(state.exempt ? 'فاتورة' : 'فاتورة ضريبية', W - M, 110);

  // بيانات البائع (يمين)
  ctx.font = 'bold 24px "SF Arabic", Tahoma, Arial';
  ctx.fillText(state.seller.name || 'اسم الشركة أو الاسم', W - M, 165);
  ctx.font = '19px "SF Arabic", Tahoma, Arial';
  ctx.fillStyle = '#374151';
  let y = 198;
  if (state.seller.addr) { ctx.fillText(state.seller.addr, W - M, y); y += 28; }
  if (state.seller.tax) { ctx.fillText('رقم التسجيل الضريبي: ' + state.seller.tax, W - M, y); y += 28; }
  if (state.seller.phone) { ctx.fillText('ت: ' + state.seller.phone, W - M, y); y += 28; }

  // بيانات الفاتورة (شمال)
  ctx.textAlign = 'left';
  ctx.fillStyle = '#0b1220';
  ctx.font = 'bold 20px "SF Arabic", Tahoma, Arial';
  const lx = M;
  let ly = 165;
  ctx.fillText('رقم الفاتورة: ' + (state.meta.num || '—'), lx, ly); ly += 30;
  ctx.fillText('التاريخ: ' + fmtDate(state.meta.date), lx, ly); ly += 30;
  if (state.meta.due) { ctx.fillText('الاستحقاق: ' + fmtDate(state.meta.due), lx, ly); ly += 30; }
  ctx.fillStyle = '#6b7280';
  ctx.font = '15px "SF Arabic", Tahoma, Arial';
  ctx.fillText('كل المبالغ بالجنيه المصري (EGP)', lx, ly); ly += 26;
  ctx.fillStyle = '#0b1220';
  ctx.font = 'bold 20px "SF Arabic", Tahoma, Arial';

  // بيانات العميل
  let by = Math.max(y, ly) + 40;
  ctx.fillStyle = '#f3f4f6';
  ctx.fillRect(M, by, W - M * 2, 96);
  ctx.fillStyle = '#111827';
  ctx.textAlign = 'right';
  ctx.font = 'bold 20px "SF Arabic", Tahoma, Arial';
  ctx.fillText('فاتورة إلى', W - M - 20, by + 32);
  ctx.font = '19px "SF Arabic", Tahoma, Arial';
  ctx.fillText(state.buyer.name || 'اسم العميل', W - M - 20, by + 62);
  ctx.fillStyle = '#4b5563';
  const buyerLine = [state.buyer.addr, state.buyer.tax ? 'ر.ض: ' + state.buyer.tax : ''].filter(Boolean).join('  ·  ');
  ctx.fillText(buyerLine, W - M - 20, by + 88);

  // جدول البنود
  let ty = by + 140;
  const cols = [
    { key: 'desc', title: 'البيان', x: W - M - 26, align: 'right', w: 520 },
    { key: 'qty', title: 'الكمية', x: W - M - 560, align: 'center' },
    { key: 'price', title: 'سعر الوحدة', x: W - M - 720, align: 'center' },
    { key: 'total', title: 'الإجمالي', x: M, align: 'left' }
  ];
  ctx.fillStyle = '#0b1220';
  ctx.fillRect(M, ty - 34, W - M * 2, 46);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 19px "SF Arabic", Tahoma, Arial';
  cols.forEach((c) => { ctx.textAlign = c.align; ctx.fillText(c.title, c.x, ty - 3); });

  ty += 20;
  ctx.font = '19px "SF Arabic", Tahoma, Arial';
  const rows = state.items.slice(0, 14);
  rows.forEach((it, i) => {
    const lineTotal = (Number(it.qty) || 0) * (Number(it.price) || 0);
    ctx.fillStyle = i % 2 ? '#f9fafb' : '#ffffff';
    ctx.fillRect(M, ty, W - M * 2, 42);
    ctx.fillStyle = '#111827';
    ctx.textAlign = 'right';
    ctx.fillText(String(it.desc || '').slice(0, 46), cols[0].x, ty + 28);
    ctx.textAlign = 'center';
    ctx.fillText(String(it.qty ?? ''), cols[1].x, ty + 28);
    ctx.fillText(money(Number(it.price) || 0), cols[2].x, ty + 28);
    ctx.textAlign = 'left';
    ctx.fillText(money(lineTotal), cols[3].x, ty + 28);
    ty += 42;
  });
  ctx.strokeStyle = '#e5e7eb';
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(M, ty); ctx.lineTo(W - M, ty); ctx.stroke();

  // الإجماليات
  const t = totals();
  let sy = ty + 50;
  const labelX = W - M - 20;
  const valueX = M + 20;
  ctx.font = '19px "SF Arabic", Tahoma, Arial';
  const line = (label, value, bold) => {
    ctx.fillStyle = bold ? '#0b1220' : '#374151';
    ctx.font = (bold ? 'bold 22px' : '19px') + ' "SF Arabic", Tahoma, Arial';
    ctx.textAlign = 'right'; ctx.fillText(label, labelX, sy);
    ctx.direction = 'ltr';
    ctx.textAlign = 'left'; ctx.fillText(value, valueX, sy);
    ctx.direction = 'rtl';
    sy += bold ? 40 : 32;
  };
  line('الإجمالي قبل الضريبة', money(t.sub));
  if (t.disc > 0) line(`الخصم (${state.discount}%)`, '-' + money(t.disc));
  if (!state.exempt) line(`ضريبة القيمة المضافة (${state.vat}%)`, money(t.vatVal));
  else line('معفاة من الضريبة', '0.00');
  ctx.strokeStyle = '#d1d5db'; ctx.beginPath(); ctx.moveTo(labelX - 260, sy - 16); ctx.lineTo(labelX, sy - 16); ctx.stroke();
  line('المستحق', money(t.total), true);

  // ملاحظات
  if (state.meta.notes) {
    ctx.fillStyle = '#6b7280';
    ctx.font = '17px "SF Arabic", Tahoma, Arial';
    ctx.textAlign = 'right';
    wrap(ctx, state.meta.notes, M, H - 150, W - M * 2, 24);
  }

  // فوتر
  ctx.fillStyle = '#9ca3af';
  ctx.font = '15px "SF Arabic", Tahoma, Arial';
  ctx.textAlign = 'center';
  ctx.fillText('Designed by Mohamed Elaidy · 01099606525', W / 2, H - 46);
}

function wrap(ctx, text, x, y, maxW, lh) {
  const words = String(text).split(/\s+/);
  let line = '';
  let yy = y;
  words.forEach((w) => {
    const test = line ? line + ' ' + w : w;
    if (ctx.measureText(test).width > maxW) {
      ctx.fillText(line, x + maxW, yy);
      yy += lh; line = w;
    } else line = test;
  });
  if (line) ctx.fillText(line, x + maxW, yy);
}

/* ---------- PDF ---------- */
function jpegBytes() {
  return new Promise((res) => {
    cv.toBlob(async (b) => res(new Uint8Array(await b.arrayBuffer())), 'image/jpeg', 0.94);
  });
}

function buildPdf(jpeg) {
  const enc = new TextEncoder();
  const pw = 595.28, ph = 841.89;
  const chunks = [];
  const offsets = [];
  let len = 0;
  const push = (u8) => { chunks.push(u8); len += u8.length; };
  const pushStr = (s) => push(enc.encode(s));
  pushStr('%PDF-1.4\n');
  const obj = (n, body) => { offsets[n] = len; pushStr(`${n} 0 obj\n${body}\nendobj\n`); };
  obj(1, '<< /Type /Catalog /Pages 2 0 R >>');
  obj(2, '<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
  obj(3, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pw} ${ph}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>`);
  // object 4 (image) needs a stream with binary data
  offsets[4] = len;
  pushStr(`4 0 obj\n<< /Type /XObject /Subtype /Image /Width ${W} /Height ${H} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>\nstream\n`);
  push(jpeg);
  pushStr('\nendstream\nendobj\n');
  const content = `q\n${pw} 0 0 ${ph} 0 0 cm\n/Im0 Do\nQ\n`;
  obj(5, `<< /Length ${content.length} >>\nstream\n${content}endstream`);
  const xrefPos = len;
  let xref = 'xref\n0 6\n0000000000 65535 f \n';
  for (let i = 1; i <= 5; i++) xref += String(offsets[i]).padStart(10, '0') + ' 00000 n \n';
  pushStr(xref);
  pushStr(`trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF\n`);
  const out = new Uint8Array(len);
  let p = 0;
  chunks.forEach((c) => { out.set(c, p); p += c.length; });
  return out;
}

function download(blob, name) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

/* ---------- الواجهة ---------- */
function bindInputs() {
  const map = [
    ['sellerName', 'seller', 'name'], ['sellerAddr', 'seller', 'addr'], ['sellerTax', 'seller', 'tax'], ['sellerPhone', 'seller', 'phone'],
    ['buyerName', 'buyer', 'name'], ['buyerAddr', 'buyer', 'addr'], ['buyerTax', 'buyer', 'tax']
  ];
  map.forEach(([id, grp, key]) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.value = state[grp][key] || '';
    el.addEventListener('input', () => { state[grp][key] = el.value; save(); drawSheet(); });
  });
  const metaMap = [['invNum', 'num'], ['invDate', 'date'], ['invDue', 'due'], ['invNotes', 'notes']];
  metaMap.forEach(([id, key]) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.value = state.meta[key] || '';
    el.addEventListener('input', () => { state.meta[key] = el.value; save(); drawSheet(); });
  });
  const disc = $('#disc');
  if (disc) { disc.value = state.discount; disc.addEventListener('input', () => { state.discount = Number(disc.value) || 0; drawSheet(); save(); }); }
  const vat = $('#vat');
  if (vat) { vat.value = state.vat; vat.addEventListener('input', () => { state.vat = Number(vat.value) || 0; drawSheet(); save(); }); }
  const ex = $('#exempt');
  if (ex) { ex.checked = state.exempt; ex.addEventListener('change', () => { state.exempt = ex.checked; drawSheet(); save(); }); }
}

function renderItems() {
  const box = $('#items');
  if (!box) return;
  box.innerHTML = '';
  state.items.forEach((it, i) => {
    const row = document.createElement('div');
    row.className = 'item';
    row.innerHTML = `
      <input class="d" placeholder="وصف البند" value="${escapeHtml(it.desc)}">
      <input class="q" type="number" min="0" step="1" value="${it.qty}">
      <input class="p" type="number" min="0" step="0.01" value="${it.price}">
      <span class="lt">${money((Number(it.qty) || 0) * (Number(it.price) || 0))}</span>
      <button class="rm" title="حذف">✕</button>`;
    row.querySelector('.d').addEventListener('input', (e) => { it.desc = e.target.value; drawSheet(); });
    row.querySelector('.q').addEventListener('input', (e) => {
      it.qty = Number(e.target.value) || 0;
      row.querySelector('.lt').textContent = money(it.qty * (Number(it.price) || 0));
      drawSheet();
    });
    row.querySelector('.p').addEventListener('input', (e) => {
      it.price = Number(e.target.value) || 0;
      row.querySelector('.lt').textContent = money((Number(it.qty) || 0) * it.price);
      drawSheet();
    });
    row.querySelector('.rm').addEventListener('click', () => {
      state.items.splice(i, 1);
      if (!state.items.length) state.items.push({ desc: '', qty: 1, price: 0 });
      renderItems(); drawSheet();
    });
    box.appendChild(row);
  });
}

function escapeHtml(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

$('#addItem')?.addEventListener('click', () => {
  state.items.push({ desc: '', qty: 1, price: 0 });
  renderItems(); drawSheet();
});

$('#pdfBtn')?.addEventListener('click', async () => {
  drawSheet();
  const jpg = await jpegBytes();
  const pdf = buildPdf(jpg);
  download(new Blob([pdf], { type: 'application/pdf' }), `فاتورة-${state.meta.num || 'invoice'}.pdf`);
  // الترقيم بيتقدم بعد ما تتصدّر فاتورة فعلية
  try {
    const seq = Number(localStorage.getItem('inv-seq') || '0') + 1;
    localStorage.setItem('inv-seq', String(seq));
  } catch (_) {}
});

$('#pngBtn')?.addEventListener('click', () => {
  drawSheet();
  cv.toBlob((b) => download(b, `فاتورة-${state.meta.num || 'invoice'}.png`), 'image/png');
});

load();
bindInputs();
renderItems();
drawSheet();

fetch('version.json', { cache: 'no-store' }).then((r) => r.json()).then((v) => {
  const d = v.downloads || {};
  const map = { dlMacIntel: d.mac_intel, dlMacArm: d.mac_arm, dlWin: d.windows };
  Object.entries(map).forEach(([id, href]) => {
    const el = document.getElementById(id);
    if (!el) return;
    if (href) el.href = href; else el.hidden = true;
  });
}).catch(() => {});
