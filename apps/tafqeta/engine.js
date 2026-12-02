/* محرك التفقيط: عربي + إنجليزي، أوفلاين بالكامل. أرقام كبيرة كنص (BigInt). */
(function (root) {
  'use strict';

  var MASC = ['', 'واحد', 'اثنان', 'ثلاثة', 'أربعة', 'خمسة', 'ستة', 'سبعة', 'ثمانية', 'تسعة', 'عشرة'];
  var FEM = ['', 'واحدة', 'اثنتان', 'ثلاث', 'أربع', 'خمس', 'ست', 'سبع', 'ثمان', 'تسع', 'عشر'];
  var TENS_N = ['', '', 'عشرون', 'ثلاثون', 'أربعون', 'خمسون', 'ستون', 'سبعون', 'ثمانون', 'تسعون'];
  var TENS_J = ['', '', 'عشرين', 'ثلاثين', 'أربعين', 'خمسين', 'ستين', 'سبعين', 'ثمانين', 'تسعين'];
  var HUND = ['', 'مائة', 'مائتان', 'ثلاثمائة', 'أربعمائة', 'خمسمائة', 'ستمائة', 'سبعمائة', 'ثمانمائة', 'تسعمائة'];
  var HUND_J = ['', 'مائة', 'مائتين', 'ثلاثمائة', 'أربعمائة', 'خمسمائة', 'ستمائة', 'سبعمائة', 'ثمانمائة', 'تسعمائة'];
  var HUND_C = ['', 'مائة', 'مائتا', 'ثلاثمائة', 'أربعمائة', 'خمسمائة', 'ستمائة', 'سبعمائة', 'ثمانمائة', 'تسعمائة'];
  var HUND_CJ = ['', 'مائة', 'مائتي', 'ثلاثمائة', 'أربعمائة', 'خمسمائة', 'ستمائة', 'سبعمائة', 'ثمانمائة', 'تسعمائة'];
  var SCALES = [
    null,
    ['ألف', 'ألفان', 'ألفين', 'آلاف'],
    ['مليون', 'مليونان', 'مليونين', 'ملايين'],
    ['مليار', 'ملياران', 'مليارين', 'مليارات'],
    ['تريليون', 'تريليونان', 'تريليونين', 'تريليونات']
  ];

  /* 1..99 بنفس جنس المعدود. jar = حالة الجر/النصب */
  function below100(n, fem, jar) {
    var u = fem ? FEM : MASC;
    if (n <= 10) {
      if (n === 2) return fem ? (jar ? 'اثنتين' : 'اثنتان') : (jar ? 'اثنين' : 'اثنان');
      return u[n];
    }
    if (n < 20) {
      var o = n - 10;
      if (o === 1) return fem ? 'إحدى عشرة' : 'أحد عشر';
      if (o === 2) return fem ? (jar ? 'اثنتي عشرة' : 'اثنتا عشرة') : (jar ? 'اثني عشر' : 'اثنا عشر');
      return fem ? FEM[o] + ' عشرة' : MASC[o] + ' عشر';
    }
    var t = Math.floor(n / 10), r = n % 10;
    var tw = (jar ? TENS_J : TENS_N)[t];
    if (!r) return tw;
    return below100(r, fem, jar) + ' و' + tw;
  }

  /* 1..999 كاملة بدون معدود (للأرقام المركبة) */
  function below1000(n, fem, jar, construct) {
    var h = Math.floor(n / 100), r = n % 100, parts = [];
    if (h) {
      var hw = r === 0 && construct ? (jar ? HUND_CJ : HUND_C)[h] : (jar ? HUND_J : HUND)[h];
      parts.push(hw);
    }
    if (r) parts.push(below100(r, fem, jar));
    return parts.join(' و');
  }

  function splitGroups(s) {
    var g = [];
    while (s.length) { g.push(parseInt(s.slice(-3), 10)); s = s.slice(0, -3); }
    return g; // أقل مجموعة أولاً
  }

  /* يرجع {words, last} حيث words هي الأجزاء من اليسار لليمين.
     groups: كل المجموعات؛ بنبني كل ما فوق الوحدات (ألف..) */
  function lowestNZ(g) { for (var k = 1; k < g.length; k++) if (g[k]) return k; return -1; }
  function scaleParts(groups, jar, constructLast) {
    var parts = [];
    for (var i = groups.length - 1; i >= 1; i--) {
      var v = groups[i];
      if (!v) continue;
      var sc = SCALES[i];
      if (!sc) throw new Error('الرقم كبير جداً');
      var w;
      var r = v % 100;
      if (v === 1) w = sc[0];
      else if (v === 2) w = (constructLast && i === lowestNZ(groups)) ? (jar ? sc[0].replace(/$/, '') && (sc[2].replace(/ين$/, 'ي')) : sc[1].replace(/ان$/, 'ا')) : (jar ? sc[2] : sc[1]);
      else if (r >= 3 && r <= 10) w = below1000(v, false, jar, false) + ' ' + sc[3];
      else if (r === 0 || r === 1 || r === 2) {
        w = below1000(v, false, jar, false) + ' ' + sc[0];
        if (r === 0 && Math.floor(v / 100) === 2) w = (jar ? HUND_CJ : HUND_C)[2] + ' ' + sc[0];
      } else w = below1000(v, false, jar, false) + ' ' + sc[0];
      parts.push(w);
    }
    return parts;
  }

  var CUR = {
    EGP: { ar: ['جنيه', 'جنيهان', 'جنيهين', 'جنيهات', 'جنيهاً'], fem: false, subAr: ['قرش', 'قرشان', 'قرشين', 'قروش', 'قرشاً'], subFem: false, sub: 100, adj: ' مصري', adjP: ' مصرية', en: ['Egyptian pound', 'Egyptian pounds'], enSub: ['piastre', 'piastres'], label: 'جنيه مصري' },
    SAR: { ar: ['ريال', 'ريالان', 'ريالين', 'ريالات', 'ريالاً'], fem: false, subAr: ['هللة', 'هللتان', 'هللتين', 'هللات', 'هللة'], subFem: true, sub: 100, en: ['Saudi riyal', 'Saudi riyals'], enSub: ['halala', 'halalas'], label: 'ريال سعودي' },
    AED: { ar: ['درهم', 'درهمان', 'درهمين', 'دراهم', 'درهماً'], fem: false, subAr: ['فلس', 'فلسان', 'فلسين', 'فلوس', 'فلساً'], subFem: false, sub: 100, en: ['UAE dirham', 'UAE dirhams'], enSub: ['fils', 'fils'], label: 'درهم إماراتي' },
    KWD: { ar: ['دينار', 'ديناران', 'دينارين', 'دنانير', 'ديناراً'], fem: false, subAr: ['فلس', 'فلسان', 'فلسين', 'فلوس', 'فلساً'], subFem: false, sub: 1000, en: ['Kuwaiti dinar', 'Kuwaiti dinars'], enSub: ['fils', 'fils'], label: 'دينار كويتي' },
    QAR: { ar: ['ريال', 'ريالان', 'ريالين', 'ريالات', 'ريالاً'], fem: false, subAr: ['درهم', 'درهمان', 'درهمين', 'دراهم', 'درهماً'], subFem: false, sub: 100, en: ['Qatari riyal', 'Qatari riyals'], enSub: ['dirham', 'dirhams'], label: 'ريال قطري' },
    USD: { ar: ['دولار', 'دولاران', 'دولارين', 'دولارات', 'دولاراً'], fem: false, subAr: ['سنت', 'سنتان', 'سنتين', 'سنتات', 'سنتاً'], subFem: false, sub: 100, en: ['US dollar', 'US dollars'], enSub: ['cent', 'cents'], label: 'دولار أمريكي' },
    EUR: { ar: ['يورو', 'يورو', 'يورو', 'يورو', 'يورو'], fem: false, subAr: ['سنت', 'سنتان', 'سنتين', 'سنتات', 'سنتاً'], subFem: false, sub: 100, en: ['euro', 'euros'], enSub: ['cent', 'cents'], label: 'يورو' },
    NONE: { ar: null, label: 'بدون عملة (رقم فقط)', sub: 100 }
  };

  /* عدّ مع معدود: n بين 0 و999999999999999 (BigInt-safe عن طريق نص). noun = [مفرد, مثنى, مثنى جر, جمع, تمييز] */
  function countNoun(intStr, noun, fem, jar) {
    var groups = splitGroups(intStr);
    var parts = scaleParts(groups, jar, (groups[0] || 0) === 0);
    var n = groups[0] || 0;
    var anyBig = parts.length > 0;
    var r = n % 100, h = Math.floor(n / 100);
    var tail;
    if (n === 0) {
      // آخر مجموعة صفر: المعدود مفرد مجرور بعد المقياس
      return parts.join(' و') + ' ' + noun[0];
    }
    var nounDual = jar ? noun[2] : noun[1];
    if (r === 1 || r === 2) {
      var hw = h ? (jar ? HUND_J : HUND)[h] + ' و' : '';
      var nn = r === 1 ? noun[0] + ' ' + (fem ? 'واحدة' : 'واحد') : nounDual;
      if (r === 1 && !anyBig && !h) tail = nn;
      else tail = hw + nn;
    } else if (r >= 3 && r <= 10) {
      tail = below1000(n, fem, jar, false) + ' ' + noun[3];
    } else if (r >= 11) {
      tail = below1000(n, fem, jar, false) + ' ' + noun[4];
    } else {
      tail = below1000(n, fem, jar, true) + ' ' + noun[0];
    }
    return parts.concat([tail]).join(' و');
  }

  function bareNumber(intStr, fem, jar) {
    var groups = splitGroups(intStr);
    var parts = scaleParts(groups, jar);
    var n = groups[0] || 0;
    if (n) parts.push(below1000(n, fem, jar, false));
    return parts.length ? parts.join(' و') : 'صفر';
  }

  /* ===== English ===== */
  var E1 = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  var ET = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  var ES = ['', 'thousand', 'million', 'billion', 'trillion'];
  function en3(n) {
    var out = [];
    if (n >= 100) { out.push(E1[Math.floor(n / 100)] + ' hundred'); n %= 100; }
    if (n) {
      if (n < 20) out.push(E1[n]);
      else out.push(ET[Math.floor(n / 10)] + (n % 10 ? '-' + E1[n % 10] : ''));
    }
    return out.join(' ');
  }
  function enNumber(intStr) {
    var g = splitGroups(intStr), parts = [];
    for (var i = g.length - 1; i >= 0; i--) {
      if (!g[i]) continue;
      if (i >= ES.length) throw new Error('too large');
      parts.push(en3(g[i]) + (i ? ' ' + ES[i] : ''));
    }
    return parts.length ? parts.join(' ') : 'zero';
  }

  /* ===== parsing ===== */
  function normDigits(s) {
    return String(s).replace(/[\u0660-\u0669]/g, function (d) { return d.charCodeAt(0) - 0x660; })
      .replace(/[\u06F0-\u06F9]/g, function (d) { return d.charCodeAt(0) - 0x6F0; })
      .replace(/[\u066C\u060C,\s_']/g, '').replace(/\u066B/g, '.');
  }
  function parseAmount(raw, subDigits) {
    var s = normDigits(raw);
    if (!s) return null;
    if (!/^\d*\.?\d*$/.test(s) || s === '.') return { error: 'الرقم مش مفهوم' };
    var p = s.split('.');
    var whole = (p[0] || '0').replace(/^0+(?=\d)/, '');
    var frac = p[1] || '';
    if (whole.length > 15) return { error: 'الرقم كبير جداً (أقصى حد ١٥ خانة)' };
    var rounded = false;
    if (frac.length > subDigits) {
      var extra = frac.slice(subDigits);
      frac = frac.slice(0, subDigits);
      rounded = /[1-9]/.test(extra);
      if (extra[0] >= '5') { // تقريب لأقرب وحدة فرعية
        var v = (BigInt(whole + frac.padEnd(subDigits, '0')) + 1n).toString();
        if (v.length <= subDigits) v = v.padStart(subDigits + 1, '0');
        whole = v.slice(0, v.length - subDigits) || '0';
        frac = subDigits ? v.slice(-subDigits) : '';
        if (whole.length > 15) return { error: 'الرقم كبير جداً (أقصى حد ١٥ خانة)' };
      }
    }
    frac = frac.padEnd(subDigits, '0');
    return { whole: whole, frac: frac, subValue: subDigits ? parseInt(frac, 10) : 0, rounded: rounded };
  }

  /* ===== API ===== */
  function toWords(raw, o) {
    o = o || {};
    var cur = CUR[o.currency || 'EGP'] || CUR.EGP;
    var lang = o.lang || 'ar';
    var jar = o.mode === 'jar';
    var subDigits = cur.sub === 1000 ? 3 : 2;
    var pa = parseAmount(raw, subDigits);
    if (!pa) return { text: '', empty: true };
    if (pa.error) return { error: pa.error };
    var whole = pa.whole, sv = pa.subValue;
    var hasSub = sv > 0, hasWhole = whole !== '0';
    var text;
    var noFrac = o.currency === 'NONE' && !hasSub && !/\./.test(normDigits(raw));
    try {
      if (lang === 'en') {
        if (!cur.en) {
          text = enNumber(whole) + (hasSub ? ' point ' + pa.frac.split('').map(function (d) { return E1[+d]; }).join(' ') : '');
        } else {
          var segs = [];
          if (hasWhole || !hasSub) segs.push(enNumber(whole) + ' ' + cur.en[whole === '1' ? 0 : 1]);
          if (hasSub) segs.push(enNumber(String(sv)) + ' ' + cur.enSub[sv === 1 ? 0 : 1]);
          text = segs.join(' and ');
        }
        if (o.wrap !== false) text = 'Only ' + text + '.';
        else text = text + '.';
        text = text.charAt(0).toUpperCase() + text.slice(1);
        if (o.wrap === false) text = text.replace(/\.$/, '');
      } else if (!cur.ar) {
        text = bareNumber(whole, false, jar);
        if (hasSub) text += ' فاصل ' + pa.frac.split('').map(function (d) { return d === '0' ? 'صفر' : MASC[+d]; }).join(' ');
        if (o.wrap !== false) text = 'فقط ' + text + ' لا غير';
      } else {
        var segs2 = [];
        if (hasWhole || !hasSub) {
          if (whole === '0') segs2.push('صفر ' + cur.ar[0]);
          else segs2.push(countNoun(whole, cur.ar, cur.fem, jar));
        }
        if (hasSub) segs2.push(countNoun(String(sv), cur.subAr, cur.subFem, jar));
        text = segs2.join(' و');
        if (o.suffix !== false && cur.adj && (!hasWhole || true)) { /* الصفة المصرية بتتحط بس لو المستخدم طلبها */ }
        if (o.adj && cur.adj) {
          text = text.replace(/(جنيه|جنيهان|جنيهين|جنيهات|جنيهاً)(?= و|$)/, function (m) {
            var pl = m === 'جنيهات';
            return m + (pl ? cur.adjP : cur.adj + (m === 'جنيهان' ? 'ان' : m === 'جنيهين' ? 'ين' : m === 'جنيهاً' ? 'اً' : ''));
          });
        }
        if (o.wrap !== false) text = 'فقط ' + text + ' لا غير';
      }
    } catch (e) { return { error: e.message }; }
    return { text: text, whole: whole, frac: pa.frac, rounded: pa.rounded, noFrac: noFrac };
  }

  function formatNum(raw, o) {
    var pa = parseAmount(raw, (o && o.currency === 'KWD') ? 3 : 2);
    if (!pa || pa.error) return '';
    var w = pa.whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return w + '.' + pa.frac;
  }

  var api = { toWords: toWords, parseAmount: parseAmount, formatNum: formatNum, CUR: CUR, _below100: below100 };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Tafqeet = api;
})(typeof window !== 'undefined' ? window : this);
