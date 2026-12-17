// TEPSİ — çekim listesi: her çekim {a, b, kam, dunya(), arayuz()}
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
// ---------------------------------------------------------------- sahnedeki komedyen: ses + pürüzsüz baş hareketi, elde mikrofon
const SAHNE_Z = 1560;
function komedyenPoz(t, x = 540, R = 118) {
  const i = kareNo(t), ag = sesAgiz(t, 1.05);
  ag.gulum = 0.1 + YUZ.gul[i] * 0.4;
  const p = kisi(x, SAHNE_Z + 70, R, t, 0.4);
  Object.assign(p, {
    basEgim: YUZ.egim[i] * 1.4, basY: YUZ.egik[i] + ag.acik * 0.02, don: YUZ.don[i] * 0.7, basX: YUZ.don[i] * 0.03,
    goz: { tip: 'acik', bak: [YUZ.don[i] * 0.3, 0] }, kas: { yuk: 0.25, kiz: 0.2 }, agiz: ag, kirp: YUZ.kirp[i] === '1',
    elB: [0.5, 0.7], elTipB: 'yumruk', esyaB: mikrofonEl, elA: [-1.05, 3.2],
  });
  return p;
}
function sahneCekim(a, b, kam, ayar, ek, sahneRenk) {
  return {
    a, b, kam,
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k);
      standupSahne(ctx, t, sahneRenk);
      const p = komedyenPoz(t); if (ayar) ayar(p, t);
      insanCiz(ctx, KARAKTER.komedyen, p, t);
      ctx.restore(); this.k = k; this.p = p;
    },
    arayuz: ek || (() => { }),
  };
}
// alıntı: anlatıcının sesinden ağız, yalnız verilen aralıklarda (aynı cinsiyetten karakter için)
const alintiAgizL = (t, L, kapali = { acik: 0, gulum: 0 }) => L.some(([a, b]) => t >= a && t <= b) ? sesAgiz(t, 1.1) : Object.assign({}, kapali);
const SAHNE_RENK = ['#c9b496', '#ddc9aa', '#b49e7e'];       // açık bej perde (ılık ışık)
function koca(x, zemin, R, t) { const p = kisi(x, zemin, R, t, 0.5); p.agiz = { acik: 0, gulum: 0 }; p.goz = { tip: 'acik', bak: [-0.6, 0] }; p.kas = { yuk: 0.4, kiz: 0 }; return p; }
function esPoz(x, zemin, R, t) { const p = kisi(x, zemin, R, t, 1.2); p.agiz = { acik: 0, gulum: 0.35 }; p.goz = { tip: 'yari', bak: [0.6, 0] }; p.kas = { yuk: 0.1, kiz: 0.3 }; return p; }
function kvPoz(x, zemin, R, t) { const p = kisi(x, zemin, R, t, 2.1); p.agiz = { acik: 0, gulum: 0.3 }; p.goz = { tip: 'acik', bak: [0.6, 0] }; p.kas = { yuk: 0.3, kiz: 0 }; return p; }
const kollarKavusuk = p => { p.elA = [0.62, 1.95]; p.elB = [-0.62, 2.1]; };

// tepsinin konumu: rafta → sallanır → düşer → yerde sekip durur
function tepsiDurum(t) {
  const [x0, y0] = MUT.tepsi;
  if (t < 16.6) return { x: x0, y: y0 - 26, a: 0 };
  if (t < 18.7) { const s = aralik(t, 16.6, 18.7); return { x: x0 - 30 * s, y: y0 - 26, a: Math.sin(t * 9) * 0.12 * s }; }
  const d = aralik(t, 18.7, 19.15), yer = MUT.zemin + 30;
  if (d < 1) return { x: x0 - 30 - 60 * d, y: kar(y0 - 26, yer, d * d), a: 0.12 + 1.2 * d };
  const s = aralik(t, 19.15, 20.0);
  return { x: x0 - 90, y: yer - 30 * Math.abs(Math.sin(s * Math.PI * 2)) * (1 - s), a: 0.06 * Math.sin(s * 20) * (1 - s) };
}
function mutfakSahne(ctx, t, ayar) {
  mutfak(ctx, t); cezve(ctx, 130, 1135, t);
  const kv = kvPoz(300, MUT.zemin + 50, 94, t), es = esPoz(760, MUT.zemin + 50, 96, t), k = koca(970, MUT.zemin + 60, 100, t);
  if (ayar) ayar(kv, es, k, t);
  const td = tepsiDurum(t);
  const tepsiOnde = t > 18.7;
  if (!tepsiOnde) tepsi(ctx, td.x, td.y, 1, td.a);
  insanCiz(ctx, KARAKTER.kayinvalide, kv, t); insanCiz(ctx, KARAKTER.komedyen, k, t); insanCiz(ctx, KARAKTER.es, es, t);
  if (tepsiOnde) tepsi(ctx, td.x, td.y, 1, td.a);
  return { kv, es, k };
}

// ---------------------------------------------------------------- çekimler
// kesmeler: 3.3, 6.7, 10.1, 15.2, 18.2, 20.4, 24.5 · süre 29.6 (kapanış kartı yok)
const CEKIMLER = [
  // S1 — sahne: "Benim eşimin bir huyu var arkadaşlar. Asla üstüne ihale bırakamazsınız." + başlık
  sahneCekim(0, 3.3, KD(540, 940, 900, 1.3, 0.04), (p, t) => {
    kolProgrami(p, t, [[1.4, 3.5, [-1.6, 0.15], null, -8, null, 'isaret']]);
  }, (ctx, t) => kart(ctx, 540, 220, 620, 150, '#c0444e', 'TEPSİ', null, belir(t, 0.1), -2), SAHNE_RENK),

  // S2 — salon: "Mümkün değil. Mümkün değil. Asla haksız çıkmaz." → eş kollar kavuşuk, koca yalvarır
  {
    a: 3.3, b: 6.7, kam: KD(540, 1080, 980, 1.08, 0.04),
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k);
      salon(ctx, t);
      const es = esPoz(330, EV.zemin + 60, 98, t); kollarKavusuk(es); es.don = 0.2; es.basEgim += 6;
      const ko = koca(760, EV.zemin + 60, 104, t); ko.don = -0.2;
      kolProgrami(ko, t, [[3.4, 7.0, [-1.95, 1.0], [1.95, 1.0], -45, 45, 'acik', 'acik']]);
      if (t > 5.4) { ko.goz.tip = 'bezgin'; ko.kas = { yuk: 0.8, kiz: 0 }; }
      insanCiz(ctx, KARAKTER.es, es, t); insanCiz(ctx, KARAKTER.komedyen, ko, t);
      ctx.restore(); this.k = k;
    },
    arayuz(ctx, t) {
      rozet(ctx, 540, 260, 'MÜMKÜN DEĞİL', '#6a4a8a', belir(t, 3.6) * (1 - gecis(t, 5.2, 5.5)), -3);
      rozet(ctx, 540, 260, 'ASLA HAKSIZ ÇIKMAZ', '#c0444e', belir(t, 5.6), 3);
    },
  },

  // S3 — "Yazılımdan geliyor, DNA'dan. Baktım, anneden gelen bir özellik." → anne-kız aynı pozda, arada DNA
  {
    a: 6.7, b: 10.1, kam: KD(540, 1080, 980, 1.08, 0.04),
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k);
      salon(ctx, t);
      const es = esPoz(260, EV.zemin + 60, 98, t), kv = kvPoz(820, EV.zemin + 60, 96, t);
      for (const q of [es, kv]) { kollarKavusuk(q); q.goz = { tip: 'yari', bak: [0, 0] }; q.agiz = { acik: 0, gulum: 0.35 }; q.basEgim = 6 * Math.sin(t * 0.9); }
      kv.basEgim = -es.basEgim;
      insanCiz(ctx, KARAKTER.es, es, t); insanCiz(ctx, KARAKTER.kayinvalide, kv, t);
      dnaSarmal(ctx, 540, 980, 520, t, belir(t, 7.6, 0.6));
      ctx.restore(); this.k = k;
    },
    arayuz(ctx, t) { rozet(ctx, 540, 260, 'ANNEDEN GELEN', '#3e6fb0', belir(t, 8.9), -3); },
  },

  // S4 — mutfak: "Kayınvalidedeyiz. Kayınvalide kahve yapacak bize. Tamam, yukarıda bir tepsi var…"
  {
    a: 10.1, b: 15.2, kam: KD(560, 1080, 980, 1.05, 0.04),
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k);
      mutfakSahne(ctx, t, (kv, es, ko, t) => {
        kv.don = -0.3; kv.goz = { tip: 'acik', bak: [-0.6, 0.4] }; kv.elA = [-1.6, 2.4];
        es.don = 0.1; ko.don = -0.2;
        if (t > 13.0) { es.goz = { tip: 'acik', bak: [0.2, -0.9] }; ko.goz = { tip: 'acik', bak: [-0.4, -0.9] }; }
      });
      ctx.restore(); this.k = k;
    },
    arayuz(ctx, t) {
      rozet(ctx, 540, 250, 'KAHVE', '#8a5a3c', belir(t, 11.9) * (1 - gecis(t, 13.1, 13.4)), -3);
      const [x, y] = ekrana(this.k || { sx: 540, sy: 980, z: 1.05, hx: 560, hy: 1080 }, [MUT.tepsi[0], MUT.tepsi[1] - 120]);
      const al = belir(t, 13.6);
      if (al > 0.01) { ctx.save(); ctx.globalAlpha = al; ctx.translate(x, y + Math.sin(t * 3) * 10); ctx.fillStyle = '#ffd23f'; ctx.strokeStyle = KONTUR; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.moveTo(-26, -70); ctx.lineTo(26, -70); ctx.lineTo(26, -10); ctx.lineTo(50, -10); ctx.lineTo(0, 30); ctx.lineTo(-50, -10); ctx.lineTo(-26, -10); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
    },
  },

  // S5 — mutfak yakın: "Elini böyle uzattı. 'Tepsi düşecek!' diye bağırıyor." → eş parmak ucunda uzanır, tepsi sallanır
  {
    a: 15.2, b: 18.2, kam: KD(760, 900, 900, 1.3, 0.04),
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k);
      const r = mutfakSahne(ctx, t, (kv, es, ko, t) => {
        es.don = 0.15; es.goz = { tip: 'genis', bak: [0.3, -1] }; es.kas = { yuk: 0.9, kiz: 0 };
        kolProgrami(es, t, [[15.3, 18.6, null, [0.45, -2.25], null, -10, null, 'acik']]);
        es.y -= 0.12 * es.R * gecis(t, 15.4, 15.8);
        if (t > 16.5) es.agiz = { acik: 0.3, sekil: 'O', gulum: -0.2 };
        ko.goz = { tip: 'genis', bak: [-0.5, -0.8] };
      });
      ctx.restore(); this.k = k; this.es = r.es;
    },
    arayuz(ctx, t) {
      if (!this.es) return;
      const [hx, hy] = ekrana(this.k, kafaDunya(this.es, -0.9, 0.2));
      konusmaBalonu(ctx, 300, 520, 460, 200, hx, hy, belir(t, 16.55) * (1 - gecis(t, 17.9, 18.2)), c => yaziKonturlu(c, 'Tepsi düşecek!', 0, 0, 58, '#ffffff', 11));
    },
  },

  // S6 — mutfak: "Alamadı, tepsi düştü yere." → tepsi yavaşça düşer, herkes donar
  {
    a: 18.2, b: 20.4, kam: KD(560, 1080, 980, 1.05, 0.04),
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k);
      mutfakSahne(ctx, t, (kv, es, ko, t) => {
        for (const q of [kv, es, ko]) { korku(q, t, [0.2, 0.6]); }
        kv.don = 0.2; es.elA = [-1.5, 1.2]; es.elB = [1.5, 1.2]; es.elTipA = es.elTipB = 'acik';
      });
      ctx.restore(); this.k = k;
    },
    arayuz(ctx, t) { rozet(ctx, 540, 260, 'TANGIR!', '#8a8e98', belir(t, 19.2), 4); },
  },

  // S7 — mutfak: "Kayınvalidem tepsiye döndü, şöyle dedi: 'Aa, tepsiye bak! Atıverdi kendini yere.'"
  {
    a: 20.4, b: 24.5, kam: KD(470, 1040, 960, 1.15, 0.04),
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k);
      const r = mutfakSahne(ctx, t, (kv, es, ko, t) => {
        kv.don = 0.3; kv.goz = { tip: 'acik', bak: [0.7, 0.7] }; kv.kas = { yuk: 0.7, kiz: 0 };
        kolProgrami(kv, t, [[21.5, 24.8, null, [1.9, 2.6], null, 110, null, 'isaret']]);
        if (t > 22.2) kv.agiz = { acik: 0.25, sekil: 'O', gulum: 0.2 };
        kollarKavusuk(es); es.goz = { tip: 'yari', bak: [0.6, 0.6] }; es.agiz = { acik: 0, gulum: 0.4 };
        ko.goz = { tip: 'bezgin', bak: [-0.6, 0.3] }; ko.kas = { yuk: 0.8, kiz: 0 };
        kolProgrami(ko, t, [[22.8, 24.8, null, [0.8, -0.6], null, -30, null, 'acik']]);
      });
      ctx.restore(); this.k = k; this.kv = r.kv;
    },
    arayuz(ctx, t) {
      if (!this.kv) return;
      const [hx, hy] = ekrana(this.k, kafaDunya(this.kv, 0.9, -0.3));
      konusmaBalonu(ctx, 560, 470, 660, 270, hx, hy, belir(t, 22.25), c => {
        yaziKonturlu(c, 'Aa, tepsiye bak!', 0, -44, 56, '#ffffff', 11);
        yaziKonturlu(c, 'Atıverdi kendini yere.', 0, 36, 50, '#ffffff', 11);
      });
    },
  },

  // S8 — sahne: "Dedim, bu aileyle uğraşılmaz." → omuz silker
  sahneCekim(24.5, 29.6, KD(540, 940, 900, 1.25, 0.05), (p, t) => {
    kolProgrami(p, t, [[26.6, 29.9, [-1.95, 1.0], null, -45, null, 'acik']]);
    if (t > 27.6) { p.goz.tip = 'bezgin'; p.kas = { yuk: 0.8, kiz: 0 }; }
  }, (ctx, t) => rozet(ctx, 540, 250, 'BU AİLEYLE UĞRAŞILMAZ', '#c0444e', belir(t, 27.4), -3), SAHNE_RENK),
];
