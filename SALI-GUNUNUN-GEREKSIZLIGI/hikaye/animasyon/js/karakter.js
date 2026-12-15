// SALI GÜNÜNÜN GEREKSİZLİĞİ (hikâye tarzı) — karakter: düz renkli, kalın konturlu, kahküllü genç
// Tüm ölçüler R (kafa yarıçapı) cinsinden; (x, y) = boyun dibi (yaka ortası).
const RK = {
  kontur: '#3a2a22', deri: '#efbb91', deriKoyu: '#e0a077', burun: '#e7a87f', yanak: '#f2968a',
  sac: '#2e2422', sacIsik: '#4d3c35', ceket: '#363c4c', ceketIsik: '#465069', yaka: '#2c313e', fermuar: '#cfd2d8',
  kot: '#3d5079', kotKoyu: '#33446a', ayakkabi: '#f3f0e9', ayakkabiTaban: '#c9c2b5',
  agiz: '#7a2a30', dil: '#e3707a', dis: '#ffffff',
};
const LW = 7;   // dünya koordinatında kontur kalınlığı (referanstaki gibi her şeyde aynı)

function tup(ctx, noktalar, kalinlik, renk) {
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(...noktalar[0]); for (const n of noktalar.slice(1)) ctx.lineTo(...n);
  ctx.strokeStyle = RK.kontur; ctx.lineWidth = kalinlik + LW * 2; ctx.stroke();
  ctx.strokeStyle = renk; ctx.lineWidth = kalinlik; ctx.stroke();
}
function daire(ctx, x, y, r, dolgu, lw = LW) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); boya(ctx, dolgu, RK.kontur, lw); }

// iki kemikli kol için dirsek
function dirsekHesap(omuz, el, Lu, Lf, yon) {
  const dx = el[0] - omuz[0], dy = el[1] - omuz[1];
  let d = Math.hypot(dx, dy) || 1;
  const ux = dx / d, uy = dy / d;
  if (d > Lu + Lf - 1) { d = Lu + Lf - 1; el = [omuz[0] + ux * d, omuz[1] + uy * d]; }
  const a = (Lu * Lu - Lf * Lf + d * d) / (2 * d), h = Math.sqrt(Math.max(0, Lu * Lu - a * a));
  const mx = omuz[0] + ux * a, my = omuz[1] + uy * a;
  const c1 = [mx - uy * h, my + ux * h], c2 = [mx + uy * h, my - ux * h];
  const p = c => yon * c[0] * 0.5 + c[1];   // dirsek: aşağıda ve dışarıda olanı seç
  return { dirsek: p(c1) > p(c2) ? c1 : c2, el };
}

function elCiz(ctx, R, el, yon, tip, t, aci = 0) {
  const [x, y] = el, r = 0.30 * R;
  ctx.save(); ctx.translate(x, y); ctx.rotate(aci);
  if (tip === 'acik') {
    for (let i = 0; i < 4; i++) {
      const a = derece(-125 + i * 22 + Math.sin(t * 18 + i) * 4) ;
      const L = r * (1.05 + (i === 1 || i === 2 ? 0.15 : 0));
      tup(ctx, [[Math.cos(a) * r * 0.4, Math.sin(a) * r * 0.4], [Math.cos(a) * (r * 0.4 + L), Math.sin(a) * (r * 0.4 + L)]], r * 0.36, RK.deri);
    }
  }
  if (tip === 'isaret') tup(ctx, [[0, -r * 0.3], [0, -r * 1.75]], r * 0.4, RK.deri);
  daire(ctx, 0, 0, r, RK.deri);
  // başparmak
  const ba = derece(tip === 'acik' ? (yon < 0 ? -20 : 200) : (yon < 0 ? -35 : 215));
  daire(ctx, Math.cos(ba) * r * 0.95, Math.sin(ba) * r * 0.95, r * 0.36, RK.deri);
  ctx.restore();
}

function kolCiz(ctx, R, yon, hedef, tip, t, aci) {
  if (!hedef) return;
  const omuz = [yon * 0.98 * R, 0.32 * R];
  const { dirsek, el } = dirsekHesap(omuz, [hedef[0] * R, hedef[1] * R], 1.25 * R, 1.15 * R, yon);
  tup(ctx, [omuz, dirsek, el], 0.52 * R, RK.ceket);
  // manşet
  const vx = el[0] - dirsek[0], vy = el[1] - dirsek[1], vl = Math.hypot(vx, vy) || 1;
  const m = [el[0] - vx / vl * 0.32 * R, el[1] - vy / vl * 0.32 * R];
  ctx.lineCap = 'butt'; ctx.strokeStyle = RK.ceketIsik; ctx.lineWidth = 0.52 * R;
  ctx.beginPath(); ctx.moveTo(...m); ctx.lineTo(el[0] - vx / vl * 0.2 * R, el[1] - vy / vl * 0.2 * R); ctx.stroke();
  elCiz(ctx, R, el, yon, tip, t, aci === undefined ? Math.atan2(vy, vx) + Math.PI / 2 : aci);
}

function govdeCiz(ctx, R, bacak) {
  if (bacak) {
    for (const s of [-1, 1]) {
      const ayak = bacak[s < 0 ? 'A' : 'B'];
      const kalca = [s * 0.48 * R, 3.15 * R], f = [ayak[0] * R, ayak[1] * R];
      const diz = [kar(kalca[0], f[0], 0.5) + s * 0.12 * R * (bacak.bukum || 0), kar(kalca[1], f[1], 0.5)];
      tup(ctx, [kalca, diz, f], 0.6 * R, RK.kot);
      ctx.beginPath(); ctx.ellipse(f[0] + s * 0.12 * R, f[1] + 0.12 * R, 0.42 * R, 0.22 * R, 0, 0, Math.PI * 2); boya(ctx, RK.ayakkabi, RK.kontur, LW);
      ctx.fillStyle = RK.ayakkabiTaban; ctx.fillRect(f[0] + s * 0.12 * R - 0.36 * R, f[1] + 0.2 * R, 0.72 * R, 0.05 * R);
    }
  }
  // ceket gövdesi
  const g = [[-0.45, -0.04], [-1.0, 0.08], [-1.22, 0.5], [-1.16, 2.2], [-1.12, 3.45], [1.12, 3.45], [1.16, 2.2], [1.22, 0.5], [1.0, 0.08], [0.45, -0.04]].map(([x, y]) => [x * R, y * R]);
  ctx.beginPath(); egriYol(ctx, g, true, 0.55); boya(ctx, RK.ceket, RK.kontur, LW);
  ctx.save(); ctx.beginPath(); egriYol(ctx, g, true, 0.55); ctx.clip();
  ctx.fillStyle = RK.ceketIsik;                       // pencereden gelen ışık: sol omuz
  ctx.beginPath(); ctx.ellipse(-0.95 * R, 0.35 * R, 0.42 * R, 0.24 * R, -0.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fillRect(0.55 * R, -0.2 * R, R, 4 * R);
  // fermuar
  ctx.strokeStyle = RK.kontur; ctx.lineWidth = 0.1 * R; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 3.6 * R); ctx.stroke();
  ctx.strokeStyle = RK.fermuar; ctx.lineWidth = 0.04 * R; ctx.setLineDash([0.05 * R, 0.05 * R]);
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 3.6 * R); ctx.stroke(); ctx.setLineDash([]);
  // cepler
  ctx.strokeStyle = RK.kontur; ctx.lineWidth = LW * 0.8;
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * 0.35 * R, 2.35 * R); ctx.lineTo(s * 0.8 * R, 2.15 * R); ctx.stroke(); }
  ctx.restore();
}

function boyunYakaCiz(ctx, R) {
  ctx.beginPath(); ctx.rect(-0.22 * R, -0.5 * R, 0.44 * R, 0.5 * R); boya(ctx, RK.deriKoyu, RK.kontur, LW);
  // dik yaka
  ctx.beginPath(); ctx.roundRect(-0.5 * R, -0.22 * R, 1.0 * R, 0.4 * R, 0.14 * R); boya(ctx, RK.yaka, RK.kontur, LW);
  ctx.beginPath(); ctx.moveTo(0, -0.22 * R); ctx.lineTo(0, 0.18 * R); boya(ctx, null, RK.kontur, LW);
  ctx.beginPath(); ctx.roundRect(-0.06 * R, -0.12 * R, 0.12 * R, 0.24 * R, 0.04 * R); boya(ctx, RK.fermuar, RK.kontur, LW * 0.7);
}

// ---------------------------------------------------------------- kafa
function sacYolu(ctx, R) {
  ctx.moveTo(-1.05 * R, 0.08 * R);
  ctx.bezierCurveTo(-1.12 * R, -0.78 * R, -0.62 * R, -1.2 * R, 0, -1.18 * R);
  ctx.bezierCurveTo(0.62 * R, -1.2 * R, 1.12 * R, -0.78 * R, 1.05 * R, 0.08 * R);
  ctx.lineTo(0.9 * R, 0.04 * R); ctx.lineTo(0.86 * R, -0.3 * R);
  const uc = [[0.70, -0.43], [0.55, -0.33], [0.38, -0.45], [0.20, -0.34], [0.02, -0.46], [-0.17, -0.34], [-0.36, -0.45], [-0.54, -0.33], [-0.70, -0.43], [-0.86, -0.3]];
  for (const [x, y] of uc) ctx.lineTo(x * R, y * R);
  ctx.lineTo(-0.9 * R, 0.04 * R); ctx.closePath();
}

function gozCiz(ctx, R, x, y, tip, bak, s) {
  const r = 0.23 * R;
  ctx.save(); ctx.translate(x, y);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = RK.kontur; ctx.lineWidth = 0.075 * R;
  if (tip === 'mutlu') { ctx.beginPath(); ctx.arc(0, 0.06 * R, r * 0.8, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); ctx.restore(); return; }
  if (tip === 'kapali') { ctx.beginPath(); ctx.arc(0, -0.06 * R, r * 0.75, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke(); ctx.restore(); return; }
  if (tip === 'sikik') { ctx.beginPath(); ctx.moveTo(-s * r * 0.8, -r * 0.6); ctx.lineTo(s * r * 0.55, 0); ctx.lineTo(-s * r * 0.8, r * 0.6); ctx.stroke(); ctx.restore(); return; }
  const rr = tip === 'genis' ? r * 1.13 : r;
  daire(ctx, 0, 0, rr, '#ffffff');
  const pr = tip === 'genis' ? 0.07 * R : 0.088 * R;
  const yariKapak = tip === 'yari' || tip === 'bezgin';
  const by = yariKapak ? Math.max(bak[1], 0.45) : bak[1];
  ctx.fillStyle = RK.kontur; ctx.beginPath(); ctx.arc(bak[0] * rr * 0.45, by * rr * 0.45, pr, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(bak[0] * rr * 0.45 - pr * 0.35, by * rr * 0.45 - pr * 0.35, pr * 0.3, 0, Math.PI * 2); ctx.fill();
  if (yariKapak) {           // yarı kapalı göz kapağı
    const kap = tip === 'bezgin' ? -0.02 : -0.09;
    ctx.save(); ctx.beginPath(); ctx.arc(0, 0, rr, 0, Math.PI * 2); ctx.clip();
    ctx.fillStyle = RK.deri; ctx.fillRect(-rr - 2, -rr - 2, rr * 2 + 4, rr + kap * R + 2);
    ctx.restore();
    ctx.beginPath(); ctx.moveTo(-rr, kap * R); ctx.lineTo(rr, kap * R); ctx.lineWidth = LW; ctx.stroke();
    daire(ctx, 0, 0, rr, null);
  }
  ctx.restore();
}

function agizCiz(ctx, R, a) {
  const S = { A: [0.30, 1.0, 0, 0.6], E: [0.32, 0.75, 0, 0.9], I: [0.34, 0.5, 0, 1], O: [0.2, 0.9, 1, 0.3], U: [0.15, 0.7, 1, 0], M: [0.26, 0.1, 0, 0], '-': [0.28, 1, 0.2, 0.5] };
  const [gen0, yuk, yuv, dis] = a.parametre || S[a.sekil] || S['-'];
  const gulum = a.gulum || 0;
  const w = gen0 * R * (1 + (a.genis || 0)), h = sinirla(a.acik) * 0.36 * R * yuk;
  ctx.save(); ctx.translate(0, 0.64 * R);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (h < 0.04 * R) {
    ctx.beginPath();
    if (a.duz) { ctx.moveTo(-w * 0.45, 0); ctx.lineTo(w * 0.45, 0); }
    else { ctx.moveTo(-w / 2, -gulum * 0.1 * R); ctx.quadraticCurveTo(0, (0.05 + gulum * 0.16) * R, w / 2, -gulum * 0.1 * R); }
    boya(ctx, null, RK.kontur, 0.07 * R); ctx.restore(); return;
  }
  const ust = h * 0.3, alt = h * 0.7 + gulum * 0.05 * R;
  const yol = () => {
    const us = 0.55 + 0.6 * yuv; ctx.beginPath();
    for (let i = 0; i <= 36; i++) {
      const th = i / 36 * Math.PI * 2, c = Math.cos(th), s = Math.sin(th);
      const x = w / 2 * Math.sign(c) * Math.pow(Math.abs(c), us);
      const y = (s < 0 ? s * ust : s * alt) - gulum * 0.08 * R * c * c;
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    ctx.closePath();
  };
  yol(); boya(ctx, RK.agiz, null, 0);
  ctx.save(); yol(); ctx.clip();
  ctx.fillStyle = RK.dil; ctx.beginPath(); ctx.ellipse(0, alt * 0.95, w * 0.34, Math.max(alt * 0.5, 0.05 * R), 0, 0, Math.PI * 2); ctx.fill();
  if (dis > 0.05) { ctx.fillStyle = RK.dis; ctx.fillRect(-w, -ust - R, w * 2, R + 0.06 * R * dis); }
  ctx.restore();
  yol(); boya(ctx, null, RK.kontur, LW);
  ctx.restore();
}

function kasCiz(ctx, R, s, kas) {
  const y = -0.29 * R - (kas.yuk || 0) * 0.1 * R;
  const ic = (kas.kiz || 0) * 0.11 * R - (kas.yuk || 0) * 0.06 * R;
  ctx.lineCap = 'round'; ctx.strokeStyle = RK.sac; ctx.lineWidth = 0.11 * R;
  ctx.beginPath(); ctx.moveTo(s * 0.18 * R, y + ic); ctx.lineTo(s * 0.52 * R, y - 0.02 * R - ic * 0.25); ctx.stroke();
}

function kafaCiz(ctx, R, p, t) {
  // kulaklar
  for (const s of [-1, 1]) {
    daire(ctx, s * 0.97 * R, 0.1 * R, 0.25 * R, RK.deri);
    ctx.beginPath(); ctx.arc(s * 0.99 * R, 0.1 * R, 0.12 * R, s < 0 ? -1.2 : Math.PI - 1.9, s < 0 ? 1.9 : Math.PI + 1.2);
    boya(ctx, null, RK.kontur, LW * 0.7);
  }
  // yüz
  ctx.beginPath(); ctx.ellipse(0, 0, 0.98 * R, 1.04 * R, 0, 0, Math.PI * 2); boya(ctx, RK.deri, RK.kontur, LW);
  // yanaklar
  ctx.fillStyle = rgba(RK.yanak, p.kizar ? 0.85 : 0.5);
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(s * 0.6 * R, 0.45 * R, 0.15 * R, 0.1 * R, 0, 0, Math.PI * 2); ctx.fill(); }
  // saç
  ctx.beginPath(); sacYolu(ctx, R); boya(ctx, RK.sac, RK.kontur, LW);
  ctx.lineCap = 'round'; ctx.strokeStyle = RK.sacIsik; ctx.lineWidth = 0.09 * R;
  ctx.beginPath(); ctx.arc(-0.05 * R, -0.25 * R, 0.82 * R, derece(-160), derece(-115)); ctx.stroke();
  // tepe perçemi
  ctx.beginPath(); ctx.moveTo(0.02 * R, -1.15 * R); ctx.quadraticCurveTo(0.12 * R, -1.42 * R, 0.32 * R, -1.36 * R); ctx.quadraticCurveTo(0.2 * R, -1.3 * R, 0.2 * R, -1.14 * R);
  boya(ctx, RK.sac, RK.kontur, LW);
  // gözler + kaşlar
  const g = p.goz || {}; const tip = g.tip || 'acik'; const bak = g.bak || [0, 0];
  let tipS = tip, tipG = tip;
  if (tip === 'acik' && p.kirp) tipS = tipG = 'kapali';
  gozCiz(ctx, R, -0.36 * R, 0.06 * R, tipS, bak, -1);
  gozCiz(ctx, R, 0.36 * R, 0.06 * R, tipG, bak, 1);
  const kas = p.kas || {};
  kasCiz(ctx, R, -1, kas); kasCiz(ctx, R, 1, kas);
  // burun
  daire(ctx, 0, 0.34 * R, 0.12 * R, RK.burun);
  // ağız
  if (!p.agizGizli) agizCiz(ctx, R, p.agiz || { acik: 0 });
}

// ---------------------------------------------------------------- ana çizim
// p: {x, y, R, egim, basEgim, basX, basY, goz, kas, agiz, elA, elB, elTipA, elTipB, elAciA, elAciB, bacak, kirp, kizar, onKol}
function cocukCiz(ctx, p, t) {
  const R = p.R;
  ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(derece(p.egim || 0));
  if (p.olcekY) ctx.scale(1 / Math.sqrt(p.olcekY), p.olcekY);
  govdeCiz(ctx, R, p.bacak);
  boyunYakaCiz(ctx, R);
  ctx.save(); ctx.translate((p.basX || 0) * R, (-1.3 + (p.basY || 0)) * R); ctx.rotate(derece(p.basEgim || 0));
  kafaCiz(ctx, R, p, t);
  ctx.restore();
  kolCiz(ctx, R, -1, p.elA, p.elTipA || 'yumruk', t, p.elAciA);
  kolCiz(ctx, R, 1, p.elB, p.elTipB || 'yumruk', t, p.elAciB);
  ctx.restore();
}

// kafanın dünya koordinatındaki merkezi (efektleri yerleştirmek için)
function kafaMerkezi(p) {
  const a = derece(p.egim || 0), x = (p.basX || 0) * p.R, y = (-1.3 + (p.basY || 0)) * p.R;
  return [p.x + x * Math.cos(a) - y * Math.sin(a), p.y + x * Math.sin(a) + y * Math.cos(a)];
}
