(function () {
  'use strict';
  var KEY = 'siraty.v1', UIKEY = 'siraty.ui';
  var I18N = {
    ar: { appName: 'سيرتي', tagline: 'سيرة ذاتية نظيفة تعدّي أنظمة الفرز', checkUpd: 'التحديثات', tabEdit: 'البيانات', tabPrev: 'المعاينة',
      design: 'الشكل واللغة', cvLang: 'لغة السيرة', tpl: 'القالب', accent: 'اللون', tplClassic: 'كلاسيك', tplModern: 'عصري', tplCompact: 'مضغوط', col1: 'أزرق', col2: 'أخضر', col3: 'عنابي', col4: 'رمادي غامق',
      atsNote: 'القوالب كلها عمود واحد ونص حقيقي بدون صور أو جداول، عشان أنظمة التوظيف تقرأها صح.',
      secPersonal: 'البيانات الشخصية', fName: 'الاسم الكامل', fTitle: 'المسمى الوظيفي', fEmail: 'الإيميل', fPhone: 'رقم الموبايل', fCity: 'المدينة، الدولة', fLink: 'لينكدإن أو موقع (اختياري)',
      secSummary: 'نبذة مختصرة', sumHint: 'من 2 إلى 4 سطور عن خبرتك وأهم ما تقدمه. اكتبها بنفسك بكلامك.',
      secExp: 'الخبرات', addExp: '+ أضف خبرة', secEdu: 'التعليم', addEdu: '+ أضف مؤهل', secSkills: 'المهارات', skillsHint: 'افصل بين المهارات بفاصلة أو سطر جديد.',
      secLangs: 'اللغات', addLang: '+ أضف لغة', secCourses: 'كورسات وشهادات', addCourse: '+ أضف كورس',
      secData: 'بياناتك', dataNote: 'كل بياناتك بتتحفظ على جهازك بس، ومفيش حاجة بتترفع لأي سيرفر.', backup: 'نسخة احتياطية', restore: 'استرجاع نسخة', clear: 'مسح كل البيانات',
      atsTitle: 'فحص التوافق مع أنظمة التوظيف', pdf: '⬇ حفظ PDF', txt: 'نص عادي (.txt)', doc: 'ملف Word (.doc)',
      pdfHint: 'في نافذة الطباعة اختار «حفظ كـ PDF» وشيل «Headers and footers». الـPDF بيطلع نص حقيقي ينفع للنسخ والفرز.',
      credit: 'تصميم محمد العايدي',
      role: 'المسمى الوظيفي', company: 'الشركة', city: 'المدينة', from: 'من (مثال: 03/2021)', to: 'إلى (أو: حتى الآن)', desc: 'اكتب مهامك وإنجازاتك، كل نقطة في سطر', remove: 'حذف',
      degree: 'المؤهل / التخصص', school: 'الجامعة / المعهد', note: 'ملاحظة (اختياري)', lname: 'اللغة', llevel: 'المستوى', cname: 'اسم الكورس أو الشهادة', corg: 'الجهة', cyear: 'السنة',
      confirmClear: 'تمسح كل البيانات من الجهاز؟ مش هتقدر ترجعها إلا لو معاك نسخة احتياطية.', badFile: 'الملف ده مش نسخة صحيحة.', restored: 'تم الاسترجاع.',
      c_name: 'الاسم الكامل مكتوب', c_email: 'إيميل صحيح', c_phone: 'رقم موبايل', c_summary: 'نبذة من 30 حرف فأكتر', c_exp: 'خبرة واحدة على الأقل بتاريخ بداية', c_edu: 'مؤهل تعليمي', c_skills: 'خمس مهارات على الأقل', c_bul: 'مهام الخبرات مكتوبة في نقاط', c_title: 'مسمى وظيفي',
      c_len: 'طول السيرة مناسب (صفحتين أو أقل تقريباً)', empty: 'ابدأ بكتابة بياناتك وهتظهر سيرتك هنا.' },
    en: { appName: 'Siraty', tagline: 'A clean CV that passes applicant systems', checkUpd: 'Updates', tabEdit: 'Edit', tabPrev: 'Preview',
      design: 'Look and language', cvLang: 'CV language', tpl: 'Template', accent: 'Color', tplClassic: 'Classic', tplModern: 'Modern', tplCompact: 'Compact', col1: 'Blue', col2: 'Green', col3: 'Burgundy', col4: 'Dark gray',
      atsNote: 'Every template is single column, real text, no photos or tables, so applicant systems read it correctly.',
      secPersonal: 'Personal details', fName: 'Full name', fTitle: 'Job title', fEmail: 'Email', fPhone: 'Mobile number', fCity: 'City, Country', fLink: 'LinkedIn or website (optional)',
      secSummary: 'Summary', sumHint: '2 to 4 lines about your experience and what you offer. Write it in your own words.',
      secExp: 'Experience', addExp: '+ Add job', secEdu: 'Education', addEdu: '+ Add education', secSkills: 'Skills', skillsHint: 'Separate skills with a comma or a new line.',
      secLangs: 'Languages', addLang: '+ Add language', secCourses: 'Courses and certificates', addCourse: '+ Add course',
      secData: 'Your data', dataNote: 'Everything is stored on this device only. Nothing is uploaded to a server.', backup: 'Backup', restore: 'Restore backup', clear: 'Clear all data',
      atsTitle: 'Applicant system check', pdf: '⬇ Save PDF', txt: 'Plain text (.txt)', doc: 'Word file (.doc)',
      pdfHint: 'In the print window choose "Save as PDF" and turn off "Headers and footers". The PDF keeps real, selectable text.',
      credit: 'Designed by Mohamed Elaidy',
      role: 'Job title', company: 'Company', city: 'City', from: 'From (e.g. 03/2021)', to: 'To (or: Present)', desc: 'Your duties and results, one point per line', remove: 'Remove',
      degree: 'Degree / major', school: 'University / school', note: 'Note (optional)', lname: 'Language', llevel: 'Level', cname: 'Course or certificate', corg: 'Issuer', cyear: 'Year',
      confirmClear: 'Delete all data from this device? You cannot undo this without a backup.', badFile: 'This is not a valid backup file.', restored: 'Restored.',
      c_name: 'Full name filled', c_email: 'Valid email', c_phone: 'Phone number', c_summary: 'Summary of 30+ characters', c_exp: 'At least one job with a start date', c_edu: 'Education entry', c_skills: 'At least five skills', c_bul: 'Job duties written as bullet points', c_title: 'Job title',
      c_len: 'Length is fine (about 2 pages or less)', empty: 'Start typing your details and your CV appears here.' }
  };
  var CVT = {
    ar: { summary: 'نبذة مختصرة', exp: 'الخبرات العملية', edu: 'التعليم', skills: 'المهارات', langs: 'اللغات', courses: 'الكورسات والشهادات', present: 'حتى الآن' },
    en: { summary: 'Professional Summary', exp: 'Work Experience', edu: 'Education', skills: 'Skills', langs: 'Languages', courses: 'Courses and Certifications', present: 'Present' }
  };
  var blank = function () { return { cvLang: 'ar', tpl: 'classic', accent: '#1f4e79', p: { name: '', title: '', email: '', phone: '', city: '', link: '' }, summary: '', exp: [], edu: [], skills: '', langs: [], courses: [] }; };
  var S = blank(), ui = 'ar';
  try { var raw = localStorage.getItem(KEY); if (raw) S = Object.assign(blank(), JSON.parse(raw)); ui = localStorage.getItem(UIKEY) || 'ar'; } catch (e) {}
  var $ = function (id) { return document.getElementById(id); };
  var t = function (k) { return (I18N[ui] && I18N[ui][k]) || I18N.ar[k] || k; };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  function lines(s) { return String(s || '').split(/\r?\n/).map(function (x) { return x.replace(/^[\s•\-–*]+/, '').trim(); }).filter(Boolean); }
  function skillsArr() { return String(S.skills || '').split(/[,،\n]/).map(function (x) { return x.trim(); }).filter(Boolean); }

  function applyUI() {
    document.documentElement.lang = ui; document.documentElement.dir = ui === 'ar' ? 'rtl' : 'ltr';
    document.querySelectorAll('[data-i18n]').forEach(function (el) { el.textContent = t(el.getAttribute('data-i18n')); });
    $('uiLang').textContent = ui === 'ar' ? 'EN' : 'AR';
    document.title = ui === 'ar' ? 'سيرتي — صانع السيرة الذاتية المتوافق مع أنظمة التوظيف' : 'Siraty — ATS-friendly CV maker';
    var cur = $('curVer'); if (cur) cur.textContent = (ui === 'ar' ? 'الإصدار ' : 'Version ') + (window.APP_VERSION || '');
    renderLists(); render();
  }

  var F = {
    exp: [['role', 'role'], ['company', 'company'], ['city', 'city'], ['from', 'from'], ['to', 'to'], ['desc', 'desc', 'ta']],
    edu: [['degree', 'degree'], ['school', 'school'], ['from', 'from'], ['to', 'to'], ['note', 'note']],
    langs: [['name', 'lname'], ['level', 'llevel']],
    courses: [['name', 'cname'], ['org', 'corg'], ['year', 'cyear']]
  };
  var HOST = { exp: 'expList', edu: 'eduList', langs: 'langList', courses: 'courseList' };
  function renderLists() {
    Object.keys(HOST).forEach(function (k) {
      var h = '';
      (S[k] || []).forEach(function (it, i) {
        h += '<div class="item" data-k="' + k + '" data-i="' + i + '"><div class="row">';
        F[k].forEach(function (f) {
          var v = esc(it[f[0]] || '');
          h += '<label class="' + (f[2] ? 'wide' : '') + '">' + (f[2] ? '<textarea rows="4" data-f="' + f[0] + '" placeholder="' + esc(t(f[1])) + '">' + v + '</textarea>' : '<input data-f="' + f[0] + '" placeholder="' + esc(t(f[1])) + '" value="' + v + '">') + '</label>';
        });
        h += '</div><button type="button" class="rm" data-rm="1">' + t('remove') + '</button></div>';
      });
      $(HOST[k]).innerHTML = h;
    });
  }
  function bindStatic() {
    ['cvLang', 'tpl', 'accent'].forEach(function (id) { $(id).value = S[id]; $(id).addEventListener('change', function () { S[id] = this.value; save(); render(); }); });
    ['name', 'title', 'email', 'phone', 'city', 'link'].forEach(function (f) { var el = $('p_' + f); el.value = S.p[f] || ''; el.addEventListener('input', function () { S.p[f] = this.value; save(); render(); }); });
    $('summary').value = S.summary; $('summary').addEventListener('input', function () { S.summary = this.value; save(); render(); });
    $('skills').value = S.skills; $('skills').addEventListener('input', function () { S.skills = this.value; save(); render(); });
    document.addEventListener('input', function (e) {
      var it = e.target.closest && e.target.closest('.item'); if (!it || !e.target.dataset.f) return;
      S[it.dataset.k][+it.dataset.i][e.target.dataset.f] = e.target.value; save(); render();
    });
    document.addEventListener('click', function (e) {
      var a = e.target.closest('[data-add]');
      if (a) { S[a.dataset.add].push({}); save(); renderLists(); render(); var last = document.querySelectorAll('#' + HOST[a.dataset.add] + ' .item'); if (last.length) { var inp = last[last.length - 1].querySelector('input'); inp && inp.focus(); } return; }
      var r = e.target.closest('[data-rm]');
      if (r) { var it = r.closest('.item'); S[it.dataset.k].splice(+it.dataset.i, 1); save(); renderLists(); render(); }
    });
    $('uiLang').addEventListener('click', function () { ui = ui === 'ar' ? 'en' : 'ar'; try { localStorage.setItem(UIKEY, ui); } catch (e) {} applyUI(); });
    $('tabs').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; document.querySelectorAll('#tabs button').forEach(function (x) { x.classList.toggle('on', x === b); }); $('layout').dataset.show = b.dataset.tab; window.scrollTo(0, 0); });
    $('printBtn').addEventListener('click', function () { window.print(); });
    $('txtBtn').addEventListener('click', function () { dl(toText(), 'text/plain;charset=utf-8', fname() + '.txt'); });
    $('docBtn').addEventListener('click', function () { var d = S.cvLang === 'ar' ? 'rtl' : 'ltr'; dl('<html xmlns:w="urn:schemas-microsoft-com:office:word"><head><meta charset="utf-8"><style>body{font-family:Arial,sans-serif;font-size:11pt}h1{font-size:20pt}h2{font-size:13pt;border-bottom:1px solid #999}</style></head><body dir="' + d + '">' + $('cv').innerHTML + '</body></html>', 'application/msword', fname() + '.doc'); });
    $('expJson').addEventListener('click', function () { dl(JSON.stringify(S, null, 2), 'application/json', 'siraty-backup.json'); });
    $('impJson').addEventListener('change', function () {
      var f = this.files[0]; if (!f) return; var rd = new FileReader();
      rd.onload = function () { try { var j = JSON.parse(rd.result); if (!j || typeof j !== 'object' || !j.p) throw 0; S = Object.assign(blank(), j); save(); location.reload(); } catch (e) { alert(t('badFile')); } };
      rd.readAsText(f);
    });
    $('clearAll').addEventListener('click', function () { if (confirm(t('confirmClear'))) { S = blank(); save(); location.reload(); } });
  }
  function fname() { return (S.p.name || 'CV').trim().replace(/[^\p{L}\p{N}]+/gu, '_') + '_CV'; }
  function dl(text, type, name) { if (window.desktop && window.desktop.saveFile) { window.desktop.saveFile(name, new Blob(['\ufeff' + text], { type: type })).then(function (r) { if (window.__saved) window.__saved(r); }).catch(function () {}); return; } var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + text], { type: type })); a.download = name; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500); }
  function range(it, T) { var a = (it.from || '').trim(), b = (it.to || '').trim(); if (!a && !b) return ''; return (a ? '<bdi>' + esc(a) + '</bdi>' : '') + (a && b ? ' – ' : '') + (b ? '<bdi>' + esc(b) + '</bdi>' : ''); }

  function contactBits() { var p = S.p; return [p.phone, p.email, p.city, p.link].map(function (x) { return (x || '').trim(); }).filter(Boolean); }
  function hasAny() { return S.p.name || S.p.title || S.summary || S.exp.length || S.edu.length || S.skills || S.langs.length || S.courses.length; }
  function render() {
    var T = CVT[S.cvLang], cv = $('cv'), dir = S.cvLang === 'ar' ? 'rtl' : 'ltr';
    cv.className = 'paper tpl-' + S.tpl; cv.dir = dir; cv.lang = S.cvLang; cv.style.setProperty('--ac', S.accent);
    if (!hasAny()) { cv.innerHTML = '<p class="emptyCv">' + esc(t('empty')) + '</p>'; ats(); return; }
    var p = S.p, h = '';
    h += '<header class="cvh">' + (p.name ? '<h1>' + esc(p.name) + '</h1>' : '') + (p.title ? '<div class="jt">' + esc(p.title) + '</div>' : '');
    var cb = contactBits(); if (cb.length) h += '<p class="ct">' + cb.map(function (x) { return '<span dir="auto">' + esc(x) + '</span>'; }).join(' | ') + '</p>';
    h += '</header>';
    if ((S.summary || '').trim()) h += '<section><h2>' + T.summary + '</h2><p>' + esc(S.summary.trim()) + '</p></section>';
    var ex = S.exp.filter(function (x) { return x.role || x.company || x.desc; });
    if (ex.length) { h += '<section><h2>' + T.exp + '</h2>'; ex.forEach(function (x) {
      var to = (x.to || '').trim(); var r = range(x, T);
      h += '<div class="it"><div class="l1"><b>' + esc(x.role || '') + '</b>' + (r ? '<span class="dt">' + r + '</span>' : '') + '</div>';
      var l2 = [x.company, x.city].map(function (v) { return (v || '').trim(); }).filter(Boolean).join(' | '); if (l2) h += '<div class="l2">' + esc(l2) + '</div>';
      var bl = lines(x.desc); if (bl.length) h += '<ul>' + bl.map(function (b) { return '<li>' + esc(b) + '</li>'; }).join('') + '</ul>'; h += '</div>'; }); h += '</section>'; }
    var ed = S.edu.filter(function (x) { return x.degree || x.school; });
    if (ed.length) { h += '<section><h2>' + T.edu + '</h2>'; ed.forEach(function (x) { var r = range(x, T);
      h += '<div class="it"><div class="l1"><b>' + esc(x.degree || '') + '</b>' + (r ? '<span class="dt">' + r + '</span>' : '') + '</div>' + (x.school ? '<div class="l2">' + esc(x.school) + '</div>' : '') + (x.note ? '<p>' + esc(x.note) + '</p>' : '') + '</div>'; }); h += '</section>'; }
    var sk = skillsArr(); if (sk.length) h += '<section><h2>' + T.skills + '</h2><p>' + sk.map(esc).join(' | ') + '</p></section>';
    var lg = S.langs.filter(function (x) { return x.name; }); if (lg.length) h += '<section><h2>' + T.langs + '</h2><p>' + lg.map(function (x) { return esc(x.name) + (x.level ? ' (' + esc(x.level) + ')' : ''); }).join(' | ') + '</p></section>';
    var co = S.courses.filter(function (x) { return x.name; }); if (co.length) { h += '<section><h2>' + T.courses + '</h2><ul>' + co.map(function (x) { return '<li>' + esc([x.name, x.org, x.year].map(function (v) { return (v || '').trim(); }).filter(Boolean).join(' | ')) + '</li>'; }).join('') + '</ul></section>'; }
    cv.innerHTML = h; ats();
  }
  function plain(s) { return String(s).replace(/<\/?bdi>/g, '').replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&#39;/g,"'"); }
  function toText() {
    var T = CVT[S.cvLang], p = S.p, o = [];
    if (p.name) o.push(p.name); if (p.title) o.push(p.title); var cb = contactBits(); if (cb.length) o.push(cb.join(' | '));
    if ((S.summary || '').trim()) o.push('', T.summary.toUpperCase(), S.summary.trim());
    var ex = S.exp.filter(function (x) { return x.role || x.company || x.desc; });
    if (ex.length) { o.push('', T.exp.toUpperCase()); ex.forEach(function (x) { o.push([x.role, x.company, x.city, plain(range(x))].filter(Boolean).join(' | ')); lines(x.desc).forEach(function (b) { o.push('- ' + b); }); o.push(''); }); }
    var ed = S.edu.filter(function (x) { return x.degree || x.school; });
    if (ed.length) { o.push(T.edu.toUpperCase()); ed.forEach(function (x) { o.push([x.degree, x.school, plain(range(x))].filter(Boolean).join(' | ')); }); o.push(''); }
    var sk = skillsArr(); if (sk.length) o.push(T.skills.toUpperCase(), sk.join(', '), '');
    var lg = S.langs.filter(function (x) { return x.name; }); if (lg.length) o.push(T.langs.toUpperCase(), lg.map(function (x) { return x.name + (x.level ? ' (' + x.level + ')' : ''); }).join(', '), '');
    var co = S.courses.filter(function (x) { return x.name; }); if (co.length) { o.push(T.courses.toUpperCase()); co.forEach(function (x) { o.push('- ' + [x.name, x.org, x.year].filter(Boolean).join(' | ')); }); }
    return o.join('\n');
  }
  function ats() {
    var p = S.p, ex = S.exp.filter(function (x) { return x.role || x.company; });
    var bul = ex.length && ex.every(function (x) { return lines(x.desc).length >= 1; });
    var words = toText().split(/\s+/).filter(Boolean).length;
    var cks = [
      ['c_name', (p.name || '').trim().split(/\s+/).length >= 2], ['c_title', !!(p.title || '').trim()],
      ['c_email', /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test((p.email || '').trim())], ['c_phone', (p.phone || '').replace(/\D/g, '').length >= 8],
      ['c_summary', (S.summary || '').trim().length >= 30], ['c_exp', ex.some(function (x) { return (x.from || '').trim(); })],
      ['c_bul', !!bul], ['c_edu', S.edu.some(function (x) { return x.degree || x.school; })], ['c_skills', skillsArr().length >= 5], ['c_len', words > 0 && words <= 900]
    ];
    var ok = cks.filter(function (c) { return c[1]; }).length, pct = Math.round(ok / cks.length * 100);
    $('scoreBar').style.width = pct + '%'; $('scoreTxt').textContent = pct + '%';
    $('atsList').innerHTML = cks.map(function (c) { return '<li class="' + (c[1] ? 'ok' : 'no') + '"><span aria-hidden="true">' + (c[1] ? '✓' : '○') + '</span> ' + esc(t(c[0])) + '</li>'; }).join('');
  }
  function fit() {
    var w = $('paperBox'), p = $('cv'); if (!w || !p) return;
    var avail = w.parentNode.clientWidth, s = Math.min(1, avail / 794);
    p.style.transformOrigin = document.documentElement.dir === 'rtl' ? 'top right' : 'top left'; p.style.transform = s < 1 ? 'scale(' + s + ')' : '';
    p.style.marginInline = '0';
    w.style.height = (p.offsetHeight * s) + 'px';
    w.style.width = (794 * s) + 'px';
  }
  var _render = render; render = function () { _render(); fit(); };
  window.addEventListener('resize', fit); window.addEventListener('beforeprint', function () { var p = $('cv'); p.style.transform = ''; $('paperBox').style.cssText = ''; }); window.addEventListener('afterprint', fit);
  new MutationObserver(fit).observe($('layout'), { attributes: true });
  bindStatic(); applyUI();
  window.addEventListener('load', function () { var cur = $('curVer'); if (cur) cur.textContent = (ui === 'ar' ? 'الإصدار ' : 'Version ') + (window.APP_VERSION || ''); });
})();
