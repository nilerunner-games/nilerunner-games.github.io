/* أدوات PDF — كل الحسابات جوه المتصفح باستخدام pdf-lib. */

const $ = (id) => document.getElementById(id);
const PDFLib = window.PDFLib;

let tab = 'merge';
let picked = [];           // { file, bytes }
let outputs = [];          // { name, blob }

const STATUS = {
  merge: 'بيتم الدمج…',
  split: 'بيتم التقسيم…',
  organize: 'بيتم الترتيب…',
  img2pdf: 'بيتم التحويل…',
  watermark: 'بيتم وضع العلامة…'
};

function setStatus(text) { $('status').textContent = text || ''; }

function parseRange(text, max) {
  const out = [];
  const parts = String(text || '').split(',');
  for (const raw of parts) {
    const part = raw.trim();
    if (!part) continue;
    const m = part.match(/^(\d+)\s*-\s*(\d+)$/);
    if (m) {
      let a = parseInt(m[1], 10);
      let b = parseInt(m[2], 10);
      if (a > b) { const t = a; a = b; b = t; }
      for (let i = a; i <= b; i++) if (i >= 1 && i <= max) out.push(i - 1);
    } else if (/^\d+$/.test(part)) {
      const n = parseInt(part, 10);
      if (n >= 1 && n <= max) out.push(n - 1);
    }
  }
  return Array.from(new Set(out));
}

function download(blob, name) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 8000);
}

function paintFiles() {
  const box = $('files');
  box.innerHTML = '';
  picked.forEach((item, i) => {
    const row = document.createElement('div');
    row.className = 'file-row';
    const size = item.file.size ? (item.file.size / 1048576).toFixed(2) + ' ميجا' : '';
    row.innerHTML = '<span class="idx"></span><span class="nm"></span><span class="sz"></span>' +
      '<button class="mini up" title="فوق">▲</button><button class="mini down" title="تحت">▼</button>' +
      '<button class="mini del" title="شيل">×</button>';
    row.querySelector('.idx').textContent = i + 1;
    row.querySelector('.nm').textContent = item.file.name;
    row.querySelector('.sz').textContent = size;
    row.querySelector('.up').addEventListener('click', () => move(i, -1));
    row.querySelector('.down').addEventListener('click', () => move(i, 1));
    row.querySelector('.del').addEventListener('click', () => { picked.splice(i, 1); paintFiles(); });
    box.appendChild(row);
  });
}

function move(i, dir) {
  const j = i + dir;
  if (j < 0 || j >= picked.length) return;
  const t = picked[i];
  picked[i] = picked[j];
  picked[j] = t;
  paintFiles();
}

async function addFiles(fileList) {
  const files = Array.from(fileList);
  for (const f of files) {
    const isPdf = f.type === 'application/pdf' || /\.pdf$/i.test(f.name);
    const isImg = /^image\/(jpeg|png|webp)$/.test(f.type);
    if (tab === 'img2pdf' ? !isImg : !isPdf) continue;
    const bytes = new Uint8Array(await f.arrayBuffer());
    picked.push({ file: f, bytes });
  }
  paintFiles();
  if (picked.length) setStatus(picked.length + ' ملف جاهز');
}

/* ------------------------------ operations ------------------------- */

async function doMerge() {
  if (picked.length < 2) throw new Error('اختار ملفين على الأقل للدمج');
  const out = await PDFLib.PDFDocument.create();
  for (const item of picked) {
    const src = await PDFLib.PDFDocument.load(item.bytes, { ignoreEncryption: true });
    const pages = await out.copyPages(src, src.getPageIndices());
    pages.forEach((p) => out.addPage(p));
  }
  const bytes = await out.save();
  return [{ name: 'مدموج.pdf', blob: new Blob([bytes], { type: 'application/pdf' }) }];
}

async function doSplit() {
  if (!picked.length) throw new Error('اختار ملف PDF الأول');
  const src = await PDFLib.PDFDocument.load(picked[0].bytes, { ignoreEncryption: true });
  const total = src.getPageCount();
  if ($('splitEach').checked) {
    const list = [];
    for (let i = 0; i < total; i++) {
      const doc = await PDFLib.PDFDocument.create();
      const [p] = await doc.copyPages(src, [i]);
      doc.addPage(p);
      const bytes = await doc.save();
      list.push({ name: 'صفحة-' + (i + 1) + '.pdf', blob: new Blob([bytes], { type: 'application/pdf' }) });
    }
    return list;
  }
  const idx = parseRange($('splitRange').value, total);
  if (!idx.length) throw new Error('اكتب نطاق صفحات صحيح، مثال 1-3,5');
  const doc = await PDFLib.PDFDocument.create();
  const pages = await doc.copyPages(src, idx);
  pages.forEach((p) => doc.addPage(p));
  const bytes = await doc.save();
  return [{ name: 'مقسّم.pdf', blob: new Blob([bytes], { type: 'application/pdf' }) }];
}

async function doOrganize() {
  if (!picked.length) throw new Error('اختار ملف PDF الأول');
  const src = await PDFLib.PDFDocument.load(picked[0].bytes, { ignoreEncryption: true });
  const total = src.getPageCount();
  const rangeText = $('orgRange').value.trim();
  const idx = rangeText ? parseRange(rangeText, total) : Array.from({ length: total }, (_, i) => i);
  const rotate = parseInt($('orgRotate').value, 10) || 0;
  const del = $('orgDelete').checked;

  let keep = idx;
  if (del) {
    keep = [];
    for (let i = 0; i < total; i++) if (!idx.includes(i)) keep.push(i);
  }
  if (!keep.length) throw new Error('مفيش صفحات هتفضل بعد الحذف');

  const doc = await PDFLib.PDFDocument.create();
  const pages = await doc.copyPages(src, keep);
  pages.forEach((p) => {
    if (rotate) p.setRotation(PDFLib.degrees((p.getRotation().angle + rotate) % 360));
    doc.addPage(p);
  });
  const bytes = await doc.save();
  return [{ name: del ? 'محذوف-صفحات.pdf' : 'مرتّب.pdf', blob: new Blob([bytes], { type: 'application/pdf' }) }];
}

async function doImg2Pdf() {
  const imgs = picked.filter((p) => /^image\//.test(p.file.type));
  if (!imgs.length) throw new Error('اختار صور JPG أو PNG');
  const doc = await PDFLib.PDFDocument.create();
  for (const item of imgs) {
    let img;
    if (item.file.type === 'image/png') img = await doc.embedPng(item.bytes);
    else img = await doc.embedJpg(item.bytes);
    const page = doc.addPage([img.width, img.height]);
    page.drawImage(img, { x: 0, y: 0, width: img.width, height: img.height });
  }
  const bytes = await doc.save();
  return [{ name: 'صور.pdf', blob: new Blob([bytes], { type: 'application/pdf' }) }];
}

async function doWatermark() {
  if (!picked.length) throw new Error('اختار ملف PDF الأول');
  const text = $('wmText').value.trim();
  if (!text) throw new Error('اكتب نص العلامة المائية');
  const opacity = parseInt($('wmOpacity').value, 10) / 100;
  const size = parseInt($('wmSize').value, 10);
  const src = await PDFLib.PDFDocument.load(picked[0].bytes, { ignoreEncryption: true });
  const font = await src.embedFont(PDFLib.StandardFonts.HelveticaBold);
  src.getPages().forEach((page) => {
    const { width, height } = page.getSize();
    const textWidth = font.widthOfTextAtSize(text, size);
    page.drawText(text, {
      x: Math.max(10, (width - textWidth) / 2),
      y: height / 2,
      size,
      font,
      opacity,
      rotate: PDFLib.degrees(35),
      color: PDFLib.rgb(0.55, 0.55, 0.6)
    });
  });
  const bytes = await src.save();
  return [{ name: 'بعلامة-مائية.pdf', blob: new Blob([bytes], { type: 'application/pdf' }) }];
}

const RUNNERS = { merge: doMerge, split: doSplit, organize: doOrganize, img2pdf: doImg2Pdf, watermark: doWatermark };

async function run() {
  setStatus(STATUS[tab]);
  $('run').disabled = true;
  try {
    const list = await RUNNERS[tab]();
    outputs = list;
    const box = $('resList');
    box.innerHTML = '';
    list.forEach((o) => {
      const row = document.createElement('div');
      row.className = 'res-row';
      row.innerHTML = '<span class="nm"></span><button class="go small">نزّل</button>';
      row.querySelector('.nm').textContent = o.name;
      row.querySelector('button').addEventListener('click', () => download(o.blob, o.name));
      box.appendChild(row);
    });
    $('result').hidden = false;
    setStatus('خلص ✓');
    if (list.length === 1) download(list[0].blob, list[0].name);
  } catch (err) {
    setStatus('مشكلة: ' + (err && err.message ? err.message : 'حاول تاني'));
  } finally {
    $('run').disabled = false;
  }
}

/* ------------------------------ wiring ----------------------------- */

const OPTS = { merge: 'optsMerge', split: 'optsSplit', organize: 'optsOrganize', img2pdf: 'optsImg', watermark: 'optsWm' };

function paintTab() {
  document.querySelectorAll('.tab').forEach((b) => b.classList.toggle('on', b.dataset.tab === tab));
  Object.keys(OPTS).forEach((k) => { $(OPTS[k]).hidden = k !== tab; });
  $('fileInput').accept = tab === 'img2pdf' ? 'image/jpeg,image/png' : 'application/pdf';
  const needsMulti = tab === 'merge' || tab === 'img2pdf';
  $('fileInput').multiple = needsMulti;
  setStatus('');
}

document.querySelectorAll('.tab').forEach((b) => {
  b.addEventListener('click', () => {
    tab = b.dataset.tab;
    picked = [];
    outputs = [];
    paintFiles();
    $('result').hidden = true;
    paintTab();
  });
});

$('fileInput').addEventListener('change', (e) => addFiles(e.target.files));
$('drop').addEventListener('dragover', (e) => { e.preventDefault(); $('drop').classList.add('over'); });
$('drop').addEventListener('dragleave', () => $('drop').classList.remove('over'));
$('drop').addEventListener('drop', (e) => {
  e.preventDefault();
  $('drop').classList.remove('over');
  addFiles(e.dataTransfer.files);
});
$('run').addEventListener('click', run);
$('clear').addEventListener('click', () => {
  picked = []; outputs = [];
  paintFiles();
  $('result').hidden = true;
  setStatus('');
});

paintTab();

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}
