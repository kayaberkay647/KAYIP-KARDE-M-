// CAMİNİN HESABI — çekim listesi: her çekim {a, b, kam, dunya(), arayuz()}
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
// Tek erkek anlatıcı. Hocanın sözlerinde (para hesabı) hocanın ağzı, Laz'ın sözünde Laz'ın ağzı oynar;
// anlatım cümlelerinde ağızlar kapalı.
const HOCA_S = [[2.24, 13.68]], LAZ_S = [[16.42, 18.42]];
const agizL = (t, L, kapali) => L.some(([a, b]) => t >= a && t <= b) ? sesAgiz(t, 1.05) : Object.assign({}, kapali);
const yuzHareket = (p, t, k = 0.9) => { const i = kareNo(t); p.basEgim = YUZ.egim[i] * k; p.basY = YUZ.egik[i] * k; };
const dizCok = (x, R, t, faz) => { const p = kisi(x, CMI.zemin, R, t, faz); p.y = CMI.zemin - 4.12 * R; p.bacak = { diz: true }; p.elA = [-0.85, 3.25]; p.elB = [0.85, 3.25]; p.elTipA = p.elTipB = 'acik'; return p; };

function hocaPoz(t) {
  const p = oturan(CMI.kursuX, CMI.kursuOturak, 100, t, 0.3);
  Object.assign(p, { agiz: agizL(t, HOCA_S, { acik: 0, gulum: 0.25 }), goz: { tip: 'acik', bak: [0.5, 0.1] }, kas: { yuk: 0.4, kiz: 0 }, don: 0.2 });
  yuzHareket(p, t); p.elA = [-0.3, 2.55]; p.elB = [0.35, 2.55];
  return p;
}
const CEMAAT = [['cem1', 600, 0.4], ['laz', 790, 1.3], ['cem3', 975, 2.2]];
// Laz'ın kalkışı: 0 diz çökmüş → 1 ayakta
function lazPoz(t, kalk) {
  const R = 82, x = 790, p = kisi(x, CMI.zemin, R, t, 1.3);
  const u = yumusak(kalk);
  p.y = CMI.zemin - kar(4.12, 5.89, u) * R;
  if (u < 0.5) { p.bacak = { diz: true }; p.elA = [-0.85, 3.25]; p.elB = [0.85, 3.25]; p.elTipA = p.elTipB = 'acik'; }
  return p;
}
function camiCekim(a, b, kam, ayar, ek, kalk = () => 0) {
  return {
    a, b, kam,
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k); camiIci(ctx, t); kursuArka(ctx);
      const h = hocaPoz(t);
      const cm = CEMAAT.map(([ad, x, f]) => { const p = ad === 'laz' ? lazPoz(t, kalk(t)) : dizCok(x, 82, t, f); Object.assign(p, { goz: { tip: 'acik', bak: [-0.7, -0.15] }, don: -0.3, agiz: { acik: 0, gulum: 0.2 } }); return p; });
      if (ayar) ayar(h, cm, t);
      insanCiz(ctx, KARAKTER.hoca, h, t); kursuOn(ctx);
      cm.forEach((p, i) => { if (i !== 1) insanCiz(ctx, KARAKTER[CEMAAT[i][0]], p, t); });
      insanCiz(ctx, KARAKTER.laz, cm[1], t);
      ctx.restore(); this.k = k; this.h = h; this.cm = cm;
    },
    arayuz: ek || (() => { }),
  };
}
const satir = (m, r, t, t0) => [m, r, belir(t, t0, 0.35)];

// ---------------------------------------------------------------- çekimler
// kesmeler: 2.2 7.4 9.1 13.7 16.4 18.5 · süre 20.0
const CEKIMLER = [
  // S1 — Karadeniz köy camisi: kürsüde hoca, önünde cemaat
  camiCekim(0, 2.2, KD(560, 1180, 1000, 0.92, 0.04), null, (ctx, t) => kart(ctx, 540, 250, 700, 150, '#2e5a46', 'CAMİNİN HESABI', null, belir(t, 0.15), -2)),
  // S2 — hoca tahtayı gösterir: "Beş yüz topluyorduk. İki yüz caminin masrafları, üç yüz şuraya falan."
  camiCekim(2.2, 7.4, KD(430, 1100, 1060, 1.12, 0.04), (h, cm, t) => {
    kolProgrami(h, t, [[2.4, 7.4, null, [1.65, 0.3], null, 75, null, 'isaret']]); h.goz = { tip: 'acik', bak: [0.8, -0.3] };
    if (t > 6.6) { h.goz = { tip: 'yari', bak: [0.4, 0.3] }; h.agiz.gulum = 0.6; }
  }, (ctx, t) => hesapTahtasi(ctx, 720, 520, 0.92, [satir('TOPLANAN: 500', '#f6f0e0', t, 4.1), satir('CAMİ: 200', '#9ae0a8', t, 5.3), satir('ŞURAYA FALAN: 300', '#f6d04a', t, 6.6)], belir(t, 2.4, 0.4))),
  // S3 — köy yolu: otobüs gurbete gider, pencerelerden el sallanır: "Şimdi herkes gurbete gitti,"
  {
    a: 7.4, b: 9.1, kam: KD(540, 1250, 1060, 0.95, 0.02),
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k); yamac(ctx, t);
      otobus(ctx, kar(150, 1000, yumusak(aralik(t, 7.4, 9.1))), YMC.zemin + 120, 1.45, t);
      ctx.restore(); this.k = k;
    },
    arayuz(ctx, t) { rozet(ctx, 540, 330, 'GURBET', '#3e8a9a', belir(t, 7.7), -3, 1.15); },
  },
  // S4 — cami: hoca sadaka kutusunu gösterir, tahtada açık: "Camide para topluyoruz ama üç yüz çıkıyor. İki yüz açığımız var. Ne olacak?"
  camiCekim(7.4 + 1.7, 13.7, KD(470, 1120, 1060, 1.05, 0.04), (h, cm, t) => {
    h.kas = { yuk: 0.8, kiz: 0 };
    kolProgrami(h, t, [[9.2, 12.7, null, [1.65, 0.3], null, 75, null, 'isaret'], [12.8, 13.7, [-1.5, 0.85], [1.5, 0.85], -25, 25, 'acik', 'acik']]);
    cm.forEach(p => { p.kas = { yuk: 0.6, kiz: 0 }; });
  }, (ctx, t) => {
    hesapTahtasi(ctx, 720, 520, 0.92, [satir('GİDER: 500', '#f6f0e0', t, 9.4), satir('TOPLANAN: 300', '#9ae0a8', t, 10.9), satir('AÇIK: −200', '#f08a7a', t, 11.9)], 1);
    sfxYazi(ctx, '?', 300, 330, 110, -8, Math.min(1, belir(t, 13.0, 0.3)), '#f6d04a');
  }),
  // S5 — "diye cemaate sorar. Bizim Lazın bir tanesi kalkıyor." — cemaat birbirine bakar, Laz ayağa kalkar
  camiCekim(13.7, 16.4, KD(740, 1180, 1000, 1.08, 0.03), (h, cm, t) => {
    h.goz = { tip: 'acik', bak: [0.7, 0.1] }; h.kas = { yuk: 0.7, kiz: 0 };
    cm[0].goz = { tip: 'acik', bak: [0.7, 0] }; cm[2].goz = { tip: 'acik', bak: [-0.7, 0] };
    if (t > 15.0) { cm[0].goz = { tip: 'acik', bak: [0.6, -0.5] }; cm[2].goz = { tip: 'acik', bak: [-0.6, -0.5] }; cm[0].kas = cm[2].kas = { yuk: 0.8, kiz: 0 }; }
    cm[1].goz = { tip: 'acik', bak: [-0.6, 0] }; cm[1].kas = { yuk: 0.3, kiz: 0.3 };
  }, (ctx, t) => rozet(ctx, 540, 330, 'BİZİM LAZ', '#2a2a30', belir(t, 15.4), 3, 1.1), t => aralik(t, 15.0, 15.9)),
  // S6 — Laz parmağını kaldırır (kendi sözü): "Hocam, zarar ediyorsak kapatalım camiyi!"
  camiCekim(16.4, 18.5, KD(640, 1060, 1000, 1.22, 0.04), (h, cm, t) => {
    h.goz = { tip: 'acik', bak: [0.7, -0.2] };
    const l = cm[1]; l.agiz = agizL(t, LAZ_S, { acik: 0, gulum: 0.4 }); l.goz = { tip: 'acik', bak: [-0.7, 0] }; l.kas = { yuk: 0.5, kiz: 0 }; l.don = -0.3;
    kolProgrami(l, t, [[16.5, 18.5, null, [1.0, -0.2], null, 0, null, 'isaret']]);
  }, (ctx, t) => rozet(ctx, 540, 300, 'KAPATALIM!', '#c84a4a', belir(t, 17.6), -4, 1.15), () => 1),
  // S7 — hoca yakın: donakalır, ter damlası
  camiCekim(18.5, 20.0, KD(CMI.kursuX + 20, 900, 960, 1.6, 0.06), (h, cm, t) => {
    korku(h, t, [0.4, 0]); h.basEgim = 0;
    kolProgrami(h, t, [[18.6, 20.0, [-0.55, -0.45], [0.55, -0.45], -10, 10, 'acik', 'acik']]);
  }, function (ctx, t) {
    if (!this.h) return; const [x, y] = ekrana(this.k, kafaDunya(this.h, 0.95, -0.5));
    damla(ctx, x, y + aralik(t, 18.7, 19.9) * 26, 26, '#8fd3f4', belir(t, 18.65));
    sfxYazi(ctx, '?!', 820, 380, 120, 8, Math.min(1, belir(t, 18.6, 0.35)), '#f6d04a');
  }, () => 1),
];
