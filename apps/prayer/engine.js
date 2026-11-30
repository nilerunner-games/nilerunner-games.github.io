/* محرك حساب مواقيت الصلاة — معادلات PrayTimes (موقع الشمس ومعادلة الزمن) بدون أي مكتبات.
   بيشتغل في المتصفح وفي Node: window.PrayerEngine أو module.exports */
(function (root) {
  'use strict';
  const DEG = Math.PI / 180;

  function julian(y, m, d) {
    if (m <= 2) { y -= 1; m += 12; }
    const A = Math.floor(y / 100);
    const B = 2 - A + Math.floor(A / 4);
    return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + B - 1524.5;
  }

  function sunPosition(jd) {
    const D = jd - 2451545.0;
    const g = ((357.529 + 0.98560028 * D) % 360 + 360) % 360;
    const q = ((280.459 + 0.98564736 * D) % 360 + 360) % 360;
    const L = ((q + 1.915 * Math.sin(g * DEG) + 0.020 * Math.sin(2 * g * DEG)) % 360 + 360) % 360;
    const e = 23.439 - 0.00000036 * D;
    const RA = Math.atan2(Math.cos(e * DEG) * Math.sin(L * DEG), Math.cos(L * DEG)) / DEG / 15;
    const dec = Math.asin(Math.sin(e * DEG) * Math.sin(L * DEG)) / DEG;
    const eqt = q / 15 - ((RA % 24) + 24) % 24;
    return { dec, eqt: eqt > 12 ? eqt - 24 : eqt };
  }

  /* زاوية الشمس تحت الأفق => فرق ساعات عن الظهر */
  function hourAngle(angle, lat, dec) {
    const cosH = (-Math.sin(angle * DEG) - Math.sin(lat * DEG) * Math.sin(dec * DEG)) /
      (Math.cos(lat * DEG) * Math.cos(dec * DEG));
    if (cosH > 1 || cosH < -1) return null;
    return Math.acos(cosH) / DEG / 15;
  }

  /* ظل المثل: الزاوية اللي عندها يكون طول الظل = الميل + الظل */
  function asrAngle(factor, lat, dec) {
    const a = Math.abs(lat - dec);
    return -Math.atan(1 / (factor + Math.tan(a * DEG))) / DEG;
  }

  function fmt(h) {
    if (h === null || isNaN(h)) return null;
    const t = ((h % 24) + 24) % 24;
    const mins = Math.round(t * 60);
    const hh = Math.floor(mins / 60) % 24;
    const mm = mins % 60;
    return String(hh).padStart(2, '0') + ':' + String(mm).padStart(2, '0');
  }

  /* opts: {lat, lon, tz, fajr=19.5, isha=17.5, asrFactor=1, dhuhrMinutes=1,
            offsets:{fajr,sunrise,dhuhr,asr,maghrib,isha}, imsak?} */
  function prayerTimes(date, opts) {
    const y = date.getFullYear(), m = date.getMonth() + 1, d = date.getDate();
    const jd = julian(y, m, d) - opts.lon / (15 * 24);
    const { dec, eqt } = sunPosition(jd);
    const dhuhr = 12 + opts.tz - opts.lon / 15 - eqt;
    const T = (angle) => hourAngle(angle, opts.lat, dec);
    const riseSet = T(0.833);
    const fajrH = T(opts.fajr === undefined ? 19.5 : opts.fajr);
    const ishaH = T(opts.isha === undefined ? 17.5 : opts.isha);
    const asrH = T(asrAngle(opts.asrFactor === undefined ? 1 : opts.asrFactor, opts.lat, dec));

    const off = opts.offsets || {};
    const add = (base, dh, key) => (base === null || base === undefined ? null : base + (dh || 0) / 60 + (off[key] || 0) / 60);
    const addh = (base, hrs, key) => (base === null || hrs === null || hrs === undefined ? null : base + hrs + (off[key] || 0) / 60);
    const subh = (base, hrs, key) => (base === null || hrs === null || hrs === undefined ? null : base - hrs + (off[key] || 0) / 60);

    const maghribH = addh(dhuhr, riseSet, 'maghrib');
    const ishaOut = (opts.ishaMinutes !== undefined && opts.ishaMinutes !== null && maghribH !== null)
      ? maghribH + opts.ishaMinutes / 60
      : addh(dhuhr, ishaH, 'isha');

    return {
      fajr: fmt(subh(dhuhr, fajrH, 'fajr')),
      sunrise: fmt(subh(dhuhr, riseSet, 'sunrise')),
      dhuhr: fmt(add(dhuhr, opts.dhuhrMinutes === undefined ? 1 : opts.dhuhrMinutes, 'dhuhr')),
      asr: fmt(addh(dhuhr, asrH, 'asr')),
      maghrib: fmt(maghribH),
      isha: fmt(ishaOut),
      meta: { dec, eqt, dhuhr, fajrAngle: opts.fajr, ishaAngle: opts.isha }
    };
  }

  /* اتجاه القبلة بالدرجات من الشمال الحقيقي */
  function qibla(lat, lon) {
    const kLat = 21.4225, kLon = 39.8262;
    const dLon = (kLon - lon) * DEG;
    const y = Math.sin(dLon);
    const x = Math.cos(lat * DEG) * Math.tan(kLat * DEG) - Math.sin(lat * DEG) * Math.cos(dLon);
    return (Math.atan2(y, x) / DEG + 360) % 360;
  }

  /* المسافة بالكيلومتر لدائرة عرض كروية */
  function distanceToKaaba(lat, lon) {
    const R = 6371, kLat = 21.4225, kLon = 39.8262;
    const dLat = (kLat - lat) * DEG, dLon = (kLon - lon) * DEG;
    const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat * DEG) * Math.cos(kLat * DEG) * Math.sin(dLon / 2) ** 2;
    return 2 * R * Math.asin(Math.min(1, Math.sqrt(a)));
  }

  const api = { prayerTimes, qibla, distanceToKaaba, fmt };
  root.PrayerEngine = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
