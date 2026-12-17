// CUMA GÜNÜ ÖLDÜ — çekim listesi: her çekim {a, b, kam, dunya(), arayuz()}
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
// iki ses: dul kadın (anlatıcı inceltip taklit ediyor) ve hoca; her biri yalnız kendi satırında ağız oynatır
const DUL_ALINTI = [[0, 3.6], [5.02, 6.62], [8.28, 9.94], [11.36, 13.12]];
const HOCA_ALINTI = [[3.74, 4.96], [6.68, 8.24], [10.04, 11.3], [13.18, 16.82]];
const alintiAgizL = (t, L, kapali) => L.some(([a, b]) => t >= a && t <= b) ? sesAgiz(t, 1.1) : Object.assign({}, kapali);
const konusuyor = (t, L) => L.some(([a, b]) => t >= a - 0.1 && t <= b + 0.1);

function dulPoz(t) {
  const i = kareNo(t), p = kisi(330, AVLU.zemin, 96, t, 0.2);
  const k = konusuyor(t, DUL_ALINTI);
  Object.assign(p, {
    don: 0.3, basEgim: k ? YUZ.egim[i] * 0.8 : -3, goz: { tip: 'acik', bak: [0.8, 0] }, kas: { yuk: 0.9, kiz: 0 },
    agiz: alintiAgizL(t, DUL_ALINTI, { acik: 0, gulum: -0.3 }), kirp: YUZ.kirp[i] === '1',
    elA: [-0.45, 1.9], elTipA: 'yumruk', elB: [0.45, 1.95], elTipB: 'yumruk',   // elleri önde kavuşuk
  });
  if (k) kolProgrami(p, t, DUL_ALINTI.map(([a, b]) => [a + 0.15, b, [-1.6, 0.4], null, -20, null, 'acik']));
  return p;
}
function hocaPoz(t) {
  const i = kareNo(t), p = kisi(760, AVLU.zemin, 104, t, 1.1);
  const k = konusuyor(t, HOCA_ALINTI);
  Object.assign(p, {
    don: -0.3, basEgim: k ? YUZ.egim[i] : 4, goz: { tip: k ? 'acik' : 'yari', bak: [-0.8, 0] }, kas: { yuk: k ? 0.4 : 0.1, kiz: 0 },
    agiz: alintiAgizL(t, HOCA_ALINTI, { acik: 0, gulum: 0.05 }), kirp: YUZ.kirp[i] === '1',
    elA: [-0.4, 1.95], elTipA: 'yumruk', elB: [0.4, 2.0], elTipB: 'yumruk',   // dinlerken eller önde
  });
  if (k) kolProgrami(p, t, HOCA_ALINTI.map(([a, b]) => [a + 0.15, b, null, [1.6, 0.15], null, 8, null, 'isaret']));
  return p;
}
function avluCekim(a, b, kam, ayar, ek) {
  return {
    a, b, kam,
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k);
      camiAvlusu(ctx, t);
      const d = dulPoz(t), h = hocaPoz(t);
      if (ayar) ayar(d, h, t);
      insanCiz(ctx, KARAKTER.dul, d, t); insanCiz(ctx, KARAKTER.hoca, h, t);
      ctx.restore(); this.k = k; this.d = d; this.h = h;
    },
    arayuz: ek || (() => { }),
  };
}
// sicil satırları (birikerek)
const sicil = t => [['NAMAZ', false, belir(t, 5.0)], ['İÇKİ, KUMAR', true, belir(t, 8.3)], ['HOVARDALIK', true, belir(t, 11.4)]];

// ---------------------------------------------------------------- çekimler
// kesmeler: 3.7, 6.66, 10.0, 13.16, 15.3 · süre 17.8 (kapanış kartı yok)
const CEKIMLER = [
  // S1 — dul kadın gelir: "Hocam, bizim herif cuma günü öldü. Öbür tarafta nasıl karşılarlar bunu?"
  avluCekim(0, 3.7, KD(540, 1150, 1000, 1.1, 0.04), null, function (ctx, t) {
    kart(ctx, 540, 230, 760, 150, '#2e3a4c', 'CUMA GÜNÜ ÖLDÜ', null, belir(t, 0.1), -2);
  }),
  // S2 — "Namaz kılar mıydı, bacım?" / "Yok hocam, ama cuma günü öldü."
  avluCekim(3.7, 6.66, KD(560, 1120, 1080, 1.2, 0.04), null, function (ctx, t) { sicilListe(ctx, 540, 250, 1.0 * belir(t, 4.0), sicil(t).slice(0, 1)); }),
  // S3 — "Peki içkisi, kumarı var mıydı?" / "Vardı hocam, ama cuma günü öldü."
  avluCekim(6.66, 10.0, KD(560, 1120, 1080, 1.2, 0.04), (d, h, t) => { if (t > 8.3) h.kas = { yuk: 0.9, kiz: 0 }; },
    function (ctx, t) { sicilListe(ctx, 540, 250, 1.0, sicil(t).slice(0, 2)); }),
  // S4 — "Hovardalık falan var mıydı?" / "Vardı hocam, ama cuma günü öldü."
  avluCekim(10.0, 13.16, KD(560, 1120, 1080, 1.2, 0.04), (d, h, t) => { if (t > 11.4) { h.kas = { yuk: 0.3, kiz: 0.7 }; h.goz = { tip: 'bezgin', bak: [-0.8, 0] }; } },
    function (ctx, t) { sicilListe(ctx, 540, 250, 1.0, sicil(t)); }),
  // S5 — hoca yakın: "Valla bacım, cuma günü ellemezler,"
  avluCekim(13.16, 15.3, KD(760, 1000, 1080, 1.55, 0.05), (d, h, t) => { h.goz = { tip: 'acik', bak: [-0.6, 0] }; h.kas = { yuk: 0.5, kiz: 0 }; },
    function (ctx, t) { takvim(ctx, 330, 340, 1.1 * belir(t, 14.4), 'CUMA', '#5a9a4a', 'ellemezler', -3); }),
  // S6 — "ama cumartesi ebesini bellerler." → takvim yaprağı döner, dul kadın şaşkın
  avluCekim(15.3, 17.8, KD(540, 1150, 1000, 1.15, 0.04), (d, h, t) => {
    if (t > 15.9) { d.goz = { tip: 'genis', bak: [0.8, 0] }; d.kas = { yuk: 1, kiz: 0 }; d.agiz = { acik: 0.35, sekil: 'O', gulum: 0 }; d.elA = [-0.45, -0.3]; d.elTipA = 'acik'; d.elB = [0.45, -0.3]; d.elTipB = 'acik'; }
  }, function (ctx, t) {
    const f = gecis(t, 15.8, 16.2);
    takvim(ctx, 540, 320, 1.25 * (1 - f), 'CUMA', '#5a9a4a', 'ellemezler', -3);
    takvim(ctx, 540, 320, 1.25 * f, 'CUMARTESİ', '#d9534f', 'bellerler!', 3);
  }),
];
