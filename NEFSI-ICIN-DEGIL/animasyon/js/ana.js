// HZ. ALİ TAM YENMİŞKEN NEDEN GERİ ÇEKİLDİ? — kare çizimi: sakin kamera, kısa ve yumuşak geçişler, sade altyazı
const FPS = 30, SURE = 113.5;
const KAPANIS = 6.2, TOPLAM_SURE = SURE + KAPANIS;   // sözler bitince: kapanış sahnesi + TAKİP ET
let ANA, CTX, TA, TAC, TB, TBC, MK, MKC, KN, KNC, PS, PSC, PB, PBC, KE_, KEC_, ALTYAZI_ACIK = true;

const tuval = (w = W, h = H) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
async function hazirla() {
  ANA = document.getElementById('c'); CTX = ANA.getContext('2d');
  [TA, TAC] = tuval(); [TB, TBC] = tuval(); [MK, MKC] = tuval(270, 480); [KN, KNC] = tuval(270, 480); [PS, PSC] = tuval(270, 480); [PB, PBC] = tuval(270, 480);
  await Promise.all(['800 72px "Nunito"', '900 72px "Nunito"', '800 72px "Baloo 2"'].map(f => document.fonts.load(f, 'Aa ğüşıöçİĞÜŞÖÇ')));
  await document.fonts.ready;
  dokulariHazirla();
}

// ---- altyazı: sakin, yumuşakça belirip kaybolan krem yazı
const duzMetin = m => m.replace(/[\[\]]/g, '');
function satirBol(ctx, metin, enGen) {        // iki satıra bölünecekse satırlar dengeli olsun
  const g = m => ctx.measureText(duzMetin(m)).width, K = metin.split(' '); if (g(metin) <= enGen) return [metin]; let en = null; for (let i = 1; i < K.length; i++) { const a = K.slice(0, i).join(' '), b = K.slice(i).join(' '), w = Math.max(g(a), g(b)); if (!en || w < en[0]) en = [w, a, b]; } return [en[1], en[2]];
}
function altyaziCiz(ctx, t, ogeler, boyut = 72, y0 = 1500) {
  for (const o of ogeler) {
    if (t < o.a || t >= o.b) continue; const g = yumusak(aralik(t, o.a, o.a + 0.18)), alfa = g * (1 - yumusak(aralik(t, o.b - 0.1, o.b)));
    ctx.save(); ctx.font = `800 ${boyut}px ${YAZI_TIPI}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.globalAlpha = alfa; ctx.translate(W / 2, y0 + 10 * (1 - g)); const sat = satirBol(ctx, o.m, 860); let vur = false; { const en = Math.max(...sat.map(m => ctx.measureText(duzMetin(m)).width)); if (en > 960) ctx.scale(960 / en, 960 / en); }
    sat.forEach((m, i) => { const y = (i - (sat.length - 1) / 2) * boyut * 1.14, L = m.split(/([\[\]])/), P = []; let x = -ctx.measureText(duzMetin(m)).width / 2; for (const q of L) { if (q === '[') { vur = true; continue; } if (q === ']') { vur = false; continue; } if (!q) continue; P.push([q, x, vur]); x += ctx.measureText(q).width; }
      ctx.save(); ctx.shadowColor = 'rgba(30,14,40,0.5)'; ctx.shadowBlur = 20; ctx.shadowOffsetY = 5; ctx.strokeStyle = '#3d2347'; ctx.lineWidth = boyut * 0.2; for (const [q, X] of P) ctx.strokeText(q, X, y); ctx.restore(); for (const [q, X, v] of P) { ctx.fillStyle = v ? '#ffd05a' : '#fffaf2'; ctx.fillText(q, X, y); } });
    ctx.restore();
  }
}

// ---- tek çekimi çiz: dünya → ekran efektleri. Kamera, elde taşınan bir film kamerası gibi çok hafif nefes alır.
function gimbal(k) { if (k.z > 1 && k.z < 1.3) k.z = 1 + (k.z - 1) * 0.65; return k; }
function kamKur(ctx, k) { ctx.translate(k.sx, k.sy); ctx.rotate(k.don || 0); ctx.scale(k.z, k.z); ctx.translate(-k.hx, -k.hy); }
function cekimCiz(ctx, c, t, ek = null) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none'; ctx.fillStyle = '#120c1c'; ctx.fillRect(0, 0, W, H);
  const u = sinirla((t - c.a) / (c.b - c.a), -0.5, 1.5), k = gimbal(c.kam(u, t)); c.k = k;
  ctx.save(); if (ek) ek(ctx, k); kamKur(ctx, k); c.ciz(ctx, t, u, k); ctx.restore();
  tonla(ctx, tonDegeri(t));
  if (c.ust) { ctx.save(); if (ek) ek(ctx, k); kamKur(ctx, k); c.ust(ctx, t, u, k); ctx.restore(); }
  if (c.on) { ctx.save(); if (ek) ek(ctx, k); c.on(ctx, t, u, k); ctx.restore(); }
}

// ---- geçişler: A (TA) → B (TB), u 0..1
let BL = null, BLC, BM, BMC;                     // odak: görüntüyü px kadar bulanık, a saydamlıkta, (px, py) çevresinde z kat çizer
function odak(ctx, im, px, a = 1, z = 1, mx = 540, my = 960) {
  if (!BL) { [BL, BLC] = tuval(W / 2, H / 2); [BM, BMC] = tuval(); } ctx.save(); ctx.globalAlpha = a; ctx.setTransform(z, 0, 0, z, mx * (1 - z), my * (1 - z)); ctx.imageSmoothingQuality = 'high';
  if (px < 0.4) ctx.drawImage(im, 0, 0); else { BMC.setTransform(1, 0, 0, 1, 0, 0); BMC.filter = 'none'; BMC.drawImage(im, 0, 0); if (px < 5) { BMC.filter = `blur(${px}px)`; BMC.drawImage(im, 0, 0); BMC.filter = 'none'; } else { BLC.filter = 'none'; BLC.drawImage(im, 0, 0, W / 2, H / 2); BLC.filter = `blur(${px / 2}px)`; BLC.drawImage(im, 0, 0, W / 2, H / 2); BMC.drawImage(BL, 0, 0, W, H); } ctx.drawImage(BM, 0, 0); }
  ctx.restore();
}
const GECIS_S = 0.6;                            // bütün sahne geçişleri aynı: kısa, sakin erime
function erime(ctx, u) { const e = yumusak(aralik(u, 0.12, 0.88)); odak(ctx, TA, 7 * yumusak(aralik(u, 0, 0.5)), 1); if (e > 0) odak(ctx, TB, 7 * yumusak(aralik(u, 1, 0.5)), e); }
function kare(t) {
  const ctx = CTX; t = sinirla(t, 0, TOPLAM_SURE - 1e-4);
  let i = CEKIMLER.findIndex(c => t >= c.a && t < c.b); if (i < 0) i = CEKIMLER.length - 1;
  let g = null, A, B;                          // geçiş penceresi: kesme anının iki yanı
  for (const j of [i, i + 1]) { const c = CEKIMLER[j]; if (!c || !c.gec || j === 0) continue; const s = Math.min(GECIS_S, c.gec.s), a = c.a - s * 0.5; if (t >= a && t < a + s) { g = c.gec; g.u = (t - a) / s; A = CEKIMLER[j - 1]; B = c; } }
  if (g) { cekimCiz(TAC, A, t); cekimCiz(TBC, B, t); g.k = B.k; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.save(); erime(ctx, g.u); ctx.restore(); }
  else { cekimCiz(ctx, CEKIMLER[i], t); }
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none';
  sonKat(ctx, t);
  if (ALTYAZI_ACIK) altyaziCiz(ctx, t, ALTYAZI);
}
