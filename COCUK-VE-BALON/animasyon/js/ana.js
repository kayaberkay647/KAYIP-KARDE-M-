// ÇOCUK VE BALON — kare çizimi: çekimler, renk dünyası, sinema geçişleri (sis, yakınlaşma, ağaç gövdesi, yaprak, balon, mürekkep, gökyüzüne çıkış, ışık), altyazı
const FPS = 30, SURE = 35.2;
const KAPANIS = 6, TOPLAM_SURE = SURE + KAPANIS;   // sözler bitince: sahilde kapanış + TAKİP ET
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
function satirBol(ctx, metin, enGen) { const s = [[]]; let g = 0; const b = ctx.measureText(' ').width; for (const k of metin.split(' ')) { const w = ctx.measureText(k).width; if (s[s.length - 1].length && g + b + w > enGen) { s.push([]); g = 0; } g += (s[s.length - 1].length ? b : 0) + w; s[s.length - 1].push(k); } return s.map(x => x.join(' ')); }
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

// ---- tek çekimi çiz: dünya → tarihî ton → balon katmanı → arayüz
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
const GECISLER = {
  sis(ctx, u) {                                 // yumuşak erime + hafif ışık
    const e = yumusak(u); ctx.drawImage(TA, 0, 0); ctx.globalAlpha = e; ctx.drawImage(TB, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = `rgba(255,226,170,${0.16 * Math.sin(u * Math.PI)})`; ctx.fillRect(0, 0, W, H);
  },
  iceri(ctx, u, o) {                            // kameranın içeri süzülmesi: A büyüyerek erir, B yerine oturur
    const [px, py] = o.p || [540, 900], e = yumusak(u), z = 1 + (o.g || 0.55) * e * e; const c = (im, s) => { ctx.setTransform(s, 0, 0, s, px * (1 - s), py * (1 - s)); ctx.drawImage(im, 0, 0); };
    c(TA, z); ctx.globalAlpha = yumusak(aralik(u, 0.22, 0.86)); c(TB, 1); ctx.globalAlpha = 1; ctx.setTransform(1, 0, 0, 1, 0, 0);
  },
  disari(ctx, u, o) {                           // yakından geriye çekilme: B büyükten normale iner
    const [px, py] = o.p || [540, 900], z = 1 + (o.g || 0.6) * Math.pow(1 - yumusak(u), 2); const c = (im, s) => { ctx.setTransform(s, 0, 0, s, px * (1 - s), py * (1 - s)); ctx.drawImage(im, 0, 0); };
    c(TA, 1); ctx.globalAlpha = yumusak(aralik(u, 0.14, 0.78)); c(TB, z); ctx.globalAlpha = 1; ctx.setTransform(1, 0, 0, 1, 0, 0);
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
  yaprak(ctx, u) {                              // rüzgârla savrulan yapraklar ekranı süpürür
    const e = yumusak(u), x = kar(-420, W + 420, e); ctx.drawImage(TA, 0, 0);
    TBC.save(); TBC.setTransform(1, 0, 0, 1, 0, 0); TBC.globalCompositeOperation = 'destination-in'; const g = TBC.createLinearGradient(x - 110, 0, x + 110, 20); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)'); TBC.fillStyle = g; TBC.fillRect(0, 0, W, H); TBC.restore(); ctx.drawImage(TB, 0, 0);
    const r = rastgele(55), ren = ['#a9793a', '#8c6a34', '#c79a48', '#7d7a38', '#b0632f']; for (let i = 0; i < 104; i++) { const dx = (r() - 0.5) * 520, y0 = r() * (H + 200) - 100, b = 44 + r() * 86, ph = r() * 6.28, Y = y0 + Math.sin(u * 5 + ph) * 90 + 120 * u, X = x + dx * 0.9 + (r() - 0.5) * 120 * e - Y * 0.09; ctx.save(); ctx.translate(X, Y); ctx.rotate(ph + u * (3 + r() * 4)); ctx.scale(1, 0.35 + 0.65 * Math.abs(Math.sin(u * 5 + ph))); ctx.globalAlpha = 0.95 * Math.min(1, Math.sin(u * Math.PI) * 3); yaprakSpr(ctx, ren[i % 5], b); ctx.restore(); }
  },
  balon(ctx, u) {                               // kırmızı balon önümüzden göğe yükselir, ardında yeni sahne açılır
    const e = u + 0.05 * Math.sin(u * Math.PI * 2), y = kar(H + 1000, -1180, e);        // tek yönlü, ortada hafifçe yavaşlayan yükseliş
    ctx.drawImage(TA, 0, 0); ctx.save(); ctx.beginPath(); ctx.rect(0, y, W, H * 3); ctx.clip(); ctx.drawImage(TB, 0, 0); ctx.restore(); balonCiz(ctx, 540 + 30 * Math.sin(u * 4), y, 880, u * 2, 0.05 * Math.sin(u * 5), null, { kontur: 0 });
  },
  murekkep(ctx, u) {                            // hatıraya geçiş: mürekkep gibi yayılan leke
    const e = yumusak(u); ctx.drawImage(TA, 0, 0); murekkepMaske(e, 0.13, 'kose'); maskele(TB, TBC); ctx.drawImage(TB, 0, 0); ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = 0.55 * Math.min(1, 4 * u, 4 * (1 - u)); ctx.drawImage(KN, 0, 0, W, H);
  },
  goge(ctx, u) {                                // kamera pencereden göğe yükselir (B yukarıdan iner, dikiş yeri erir)
    const e = yumusak(u), ort = 300, b = -H + H * e, a = (H - ort) * e; ctx.drawImage(TA, 0, a);
    TBC.save(); TBC.setTransform(1, 0, 0, 1, 0, 0); TBC.globalCompositeOperation = 'destination-in'; const y1 = H, y0 = H - ort * Math.min(1, 4 * (1 - e)) - 1, g = TBC.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, `rgba(0,0,0,${e > 0.995 ? 1 : 0})`); TBC.fillStyle = g; TBC.fillRect(0, 0, W, H); TBC.restore(); ctx.drawImage(TB, 0, b);
  },
  isik(ctx, u, o) {                             // güneş ışığında kamaşarak geçiş (yumuşak, flaş değil)
    const e = yumusak(u), [x, y] = o.p || [540, 800]; ctx.drawImage(TA, 0, 0); ctx.globalAlpha = yumusak(aralik(u, 0.2, 0.8)); ctx.drawImage(TB, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'screen'; const s = Math.sin(u * Math.PI); hale(ctx, x, y, 700 + 700 * e, '#ffe2a6', 0.72 * s); ctx.fillStyle = `rgba(255,222,160,${0.14 * s})`; ctx.fillRect(0, 0, W, H);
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
