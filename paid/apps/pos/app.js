/* كاشير — نقطة بيع وإدارة متجر. كل البيانات على الجهاز، وشغل كامل بدون إنترنت. */
(function () {
  const ICON = (n) => '<svg class="ic" aria-hidden="true"><use href="#i-' + n + '"/></svg>';
  'use strict';
  const KEY = 'pos.db.v1';
  const PRODUCT_ID = 'pos-cashier';
  const LICENSE_PUBKEY_DER = 'MCowBQYDK2VwAyEA+tnXYMLPiKGfEb85Qu0mLeKdnwWZHOxh3LmiwUCnRDw=';
  const TRIAL_INVOICES = 50;
  const TRIAL_PRODUCTS = 20;

  const DEF = {
    products: [],
    invoices: [],
    tables: [],
    seq: 1,
    settings: {
      shopName: '', shopPhone: '', shopAddr: '', currency: 'ج.م', receiptFoot: 'شكراً لزيارتكم',
      taxOn: false, taxRate: 14, taxInclusive: false, lang: 'ar'
    },
    license: { name: '', code: '', active: false }
  };

  let DB = load();
  let view = 'pos';
  let cart = [];
  let activeTable = null;
  let lang = DB.settings.lang || 'ar';

  const $ = (id) => document.getElementById(id);
  const uid = () => 'x' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const todayISO = () => new Date().toISOString().slice(0, 10);
  const num = (n) => Number(n) || 0;

  /* ------------------------------ الترجمة ------------------------------ */
  const T = {
    ar: {
      brandSub: 'نقطة بيع وإدارة متجر', licBtn: 'أدخل كود الترخيص', licDone: 'الترخيص مفعّل',
      trial: 'نسخة تجريبية — {i} من {n} فاتورة، أدخل الكود', trialBar: 'نسخة تجريبية — {i} من {n} فاتورة، أدخل الكود',
      enterCode: 'أدخل الكود', search: 'ابحث بالاسم أو الباركود…', allCats: 'كل الأقسام', invoice: 'الفاتورة',
      total: 'الإجمالي', tax: 'ضريبة', discount: 'خصم', due: 'المطلوب', paid: 'المدفوع', change: 'الباقي',
      hold: 'تعليق', cancel: 'إلغاء', payPrint: 'دفع وطبع', cash: 'كاش', card: 'كارت', wallet: 'محفظة', instapay: 'إنستاباي',
      products: 'المنتجات والمخزون', newProduct: '+ منتج', lowOnly: 'اللي قرب يخلص بس', invoices: 'الفواتير',
      tables: 'وضع المطعم — الطرابيزات', newTable: '+ طربيزة', reports: 'التقارير', settings: 'الإعدادات',
      tabPos: 'الكاشير', tabProducts: 'المنتجات', tabInvoices: 'الفواتير', tabTables: 'المطعم', tabReports: 'التقارير', tabSettings: 'الإعدادات',
      emptyCart: 'الفاتورة فاضية — اضغط على منتج.', noProducts: 'مفيش منتجات. ضيف منتجات من تاب «المنتجات».',
      saved: 'تم الحفظ', stock: 'المخزون', price: 'السعر', cost: 'التكلفة', name: 'الاسم', cat: 'القسم',
      today: 'النهارده', week: 'آخر 7 أيام', month: 'الشهر ده', all: 'الكل'
    },
    en: {
      brandSub: 'Point of sale & store manager', licBtn: 'Enter license code', licDone: 'Licensed',
      trial: 'Trial — {i} of {n} invoices, enter code', trialBar: 'Trial — {i} of {n} invoices, enter code',
      enterCode: 'Enter code', search: 'Search name or barcode…', allCats: 'All categories', invoice: 'Receipt',
      total: 'Total', tax: 'Tax', discount: 'Discount', due: 'Due', paid: 'Paid', change: 'Change',
      hold: 'Hold', cancel: 'Clear', payPrint: 'Pay & print', cash: 'Cash', card: 'Card', wallet: 'Wallet', instapay: 'InstaPay',
      products: 'Products & stock', newProduct: '+ Product', lowOnly: 'Low stock only', invoices: 'Invoices',
      tables: 'Restaurant mode — tables', newTable: '+ Table', reports: 'Reports', settings: 'Settings',
      tabPos: 'POS', tabProducts: 'Products', tabInvoices: 'Invoices', tabTables: 'Restaurant', tabReports: 'Reports', tabSettings: 'Settings',
      emptyCart: 'Cart is empty — tap a product.', noProducts: 'No products yet. Add some from Products.',
      saved: 'Saved', stock: 'Stock', price: 'Price', cost: 'Cost', name: 'Name', cat: 'Category',
      today: 'Today', week: 'Last 7 days', month: 'This month', all: 'All'
    }
  };
  const t = (k, vars) => {
    let s = (T[lang] && T[lang][k]) || T.ar[k] || k;
    if (vars) Object.keys(vars).forEach((v) => { s = s.replace('{' + v + '}', vars[v]); });
    return s;
  };

  /* ------------------------------ التخزين ------------------------------ */
  function load() {
    try {
      const raw = window.FZSecure ? window.FZSecure.read() : localStorage.getItem(KEY);
      if (!raw) return JSON.parse(JSON.stringify(DEF));
      const o = JSON.parse(raw);
      o.products = Array.isArray(o.products) ? o.products : [];
      o.invoices = Array.isArray(o.invoices) ? o.invoices : [];
      o.tables = Array.isArray(o.tables) ? o.tables : [];
      o.settings = Object.assign({}, DEF.settings, o.settings || {});
      o.license = Object.assign({}, DEF.license, o.license || {});
      o.seq = Number(o.seq) || 1;
      return o;
    } catch (e) { return JSON.parse(JSON.stringify(DEF)); }
  }
  function save() {
    try { if (window.FZSecure) return window.FZSecure.write(JSON.stringify(DB)); localStorage.setItem(KEY, JSON.stringify(DB)); }
    catch (e) { alert(lang === 'ar' ? 'مساحة التخزين خلصت — نزّل نسخة احتياطية وامسح بيانات قديمة.' : 'Storage full — download a backup and clear old data.'); }
  }

  /* ------------------------------ حسابات ------------------------------ */
  const money = (n) => (Math.round(num(n) * 100) / 100).toLocaleString(lang === 'ar' ? 'ar-EG' : 'en-US') + ' ' + (DB.settings.currency || 'ج.م');
  const fmtDT = (ts) => new Intl.DateTimeFormat(lang === 'ar' ? 'ar-EG' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date(ts));
  const fmtDate = (iso) => new Intl.DateTimeFormat(lang === 'ar' ? 'ar-EG' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(iso + 'T00:00:00'));

  const isLicensed = () => {
    const l = DB.license || {};
    if (!l.active) return false;
    if (l.expires && Date.now() > new Date(l.expires).getTime()) return false;
    return true;
  };
  const invCount = () => DB.invoices.length;

  function cartTotals() {
    const sub = cart.reduce((s, l) => s + l.price * l.qty, 0);
    const disc = Math.max(0, num($('cartDisc').value));
    const s = DB.settings;
    let tax = 0, base = Math.max(0, sub - disc);
    if (s.taxOn) {
      const rate = num(s.taxRate) / 100;
      if (s.taxInclusive) { tax = base - base / (1 + rate); }
      else { tax = base * rate; }
    }
    const due = s.taxInclusive ? base : base + tax;
    return { sub, disc, tax, due };
  }

  /* ------------------------------ الترخيص ------------------------------ */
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
      return { ok: false, reason: 'network', msg: lang === 'ar' ? 'مش قادر أوصل لسيرفر التفعيل — اتأكد من النت وجرّب تاني.' : 'Cannot reach the activation server — check your connection.' };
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
      return { ok: false, reason, msg: lang === 'ar' ? m[0] : m[1] };
    }
    const v = await verifyToken(res.token);
    if (!v.ok) {
      const bad = lang === 'ar' ? 'التوكن مش صحيح أو منتهي أو مش للجهاز ده.' : 'The token is invalid, expired, or for another device.';
      return { ok: false, reason: v.reason, msg: bad };
    }
    return { ok: true, name: v.name, expires: v.expires, token: res.token, plan: res.plan || v.plan };
  }

  function b64ToBytes(b64) { const bin = atob(b64); const out = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i); return out; }
  function b64urlToBytes(s) { s = String(s).replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; return b64ToBytes(s); }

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
    if (parts.length !== 2 || !parts[0] || !parts[1]) return { ok: false, reason: 'format', msg: lang === 'ar' ? 'صيغة الكود غير صحيحة — انسخه زي ما هو.' : 'Wrong code format.' };
    try {
      if (!(window.crypto && crypto.subtle)) return { ok: false, reason: 'nocrypto', msg: lang === 'ar' ? 'المتصفح ده مش بيدعم التحقق — استخدم نسخة البرنامج.' : 'This browser cannot verify codes — use the desktop app.' };
      const good = await edVerify(LICENSE_PUBKEY_DER, b64urlToBytes(parts[1]), new TextEncoder().encode(parts[0]));
      if (!good) return { ok: false, reason: 'signature', msg: lang === 'ar' ? 'الكود مش صحيح. راجع إنك نسخته كامل.' : 'Invalid code.' };
      const data = JSON.parse(new TextDecoder().decode(b64urlToBytes(parts[0])));
      if (data.p !== PRODUCT_ID) return { ok: false, reason: 'product', msg: lang === 'ar' ? 'الكود ده مش لبرنامج كاشير.' : 'This code is not for Kashed.' };
      if (data.e) {
        const expires = data.e * 1000;
        if (Date.now() > expires) return { ok: false, reason: 'expired', name: data.n, expires, msg: (lang === 'ar' ? 'الترخيص انتهى في ' : 'License expired on ') + new Date(expires).toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-GB') };
        return { ok: true, name: data.n || '', expires, msg: (lang === 'ar' ? 'تم تفعيل الترخيص لـ ' : 'Licensed to ') + (data.n || '') };
      }
      return { ok: true, name: data.n || '', expires: null, msg: (lang === 'ar' ? 'تم تفعيل الترخيص لـ ' : 'Licensed to ') + (data.n || '') };
    } catch (e) { return { ok: false, reason: 'error', msg: lang === 'ar' ? 'مش قادر أقرأ الكود.' : 'Cannot read the code.' }; }
  }

  function updateLicUI() {
    const ok = isLicensed();
    const bar = $('licBar');
    if (bar) bar.hidden = ok;
    const topBtn = $('licTopBtn');
    if (topBtn) {
      topBtn.classList.toggle('done', ok);
      $('licTopText').textContent = ok ? t('licDone') : t('licBtn');
    }
    const bt = $('licBarText');
    if (bt && !ok) bt.textContent = t('trialBar', { i: invCount(), n: TRIAL_INVOICES });
  }
  function openLicCard() {
    show('settings');
    const c = $('licCard'); if (c) c.scrollIntoView({ behavior: 'smooth', block: 'center' });
    const i = $('licCode'); if (i) setTimeout(() => i.focus({ preventScroll: true }), 260);
  }

  /* ------------------------------ التنقل ------------------------------ */
  function show(name) {
    view = name;
    document.querySelectorAll('.view').forEach((v) => v.classList.toggle('active', v.id === 'view-' + name));
    document.querySelectorAll('.tab').forEach((b) => b.classList.toggle('active', b.dataset.view === name));
    window.scrollTo({ top: 0, behavior: 'smooth' });
    render();
  }

  function render() {
    updateLicUI();
    if (view === 'pos') renderPos();
    if (view === 'products') renderProducts();
    if (view === 'invoices') renderInvoices();
    if (view === 'tables') renderTables();
    if (view === 'reports') renderReports();
    if (view === 'settings') renderSettings();
  }

  /* ------------------------------ الكاشير ------------------------------ */
  function renderPos() {
    const q = ($('posSearch').value || '').trim().toLowerCase();
    const cat = $('posCat').value || 'all';
    const cats = Array.from(new Set(DB.products.map((p) => p.cat).filter(Boolean)));
    $('posCat').innerHTML = '<option value="all">' + t('allCats') + '</option>' + cats.map((c) => '<option value="' + esc(c) + '">' + esc(c) + '</option>').join('');
    $('posCat').value = cats.includes(cat) ? cat : 'all';

    const list = DB.products.filter((p) => {
      const okQ = !q || (p.name || '').toLowerCase().includes(q) || (p.barcode || '').toLowerCase().includes(q);
      const okC = $('posCat').value === 'all' || p.cat === $('posCat').value;
      return okQ && okC;
    });
    $('prodGrid').innerHTML = list.length ? list.map((p) => {
      const out = num(p.stock) <= 0 && p.track !== false;
      return '<button class="prodCard' + (out ? ' out' : '') + '" data-add="' + p.id + '" type="button">' +
        '<span class="pname">' + esc(p.name) + '</span>' +
        '<span class="pprice">' + money(p.price) + '</span>' +
        '<span class="pstock">' + (p.track === false ? '' : t('stock') + ': ' + num(p.stock)) + '</span></button>';
    }).join('') : '<p class="mini">' + t('noProducts') + '</p>';
    renderCart();
  }

  function renderCart() {
    const box = $('cartLines');
    if (!cart.length) { box.innerHTML = '<p class="mini">' + t('emptyCart') + '</p>'; }
    else {
      box.innerHTML = cart.map((l, i) => '<div class="cline"><span>' + esc(l.name) + '</span>' +
        '<span class="qty"><button data-q="-1" data-i="' + i + '" type="button">−</button><b>' + l.qty + '</b><button data-q="1" data-i="' + i + '" type="button">+</button></span>' +
        '<span class="lp">' + money(l.price * l.qty) + '</span></div>').join('');
    }
    $('cartCount').textContent = cart.reduce((s, l) => s + l.qty, 0);
    const tot = cartTotals();
    $('cartTotal').textContent = money(tot.sub);
    $('cartTax').textContent = money(tot.tax);
    $('cartDue').textContent = money(tot.due);
    $('taxLabel').textContent = DB.settings.taxOn ? t('tax') + ' ' + num(DB.settings.taxRate) + '%' : t('tax') + ' (مقفولة)';
    const paid = num($('paidAmt').value);
    if (paid > 0) { $('changeRow').hidden = false; $('cartChange').textContent = money(Math.max(0, paid - tot.due)); }
    else $('changeRow').hidden = true;
  }

  function addToCart(id) {
    const p = DB.products.find((x) => x.id === id);
    if (!p) return;
    if (p.track !== false && num(p.stock) <= 0) { alert(lang === 'ar' ? 'المنتج ده خلص من المخزن.' : 'Out of stock.'); return; }
    const line = cart.find((l) => l.id === id);
    if (line) line.qty += 1; else cart.push({ id: p.id, name: p.name, price: num(p.price), cost: num(p.cost), qty: 1 });
    renderCart();
  }

  function payAndPrint() {
    if (!cart.length) return;
    if (!isLicensed() && invCount() >= TRIAL_INVOICES) {
      openLicCard();
      $('licMsg').textContent = lang === 'ar' ? 'خلصت فترات التجربة (' + TRIAL_INVOICES + ' فاتورة). فعّل الترخيص وتفضل بياناتك زي ما هي.' : 'Trial finished. Enter your license.';
      return;
    }
    const tot = cartTotals();
    const method = $('payMethod').value;
    const paid = num($('paidAmt').value) || tot.due;
    const inv = {
      id: uid(), no: DB.seq++, at: Date.now(), table: activeTable || null,
      lines: cart.map((l) => ({ id: l.id, name: l.name, price: l.price, cost: l.cost, qty: l.qty })),
      sub: tot.sub, disc: tot.disc, tax: tot.tax, total: tot.due, method, paid,
      change: Math.max(0, paid - tot.due), returned: 0, refunds: []
    };
    DB.invoices.push(inv);
    cart.forEach((l) => {
      const p = DB.products.find((x) => x.id === l.id);
      if (p && p.track !== false) p.stock = num(p.stock) - l.qty;
    });
    if (activeTable) {
      const tb = DB.tables.find((x) => x.id === activeTable);
      if (tb) { tb.lines = []; tb.open = false; }
      activeTable = null;
    }
    save();
    cart = []; $('cartDisc').value = 0; $('paidAmt').value = '';
    printReceipt(inv);
    render();
  }

  /* ------------------------------ الطباعة ------------------------------ */
  function receiptHTML(inv) {
    const s = DB.settings;
    const rows = inv.lines.map((l) => '<tr><td>' + esc(l.name) + '</td><td style="text-align:center">' + l.qty + '</td><td style="text-align:left">' + money(l.price * l.qty) + '</td></tr>').join('');
    return '<div class="rc"><h2>' + esc(s.shopName || 'كاشير') + '</h2>' +
      '<div class="c">' + esc(s.shopAddr || '') + (s.shopPhone ? ' · ' + esc(s.shopPhone) : '') + '</div>' +
      '<div class="line"></div>' +
      '<div>فاتورة رقم ' + inv.no + ' · ' + fmtDT(inv.at) + '</div>' +
      (inv.table ? '<div>طربيزة: ' + esc(inv.table) + '</div>' : '') +
      '<div class="line"></div>' +
      '<table><tr><td>الصنف</td><td style="text-align:center">كمية</td><td style="text-align:left">قيمة</td></tr>' + rows + '</table>' +
      '<div class="line"></div>' +
      '<div class="tot"><span>الإجمالي</span><span>' + money(inv.sub) + '</span></div>' +
      (inv.disc ? '<div class="tot"><span>خصم</span><span>-' + money(inv.disc) + '</span></div>' : '') +
      (inv.tax ? '<div class="tot"><span>ضريبة</span><span>' + money(inv.tax) + '</span></div>' : '') +
      '<div class="tot big"><span>المطلوب</span><span>' + money(inv.total) + '</span></div>' +
      '<div class="tot"><span>الدفع</span><span>' + esc(payName(inv.method)) + '</span></div>' +
      '<div class="tot"><span>المدفوع</span><span>' + money(inv.paid) + '</span></div>' +
      (inv.change ? '<div class="tot"><span>الباقي</span><span>' + money(inv.change) + '</span></div>' : '') +
      '<div class="line"></div><div class="c">' + esc(s.receiptFoot || '') + '</div></div>';
  }
  const payName = (m) => ({ cash: t('cash'), card: t('card'), wallet: t('wallet'), instapay: t('instapay') }[m] || m);

  function printReceipt(inv) {
    $('printArea').innerHTML = receiptHTML(inv);
    setTimeout(() => window.print(), 120);
  }

  /* ------------------------------ المنتجات ------------------------------ */
  function renderProducts() {
    const q = ($('prodSearch').value || '').trim().toLowerCase();
    const lowOnly = $('lowOnly').checked;
    const list = DB.products.filter((p) => {
      const okQ = !q || (p.name || '').toLowerCase().includes(q) || (p.barcode || '').toLowerCase().includes(q);
      const low = p.track !== false && num(p.stock) <= num(p.low);
      return okQ && (!lowOnly || low);
    });
    $('prodTable').innerHTML = '<tr><th>' + t('name') + '</th><th>' + t('cat') + '</th><th>' + t('price') + '</th><th>' + t('cost') + '</th><th>' + t('stock') + '</th><th></th></tr>' +
      (list.length ? list.map((p) => {
        const low = p.track !== false && num(p.stock) <= num(p.low);
        return '<tr><td>' + esc(p.name) + '</td><td>' + esc(p.cat || '—') + '</td><td class="num">' + money(p.price) + '</td><td class="num">' + money(p.cost) + '</td>' +
          '<td class="num">' + (p.track === false ? '—' : '<span class="pill ' + (low ? 'warn' : 'ok') + '">' + num(p.stock) + '</span>') + '</td>' +
          '<td><button class="linkBtn" data-edit="' + p.id + '" type="button">تعديل</button> <button class="linkBtn" data-del="' + p.id + '" type="button">حذف</button></td></tr>';
      }).join('') : '<tr><td colspan="6" class="mini">' + t('noProducts') + '</td></tr>');
  }

  function productForm(p) {
    const isNew = !p;
    p = p || { id: uid(), name: '', cat: '', price: 0, cost: 0, stock: 0, low: 3, track: true, barcode: '' };
    openModal(isNew ? (lang === 'ar' ? 'منتج جديد' : 'New product') : (lang === 'ar' ? 'تعديل منتج' : 'Edit product'),
      '<div class="grid">' +
      '<div class="wide"><label>الاسم</label><input id="pName" type="text" value="' + esc(p.name) + '"></div>' +
      '<div><label>القسم</label><input id="pCat" type="text" value="' + esc(p.cat) + '"></div>' +
      '<div><label>الباركود</label><input id="pBarcode" type="text" value="' + esc(p.barcode) + '"></div>' +
      '<div><label>سعر البيع</label><input id="pPrice" type="number" step="0.01" value="' + num(p.price) + '"></div>' +
      '<div><label>سعر التكلفة</label><input id="pCost" type="number" step="0.01" value="' + num(p.cost) + '"></div>' +
      '<div><label>الكمية في المخزن</label><input id="pStock" type="number" step="1" value="' + num(p.stock) + '"></div>' +
      '<div><label>تنبيه عند</label><input id="pLow" type="number" step="1" value="' + num(p.low) + '"></div>' +
      '<div class="wide"><label class="chk"><input type="checkbox" id="pTrack" ' + (p.track !== false ? 'checked' : '') + '> أتابع مخزونه</label></div>' +
      '</div>',
      '<button class="primary" id="pSave" type="button">حفظ</button><button class="ghost" id="pCancel" type="button">إلغاء</button>');
    $('pSave').onclick = () => {
      const name = $('pName').value.trim();
      if (!name) { alert(lang === 'ar' ? 'اكتب اسم المنتج.' : 'Product name is required.'); return; }
      if (isNew && !isLicensed() && DB.products.length >= TRIAL_PRODUCTS) {
        closeModal(); openLicCard();
        $('licMsg').textContent = lang === 'ar' ? 'النسخة التجريبية لحد ' + TRIAL_PRODUCTS + ' منتج. فعّل الترخيص وتفضل بياناتك زي ما هي.' : 'Trial limited to ' + TRIAL_PRODUCTS + ' products.';
        return;
      }
      p.name = name; p.cat = $('pCat').value.trim(); p.barcode = $('pBarcode').value.trim();
      p.price = num($('pPrice').value); p.cost = num($('pCost').value);
      p.stock = num($('pStock').value); p.low = num($('pLow').value); p.track = $('pTrack').checked;
      if (isNew) DB.products.push(p);
      save(); closeModal(); render();
    };
    $('pCancel').onclick = closeModal;
  }

  /* ------------------------------ الفواتير ------------------------------ */
  function renderInvoices() {
    const q = ($('invSearch').value || '').trim().toLowerCase();
    const from = $('invFrom').value, to = $('invTo').value;
    const list = DB.invoices.slice().reverse().filter((i) => {
      const d = new Date(i.at).toISOString().slice(0, 10);
      const okQ = !q || String(i.no).includes(q) || (i.lines || []).some((l) => (l.name || '').toLowerCase().includes(q));
      return okQ && (!from || d >= from) && (!to || d <= to);
    });
    $('invNote').textContent = list.length + ' فاتورة · ' + money(list.reduce((s, i) => s + num(i.total) - num(i.returned), 0));
    $('invTable').innerHTML = '<tr><th>#</th><th>التاريخ</th><th>الأصناف</th><th>الإجمالي</th><th>الدفع</th><th>مرتجع</th><th></th></tr>' +
      (list.length ? list.map((i) => '<tr><td class="num">' + i.no + '</td><td>' + fmtDT(i.at) + '</td><td>' + i.lines.length + '</td>' +
        '<td class="num">' + money(i.total) + '</td><td>' + esc(payName(i.method)) + '</td><td class="num">' + (num(i.returned) ? money(i.returned) : '—') + '</td>' +
        '<td><button class="linkBtn" data-inv="' + i.id + '" type="button">عرض</button></td></tr>').join('') : '<tr><td colspan="7" class="mini">مفيش فواتير.</td></tr>');
  }

  function invoiceView(id) {
    const inv = DB.invoices.find((x) => x.id === id);
    if (!inv) return;
    const rows = inv.lines.map((l, idx) => '<tr><td>' + esc(l.name) + '</td><td class="num">' + l.qty + '</td><td class="num">' + money(l.price * l.qty) + '</td>' +
      '<td><input type="number" min="0" max="' + l.qty + '" step="1" value="0" data-ret="' + idx + '" style="width:70px;padding:5px"></td></tr>').join('');
    openModal('فاتورة #' + inv.no,
      '<p class="mini">' + fmtDT(inv.at) + ' · ' + esc(payName(inv.method)) + (inv.table ? ' · طربيزة ' + esc(inv.table) : '') + '</p>' +
      '<div class="tableWrap" style="margin-top:8px"><table class="tbl"><tr><th>الصنف</th><th>كمية</th><th>قيمة</th><th>مرتجع</th></tr>' + rows + '</table></div>' +
      '<div class="kpis" style="margin-top:10px"><div class="kpi"><div class="v">' + money(inv.total) + '</div><div class="k">الإجمالي</div></div>' +
      '<div class="kpi"><div class="v">' + money(inv.returned) + '</div><div class="k">مرتجع</div></div>' +
      '<div class="kpi"><div class="v">' + money(inv.total - num(inv.returned)) + '</div><div class="k">الصافي</div></div></div>' +
      (inv.refunds && inv.refunds.length ? '<p class="mini">مرتجعات: ' + inv.refunds.map((r) => fmtDT(r.at) + ' — ' + money(r.amount)).join(' · ') + '</p>' : ''),
      '<button class="primary" id="iPrint" type="button">طبع الإيصال</button><button class="ghost" id="iReturn" type="button">تسجيل مرتجع</button>');
    $('iPrint').onclick = () => printReceipt(inv);
    $('iReturn').onclick = () => {
      let amount = 0;
      document.querySelectorAll('[data-ret]').forEach((inp) => {
        const idx = Number(inp.dataset.ret), qty = Math.min(Number(inp.value) || 0, inv.lines[idx].qty);
        if (qty > 0) amount += qty * inv.lines[idx].price;
      });
      if (!amount) { alert(lang === 'ar' ? 'حدد الكميات المرتجعة الأول.' : 'Enter return quantities first.'); return; }
      if (amount > inv.total - num(inv.returned)) { alert('المرتجع أكبر من الباقي.'); return; }
      inv.returned = num(inv.returned) + amount;
      inv.refunds = inv.refunds || [];
      inv.refunds.push({ at: Date.now(), amount });
      document.querySelectorAll('[data-ret]').forEach((inp) => {
        const idx = Number(inp.dataset.ret), qty = Math.min(Number(inp.value) || 0, inv.lines[idx].qty);
        if (qty > 0) { const p = DB.products.find((x) => x.id === inv.lines[idx].id); if (p && p.track !== false) p.stock = num(p.stock) + qty; }
      });
      save(); closeModal(); render();
    };
  }

  /* ------------------------------ المطعم ------------------------------ */
  function renderTables() {
    $('tablesGrid').innerHTML = DB.tables.length ? DB.tables.map((tb) => {
      const total = (tb.lines || []).reduce((s, l) => s + l.price * l.qty, 0);
      return '<div class="tableCard' + ((tb.lines || []).length ? ' busy' : '') + '" data-table="' + tb.id + '">' +
        '<h3>' + esc(tb.name) + '</h3><p class="mini">' + ((tb.lines || []).length ? (tb.lines.reduce((s, l) => s + l.qty, 0) + ' صنف') : 'فاضية') + '</p>' +
        '<p class="tAmt">' + (total ? money(total) : '—') + '</p></div>';
    }).join('') : '<p class="mini">ضيف طربيزة الأول.</p>';
  }

  function openTable(id) {
    const tb = DB.tables.find((x) => x.id === id);
    if (!tb) return;
    activeTable = id;
    cart = (tb.lines || []).map((l) => Object.assign({}, l));
    show('pos');
    renderCart();
  }

  /* ------------------------------ التقارير ------------------------------ */
  function rangeStart(kind) {
    const d = new Date(); d.setHours(0, 0, 0, 0);
    if (kind === 'today') return d.getTime();
    if (kind === 'week') return d.getTime() - 6 * 86400000;
    if (kind === 'month') return new Date(d.getFullYear(), d.getMonth(), 1).getTime();
    return 0;
  }
  function renderReports() {
    const kind = $('repRange').value;
    const from = rangeStart(kind);
    const invs = DB.invoices.filter((i) => i.at >= from);
    const gross = invs.reduce((s, i) => s + num(i.total), 0);
    const refunds = invs.reduce((s, i) => s + num(i.returned), 0);
    const net = gross - refunds;
    const cost = invs.reduce((s, i) => s + i.lines.reduce((x, l) => x + num(l.cost) * l.qty, 0), 0);
    const profit = net - cost;
    const avg = invs.length ? net / invs.length : 0;
    $('kpis').innerHTML = [
      ['صافي المبيعات', money(net)], ['عدد الفواتير', invs.length], ['متوسط الفاتورة', money(avg)],
      ['المرتجعات', money(refunds)], ['تقدير الربح', money(profit)]
    ].map(([k, v]) => '<div class="kpi"><div class="v">' + v + '</div><div class="k">' + k + '</div></div>').join('');

    /* chart */
    const cv = $('chart'); const ctx = cv.getContext('2d');
    const days = {};
    invs.forEach((i) => { const d = new Date(i.at).toISOString().slice(0, 10); days[d] = (days[d] || 0) + num(i.total); });
    const keys = Object.keys(days).sort().slice(-14);
    const w = cv.clientWidth || 600, h = 180;
    cv.width = w * (window.devicePixelRatio || 1); cv.height = h * (window.devicePixelRatio || 1);
    ctx.setTransform(window.devicePixelRatio || 1, 0, 0, window.devicePixelRatio || 1, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const max = Math.max(1, ...keys.map((k) => days[k]));
    const bw = keys.length ? (w - 20) / keys.length : w;
    keys.forEach((k, idx) => {
      const bh = (days[k] / max) * (h - 40);
      const x = 10 + idx * bw, y = h - 24 - bh;
      const g = ctx.createLinearGradient(0, y, 0, y + bh);
      g.addColorStop(0, '#f5c76a'); g.addColorStop(1, '#8a6a24');
      ctx.fillStyle = g; ctx.fillRect(x, y, Math.max(4, bw - 8), bh);
      ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--muted').trim(); ctx.font = '10px Segoe UI'; ctx.textAlign = 'center';
      ctx.fillText(k.slice(5), x + bw / 2, h - 8);
    });
    $('chartNote').textContent = keys.length ? 'آخر ' + keys.length + ' يوم · أعلى يوم ' + money(max) : 'مفيش بيانات في الفترة دي.';

    /* top products */
    const prod = {};
    invs.forEach((i) => i.lines.forEach((l) => { prod[l.name] = prod[l.name] || { q: 0, v: 0 }; prod[l.name].q += l.qty; prod[l.name].v += l.price * l.qty; }));
    const top = Object.entries(prod).sort((a, b) => b[1].v - a[1].v).slice(0, 8);
    $('topProds').innerHTML = top.length ? '<table class="tbl"><tr><th>الصنف</th><th>كمية</th><th>قيمة</th></tr>' +
      top.map(([n, v]) => '<tr><td>' + esc(n) + '</td><td class="num">' + v.q + '</td><td class="num">' + money(v.v) + '</td></tr>').join('') + '</table>' : '<p class="mini">—</p>';

    /* payment mix */
    const mix = {};
    invs.forEach((i) => { mix[i.method] = (mix[i.method] || 0) + num(i.total); });
    const mixTotal = Object.values(mix).reduce((a, b) => a + b, 0) || 1;
    $('payMix').innerHTML = Object.keys(mix).length ? Object.entries(mix).map(([m, v]) =>
      '<div class="tot" style="margin:6px 0"><span>' + esc(payName(m)) + '</span><b>' + money(v) + ' · ' + Math.round(v / mixTotal * 100) + '%</b></div>').join('') : '<p class="mini">—</p>';

    /* returns */
    const withRet = DB.invoices.filter((i) => num(i.returned) > 0);
    $('returnsBox').innerHTML = withRet.length ? '<table class="tbl"><tr><th>#</th><th>التاريخ</th><th>الإجمالي</th><th>المرتجع</th><th>الصافي</th></tr>' +
      withRet.slice(-10).reverse().map((i) => '<tr><td class="num">' + i.no + '</td><td>' + fmtDT(i.at) + '</td><td class="num">' + money(i.total) + '</td><td class="num">' + money(i.returned) + '</td><td class="num">' + money(i.total - num(i.returned)) + '</td></tr>').join('') + '</table>'
      : '<p class="mini">مفيش مرتجعات.</p>';
  }

  /* ------------------------------ الإعدادات ------------------------------ */
  function renderSettings() {
    const s = DB.settings;
    $('shopName').value = s.shopName || '';
    $('shopPhone').value = s.shopPhone || '';
    $('shopAddr').value = s.shopAddr || '';
    $('currency').value = s.currency || 'ج.م';
    $('receiptFoot').value = s.receiptFoot || '';
    $('taxOn').checked = !!s.taxOn;
    $('taxRate').value = num(s.taxRate);
    $('taxInclusive').checked = !!s.taxInclusive;
    $('licName').value = DB.license.name || '';
    const exp = DB.license && DB.license.expires ? new Date(DB.license.expires) : null;
    const expired = exp && Date.now() > exp.getTime();
    $('licState').textContent = isLicensed()
      ? (lang === 'ar' ? 'الترخيص مفعّل لـ ' : 'Licensed to ') + (DB.license.name || '—') + (exp ? ' — ' + new Date(exp).toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-GB') : '')
      : expired
        ? (lang === 'ar' ? 'الترخيص انتهى — جدد من الموقع وبياناتك زي ما هي.' : 'License expired — renew on the site.')
        : (lang === 'ar' ? 'نسخة تجريبية: ' + invCount() + ' من ' + TRIAL_INVOICES + ' فاتورة، و' + DB.products.length + ' من ' + TRIAL_PRODUCTS + ' منتج. فعّل الترخيص وبياناتك تفضل زي ما هي.' : 'Trial: ' + invCount() + '/' + TRIAL_INVOICES + ' invoices, ' + DB.products.length + '/' + TRIAL_PRODUCTS + ' products.');
  }

  /* ------------------------------ مودال ------------------------------ */
  function openModal(title, body, foot) {
    $('mTitle').textContent = title;
    $('mBody').innerHTML = body;
    $('mFoot').innerHTML = foot || '';
    $('modal').hidden = false;
  }
  function closeModal() { $('modal').hidden = true; }

  /* ------------------------------ اللغة ------------------------------ */
  const LBL = {
    brandSub: 'brandSub', licTopText: 'licBtn', posSearch: 'search', payPrint: 'payPrint', holdBtn: 'hold',
    clearCart: 'cancel', cartDisc: 'discount', newProductBtn: 'newProduct', lowOnly: 'lowOnly',
    newTableBtn: 'newTable', tabPos: 'tabPos', tabProducts: 'tabProducts', tabInvoices: 'tabInvoices',
    tabTables: 'tabTables', tabReports: 'tabReports', tabSettings: 'tabSettings'
  };
  function applyLang() {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    $('langBtn').textContent = lang === 'ar' ? 'EN' : 'ع';
    $('brandSub').textContent = t('brandSub');
    $('posSearch').placeholder = t('search');
    $('payBtn').textContent = t('payPrint');
    $('holdBtn').textContent = t('hold');
    $('clearCart').textContent = t('cancel');
    $('newProductBtn').textContent = t('newProduct');
    $('newTableBtn').textContent = t('newTable');
    $('licBarBtn').textContent = t('enterCode');
    const tabs = { tabPos: 'tabPos', tabProducts: 'tabProducts', tabInvoices: 'tabInvoices', tabTables: 'tabTables', tabReports: 'tabReports', tabSettings: 'tabSettings' };
    document.querySelectorAll('.tab').forEach((b) => { const k = tabs[b.dataset.view === 'pos' ? 'tabPos' : 'tab' + b.dataset.view.charAt(0).toUpperCase() + b.dataset.view.slice(1)]; if (k) b.querySelector('b').textContent = t(k); });
    $('taxLabel').textContent = t('tax');
    document.querySelector('#view-settings h2').textContent = t('settings');
    DB.settings.lang = lang; save();
    render();
  }

  /* ------------------------------ أحداث ------------------------------ */
  function wire() {
    $('langBtn').addEventListener('click', () => { lang = lang === 'ar' ? 'en' : 'ar'; applyLang(); });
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
    document.querySelectorAll('.tab').forEach((b) => b.addEventListener('click', () => show(b.dataset.view)));
    document.querySelectorAll('[data-view]').forEach((b) => { if (b.classList.contains('linkBtn')) b.addEventListener('click', () => show(b.dataset.view)); });

    $('posSearch').addEventListener('input', renderPos);
    $('posCat').addEventListener('change', renderPos);
    $('prodGrid').addEventListener('click', (e) => { const b = e.target.closest('[data-add]'); if (b) addToCart(b.dataset.add); });
    $('cartLines').addEventListener('click', (e) => {
      const b = e.target.closest('[data-q]'); if (!b) return;
      const i = Number(b.dataset.i), d = Number(b.dataset.q);
      cart[i].qty += d;
      if (cart[i].qty <= 0) cart.splice(i, 1);
      renderCart();
    });
    $('cartDisc').addEventListener('input', renderCart);
    $('paidAmt').addEventListener('input', renderCart);
    $('payBtn').addEventListener('click', payAndPrint);
    $('clearCart').addEventListener('click', () => { cart = []; activeTable = null; $('cartDisc').value = 0; $('paidAmt').value = ''; renderCart(); });
    $('holdBtn').addEventListener('click', () => {
      if (!cart.length) return;
      if (!DB.tables.length) { DB.tables.push({ id: uid(), name: 'تعليق 1', lines: [] }); }
      const tb = DB.tables[0];
      tb.lines = cart.map((l) => Object.assign({}, l)); tb.open = true;
      save(); cart = []; activeTable = null; renderCart();
      alert(lang === 'ar' ? 'الفاتورة اتعُلقت في «' + tb.name + '» — تقدر ترجع لها من تاب المطعم.' : 'Held in "' + tb.name + '".');
    });

    $('prodSearch').addEventListener('input', renderProducts);
    $('lowOnly').addEventListener('change', renderProducts);
    $('newProductBtn').addEventListener('click', () => productForm(null));
    $('prodTable').addEventListener('click', (e) => {
      const ed = e.target.closest('[data-edit]'), dl = e.target.closest('[data-del]');
      if (ed) productForm(DB.products.find((p) => p.id === ed.dataset.edit));
      if (dl) {
        if (!confirm(lang === 'ar' ? 'تحذف المنتج؟' : 'Delete product?')) return;
        DB.products = DB.products.filter((p) => p.id !== dl.dataset.del); save(); render();
      }
    });

    $('invSearch').addEventListener('input', renderInvoices);
    $('invFrom').addEventListener('change', renderInvoices);
    $('invTo').addEventListener('change', renderInvoices);
    $('invTable').addEventListener('click', (e) => { const b = e.target.closest('[data-inv]'); if (b) invoiceView(b.dataset.inv); });

    $('newTableBtn').addEventListener('click', () => {
      const name = prompt(lang === 'ar' ? 'اسم الطربيزة؟' : 'Table name?', 'طربيزة ' + (DB.tables.length + 1));
      if (!name) return;
      DB.tables.push({ id: uid(), name, lines: [] }); save(); renderTables();
    });
    $('tablesGrid').addEventListener('click', (e) => { const c = e.target.closest('[data-table]'); if (c) openTable(c.dataset.table); });

    $('repRange').addEventListener('change', renderReports);

    const s = () => {
      DB.settings.shopName = $('shopName').value.trim();
      DB.settings.shopPhone = $('shopPhone').value.trim();
      DB.settings.shopAddr = $('shopAddr').value.trim();
      DB.settings.currency = $('currency').value.trim() || 'ج.م';
      DB.settings.receiptFoot = $('receiptFoot').value.trim();
      DB.settings.taxOn = $('taxOn').checked;
      DB.settings.taxRate = num($('taxRate').value);
      DB.settings.taxInclusive = $('taxInclusive').checked;
      save();
    };
    ['shopName', 'shopPhone', 'shopAddr', 'currency', 'receiptFoot', 'taxRate'].forEach((id) => $(id).addEventListener('change', s));
    ['taxOn', 'taxInclusive'].forEach((id) => $(id).addEventListener('change', s));

    $('backupBtn').addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(DB, null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = 'kashed-backup-' + todayISO() + '.json';
      document.body.appendChild(a); a.click();
      setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 800);
      $('backupMsg').textContent = t('saved');
    });
    $('restoreFile').addEventListener('change', (e) => {
      const f = e.target.files[0]; if (!f) return;
      const r = new FileReader();
      r.onload = () => {
        try {
          const o = JSON.parse(r.result);
          if (!Array.isArray(o.products)) throw new Error('bad');
          DB = Object.assign({}, DEF, o); save(); render();
          $('backupMsg').textContent = 'تم الاسترجاع — ' + DB.products.length + ' منتج و' + DB.invoices.length + ' فاتورة.';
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
        $('licMsg').textContent = lang === 'ar' ? 'بفعّل الكود على النت…' : 'Activating…';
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
        $('licMsg').textContent = 'الكود مسجل باسم "' + res.name + '" — اكتب نفس الاسم.'; return;
      }
      DB.license = { name: res.name || name, code, active: true, expires: res.expires || null, token: res.token || '' };
      try { if (res.token && window.rahhalLicense && window.rahhalLicense.check) window.rahhalLicense.check(res.token); } catch (e) {}
      save(); $('licMsg').textContent = res.msg; renderSettings(); updateLicUI();
    });

    $('resetAll').addEventListener('click', () => {
      if (!confirm('ده هيمسح كل المنتجات والفواتير من الجهاز. متأكد؟')) return;
      DB = JSON.parse(JSON.stringify(DEF)); save(); show('pos');
    });

    $('mClose').addEventListener('click', closeModal);
    $('modal').addEventListener('click', (e) => { if (e.target.id === 'modal') closeModal(); });
    window.addEventListener('resize', () => { if (view === 'reports') renderReports(); });
    window.addEventListener('themechange', () => { if (view === 'reports') renderReports(); });
  }

  /* ------------------------------ إقلاع ------------------------------ */
  function seedIfEmpty() {
    if (DB.products.length) return;
    const demo = [
      { name: 'شاي', price: 15, cost: 5, cat: 'مشروبات', stock: 100 },
      { name: 'قهوة تركي', price: 25, cost: 8, cat: 'مشروبات', stock: 100 },
      { name: 'مياه 600مل', price: 10, cost: 5, cat: 'مشروبات', stock: 60 },
      { name: 'عصير مانجا', price: 35, cost: 18, cat: 'مشروبات', stock: 30 },
      { name: 'ساندويتش فراخ', price: 60, cost: 35, cat: 'أكل', stock: 25 },
      { name: 'برجر لحم', price: 85, cost: 50, cat: 'أكل', stock: 20 },
      { name: 'بطاطس محمرة', price: 30, cost: 12, cat: 'أكل', stock: 40 },
      { name: 'كيكة شوكولاتة', price: 45, cost: 22, cat: 'حلويات', stock: 12 }
    ];
    demo.forEach((d) => DB.products.push(Object.assign({ id: uid(), low: 5, track: true, barcode: '' }, d)));
    save();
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
    seedIfEmpty();
    wire();
    recheckLicense().finally(() => applyLang());
    show('pos');
  }
  window.__kashed = { DB: () => DB, save, show, addToCart };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
