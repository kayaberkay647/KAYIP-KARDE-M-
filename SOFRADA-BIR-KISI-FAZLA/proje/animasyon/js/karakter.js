// Katmanlı 2B karakter rigi: Sevil (anne), Alper (baba), Ela (kız). Yerel koordinat: orijin = boyun tabanı, +y aşağı.
let CAM_Z = 1;                                           // çizgi kalınlığını kamera yakınlığına göre dengelemek için

const KP = {
  SEVIL: { tip: 'kadin', hw: 176, hh: 206, jaw: .36, neck: 22, sw: 232, waist: 206, torso: 272, arm: [128, 118], armW: 40,
    skin: '#e8b48c', skinS: '#cf9873', hair: '#5b3425', hairH: '#80503a', iris: '#5a3a26', blush: '#e88c78', lip: '#bd5a52',
    ex: 40, eh: 15, brow: '#43281c', browW: 7 },
  ALPER: { tip: 'erkek', hw: 188, hh: 220, jaw: .54, neck: 28, sw: 292, waist: 256, torso: 282, arm: [140, 128], armW: 48,
    skin: '#d9a47b', skinS: '#bd8a63', hair: '#2a201d', hairH: '#463631', iris: '#3b2a20', blush: '#d98a6d', lip: '#b3685a',
    ex: 42, eh: 13, brow: '#241a17', browW: 10 },
  ELA: { tip: 'cocuk', hw: 188, hh: 180, jaw: .48, neck: 14, sw: 168, waist: 148, torso: 205, arm: [96, 88], armW: 32,
    skin: '#efc4a1', skinS: '#d9a982', hair: '#1f1715', hairH: '#3b2c29', iris: '#40291f', blush: '#f0907f', lip: '#c4695c',
    ex: 44, eh: 19, brow: '#2a1d19', browW: 6 },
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
  // göz çukuru gölgesi
  ell(c, 0, ry * .1, rx * 1.15, ry * 1.3 + 4); c.fillStyle = rgba(P.skinS, .30); c.fill();
  if (acik > .12) {
    c.save(); ell(c, 0, 0, rx, ry); c.clip();
    ell(c, 0, 0, rx + 2, ry + 2); c.fillStyle = '#fbf8f2'; c.fill();
    const ix = lk[0] * rx * .55, iy = lk[1] * ry * .5, ir = Math.min(rx * .62, ry * 1.18 + 1);
    ell(c, ix, iy, ir, ir); c.fillStyle = P.iris; c.fill();
    const g = c.createRadialGradient(ix, iy + ir * .35, ir * .1, ix, iy, ir); g.addColorStop(0, rgba('#d8a56a', .55)); g.addColorStop(1, rgba('#000000', 0)); ell(c, ix, iy, ir, ir); c.fillStyle = g; c.fill();
    ell(c, ix, iy, ir * .48, ir * .48); c.fillStyle = '#120b09'; c.fill();
    ell(c, ix - ir * .28 + yon * 0, iy - ir * .32, ir * .22, ir * .22); c.fillStyle = 'rgba(255,255,255,.95)'; c.fill();
    ell(c, ix + ir * .26, iy + ir * .3, ir * .1, ir * .1); c.fillStyle = 'rgba(255,255,255,.7)'; c.fill();
    // üst göz kapağı gölgesi
    const lg = c.createLinearGradient(0, -ry, 0, ry * .2); lg.addColorStop(0, rgba('#000', .28)); lg.addColorStop(1, rgba('#000', 0)); c.fillStyle = lg; c.fillRect(-rx - 2, -ry - 2, rx * 2 + 4, ry * 1.2 + 2);
    if (st.yas > .02) { ell(c, 0, ry * .55, rx * .95, ry * .35 * st.yas + .5); c.fillStyle = 'rgba(190,225,255,.5)'; c.fill(); }
    c.restore();
    // üst kapak çizgisi
    c.beginPath(); c.ellipse(0, 0, rx, ry, 0, Math.PI * 1.02, Math.PI * 1.98); c.lineWidth = lw * 1.25; c.strokeStyle = OUT; c.lineCap = 'round'; c.stroke();
    // alt kapak
    c.beginPath(); c.ellipse(0, 0, rx * .96, ry, 0, Math.PI * .12, Math.PI * .88); c.lineWidth = lw * .45; c.strokeStyle = rgba(OUT, .55); c.stroke();
    if (P.tip !== 'erkek') {                                // kirpik ucu
      c.beginPath(); c.moveTo(yon * rx * .92, -ry * .35); c.lineTo(yon * (rx + 6), -ry * .85 - 2); c.lineWidth = lw * .9; c.strokeStyle = OUT; c.stroke();
    }
  } else {
    c.beginPath(); c.moveTo(-rx, 0); c.quadraticCurveTo(0, ry * 2.2 + 3, rx, 0); c.lineWidth = lw * 1.2; c.strokeStyle = OUT; c.lineCap = 'round'; c.stroke();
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
  c.restore();
}

// ---- saç ----
function sacArka(c, P, kim, hy, lw, st) {
  const w = P.hw / 2, h = P.hh / 2; c.save(); c.translate(0, hy);
  if (kim === 'SEVIL' && st.kiyafet !== 'gece') {            // gündüz: tepede dağınık topuz
    ell(c, w * .1, -h * 1.16, w * .42, w * .38); fillStroke(c, P.hair, lw);
    c.beginPath(); c.moveTo(-w * .12, -h * 1.2); c.quadraticCurveTo(w * .1, -h * 1.05, w * .34, -h * 1.22); c.lineWidth = lw * .6; c.strokeStyle = rgba(P.hairH, .9); c.stroke();
    c.beginPath(); c.moveTo(-w * 1.03, h * .06); c.bezierCurveTo(-w * 1.15, -h * 1.12, w * 1.15, -h * 1.12, w * 1.03, h * .06); c.closePath(); fillStroke(c, P.hair, lw);
  } else if (kim === 'SEVIL') {                              // gece: açık, omuz altı uzun saç
    const gece = true;
    c.beginPath(); c.moveTo(-w * 1.0, h * .05); c.bezierCurveTo(-w * 1.25, -h * 1.15, w * 1.25, -h * 1.15, w * 1.0, h * .05);
    c.bezierCurveTo(w * 1.25, h * .9, w * 1.35, h * 1.5, w * (gece ? 1.45 : 1.25), h * (gece ? 2.5 : 1.95));
    c.quadraticCurveTo(0, h * (gece ? 1.9 : 1.55), -w * (gece ? 1.45 : 1.25), h * (gece ? 2.5 : 1.95));
    c.bezierCurveTo(-w * 1.35, h * 1.5, -w * 1.25, h * .9, -w * 1.0, h * .05); c.closePath(); fillStroke(c, P.hair, lw);
  } else if (kim === 'ELA') {                               // iki alçak kuyruk
    for (const s of [-1, 1]) {
      c.beginPath(); c.moveTo(s * w * .98, h * .35); c.bezierCurveTo(s * w * 1.45, h * .5, s * w * 1.5, h * 1.35, s * w * 1.18, h * 1.7); c.bezierCurveTo(s * w * .95, h * 1.55, s * w * .85, h * 1.0, s * w * .9, h * .55); c.closePath(); fillStroke(c, P.hair, lw);
      ell(c, s * w * 1.0, h * .5, 9, 9); fillStroke(c, '#d94a4a', lw * .8);
    }
    c.beginPath(); c.moveTo(-w * 1.0, h * .1); c.bezierCurveTo(-w * 1.2, -h * 1.15, w * 1.2, -h * 1.15, w * 1.0, h * .1); c.closePath(); fillStroke(c, P.hair, lw);
  } else {                                                  // ALPER: kısa saç kütlesi
    c.beginPath(); c.moveTo(-w * 1.02, h * .0); c.bezierCurveTo(-w * 1.15, -h * 1.12, w * 1.15, -h * 1.12, w * 1.02, h * .0); c.closePath(); fillStroke(c, P.hair, lw);
  }
  c.restore();
}

function sacOn(c, P, kim, hy, lw, st) {
  const w = P.hw / 2, h = P.hh / 2; c.save(); c.translate(0, hy);
  if (kim === 'SEVIL') {                                    // yandan ayrılmış, yana taranmış kakül
    c.beginPath(); c.moveTo(-w * 1.02, h * .22); c.bezierCurveTo(-w * 1.08, -h * .95, -w * .1, -h * 1.08, w * .22, -h * .98);
    c.bezierCurveTo(w * .85, -h * .92, w * 1.06, -h * .4, w * 1.0, h * .24);
    c.bezierCurveTo(w * .86, -h * .2, w * .5, -h * .5, w * .02, -h * .46);
    c.bezierCurveTo(-w * .45, -h * .44, -w * .85, -h * .1, -w * 1.02, h * .18); c.closePath(); fillStroke(c, P.hair, lw);
    c.beginPath(); c.moveTo(-w * .3, -h * .92); c.bezierCurveTo(-w * .05, -h * .75, w * .25, -h * .6, w * .55, -h * .62); c.lineWidth = lw * .7; c.strokeStyle = rgba(P.hairH, .85); c.stroke();
    c.beginPath(); c.moveTo(-w * .62, -h * .55); c.bezierCurveTo(-w * .55, -h * .2, -w * .7, h * .0, -w * .88, h * .1); c.lineWidth = lw * .55; c.stroke();
    if (st.kiyafet !== 'gece') for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(sd * w * .96, h * .08); c.bezierCurveTo(sd * w * 1.08, h * .5, sd * w * 1.0, h * .95, sd * w * .86, h * 1.12); c.bezierCurveTo(sd * w * .84, h * .8, sd * w * .86, h * .4, sd * w * .8, h * .12); c.closePath(); fillStroke(c, P.hair, lw * .9); }
  } else if (kim === 'ELA') {                               // düz kakül
    c.beginPath(); c.moveTo(-w * 1.02, h * .12); c.bezierCurveTo(-w * 1.1, -h * 1.0, w * 1.1, -h * 1.0, w * 1.02, h * .12);
    c.lineTo(w * .92, -h * .30); c.quadraticCurveTo(w * .5, -h * .46, w * .1, -h * .40); c.quadraticCurveTo(-w * .4, -h * .48, -w * .92, -h * .26); c.closePath(); fillStroke(c, P.hair, lw);
    c.beginPath(); c.moveTo(-w * .5, -h * .78); c.quadraticCurveTo(-w * .1, -h * .9, w * .35, -h * .8); c.lineWidth = lw * .7; c.strokeStyle = rgba(P.hairH, .9); c.stroke();
  } else {                                                  // ALPER: dağınık kısa saç, yan ayrım
    c.beginPath(); c.moveTo(-w * 1.04, h * .12); c.bezierCurveTo(-w * 1.12, -h * 1.05, w * 1.12, -h * 1.05, w * 1.04, h * .12);
    c.lineTo(w * .98, -h * .22); c.quadraticCurveTo(w * .62, -h * .55, w * .08, -h * .48); c.quadraticCurveTo(-w * .55, -h * .46, -w * .96, -h * .22); c.closePath(); fillStroke(c, P.hair, lw);
    for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(-w * .55 + i * w * .28, -h * .80); c.lineTo(-w * .47 + i * w * .28, -h * .56); c.lineWidth = lw * .55; c.strokeStyle = rgba(P.hairH, .9); c.stroke(); }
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
  if (kim === 'SEVIL') ana = gece ? '#cfd3e2' : '#f1e5cf'; else if (kim === 'ALPER') ana = '#6f8398'; else ana = gece ? '#c9b8e0' : '#9fc19b';
  fillStroke(c, ana, lw);
  c.save(); govdeYolu(c, P); c.clip();
  // yumuşak gölge: yanlarda ve altta
  const g = c.createLinearGradient(-sx, 0, sx, 0); g.addColorStop(0, rgba('#000', .16)); g.addColorStop(.25, rgba('#000', 0)); g.addColorStop(.75, rgba('#000', 0)); g.addColorStop(1, rgba('#000', .16)); c.fillStyle = g; c.fillRect(-sx * 1.1, 0, sx * 2.2, P.torso);
  if (kim === 'SEVIL' && !gece) {                           // hardal hırka, ortası açık; altında krem bluz
    for (const s of [-1, 1]) {
      c.beginPath(); c.moveTo(s * 24, 6); c.lineTo(s * sx * 1.05, 6); c.lineTo(s * sx * 1.05, P.torso + 4); c.lineTo(s * 30, P.torso + 4); c.lineTo(s * 20, 120); c.closePath();
      fillStroke(c, '#d6a23b', lw); c.fillStyle = rgba('#a87a1f', .22); c.fill();
    }
    c.beginPath(); c.arc(0, 52, 24, 0, Math.PI); c.lineWidth = lw * .8; c.strokeStyle = OUT; c.stroke();   // bluz yakası
    for (const y of [150, 220, 290]) { ell(c, 0, y, 6, 6); fillStroke(c, '#7e5a1d', lw * .6); }
  } else if (kim === 'SEVIL') {                              // gecelik
    c.beginPath(); c.arc(0, 40, 36, .1, Math.PI - .1); c.lineWidth = lw * .8; c.strokeStyle = rgba(OUT, .8); c.stroke();
    for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(-60 + i * 20, 90); c.quadraticCurveTo(-58 + i * 20, 170, -64 + i * 20, 300); c.lineWidth = lw * .35; c.strokeStyle = rgba(OUT, .22); c.stroke(); }
  } else if (kim === 'ALPER') {                              // yarım düğmeli süveter + yaka
    c.beginPath(); c.moveTo(-26, 4); c.lineTo(-26, 120); c.lineTo(26, 120); c.lineTo(26, 4); c.fillStyle = '#5c6f84'; c.fill(); c.lineWidth = lw * .7; c.strokeStyle = OUT; c.stroke();
    for (const y of [38, 74, 108]) { ell(c, 0, y, 5.5, 5.5); fillStroke(c, '#d8cdb9', lw * .55); }
    c.beginPath(); c.ellipse(0, 4, 54, 24, 0, 0, Math.PI); c.lineWidth = lw * .9; c.strokeStyle = OUT; c.stroke();
    for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(-sx + 30 + i * 46, 170); c.quadraticCurveTo(-sx + 36 + i * 46, 240, -sx + 26 + i * 46, 330); c.lineWidth = lw * .35; c.strokeStyle = rgba(OUT, .15); c.stroke(); }
  } else {                                                   // ELA
    if (!gece) {                                             // elbise: beyaz yaka + cep
      c.beginPath(); c.arc(0, 18, 38, 0, Math.PI); c.lineTo(34, 8); c.lineTo(-34, 8); c.closePath(); fillStroke(c, '#fbf3e4', lw * .8);
      rr(c, 18, 140, 44, 38, 8); fillStroke(c, '#8fb18c', lw * .6);
    } else {
      c.beginPath(); c.arc(0, 18, 30, 0, Math.PI); c.lineWidth = lw * .7; c.strokeStyle = rgba(OUT, .85); c.stroke();
      for (let i = 0; i < 9; i++) { const sx2 = -60 + (i % 3) * 60 + hash(i) * 16, sy = 80 + Math.floor(i / 3) * 62 + hash(i + 9) * 14; c.fillStyle = '#f2d36b'; poly(c, [[sx2, sy - 9], [sx2 + 3, sy - 3], [sx2 + 9, sy - 3], [sx2 + 4, sy + 1], [sx2 + 6, sy + 8], [sx2, sy + 4], [sx2 - 6, sy + 8], [sx2 - 4, sy + 1], [sx2 - 9, sy - 3], [sx2 - 3, sy - 3]]); c.fill(); }
    }
  }
  c.restore(); c.restore();
}

function kol(c, P, kim, st, yan, hedef, lw) {              // yan: -1 sol (ekranda solda), +1 sağ
  const sx = P.sw / 2, S = [yan * sx * .84, 40], gece = st.kiyafet === 'gece';
  let renk = '#6f8398', manset = '#566879';
  if (kim === 'SEVIL') { renk = gece ? '#cfd3e2' : '#d6a23b'; manset = gece ? '#b4b9cc' : '#f1e5cf'; } else if (kim === 'ELA') { renk = gece ? '#c9b8e0' : '#9fc19b'; manset = gece ? '#b2a0cc' : '#fbf3e4'; }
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
    for (const sd of [-1, 1]) { const lx = sd * P.waist * .26; rr(c, lx - 40, P.torso - 24, 80, 350, 20); fillStroke(c, kim === 'ALPER' ? '#3b4660' : '#2f6f73', lw); ell(c, lx + sd * 6, P.torso + 330, 56, 26); fillStroke(c, '#7a5a3c', lw); }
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
  if (kim === 'ALPER') { const sg = c.createLinearGradient(0, h * .1, 0, h); sg.addColorStop(0, rgba('#2a201d', 0)); sg.addColorStop(1, rgba('#2a201d', .26)); c.fillStyle = sg; c.fillRect(-w, h * .1, w * 2, h); }
  c.restore();
  // yüz özellikleri (yaw/pitch ile kayar)
  const fx = st.yaw * w * .16, fy = st.pitch * h * .14, ey = h * .04 * 1 + fy, exo = P.hw * .275;
  ell(c, -w * .55 + fx * 1.1, h * .30 + fy, 17 * k, 11 * k); c.fillStyle = rgba(P.blush, st.kizar * .55); c.fill();
  ell(c, w * .55 + fx * 1.1, h * .30 + fy, 17 * k, 11 * k); c.fill();
  goz(c, P, -exo + fx, ey, -1, st, lw); goz(c, P, exo + fx, ey, 1, st, lw);
  const by = ey - P.eh * 1.75 - 9; kas(c, P, -exo + fx, by, -1, st.kasL, st.kasEgim, lw); kas(c, P, exo + fx, by, 1, st.kasR, st.kasEgim, lw);
  // burun
  c.beginPath(); c.moveTo(fx * 1.35 - 3, h * .26 + fy); c.quadraticCurveTo(fx * 1.35 + 6, h * .31 + fy, fx * 1.35 - 1, h * .36 + fy); c.lineWidth = lw * .62; c.strokeStyle = rgba(OUT, .5); c.lineCap = 'round'; c.stroke();
  agiz(c, P, fx * 1.1, h * .55 + fy, st, lw);
  // ağız altı / çene gölgesi
  if (kim === 'ALPER') {                                    // gözlük
    for (const sd of [-1, 1]) { const gx = sd * exo + fx; ell(c, gx, ey, P.ex * .5 + 14 * k, P.ex * .5 + 9 * k); c.lineWidth = lw * .75; c.strokeStyle = '#3b2a22'; c.stroke(); ell(c, gx, ey, P.ex * .5 + 14 * k, P.ex * .5 + 9 * k); c.fillStyle = 'rgba(200,225,255,.10)'; c.fill();
      c.beginPath(); c.moveTo(gx - 22 * k, ey - 14 * k); c.lineTo(gx - 10 * k, ey - 24 * k); c.lineWidth = lw * .5; c.strokeStyle = 'rgba(255,255,255,.55)'; c.stroke(); }
    c.beginPath(); c.moveTo(-exo + fx + P.ex * .5 + 14 * k, ey - 3); c.quadraticCurveTo(fx, ey - 11, exo + fx - P.ex * .5 - 14 * k, ey - 3); c.lineWidth = lw * .8; c.strokeStyle = '#3b2a22'; c.stroke();
    for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(sd * (exo + P.ex * .5 + 14 * k) + fx, ey - 2); c.lineTo(sd * (w * 1.0), ey - 4); c.stroke(); }
  }
  c.save(); c.translate(0, -hy); sacOn(c, P, kim, hy, lw, st); c.restore();
  if (st.yas > .02) {                                       // gözyaşı
    for (const sd of [-1, 1]) { const gx = sd * exo + fx, k = st.yas; c.beginPath(); c.moveTo(gx, ey + 14); c.quadraticCurveTo(gx + sd * 4, ey + 40 + 28 * k, gx + sd * 2, ey + 52 + 40 * k); c.lineWidth = lw * 1.1; c.strokeStyle = 'rgba(200,230,255,.8)'; c.stroke(); }
  }
  c.restore();
  c.restore();
}
