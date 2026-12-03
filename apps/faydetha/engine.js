/* فايدتها: الفايدة الحقيقية للتقسيط. كل الحساب على جهازك. */
(function (root) {
  'use strict';
  // معدل الشهري r بحيث: المبلغ الممول = قسط * (1 - (1+r)^-n) / r  (بدون مقدّم ومصاريف داخل المعادلة، دي بتتخصم من الممول)
  function monthlyRate(financed, pmt, n) {
    if (!(financed > 0) || !(pmt > 0) || !(n >= 1)) return NaN;
    if (pmt * n <= financed) return pmt * n === financed ? 0 : NaN;
    const f = (r) => (r === 0 ? pmt * n : pmt * (1 - Math.pow(1 + r, -n)) / r) - financed;
    let lo = 0, hi = 1; // 100% في الشهر سقف
    if (f(hi) > 0) return NaN;
    for (let i = 0; i < 200; i++) { const mid = (lo + hi) / 2; if (f(mid) > 0) lo = mid; else hi = mid; }
    return (lo + hi) / 2;
  }
  // عرض تقسيط: سعر الكاش، مقدّم، قسط شهري، عدد الشهور، مصاريف إدارية (مقدمة)
  function offer(o) {
    const price = +o.price, down = +o.down || 0, pmt = +o.pmt, n = Math.round(+o.months), fees = +o.fees || 0;
    if (!(price > 0) || !(pmt > 0) || !(n >= 1)) return { ok: false };
    if (down < 0 || fees < 0 || down >= price) return { ok: false, err: 'المقدّم لازم يكون أقل من سعر الكاش.' };
    const financed = price - down;           // اللي البنك/المحل مولهولك فعلاً
    const total = down + fees + pmt * n;     // اللي هتدفعه كله
    const extra = total - price;             // الزيادة عن الكاش
    if (extra < -0.5) return { ok: false, err: 'مجموع الأقساط أقل من سعر الكاش. راجع الأرقام.' };
    // التدفق الحقيقي: بتاخد السلعة (سعر كاش) وبتدفع المقدّم والمصاريف دلوقتي، وبعدين الأقساط
    const net = financed - fees;             // اللي فعلاً ممول بعد المصاريف
    const r = monthlyRate(net, pmt, n);
    if (!(net > 0)) return { ok: false, err: 'المصاريف أكبر من المبلغ الممول.' };
    const apr = isNaN(r) ? NaN : r * 12;
    const eff = isNaN(r) ? NaN : Math.pow(1 + r, 12) - 1;
    const flat = extra / financed / (n / 12); // فايدة "على الورق" سنوية على المبلغ الأصلي
    return { ok: true, price, down, pmt, n, fees, financed, total, extra, extraPct: extra / price, flat, apr, eff, r };
  }
  // فايدة ثابتة معلنة (flat) على مبلغ لمدة سنين + مصاريف % → القسط والفايدة الحقيقية
  function flatLoan(o) {
    const amount = +o.amount, flatPct = +o.flat, years = +o.years, feePct = +o.feePct || 0;
    if (!(amount > 0) || !(flatPct >= 0) || !(years > 0)) return { ok: false };
    const n = Math.round(years * 12);
    const interest = amount * flatPct / 100 * years;
    const fee = amount * feePct / 100;
    const pmt = (amount + interest) / n;
    const r = monthlyRate(amount - fee, pmt, n);
    return { ok: true, amount, n, interest, fee, pmt, total: pmt * n + fee, apr: isNaN(r) ? NaN : r * 12, eff: isNaN(r) ? NaN : Math.pow(1 + r, 12) - 1, r, declining: monthlyRate(amount, pmt, n) * 12 };
  }
  root.Fayda = { monthlyRate, offer, flatLoan };
  if (typeof module !== 'undefined') module.exports = root.Fayda;
})(typeof window !== 'undefined' ? window : globalThis);
