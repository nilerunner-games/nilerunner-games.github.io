/* مولّد أكواد QR — التوليد كله على جهاز المستخدم، مفيش أي بيانات بتطلع لأي سيرفر. */
'use strict';

const $ = (s) => document.querySelector(s);
const cv = $('#cv');
const hint = $('#hint');
const warn = $('#warn');

let type = 'text';

/* المكتبة بتكتب Latin-1 افتراضياً — بنخليها UTF-8 عشان العربي يطلع صح */
if (window.qrcode && window.qrcode.stringToBytesFuncs && window.qrcode.stringToBytesFuncs['UTF-8']) {
  window.qrcode.stringToBytes = window.qrcode.stringToBytesFuncs['UTF-8'];
}

function payload() {
  if (type === 'wifi') {
    const ssid = $('#ssid').value.trim();
    if (!ssid) return '';
    const enc = $('#enc').value;
    const pass = enc === 'nopass' ? '' : $('#pass').value;
    const hidden = $('#hidden').value;
    const esc = (v) => String(v).replace(/([\\;,":])/g, '\\$1');
    return `WIFI:T:${enc};S:${esc(ssid)};${enc === 'nopass' ? '' : `P:${esc(pass)};`}${hidden === 'true' ? 'H:true;' : ''};`;
  }
  if (type === 'card') {
    const name = $('#cname').value.trim();
    const phone = $('#cphone').value.trim();
    const email = $('#cemail').value.trim();
    const org = $('#corg').value.trim();
    if (!name && !phone && !email) return '';
    const lines = ['BEGIN:VCARD', 'VERSION:3.0', `FN:${name}`, org ? `ORG:${org}` : '', phone ? `TEL;TYPE=CELL:${phone}` : '',
      email ? `EMAIL:${email}` : '', 'END:VCARD'];
    return lines.filter(Boolean).join('\n');
  }
  return $('#txt').value;
}

function makeQr(text, ecc) {
  const q = window.qrcode(0, ecc); // 0 = اختار النسخة تلقائياً
  q.addData(text, 'Byte');
  q.make();
  return q;
}

function paint(q) {
  const size = Number($('#size').value);
  const fg = $('#fg').value;
  const bg = $('#bg').value;
  const n = q.getModuleCount();
  const quiet = 4; // الهامش الأبيض المطلوب في المعيار
  const cell = Math.max(1, Math.floor(size / (n + quiet * 2)));
  const total = (n + quiet * 2) * cell;
  cv.width = total; cv.height = total;
  const ctx = cv.getContext('2d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, total, total);
  ctx.fillStyle = fg;
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (q.isDark(r, c)) ctx.fillRect((c + quiet) * cell, (r + quiet) * cell, cell, cell);
    }
  }
  return { modules: n, px: total };
}

function svg(q) {
  const fg = $('#fg').value, bg = $('#bg').value;
  const n = q.getModuleCount(), quiet = 4, total = n + quiet * 2;
  let path = '';
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
    if (q.isDark(r, c)) path += `M${c + quiet} ${r + quiet}h1v1h-1z`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" width="1024" height="1024" shape-rendering="crispEdges"><rect width="${total}" height="${total}" fill="${bg}"/><path d="${path}" fill="${fg}"/></svg>`;
}

let current = null;

function update() {
  const text = payload();
  warn.hidden = true;
  if (!text) {
    const ctx = cv.getContext('2d');
    cv.width = 512; cv.height = 512;
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, 512, 512);
    ctx.fillStyle = '#93a4c3'; ctx.font = '22px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('اكتب المحتوى عشان يظهر الكود', 256, 260);
    hint.textContent = '';
    current = null;
    return;
  }
  try {
    const q = makeQr(text, $('#ecc').value);
    const info = paint(q);
    current = q;
    hint.textContent = `${info.modules}×${info.modules} خلية · ${info.px} بكسل`;
  } catch (err) {
    warn.hidden = false;
    hint.textContent = '';
    current = null;
  }
}

function download(blob, name) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

$('#pngBtn').addEventListener('click', () => {
  if (!current) { update(); if (!current) return; }
  cv.toBlob((b) => download(b, 'qr-code.png'), 'image/png');
});

$('#svgBtn').addEventListener('click', () => {
  if (!current) { update(); if (!current) return; }
  download(new Blob([svg(current)], { type: 'image/svg+xml' }), 'qr-code.svg');
});

$('#copyBtn').addEventListener('click', async () => {
  if (!current) return;
  try {
    const blob = await new Promise((r) => cv.toBlob(r, 'image/png'));
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
    $('#copyBtn').textContent = 'اتنسخت ✓';
    setTimeout(() => { $('#copyBtn').textContent = 'انسخ الصورة'; }, 1600);
  } catch (_) {
    $('#copyBtn').textContent = 'النسخ مش مدعوم هنا';
    setTimeout(() => { $('#copyBtn').textContent = 'انسخ الصورة'; }, 1800);
  }
});

document.querySelectorAll('.tab').forEach((t) => t.addEventListener('click', () => {
  type = t.dataset.t;
  document.querySelectorAll('.tab').forEach((x) => x.classList.toggle('on', x === t));
  ['text', 'wifi', 'card'].forEach((k) => { document.getElementById('pane-' + k).hidden = k !== type; });
  update();
}));

['txt', 'ssid', 'pass', 'enc', 'hidden', 'cname', 'cphone', 'cemail', 'corg', 'ecc', 'size', 'fg', 'bg'].forEach((id) => {
  const el = document.getElementById(id);
  el.addEventListener('input', update);
  el.addEventListener('change', update);
});

/* روابط التحميل من version.json */
fetch('version.json', { cache: 'no-store' }).then((r) => r.json()).then((v) => {
  const d = v.downloads || {};
  const map = { dlMacIntel: d.mac_intel, dlMacArm: d.mac_arm, dlWin: d.windows };
  Object.entries(map).forEach(([id, href]) => {
    const el = document.getElementById(id);
    if (!el) return;
    if (href) el.href = href; else el.hidden = true;
  });
}).catch(() => {});

update();
