// MORAL 4 İŞARET — kare çizimi: çekimler, renk dünyası, sinema geçişleri (odak, su halkası, geçen tramvay, ışık halkası, tünel, mesaj balonu, gün ışığı), altyazı
const FPS = 30, SURE = 27.6;
const KAPANIS = 0, TOPLAM_SURE = SURE + KAPANIS;   // kapanış kartı yok
let ANA, CTX, TA, TAC, TB, TBC, ALTYAZI_ACIK = true;

const tuval = (w = W, h = H) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
async function hazirla() {
  ANA = document.getElementById('c'); CTX = ANA.getContext('2d');
  [TA, TAC] = tuval(); [TB, TBC] = tuval();
  await Promise.all(['800 72px "Nunito"', '900 72px "Nunito"', '800 72px "Baloo 2"'].map(f => document.fonts.load(f, 'Aa ğüşıöçİĞÜŞÖÇ')));
  await document.fonts.ready;
  dokulariHazirla();
}

// ---- altyazı: sakin, yumuşakça belirip kaybolan krem yazı; [köşeli] sözler hikâyenin ışık renginde
const duzMetin = m => m.replace(/[\[\]]/g, '');
function satirBol(ctx, metin, enGen) {        // iki satıra bölünecekse satırlar dengeli olsun
  const g = m => ctx.measureText(duzMetin(m)).width, K = metin.split(' '); if (g(metin) <= enGen) return [metin]; let en = null; for (let i = 1; i < K.length; i++) { const a = K.slice(0, i).join(' '), b = K.slice(i).join(' '), w = Math.max(g(a), g(b)); if (!en || w < en[0]) en = [w, a, b]; } return [en[1], en[2]];
}
function altyaziCiz(ctx, t, ogeler, boyut = 72, y0 = 1500) {
  for (const o of ogeler) {
    if (t < o.a || t >= o.b) continue; const g = yumusak(aralik(t, o.a, o.a + 0.18)), alfa = g * (1 - yumusak(aralik(t, o.b - 0.1, o.b)));
    ctx.save(); ctx.font = `800 ${boyut}px ${YAZI_TIPI}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.globalAlpha = alfa; ctx.translate(W / 2, y0 + 10 * (1 - g)); const sat = satirBol(ctx, o.m, 860); let vur = false;
    sat.forEach((m, i) => { const y = (i - (sat.length - 1) / 2) * boyut * 1.14, L = m.split(/([\[\]])/), P = []; let x = -ctx.measureText(duzMetin(m)).width / 2; for (const q of L) { if (q === '[') { vur = true; continue; } if (q === ']') { vur = false; continue; } if (!q) continue; P.push([q, x, vur]); x += ctx.measureText(q).width; }
      ctx.save(); ctx.shadowColor = 'rgba(12,14,38,0.6)'; ctx.shadowBlur = 20; ctx.shadowOffsetY = 5; ctx.strokeStyle = '#1f2348'; ctx.lineWidth = boyut * 0.2; for (const [q, X] of P) ctx.strokeText(q, X, y); ctx.restore(); for (const [q, X, v] of P) { ctx.fillStyle = v ? '#ffc65c' : '#fffaf0'; ctx.fillText(q, X, y); } });
    ctx.restore();
  }
}

// ---- tek çekimi çiz: dünya → renk tonu → tondan etkilenmeyen katman → ekran efektleri
function cekimCiz(ctx, c, t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none';
  ctx.fillStyle = '#262d57'; ctx.fillRect(0, 0, W, H);
  const L = t - c.a, u = sinirla(L / (c.b - c.a), -0.5, 1.5), k = c.kam(u, t);
  ctx.save(); kamera(ctx, k); c.k = k; c.ciz(ctx, t, u); ctx.restore();
  tonla(ctx, c.ton === undefined ? tonDegeri(t) : c.ton);
  if (c.ust) { ctx.save(); kamera(ctx, k); c.ust(ctx, t, u); ctx.restore(); }
  if (c.on) { ctx.save(); c.on(ctx, t, u); ctx.restore(); }
}

// ---- geçişler: A (TA) → B (TB), u 0..1
let BL = null, BLC, BM, BMC;                     // odak: görüntüyü px kadar bulanık, a saydamlıkta, (px, py) çevresinde z kat çizer
function odak(ctx, im, px, a = 1, z = 1, mx = 540, my = 960) {
  if (!BL) { [BL, BLC] = tuval(W / 2, H / 2); [BM, BMC] = tuval(); } ctx.save(); ctx.globalAlpha = a; ctx.setTransform(z, 0, 0, z, mx * (1 - z), my * (1 - z)); ctx.imageSmoothingQuality = 'high';
  if (px < 0.4) ctx.drawImage(im, 0, 0); else { BMC.setTransform(1, 0, 0, 1, 0, 0); BMC.filter = 'none'; BMC.drawImage(im, 0, 0); if (px < 5) { BMC.filter = `blur(${px}px)`; BMC.drawImage(im, 0, 0); BMC.filter = 'none'; } else { BLC.filter = 'none'; BLC.drawImage(im, 0, 0, W / 2, H / 2); BLC.filter = `blur(${px / 2}px)`; BLC.drawImage(im, 0, 0, W / 2, H / 2); BMC.drawImage(BL, 0, 0, W, H); } ctx.drawImage(BM, 0, 0); }
  ctx.restore();
}
const GECISLER = {
  sis(ctx, u) {                                 // odak kaydırarak erime: A bulanıklaşır, B bulanıktan netleşir (çift görüntü oluşmaz)
    const e = yumusak(aralik(u, 0.3, 0.7)); odak(ctx, TA, 34 * yumusak(aralik(u, 0, 0.5)), 1); if (e > 0) odak(ctx, TB, 34 * yumusak(aralik(u, 1, 0.5)), e); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = `rgba(190,206,255,${0.08 * Math.sin(u * Math.PI)})`; ctx.fillRect(0, 0, W, H);
  },
  iceri(ctx, u, o) {                            // kameranın içeri süzülmesi: A büyüyüp yumuşarken B netleşerek yerine oturur
    const [px, py] = o.p || [540, 900], e = yumusak(u), z = 1 + (o.g || 0.55) * e * e; odak(ctx, TA, 30 * yumusak(aralik(u, 0.1, 0.55)), 1, z, px, py); const a = yumusak(aralik(u, 0.34, 0.74)); if (a > 0) odak(ctx, TB, 30 * yumusak(aralik(u, 0.98, 0.5)), a);
  },
  disari(ctx, u, o) {                           // yakından geriye çekilme: B büyükten normale iner
    const [px, py] = o.p || [540, 900], z = 1 + (o.g || 0.6) * Math.pow(1 - yumusak(u), 2); odak(ctx, TA, 30 * yumusak(aralik(u, 0, 0.5)), 1); const a = yumusak(aralik(u, 0.26, 0.66)); if (a > 0) odak(ctx, TB, 30 * yumusak(aralik(u, 0.95, 0.45)), a, z, px, py);
  },
  damla(ctx, u, o) {                            // damla düşer, açılan su halkasının içinden yeni sahne doğar
    const [px, py] = o.p, [hx, hy] = o.h || [px, 1240], f = 0.4; ctx.drawImage(TA, 0, 0);
    if (u < f) { const v = u / f; damlaCiz(ctx, kar(px, hx, v), kar(py, hy, v * v), (o.r || 25) * Math.min(1, v * 5), { hale: 0.55, boy: 1 + 0.3 * v, hr: o.hr, renk: o.renk, cizgi: o.cizgi }); return; }
    const v = (u - f) / (1 - f), e = Math.pow(v, 1.55) * (1 + 0.12 * Math.sin(v * Math.PI)), r = 1720 * e + 4;
    TBC.save(); TBC.setTransform(1, 0, 0, 1, 0, 0); TBC.globalCompositeOperation = 'destination-in'; const g = TBC.createRadialGradient(hx, hy, Math.max(0, r - 60 - 170 * v), hx, hy, r); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)'); TBC.fillStyle = g; TBC.fillRect(0, 0, W, H); TBC.restore(); ctx.drawImage(TB, 0, 0);
    for (const [k, w, c] of [[1.0, 26, '#ffffff'], [0.9, 12, '#a9c8f4'], [0.74, 16, '#ffffff'], [0.52, 9, '#cfe0ff']]) { ctx.strokeStyle = rgba(c, 0.62 * Math.pow(1 - v, 1.2)); ctx.lineWidth = w * (1 + v); ctx.beginPath(); ctx.arc(hx, hy, Math.max(1, (r - 60 * v) * k), 0, 7); ctx.stroke(); }
  },
  daire(ctx, u, o) {                            // ışık halkası: saatten güneşe, göğüsteki ışıktan gün doğumuna
    const [x, y] = o.p, v = yumusak(aralik(u, 0.24, 1)), r = (o.r0 || 120) * yumusak(aralik(u, 0, 0.3)) + 2250 * Math.pow(v, 2.1); ctx.drawImage(TA, 0, 0); ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, x, y, (o.r0 || 120) * (2.4 + 3 * u), '#ffcf7a', 0.75 * Math.sin(Math.PI * Math.min(1, u * 1.15))); ctx.restore();
    TBC.save(); TBC.setTransform(1, 0, 0, 1, 0, 0); TBC.globalCompositeOperation = 'destination-in'; const y0 = 10 + 190 * v, g = TBC.createRadialGradient(x, y, Math.max(0, r - y0), x, y, Math.max(1, r)); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)'); TBC.fillStyle = g; TBC.fillRect(0, 0, W, H); TBC.restore(); ctx.drawImage(TB, 0, 0); if (r > y0) { ctx.save(); ctx.globalAlpha = 0.96 * Math.pow(1 - v, 5); const q = ctx.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, '#fff8df'); q.addColorStop(0.75, '#ffe3a0'); q.addColorStop(1, 'rgba(255,214,130,0)'); ctx.fillStyle = q; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.restore(); }
    const a = Math.pow(1 - v, 1.4) * Math.min(1, u * 5); ctx.save(); ctx.globalCompositeOperation = 'screen'; for (const [k, w, c, q] of [[1, 34, '#ffb95a', 0.5], [0.985, 12, '#fff2cf', 0.9], [1.1, 8, '#ffd88f', 0.4]]) { ctx.strokeStyle = rgba(c, q * a); ctx.lineWidth = w * (1 + 1.4 * v); ctx.beginPath(); ctx.arc(x, y, Math.max(1, (r - y0 * 0.5) * k), 0, 7); ctx.stroke(); } ctx.restore();
  },
  gecen(ctx, u) {                               // önümüzden geçen tramvay (şehirde doğal perde)
    const e = u < 0.5 ? 2 * u * u * 0.5 + u * 0.5 : 1 - (2 * (1 - u) * (1 - u) * 0.5 + (1 - u) * 0.5), BW = 2300, x = kar(W + 90, -BW - 90, e); ctx.drawImage(TA, 0, 0); ctx.save(); ctx.beginPath(); ctx.rect(x + BW / 2, 0, W * 4, H); ctx.clip(); ctx.drawImage(TB, 0, 0); ctx.restore();
    const c = onbellek('gecis_tramvay', BW / 2 + 60, H / 2, g => { g.scale(0.5, 0.5); g.translate(60, 0); const k = document.createElement('canvas'); k.width = BW / 2 + 60; k.height = H / 2; const h = k.getContext('2d'); h.scale(0.5, 0.5); h.translate(60, 0); h.fillStyle = gradD(h, 0, H, [[0, '#1d4758'], [0.45, '#33707f'], [1, '#15313f']]); h.beginPath(); h.roundRect(0, -80, BW, H + 200, [260, 120, 0, 0]); h.fill(); h.fillStyle = '#ecdfc4'; h.fillRect(0, 1240, BW, 110); h.fillRect(0, 250, BW, 40); for (let i = 0; i < 4; i++) { h.fillStyle = gradD(h, 380, 1120, [[0, '#ffe2a8'], [1, '#e7a25e']]); h.beginPath(); h.roundRect(130 + i * 540, 380, 440, 740, 60); h.fill(); h.fillStyle = 'rgba(70,40,58,0.6)'; h.beginPath(); h.arc(300 + i * 540, 850, 96, 0, 7); h.fill(); h.beginPath(); h.ellipse(300 + i * 540, 1130, 170, 190, 0, Math.PI, 0); h.fill(); } g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1 / 7; g.filter = 'blur(3px)'; for (let i = -3; i <= 3; i++) g.drawImage(k, i * 9, 0); g.globalAlpha = 1; g.filter = 'none'; g.globalCompositeOperation = 'destination-over'; for (let i = 0; i < 3; i++) g.drawImage(k, 0, 0); });
    ctx.drawImage(c, x - 60, 0, BW + 120, H);
  },
  tunel(ctx, u) {                               // tramvay tünele girer: karanlık yumuşakça geçer, içinden iki lamba kayar
    const e = yumusak(u) * 0.55 + u * 0.45, G = 2700, x = kar(W + 40, -G - 40, e); ctx.drawImage(TA, 0, 0); if (x + G / 2 < W) { ctx.save(); ctx.beginPath(); ctx.rect(x + G / 2, 0, W * 4, H); ctx.clip(); ctx.drawImage(TB, 0, 0); ctx.restore(); }
    const g = ctx.createLinearGradient(x, 0, x + G, 0); g.addColorStop(0, 'rgba(10,12,34,0)'); g.addColorStop(0.3, 'rgba(10,12,34,1)'); g.addColorStop(0.7, 'rgba(10,12,34,1)'); g.addColorStop(1, 'rgba(10,12,34,0)'); ctx.fillStyle = g; ctx.fillRect(x, 0, G, H); ctx.globalCompositeOperation = 'screen'; for (const k of [0.3, 0.5, 0.7]) { const X = x + G * k - 160 * (u - 0.5), q = ctx.createLinearGradient(X - 150, 0, X + 150, 0); q.addColorStop(0, 'rgba(255,190,100,0)'); q.addColorStop(0.5, 'rgba(255,206,130,0.42)'); q.addColorStop(1, 'rgba(255,190,100,0)'); ctx.fillStyle = q; ctx.fillRect(X - 150, 0, 300, H); }
  },
  balon(ctx, u, o) {                            // gönderilen mesaj balonu büyür, içinden güneşli gün açılır
    const [cx, cy, w, h] = o.r, v = Math.pow(yumusak(u), 1.5), X = kar(cx, 540, yumusak(v * 1.3)), Y = kar(cy, 960, yumusak(v * 1.3)), ww = Math.exp(kar(Math.log(w), Math.log(W * 1.45), v)), hh = Math.exp(kar(Math.log(h), Math.log(H * 1.35), v)); odak(ctx, TA, 22 * yumusak(aralik(u, 0.12, 0.6)), 1); ctx.save(); ctx.beginPath(); ctx.roundRect(X - ww / 2, Y - hh / 2, ww, hh, Math.min(hh, ww) * kar(0.42, 0.12, v)); ctx.globalAlpha = yumusak(aralik(u, 0, 0.16)); ctx.shadowColor = 'rgba(12,14,38,0.4)'; ctx.shadowBlur = 40; ctx.fillStyle = '#ffc65c'; ctx.fill(); ctx.shadowBlur = 0; ctx.clip(); ctx.globalAlpha = yumusak(aralik(u, 0.22, 0.72)); odak(ctx, TB, 26 * yumusak(aralik(u, 1, 0.5)), yumusak(aralik(u, 0.22, 0.72)), 1 + 0.25 * (1 - v)); ctx.restore();
  },
  isik(ctx, u, o) {                             // güneş ışığında kamaşarak geçiş (yumuşak, flaş değil)
    const e = yumusak(u), [x, y] = o.p || [540, 800]; odak(ctx, TA, 26 * yumusak(aralik(u, 0, 0.5)), 1); const q = yumusak(aralik(u, 0.3, 0.7)); if (q > 0) odak(ctx, TB, 26 * yumusak(aralik(u, 1, 0.5)), q); ctx.globalCompositeOperation = 'screen'; const s = Math.sin(u * Math.PI); hale(ctx, x, y, 700 + 700 * e, '#ffe2a6', 0.72 * s); ctx.fillStyle = `rgba(255,222,160,${0.14 * s})`; ctx.fillRect(0, 0, W, H);
  },
};

function kare(t) {
  const ctx = CTX; t = sinirla(t, 0, TOPLAM_SURE - 1e-4);
  let i = CEKIMLER.findIndex(c => t >= c.a && t < c.b); if (i < 0) i = CEKIMLER.length - 1;
  let g = null, A, B;                          // geçiş penceresi: kesme anının iki yanı
  for (const j of [i, i + 1]) { const c = CEKIMLER[j]; if (!c || !c.gec || j === 0) continue; const s = c.gec.s, a = c.a - s * (c.gec.o === undefined ? 0.5 : c.gec.o); if (t >= a && t < a + s) { g = c.gec; g.u = (t - a) / s; A = CEKIMLER[j - 1]; B = c; } }
  if (g) { cekimCiz(TAC, A, t); cekimCiz(TBC, B, t); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.save(); GECISLER[g.tip](ctx, g.u, g); ctx.restore(); }
  else cekimCiz(ctx, CEKIMLER[i], t);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none';
  sonKat(ctx, t);
  if (ALTYAZI_ACIK) altyaziCiz(ctx, t, ALTYAZI);
}
