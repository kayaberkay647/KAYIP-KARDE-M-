// TREN NE DEMEK? — çekim listesi: her çekim {a, b, kam, dunya(), arayuz()}
// Göz yormasın: kamera yalnızca yavaşça yaklaşır; sarsıntı, ani zoom, flaş yok. Geçişler yumuşak (ana.js).
// Not: çekim nesnesinde durum saklarken this.a / this.b KULLANILMAZ (çekimin başlangıç/bitişidir) → this.poz, this.k…

// ---------------------------------------------------------------- yardımcılar
const kareNo = t => Math.min(SES.acik.length - 1, Math.max(0, Math.round(t * SES.fps)));
function sesAgiz(t, carp = 1) { const i = kareNo(t); return { acik: sinirla(SES.acik[i] * carp), sekil: SES.sekil[i] }; }
// alıntılanan söz (ör. kadının "Allah'a emanet ol"u): amcanın sesinden ağız, yalnız o aralıkta
function alintiAgiz(t, a, b) { if (t < a || t > b) return { acik: 0 }; const i = kareNo(t); return { acik: sinirla(SES.acik[i] * 1.1), sekil: SES.sekil[i] }; }
function kamera(ctx, k) { ctx.translate(k.sx, k.sy); ctx.scale(k.z, k.z); ctx.translate(-k.hx, -k.hy); }
const ekrana = (k, [x, y]) => [k.sx + (x - k.hx) * k.z, k.sy + (y - k.hy) * k.z];
const kafaDunya = (p, dx, dy) => { const [x, y] = kafaMerkezi(p); return [x + dx * p.R, y + dy * p.R]; };
const KD = (hx, hy, sy, z, zoom = 0.03) => u => ({ hx, hy, sx: 540, sy, z: z * (1 + zoom * yumusak(u)) });
const gecis = (t, a, b) => yumusak(aralik(t, a, b));
const karN = (a, b, u) => a.map((v, i) => kar(v, b[i], u));

function kisi(x, zemin, R, t, faz = 0, cocuk = 1) {
  return {
    x, y: zemin - (1 + 4.89 * cocuk) * R, R, basEgim: Math.sin(t * 0.9 + faz) * 2, basY: 0, don: 0, cocuk,
    goz: { tip: 'acik', bak: [0, 0] }, kas: { yuk: 0.2, kiz: 0 }, agiz: { acik: 0, gulum: 0.3 },
    kirp: ((t + faz * 1.37) % 3.6) < 0.11, elA: [-1.05, 3.3], elB: [1.05, 3.3],
    bacak: { A: [-0.5, 5.55], B: [0.5, 5.55] },
  };
}
function yuru(p, t, hiz, genlik) {
  const f = t * Math.PI * 2 * hiz, s = Math.sin(f);
  p.bacak = { A: [-0.5, 5.55 - 0.22 * Math.max(0, s) * genlik], B: [0.5, 5.55 - 0.22 * Math.max(0, -s) * genlik] };
  p.egim = (p.egim || 0) + 2 * s * genlik; p.y -= 0.05 * p.R * Math.abs(s) * genlik;
  p.elA = karN(p.elA, [-1.05 - 0.15 * s, 3.25], genlik); p.elB = karN(p.elB, [1.05 - 0.15 * s, 3.25], genlik);
}
const kalpler = (ctx, x, y, t, t0, alfa = 1) => {          // yavaşça yükselen kalpler
  if (t < t0) return;
  for (let k = 0; k < 4; k++) { const u = ((t - t0) * 0.45 + k / 4) % 1; kalp(ctx, x + Math.sin(u * 5 + k) * 40 + (k - 1.5) * 50, y - u * 260, 46 - k * 4, alfa * Math.sin(u * Math.PI), (k - 1.5) * 8); }
};

const gul = (p, t, g = 1, faz = 0) => { p.goz = { tip: 'mutlu' }; p.agiz = { acik: (0.22 + 0.1 * Math.sin(t * 11 + faz)) * g, sekil: 'A', gulum: 0.9 }; p.basY = (p.basY || 0) + 0.025 * g * Math.sin(t * 9 + faz); p.kas = { yuk: 0.5, kiz: 0 }; };
function oturan(x, oturak, R, t, faz) { const p = kisi(x, 0, R, t, faz); p.y = oturak - 3.3 * R; p.bacak = { oturma: true }; p.elA = [-0.75, 3.05]; p.elB = [0.75, 3.05]; return p; }
// zaman aralıklı kol pozu: [a, b, hedefA|null, hedefB|null, aciA, aciB, tipA, tipB]
function kolProgrami(p, t, liste) {
  for (const [a, b, hA, hB, aA, aB, tA, tB] of liste) {
    const g = gecis(t, a, a + 0.3) * (1 - gecis(t, b - 0.3, b)); if (g <= 0) continue;
    if (hA) { p.elA = karN(p.elA, hA, g); if (g > 0.4) { p.elTipA = tA || 'acik'; if (aA !== undefined && aA !== null) p.elAciA = derece(aA); } }
    if (hB) { p.elB = karN(p.elB, hB, g); if (g > 0.4) { p.elTipB = tB || 'acik'; if (aB !== undefined && aB !== null) p.elAciB = derece(aB); } }
  }
}

function oturanC(x, oturak, R, t, faz, cocuk = 1) { const p = kisi(x, 0, R, t, faz, cocuk); p.y = oturak - 3.3 * R * cocuk; p.bacak = { oturma: true }; p.elA = [-0.75, 3.05]; p.elB = [0.75, 3.05]; return p; }
const korku = (p, t, bak = [0.8, 0]) => { p.goz = { tip: 'genis', bak }; p.kas = { yuk: 0.9, kiz: 0 }; p.agiz = { acik: 0.08, sekil: 'O', gulum: -0.35 }; p.basY = (p.basY || 0) - 0.03; };

// @@ÖZEL
// İki erkek ses: kurye (yolda, skuterde) ve müşteri (tren yolu kenarında, telefonda). Her birinin ağzı yalnız kendi sözünde oynar.
const K_S = [[0.0, 1.45], [7.15, 8.15], [10.75, 13.8], [14.6, 15.85], [17.8, 21.6], [22.45, 24.25], [30.25, 30.95], [32.45, 33.45]];
const M_S = [[2.75, 6.6], [9.05, 10.3], [16.05, 17.75], [24.55, 27.0], [27.35, 29.35], [31.25, 31.85], [35.25, 37.75]];
const agizL = (t, L, kapali) => L.some(([a, b]) => t >= a && t <= b) ? sesAgiz(t, 1.1) : Object.assign({}, kapali);
const yuzHareket = (p, t, k = 0.8) => { const i = kareNo(t); p.basEgim = YUZ.egim[i] * k; p.basY = YUZ.egik[i] * k; p.kirp = YUZ.kirp[i] === '1'; };
function sahne(a, b, kam, ciz, ek) {
  return { a, b, kam, dunya(ctx, t, L, u) { ctx.save(); const k = this.kam(u); kamera(ctx, k); this.k = k; ciz.call(this, ctx, t); ctx.restore(); }, arayuz: ek || (() => { }) };
}
// bölünmüş ekran: üstte kurye, altta müşteri (telefon konuşması)
function bolunmus(a, b, kamU, cizU, kamA, cizA, ek) {
  const panel = (ctx, y0, h, k, ciz, t, self) => { ctx.save(); ctx.beginPath(); ctx.rect(0, y0, W, h); ctx.clip(); ctx.translate(0, y0 + h / 2 - 960); kamera(ctx, k); ciz.call(self, ctx, t); ctx.restore(); };
  return { a, b, kam: kamU, dunya(ctx, t, L, u) {
    panel(ctx, 0, 952, kamU(u), cizU, t, this); panel(ctx, 968, 952, kamA(u), cizA, t, this);
    ctx.fillStyle = '#f6f0e6'; ctx.fillRect(0, 950, W, 20); ctx.strokeStyle = KONTUR; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(0, 950); ctx.lineTo(W, 950); ctx.moveTo(0, 970); ctx.lineTo(W, 970); ctx.stroke();
  }, arayuz: ek || (() => { }) };
}
// ---------------------------------------------------------------- kurye skuterde (sx: skuter x, seleY: sele üstü)
function kuryeSur(ctx, t, sx, hiz, o = {}) {
  const s = 0.9, seleY = 1380;
  skuter(ctx, sx, seleY, s, t, hiz);
  const p = oturan(sx - 45 * s, seleY - 6, 92, t, 0.4);
  p.y += hiz > 0 ? Math.sin(t * 40) * 1.2 * hiz : 0;
  const gx = sx + 228 * s, gy = seleY - 200 * s;
  p.elA = [(gx - 40 - p.x) / p.R, (gy + 10 - p.y) / p.R]; p.elB = [(gx - p.x) / p.R, (gy - p.y) / p.R]; p.elTipA = p.elTipB = 'yumruk';
  p.don = 0.35;
  Object.assign(p, { agiz: agizL(t, K_S, { acik: 0, gulum: 0.1 }), goz: { tip: 'acik', bak: [0.8, 0] }, kas: { yuk: 0.2, kiz: 0 } });
  if (o.ayar) o.ayar(p, t);
  insanCiz(ctx, KARAKTER.kurye, p, t); kask(ctx, p);
  this.kur = p;
  return p;
}
// ---------------------------------------------------------------- müşteri tren yolu kenarında telefonla
function musteriCiz(ctx, t, x, R, o = {}) {
  const p = kisi(x, TRN.zemin, R, t, 1.3);
  Object.assign(p, { agiz: agizL(t, M_S, { acik: 0, gulum: 0.35 }), goz: { tip: 'acik', bak: [-0.2, 0] }, kas: { yuk: 0.35, kiz: 0 } });
  p.elB = [0.9, -0.55]; p.elTipB = 'yumruk'; p.esyaB = cepTel;
  p.elA = [-1.0, 3.2]; p.elTipA = 'acik';
  if (o.ayar) o.ayar(p, t);
  insanCiz(ctx, KARAKTER.musteri, p, t);
  this.mus = p;
  return p;
}
const geriGoster = (p, t, a, b) => kolProgrami(p, t, [[a, b, [-1.9, 0.6], null, -40, null, 'isaret']]);   // arkadaki tren yolunu gösterir
const omuzSilk = (p, t, a, b) => { kolProgrami(p, t, [[a, b, [-1.5, 1.6], null, -60, null, 'acik']]); if (t > a && t < b) { p.kas = { yuk: 0.8, kiz: 0 }; p.basY = -0.05 * gecis(t, a, a + 0.3); } };
function balon(ctx, k, kaynak, dx, dy, olcek, icerik, w = 520, h = 180) { if (olcek <= 0.01) return; const [x, y] = ekrana(k, kaynak); konusmaBalonu(ctx, x + dx, y + dy, w, h, x + dx * 0.25, y + dy * 0.25, olcek, icerik); }
const KAM_YOL = KD(540, 1300, 1000, 1.0, 0.03), KAM_TRN = KD(540, 1260, 1000, 1.0, 0.03);

// ---------------------------------------------------------------- çekimler
const CEKIMLER = [
  // S1 — gün batımı, kurye yolda: "Sokağın ismini söylesenize bana bi'."
  sahne(0, 2.6, KAM_YOL, function (ctx, t) { yolBatim(ctx, t, t * 700); kuryeSur.call(this, ctx, t, 560, 1); },
    (ctx, t) => kart(ctx, 540, 260, 640, 150, '#e8823a', 'TREN NE DEMEK?', null, belir(t, 0.15), -2)),
  // S2 — müşteri tren yolu kenarında: "A, beş dakka sonra ara. Oğlum bakkala gitti, gelsin. Sen numara versin."
  sahne(2.6, 7.0, KAM_TRN, function (ctx, t) { trenYolu(ctx, t); musteriCiz.call(this, ctx, t, 520, 100, { ayar: (p, t) => { kolProgrami(p, t, [[2.8, 3.9, [-1.6, 1.4], null, -30, null, 'acik'], [5.8, 6.7, [-1.4, 1.8], null, 0, null, 'isaret']]); p.goz.bak = [0.3, -0.1]; } }); },
    function (ctx, t) { const [x, y] = ekrana(this.k, kafaDunya(this.mus, -0.2, -1.3)); dusunceBulutu(ctx, x - 180, y - 230, 340, 250, [x - 30, y], belir(t, 4.0) * (1 - gecis(t, 5.8, 6.1)), bakkalIkon); }),
  // S3 — kurye yakın: "Abi sen nerdesin?"
  sahne(7.0, 8.9, KD(560, 1150, 960, 1.45, 0.03), function (ctx, t) { yolBatim(ctx, t, 2000 + t * 700); kuryeSur.call(this, ctx, t, 560, 1); }),
  // S4 — "O Çilek Mahallesinde, tirenni argasında." (arkasındaki tren yolunu gösterir)
  sahne(8.9, 10.7, KD(520, 1220, 1000, 1.1, 0.03), function (ctx, t) { trenYolu(ctx, t); musteriCiz.call(this, ctx, t, 600, 100, { ayar: (p, t) => { geriGoster(p, t, 9.1, 10.7); p.goz.bak = [-0.7, -0.2]; } }); },
    (ctx, t) => rozet(ctx, 540, 380, 'ÇİLEK MAHALLESİ?', '#d9534f', belir(t, 9.3), -3, 0.9)),
  // S5 — kurye: "Çilek Mahallesi değil bi' kere! Cumhuriyet Mahallesi her şeyden önce." (tabela geçer)
  sahne(10.7, 14.4, KAM_YOL, function (ctx, t) {
    yolBatim(ctx, t, 3500 + t * 700);
    mahTabela(ctx, 1500 - (t - 10.7) * 520, YOL.kaldirim - 600, 1.1, 'CUMHURİYET MAH.');
    kuryeSur.call(this, ctx, t, 520, 1, { ayar: (p, t) => { p.kas = { yuk: -0.3, kiz: 0.6 }; if (t > 12.3) p.goz = { tip: 'acik', bak: [0.9, -0.3] }; } });
  }, (ctx, t) => yasakIsareti(ctx, 820, 360, 80, belir(t, 11.0) * (1 - gecis(t, 12.2, 12.5)))),
  // S6 — "Vatsapı aç!" (konum ister)
  sahne(14.4, 16.0, KD(600, 1150, 960, 1.4, 0.03), function (ctx, t) { yolBatim(ctx, t, 6500 + t * 700); kuryeSur.call(this, ctx, t, 560, 1, { ayar: p => { p.kas = { yuk: 0.4, kiz: 0.2 }; } }); },
    (ctx, t) => telKart(ctx, 830, 420, 0.75, 'konum', belir(t, 14.7), t)),
  // S7 — müşteri: "E, ben internet yok. Ben sokakta, internet yok."
  sahne(16.0, 17.8, KD(520, 1180, 1000, 1.25, 0.03), function (ctx, t) { trenYolu(ctx, t); musteriCiz.call(this, ctx, t, 560, 100, { ayar: (p, t) => { omuzSilk(p, t, 16.1, 17.8); p.goz.bak = [0.2, -0.1]; } }); },
    (ctx, t) => telKart(ctx, 260, 470, 0.7, 'yok', belir(t, 16.3))),
  // S8 — kavşakta durur: "Ya Allah senin belanı versin ya! Nerede oğlum bu sokak?" (sağa sola bakar)
  sahne(17.8, 22.3, KD(560, 1250, 1000, 1.0, 0.03), function (ctx, t) {
    kavsak(ctx, t);
    kuryeSur.call(this, ctx, t, 420, 0, { ayar: (p, t) => {
      p.kas = { yuk: -0.4, kiz: 0.8 };
      if (t < 20.2) kolProgrami(p, t, [[17.9, 20.2, [-1.6, 0.2], null, -50, null, 'acik']]);
      const yon = Math.sin((t - 17.8) * 2.2); p.goz = { tip: 'acik', bak: [0.9 * yon, -0.2] }; p.don = 0.35 * yon;
    } });
  }, function (ctx, t) { if (t > 20.3) soruIsaretleri(ctx, ...ekrana(this.k, kafaDunya(this.kur, 0, -1.7)), t, belir(t, 20.4)); }),
  // S9 — bölünmüş: kurye "Sokağın ismine bak!" · müşteri isimsiz tabelaya bakar: "Valla bilmiyorum sokak. Ben Çilek Mahallesi…"
  bolunmus(22.3, 27.3, KD(470, 1080, 960, 1.25, 0.02), function (ctx, t) { kavsak(ctx, t); kuryeSur.call(this, ctx, t, 420, 0, { ayar: (p, t) => { p.kas = { yuk: -0.3, kiz: 0.7 }; kolProgrami(p, t, [[22.5, 24.3, [-1.7, 0.0], null, -60, null, 'isaret']]); } }); },
    KD(600, 1330, 1000, 1.1, 0.02), function (ctx, t) { trenYolu(ctx, t); mahTabela(ctx, 860, 1130, 0.75, '? ? ?'); musteriCiz.call(this, ctx, t, 520, 100, { ayar: (p, t) => { p.goz.bak = [0.9, -0.6]; p.don = 0.3; if (t > 24.6) omuzSilk(p, t, 24.6, 26.0); } }); }),
  // S10 — "Tlen biliyor, tlen?" (tren yolunu gösterir, gülümser)
  sahne(27.3, 29.9, KD(520, 1150, 1000, 1.35, 0.03), function (ctx, t) { trenYolu(ctx, t); musteriCiz.call(this, ctx, t, 600, 100, { ayar: (p, t) => { geriGoster(p, t, 27.4, 29.9); p.goz = { tip: 'acik', bak: [-0.6, -0.1] }; p.agiz.gulum = 0.6; } }); }),
  // S11 — bölünmüş: "Tlen ne demek?" · "Tren, tren." · "Tren ne demek oğlum?"
  bolunmus(29.9, 34.6, KD(470, 1080, 960, 1.25, 0.02), function (ctx, t) { kavsak(ctx, t); kuryeSur.call(this, ctx, t, 420, 0, { ayar: (p, t) => { p.kas = { yuk: 0.7, kiz: 0.3 }; p.goz = { tip: 'acik', bak: [0, -0.2] }; kolProgrami(p, t, [[32.3, 34.6, [-1.5, 1.2], null, -30, null, 'acik']]); } }); soruIsaretleri(ctx, 440, 830, t, belir(t, 30.4)); },
    KD(560, 1330, 1000, 1.1, 0.02), function (ctx, t) { trenYolu(ctx, t); musteriCiz.call(this, ctx, t, 520, 100, { ayar: (p, t) => { geriGoster(p, t, 31.2, 32.2); p.agiz.gulum = 0.6; } }); }),
  // S12 — "O bi' dırrrrt… Dırrrrrt! Tren." (kolunu tren gibi çevirir; arkadan gerçek tren geçer)
  sahne(34.6, 38.5, KD(540, 1230, 1000, 1.05, 0.02), function (ctx, t) {
    trenYolu(ctx, t, t > 35.0 ? 1300 - (t - 35.0) * 1100 : null);
    musteriCiz.call(this, ctx, t, 560, 100, { ayar: (p, t) => {
      if (t > 35.2 && t < 37.3) { const f = (t - 35.2) * 9; p.elA = [-1.25 + 0.35 * Math.cos(f), 2.0 + 0.35 * Math.sin(f)]; p.elTipA = 'yumruk'; }
      p.goz = t > 37.3 ? { tip: 'mutlu' } : { tip: 'acik', bak: [-0.4, 0] }; p.agiz.gulum = 0.8;
    } });
  }, function (ctx, t) {
    sfxYazi(ctx, 'DIRRRT!', 300, 520, 90, -8, belir(t, 35.4) * (1 - gecis(t, 36.2, 36.5)), '#ffd24a');
    sfxYazi(ctx, 'DIRRRRRT!', 760, 600, 96, 6, belir(t, 36.6) * (1 - gecis(t, 37.2, 37.5)), '#ffd24a');
    rozet(ctx, 540, 380, 'TREN!', '#2f7f8a', belir(t, 37.4), -2, 1.1);
  }),
];
