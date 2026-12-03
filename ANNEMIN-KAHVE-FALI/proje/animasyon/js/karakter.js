// Katmanlı 2B karakter rigi: Nermin (ANNE), Defne (kız, 19), Cemal (BABA). Yerel koordinat: orijin = boyun tabanı, +y aşağı.
let CAM_Z = 1;                                           // çizgi kalınlığını kamera yakınlığına göre dengelemek için

const KP = {
  ANNE: { tip: 'kadin', hw: 160, hh: 198, jaw: .40, neck: 28, sw: 236, waist: 214, torso: 274, arm: [128, 118], armW: 40,
    skin: '#e4ae88', skinS: '#c98f6b', hair: '#3a2216', hairH: '#60402b', gri: '#b9b0a6', iris: '#4a2f20', blush: '#df877a', lip: '#b4574f',
    ex: 34, eh: 12, brow: '#2e1b12', browW: 6.5, bag: .45 },
  DEFNE: { tip: 'kadin', hw: 150, hh: 190, jaw: .36, neck: 28, sw: 216, waist: 192, torso: 262, arm: [122, 112], armW: 36,
    skin: '#ebbc99', skinS: '#d29f7c', hair: '#26191a', hairH: '#4a3532', iris: '#3b2a1f', blush: '#ec8f82', lip: '#c0645d',
    ex: 33, eh: 13, brow: '#241716', browW: 6, bag: .1 },
  BABA: { tip: 'erkek', hw: 178, hh: 210, jaw: .52, neck: 34, sw: 302, waist: 264, torso: 286, arm: [142, 130], armW: 50,
    skin: '#d6a07a', skinS: '#b98560', hair: '#2b2420', hairH: '#4a403a', gri: '#a39d98', iris: '#392a1e', blush: '#cf8567', lip: '#a95f52',
    ex: 36, eh: 11, brow: '#2a201b', browW: 10, bag: .7 },
};

// ---- zaman içinde değişen doğal hareketler (durumsuz: yalnız t'ye bağlı) ----
const _blink = {};
function blinkAmt(kim, t) {
  if (!_blink[kim]) { const r = rng(kim.charCodeAt(0) * 97 + kim.length * 13); let x = 1.2 + r() * 1.5; const L = []; while (x < 160) { L.push(x); x += 2.4 + r() * 3.4; if (r() < .18) { L.push(x + .32); } } _blink[kim] = L; }
  for (const b of _blink[kim]) { const d = t - b; if (d > -.01 && d < .2) return d < .07 ? d / .07 : d < .1 ? 1 : 1 - (d - .1) / .1; }
  return 0;
}
function bakisKayma(kim, t) {                              // küçük göz hareketleri (saccade)
  const seed = kim.charCodeAt(0), per = 1.05, i = Math.floor(t / per), u = smooth((t - i * per) / .14);
  const a = [hash(i * 3.1 + seed) - .5, hash(i * 5.3 + seed) - .5], b = [hash((i - 1) * 3.1 + seed) - .5, hash((i - 1) * 5.3 + seed) - .5];
  return [lerp(b[0], a[0], u) * .22, lerp(b[1], a[1], u) * .14];
}
function konusan(kim, t) { for (const s of Z.satirlar) if (s.kim === kim && (s.tip === 'diy' || s.tip === 'video') && t >= s.t0 - .12 && t <= s.t1 + .18) return s; return null; }
function agizVeri(s, t) {                                  // [şekil, açıklık 0..9], 3 kareyi ortalayarak yumuşatır
  if (!s) return [0, 0]; const f = t * FPS; let top = 0, sh = 0, best = -1, n = 0;
  for (let k = -1; k <= 1; k++) { const i = Math.round(f) + k - s.agiz_kare0, v = (i >= 0 && i < s.agiz.length) ? s.agiz[i] : [0, 0]; top += v[1]; n++; if (v[1] > best) { best = v[1]; sh = v[0]; } }
  return [sh, top / n];
}

// o: {yaw,pitch,tilt,bakis:[x,y],gozAcik,kasL,kasR,kasEgim,gulus,kizar,yas,nefes,konus,el:{L:[x,y],R:[x,y]},kiyafet,kes}
function kisiDurum(kim, t, o = {}) {
  const nb = Math.sin(t * 2.1 + kim.length) * .5 + .5, bk = bakisKayma(kim, t), bl = blinkAmt(kim, t);
  const kn = o.konus === false ? null : konusan(kim, t), ag = kn ? agizVeri(kn, t) : [0, 0];
  const st = Object.assign({ yaw: 0, pitch: 0, tilt: 0, bakis: [0, 0], gozAcik: 1, kasL: 0, kasR: 0, kasEgim: 0, gulus: .15, kizar: .35, yas: 0, kiyafet: 'gunduz' }, o);
  st.nefes = nb; st.kirp = bl; st.sakkad = bk; st.agiz = ag; st.konusuyor = !!kn;
  if (kn) { st.gulus = lerp(st.gulus, st.gulus * .5, .5); st.pitch += Math.sin(t * 7.3) * .012 * ag[1] / 9; st.tilt += Math.sin(t * 3.7) * .6; }
  st.sallan = Math.sin(t * .9 + kim.length * 2) * .5;
  return st;
}

// ---- iki kemikli kol ----
function ik(S, Tg, l1, l2, yon) {
  let dx = Tg[0] - S[0], dy = Tg[1] - S[1], d = Math.hypot(dx, dy); const mx = l1 + l2 - 2; if (d > mx) { dx *= mx / d; dy *= mx / d; d = mx; } d = Math.max(d, Math.abs(l1 - l2) + 3);
  const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(l1 * l1 - a * a, 0)), ux = dx / d, uy = dy / d;
  return { E: [S[0] + ux * a - uy * h * yon, S[1] + uy * a + ux * h * yon], T: [S[0] + dx, S[1] + dy] };
}

// ---- yüz parçaları ----
function yuzYolu(c, P) {
  const w = P.hw / 2, h = P.hh / 2, j = P.jaw;
  c.beginPath(); c.moveTo(-w, -h * .08);
  c.bezierCurveTo(-w * 1.03, -h * 1.02, w * 1.03, -h * 1.02, w, -h * .08);
  c.bezierCurveTo(w * .99, h * .46, w * j * 1.3, h * .99, 0, h);
  c.bezierCurveTo(-w * j * 1.3, h * .99, -w * .99, h * .46, -w, -h * .08); c.closePath();
}

function goz(c, P, x, y, yon, st, lw) {                    // yon: -1 sol göz (ekranda solda), +1 sağ
  const kirp = Math.max(st.kirp, 1 - st.gozAcik), acik = clamp(1 - kirp);
  const rx = P.ex * .5, ry = P.eh * Math.max(acik, .04) * (st.gozAcik > 1 ? st.gozAcik : 1);
  const lk = [clamp(st.bakis[0] + st.sakkad[0], -1, 1), clamp(st.bakis[1] + st.sakkad[1], -1, 1)];
  c.save(); c.translate(x, y);
  ell(c, 0, ry * .15, rx * 1.18, ry * 1.5 + 4); c.fillStyle = rgba(P.skinS, .26); c.fill();     // göz çukuru
  if (P.bag > .05) { c.beginPath(); c.ellipse(0, ry * 1.25 + 5, rx * .95, 5.5, 0, .1, Math.PI - .1); c.lineWidth = lw * .55; c.strokeStyle = rgba(P.skinS, .55 * P.bag + .15); c.lineCap = 'round'; c.stroke(); }
  if (acik > .12) {
    c.save(); ell(c, 0, 0, rx, ry); c.clip();
    ell(c, 0, 0, rx + 2, ry + 2); c.fillStyle = '#f7f3ec'; c.fill();
    const ix = lk[0] * rx * .5, iy = lk[1] * ry * .42, ir = Math.min(rx * .56, ry * 1.02 + .8);
    ell(c, ix, iy, ir, ir); c.fillStyle = P.iris; c.fill();
    const g = c.createRadialGradient(ix, iy + ir * .3, ir * .1, ix, iy, ir); g.addColorStop(0, rgba('#c9955c', .5)); g.addColorStop(1, rgba('#000000', 0)); ell(c, ix, iy, ir, ir); c.fillStyle = g; c.fill();
    ell(c, ix, iy, ir * .46, ir * .46); c.fillStyle = '#120b09'; c.fill();
    ell(c, ix - ir * .3, iy - ir * .32, ir * .2, ir * .2); c.fillStyle = 'rgba(255,255,255,.92)'; c.fill();
    const lg = c.createLinearGradient(0, -ry, 0, ry * .3); lg.addColorStop(0, rgba('#000', .34)); lg.addColorStop(1, rgba('#000', 0)); c.fillStyle = lg; c.fillRect(-rx - 2, -ry - 2, rx * 2 + 4, ry * 1.3 + 2);   // üst kapak gölgesi
    if (st.yas > .02) { ell(c, 0, ry * .55, rx * .95, ry * .35 * st.yas + .5); c.fillStyle = 'rgba(190,225,255,.5)'; c.fill(); }
    c.restore();
    c.beginPath(); c.ellipse(0, 0, rx, ry, 0, Math.PI * 1.03, Math.PI * 1.97); c.lineWidth = lw * 1.5; c.strokeStyle = OUT; c.lineCap = 'round'; c.stroke();           // üst kapak çizgisi
    c.beginPath(); c.moveTo(-rx * .9, -ry * 1.45 - 2); c.quadraticCurveTo(0, -ry * 1.95 - 5, rx * .95, -ry * 1.3 - 2); c.lineWidth = lw * .5; c.strokeStyle = rgba(OUT, .42); c.stroke();     // kapak kıvrımı
    c.beginPath(); c.ellipse(0, 0, rx * .96, ry, 0, Math.PI * .12, Math.PI * .88); c.lineWidth = lw * .42; c.strokeStyle = rgba(OUT, .5); c.stroke();
    if (P.tip !== 'erkek') { c.beginPath(); c.moveTo(yon * rx * .9, -ry * .3); c.lineTo(yon * (rx + 5), -ry * .8 - 2); c.lineWidth = lw * .85; c.strokeStyle = OUT; c.stroke(); }
  } else {
    c.beginPath(); c.moveTo(-rx, 0); c.quadraticCurveTo(0, ry * 2.2 + 3, rx, 0); c.lineWidth = lw * 1.3; c.strokeStyle = OUT; c.lineCap = 'round'; c.stroke();
  }
  c.restore();
}

function kas(c, P, x, y, yon, raise, egim, lw, genis = 1) {   // egim>0: iç uç yukarı (endişe/korku), <0: iç uç aşağı (sert)
  const w = P.ex * .62 * genis; const ic = [-yon * w * .85, -egim * 8 - raise], dis = [yon * w * .95, egim * 3.5 - raise * .6];
  c.beginPath(); c.moveTo(x + ic[0], y + ic[1]); c.quadraticCurveTo(x + (ic[0] + dis[0]) / 2, y - 8 - raise - Math.abs(egim) * 1.5 + (P.tip === 'erkek' ? 0 : -2), x + dis[0], y + dis[1]);
  c.lineWidth = P.browW; c.lineCap = 'round'; c.strokeStyle = P.brow; c.stroke();
}

function agiz(c, P, x, y, st, lw) {
  const mw = P.hw * .17; let [sh, op] = st.agiz; op = op / 9; const gl = st.gulus;
  c.save(); c.translate(x, y);
  if (op < .08) {                                          // kapalı: gülümseme/somurtma
    const kose = -gl * 9, orta = gl * 8 + 1;
    c.beginPath(); c.moveTo(-mw, kose); c.quadraticCurveTo(0, orta + (gl < 0 ? -2 : 3), mw, kose);
    c.lineWidth = lw * 1.05; c.strokeStyle = P.tip === 'erkek' ? '#6d3c33' : '#9d4a42'; c.lineCap = 'round'; c.stroke();
    if (P.tip !== 'erkek' && gl > -.1) { c.beginPath(); c.moveTo(-mw * .55, orta * .55 + 5); c.quadraticCurveTo(0, orta * .55 + 9, mw * .55, orta * .55 + 5); c.lineWidth = lw * .5; c.strokeStyle = rgba(P.lip, .55); c.stroke(); }
    if (gl > .5) { c.beginPath(); c.arc(-mw - 1, kose - 1, 3, 0, 7); c.arc(mw + 1, kose - 1, 3, 0, 7); c.fillStyle = rgba(P.skinS, .5); c.fill(); }
  } else {
    const wf = [1, 1.12, .92, .58][sh] || 1, hf = [0, .6, 1.05, .95][sh] || 1; const w = mw * wf * (1 + gl * .12), h = (3 + op * 24) * hf * (P.tip === 'cocuk' ? .9 : 1);
    const up = -gl * 7; c.beginPath(); c.moveTo(-w, up * .6);
    c.quadraticCurveTo(-w * .5, -h * .35 + up, 0, -h * .32 + up * .5); c.quadraticCurveTo(w * .5, -h * .35 + up, w, up * .6);
    c.quadraticCurveTo(w * (sh === 3 ? 1.0 : .62), h * (sh === 3 ? .95 : .85), 0, h * .95); c.quadraticCurveTo(-w * (sh === 3 ? 1.0 : .62), h * (sh === 3 ? .95 : .85), -w, up * .6); c.closePath();
    c.fillStyle = '#4c1d1d'; c.fill();
    c.save(); c.clip();
    if (sh !== 3 && op > .25) { c.fillStyle = '#f7f1e8'; c.fillRect(-w, -h * .4, w * 2, h * .38); }
    ell(c, 0, h * .78, w * .55, h * .38); c.fillStyle = '#c9605e'; c.fill();
    c.restore();
    c.lineWidth = lw * .95; c.strokeStyle = P.tip === 'erkek' ? '#5a2f29' : '#8e3f39'; c.lineJoin = 'round'; c.stroke();
  }
  if (P.tip === 'erkek') {                                 // bıyık
    c.beginPath(); c.moveTo(-mw * 1.28, 1); c.bezierCurveTo(-mw * .95, -16, -mw * .3, -15, 0, -9); c.bezierCurveTo(mw * .3, -15, mw * .95, -16, mw * 1.28, 1);
    c.bezierCurveTo(mw * .8, -4, mw * .3, -5, 0, -3); c.bezierCurveTo(-mw * .3, -5, -mw * .8, -4, -mw * 1.28, 1); c.closePath(); c.fillStyle = P.hair; c.fill(); c.lineWidth = lw * .4; c.strokeStyle = OUT; c.stroke();
    c.beginPath(); c.moveTo(-mw * .7, -9); c.quadraticCurveTo(-mw * .35, -11, -mw * .05, -7); c.lineWidth = lw * .35; c.strokeStyle = rgba(P.gri, .75); c.stroke();
  }
  c.restore();
}

// ---- saç ----
function sacArka(c, P, kim, hy, lw, st) {
  const w = P.hw / 2, h = P.hh / 2; c.save(); c.translate(0, hy);
  if (kim === 'ANNE') {                                      // omuza kadar, içe kıvrık küt kesim
    c.beginPath(); c.moveTo(-w * 1.04, h * .1); c.bezierCurveTo(-w * 1.22, -h * 1.2, w * 1.22, -h * 1.2, w * 1.04, h * .1);
    c.bezierCurveTo(w * 1.2, h * .5, w * 1.32, h * .95, w * .92, h * 1.32); c.quadraticCurveTo(0, h * 1.12, -w * .92, h * 1.32); c.bezierCurveTo(-w * 1.32, h * .95, -w * 1.2, h * .5, -w * 1.04, h * .1); c.closePath(); fillStroke(c, P.hair, lw);
  } else if (kim === 'DEFNE') {                              // uzun, düz, omuzlardan göğse
    // arkada tek parça uzun perde (omuz arkasından sırta), ön tutamlar boyun yanında omuza düşer
    c.beginPath(); c.moveTo(-w * 1.0, h * .1); c.bezierCurveTo(-w * 1.5, h * .9, -w * 1.7, h * 2.0, -w * 1.55, h * 2.75);
    c.quadraticCurveTo(-w * .6, h * 2.95, 0, h * 2.8); c.quadraticCurveTo(w * .7, h * 2.95, w * 1.45, h * 2.55);
    c.bezierCurveTo(w * 1.62, h * 1.9, w * 1.45, h * .9, w * 1.0, h * .1); c.closePath(); fillStroke(c, P.hair, lw);
    for (const s of [-1, 1]) {                                  // ön tutam: baştan omza, geniş ve dalgalı uç
      const L = s < 0 ? 2.45 : 1.7;
      c.beginPath(); c.moveTo(s * w * .9, h * .05); c.bezierCurveTo(s * w * 1.28, h * .5, s * w * 1.36, h * L * .55, s * w * 1.12, h * L);
      c.quadraticCurveTo(s * w * .98, h * (L - .22), s * w * .86, h * L + h * .1); c.quadraticCurveTo(s * w * .66, h * (L - .1), s * w * .52, h * (L - .3));
      c.bezierCurveTo(s * w * .62, h * L * .6, s * w * .66, h * 1.0, s * w * .72, h * .4); c.closePath(); fillStroke(c, P.hair, lw);
      c.beginPath(); c.moveTo(s * w * 1.0, h * .6); c.bezierCurveTo(s * w * 1.08, h * 1.0, s * w * 1.08, h * 1.5, s * w * .98, h * (L - .5)); c.lineWidth = lw * .5; c.strokeStyle = rgba(P.hairH, .55); c.stroke();
    }
    c.beginPath(); c.moveTo(-w * 1.04, h * .1); c.bezierCurveTo(-w * 1.24, -h * 1.2, w * 1.24, -h * 1.2, w * 1.04, h * .1); c.closePath(); fillStroke(c, P.hair, lw);
  } else {                                                   // BABA: kısa, tepede seyrelmiş
    c.beginPath(); c.moveTo(-w * 1.03, h * .05); c.bezierCurveTo(-w * 1.14, -h * 1.1, w * 1.14, -h * 1.1, w * 1.03, h * .05); c.closePath(); fillStroke(c, P.hair, lw);
  }
  c.restore();
}

function sacOn(c, P, kim, hy, lw, st) {
  const w = P.hw / 2, h = P.hh / 2; c.save(); c.translate(0, hy);
  if (kim === 'ANNE') {                                      // yandan ayrılmış, yana taranmış kâkül + kulak önü perçemleri
    c.beginPath(); c.moveTo(-w * 1.02, h * .22); c.bezierCurveTo(-w * 1.08, -h * .95, -w * .1, -h * 1.08, w * .22, -h * .98);
    c.bezierCurveTo(w * .85, -h * .92, w * 1.06, -h * .4, w * 1.0, h * .24);
    c.bezierCurveTo(w * .86, -h * .2, w * .5, -h * .5, w * .02, -h * .46);
    c.bezierCurveTo(-w * .45, -h * .44, -w * .85, -h * .1, -w * 1.02, h * .18); c.closePath(); fillStroke(c, P.hair, lw);
    c.beginPath(); c.moveTo(-w * .3, -h * .92); c.bezierCurveTo(-w * .05, -h * .75, w * .25, -h * .6, w * .55, -h * .62); c.lineWidth = lw * .7; c.strokeStyle = rgba(P.hairH, .85); c.stroke();
    c.beginPath(); c.moveTo(-w * .34, -h * .96); c.bezierCurveTo(-w * .22, -h * .84, -w * .02, -h * .74, w * .12, -h * .72); c.lineWidth = lw * .55; c.strokeStyle = rgba(P.gri, .9); c.stroke();      // gri tel
    c.beginPath(); c.moveTo(-w * .78, -h * .5); c.bezierCurveTo(-w * .7, -h * .3, -w * .84, -h * .12, -w * .96, -h * .02); c.lineWidth = lw * .5; c.strokeStyle = rgba(P.gri, .85); c.stroke();
    for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(sd * w * .96, h * .08); c.bezierCurveTo(sd * w * 1.1, h * .5, sd * w * 1.0, h * 1.0, sd * w * .8, h * 1.2); c.bezierCurveTo(sd * w * .82, h * .8, sd * w * .86, h * .4, sd * w * .8, h * .12); c.closePath(); fillStroke(c, P.hair, lw * .9); }
  } else if (kim === 'DEFNE') {                              // ortadan ayrık perde kâkül
    for (const s of [-1, 1]) {
      c.beginPath(); c.moveTo(s * w * .02, -h * 1.02); c.bezierCurveTo(s * w * .95, -h * 1.04, s * w * 1.12, -h * .42, s * w * 1.02, h * .22);
      c.bezierCurveTo(s * w * .92, -h * .06, s * w * .5, -h * .5, s * w * .02, -h * .66); c.closePath(); fillStroke(c, P.hair, lw);
    }
    c.beginPath(); c.moveTo(-w * .5, -h * .86); c.quadraticCurveTo(-w * .2, -h * .98, -w * .05, -h * .9); c.moveTo(w * .5, -h * .86); c.quadraticCurveTo(w * .2, -h * .98, w * .05, -h * .9); c.lineWidth = lw * .6; c.strokeStyle = rgba(P.hairH, .9); c.stroke();
  } else {                                                   // BABA: geriye çekilmiş saç çizgisi, şakaklarda kırlaşma
    c.beginPath(); c.moveTo(-w * 1.04, h * .12); c.bezierCurveTo(-w * 1.12, -h * 1.05, w * 1.12, -h * 1.05, w * 1.04, h * .12);
    c.lineTo(w * .98, -h * .12); c.quadraticCurveTo(w * .92, -h * .52, w * .52, -h * .64); c.quadraticCurveTo(w * .22, -h * .8, 0, -h * .72); c.quadraticCurveTo(-w * .25, -h * .82, -w * .52, -h * .64); c.quadraticCurveTo(-w * .92, -h * .52, -w * .98, -h * .12); c.closePath(); fillStroke(c, P.hair, lw);
    for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(sd * w * .99, -h * .22); c.quadraticCurveTo(sd * w * .86, -h * .1, sd * w * .94, h * .08); c.lineTo(sd * w * 1.0, h * .08); c.closePath(); c.fillStyle = rgba(P.gri, .75); c.fill(); }
    for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-w * .5 + i * w * .3, -h * .98); c.lineTo(-w * .42 + i * w * .3, -h * .78); c.lineWidth = lw * .5; c.strokeStyle = rgba(P.hairH, .9); c.stroke(); }
  }
  c.restore();
}

// ---- gövde / kıyafet ----
function govdeYolu(c, P) {
  const sx = P.sw / 2, wx = P.waist / 2, nk = P.hw * .17;
  c.beginPath(); c.moveTo(-nk, 4);
  c.bezierCurveTo(-nk * 2.2, 6, -sx * .78, 8, -sx, 40);
  c.bezierCurveTo(-sx * 1.02, 120, -wx * 1.0, P.torso * .55, -wx, P.torso);
  c.lineTo(wx, P.torso); c.bezierCurveTo(wx * 1.0, P.torso * .55, sx * 1.02, 120, sx, 40);
  c.bezierCurveTo(sx * .78, 8, nk * 2.2, 6, nk, 4); c.closePath();
}

function govde(c, P, kim, st, lw, nef) {
  const sx = P.sw / 2, gece = st.kiyafet === 'gece';
  c.save(); c.scale(1, 1 + nef * .008);
  govdeYolu(c, P);
  let ana = '#f2e6d0';
  if (kim === 'ANNE') ana = '#f1e5cf'; else if (kim === 'BABA') ana = '#8d4b3c'; else ana = gece ? '#bcc3cf' : '#4f8f8c';
  fillStroke(c, ana, lw);
  c.save(); govdeYolu(c, P); c.clip();
  const g = c.createLinearGradient(-sx, 0, sx, 0); g.addColorStop(0, rgba('#000', .16)); g.addColorStop(.25, rgba('#000', 0)); g.addColorStop(.75, rgba('#000', 0)); g.addColorStop(1, rgba('#000', .16)); c.fillStyle = g; c.fillRect(-sx * 1.1, 0, sx * 2.2, P.torso);
  if (kim === 'ANNE') {                                     // bordo hırka, ortası açık; altında krem bluz; iki cep
    for (const s of [-1, 1]) {
      c.beginPath(); c.moveTo(s * 24, 6); c.lineTo(s * sx * 1.05, 6); c.lineTo(s * sx * 1.05, P.torso + 4); c.lineTo(s * 30, P.torso + 4); c.lineTo(s * 20, 120); c.closePath();
      fillStroke(c, '#8f3b3b', lw); c.fillStyle = rgba('#5a1d1d', .22); c.fill();
      rr(c, s > 0 ? sx * .42 : -sx * .42 - 62, P.torso * .62, 62, 66, 8); fillStroke(c, '#823434', lw * .75);
    }
    c.beginPath(); c.arc(0, 52, 24, 0, Math.PI); c.lineWidth = lw * .8; c.strokeStyle = OUT; c.stroke();
    for (const y of [150, 220]) { ell(c, 0, y, 6, 6); fillStroke(c, '#d8c9a5', lw * .6); }
    c.beginPath(); c.moveTo(-40, 100); c.lineTo(-18, 170); c.lineWidth = lw * .35; c.strokeStyle = rgba(OUT, .2); c.stroke();
  } else if (kim === 'BABA') {                              // kareli flannel gömlek, açık yaka, beyaz atlet
    c.beginPath(); c.moveTo(-34, 4); c.lineTo(0, 74); c.lineTo(34, 4); c.closePath(); c.fillStyle = '#eee8dc'; c.fill(); c.lineWidth = lw * .7; c.strokeStyle = OUT; c.stroke();
    c.strokeStyle = rgba('#4a1f19', .32); c.lineWidth = 7;
    for (let x = -sx + 10; x < sx; x += 38) { c.beginPath(); c.moveTo(x, 40); c.lineTo(x - 3, P.torso); c.stroke(); }
    for (let y = 80; y < P.torso; y += 46) { c.beginPath(); c.moveTo(-sx, y); c.lineTo(sx, y); c.stroke(); }
    c.strokeStyle = rgba('#e7b49a', .22); c.lineWidth = 3;
    for (let x = -sx + 29; x < sx; x += 38) { c.beginPath(); c.moveTo(x, 40); c.lineTo(x - 3, P.torso); c.stroke(); }
    for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 34, 4); c.lineTo(s * 76, 24); c.lineTo(s * 30, 82); c.closePath(); fillStroke(c, '#9c5646', lw * .85); }
    c.beginPath(); c.moveTo(0, 74); c.lineTo(0, P.torso); c.lineWidth = lw * .5; c.strokeStyle = rgba(OUT, .6); c.stroke();
    for (const y of [110, 170, 230]) { ell(c, 0, y, 5.5, 5.5); fillStroke(c, '#e6dcc4', lw * .5); }
  } else {                                                   // DEFNE
    if (!gece) {                                            // boğazlı olmayan, geniş yaka kazak
      c.beginPath(); c.ellipse(0, 6, 46, 24, 0, 0, Math.PI); c.lineWidth = lw * .9; c.strokeStyle = OUT; c.stroke();
      c.fillStyle = rgba('#2f6360', .3); c.beginPath(); c.ellipse(0, 6, 46, 24, 0, 0, Math.PI); c.fill();
      for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(-70 + i * 24, 60); c.quadraticCurveTo(-68 + i * 24, 150, -74 + i * 24, 270); c.lineWidth = lw * .35; c.strokeStyle = rgba('#1f4a47', .28); c.stroke(); }
    } else {                                                 // gece: açık gri tişört
      c.beginPath(); c.arc(0, 14, 30, 0, Math.PI); c.lineWidth = lw * .8; c.strokeStyle = rgba(OUT, .85); c.stroke();
    }
  }
  c.restore(); c.restore();
}

function kol(c, P, kim, st, yan, hedef, lw) {              // yan: -1 sol (ekranda solda), +1 sağ
  const sx = P.sw / 2, S = [yan * sx * .84, 40], gece = st.kiyafet === 'gece';
  let renk = '#8d4b3c', manset = '#6e382d';
  if (kim === 'ANNE') { renk = '#8f3b3b'; manset = '#f1e5cf'; } else if (kim === 'DEFNE') { renk = gece ? '#bcc3cf' : '#4f8f8c'; manset = gece ? '#a3abb8' : '#3d7673'; }
  const { E, T } = ik(S, hedef, P.arm[0], P.arm[1], -yan);
  const kal = P.armW;
  c.lineCap = 'round'; c.lineJoin = 'round';
  c.beginPath(); c.moveTo(S[0], S[1]); c.lineTo(E[0], E[1]); c.lineTo(T[0], T[1]); c.lineWidth = kal + lw * 2.1; c.strokeStyle = OUT; c.stroke();
  c.lineWidth = kal; c.strokeStyle = renk; c.stroke();
  c.beginPath(); c.moveTo(E[0], E[1]); c.lineTo(T[0], T[1]); c.lineWidth = kal * .92; c.strokeStyle = renk; c.stroke();
  // bilek manşeti
  const dx = T[0] - E[0], dy = T[1] - E[1], d = Math.hypot(dx, dy) || 1, wx = T[0] - dx / d * kal * .55, wy = T[1] - dy / d * kal * .55;
  c.beginPath(); c.moveTo(wx - dy / d * kal * .5, wy + dx / d * kal * .5); c.lineTo(wx + dy / d * kal * .5, wy - dx / d * kal * .5); c.lineWidth = kal * .26; c.strokeStyle = manset; c.stroke();
  // el
  const hr = kal * .56, ang = Math.atan2(dy, dx);
  c.save(); c.translate(T[0], T[1]); c.rotate(ang - Math.PI / 2);
  ell(c, 0, hr * .6, hr * .92, hr * 1.25); fillStroke(c, P.skin, lw * .85);
  ell(c, -yan * hr * .78, hr * .3, hr * .38, hr * .78, -yan * .5); fillStroke(c, P.skin, lw * .7);
  c.restore();
  return { E, T };
}

// ---- ana çizim ----
function karakterCiz(c, kim, x, y, s, st, kes) {
  const P0 = KP[kim], P = st.torsoEk ? Object.assign({}, P0, { torso: P0.torso + st.torsoEk }) : P0, k = P.hw / 150, lw = clamp(5.4 / (s * CAM_Z), 2.4, 8.5), nef = st.nefes, hy = -(P.neck + P.hh / 2) + nef * -1.2;
  c.save(); c.translate(x, y); c.scale(s, s);
  const kesY = kes === undefined ? null : (kes - y) / s;
  const govdeKes = () => { if (kesY !== null) { c.beginPath(); c.rect(-1500, -2500, 3000, 2500 + kesY); c.clip(); } };

  if (st.bacak) {                                            // ayakta tam boy: pantolon + terlik
    for (const sd of [-1, 1]) { const lx = sd * P.waist * .26; rr(c, lx - 40, P.torso - 24, 80, 350, 20); fillStroke(c, kim === 'BABA' ? '#3b4660' : '#2f4f63', lw); ell(c, lx + sd * 6, P.torso + 330, 56, 26); fillStroke(c, '#7a5a3c', lw); }
  }
  c.save(); govdeKes();
  govde(c, P, kim, st, lw, nef);
  // boyun
  const nw = P.hw * .17; c.beginPath(); c.moveTo(-nw, -P.neck - 14); c.lineTo(-nw, 8); c.lineTo(nw, 8); c.lineTo(nw, -P.neck - 14); c.closePath(); fillStroke(c, P.skin, lw);
  c.fillStyle = rgba(P.skinS, .55); c.fillRect(-nw, -P.neck - 10, nw * 2, P.neck * .75 + 6);
  c.restore();

  // kollar (gövdeden sonra, kafadan önce)
  const el = st.el || {}, arest = [P.sw * .40, P.torso * .86];
  const kolKes = st.kolKes;
  c.save(); if (kolKes) govdeKes();
  kol(c, P, kim, st, -1, el.L || [-arest[0], arest[1]], lw); kol(c, P, kim, st, 1, el.R || [arest[0], arest[1]], lw);
  c.restore();

  // kafa
  c.save(); govdeKes();
  c.translate(st.yaw * 4 + st.sallan, hy); c.rotate(st.tilt * Math.PI / 180 + st.sallan * .004);   // orijin = kafa merkezi
  const w = P.hw / 2, h = P.hh / 2;
  c.save(); c.translate(0, -hy); sacArka(c, P, kim, hy, lw, st); c.restore();
  for (const sd of [-1, 1]) { ell(c, sd * w * .99, h * .08, 12 * k, 21 * k); fillStroke(c, P.skin, lw * .9); ell(c, sd * w * .99, h * .1, 5 * k, 10 * k); c.fillStyle = rgba(P.skinS, .7); c.fill(); }
  yuzYolu(c, P); fillStroke(c, P.skin, lw * 1.05);
  c.save(); yuzYolu(c, P); c.clip();
  const gg = c.createLinearGradient(0, -h, 0, h); gg.addColorStop(0, rgba('#fff', .06)); gg.addColorStop(.7, rgba('#000', 0)); gg.addColorStop(1, rgba(P.skinS, .35)); c.fillStyle = gg; c.fillRect(-w, -h, w * 2, h * 2);
  if (kim === 'BABA') { const sg = c.createLinearGradient(0, h * .1, 0, h); sg.addColorStop(0, rgba('#2a201d', 0)); sg.addColorStop(1, rgba('#2a201d', .26)); c.fillStyle = sg; c.fillRect(-w, h * .1, w * 2, h); }
  c.restore();
  // yüz özellikleri (yaw/pitch ile kayar)
  const fx = st.yaw * w * .16, fy = st.pitch * h * .14, ey = h * .04 * 1 + fy, exo = P.hw * .275;
  ell(c, -w * .55 + fx * 1.1, h * .30 + fy, 17 * k, 11 * k); c.fillStyle = rgba(P.blush, st.kizar * .55); c.fill();
  ell(c, w * .55 + fx * 1.1, h * .30 + fy, 17 * k, 11 * k); c.fill();
  goz(c, P, -exo + fx, ey, -1, st, lw); goz(c, P, exo + fx, ey, 1, st, lw);
  const by = ey - P.eh * 1.75 - 9; kas(c, P, -exo + fx, by, -1, st.kasL, st.kasEgim, lw); kas(c, P, exo + fx, by, 1, st.kasR, st.kasEgim, lw);
  // burun
  { const nx = fx * 1.35, ny = fy, bb = P.tip === 'erkek' ? 1.25 : 1;                      // burun: köprü gölgesi + burun ucu
    c.beginPath(); c.moveTo(nx - 4, h * .08 + ny); c.quadraticCurveTo(nx - 7 * bb, h * .22 + ny, nx - 5 * bb, h * .3 + ny); c.lineWidth = lw * .5; c.strokeStyle = rgba(OUT, .3); c.lineCap = 'round'; c.stroke();
    c.beginPath(); c.moveTo(nx - 9 * bb, h * .33 + ny); c.quadraticCurveTo(nx - 2, h * .39 + ny, nx + 9 * bb, h * .33 + ny); c.lineWidth = lw * .62; c.strokeStyle = rgba(OUT, .55); c.stroke();
    ell(c, nx - 5 * bb, h * .345 + ny, 2.6, 1.8); c.fillStyle = rgba(OUT, .42); c.fill(); ell(c, nx + 5 * bb, h * .345 + ny, 2.6, 1.8); c.fill(); }
  agiz(c, P, fx * 1.1, h * .55 + fy, st, lw);
  // ağız altı / çene gölgesi
  c.save(); c.translate(0, -hy); sacOn(c, P, kim, hy, lw, st); c.restore();
  if (st.yas > .02) {                                       // gözyaşı
    for (const sd of [-1, 1]) { const gx = sd * exo + fx, k = st.yas; c.beginPath(); c.moveTo(gx, ey + 14); c.quadraticCurveTo(gx + sd * 4, ey + 40 + 28 * k, gx + sd * 2, ey + 52 + 40 * k); c.lineWidth = lw * 1.1; c.strokeStyle = 'rgba(200,230,255,.8)'; c.stroke(); }
  }
  c.restore();
  c.restore();
}
