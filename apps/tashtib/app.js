'use strict';
var KEY = 'tashtib.v1';
var $ = function (id) { return document.getElementById(id); };
var T = {
  ar: {
    name: 'تشطيب', tag: 'كميات الدهان والسيراميك والأسمنت قبل ما تشتري', upd: 'التحديثات', theme: 'الوضع',
    rooms: 'الأوضة والسقف', addRoom: '+ أوضة', cName: 'الاسم', cL: 'الطول (م)', cW: 'العرض (م)', cH: 'الارتفاع (م)',
    roomsHint: 'اكتب مقاسات الأوضة بالمتر. الارتفاع من الأرض للسقف. بنشيل باب (٢ م²) وشباك (١.٥ م²) من إجمالي الحوائط، وتقدر تعدّل الأرقام دي في المعدلات.',
    rates: 'المعدلات (عدّلها على مزاجك)', reset: 'رجّع الأصلي',
    rCov: 'تغطية الدهان (م²/لتر)', rCoats: 'عدد الأوجه', rDoor: 'خصم الباب (م²)', rWin: 'خصم الشباك (م²)',
    rTile: 'مقاس السيراميك (سم)', rWaste: 'نسبة الهالك %', rTileBox: 'م² في الكرتونة', rCem: 'أسمنت لكل م² (شيكارة)',
    rSand: 'رمل لكل م² (م³)', rDoorsN: 'عدد الأبواب', rWinsN: 'عدد الشبابيك',
    pPaint: 'سعر لتر الدهان', pTile: 'سعر كرتونة السيراميك', pCem: 'سعر شيكارة الأسمنت', pSand: 'سعر متر الرمل',
    out: 'النتيجة', copy: 'انسخ القايمة',
    outHint: 'الحساب تقريبي وبيعتمد على المعدلات اللي فوق. خلي البائع يأكد الكمية النهائية، واطلب زيادة صغيرة أحسن من نقص.',
    room: 'أوضة', wall: 'مساحة الحوائط', floor: 'مساحة الأرضية', roomsN: 'عدد الأوض', painted: 'بعد خصم الأبواب والشبابيك',
    paint: 'دهان', liter: 'لتر', tiles: 'سيراميك', box: 'كرتونة', cement: 'أسمنت', bag: 'شيكارة', sand: 'رمل', m3: 'متر مكعب',
    total: 'الإجمالي التقديري', noPrice: 'اكتب أسعار لو عايز الإجمالي بالفلوس', copied: 'اتنسخت القايمة',
    copyFail: 'مقدرتش أنسخ، جرّب تختار النص بإيدك'
  },
  en: {
    name: 'Tashtib', tag: 'Paint, tile and cement quantities before you buy', upd: 'Updates', theme: 'Theme',
    rooms: 'Rooms and ceiling', addRoom: '+ Room', cName: 'Name', cL: 'Length (m)', cW: 'Width (m)', cH: 'Height (m)',
    roomsHint: 'Enter room sizes in metres. Height is floor to ceiling. One door (2 m2) and one window (1.5 m2) are deducted from total walls; adjust in Rates.',
    rates: 'Rates (edit freely)', reset: 'Reset',
    rCov: 'Paint coverage (m2/L)', rCoats: 'Coats', rDoor: 'Door deduction (m2)', rWin: 'Window deduction (m2)',
    rTile: 'Tile size (cm)', rWaste: 'Waste %', rTileBox: 'm2 per box', rCem: 'Cement bags per m2',
    rSand: 'Sand m3 per m2', rDoorsN: 'Doors', rWinsN: 'Windows',
    pPaint: 'Paint price per litre', pTile: 'Tile price per box', pCem: 'Cement bag price', pSand: 'Sand price per m3',
    out: 'Result', copy: 'Copy list',
    outHint: 'Approximate, based on the rates above. Let the seller confirm final quantities, and buy a little extra rather than short.',
    room: 'Room', wall: 'Wall area', floor: 'Floor area', roomsN: 'Rooms', painted: 'after door and window deduction',
    paint: 'Paint', liter: 'L', tiles: 'Tiles', box: 'box', cement: 'Cement', bag: 'bag', sand: 'Sand', m3: 'm3',
    total: 'Estimated total', noPrice: 'Add prices to see the money total', copied: 'List copied',
    copyFail: 'Could not copy, select the text manually'
  }
};
var lang = 'ar'; try { lang = localStorage.getItem('tashtib.ui') || 'ar'; } catch (e) {}
var DEF = { cov: 10, coats: 2, door: 2, win: 1.5, tile: 60, waste: 10, tileBox: 1.44, cem: 0.2, sand: 0.04, doorsN: 1, winsN: 1 };
var S = { rooms: [{ n: '', L: 4, W: 3.5, H: 2.8 }], rates: {}, prices: { paint: 0, tile: 0, cem: 0, sand: 0 } };
function load() {
  try { var j = JSON.parse(localStorage.getItem(KEY) || 'null'); if (j && Array.isArray(j.rooms) && j.rooms.length) S = j; } catch (e) {}
  S.rates = Object.assign({}, DEF, S.rates || {});
  S.prices = Object.assign({ paint: 0, tile: 0, cem: 0, sand: 0 }, S.prices || {});
}
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
function L(k) { return (T[lang] && T[lang][k]) || T.ar[k] || k; }
function num(v) { var n = parseFloat(String(v).replace(',', '.')); return isFinite(n) && n > 0 ? n : 0; }
function fmt(n, d) { if (!isFinite(n)) n = 0; return n.toFixed(d == null ? 1 : d).replace(/\.0+$/, ''); }

function compute() {
  var r = S.rates, walls = 0, floor = 0;
  S.rooms.forEach(function (x) { var a = num(x.L), b = num(x.W), h = num(x.H); walls += 2 * (a + b) * h; floor += a * b; });
  var ded = num(r.doorsN) * num(r.door) + num(r.winsN) * num(r.win);
  var paintArea = Math.max(0, walls - ded);
  var litres = Math.ceil(paintArea * num(r.coats) / Math.max(1, num(r.cov)));
  var tileArea = floor * (1 + num(r.waste) / 100);
  var boxes = Math.ceil(tileArea / Math.max(0.1, num(r.tileBox)));
  var bags = Math.ceil(floor * num(r.cem));
  var sand = Math.round(floor * num(r.sand) * 10) / 10;
  var p = S.prices;
  var cost = litres * num(p.paint) + boxes * num(p.tile) + bags * num(p.cem) + sand * num(p.sand);
  return { walls: walls, ded: ded, paintArea: paintArea, floor: floor, litres: litres, boxes: boxes, bags: bags, sand: sand, cost: cost };
}

function paintStatic() {
  document.documentElement.lang = lang; document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  document.querySelectorAll('[data-i18n]').forEach(function (el) { el.textContent = L(el.getAttribute('data-i18n')); });
  $('langBtn').textContent = lang === 'ar' ? 'EN' : 'عربي';
  document.title = lang === 'ar' ? 'تشطيب — حاسبة كميات الدهان والسيراميك والأسمنت' : 'Tashtib — paint, tile and cement quantity calculator';
}
function paintRooms() {
  var box = $('roomList'); box.innerHTML = '';
  S.rooms.forEach(function (rm, i) {
    var row = document.createElement('div'); row.className = 'row';
    [['n', 'text'], ['L', 'number'], ['W', 'number'], ['H', 'number']].forEach(function (f) {
      var inp = document.createElement('input');
      inp.type = f[1]; inp.step = f[1] === 'number' ? '0.1' : '';
      inp.value = rm[f[0]] == null ? '' : rm[f[0]];
      inp.placeholder = f[0] === 'n' ? L('room') + ' ' + (i + 1) : '';
      inp.oninput = function () { S.rooms[i][f[0]] = inp.value; save(); paintOut(); };
      row.appendChild(inp);
    });
    var del = document.createElement('button');
    del.className = 'del'; del.type = 'button'; del.textContent = '×'; del.title = '×';
    del.onclick = function () { if (S.rooms.length > 1) { S.rooms.splice(i, 1); save(); paintRooms(); paintOut(); } };
    row.appendChild(del); box.appendChild(row);
  });
}
function paintRates() {
  var map = [['rCov', 'cov'], ['rCoats', 'coats'], ['rDoor', 'door'], ['rWin', 'win'], ['rTile', 'tile'], ['rWaste', 'waste'],
    ['rTileBox', 'tileBox'], ['rCem', 'cem'], ['rSand', 'sand'], ['rDoorsN', 'doorsN'], ['rWinsN', 'winsN']];
  map.forEach(function (m) {
    var el = $(m[0]); el.value = S.rates[m[1]];
    el.oninput = function () { S.rates[m[1]] = el.value; save(); paintOut(); };
  });
  [['pPaint', 'paint'], ['pTile', 'tile'], ['pCem', 'cem'], ['pSand', 'sand']].forEach(function (m) {
    var el = $(m[0]); el.value = S.prices[m[1]] || 0;
    el.oninput = function () { S.prices[m[1]] = el.value; save(); paintOut(); };
  });
}
function paintOut() {
  var c = compute();
  var stats = [
    [fmt(c.walls, 1) + ' م²', L('wall')],
    [fmt(c.floor, 1) + ' م²', L('floor')],
    [fmt(c.paintArea, 1) + ' م²', L('painted')],
    [String(S.rooms.length), L('roomsN')]
  ];
  if (lang === 'en') { stats[0][0] = fmt(c.walls, 1) + ' m2'; stats[1][0] = fmt(c.floor, 1) + ' m2'; stats[2][0] = fmt(c.paintArea, 1) + ' m2'; }
  var sb = $('stats'); sb.innerHTML = '';
  stats.forEach(function (s) {
    var d = document.createElement('div'); d.className = 'stat';
    var b = document.createElement('b'); b.textContent = s[0];
    var sp = document.createElement('span'); sp.textContent = s[1];
    d.append(b, sp); sb.appendChild(d);
  });
  var items = [
    [L('paint'), c.litres + ' ' + L('liter'), c.litres * num(S.prices.paint)],
    [L('tiles'), c.boxes + ' ' + L('box'), c.boxes * num(S.prices.tile)],
    [L('cement'), c.bags + ' ' + L('bag'), c.bags * num(S.prices.cem)],
    [L('sand'), fmt(c.sand, 1) + ' ' + L('m3'), c.sand * num(S.prices.sand)]
  ];
  var ul = $('shop'); ul.innerHTML = '';
  items.forEach(function (it) {
    var li = document.createElement('li');
    var a = document.createElement('span'); a.textContent = it[0];
    var b = document.createElement('span'); b.className = 'q'; b.textContent = it[1];
    var cst = document.createElement('span'); cst.className = 'c'; cst.textContent = it[2] > 0 ? '≈ ' + Math.round(it[2]) + ' ج.م' : '';
    li.append(a, b, cst); ul.appendChild(li);
  });
  var tot = $('total');
  tot.textContent = '';
  var l1 = document.createElement('span'); l1.textContent = L('total');
  var l2 = document.createElement('span');
  l2.textContent = c.cost > 0 ? '≈ ' + Math.round(c.cost).toLocaleString('en-US') + ' ج.م' : L('noPrice');
  tot.append(l1, l2);
}
function copyList() {
  var c = compute();
  var lines = [L('name') + ' — ' + new Date().toLocaleDateString('ar-EG'),
    L('paint') + ': ' + c.litres + ' ' + L('liter'),
    L('tiles') + ': ' + c.boxes + ' ' + L('box'),
    L('cement') + ': ' + c.bags + ' ' + L('bag'),
    L('sand') + ': ' + fmt(c.sand, 1) + ' ' + L('m3')];
  var txt = lines.join('\n');
  var done = function () { flash(L('copied')); };
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(done, function () { flash(L('copyFail')); });
  else { var ta = document.createElement('textarea'); ta.value = txt; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); done(); } catch (e) { flash(L('copyFail')); } ta.remove(); }
}
function flash(msg) { var t = $('updTxt'); $('updBar').hidden = false; t.textContent = msg; setTimeout(function () { $('updBar').hidden = true; }, 2200); }
function init() {
  load(); paintStatic(); paintRooms(); paintRates(); paintOut();
  $('addRoom').onclick = function () { S.rooms.push({ n: '', L: 4, W: 3, H: 2.8 }); save(); paintRooms(); paintOut(); };
  $('resetRates').onclick = function () { S.rates = Object.assign({}, DEF); save(); paintRates(); paintOut(); };
  $('copyBtn').onclick = copyList;
  $('langBtn').onclick = function () { lang = lang === 'ar' ? 'en' : 'ar'; try { localStorage.setItem('tashtib.ui', lang); } catch (e) {} paintStatic(); paintRooms(); paintOut(); };
  $('themeBtn').onclick = function () {
    var t = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = t; try { localStorage.setItem('tashtib.theme', t); } catch (e) {}
  };
}
init();
