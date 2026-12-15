// TANISANIZ SEVERDİNİZ — çekim listesi: her çekim {a, b, dunya(), arayuz()}
// Göz yormasın: az ve uzun çekim, yalnızca yavaş yakınlaşma; sarsıntı, ani zoom, flaş yok. Geçişler yumuşak (ana.js).
const SUNUCU = { x: 540, y: 1180, R: 110 };
const SUNUCU_KAFA = [SUNUCU.x, SUNUCU.y - 1.3 * SUNUCU.R];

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
// kamera: dünya noktası (hx, hy) ekranda (sx, sy)'de, z kat büyük
function kamera(ctx, k) { ctx.translate(k.sx, k.sy); ctx.scale(k.z, k.z); ctx.translate(-k.hx, -k.hy); }
const ekrana = (k, [x, y]) => [k.sx + (x - k.hx) * k.z, k.sy + (y - k.hy) * k.z];
const kafaDunya = (p, dx, dy) => { const [x, y] = kafaMerkezi(p); return [x + dx * p.R, y + dy * p.R]; };
const icinde = (t, a, b) => t >= a && t < b;
// orijinal videoda az göz kırpıyor (ağır makyaj): araya birkaç doğal kırpma eklendi
const EK_KIRP = [1.05, 3.85, 7.0, 13.0, 15.75, 19.55];
const ekKirp = t => EK_KIRP.some(z => t >= z && t < z + 0.1);

// sunucu: orijinal videodan baş eğimi, başı indirme, göz kırpma, kaş, gülümseme + ses zarfından ağız
function sunucuPoz(t, merkez = SUNUCU) {
  const i = kareNo(t), ag = sesAgiz(t);
  ag.gulum = 0.25 + YUZ.gul[i] * 0.75;
  return {
    x: merkez.x, y: merkez.y, R: merkez.R,
    basEgim: YUZ.egim[i], basY: YUZ.egik[i] + ag.acik * 0.02, don: YUZ.don[i], basX: YUZ.don[i] * 0.04,
    goz: { tip: 'acik', bak: [YUZ.don[i] * 0.25, 0] }, kas: { yuk: 0.15 + YUZ.kas[i] * 0.8, kiz: 0 },
    agiz: ag, kirp: YUZ.kirp[i] === '1' || ekKirp(t),
    elA: [-1.0, 3.3], elB: [1.0, 3.3],
  };
}
const kahkaha = (t, faz = 0, guc = 1) => ({ acik: (0.42 + 0.14 * Math.abs(Math.sin(t * 7.5 + faz))) * guc, sekil: 'A', gulum: 1 });

// ---------------------------------------------------------------- çekim kameraları
const K1 = u => ({ hx: SUNUCU_KAFA[0], hy: SUNUCU_KAFA[1], sx: 540, sy: 760, z: 1.45 * (1 + 0.03 * yumusak(u)) });
const K2 = u => ({ hx: SUNUCU_KAFA[0], hy: SUNUCU_KAFA[1], sx: 540, sy: 860, z: 1.8 * (1 + 0.035 * yumusak(u)) });
const K3 = u => ({ hx: SUNUCU_KAFA[0], hy: SUNUCU_KAFA[1], sx: 540, sy: 790, z: 1.5 * (1 + 0.04 * yumusak(u)) });
const K4 = u => ({ hx: 540, hy: 960, sx: 540, sy: 960, z: 1.0 + 0.04 * yumusak(u) });
const K5 = u => ({ hx: 560, hy: 1260, sx: 540, sy: 1180, z: 1.12 + 0.04 * yumusak(u) });
const K6 = u => ({ hx: SUNUCU_KAFA[0], hy: SUNUCU_KAFA[1], sx: 540, sy: 800, z: 1.55 * (1 + 0.035 * yumusak(u)) });
const K7 = u => ({ hx: SUNUCU_KAFA[0], hy: SUNUCU_KAFA[1], sx: 540, sy: 860, z: 2.05 * (1 + 0.04 * yumusak(u)) });

// seyirciler: [sıra y, R, [x...], [tip...]] arkadan öne
const SIRALAR = [
  [520, 62, [130, 395, 680, 950], [0, 4, 6, 2]],
  [880, 80, [250, 560, 865], [1, 5, 3]],
  [1290, 100, [300, 790], [7, 8]],
];

// ---------------------------------------------------------------- çekimler
let SON_POZ = null;     // arayüz katmanı sunucunun o anki pozunu kullanır
const CEKIMLER = [
  // S1 — stüdyo, orta plan: "Ben biraz hırçın biriyim" → HIRÇINLIK ölçeri; "kabul ediyorum" → elini göğsüne koyar
  {
    a: 0, b: 2.3,
    dunya(ctx, t, L, u) {
      ctx.save(); kamera(ctx, K1(u)); studyo(ctx, t);
      const p = sunucuPoz(t);
      p.elB = anahtar(t, [[1.42, [1.0, 3.3]], [1.72, [0.32, 1.2]]]);
      p.elTipB = t > 1.5 ? 'acik' : 'yumruk'; p.elAciB = t > 1.5 ? derece(-62) : undefined;
      if (icinde(t, 1.78, 2.12)) p.goz.tip = 'mutlu';
      insanCiz(ctx, KARAKTER.sunucu, p, t);
      ctx.restore();
      studyoMasasi(ctx, 1490, 1.25);
    },
    arayuz(ctx, t) {
      canliEtiketi(ctx);
      const ibre = 0.15 + 0.68 * yumusak(aralik(t, 0.72, 1.3)) + 0.015 * Math.sin(t * 2.5) * aralik(t, 1.3, 1.6);
      olcerKart(ctx, 815, 360, 112, ibre, 'HIRÇINLIK', belir(t, 0.42), 4);
    },
  },
  // S2 — daha yakın: "düşündüğüm ağzımdan çıkıyor" → düşünce bulutundaki laf filtresiz konuşma balonuna iner
  {
    a: 2.3, b: 5.75,
    dunya(ctx, t, L, u) {
      ctx.save(); kamera(ctx, K2(u)); studyo(ctx, t);
      const p = sunucuPoz(t);
      p.elB = anahtar(t, [[2.45, [1.0, 3.3]], [2.85, [1.6, 2.15]], [3.85, [1.58, 2.2]], [4.3, [1.0, 3.3]]]);
      p.elB[1] += Math.sin(t * 2.2) * 0.06 * aralik(t, 2.85, 3.0);
      p.elTipB = 'acik'; p.elAciB = derece(35);
      if (t > 4.6) { p.kas.yuk = Math.max(p.kas.yuk, 0.55); }
      insanCiz(ctx, KARAKTER.sunucu, p, t);
      ctx.restore();
      SON_POZ = p;
      studyoMasasi(ctx, 1700, 1.4);
    },
    arayuz(ctx, t, L, u) {
      canliEtiketi(ctx);
      const k = K2(u), p = SON_POZ;
      const tepe = ekrana(k, kafaDunya(p, 0.9, -1.35)), agiz = ekrana(k, kafaDunya(p, 0.45, 0.72));
      const bulut = [800, 330], balon = [830, 1150];
      dusunceBulutu(ctx, bulut[0], bulut[1], 370, 250, tepe, belir(t, 3.95), c => hamLaf(c, 150));
      // bulut → balon: kesik çizgili ok, yavaşça çizilir
      const ok = aralik(t, 4.72, 5.2);
      if (ok > 0) {
        const P = [[bulut[0] + 120, bulut[1] + 120], [1040, 760], [balon[0] + 90, balon[1] - 120]];
        ctx.save(); ctx.setLineDash([22, 18]); ctx.lineCap = 'round';
        const yol = c => { c.beginPath(); for (let i = 0; i <= 40 * ok; i++) { const s = i / 40, a = (1 - s) * (1 - s), b = 2 * s * (1 - s), d = s * s; const x = a * P[0][0] + b * P[1][0] + d * P[2][0], y = a * P[0][1] + b * P[1][1] + d * P[2][1]; i ? c.lineTo(x, y) : c.moveTo(x, y); } };
        yol(ctx); ctx.strokeStyle = KONTUR; ctx.lineWidth = 16; ctx.stroke();
        yol(ctx); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 7; ctx.stroke();
        ctx.restore();
      }
      konusmaBalonu(ctx, balon[0], balon[1], 340, 220, agiz[0], agiz[1], belir(t, 5.12), c => hamLaf(c, 135));
      // "FİLTRE YOK" etiketi
      const e = belir(t, 5.3);
      if (e > 0.01) {
        ctx.save(); ctx.translate(900, 800); ctx.rotate(derece(8)); ctx.scale(e, e);
        ctx.beginPath(); ctx.roundRect(-150, -42, 300, 84, 22); boya(ctx, '#f6b04a', KONTUR, 7);
        yaziKonturlu(ctx, 'FİLTRE YOK', 0, 4, 50, '#ffffff', 5);
        ctx.restore();
      }
    },
  },
  // S3 — orta plan: "Her zaman olmaması lazım ama… Tanısanız severdiniz!" → omuz silker, saçını kabartır, kalpler; sonra kahkaha
  {
    a: 5.75, b: 10.6,
    dunya(ctx, t, L, u) {
      ctx.save(); kamera(ctx, K3(u)); studyo(ctx, t);
      const p = sunucuPoz(t);
      // "her zaman olmaması lazım": işaret parmağı
      p.elB = anahtar(t, [[5.8, [1.0, 3.3]], [6.15, [1.3, 0.75]], [7.05, [1.3, 0.75]], [7.4, [2.0, 1.15]], [8.0, [2.0, 1.15]], [8.3, [1.5, -1.25]], [8.8, [1.5, -1.2]], [9.15, [1.05, 3.2]], [9.5, [1.15, 0.35]]]);
      p.elA = anahtar(t, [[7.1, [-1.0, 3.3]], [7.4, [-2.0, 1.15]], [8.0, [-2.0, 1.15]], [8.3, [-1.0, 3.3]], [9.4, [-1.0, 3.3]], [9.7, [-0.35, 1.45]]]);
      const parmak = icinde(t, 6.05, 7.15);
      p.elTipB = parmak ? 'isaret' : 'acik';
      p.elAciB = parmak ? derece(Math.sin((t - 6.1) * 5) * 10) : t > 9.3 ? derece(-15 + Math.sin(t * 5) * 14) : derece(30);
      const silk = icinde(t, 7.3, 8.1);
      p.elTipA = 'acik'; p.elAciA = t > 9.5 ? derece(65) : silk ? derece(-55) : derece(-30);
      if (silk) p.elAciB = derece(55);
      if (icinde(t, 8.3, 8.8)) p.elB[1] += Math.sin((t - 8.3) * 12) * 0.06;          // saçını kabartır
      if (t > 9.3) p.elB[0] += Math.sin(t * 5) * 0.08;                                    // "aman" diye el sallar
      if (icinde(t, 7.4, 8.05)) { p.kas.yuk = 0.9; p.basY -= 0.03 * Math.sin(aralik(t, 7.4, 8.05) * Math.PI); }   // omuz silkme
      if (t > 8.75) { p.goz.tip = 'mutlu'; p.kizar = true; }
      if (t > 9.35) { p.agiz = kahkaha(t); p.basY += 0.03 * Math.abs(Math.sin(t * 7.5)); }
      insanCiz(ctx, KARAKTER.sunucu, p, t);
      ctx.restore();
      SON_POZ = p;
      studyoMasasi(ctx, 1500, 1.25);
    },
    arayuz(ctx, t, L, u) {
      canliEtiketi(ctx);
      const k = K3(u), p = SON_POZ;
      // kalpler: başın çevresinden yavaşça yükselir
      for (const [dx, dy, gec, s] of [[-1.7, -0.6, 0, 46], [1.75, -0.9, 0.15, 54], [-1.3, -1.6, 0.3, 38], [1.2, -1.85, 0.45, 42], [0.0, -2.1, 0.6, 34]]) {
        const t0 = 8.85 + gec, v = t - t0;
        if (v <= 0) continue;
        const [x, y] = ekrana(k, kafaDunya(p, dx, dy));
        kalp(ctx, x + Math.sin(v * 2 + gec * 9) * 12, y - v * 60, s * belir(t, t0, 0.4), 1 - aralik(v, 1.1, 1.6), Math.sin(v * 1.6 + gec * 5) * 10);
      }
      // kahkaha
      for (const [x, y, t0, aci] of [[170, 520, 9.5, -10], [905, 470, 9.85, 9], [210, 330, 10.15, -6]]) {
        const v = t - t0; if (v <= 0) continue;
        sfxYazi(ctx, 'HA HA', x, y - v * 45, 78, aci, belir(t, t0, 0.35), '#ffe58a', 1 - aralik(v, 0.7, 1.1));
      }
    },
  },
  // S4 — seyirci tribünü: gülüp alkışlıyorlar; "doğruyu söylüyorum" → başlarını sallayıp onaylarlar
  {
    a: 10.6, b: 14.55,
    dunya(ctx, t, L, u) {
      ctx.save(); kamera(ctx, K4(u)); tribun(ctx, t);
      const alkis = 1 - aralik(t, 12.55, 13.0);
      let no = 0;
      for (const [y, R, xs, tipler] of SIRALAR) {
        koltukSirasi(ctx, y, R, xs);
        xs.forEach((x, j) => {
          const K = seyirciKarakter(tipler[j]), faz = no * 1.7, n = no++;
          const p = {
            x, y, R, basEgim: Math.sin(t * 1.4 + faz) * 4, basY: 0,
            goz: { tip: alkis > 0.5 ? 'mutlu' : 'acik', bak: [(540 - x) / 900, -0.1] }, kas: { yuk: 0.3 },
            agiz: alkis > 0.5 ? kahkaha(t, faz, 0.9) : { acik: 0, gulum: 1 },
            kirp: ((t + faz) % 3.1) < 0.1,
          };
          p.basY = 0.03 * Math.abs(Math.sin(t * 7.5 + faz)) * alkis;
          const ac = 0.5 + 0.5 * Math.sin(t * Math.PI * 2 * 2.4 + faz);
          const alkisA = [-0.12 - ac * 0.5, 1.7], alkisB = [0.12 + ac * 0.5, 1.7];
          p.elA = alkis > 0.01 ? alkisA.map((v, i) => kar([-0.7, 3.1][i], v, yumusak(alkis))) : [-0.7, 3.1];
          p.elB = alkis > 0.01 ? alkisB.map((v, i) => kar([0.7, 3.1][i], v, yumusak(alkis))) : [0.7, 3.1];
          p.elTipA = p.elTipB = 'acik'; p.elAciA = derece(15); p.elAciB = derece(-15);
          if (n === 5 && t < 12.7) { p.elB = [0.18, -0.72]; p.elAciB = derece(-35); p.elA = [-0.6, 3.1]; }   // eliyle ağzını kapatıp güler
          // "doğruyu söylüyorum": baş sallama + iki kişi başparmak kaldırır
          const onay = aralik(t, 13.3, 13.6);
          p.basY += 0.05 * Math.max(0, Math.sin((t - 13.3) * Math.PI * 2 * 1.3)) * onay;
          if ((n === 7 || n === 8 || n === 2) && t > 13.3) {
            const b = yumusak(aralik(t, 13.3, 13.65));
            p.elB = [kar(0.7, 1.15, b), kar(3.1, 1.0, b)]; p.elTipB = b > 0.5 ? 'bas' : 'acik'; p.elAciB = 0;
            p.goz.tip = 'mutlu';
          }
          insanCiz(ctx, K, p, t);
        });
      }
      ctx.restore();
      sahneKenari(ctx, 1650);
    },
    arayuz() { },
  },
  // S5 — kuyu sahnesi: "kimsenin arkasından kuyusunu kazmıyorum" → kürekle kazılmış çukur, yasak işareti, başını sallar
  {
    a: 14.55, b: 17.5,
    dunya(ctx, t, L, u) {
      ctx.save(); kamera(ctx, K5(u)); park(ctx, t);
      kuyu(ctx, 430, 1560, 140);
      const R = 88, ayak = 1660;
      const p = sunucuPoz(t, { x: 800, y: ayak - 5.89 * R, R });
      p.bacak = { A: [-0.5, 5.55], B: [0.5, 5.55] };
      p.goz.bak = t < 16.9 ? [-0.7, 0.35] : [0, 0];
      p.elA = anahtar(t, [[14.6, [-1.22, 2.6]], [15.0, [-2.05, 1.15]], [16.85, [-2.05, 1.15]], [17.15, [-1.2, 2.55]]]);
      p.elTipA = 'acik'; p.elAciA = derece(-70);
      p.elB = anahtar(t, [[16.8, [1.22, 2.6]], [17.1, [1.35, 0.75]]]);
      p.elTipB = t > 16.95 ? 'isaret' : 'yumruk'; p.elAciB = derece(Math.sin((t - 17.0) * 7) * 12 * aralik(t, 17.0, 17.1));
      p.kas.yuk = Math.max(p.kas.yuk, 0.5);
      const salla = aralik(t, 16.95, 17.05);
      p.basX += Math.sin((t - 16.95) * Math.PI * 2 * 1.6) * 0.07 * salla; p.don += Math.sin((t - 16.95) * Math.PI * 2 * 1.6) * 0.6 * salla;
      if (salla > 0.5) p.goz.tip = 'mutlu';
      p.basY = 0; p.basEgim *= 0.6;
      insanCiz(ctx, KARAKTER.sunucu, p, t);
      ctx.restore();
    },
    arayuz(ctx, t, L, u) {
      const [x, y] = ekrana(K5(u), [395, 1470]);
      yasakIsareti(ctx, x, y, 215, belir(t, 16.95, 0.45), 0.92);
    },
  },
  // S6 — orta plan: "Yani neyse o." → avuçlar açık; "Ama tabii hani" → parmak kaldırır, yana bakar, ampul
  {
    a: 17.5, b: 20.2,
    dunya(ctx, t, L, u) {
      ctx.save(); kamera(ctx, K6(u)); studyo(ctx, t);
      const p = sunucuPoz(t);
      p.elA = anahtar(t, [[17.6, [-1.0, 3.3]], [17.95, [-1.75, 1.7]], [18.6, [-1.75, 1.7]], [18.95, [-1.0, 3.3]]]);
      p.elB = anahtar(t, [[17.6, [1.0, 3.3]], [17.95, [1.75, 1.7]], [18.6, [1.75, 1.7]], [19.0, [1.2, 0.2]]]);
      p.elTipA = 'acik'; p.elAciA = derece(-35);
      p.elTipB = t > 18.85 ? 'isaret' : 'acik'; p.elAciB = t > 18.85 ? derece(-8) : derece(35);
      if (t > 18.9) { p.goz.bak = [-0.75, -0.45]; p.kas.yuk = Math.max(p.kas.yuk, 0.6); }
      insanCiz(ctx, KARAKTER.sunucu, p, t);
      ctx.restore();
      SON_POZ = p;
      studyoMasasi(ctx, 1520, 1.28);
    },
    arayuz(ctx, t, L, u) {
      canliEtiketi(ctx);
      const [x, y] = ekrana(K6(u), kafaDunya(SON_POZ, -1.25, -1.75));
      ampul(ctx, x, y, 78, belir(t, 19.1, 0.45));
    },
  },
  // S7 — yakın plan: "her zaman da insanın içinden geçeni söylememesi lazım" → ağzına fermuar çeker, göz kırpar
  {
    a: 20.2, b: 23.8,
    dunya(ctx, t, L, u) {
      ctx.save(); kamera(ctx, K7(u)); studyo(ctx, t);
      const p = sunucuPoz(t);
      const fer = aralik(t, 22.78, 23.14);
      p.elB = anahtar(t, [[21.85, [1.0, 3.3]], [22.15, [1.3, 0.5]], [22.55, [1.3, 0.5]], [22.76, [-0.36, -0.6]], [23.14, [0.36, -0.62]], [23.55, [1.0, 3.3]]]);
      const parmak = icinde(t, 22.0, 22.6);
      p.elTipB = parmak ? 'isaret' : 'yumruk';
      p.elAciB = parmak ? derece(Math.sin((t - 22.05) * 6) * 12) : icinde(t, 22.6, 23.2) ? derece(-90) : undefined;
      if (t > 22.74) { p.fermuar = fer; p.kas.yuk = 0.5; p.kizar = true; }
      p.goz.kirpSag = icinde(t, 23.32, 23.65);
      insanCiz(ctx, KARAKTER.sunucu, p, t);
      ctx.restore();
      SON_POZ = p;
      studyoMasasi(ctx, 1760, 1.5);
    },
    arayuz(ctx, t, L, u) {
      canliEtiketi(ctx);
      const k = K7(u), p = SON_POZ;
      const tepe = ekrana(k, kafaDunya(p, -0.85, -1.3));
      const g = belir(t, 21.3) * (1 - aralik(t, 22.85, 23.2));
      dusunceBulutu(ctx, 245, 300, 330, 230, tepe, g, c => hamLaf(c, 130));
      const [x, y] = ekrana(k, kafaDunya(p, 0.95, -0.4));
      isilti(ctx, x, y, 42, belir(t, 23.32, 0.3) * (1 - aralik(t, 23.6, 23.8)));
    },
  },
];
