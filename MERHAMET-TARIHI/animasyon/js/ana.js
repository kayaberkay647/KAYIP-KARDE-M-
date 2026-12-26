// MERHAMET — kare çizimi: çekimler, renk dünyası, sinema geçişleri (damla ve su halkası, beyaz örtü, çiçek yaprakları, ışık, mürekkep, gökyüzüne çıkış, yakınlaşma), altyazı
const FPS = 30, SURE = 96.8;
const KAPANIS = 6.2, TOPLAM_SURE = SURE + KAPANIS;   // sözler bitince: aile havzın başında + TAKİP ET
let ANA, CTX, TA, TAC, TB, TBC, MK, MKC, KN, KNC, ALTYAZI_ACIK = true;

const tuval = (w = W, h = H) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
async function hazirla() {
  ANA = document.getElementById('c'); CTX = ANA.getContext('2d');
  [TA, TAC] = tuval(); [TB, TBC] = tuval(); [MK, MKC] = tuval(270, 480); [KN, KNC] = tuval(270, 480);
  await Promise.all(['800 72px "Alegreya"', '800 72px "Baloo 2"'].map(f => document.fonts.load(f, 'Aa ğüşıöçİĞÜŞÖÇ')));
  await document.fonts.ready;
  dokulariHazirla();
}

// ---- altyazı: sakin, yumuşakça belirip kaybolan krem yazı
function satirBol(ctx, metin, enGen) {        // iki satıra bölünecekse satırlar dengeli olsun
  const g = m => ctx.measureText(m).width, K = metin.split(' '); if (g(metin) <= enGen) return [metin]; let en = null; for (let i = 1; i < K.length; i++) { const a = K.slice(0, i).join(' '), b = K.slice(i).join(' '), w = Math.max(g(a), g(b)); if (!en || w < en[0]) en = [w, a, b]; } if (en && en[0] <= enGen) return [en[1], en[2]];
  const s = [[]]; for (const k of K) { const son = s[s.length - 1]; if (son.length && g(son.concat(k).join(' ')) > enGen) s.push([k]); else son.push(k); } return s.map(x => x.join(' '));
}
function altyaziCiz(ctx, t, ogeler, boyut = 74, y0 = 1500) {
  for (const o of ogeler) {
    if (t < o.a || t >= o.b) continue;
    const g = yumusak(aralik(t, o.a, o.a + 0.18)), alfa = g * (1 - yumusak(aralik(t, o.b - 0.1, o.b)));
    ctx.save(); ctx.font = `800 ${boyut}px ${YAZI_TIPI}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    const sat = satirBol(ctx, o.m, 880); ctx.globalAlpha = alfa; ctx.translate(W / 2, y0 + 10 * (1 - g));
    sat.forEach((m, i) => { const y = (i - (sat.length - 1) / 2) * boyut * 1.06;
      ctx.save(); ctx.shadowColor = 'rgba(30,16,8,0.55)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 5; ctx.strokeStyle = '#3a2416'; ctx.lineWidth = boyut * 0.17; ctx.strokeText(m, 0, y); ctx.restore();
      ctx.fillStyle = '#fdf0d2'; ctx.fillText(m, 0, y); });
    ctx.restore();
  }
}

// ---- tek çekimi çiz: dünya → tarihî ton → canlı renk katmanı (su, ışık, yavrular) → ekran efektleri
function cekimCiz(ctx, c, t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none';
  ctx.fillStyle = '#d9c090'; ctx.fillRect(0, 0, W, H);
  const L = t - c.a, u = sinirla(L / (c.b - c.a), -0.5, 1.5), k = c.kam(u, t);
  ctx.save(); kamera(ctx, k); c.k = k; c.ciz(ctx, t, u); ctx.restore();
  tonla(ctx, c.ton === undefined ? tonDegeri(t) : c.ton);
  if (c.ust) { ctx.save(); kamera(ctx, k); c.ust(ctx, t, u); ctx.restore(); }
  if (c.on) { ctx.save(); c.on(ctx, t, u); ctx.restore(); }
}

// ---- mürekkep maskesi: pürüzlü, suluboya gibi yayılan kenar
const ALAN = {};
function murekkepAlani(tur) {       // 'orta': ortadan yayılır | 'kose': sağ üstten suluboya gibi akar
  if (ALAN[tur]) return ALAN[tur]; const w = 270, h = 480, a = new Float32Array(w * h);
  const hs = (x, y, s) => { const q = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return q - Math.floor(q); };
  const gr = (x, y, s) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, U = f * f * (3 - 2 * f), V = g * g * (3 - 2 * g); return kar(kar(hs(i, j, s), hs(i + 1, j, s), U), kar(hs(i, j + 1, s), hs(i + 1, j + 1, s), U), V); };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const n = gr(x / 60, y / 60, 1) * 0.5 + gr(x / 26, y / 26, 2) * 0.27 + gr(x / 11, y / 11, 3) * 0.15 + gr(x / 4, y / 4, 4) * 0.08, d = Math.hypot((x - 135) / 135, (y - 215) / 240) / 1.5; a[y * w + x] = tur === 'kose' ? (gr(x / 70, y / 70, 1) * 0.6 + gr(x / 28, y / 28, 2) * 0.28 + gr(x / 12, y / 12, 3) * 0.12) * 0.34 + Math.hypot((x - 270) / 270, y / 400) * 0.62 : n * 0.45 + d * 0.62; }
  let mn = 9, mx = -9; for (const v of a) { mn = Math.min(mn, v); mx = Math.max(mx, v); } for (let i = 0; i < a.length; i++) a[i] = (a[i] - mn) / (mx - mn); return ALAN[tur] = a;
}
function murekkepMaske(u, yum = 0.1, tur = 'orta') {          // MK: alfa maske, KN: ıslak kenar çizgisi
  const a = murekkepAlani(tur), im = MKC.createImageData(270, 480), ke = KNC.createImageData(270, 480), e = u * (1 + yum * 1.2);
  for (let i = 0; i < a.length; i++) { const v = (e - a[i]) / yum, m = v <= 0 ? 0 : v >= 1 ? 1 : v * v * (3 - 2 * v), q = (e - a[i] - yum * 0.35) / (yum * 0.42), j = i * 4; im.data[j + 3] = m * 255; ke.data[j] = 92; ke.data[j + 1] = 58; ke.data[j + 2] = 32; ke.data[j + 3] = 150 * Math.exp(-q * q); }
  MKC.putImageData(im, 0, 0); KNC.putImageData(ke, 0, 0);
}
function maskele(c, cx) { cx.save(); cx.setTransform(1, 0, 0, 1, 0, 0); cx.globalCompositeOperation = 'destination-in'; cx.imageSmoothingEnabled = true; cx.imageSmoothingQuality = 'high'; cx.drawImage(MK, 0, 0, W, H); cx.restore(); }
// kâğıt üstünde suluboya: açılışta resim kâğıda yayılır, sonda kenarlardan kâğıda çekilir
function kagitta(ctx, u) {
  if (u >= 1) return; TBC.setTransform(1, 0, 0, 1, 0, 0); TBC.globalCompositeOperation = 'source-over'; TBC.globalAlpha = 1; TBC.filter = 'none'; TBC.clearRect(0, 0, W, H); TBC.drawImage(ANA, 0, 0);
  murekkepMaske(u, 0.13); maskele(TB, TBC); ctx.save(); ctx.drawImage(KAGIT, 0, 0, W, H); ctx.drawImage(TB, 0, 0); ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = 0.6; ctx.drawImage(KN, 0, 0, W, H); ctx.restore();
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
    const e = yumusak(aralik(u, 0.3, 0.7)); odak(ctx, TA, 34 * yumusak(aralik(u, 0, 0.5)), 1); if (e > 0) odak(ctx, TB, 34 * yumusak(aralik(u, 1, 0.5)), e); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = `rgba(255,226,170,${0.12 * Math.sin(u * Math.PI)})`; ctx.fillRect(0, 0, W, H);
  },
  iceri(ctx, u, o) {                            // kameranın içeri süzülmesi: A büyüyüp yumuşarken B netleşerek yerine oturur
    const [px, py] = o.p || [540, 900], e = yumusak(u), z = 1 + (o.g || 0.55) * e * e; odak(ctx, TA, 30 * yumusak(aralik(u, 0.1, 0.55)), 1, z, px, py); const a = yumusak(aralik(u, 0.34, 0.74)); if (a > 0) odak(ctx, TB, 30 * yumusak(aralik(u, 0.98, 0.5)), a);
  },
  disari(ctx, u, o) {                           // yakından geriye çekilme: B büyükten normale iner
    const [px, py] = o.p || [540, 900], z = 1 + (o.g || 0.6) * Math.pow(1 - yumusak(u), 2); odak(ctx, TA, 30 * yumusak(aralik(u, 0, 0.5)), 1); const a = yumusak(aralik(u, 0.26, 0.66)); if (a > 0) odak(ctx, TB, 30 * yumusak(aralik(u, 0.95, 0.45)), a, z, px, py);
  },
  // gözden göze eşleşen yakınlaşma: p noktası (yüz) h noktasına gelirken z kat büyür; geri = gözlerden uzaklaşma
  esle(ctx, u, o) {
    const c = (im, e) => { const s = Math.pow(o.z, e), x = o.kenar ? o.p[0] * s : kar(o.p[0], o.h[0], e), y = kar(o.p[1], o.h[1], e); ctx.setTransform(s, 0, 0, s, x - o.p[0] * s, y - o.p[1] * s); ctx.imageSmoothingQuality = 'high'; ctx.drawImage(im, 0, 0); };
    if (!o.geri) { c(TA, yumusak(u / 0.94)); ctx.globalAlpha = o.kenar ? yumusak(aralik(u, 0.68, 0.96)) : yumusak(aralik(u, 0.56, 0.88)); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(TB, 0, 0); }
    else { c(TB, 1 - yumusak((u - 0.06) / 0.94)); ctx.globalAlpha = 1 - yumusak(aralik(u, 0.12, 0.44)); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(TA, 0, 0); }
    ctx.globalAlpha = 1; ctx.setTransform(1, 0, 0, 1, 0, 0);
  },
  govde(ctx, u) {                               // önden geçen ulu ağaç gövdesi (takip çekiminde doğal perde)
    const e = u < 0.5 ? 2 * u * u * 0.6 + u * 0.4 : 1 - (2 * (1 - u) * (1 - u) * 0.6 + (1 - u) * 0.4), x = kar(W + 480, -480, e);
    ctx.drawImage(TA, 0, 0); ctx.save(); ctx.beginPath(); ctx.rect(x, 0, W * 2, H); ctx.clip(); ctx.drawImage(TB, 0, 0); ctx.restore();
    const g = onbellek('gecis_govde', 960, H, g => { g.filter = 'blur(9px)'; const r = rastgele(90), gr = g.createLinearGradient(120, 0, 840, 0); gr.addColorStop(0, '#3a2a1c'); gr.addColorStop(0.45, '#6a523a'); gr.addColorStop(0.75, '#8a6e4c'); gr.addColorStop(1, '#4a3826'); g.fillStyle = gr; g.beginPath(); g.moveTo(130, -40); g.quadraticCurveTo(190, 900, 90, H + 40); g.lineTo(870, H + 40); g.quadraticCurveTo(780, 900, 840, -40); g.fill(); for (let i = 0; i < 46; i++) { g.fillStyle = ['rgba(200,176,130,0.35)', 'rgba(40,26,16,0.35)'][i % 2]; g.beginPath(); g.ellipse(210 + r() * 540, r() * H, 22 + r() * 40, 40 + r() * 80, (r() - 0.5) * 0.6, 0, 7); g.fill(); } });
    ctx.drawImage(g, x - 480, 0);
  },
  yaprak(ctx, u, o) {                           // rüzgârla savrulan çiçek yaprakları ekranı süpürür
    const e = yumusak(u), x = kar(-420, W + 420, e); ctx.drawImage(TA, 0, 0);
    TBC.save(); TBC.setTransform(1, 0, 0, 1, 0, 0); TBC.globalCompositeOperation = 'destination-in'; const g = TBC.createLinearGradient(x - 110, 0, x + 110, 20); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)'); TBC.fillStyle = g; TBC.fillRect(0, 0, W, H); TBC.restore(); ctx.drawImage(TB, 0, 0);
    const r = rastgele(55), ren = o.ren || ['#fff4ee', '#ffdcd6', '#f8c3bf', '#fbe9dc', '#f3b0ae']; for (let i = 0; i < 104; i++) { const dx = (r() - 0.5) * 520, y0 = r() * (H + 200) - 100, b = 44 + r() * 86, ph = r() * 6.28, Y = y0 + Math.sin(u * 5 + ph) * 90 + 120 * u, X = x + dx * 0.9 + (r() - 0.5) * 120 * e - Y * 0.09; ctx.save(); ctx.translate(X, Y); ctx.rotate(ph + u * (3 + r() * 4)); ctx.scale(1, 0.35 + 0.65 * Math.abs(Math.sin(u * 5 + ph))); ctx.globalAlpha = 0.96 * Math.min(1, Math.sin(u * Math.PI) * 3); ctx.fillStyle = ren[i % 5]; ctx.beginPath(); ctx.moveTo(0, b); ctx.bezierCurveTo(-b * 1.1, b * 0.2, -b * 0.7, -b, 0, -b * 0.72); ctx.bezierCurveTo(b * 0.7, -b, b * 1.1, b * 0.2, 0, b); ctx.fill(); ctx.strokeStyle = 'rgba(190,120,112,0.45)'; ctx.lineWidth = b * 0.04; ctx.beginPath(); ctx.moveTo(0, b * 0.8); ctx.lineTo(0, -b * 0.3); ctx.stroke(); ctx.restore(); }
  },
  damla(ctx, u, o) {                            // gözyaşı düşer, açılan su halkasının içinden yeni sahne doğar
    const [px, py] = o.p, [hx, hy] = o.h || [px, 1240], f = 0.4; ctx.drawImage(TA, 0, 0);
    if (u < f) { const v = u / f; damlaCiz(ctx, kar(px, hx, v), kar(py, hy, v * v), (o.r || 25) * Math.min(1, v * 5), { hale: 0.55, boy: 1 + 0.3 * v, hr: o.hr, renk: o.renk, cizgi: o.cizgi }); return; }
    const v = (u - f) / (1 - f), e = Math.pow(v, 1.55) * (1 + 0.12 * Math.sin(v * Math.PI)), r = 1720 * e + 4;
    TBC.save(); TBC.setTransform(1, 0, 0, 1, 0, 0); TBC.globalCompositeOperation = 'destination-in'; const g = TBC.createRadialGradient(hx, hy, Math.max(0, r - 60 - 170 * v), hx, hy, r); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)'); TBC.fillStyle = g; TBC.fillRect(0, 0, W, H); TBC.restore(); ctx.drawImage(TB, 0, 0);
    for (const [k, w, c] of [[1.0, 26, '#ffffff'], [0.9, 12, '#a9ece8'], [0.74, 16, '#ffffff'], [0.52, 9, '#c9f5f1']]) { ctx.strokeStyle = rgba(c, 0.62 * Math.pow(1 - v, 1.2)); ctx.lineWidth = w * (1 + v); ctx.beginPath(); ctx.arc(hx, hy, Math.max(1, (r - 60 * v) * k), 0, 7); ctx.stroke(); }
  },
  kumas(ctx, u) {                               // beyaz örtü yumuşakça üzerimizden geçer
    const e = u < 0.5 ? 0.5 * Math.pow(2 * u, 1.25) : 1 - 0.5 * Math.pow(2 * (1 - u), 1.25), BH = 2500, y = kar(H + 60, -BH - 60, e); ctx.drawImage(TA, 0, 0); ctx.save(); ctx.beginPath(); ctx.rect(0, y + BH * 0.5, W, H * 3); ctx.clip(); ctx.drawImage(TB, 0, 0); ctx.restore();
    const c = onbellek('gecis_kumas', 1240, BH + 120, g => { g.translate(0, 60); const ken = (Y, f) => { const L = []; for (let x = 0; x <= 1240; x += 20) L.push([x, Y + 26 * Math.sin(x / 150 + f) + 12 * Math.sin(x / 57 + f * 2)]); return L; }, a = ken(40, 0.4), b = ken(BH - 40, 2.1).reverse(); const yol = () => { g.beginPath(); g.moveTo(...a[0]); for (const p of a) g.lineTo(...p); for (const p of b) g.lineTo(...p); g.closePath(); };
      g.save(); g.shadowColor = 'rgba(60,34,16,0.5)'; g.shadowBlur = 46; yol(); g.fillStyle = '#f8f0dd'; g.fill(); g.restore(); g.save(); yol(); g.clip(); const r = rastgele(12); g.filter = 'blur(16px)'; for (let i = 0; i < 34; i++) { const x = r() * 1240, w = 14 + r() * 40, q = (r() - 0.5) * 240; g.strokeStyle = i % 2 ? 'rgba(178,148,100,0.34)' : 'rgba(255,255,255,0.85)'; g.lineWidth = w; g.beginPath(); g.moveTo(x, -60); g.bezierCurveTo(x + q, BH * 0.3, x - q, BH * 0.7, x + q * 0.6, BH + 60); g.stroke(); } g.filter = 'none'; g.restore(); g.strokeStyle = 'rgba(150,116,70,0.55)'; g.lineWidth = 4; for (const L of [a, b]) { g.beginPath(); L.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.stroke(); } });
    ctx.save(); ctx.translate(-80 + 24 * Math.sin(u * 4), y - 60); ctx.drawImage(c, 0, 0); ctx.restore();
  },
  murekkep(ctx, u) {                            // hatıraya geçiş: mürekkep gibi yayılan leke
    const e = yumusak(u); ctx.drawImage(TA, 0, 0); murekkepMaske(e, 0.13, 'kose'); maskele(TB, TBC); ctx.drawImage(TB, 0, 0); ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = 0.55 * Math.min(1, 4 * u, 4 * (1 - u)); ctx.drawImage(KN, 0, 0, W, H);
  },
  goge(ctx, u) {                                // kamera pencereden göğe yükselir (B yukarıdan iner, dikiş yeri erir)
    const e = yumusak(u), ort = 300, b = -H + H * e, a = (H - ort) * e; if (a > 0) ctx.drawImage(TA, 0, 0, W, 4, 0, 0, W, a + 2); ctx.drawImage(TA, 0, a);
    TBC.save(); TBC.setTransform(1, 0, 0, 1, 0, 0); TBC.globalCompositeOperation = 'destination-in'; const y1 = H, y0 = H - ort * Math.min(1, 4 * (1 - e)) - 1, g = TBC.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, `rgba(0,0,0,${e > 0.995 ? 1 : 0})`); TBC.fillStyle = g; TBC.fillRect(0, 0, W, H); TBC.restore(); ctx.drawImage(TB, 0, b);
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
