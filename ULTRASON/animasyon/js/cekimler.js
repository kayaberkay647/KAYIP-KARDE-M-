// ULTRASON — çekim listesi: her çekim {a, b, kam, dunya(), arayuz()}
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
// alıntılar (erkek sesi): babanın "Hocam bu gelen ne?" / "Aman iptal et hocam, … yapalım"; doktorun "Erkek çocuğu."
const BABA_ALINTI = [[4.94, 5.98], [6.88, 9.42]];
const DOKTOR_ALINTI = [[6.04, 6.88]];

function surucuPoz(t) {
  const i = kareNo(t), ag = sesAgiz(t, 1.05);
  ag.gulum = 0.05 + YUZ.gul[i] * 0.4;
  const p = oturan(760, ARB.oturak, 112, t, 0.3);
  Object.assign(p, {
    basEgim: YUZ.egim[i] * 1.2, basY: YUZ.egik[i] + ag.acik * 0.02, don: -0.35 + YUZ.don[i] * 0.4,
    goz: { tip: 'acik', bak: [-0.7, 0] }, kas: { yuk: 0.3, kiz: 0.1 }, agiz: ag, kirp: YUZ.kirp[i] === '1',
    elA: [-2.6, 1.2], elTipA: 'yumruk', elB: [-1.9, 1.7], elTipB: 'yumruk',
  });
  return p;
}
function klinik(ctx, t, ayarB, ayarD, etiket) {
  ultrasonOdasi(ctx, t);
  ultrasonCihazi(ctx, 300, 640, t, etiket);
  const d = kisi(170, KLN.zemin + 60, 96, t, 2.2); d.don = 0.3; d.agiz = alintiAgizL(t, DOKTOR_ALINTI, { acik: 0, gulum: 0.2 }); d.goz = { tip: 'acik', bak: [0.7, 0] };
  const b = kisi(720, KLN.zemin + 60, 104, t, 0.8); b.don = -0.3; b.agiz = alintiAgizL(t, BABA_ALINTI, { acik: 0, gulum: 0.1 }); b.goz = { tip: 'acik', bak: [-0.8, -0.3] };
  if (ayarD) ayarD(d, t); if (ayarB) ayarB(b, t);
  insanCiz(ctx, KARAKTER.doktor, d, t); insanCiz(ctx, KARAKTER.baba, b, t);
  return { d, b };
}
const alintiAgizL = (t, L, kapali) => L.some(([a, b]) => t >= a && t <= b) ? sesAgiz(t, 1.1) : Object.assign({}, kapali);

// ---------------------------------------------------------------- çekimler
// kesmeler: 2.75, 4.9, 6.9, 9.9 · süre 13.6 (kapanış kartı yok)
const CEKIMLER = [
  // S1 — gece, araba: "Abi, bir daha çocuk yapmaya karar verirseniz," + başlık
  {
    a: 0, b: 2.75, kam: KD(560, 960, 940, 1.15, 0.04),
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k);
      arabaIci(ctx, t);
      insanCiz(ctx, KARAKTER.surucu, surucuPoz(t), t);
      arabaOn(ctx, t);
      ctx.restore();
    },
    arayuz(ctx, t) { kart(ctx, 540, 220, 680, 150, '#3e6fb0', 'ULTRASON', null, belir(t, 0.1), -2); },
  },

  // S2 — hayal, ultrason odası: "ultrasona kendiniz bakın." → baba ekrana eğilip kendisi bakar
  {
    a: 2.75, b: 4.9, kam: KD(470, 1040, 960, 1.1, 0.04),
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k);
      klinik(ctx, t, (b, t) => { const e = gecis(t, 3.0, 3.6); b.x -= 120 * e; b.basEgim -= 8 * e; b.goz = { tip: 'genis', bak: [-0.9, -0.4] }; }, null, 0);
      ctx.restore();
    },
    arayuz() { },
  },

  // S3 — ultrason: "Hocam, bu gelen ne?" (baba) — "Erkek çocuğu." (doktor) → ekranda "ERKEK" etiketi
  {
    a: 4.9, b: 6.9, kam: KD(440, 1000, 940, 1.2, 0.04),
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k);
      klinik(ctx, t, (b, t) => { b.x -= 120; kolProgrami(b, t, [[4.95, 6.1, null, null], [4.95, 6.0, [-2.05, 1.25], null, -75, null, 'isaret']]); },
        (d, t) => { if (t > 6.0) { d.goz = { tip: 'mutlu' }; d.agiz.gulum = 0.6; } }, belir(t, 6.3, 0.35));
      ctx.restore();
    },
    arayuz() { },
  },

  // S4 — ultrason: "Aman iptal et hocam! Biz gidelim, bir daha en iyisini yapalım" diyeceksin. → baba panik
  {
    a: 6.9, b: 9.9, kam: KD(470, 1020, 960, 1.12, 0.04),
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k);
      const r = klinik(ctx, t, (b, t) => {
        b.x -= 60; b.goz = { tip: 'genis', bak: [-0.6, 0] }; b.kas = { yuk: 1, kiz: 0 };
        kolProgrami(b, t, [[6.95, 8.1, [-1.95, 1.0], [1.95, 1.0], -45, 45, 'acik', 'acik'], [8.1, 10.2, [-2.05, 1.25], null, -75, null, 'isaret']]);
        if (t > 8.1) b.goz.bak = [0.6, 0];
      }, (d, t) => { korku(d, t, [0.7, 0]); }, 1);
      ctx.restore(); this.k = k; this.baba = r.b;
    },
    arayuz(ctx, t) {
      rozet(ctx, 540, 250, 'İPTAL!', '#c0444e', belir(t, 7.4), -3, 1.3);
      if (!this.baba) return;
      const [x, y] = ekrana(this.k, kafaDunya(this.baba, 0.95, -0.4)); damla(ctx, x, y + aralik(t, 7.2, 8.4) * 14, 18, '#8fd3f4', belir(t, 7.1));
    },
  },

  // S5 — dağınık salon: "Ulan erkek çocuğunun verdiği zararı kimse vermiyor adama ya!" → oğlan duvara çizer, baba bitkin
  {
    a: 9.9, b: 13.6, kam: KD(540, 1080, 980, 1.05, 0.04),
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k);
      daginikSalon(ctx, t);
      const b = oturanC(780, 1330, 100, t, 0.5); b.goz = { tip: 'bezgin', bak: [-0.6, 0] }; b.kas = { yuk: 0.8, kiz: 0 }; b.agiz = { acik: 0, gulum: -0.3 }; b.basY = 0.05; b.don = -0.2;
      b.elA = [-1.0, 3.0]; b.elB = [1.0, 3.0];
      insanCiz(ctx, KARAKTER.baba, b, t);
      kanepeKol(ctx);
      const o = kisi(300, SLN.zemin + 40, 96, t, 0.2, 0.62);
      o.goz = { tip: 'mutlu' }; o.agiz = { acik: 0, gulum: 1 }; o.kas = { yuk: 0.5, kiz: 0 }; o.don = 0.2;
      o.elB = [1.7, 0.6 + 0.3 * Math.sin(t * 5)]; o.elTipB = 'yumruk'; o.esyaB = boyaKalemi; o.basY = 0.03 * Math.sin(t * 6);
      insanCiz(ctx, KARAKTER.oglan, o, t);
      daginiklik(ctx);
      ctx.restore(); this.k = k; this.baba = b;
    },
    arayuz(ctx, t) {
      rozet(ctx, 540, 250, 'ZARAR', '#c0644e', belir(t, 11.0), -3, 1.3);
      if (!this.baba) return;
      const [x, y] = ekrana(this.k, kafaDunya(this.baba, 0.95, -0.4)); damla(ctx, x, y + aralik(t, 10.4, 12.4) * 16, 18, '#8fd3f4', belir(t, 10.3));
    },
  },
];
