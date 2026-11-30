/* مواقيت — منطق التطبيق: حساب المواقيت، العدّاد، القبلة، الجدول الشهري، الإعدادات، والتنبيهات */
(function () {
  'use strict';
  const E = window.PrayerEngine;
  const KEY = 'prayer.settings.v1';

  /* ------------------------------ الترجمات ------------------------------ */
  const I18N = {
    ar: {
      appName: 'مواقيت', tagline: 'مواقيت الصلاة والقبلة', locate: '📍 حدد موقعي', change: 'تغيير',
      nextPrayer: 'الصلاة القادمة', remaining: 'متبقي',
      midnight: 'منتصف الليل', lastThird: 'الثلث الأخير من الليل',
      nightHint: 'الثلث الأخير بيبدأ من منتصف الليل لصلاة الفجر — وقت الدعاء المستجاب.',
      enableReminders: '🔔 شغّل تنبيه الأذان',
      fromNorth: 'درجة من الشمال', distance: 'المسافة للكعبة', heading: 'اتجاه الجهاز',
      qiblaHint: 'لف الموبايل لحد ما السهم يبقى أخضر — كده أنت متجه للقبلة.',
      startCompass: 'شغّل البوصلة', qiblaHow: 'إزاي تستخدم البوصلة',
      qstep1: 'سيب الموبايل أفقي وحاول تبعّد عن الحديد والأجهزة الكهربائية.',
      qstep2: 'حرّك الموبايل على شكل رقم 8 مرة أو مرتين لمعايرة البوصلة.',
      qstep3: 'لو البوصلة مش متاحة على جهازك، الزاوية المكتوبة فوق محسوبة من إحداثياتك وممكن تستخدمها ببوصلة عادية.',
      day: 'اليوم', fajr: 'الفجر', sunrise: 'الشروق', dhuhr: 'الظهر', asr: 'العصر', maghrib: 'المغرب', isha: 'العشاء',
      print: '🖨️ اطبع الجدول', location: 'الموقع', city: 'المدينة', lat: 'خط العرض', lon: 'خط الطول',
      useGeo: 'استخدم موقعي الحالي (GPS)', calc: 'طريقة الحساب', method: 'الطريقة', asrMadhab: 'مذهب العصر',
      shafi: 'الجمهور (شافعي/مالكي/حنبلي)', hanafi: 'حنفي', dhuhrAdd: 'زيادة الظهر (دقايق)',
      hijriAdj: 'تعديل التاريخ الهجري (أيام)', clockFmt: 'نظام الوقت', h12: '12 ساعة', h24: '24 ساعة',
      methodHint: 'الطريقة المصرية (الهيئة المصرية العامة للمساحة): الفجر 19.5° والعشاء 17.5°.',
      tune: 'تعديل كل صلاة بالدقايق',
      tuneHint: 'لو تقويم مسجدك بيختلف دقيقة أو دقيقتين، ظبّط هنا عشان المواقيت تطابق اللي بتسمعه.',
      resetOffsets: 'رجّع التعديلات للصفر', reminders: 'التنبيهات', remOn: 'تنبيه عند دخول الوقت',
      preOn: 'تنبيه قبل الصلاة', soundOn: 'صوت أذان قصير', preMin: 'قبل الصلاة بـ (دقايق)',
      remHint: 'التنبيه بيشتغل والتطبيق مفتوح أو مثبّت على الشاشة. لو قفلته، المتصفح مش بيسمح بتنبيهات.',
      resetAll: 'رجّع كل الإعدادات', copyCfg: 'انسخ الإعدادات',
      tabTimes: 'المواقيت', tabQibla: 'القبلة', tabMonth: 'الشهر', tabSettings: 'الإعدادات',
      dlLabel: 'نزّل البرنامج على جهازك:', footNote: 'مجاني بالكامل · بدون إعلانات · بدون حساب · بياناتك على جهازك ·',
      inMins: 'بعد {n} دقيقة', inHours: 'بعد {h} س {m} د', now: 'دلوقتي', passed: 'عدّت',
      notifOn: 'التنبيهات شغالة', notifOff: 'التنبيهات مقفولة', notifBlocked: 'المتصفح مانع التنبيهات — فعّلها من إعدادات الموقع',
      locDone: 'تم تحديد موقعك', locFail: 'مش قادر أحدد موقعك — اختار مدينتك من الإعدادات',
      compassOn: 'البوصلة شغالة — لف الموبايل', compassNone: 'جهازك مش فيه بوصلة — استخدم الزاوية المكتوبة',
      tuned: 'التعديلات بتتطبق فوراً', copied: 'تم نسخ الإعدادات', alarmAt: 'حان وقت صلاة {p}',
      monthNote: 'المواقيت محسوبة على إحداثيات موقعك الحالي.', today: 'النهاردة',
      settingsSaved: 'الإعدادات محفوظة على جهازك', beforePrayer: 'قبل {p} بـ {m} دقيقة'
    },
    en: {
      appName: 'Mawaqit', tagline: 'Prayer times & Qibla', locate: '📍 Locate me', change: 'Change',
      nextPrayer: 'Next prayer', remaining: 'left',
      midnight: 'Islamic midnight', lastThird: 'Last third of the night',
      nightHint: 'The last third runs from Islamic midnight to Fajr, a time of accepted supplication.',
      enableReminders: '🔔 Turn on prayer alerts',
      fromNorth: 'degrees from north', distance: 'Distance to Kaaba', heading: 'Device heading',
      qiblaHint: 'Turn the phone until the arrow turns green, then you face the Qibla.',
      startCompass: 'Start compass', qiblaHow: 'How to use the compass',
      qstep1: 'Hold the phone flat and away from metal or electrical devices.',
      qstep2: 'Move the phone in a figure 8 once or twice to calibrate.',
      qstep3: 'If your device has no compass, use the bearing shown above with a regular compass.',
      day: 'Day', fajr: 'Fajr', sunrise: 'Sunrise', dhuhr: 'Dhuhr', asr: 'Asr', maghrib: 'Maghrib', isha: 'Isha',
      print: '🖨️ Print timetable', location: 'Location', city: 'City', lat: 'Latitude', lon: 'Longitude',
      useGeo: 'Use my current location (GPS)', calc: 'Calculation', method: 'Method', asrMadhab: 'Asr madhab',
      shafi: 'Standard (Shafi, Maliki, Hanbali)', hanafi: 'Hanafi', dhuhrAdd: 'Dhuhr offset (minutes)',
      hijriAdj: 'Hijri date adjustment (days)', clockFmt: 'Clock', h12: '12-hour', h24: '24-hour',
      methodHint: 'Egyptian method (Egyptian General Authority of Survey): Fajr 19.5°, Isha 17.5°.',
      tune: 'Fine-tune each prayer',
      tuneHint: 'If your mosque timetable differs by a minute or two, adjust it here so the times match.',
      resetOffsets: 'Reset offsets', reminders: 'Alerts', remOn: 'Alert when the time enters',
      preOn: 'Alert before the prayer', soundOn: 'Short adhan tone', preMin: 'Minutes before',
      remHint: 'Alerts work while the app is open or installed. Closed, the browser blocks them.',
      resetAll: 'Reset everything', copyCfg: 'Copy settings',
      tabTimes: 'Times', tabQibla: 'Qibla', tabMonth: 'Month', tabSettings: 'Settings',
      dlLabel: 'Download the desktop app:', footNote: 'Free · no ads · no account · your data stays on your device ·',
      inMins: 'in {n} min', inHours: 'in {h}h {m}m', now: 'now', passed: 'past',
      notifOn: 'Alerts are on', notifOff: 'Alerts are off', notifBlocked: 'The browser blocks notifications — enable them in site settings',
      locDone: 'Location found', locFail: 'Could not get your location — pick a city in Settings',
      compassOn: 'Compass running — turn the phone', compassNone: 'No compass on this device — use the bearing above',
      tuned: 'Changes apply instantly', copied: 'Settings copied', alarmAt: 'It is time for {p}',
      monthNote: 'Times are calculated for your current coordinates.', today: 'Today',
      settingsSaved: 'Settings saved on your device', beforePrayer: '{p} in {m} minutes'
    }
  };

  /* ------------------------------ الطرق ------------------------------ */
  const METHODS = [
    { id: 'egyptian', fajr: 19.5, isha: 17.5, dhuhrMinutes: 1, ar: 'مصر (الهيئة المصرية العامة للمساحة)', en: 'Egyptian (Survey Authority)' },
    { id: 'umm_al_qura', fajr: 18.5, ishaMinutes: 90, dhuhrMinutes: 0, ar: 'أم القرى — مكة المكرمة', en: 'Umm al-Qura (Makkah)' },
    { id: 'mwl', fajr: 18, isha: 17, dhuhrMinutes: 0, ar: 'رابطة العالم الإسلامي', en: 'Muslim World League' },
    { id: 'isna', fajr: 15, isha: 15, dhuhrMinutes: 0, ar: 'أمريكا الشمالية (ISNA)', en: 'ISNA (North America)' },
    { id: 'karachi', fajr: 18, isha: 18, dhuhrMinutes: 0, ar: 'كراتشي — باكستان', en: 'Karachi' },
    { id: 'dubai', fajr: 18.2, isha: 18.2, dhuhrMinutes: 0, ar: 'دبي — الإمارات', en: 'Dubai' },
    { id: 'kuwait', fajr: 18, isha: 17.5, dhuhrMinutes: 0, ar: 'الكويت', en: 'Kuwait' },
    { id: 'qatar', fajr: 18, isha: 18, dhuhrMinutes: 0, ar: 'قطر', en: 'Qatar' },
    { id: 'turkey', fajr: 18, isha: 17, dhuhrMinutes: 0, ar: 'تركيا (ديانت)', en: 'Turkey (Diyanet)' },
    { id: 'singapore', fajr: 20, isha: 18, dhuhrMinutes: 0, ar: 'سنغافورة', en: 'Singapore' }
  ];

  /* ------------------------------ المدن ------------------------------ */
  const CITIES = [
    { ar: 'القاهرة', en: 'Cairo', lat: 30.0444, lon: 31.2357, m: 'egyptian' },
    { ar: 'الجيزة', en: 'Giza', lat: 30.0131, lon: 31.2089, m: 'egyptian' },
    { ar: 'الإسكندرية', en: 'Alexandria', lat: 31.2001, lon: 29.9187, m: 'egyptian' },
    { ar: 'المنصورة', en: 'Mansoura', lat: 31.0409, lon: 31.3785, m: 'egyptian' },
    { ar: 'طنطا', en: 'Tanta', lat: 30.7865, lon: 31.0004, m: 'egyptian' },
    { ar: 'الزقازيق', en: 'Zagazig', lat: 30.5877, lon: 31.502, m: 'egyptian' },
    { ar: 'دمنهور', en: 'Damanhour', lat: 31.0341, lon: 30.4682, m: 'egyptian' },
    { ar: 'كفر الشيخ', en: 'Kafr El-Sheikh', lat: 31.1107, lon: 30.9388, m: 'egyptian' },
    { ar: 'بنها', en: 'Banha', lat: 30.4667, lon: 31.1833, m: 'egyptian' },
    { ar: 'شبين الكوم', en: 'Shebin El-Kom', lat: 30.5544, lon: 31.0096, m: 'egyptian' },
    { ar: 'بورسعيد', en: 'Port Said', lat: 31.2653, lon: 32.3019, m: 'egyptian' },
    { ar: 'الإسماعيلية', en: 'Ismailia', lat: 30.5965, lon: 32.2715, m: 'egyptian' },
    { ar: 'السويس', en: 'Suez', lat: 29.9668, lon: 32.5498, m: 'egyptian' },
    { ar: 'دمياط', en: 'Damietta', lat: 31.4165, lon: 31.8133, m: 'egyptian' },
    { ar: 'الفيوم', en: 'Fayoum', lat: 29.3084, lon: 30.8428, m: 'egyptian' },
    { ar: 'بني سويف', en: 'Beni Suef', lat: 29.0661, lon: 31.0994, m: 'egyptian' },
    { ar: 'المنيا', en: 'Minya', lat: 28.1099, lon: 30.7503, m: 'egyptian' },
    { ar: 'أسيوط', en: 'Assiut', lat: 27.1809, lon: 31.1837, m: 'egyptian' },
    { ar: 'سوهاج', en: 'Sohag', lat: 26.5591, lon: 31.6957, m: 'egyptian' },
    { ar: 'قنا', en: 'Qena', lat: 26.1551, lon: 32.716, m: 'egyptian' },
    { ar: 'الأقصر', en: 'Luxor', lat: 25.6872, lon: 32.6396, m: 'egyptian' },
    { ar: 'أسوان', en: 'Aswan', lat: 24.0889, lon: 32.8998, m: 'egyptian' },
    { ar: 'البحر الأحمر (الغردقة)', en: 'Hurghada', lat: 27.2579, lon: 33.8116, m: 'egyptian' },
    { ar: 'مرسى مطروح', en: 'Marsa Matruh', lat: 31.3543, lon: 27.2373, m: 'egyptian' },
    { ar: 'شرم الشيخ', en: 'Sharm El-Sheikh', lat: 27.9158, lon: 34.3299, m: 'egyptian' },
    { ar: 'العريش', en: 'Arish', lat: 31.1316, lon: 33.7984, m: 'egyptian' },
    { ar: 'مكة المكرمة', en: 'Makkah', lat: 21.4225, lon: 39.8262, m: 'umm_al_qura' },
    { ar: 'المدينة المنورة', en: 'Madinah', lat: 24.4686, lon: 39.6142, m: 'umm_al_qura' },
    { ar: 'جدة', en: 'Jeddah', lat: 21.4858, lon: 39.1925, m: 'umm_al_qura' },
    { ar: 'الرياض', en: 'Riyadh', lat: 24.7136, lon: 46.6753, m: 'umm_al_qura' },
    { ar: 'دبي', en: 'Dubai', lat: 25.2048, lon: 55.2708, m: 'dubai' },
    { ar: 'أبوظبي', en: 'Abu Dhabi', lat: 24.4539, lon: 54.3773, m: 'dubai' },
    { ar: 'الكويت', en: 'Kuwait City', lat: 29.3759, lon: 47.9774, m: 'kuwait' },
    { ar: 'الدوحة', en: 'Doha', lat: 25.2854, lon: 51.531, m: 'qatar' },
    { ar: 'المنامة', en: 'Manama', lat: 26.2285, lon: 50.586, m: 'umm_al_qura' },
    { ar: 'مسقط', en: 'Muscat', lat: 23.588, lon: 58.3829, m: 'umm_al_qura' },
    { ar: 'عمّان', en: 'Amman', lat: 31.9539, lon: 35.9106, m: 'mwl' },
    { ar: 'بيروت', en: 'Beirut', lat: 33.8938, lon: 35.5018, m: 'mwl' },
    { ar: 'دمشق', en: 'Damascus', lat: 33.5138, lon: 36.2765, m: 'mwl' },
    { ar: 'بغداد', en: 'Baghdad', lat: 33.3152, lon: 44.3661, m: 'karachi' },
    { ar: 'الخرطوم', en: 'Khartoum', lat: 15.5007, lon: 32.5599, m: 'egyptian' },
    { ar: 'طرابلس', en: 'Tripoli', lat: 32.8872, lon: 13.1913, m: 'mwl' },
    { ar: 'تونس', en: 'Tunis', lat: 36.8065, lon: 10.1815, m: 'mwl' },
    { ar: 'الجزائر', en: 'Algiers', lat: 36.7538, lon: 3.0588, m: 'mwl' },
    { ar: 'الدار البيضاء', en: 'Casablanca', lat: 33.5731, lon: -7.5898, m: 'mwl' },
    { ar: 'إستانبول', en: 'Istanbul', lat: 41.0082, lon: 28.9784, m: 'turkey' },
    { ar: 'لندن', en: 'London', lat: 51.5074, lon: -0.1278, m: 'mwl' },
    { ar: 'باريس', en: 'Paris', lat: 48.8566, lon: 2.3522, m: 'mwl' },
    { ar: 'برلين', en: 'Berlin', lat: 52.52, lon: 13.405, m: 'mwl' },
    { ar: 'نيويورك', en: 'New York', lat: 40.7128, lon: -74.006, m: 'isna' },
    { ar: 'تورنتو', en: 'Toronto', lat: 43.6532, lon: -79.3832, m: 'isna' },
    { ar: 'كوالالمبور', en: 'Kuala Lumpur', lat: 3.139, lon: 101.6869, m: 'singapore' },
    { ar: 'جاكرتا', en: 'Jakarta', lat: -6.2088, lon: 106.8456, m: 'singapore' }
  ];

  const NAMES = { fajr: 'fajr', sunrise: 'sunrise', dhuhr: 'dhuhr', asr: 'asr', maghrib: 'maghrib', isha: 'isha' };
  const ICONS = { fajr: '🌅', sunrise: '☀️', dhuhr: '🕛', asr: '🌤️', maghrib: '🌇', isha: '🌙' };
  const PRAYERS = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];

  /* ------------------------------ الإعدادات ------------------------------ */
  const DEFAULTS = {
    cityIdx: 0, lat: 30.0444, lon: 31.2357, place: { ar: 'القاهرة', en: 'Cairo' },
    method: 'egyptian', asrFactor: 1, dhuhrMinutes: 1, hijriAdj: 0, clock12: true,
    offsets: { fajr: 0, sunrise: 0, dhuhr: 0, asr: 0, maghrib: 0, isha: 0 },
    remOn: false, preOn: false, preMin: 15, soundOn: true, lang: 'ar'
  };
  let S = load();

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return JSON.parse(JSON.stringify(DEFAULTS));
      const o = JSON.parse(raw);
      const merged = Object.assign(JSON.parse(JSON.stringify(DEFAULTS)), o);
      merged.offsets = Object.assign({ fajr: 0, sunrise: 0, dhuhr: 0, asr: 0, maghrib: 0, isha: 0 }, o.offsets || {});
      return merged;
    } catch (e) { return JSON.parse(JSON.stringify(DEFAULTS)); }
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }

  const $ = (id) => document.getElementById(id);
  const t = (k) => (I18N[S.lang] && I18N[S.lang][k]) || I18N.ar[k] || k;
  const cityName = () => (S.place && (S.place[S.lang] || S.place.ar)) || (S.lang === 'ar' ? 'موقعي' : 'My location');

  /* ------------------------------ الحساب ------------------------------ */
  function method() {
    return METHODS.find((m) => m.id === S.method) || METHODS[0];
  }

  function tzFor(date) { return -date.getTimezoneOffset() / 60; }

  function timesFor(date) {
    const m = method();
    const opts = {
      lat: S.lat, lon: S.lon, tz: tzFor(date),
      fajr: m.fajr, isha: m.isha === undefined ? 0 : m.isha,
      ishaMinutes: m.ishaMinutes,
      asrFactor: Number(S.asrFactor) || 1,
      dhuhrMinutes: S.dhuhrMinutes === undefined ? m.dhuhrMinutes : S.dhuhrMinutes,
      offsets: S.offsets
    };
    if (m.ishaMinutes === undefined) delete opts.ishaMinutes;
    return E.prayerTimes(date, opts);
  }

  function toMinutes(hhmm) {
    if (!hhmm) return null;
    const [h, m] = hhmm.split(':').map(Number);
    return h * 60 + m;
  }

  function fmtTime(hhmm) {
    if (!hhmm) return '--:--';
    const [h, m] = hhmm.split(':').map(Number);
    if (!S.clock12) return hhmm;
    const suffix = S.lang === 'ar' ? (h < 12 ? 'ص' : 'م') : (h < 12 ? 'AM' : 'PM');
    let hh = h % 12; if (hh === 0) hh = 12;
    return hh + ':' + String(m).padStart(2, '0') + ' ' + suffix;
  }

  function hijriString(date) {
    const d = new Date(date.getTime());
    d.setDate(d.getDate() + (Number(S.hijriAdj) || 0));
    try {
      return new Intl.DateTimeFormat(S.lang === 'ar' ? 'ar-EG-u-ca-islamic-umalqura' : 'en-US-u-ca-islamic-umalqura',
        { day: 'numeric', month: 'long', year: 'numeric' }).format(d);
    } catch (e) { return ''; }
  }

  function gregString(date) {
    try {
      return new Intl.DateTimeFormat(S.lang === 'ar' ? 'ar-EG' : 'en-GB',
        { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(date);
    } catch (e) { return date.toDateString(); }
  }

  /* المواقيت ككائنات تاريخ لليوم الحالي (بعد تعديل تجاوز منتصف الليل) */
  function dayPrayers(base) {
    const times = timesFor(base);
    const out = {};
    Object.keys(NAMES).forEach((k) => {
      const mins = toMinutes(times[k]);
      if (mins === null) { out[k] = null; return; }
      const d = new Date(base.getFullYear(), base.getMonth(), base.getDate(), 0, 0, 0, 0);
      d.setMinutes(mins);
      out[k] = d;
    });
    return { times, list: out };
  }

  function nextPrayer(now) {
    const today = dayPrayers(now);
    for (const k of PRAYERS) {
      const d = today.list[k];
      if (d && d > now) return { key: k, at: d, day: today };
    }
    const tm = new Date(now.getTime() + 86400000);
    const tomorrow = dayPrayers(tm);
    return { key: 'fajr', at: tomorrow.list.fajr, day: tomorrow };
  }

  function prevPrayer(now, next) {
    const today = dayPrayers(now);
    let best = null;
    PRAYERS.forEach((k) => {
      const d = today.list[k];
      if (d && d <= now && (!best || d > best)) best = d;
    });
    if (!best) {
      const y = dayPrayers(new Date(now.getTime() - 86400000));
      best = y.list.isha;
    }
    return best;
  }

  /* ------------------------------ الرسم ------------------------------ */
  function applyLang() {
    document.documentElement.lang = S.lang;
    document.documentElement.dir = S.lang === 'ar' ? 'rtl' : 'ltr';
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const k = el.getAttribute('data-i18n');
      const v = I18N[S.lang][k];
      if (v) el.textContent = v;
    });
    $('langBtn').textContent = S.lang === 'ar' ? 'EN' : 'ع';
    buildCitySelect();
    buildMethodSelect();
    renderAll();
  }

  function buildCitySelect() {
    const sel = $('citySel');
    sel.innerHTML = '';
    CITIES.forEach((c, i) => {
      const o = document.createElement('option');
      o.value = String(i);
      o.textContent = S.lang === 'ar' ? c.ar : c.en;
      sel.appendChild(o);
    });
    const custom = document.createElement('option');
    custom.value = 'custom';
    custom.textContent = S.lang === 'ar' ? 'إحداثيات يدوية' : 'Manual coordinates';
    sel.appendChild(custom);
    sel.value = String(S.cityIdx);
  }

  function buildMethodSelect() {
    const sel = $('methodSel');
    sel.innerHTML = '';
    METHODS.forEach((m) => {
      const o = document.createElement('option');
      o.value = m.id;
      o.textContent = S.lang === 'ar' ? m.ar : m.en;
      sel.appendChild(o);
    });
    sel.value = S.method;
  }

  function buildOffsetGrid() {
    const g = $('offsetGrid');
    g.innerHTML = '';
    Object.keys(NAMES).forEach((k) => {
      const d = document.createElement('div');
      const lab = document.createElement('label');
      lab.setAttribute('for', 'off-' + k);
      lab.textContent = I18N[S.lang][k];
      const inp = document.createElement('input');
      inp.type = 'number'; inp.id = 'off-' + k; inp.min = '-30'; inp.max = '30'; inp.step = '1';
      inp.value = S.offsets[k] || 0;
      inp.addEventListener('input', () => {
        S.offsets[k] = Number(inp.value) || 0; save(); monthDirty = true; renderAll();
      });
      d.appendChild(lab); d.appendChild(inp); g.appendChild(d);
    });
  }

  function renderAll() {
    const now = new Date();
    const { times, list } = dayPrayers(now);
    const nx = nextPrayer(now);

    /* التاريخ والمكان */
    $('placeName').textContent = cityName();
    $('hijri').textContent = hijriString(now);
    $('greg').textContent = gregString(now);

    /* قائمة المواقيت */
    const ul = $('timesList');
    ul.innerHTML = '';
    Object.keys(NAMES).forEach((k) => {
      const li = document.createElement('li');
      const isNext = k === nx.key;
      const isCurrent = !isNext && PRAYERS.includes(k) && list[k] && list[k] <= now &&
        (!list[nx.key] || list[k] < list[nx.key]);
      if (isNext) li.className = 'now';
      const name = document.createElement('span');
      name.className = 'tname';
      name.innerHTML = '<i>' + ICONS[k] + '</i>' + I18N[S.lang][k];
      const tm = document.createElement('span');
      tm.className = 'ttime';
      tm.textContent = fmtTime(times[k]);
      const sub = document.createElement('span');
      sub.className = 'tsub';
      if (isNext) {
        sub.innerHTML = '<span class="badge">' + t('nextPrayer') + '</span>';
      } else if (isCurrent && k !== 'sunrise') {
        sub.textContent = t('passed');
      }
      li.appendChild(name); li.appendChild(tm); li.appendChild(sub);
      ul.appendChild(li);
    });

    /* العدّاد */
    const ms = nx.at - now;
    const total = Math.max(0, ms);
    const hh = Math.floor(total / 3600000);
    const mm = Math.floor((total % 3600000) / 60000);
    const ss = Math.floor((total % 60000) / 1000);
    $('countdown').textContent = String(hh).padStart(2, '0') + ':' + String(mm).padStart(2, '0') + ':' + String(ss).padStart(2, '0');
    $('nextName').textContent = I18N[S.lang][nx.key];
    const prev = prevPrayer(now, nx);
    let pct = 0;
    if (prev && nx.at > prev) pct = Math.min(1, Math.max(0, (now - prev) / (nx.at - prev)));
    $('ringPct').textContent = Math.round(pct * 100) + '%';
    $('ringFg').style.strokeDashoffset = String(327 - 327 * pct);
    $('nextAt').textContent = fmtTime(nx.at.getHours().toString().padStart(2, '0') + ':' + String(nx.at.getMinutes()).padStart(2, '0'));

    /* منتصف الليل والثلث الأخير */
    const fajrT = list.fajr, ishaT = list.isha;
    if (ishaT && fajrT) {
      const fajrNext = fajrT > ishaT ? fajrT : new Date(fajrT.getTime() + 86400000);
      const nightMs = fajrNext - ishaT;
      const mid = new Date(ishaT.getTime() + nightMs / 2);
      const third = new Date(ishaT.getTime() + (nightMs * 2) / 3);
      $('midnight').textContent = fmtTime(pad2(mid.getHours()) + ':' + pad2(mid.getMinutes()));
      $('lastThird').textContent = fmtTime(pad2(third.getHours()) + ':' + pad2(third.getMinutes()));
    }

    renderQibla();
    if (monthDirty && document.getElementById('view-month').classList.contains('active')) { monthDirty = false; renderMonth(); }
    updateNotifyState();
  }

  function pad2(n) { return String(n).padStart(2, '0'); }

  /* ------------------------------ القبلة ------------------------------ */
  let heading = null;
  let compassStarted = false;

  function renderQibla() {
    const bearing = E.qibla(S.lat, S.lon);
    const dist = E.distanceToKaaba(S.lat, S.lon);
    $('qiblaDeg').textContent = bearing.toFixed(1) + '°';
    $('qiblaDist').textContent = Math.round(dist).toLocaleString(S.lang === 'ar' ? 'ar-EG' : 'en-GB') + ' ' + (S.lang === 'ar' ? 'كم' : 'km');
    const h = heading === null ? 0 : heading;
    $('heading').textContent = heading === null ? (S.lang === 'ar' ? '—' : '—') : Math.round(heading) + '°';
    $('dial').style.transform = 'rotate(' + (-h) + 'deg)';
    const needleAngle = bearing - h;
    $('needle').style.transform = 'rotate(' + needleAngle + 'deg)';
    const diff = Math.abs(((bearing - h + 540) % 360) - 180);
    document.querySelector('.compass').classList.toggle('aligned', heading !== null && diff <= 5);
  }

  function buildTicks() {
    const box = $('ticks');
    if (box.childElementCount) return;
    for (let i = 0; i < 72; i++) {
      const d = document.createElement('div');
      d.className = 'tick';
      d.style.transform = 'rotate(' + i * 5 + 'deg)';
      if (i % 9 === 0) d.style.height = '16px';
      box.appendChild(d);
    }
  }

  function onOrient(e) {
    let h = null;
    if (typeof e.webkitCompassHeading === 'number' && !isNaN(e.webkitCompassHeading)) h = e.webkitCompassHeading;
    else if (typeof e.alpha === 'number' && e.absolute) h = (360 - e.alpha) % 360;
    else if (typeof e.alpha === 'number' && e.type === 'deviceorientationabsolute') h = (360 - e.alpha) % 360;
    if (h === null) return;
    heading = (h + 360) % 360;
    renderQibla();
  }

  function startCompass() {
    if (compassStarted) return;
    compassStarted = true;
    const attach = () => {
      window.addEventListener('deviceorientationabsolute', onOrient, true);
      window.addEventListener('deviceorientation', onOrient, true);
    };
    if (window.DeviceOrientationEvent && typeof window.DeviceOrientationEvent.requestPermission === 'function') {
      window.DeviceOrientationEvent.requestPermission().then((r) => {
        if (r === 'granted') attach();
      }).catch(() => {});
    } else {
      attach();
    }
    setTimeout(() => {
      if (heading === null) $('qiblaHint').textContent = t('compassNone');
    }, 2500);
  }

  /* ------------------------------ الجدول الشهري ------------------------------ */
  let monthCursor = new Date();
  let monthDirty = true;

  function renderMonth() {
    const y = monthCursor.getFullYear(), m = monthCursor.getMonth();
    const title = new Intl.DateTimeFormat(S.lang === 'ar' ? 'ar-EG' : 'en-GB', { month: 'long', year: 'numeric' })
      .format(new Date(y, m, 1));
    $('monthTitle').textContent = title;
    const body = $('monthBody');
    body.innerHTML = '';
    const days = new Date(y, m + 1, 0).getDate();
    const today = new Date();
    for (let d = 1; d <= days; d++) {
      const dt = new Date(y, m, d);
      const tt = timesFor(dt);
      const tr = document.createElement('tr');
      if (d === today.getDate() && m === today.getMonth() && y === today.getFullYear()) tr.className = 'today';
      else if (dt.getDay() === 5) tr.className = 'fri';
      const cells = [String(d)];
      ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'].forEach((k) => cells.push(tt[k] ? tt[k] : '--:--'));
      cells.forEach((c) => {
        const td = document.createElement('td');
        td.textContent = c;
        tr.appendChild(td);
      });
      body.appendChild(tr);
    }
    $('monthNote').textContent = t('monthNote');
  }

  /* ------------------------------ التنبيهات ------------------------------ */
  let audioCtx = null;
  const fired = new Set();

  function chime() {
    if (!S.soundOn) return;
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      const notes = [523.25, 659.25, 783.99, 659.25];
      notes.forEach((f, i) => {
        const o = audioCtx.createOscillator();
        const g = audioCtx.createGain();
        o.type = 'sine'; o.frequency.value = f;
        const start = audioCtx.currentTime + i * 0.28;
        g.gain.setValueAtTime(0, start);
        g.gain.linearRampToValueAtTime(0.22, start + 0.04);
        g.gain.exponentialRampToValueAtTime(0.001, start + 0.5);
        o.connect(g); g.connect(audioCtx.destination);
        o.start(start); o.stop(start + 0.55);
      });
    } catch (e) {}
  }

  function updateNotifyState() {
    const st = $('notifyState');
    if (!('Notification' in window)) { st.textContent = t('notifOff'); return; }
    if (Notification.permission === 'granted' && S.remOn) st.textContent = t('notifOn');
    else if (Notification.permission === 'denied') st.textContent = t('notifBlocked');
    else st.textContent = t('notifOff');
  }

  function askNotify() {
    if (!('Notification' in window)) { updateNotifyState(); return; }
    const done = (perm) => {
      S.remOn = perm === 'granted'; save(); updateNotifyState();
      $('remOn').checked = S.remOn;
      if (S.remOn) chime();
    };
    if (Notification.permission === 'granted') { done('granted'); return; }
    Notification.requestPermission().then(done).catch(() => updateNotifyState());
  }

  function tickAlerts() {
    if (!S.remOn && !S.preOn) return;
    const now = new Date();
    const { times } = dayPrayers(now);
    const stamp = now.getFullYear() + '-' + (now.getMonth() + 1) + '-' + now.getDate();
    PRAYERS.forEach((k) => {
      const mins = toMinutes(times[k]);
      if (mins === null) return;
      const at = mins - now.getHours() * 60 - now.getMinutes();
      const key = stamp + ':' + k;
      if (at === 0 && !fired.has(key)) {
        fired.add(key);
        if (S.remOn) {
          notify(t('alarmAt').replace('{p}', I18N[S.lang][k]), fmtTime(times[k]));
          chime();
        }
      }
      if (S.preOn && at === Number(S.preMin) && !fired.has(key + ':pre')) {
        fired.add(key + ':pre');
        notify(t('beforePrayer').replace('{p}', I18N[S.lang][k]).replace('{m}', String(S.preMin)), fmtTime(times[k]));
      }
    });
  }

  function notify(title, body) {
    try {
      if ('Notification' in window && Notification.permission === 'granted') {
        new Notification(title, { body: body, icon: 'icon-192.png', tag: title + body, dir: S.lang === 'ar' ? 'rtl' : 'ltr' });
      }
    } catch (e) {}
  }

  /* ------------------------------ الواجهة ------------------------------ */
  function switchView(name) {
    document.querySelectorAll('.view').forEach((v) => v.classList.toggle('active', v.id === 'view-' + name));
    document.querySelectorAll('.tab').forEach((b) => b.classList.toggle('active', b.dataset.view === name));
    if (name === 'qibla') buildTicks();
    if (name === 'month') { monthDirty = false; renderMonth(); }
    if (name === 'settings') buildOffsetGrid();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function syncSettingsUI() {
    $('latIn').value = S.lat; $('lonIn').value = S.lon;
    $('methodSel').value = S.method;
    $('asrSel').value = String(S.asrFactor);
    $('dhuhrMin').value = S.dhuhrMinutes;
    $('hijriAdj').value = S.hijriAdj;
    $('clockFmt').value = S.clock12 ? '12' : '24';
    $('remOn').checked = !!S.remOn;
    $('preOn').checked = !!S.preOn;
    $('soundOn').checked = !!S.soundOn;
    $('preMin').value = S.preMin;
    $('citySel').value = String(S.cityIdx);
  }

  function useGeo() {
    if (!navigator.geolocation) { $('cfgMsg').textContent = t('locFail'); return; }
    navigator.geolocation.getCurrentPosition((pos) => {
      S.lat = +pos.coords.latitude.toFixed(4);
      S.lon = +pos.coords.longitude.toFixed(4);
      S.cityIdx = 'custom';
      S.place = { ar: 'موقعي', en: 'My location' };
      save(); syncSettingsUI(); monthDirty = true; renderAll();
      $('cfgMsg').textContent = t('locDone');
    }, () => { $('cfgMsg').textContent = t('locFail'); }, { enableHighAccuracy: false, timeout: 12000, maximumAge: 600000 });
  }

  function wire() {
    document.querySelectorAll('.tab').forEach((b) => b.addEventListener('click', () => switchView(b.dataset.view)));
    $('langBtn').addEventListener('click', () => {
      S.lang = S.lang === 'ar' ? 'en' : 'ar'; save(); applyLang(); syncSettingsUI();
    });
    $('locBtn').addEventListener('click', useGeo);
    $('geoBtn').addEventListener('click', useGeo);
    $('changeCity').addEventListener('click', () => switchView('settings'));
    $('notifyBtn').addEventListener('click', askNotify);
    $('compassBtn').addEventListener('click', () => { startCompass(); $('qiblaHint').textContent = t('compassOn'); });

    $('citySel').addEventListener('change', (e) => {
      if (e.target.value === 'custom') return;
      const i = Number(e.target.value);
      const c = CITIES[i];
      S.cityIdx = i; S.lat = c.lat; S.lon = c.lon; S.place = { ar: c.ar, en: c.en };
      if (c.m) S.method = c.m;
      save(); syncSettingsUI(); monthDirty = true; renderAll();
    });
    $('methodSel').addEventListener('change', (e) => { S.method = e.target.value; save(); monthDirty = true; renderAll(); });
    $('asrSel').addEventListener('change', (e) => { S.asrFactor = Number(e.target.value); save(); monthDirty = true; renderAll(); });
    $('dhuhrMin').addEventListener('input', (e) => { S.dhuhrMinutes = Number(e.target.value) || 0; save(); monthDirty = true; renderAll(); });
    $('hijriAdj').addEventListener('input', (e) => { S.hijriAdj = Number(e.target.value) || 0; save(); monthDirty = true; renderAll(); });
    $('clockFmt').addEventListener('change', (e) => { S.clock12 = e.target.value === '12'; save(); monthDirty = true; renderAll(); });
    $('latIn').addEventListener('change', (e) => {
      S.lat = Number(e.target.value); S.cityIdx = 'custom'; S.place = { ar: 'إحداثيات يدوية', en: 'Manual location' };
      save(); monthDirty = true; renderAll();
    });
    $('lonIn').addEventListener('change', (e) => {
      S.lon = Number(e.target.value); S.cityIdx = 'custom'; S.place = { ar: 'إحداثيات يدوية', en: 'Manual location' };
      save(); monthDirty = true; renderAll();
    });
    $('remOn').addEventListener('change', (e) => { S.remOn = e.target.checked; save(); if (S.remOn) askNotify(); updateNotifyState(); });
    $('preOn').addEventListener('change', (e) => { S.preOn = e.target.checked; save(); });
    $('soundOn').addEventListener('change', (e) => { S.soundOn = e.target.checked; save(); if (S.soundOn) chime(); });
    $('preMin').addEventListener('input', (e) => { S.preMin = Number(e.target.value) || 0; save(); });
    $('resetOffsets').addEventListener('click', () => {
      S.offsets = { fajr: 0, sunrise: 0, dhuhr: 0, asr: 0, maghrib: 0, isha: 0 }; save(); buildOffsetGrid(); renderAll();
    });
    $('resetAll').addEventListener('click', () => {
      S = JSON.parse(JSON.stringify(DEFAULTS)); save(); applyLang(); syncSettingsUI(); buildOffsetGrid();
    });
    $('copyCfg').addEventListener('click', () => {
      const txt = JSON.stringify(S, null, 2);
      if (navigator.clipboard) navigator.clipboard.writeText(txt).then(() => { $('cfgMsg').textContent = t('copied'); }).catch(() => {});
      else { $('cfgMsg').textContent = txt; }
    });
    $('prevMonth').addEventListener('click', () => { monthCursor = new Date(monthCursor.getFullYear(), monthCursor.getMonth() - 1, 1); renderMonth(); });
    $('nextMonth').addEventListener('click', () => { monthCursor = new Date(monthCursor.getFullYear(), monthCursor.getMonth() + 1, 1); renderMonth(); });
    $('printBtn').addEventListener('click', () => window.print());
  }

  function start() {
    applyLang();
    syncSettingsUI();
    wire();
    renderAll();
    setInterval(renderAll, 1000);
    setInterval(tickAlerts, 15000);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();

  /* للاختبار */
  window.__prayer = { timesFor, nextPrayer, S: () => S, setS: (o) => { S = Object.assign(S, o); save(); monthDirty = true; renderAll(); } };
})();
