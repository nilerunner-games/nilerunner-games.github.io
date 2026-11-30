/* ضاغط الصور — كل الضغط بيحصل على جهاز المستخدم بالـ canvas، مفيش أي رفع للسيرفر. */
'use strict';

const $ = (s) => document.querySelector(s);
const listEl = $('#list');
const picker = $('#picker');
const dropEl = $('#drop');
const runBtn = $('#runBtn');
const zipBtn = $('#zipBtn');
const clearBtn = $('#clearBtn');
const totalEl = $('#total');

const state = { items: [], busy: false };

function fmtSize(bytes) {
  if (bytes < 1024) return bytes + ' بايت';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(0) + ' ك.ب';
  return (bytes / 1048576).toFixed(2) + ' م.ب';
}

function extFor(mime) {
  if (mime === 'image/webp') return 'webp';
  if (mime === 'image/png') return 'png';
  return 'jpg';
}

function outName(name, mime) {
  const base = name.replace(/\.[^.]+$/, '');
  return base + '-مضغوط.' + extFor(mime);
}

function opts() {
  return {
    format: $('#fmt').value,
    mode: $('#mode').value,
    quality: Number($('#q').value) / 100,
    targetKB: Math.max(20, Number($('#kb').value) || 300),
    maxDim: Number($('#dim').value) || 0
  };
}

async function loadBitmap(file) {
  if ('createImageBitmap' in window) {
    try { return await createImageBitmap(file, { imageOrientation: 'from-image' }); } catch (_) {}
    try { return await createImageBitmap(file); } catch (_) {}
  }
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    await new Promise((res, rej) => { img.onload = res; img.onerror = rej; img.src = url; });
    return img;
  } finally { setTimeout(() => URL.revokeObjectURL(url), 4000); }
}

function fit(w, h, maxDim) {
  if (!maxDim || (w <= maxDim && h <= maxDim)) return { w, h };
  const r = Math.min(maxDim / w, maxDim / h);
  return { w: Math.max(1, Math.round(w * r)), h: Math.max(1, Math.round(h * r)) };
}

function draw(bmp, w, h, format) {
  const canvas = document.createElement('canvas');
  canvas.width = w; canvas.height = h;
  const ctx = canvas.getContext('2d', { alpha: format === 'image/png' });
  if (format !== 'image/png') {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, w, h);
  }
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(bmp, 0, 0, w, h);
  return canvas;
}

function toBlob(canvas, format, quality) {
  return new Promise((res) => canvas.toBlob((b) => res(b), format, quality));
}

/* ضغط بجودة معينة، ولو الهدف حجم معين بندوّر على أعلى جودة تحققه */
async function compress(item, o) {
  const bmp = await loadBitmap(item.file);
  const srcW = bmp.width || bmp.naturalWidth;
  const srcH = bmp.height || bmp.naturalHeight;
  let { w, h } = fit(srcW, srcH, o.maxDim);
  const targetBytes = o.targetKB * 1024;

  let canvas = draw(bmp, w, h, o.format);

  if (o.mode === 'quality' || o.format === 'image/png') {
    let blob = await toBlob(canvas, o.format, o.mode === 'quality' ? o.quality : undefined);
    if (o.mode === 'target' && blob.size > targetBytes) {
      // PNG مالهاش جودة: نصغّر الأبعاد لحد ما نوصل للحجم
      for (let i = 0; i < 8 && blob.size > targetBytes; i++) {
        w = Math.max(1, Math.round(w * 0.85));
        h = Math.max(1, Math.round(h * 0.85));
        canvas = draw(bmp, w, h, o.format);
        blob = await toBlob(canvas, o.format, undefined);
      }
    }
    return { blob, w, h };
  }

  // target mode مع JPG/WebP: بحث ثنائي على الجودة
  let lo = 0.2, hi = 0.95, best = null;
  for (let i = 0; i < 7; i++) {
    const mid = (lo + hi) / 2;
    const blob = await toBlob(canvas, o.format, mid);
    if (blob.size <= targetBytes) { best = { blob, q: mid }; lo = mid; }
    else { hi = mid; }
  }
  if (!best) {
    // حتى أقل جودة مش كافية: نصغّر الأبعاد ثم نجرب تاني
    for (let k = 0; k < 6 && !best; k++) {
      w = Math.max(1, Math.round(w * 0.8));
      h = Math.max(1, Math.round(h * 0.8));
      canvas = draw(bmp, w, h, o.format);
      const blob = await toBlob(canvas, o.format, 0.6);
      if (blob.size <= targetBytes) best = { blob, q: 0.6 };
    }
  }
  if (!best) best = { blob: await toBlob(canvas, o.format, 0.4), q: 0.4 };
  return { blob: best.blob, w, h, quality: best.q };
}

function render() {
  listEl.innerHTML = '';
  state.items.forEach((item, idx) => {
    const li = document.createElement('li');
    li.className = 'item';
    const thumb = item.thumb || '';
    let meta;
    if (item.status === 'done') {
      const diff = item.file.size - item.out.size;
      const pct = item.file.size ? Math.round((diff / item.file.size) * 100) : 0;
      const saved = diff > 0
        ? `<span class="save">وفّرت ${pct}%</span>`
        : `<span class="bad">الأصل أصغر أصلاً</span>`;
      meta = `<span>${fmtSize(item.file.size)} ← <b>${fmtSize(item.out.size)}</b></span>${saved}<span>${item.outW}×${item.outH}</span>`;
    } else if (item.status === 'working') {
      meta = `<span>بيضغط…</span>`;
    } else if (item.status === 'error') {
      meta = `<span class="bad">مش قادر أقرا الصورة دي</span>`;
    } else {
      meta = `<span>${fmtSize(item.file.size)}</span><span>جاهزة للضغط</span>`;
    }
    const right = item.status === 'done'
      ? `<a class="dl" href="${item.url}" download="${item.outName}">نزّل</a>`
      : `<span class="dl" style="opacity:.5;cursor:default">—</span>`;
    li.innerHTML = `
      <img src="${thumb}" alt="">
      <div>
        <div class="nm">${escapeHtml(item.file.name)}</div>
        <div class="meta">${meta}</div>
        <div class="bar"><i style="width:${item.status === 'done' ? 100 : item.status === 'working' ? 55 : 0}%"></i></div>
      </div>
      ${right}`;
    listEl.appendChild(li);
  });
  const n = state.items.length;
  const done = state.items.filter((i) => i.status === 'done');
  const before = done.reduce((s, i) => s + i.file.size, 0);
  const after = done.reduce((s, i) => s + i.out.size, 0);
  totalEl.textContent = done.length
    ? `${done.length} من ${n} خلصوا · ${fmtSize(before)} ← ${fmtSize(after)}`
    : (n ? `${n} صورة جاهزة` : '');
  runBtn.disabled = !n || state.busy;
  zipBtn.disabled = !done.length || state.busy;
  clearBtn.disabled = !n || state.busy;
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

async function addFiles(files) {
  const imgs = Array.from(files).filter((f) => /^image\//.test(f.type));
  for (const file of imgs) {
    const item = { file, status: 'ready', thumb: '' };
    state.items.push(item);
    try {
      const bmp = await loadBitmap(file);
      const { w, h } = fit(bmp.width || bmp.naturalWidth, bmp.height || bmp.naturalHeight, 96);
      item.thumb = draw(bmp, w, h, 'image/jpeg').toDataURL('image/jpeg', 0.6);
    } catch (_) { item.thumb = 'icon-192.png'; }
  }
  render();
}

async function runAll() {
  if (state.busy) return;
  state.busy = true;
  const o = opts();
  render();
  for (const item of state.items) {
    if (item.status === 'done') continue;
    item.status = 'working';
    render();
    try {
      const { blob, w, h } = await compress(item, o);
      if (item.url) URL.revokeObjectURL(item.url);
      // لو الضغط طلع أكبر من الأصل، بنسلّم الأصل بدل ما نضلل المستخدم
      if (blob.size >= item.file.size && o.maxDim === 0) {
        item.out = item.file;
        item.outW = (await loadBitmap(item.file).then((b) => b.width)) || 0;
        item.outH = 0;
      } else {
        item.out = blob;
        item.outW = w; item.outH = h;
      }
      item.outName = outName(item.file.name, o.format);
      item.url = URL.createObjectURL(item.out);
      item.status = 'done';
    } catch (err) {
      item.status = 'error';
    }
    render();
  }
  state.busy = false;
  render();
}

/* ZIP بسيط (store) من غير أي مكتبة */
const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

function crc32(bytes) {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

async function makeZip(items) {
  const enc = new TextEncoder();
  const parts = [];
  const central = [];
  let offset = 0;
  for (const it of items) {
    const nameBytes = enc.encode(it.outName);
    const data = new Uint8Array(await it.out.arrayBuffer());
    const crc = crc32(data);
    const local = new Uint8Array(30 + nameBytes.length);
    const dv = new DataView(local.buffer);
    dv.setUint32(0, 0x04034b50, true);
    dv.setUint16(4, 20, true);
    dv.setUint16(6, 0x0800, true); // UTF-8 names
    dv.setUint16(8, 0, true); // store
    dv.setUint16(10, 0, true);
    dv.setUint16(12, 0, true);
    dv.setUint32(14, crc, true);
    dv.setUint32(18, data.length, true);
    dv.setUint32(22, data.length, true);
    dv.setUint16(26, nameBytes.length, true);
    dv.setUint16(28, 0, true);
    local.set(nameBytes, 30);
    parts.push(local, data);

    const cen = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(cen.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0x0800, true);
    cv.setUint16(10, 0, true);
    cv.setUint16(12, 0, true);
    cv.setUint16(14, 0, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, data.length, true);
    cv.setUint32(24, data.length, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint16(30, 0, true);
    cv.setUint16(32, 0, true);
    cv.setUint16(34, 0, true);
    cv.setUint16(36, 0, true);
    cv.setUint32(38, 0, true);
    cv.setUint32(42, offset, true);
    cen.set(nameBytes, 46);
    central.push(cen);
    offset += local.length + data.length;
  }
  const centralSize = central.reduce((s, c) => s + c.length, 0);
  const end = new Uint8Array(22);
  const ev = new DataView(end.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(8, items.length, true);
  ev.setUint16(10, items.length, true);
  ev.setUint32(12, centralSize, true);
  ev.setUint32(16, offset, true);
  return new Blob([...parts, ...central, end], { type: 'application/zip' });
}

function downloadBlob(blob, name) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

/* أحداث الواجهة */
$('#pickBtn').addEventListener('click', () => picker.click());
picker.addEventListener('change', async () => { await addFiles(picker.files); picker.value = ''; });

['dragenter', 'dragover'].forEach((ev) => dropEl.addEventListener(ev, (e) => {
  e.preventDefault(); dropEl.classList.add('hot');
}));
['dragleave', 'drop'].forEach((ev) => dropEl.addEventListener(ev, (e) => {
  e.preventDefault(); dropEl.classList.remove('hot');
}));
dropEl.addEventListener('drop', async (e) => {
  if (e.dataTransfer && e.dataTransfer.files) await addFiles(e.dataTransfer.files);
});
window.addEventListener('paste', async (e) => {
  const files = Array.from(e.clipboardData && e.clipboardData.files || []);
  if (files.length) await addFiles(files);
});

$('#mode').addEventListener('change', () => {
  const target = $('#mode').value === 'target';
  $('#kbField').hidden = !target;
  $('#qField').hidden = target;
});
$('#q').addEventListener('input', () => { $('#qVal').textContent = $('#q').value + '%'; });

runBtn.addEventListener('click', runAll);
clearBtn.addEventListener('click', () => {
  state.items.forEach((i) => i.url && URL.revokeObjectURL(i.url));
  state.items = [];
  render();
});
zipBtn.addEventListener('click', async () => {
  const done = state.items.filter((i) => i.status === 'done');
  if (!done.length) return;
  zipBtn.disabled = true;
  try {
    const blob = await makeZip(done);
    downloadBlob(blob, 'صور-مضغوطة.zip');
  } finally { zipBtn.disabled = false; }
});

/* روابط التحميل بتتحدّث من version.json */
fetch('version.json', { cache: 'no-store' }).then((r) => r.json()).then((v) => {
  const d = v.downloads || {};
  const map = { dlMacIntel: d.mac_intel, dlMacArm: d.mac_arm, dlWin: d.windows };
  Object.entries(map).forEach(([id, href]) => {
    const el = document.getElementById(id);
    if (!el) return;
    if (href) el.href = href; else el.hidden = true;
  });
}).catch(() => {});

render();
