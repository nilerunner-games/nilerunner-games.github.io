const VERSION = '1.0.0';
const FEED = 'https://nilerunner-games.github.io/apps/tasaddur/version.json';
(function () {
  'use strict';
  var T = {
    ar: { name: 'تصدّر', tag: 'ترتيب تطبيقك في App Store من شريط القوائم', theme: 'الوضع', h: 'اعرف تطبيقك واقف فين فعلاً في نتائج بحث App Store',
      sub: 'اختار تطبيقك، ضيف كلمات البحث اللي تهمك، وتصدّر بيقولك ترتيبك الحقيقي لكل كلمة وإيه أقرب منافس فوقك. أرقام من نتائج بحث App Store نفسها، مش تقديرات ولا أرقام متخمّنة.',
      c1t: 'من شريط القوائم', c1p: 'أيقونة في شريط القوائم بتفتح نافذة صغيرة: اختار التطبيق، تابع الكلمات، وافتح النافذة الكاملة لما تحتاج تفاصيل.',
      c2t: 'ترتيب حقيقي', c2p: 'كل رقم هو مكان تطبيقك فعلاً في نتائج البحث وقت الفحص. لو التطبيق مش ظاهر في نتائج البحث (لحد ٢٠٠ نتيجة)، بنقولك كده بدل ما نخمّن.',
      c3t: 'حركة ومنافس', c3p: 'بيحتفظ بتاريخ فحوصك على جهازك بس، فتشوف الترتيب طلع ولا نزل، وأقرب منافس فوقك في نفس الكلمة. تقدر تفحص في ٦ دول.',
      lt: 'حدود واضحة', lp: 'أبل مابتنشرش حجم بحث الكلمات ولا اقتراحات الكتابة، فتصدّر مابيعرضش أرقام زيارات. بيقيس ترتيبك الحقيقي بس. بياناتك بتتحفظ على جهازك ومابنجمعش أي حاجة.',
      dlMacI: 'تحميل لماك (Intel)', dlMacA: 'تحميل لماك (Apple Silicon)', dlWin: 'تحميل لويندوز', ver: 'الإصدار ', check: 'تحقق من التحديثات', newv: 'فيه نسخة جديدة ', get: 'تحميل', latest: 'أنت على آخر نسخة', desktop: 'برنامج سطح مكتب لماك وويندوز. مفيش نسخة موبايل لأنه شغال من شريط القوائم.' },
    en: { name: 'Tasaddur', tag: 'Your App Store rank, from the menu bar', theme: 'Theme', h: 'See where your app really ranks in App Store search',
      sub: 'Pick your app, add the keywords you care about, and Tasaddur shows your real position for each one and the nearest competitor above you. Numbers come straight from App Store search results, never estimates.',
      c1t: 'Lives in the menu bar', c1p: 'A menu bar icon opens a small popover: pick your app, track keywords, and open the full window when you need detail.',
      c2t: 'Real rank', c2p: 'Every number is where your app actually sat in search results at check time. If it is outside the results Apple returns (up to 200) we say so instead of guessing.',
      c3t: 'Movement and rival', c3p: 'Your check history stays on your device, so you see if rank went up or down, plus the nearest competitor above you. Check in 6 countries.',
      lt: 'Clear limits', lp: 'Apple does not publish keyword search volume or typing suggestions, so Tasaddur shows no traffic numbers. It measures your real rank only. Your data stays on your device and nothing is collected.',
      dlMacI: 'Download for Mac (Intel)', dlMacA: 'Download for Mac (Apple Silicon)', dlWin: 'Download for Windows', ver: 'Version ', check: 'Check for updates', newv: 'New version ', get: 'Download', latest: 'You are on the latest version', desktop: 'Desktop app for Mac and Windows. No phone version since it lives in the menu bar.' }
  };
  var lang = 'ar'; try { lang = localStorage.getItem('tasaddur.ui') || 'ar'; } catch (e) {}
  var feed = null;
  function paint() {
    var d = T[lang];
    document.documentElement.lang = lang; document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.querySelectorAll('[data-i18n]').forEach(function (el) { var k = el.getAttribute('data-i18n'); if (d[k]) el.textContent = d[k]; });
    document.getElementById('langBtn').textContent = lang === 'ar' ? 'EN' : 'عربي';
    document.title = lang === 'ar' ? 'تصدّر — ترتيب تطبيقك في App Store من شريط القوائم' : 'Tasaddur — your App Store rank from the menu bar';
    var dl = document.getElementById('dl'); dl.innerHTML = '';
    var dls = (feed && feed.downloads) || null;
    if (dls) {
      [['mac_intel', 'dlMacI', true], ['mac_arm', 'dlMacA', false], ['windows', 'dlWin', false]].forEach(function (r) {
        if (!dls[r[0]]) return;
        var a = document.createElement('a'); a.className = 'btn' + (r[2] ? ' primary' : ''); a.href = dls[r[0]]; a.textContent = d[r[1]]; dl.appendChild(a);
      });
    }
    var cb = document.createElement('button'); cb.className = 'btn'; cb.type = 'button'; cb.textContent = d.check; cb.onclick = function () { load(true); }; dl.appendChild(cb);
    var v = d.ver + (feed ? feed.version : VERSION);
    document.getElementById('verNote').textContent = v + ' · ' + d.desktop;
    document.getElementById('verFoot').textContent = v;
    var dark = document.documentElement.dataset.theme === 'dark';
    document.getElementById('shotFull').src = dark ? 'shot-full-dark.png' : 'shot-full-light.png';
    document.getElementById('shotPop').src = dark ? 'shot-pop-dark.png' : 'shot-pop-light.png';
  }
  function cmp(a, b) { var x = String(a).split('.').map(Number), y = String(b).split('.').map(Number); for (var i = 0; i < 3; i++) { if ((x[i] || 0) > (y[i] || 0)) return 1; if ((x[i] || 0) < (y[i] || 0)) return -1; } return 0; }
  function load(manual) {
    fetch(FEED + '?t=' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (j) {
      feed = j; paint();
      var bar = document.getElementById('updBar');
      if (cmp(j.version, VERSION) > 0) {
        document.getElementById('updTxt').textContent = T[lang].newv + j.version;
        var b = document.getElementById('updBtn'); b.textContent = T[lang].get; b.onclick = function () { location.reload(); };
        bar.hidden = false;
      } else if (manual) {
        document.getElementById('updTxt').textContent = T[lang].latest; document.getElementById('updBtn').textContent = 'OK';
        document.getElementById('updBtn').onclick = function () { bar.hidden = true; }; bar.hidden = false;
      }
    }).catch(function () { paint(); });
  }
  document.getElementById('langBtn').onclick = function () { lang = lang === 'ar' ? 'en' : 'ar'; try { localStorage.setItem('tasaddur.ui', lang); } catch (e) {} paint(); };
  document.getElementById('themeBtn').onclick = function () {
    var t = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = t; try { localStorage.setItem('tasaddur.theme', t); } catch (e) {} paint();
  };
  paint(); load(false);
})();
