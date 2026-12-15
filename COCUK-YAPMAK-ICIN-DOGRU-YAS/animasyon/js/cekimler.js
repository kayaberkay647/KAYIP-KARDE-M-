// ÇOCUK YAPMAK İÇİN DOĞRU YAŞ — çekim listesi: her çekim {a, b, dunya(), arayuz()}
const HOCA = { x: 540, y: 1060, R: 95 };
const HOCA_KAFA = [HOCA.x, HOCA.y - 1.3 * HOCA.R];
const ADAM = { x: 450, R: 78 }, KADIN = { x: 762, R: 76 };

// ---------------------------------------------------------------- yardımcılar
const kareNo = t => Math.min(SES.acik.length - 1, Math.max(0, Math.round(t * SES.fps)));
function sesAgiz(t, carp = 1) { const i = kareNo(t); return { acik: sinirla(SES.acik[i] * carp), sekil: SES.sekil[i] }; }
function anahtar(t, k) {
  if (t <= k[0][0]) return k[0][1];
  for (let i = 1; i < k.length; i++) if (t < k[i][0]) {
    const u = yumusak((t - k[i - 1][0]) / (k[i][0] - k[i - 1][0])), a = k[i - 1][1], b = k[i][1];
    return Array.isArray(a) ? a.map((v, j) => kar(v, b[j], u)) : kar(a, b, u);
  }
  return k[k.length - 1][1];
}
const pop = (t, t0, sure = 0.28) => t < t0 ? 0 : geriAt((t - t0) / sure);
function darbe(t, zamanlar, sonum = 10) { let s = 0; for (const z of zamanlar) if (t >= z) s += Math.exp(-(t - z) * sonum); return s; }
function sarsinti(t, zamanlar, guc) {
  let x = 0, y = 0;
  for (const z of zamanlar) if (t >= z) { const e = Math.exp(-(t - z) * 12) * guc; x += Math.sin((t - z) * 71) * e; y += Math.cos((t - z) * 57) * e * 0.7; }
  return [x, y];
}
function kamera(ctx, hx, hy, sx, sy, z) { ctx.translate(sx, sy); ctx.scale(z, z); ctx.translate(-hx, -hy); }
const kafaDunya = (p, dx, dy) => { const [x, y] = kafaMerkezi(p); return [x + dx * p.R, y + dy * p.R]; };
// basit göz kırpma takvimi (yan karakterler)
const kirpar = (t, faz) => ((t + faz) % 2.9) < 0.1;

// hoca: orijinal videodan baş eğimi, başı indirme, göz kırpma, kaş, gülümseme + ses zarfından ağız
function hocaPoz(t) {
  const i = kareNo(t);
  const ag = sesAgiz(t);
  ag.gulum = YUZ.gul[i] * 0.9;
  return {
    x: HOCA.x, y: HOCA.y, R: HOCA.R,
    basEgim: YUZ.egim[i], basY: YUZ.egik[i] + ag.acik * 0.02, don: YUZ.don[i], basX: YUZ.don[i] * 0.04,
    goz: { tip: 'acik', bak: [YUZ.don[i] * 0.25, 0] }, kas: { yuk: YUZ.kas[i] * 0.9, kiz: 0 },
    agiz: ag, kirp: YUZ.kirp[i] === '1',
    elA: [-1.2, 2.6], elB: [1.2, 2.6],
  };
}
function oturan(K, merkez, t, faz) {
  return {
    x: merkez.x, y: KOLTUK_Y - 3.15 * merkez.R, R: merkez.R,
    basEgim: Math.sin(t * 1.3 + faz) * 2, basY: Math.sin(t * 2.2 + faz) * 0.01,
    goz: { tip: 'acik', bak: [0, 0] }, kas: {}, agiz: { acik: 0 }, kirp: kirpar(t, faz),
    elA: [-0.75, 3.0], elB: [0.75, 3.0], bacak: { oturma: true },
  };
}
function ayakta(merkez, zeminY, t, faz) {
  return {
    x: merkez.x, y: zeminY - 5.89 * merkez.R, R: merkez.R,
    basEgim: Math.sin(t * 1.4 + faz) * 2, basY: Math.sin(t * 2.4 + faz) * 0.012,
    goz: { tip: 'acik', bak: [0, 0] }, kas: {}, agiz: { acik: 0 }, kirp: kirpar(t, faz),
    elA: [-1.22, 2.6], elB: [1.22, 2.6], bacak: { A: [-0.5, 5.55], B: [0.5, 5.55] },
  };
}

// ---------------------------------------------------------------- çekimler
const CEKIMLER = [
  // S1 — oturma odası: genç çift kanepede düşünüyor; düşünce balonunda bebek + "25? 30? 35?"
  {
    a: 0, b: 2.38,
    dunya(ctx, t, L, u) {
      const z = 1.12 + 0.07 * yumusak(u);
      ctx.save(); kamera(ctx, 600, 880, 540, 1000, z);
      salon(ctx, t); kanepeArka(ctx);
      const adam = oturan(KARAKTER.adam, ADAM, t, 0.3);
      adam.goz = { tip: 'acik', bak: [0.35, -0.8] }; adam.kas = { kiz: 0.6, yuk: 0.2 }; adam.agiz = { acik: 0, duz: true };
      adam.basEgim = 6 + Math.sin(t * 2) * 2;
      adam.elB = [0.92 + Math.sin(t * 16) * 0.06, -1.55 + Math.cos(t * 16) * 0.05]; adam.elTipB = 'acik'; adam.elAciB = derece(25);
      const kadin = oturan(KARAKTER.kadin, KADIN, t, 1.1);
      kadin.goz = { tip: 'acik', bak: [-0.4, -0.8] }; kadin.kas = { kiz: 0.4, yuk: 0.3 };
      kadin.basEgim = -6 + Math.sin(t * 1.7) * 2;
      kadin.elA = [-0.12, -0.18]; kadin.elB = [0.65, 2.85];
      kadin.agiz = { acik: 0, gulum: -0.2 };
      kanepeOn(ctx);
      insanCiz(ctx, KARAKTER.adam, adam, t);
      insanCiz(ctx, KARAKTER.kadin, kadin, t);
      // düşünce balonu
      const ka = kafaDunya(adam, 0.4, -1.4), kk = kafaDunya(kadin, -0.4, -1.4);
      const b = pop(t, 0.3, 0.35);
      dusunceBalonu(ctx, 600, 470, 560, 330, [ka, kk], b);
      if (b > 0.5) {
        ctx.save(); ctx.translate(600, 470); ctx.scale(b, b);
        bebekCiz(ctx, -60, 10, 95, 'mutlu', t);
        ctx.restore();
        yaziKonturlu(ctx, '?', 690, 455 + Math.sin(t * 5) * 8, 170 * b, STIL.kirmizi, 9);
      }
      ctx.restore();
    },
    arayuz(ctx, t) {
      sfxYazi(ctx, '25?', 165, 330, 120, -12, pop(t, 0.95, 0.24));
      sfxYazi(ctx, '30?', 915, 300, 130, 10, pop(t, 1.4, 0.24));
      sfxYazi(ctx, '35?', 540, 165, 150, -4, pop(t, 1.85, 0.24));
    },
  },
  // S2 — hocanın odası: telefona soru gelmiş
  {
    a: 2.38, b: 3.42,
    dunya(ctx, t, L, u) {
      const z = 1.85 * (1 + 0.05 * yumusak(u));
      ctx.save(); kamera(ctx, HOCA_KAFA[0], HOCA_KAFA[1], 540, 740, z);
      hocaOdasi(ctx, t);
      const p = hocaPoz(t);
      const bak = anahtar(t, [[2.38, [0.35, 0.8]], [2.75, [0.35, 0.8]], [2.92, [0, 0]]]);
      p.goz.bak = bak; p.basY += 0.08 * (1 - aralik(t, 2.75, 2.92));
      p.kas.yuk = Math.max(p.kas.yuk, 0.7 * aralik(t, 2.5, 2.62));
      p.elB = [0.5, 1.4]; p.elTipB = 'yumruk';
      p.esyaB = (c, el, R) => telefon(c, el[0] - 0.12 * R, el[1] - 0.45 * R, 0.75 * R, -0.15, aralik(t, 2.48, 2.56));
      insanCiz(ctx, KARAKTER.hoca, p, t);
      ctx.restore();
      masaCiz(ctx, 1630, 1.3, t);
    },
    arayuz(ctx, t) { soruKarti(ctx, 540, 270, 100, pop(t, 2.5, 0.32)); },
  },
  // S3 — hoca orta plan: "Burada sizin yaşınızın"
  {
    a: 3.42, b: 4.62,
    dunya(ctx, t, L, u) {
      const z = 2.2 * (1 + 0.05 * yumusak(u));
      ctx.save(); kamera(ctx, HOCA_KAFA[0], HOCA_KAFA[1], 540, 800, z);
      hocaOdasi(ctx, t);
      const p = hocaPoz(t);
      p.kas.yuk = Math.max(p.kas.yuk, 0.4);
      p.elB = anahtar(t, [[3.42, [1.3, 2.4]], [3.62, [1.55, 0.6]], [3.8, [1.35, 0.15]], [4.3, [1.35, 0.15]], [4.55, [1.6, 0.7]]]);
      p.elB[1] += Math.sin(t * 11) * 0.05 * aralik(t, 3.8, 3.9);
      p.elTipB = t > 3.76 && t < 4.35 ? 'isaret' : 'acik';
      p.elAciB = derece(t > 3.76 && t < 4.35 ? -28 + Math.sin(t * 12) * 6 : 30);
      insanCiz(ctx, KARAKTER.hoca, p, t);
      ctx.restore();
      masaCiz(ctx, 1640, 1.5, t);
    },
    arayuz() { },
  },
  // S4 — mavi ışınlı sahne: "SİZİN YAŞINIZ 30" kartına kırmızı ÖNEMSİZ damgası
  {
    a: 4.62, b: 5.55,
    dunya(ctx, t, L, u) {
      const z = 1.22 + 0.05 * yumusak(u) + 0.08 * darbe(t, [5.26], 10);
      const [sx, sy] = sarsinti(t, [5.26], 16);
      ctx.save(); kamera(ctx, 545, 1000, 540 + sx, 1080 + sy, z);
      isinliSahne(ctx, t, '#a8d0ef', '#bfdcf4', '#d9c3a2');
      const sok = aralik(t, 5.26, 5.32);
      const adam = ayakta({ x: 400, R: 80 }, 1580, t, 0.2), kadin = ayakta({ x: 690, R: 78 }, 1580, t, 0.9);
      for (const [p, yon] of [[adam, 1], [kadin, -1]]) {
        p.goz = { tip: sok > 0.5 ? 'genis' : 'mutlu' };
        p.agiz = sok > 0.5 ? { acik: 0.75, sekil: 'O' } : { acik: 0.25, sekil: 'E', gulum: 1 };
        p.kas = { yuk: sok > 0.5 ? 1 : 0.4 };
        p.elA = yon > 0 ? [-1.1 - 0.2 * sok, 1.2 - 2.0 * sok] : [-1.6, 2.35];
        p.elB = yon > 0 ? [1.6, 2.35] : [1.1 + 0.2 * sok, 1.2 - 2.0 * sok];
        p.elTipA = p.elTipB = sok > 0.5 ? 'acik' : 'yumruk';
        if (sok > 0.5) { p.y -= 0.15 * p.R * Math.exp(-(t - 5.3) * 6); p.basEgim = -yon * 5; }
        if (sok <= 0.5 && yon > 0) { p.elA = [-1.0, 1.0]; p.elTipA = 'yumruk'; p.elAciA = derece(-90); }
      }
      insanCiz(ctx, KARAKTER.adam, adam, t);
      insanCiz(ctx, KARAKTER.kadin, kadin, t);
      if (sok > 0.5) for (const p of [adam, kadin]) { const [x, y] = kafaDunya(p, 0.95, -0.7); terDamlasi(ctx, x, y + 20 * aralik(t, 5.3, 5.55), 26, 15); }
      ctx.restore();
    },
    arayuz(ctx, t) {
      const [sx, sy] = sarsinti(t, [5.26], 16);
      yasKarti(ctx, 545 + sx, 500 + sy, 100, 'SİZİN YAŞINIZ', '30', '#4f80c4', pop(t, 4.66, 0.3), -3);
      const d = t >= 5.26 ? 1 + 1.3 * Math.max(0, 1 - (t - 5.26) / 0.09) : 0;
      damga(ctx, 555 + sx, 600 + sy, 78, 'ÖNEMSİZ', '#d7263d', -14, d, aralik(t, 5.26, 5.3));
    },
  },
  // S5 — altın ışınlı sahne: anneanne; "ANNENİZİN YAŞI" kartına yeşil ÖNEMLİ damgası, pazı gösterir
  {
    a: 5.55, b: 7.15,
    dunya(ctx, t, L, u) {
      const z = 1.22 + 0.06 * yumusak(u) + 0.08 * darbe(t, [6.86], 10);
      const [sx, sy] = sarsinti(t, [6.86], 14);
      ctx.save(); kamera(ctx, 540, 1060, 540 + sx, 1090 + sy, z);
      isinliSahne(ctx, t, '#ffd76e', '#ffe394', '#e8c08a', aralik(t, 5.6, 5.75));
      const p = ayakta({ x: 540, R: 88 }, 1590, t, 0.5);
      const guc = aralik(t, 6.84, 6.98);
      p.goz = { tip: t > 6.86 ? 'mutlu' : 'acik', bak: [0, 0] }; p.kas = { yuk: 0.5 };
      p.agiz = { acik: guc > 0.5 ? 0.45 : 0, sekil: 'E', gulum: 1 };
      p.elA = anahtar(t, [[6.7, [-1.5, 2.25]], [6.95, [-2.0, -0.15]]]);
      p.elB = anahtar(t, [[5.55, [1.5, 2.25]], [5.8, [1.75, -0.75]], [6.55, [1.75, -0.75]], [6.75, [1.5, 2.25]], [6.95, [2.0, -0.15]]]);
      const el = aralik(t, 5.75, 5.85) * (1 - aralik(t, 6.5, 6.6));
      if (el > 0) { p.elB[0] += Math.sin(t * 14) * 0.2 * el; p.elTipB = 'acik'; p.elAciB = derece(10 + Math.sin(t * 14) * 18); p.goz.tip = Math.sin(t * 2.5) > 0.6 ? 'mutlu' : 'acik'; }
      p.elA[1] += Math.sin(t * 14) * 0.05 * guc; p.elB[1] += Math.sin(t * 14 + 1) * 0.05 * guc;
      p.basEgim = 4 * Math.sin(t * 3) + guc * 4;
      if (guc > 0) p.y -= 0.12 * p.R * Math.max(0, Math.sin((t - 6.86) * 9)) * Math.exp(-(t - 6.86) * 3);
      insanCiz(ctx, KARAKTER.anne, p, t);
      for (const [dx, dy, k] of [[-1.9, -1.4, 0], [1.9, -1.7, 1], [-1.4, 0.6, 2], [1.6, 0.9, 3]]) {
        const [x, y] = kafaDunya(p, dx, dy);
        isilti(ctx, x, y, 34 * (0.7 + 0.3 * Math.sin(t * 8 + k)), aralik(t, 5.62 + k * 0.08, 5.8 + k * 0.08));
      }
      ctx.restore();
    },
    arayuz(ctx, t) {
      const [sx, sy] = sarsinti(t, [6.86], 14);
      yasKarti(ctx, 540 + sx, 390 + sy, 100, 'ANNENİZİN YAŞI', '52', '#2f9d6a', pop(t, 5.7, 0.3), 3);
      const d = t >= 6.86 ? 1 + 1.3 * Math.max(0, 1 - (t - 6.86) / 0.09) : 0;
      damga(ctx, 560 + sx, 490 + sy, 80, 'ÖNEMLİ!', '#1f9d55', 10, d, aralik(t, 6.86, 6.9));
    },
  },
  // S6 — oturma odası: anneanne ağlayan bebekle uğraşıyor, çift kanepede keyif yapıyor
  {
    a: 7.15, b: 8.22,
    dunya(ctx, t, L, u) {
      const z = 1.02 + 0.05 * yumusak(u);
      ctx.save(); kamera(ctx, 560, 1000, 540, 960, z);
      salon(ctx, t); kanepeArka(ctx);
      kanepeOn(ctx);
      const adam = oturan(KARAKTER.adam, { x: 615, R: ADAM.R }, t, 0.3);
      const yer = ((t * 1.4) % 1);
      const agzina = yer > 0.35 && yer < 0.7;
      adam.goz = { tip: 'mutlu' }; adam.agiz = { acik: agzina ? 0.5 : 0.18 * Math.abs(Math.sin(t * 14)), sekil: 'O' };
      adam.elB = agzina ? [0.25, -0.62] : [0.45, 2.55]; adam.elTipB = 'yumruk';
      adam.elA = [-0.55, 2.6];
      adam.onKol = (c, R) => misirKovasi(c, 0.05 * R, 2.75 * R, 0.95 * R);
      adam.basEgim = Math.sin(t * 2) * 3;
      const kadin = oturan(KARAKTER.kadin, { x: 840, R: KADIN.R }, t, 1.1);
      kadin.goz = { tip: 'acik', bak: [0.1, 0.8] }; kadin.agiz = { acik: 0, gulum: 1 }; kadin.basEgim = 8; kadin.basY = 0.05;
      kadin.elA = [-0.35, 1.7]; kadin.elB = [0.35, 1.7];
      kadin.esyaB = (c, el, R) => telefon(c, el[0] - 0.33 * R, el[1] - 0.25 * R, 0.62 * R, 0, 1);
      insanCiz(ctx, KARAKTER.adam, adam, t);
      insanCiz(ctx, KARAKTER.kadin, kadin, t);
      // anneanne (önde, solda) bebeği sallıyor
      const anne = ayakta({ x: 245, R: 92 }, 1700, t, 0.4);
      const salla = Math.sin(t * 9);
      anne.x += salla * 8; anne.egim = salla * 3;
      anne.goz = { tip: 'genis', bak: [0.5, 0.3] }; anne.kas = { yuk: 0.9, kiz: -0.5 }; anne.agiz = { acik: 0.3, sekil: 'E', genis: 0.2 };
      anne.basEgim = 10 - salla * 4;
      anne.elA = [0.3, 2.05]; anne.elB = [1.8, 1.15]; anne.elTipA = anne.elTipB = 'acik';
      anne.elAciA = derece(80); anne.elAciB = derece(-60);
      anne.onKol = (c, R) => bebekCiz(c, 0.82 * R, 1.3 * R, 1.0 * R, 'aglama', t);
      insanCiz(ctx, KARAKTER.anne, anne, t);
      const [tx, ty] = kafaDunya(anne, -1.0, -0.5); terDamlasi(ctx, tx, ty + ((t * 60) % 30), 26, -15);
      const [t2x, t2y] = kafaDunya(anne, 1.05, -0.8); terDamlasi(ctx, t2x, t2y + ((t * 50 + 12) % 30), 22, 15);
      ctx.restore();
    },
    arayuz(ctx, t) {
      sfxYazi(ctx, 'INGAA!', 205, 690, 105, -12 + Math.sin(t * 30) * 3, pop(t, 7.25, 0.2), '#8fd3f4');
      sfxYazi(ctx, 'INGAA!', 380, 560, 80, 8 + Math.sin(t * 30) * 3, pop(t, 7.7, 0.2), '#8fd3f4');
    },
  },
  // S7 — hoca yakın plan: "siz bakmayacaksınız" — parmak sallar, gözlüğünü düzeltir, cam parlar
  {
    a: 8.22, b: 10.3,
    dunya(ctx, t, L, u) {
      const z = 2.5 * (1 + 0.05 * yumusak(u)) + 0.08 * darbe(t, [9.44], 9);
      ctx.save(); kamera(ctx, HOCA_KAFA[0], HOCA_KAFA[1], 540, 830, z);
      hocaOdasi(ctx, t);
      const p = hocaPoz(t);
      const bilmis = aralik(t, 8.45, 8.6);
      p.goz.tip = 'acik'; p.goz.kapak = 0.32 * bilmis;
      p.kas.tekSag = 0.9 * bilmis; p.kas.yuk = Math.max(p.kas.yuk * 0.6, 0.2);
      if (t > 9.4) { p.agiz = { acik: 0, gulum: 0.5, smirk: 1 }; }
      // el: 8.22 işaret eder, söylerken parmağını sallar, sonra gözlüğünü düzeltir
      const sal = Math.sin((t - 8.5) * 13) * aralik(t, 8.5, 8.6) * (1 - aralik(t, 9.25, 9.35));
      p.elB = anahtar(t, [[8.22, [1.3, 2.3]], [8.4, [1.25, 0.05]], [9.3, [1.25, 0.05]], [9.52, [0.98, -1.22]], [9.78, [0.96, -1.28]], [10.05, [1.3, 2.6]]]);
      p.elB[0] += sal * 0.18;
      const gozlukte = t > 9.42 && t < 9.95;
      p.elTipB = t > 8.3 && t < 10.0 ? 'isaret' : 'yumruk';
      p.elAciB = derece(gozlukte ? -38 : sal * 22);
      p.parilti = t > 9.8 ? pop(t, 9.8, 0.25) * (1 - aralik(t, 10.15, 10.3) * 0.4) : 0;
      if (t > 9.5 && t < 9.8) p.basY += 0.03 * Math.sin((t - 9.5) / 0.3 * Math.PI);
      insanCiz(ctx, KARAKTER.hoca, p, t);
      ctx.restore();
      masaCiz(ctx, 1660, 1.6, t);
    },
    arayuz() { },
  },
];
