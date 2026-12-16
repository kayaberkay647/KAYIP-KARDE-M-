// BENİM BABAM — çekim listesi: her çekim {a, b, kam, dunya(), arayuz()}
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

// ---------------------------------------------------------------- anlatıcı (sahnede deri koltukta): ses + pürüzsüz baş hareketi
function anlaticiPoz(t) {
  const i = kareNo(t), ag = sesAgiz(t);
  ag.gulum = 0.05 + YUZ.gul[i] * 0.3;
  const p = oturanC(SAHNE.x, SAHNE.oturak - 20, 125, t, 0);
  Object.assign(p, {
    basEgim: YUZ.egim[i] * 1.4, basY: YUZ.egik[i] + ag.acik * 0.02, don: YUZ.don[i] * 0.8 - 0.12, basX: YUZ.don[i] * 0.04,
    goz: { tip: 'acik', bak: [-0.3 + YUZ.don[i] * 0.3, 0] }, kas: { yuk: 0.15, kiz: 0.35 }, agiz: ag, kirp: YUZ.kirp[i] === '1',
  });
  return p;
}
function sahneCekim(a, b, kam, ayar, ek) {
  return {
    a, b, kam,
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k);
      sahne(ctx, t); derKoltukArka(ctx, SAHNE.x);
      const p = anlaticiPoz(t); if (ayar) ayar(p, t);
      insanCiz(ctx, KARAKTER.anlatici, p, t);
      derKoltukKol(ctx, SAHNE.x);
      ctx.restore(); this.k = k; this.p = p;
    },
    arayuz: ek || (() => { }),
  };
}
// ---------------------------------------------------------------- anıdaki aile
const SEDIR = { x0: 60, x1: 700, oturak: 1380 };
function aileSedirde(t, xs = [150, 310, 440, 570]) {
  const o = SEDIR.oturak - 20;
  const ana = oturanC(xs[0], o, 88, t, 0.4), c1 = oturanC(xs[1], o, 72, t, 1.1, 0.62), c2 = oturanC(xs[2], o, 70, t, 2.0, 0.6), c3 = oturanC(xs[3], o, 66, t, 2.9, 0.56);
  for (const p of [ana, c1, c2, c3]) { p.goz = { tip: 'mutlu' }; p.agiz = { acik: 0, gulum: 0.7 }; p.kas = { yuk: 0.5, kiz: 0 }; }
  return { ana, c1, c2, c3 };
}
function aileCiz(ctx, a, t) { insanCiz(ctx, KARAKTER.ana, a.ana, t); insanCiz(ctx, KARAKTER.cocuk1, a.c1, t); insanCiz(ctx, KARAKTER.cocuk2, a.c2, t); insanCiz(ctx, KARAKTER.cocuk3, a.c3, t); }
function babaPoz(x, t, faz = 0.7) {
  const p = kisi(x, EV.zemin, 90, t, faz);
  p.goz = { tip: 'acik', bak: [-0.8, 0.15] }; p.kas = { yuk: 0, kiz: 0.95 }; p.agiz = { acik: 0, gulum: -0.5 }; p.don = -0.2;
  return p;
}

// ---------------------------------------------------------------- çekimler
// kesmeler: 1.9, 5.6, 9.9, 15.6, 18.1, 23.0, 28.3 · süre 31.9 (+ kapanış kartı)
const CEKIMLER = [
  // S1 — sahne: "Benim babam mesela," + başlık kartı
  sahneCekim(0, 1.9, KD(540, 960, 940, 1.25, 0.04), (p, t) => {
    kolProgrami(p, t, [[0.1, 2.2, null, [1.6, 0.4], null, 20, null, 'acik']]);
  }, (ctx, t) => kart(ctx, 540, 220, 800, 150, '#8a6a48', 'BENİM BABAM', null, belir(t, 0.1), -2)),

  // S2 — anı: "benim babam evden içeriye girdiği an itibariyle hepimizin psikolojisi bozulurdu."
  // → sedirde gülüşen aile; kapı açılır, babanın sert silueti; herkes donar, PSİKOLOJİ ölçeri kırmızıya düşer
  {
    a: 1.9, b: 5.6, kam: KD(560, 1090, 980, 1.1, 0.04),
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k);
      const ac = gecis(t, 2.55, 3.0);
      eskiEv(ctx, t, ac);
      if (ac > 0.05) insanCiz(ctx, KARAKTER.baba, babaPoz(EV.kapi.x, t), t);
      kapiKanadi(ctx);
      sedir(ctx, SEDIR.x0, SEDIR.x1, SEDIR.oturak);
      const a = aileSedirde(t);
      if (t > 3.05) for (const p of Object.values(a)) korku(p, t);
      aileCiz(ctx, a, t);
      aniTonu(ctx);
      ctx.restore(); this.k = k; this.aile = a;
    },
    arayuz(ctx, t) {
      if (!this.aile) return;
      for (const p of [this.aile.ana, this.aile.c1, this.aile.c3]) { const [x, y] = ekrana(this.k, kafaDunya(p, 0.95, -0.4)); damla(ctx, x, y + aralik(t, 3.6, 4.6) * 14, 16, '#8fd3f4', belir(t, 3.55)); }
      olcerKart(ctx, 540, 330, 130, kar(0.12, 0.95, gecis(t, 4.3, 5.0)), 'PSİKOLOJİ', belir(t, 3.8), -3);
    },
  },

  // S3 — sahne: "Öyle bir adamdı. Hepimize sadece sıkıntı verdi." → SIKINTI
  sahneCekim(5.6, 9.9, KD(540, 1000, 960, 1.15, 0.04), (p, t) => {
    kolProgrami(p, t, [[6.0, 7.45, [-1.6, 0.15], null, -8, null, 'isaret'], [7.5, 9.9, [-1.95, 1.0], [1.95, 1.0], -45, 45, 'acik', 'acik']]);
    if (t > 7.5) { p.kas = { yuk: 0.8, kiz: 0 }; p.goz.tip = 'bezgin'; }
  }, (ctx, t) => rozet(ctx, 540, 260, 'SIKINTI', '#6a4a8a', belir(t, 8.6), -3)),

  // S4 — anı: "Kardeşlerimle ben, babam evimize girdiği anda anında kekeme olurduk ya. Böyle bir adamdı ya."
  // → çocuklar halıda oynarken kapı açılır; hazır ola geçerler, en büyüğü kekeleyerek "hoş geldin" der
  {
    a: 9.9, b: 15.6, kam: KD(580, 1090, 980, 1.1, 0.04),
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k);
      const ac = gecis(t, 11.85, 12.3);
      eskiEv(ctx, t, ac);
      if (ac > 0.05) insanCiz(ctx, KARAKTER.baba, babaPoz(EV.kapi.x, t), t);
      kapiKanadi(ctx);
      sedir(ctx, SEDIR.x0, SEDIR.x1, SEDIR.oturak);
      const don = gecis(t, 12.35, 12.6);
      const cs = [[KARAKTER.cocuk1, 290, 88, 0.62], [KARAKTER.cocuk2, 450, 86, 0.6], [KARAKTER.cocuk3, 610, 82, 0.56]].map(([K, x, R, c], n) => {
        const p = kisi(x, 1620, R, t, n * 0.9, c);
        p.goz = { tip: 'mutlu' }; p.agiz = { acik: 0.15, sekil: 'A', gulum: 0.9 }; p.kas = { yuk: 0.5, kiz: 0 };
        if (don < 0.5) { const f = Math.sin(t * 5 + n * 2); p.elA = [-1.6, 1.2 + 0.4 * f]; p.elB = [1.6, 1.2 - 0.4 * f]; p.elTipA = p.elTipB = 'acik'; p.basY = 0.04 * f; }
        else { korku(p, t, [0.8, 0]); p.elA = [-1.0, 3.35]; p.elB = [1.0, 3.35]; p.basY = -0.04; }
        return [K, p];
      });
      for (const [K, p] of cs) insanCiz(ctx, K, p, t);
      aniTonu(ctx);
      ctx.restore(); this.k = k; this.cs = cs;
    },
    arayuz(ctx, t) {
      if (!this.cs) return;
      const p = this.cs[0][1];
      for (const [, q] of this.cs) { const [x, y] = ekrana(this.k, kafaDunya(q, -0.95, -0.4)); damla(ctx, x, y + aralik(t, 12.7, 13.7) * 14, 16, '#8fd3f4', belir(t, 12.65)); }
      const [hx, hy] = ekrana(this.k, kafaDunya(p, 0.3, -1.0));
      konusmaBalonu(ctx, 470, 600, 600, 250, hx, hy, belir(t, 12.85), c => {
        yaziKonturlu(c, 'B-b-baba…', 0, -40, 66, '#ffffff', 11);
        yaziKonturlu(c, 'h-h-hoş geldin!', 0, 40, 60, '#ffffff', 11);
      });
      rozet(ctx, 540, 230, 'KEKEME', '#c0644e', belir(t, 13.3), -3);
    },
  },

  // S5 — sahne: "Bir de erkek adam kimseye bir şey sormaz." → işaret parmağı havada, kurumlu
  sahneCekim(15.6, 18.1, KD(540, 980, 960, 1.3, 0.04), (p, t) => {
    kolProgrami(p, t, [[15.9, 18.4, null, [1.6, 0.15], null, 8, null, 'isaret']]);
    p.goz.tip = 'yari'; p.basY -= 0.04; p.agiz.gulum = 0.35; p.kas = { yuk: 0.3, kiz: 0 };
  }, (ctx, t) => rozet(ctx, 540, 260, 'SORMAZ!', '#3e6fb0', belir(t, 16.7), -3)),

  // S6 — anı: "Benim babam rahmetli, bazen çıkardı giderdi, aylarca eve dönmezdi daha." → bavulunu alıp çıkar, takvim yaprakları döner
  {
    a: 18.1, b: 23.0, kam: KD(560, 1090, 980, 1.08, 0.04),
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k);
      const ac = gecis(t, 18.9, 19.3) * (1 - gecis(t, 20.2, 20.6));
      eskiEv(ctx, t, ac);
      takvim(ctx, 600, 400, ['OCAK', 'ŞUBAT', 'MART', 'NİSAN', 'MAYIS'], 4 * aralik(t, 20.9, 22.9));
      const yur = gecis(t, 19.0, 19.9);
      if (t < 20.25) {
        const b = babaPoz(kar(770, EV.kapi.x, yur), t, 0.3); b.esyaB = bavul; b.elB = [1.15, 3.1]; b.don = 0.35; b.goz.bak = [0.8, 0];
        if (t > 19.0 && t < 19.9) yuru(b, t, 1.2, 1);
        ctx.save(); ctx.globalAlpha = 1 - aralik(t, 19.9, 20.2); insanCiz(ctx, KARAKTER.baba, b, t); ctx.restore();
      }
      kapiKanadi(ctx);
      sedir(ctx, SEDIR.x0, SEDIR.x1, SEDIR.oturak);
      const a = aileSedirde(t);
      for (const p of Object.values(a)) { p.goz = { tip: t > 20.3 ? 'yari' : 'acik', bak: [0.9, 0] }; p.agiz = { acik: 0, gulum: t > 20.3 ? -0.2 : 0 }; p.kas = { yuk: 0.6, kiz: 0 }; }
      aileCiz(ctx, a, t);
      aniTonu(ctx);
      ctx.restore(); this.k = k;
    },
    arayuz(ctx, t) { rozet(ctx, 850, 300, 'AYLARCA', '#8a6a48', belir(t, 21.3), 4); },
  },

  // S7 — anı: "Anam ona tutup da 'Sen nereye gittin?' falan diyebilir misin ki erkek adama sen böyle bir şey?"
  // → baba bavuluyla döner; annenin aklından "Nereye gittin?" geçer, üstüne yasak işareti; gülümseyip çay uzatır
  {
    a: 23.0, b: 28.3, kam: KD(600, 1090, 980, 1.1, 0.04),
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k);
      const ac = gecis(t, 23.3, 23.7);
      eskiEv(ctx, t, ac);
      takvim(ctx, 600, 400, ['MAYIS'], 0);
      const gir = gecis(t, 23.8, 24.5);
      const b = babaPoz(kar(EV.kapi.x, 830, gir), t, 0.3); b.esyaA = bavul; b.elA = [-1.15, 3.1];
      if (t > 23.8 && t < 24.5) yuru(b, t, 1.2, 1);
      if (ac > 0.05) insanCiz(ctx, KARAKTER.baba, b, t);
      if (gir < 0.5) kapiKanadi(ctx); else { this_kapiKanat = { w: EV.kapi.w * (1 - 0.82 * ac) }; kapiKanadi(ctx); }
      sedir(ctx, SEDIR.x0, SEDIR.x1, SEDIR.oturak);
      const a = aileSedirde(t, [0, 150, 280, 400]);
      for (const p of [a.c1, a.c2, a.c3]) { p.goz = { tip: 'acik', bak: [0.9, 0] }; p.agiz = { acik: 0, gulum: 0.1 }; aileCizTek(ctx, p, t); }
      const m = kisi(560, 1640, 90, t, 0.5);
      m.don = 0.3; m.goz = { tip: t > 26.5 ? 'mutlu' : 'acik', bak: [0.8, -0.1] }; m.kas = { yuk: 0.7, kiz: 0 }; m.agiz = { acik: 0, gulum: t > 26.5 ? 0.6 : 0 };
      m.elA = [-0.35, 2.5]; m.elB = [0.35, 2.5]; m.elTipA = m.elTipB = 'yumruk';
      const uz = gecis(t, 26.9, 27.4); if (uz > 0) { m.elB = karN(m.elB, [1.9, 1.7], uz); m.esyaB = cayBardagi; }
      insanCiz(ctx, KARAKTER.ana, m, t);
      aniTonu(ctx);
      ctx.restore(); this.k = k; this.m = m;
    },
    arayuz(ctx, t) {
      if (!this.m) return;
      const [hx, hy] = ekrana(this.k, kafaDunya(this.m, 0, -1.1));
      const al = belir(t, 24.85) * (1 - gecis(t, 27.6, 28.0));
      dusunceBulutu(ctx, 360, 440, 420, 280, [hx, hy], al, c => { yaziKonturlu(c, 'Nereye', 0, -32, 62, '#ffffff', 11); yaziKonturlu(c, 'gittin?', 0, 36, 62, '#ffffff', 11); });
      yasakIsareti(ctx, 360, 440, 150, belir(t, 26.4) * (1 - gecis(t, 27.6, 28.0)), 0.9);
      const [dx, dy] = ekrana(this.k, kafaDunya(this.m, 0.95, -0.4)); damla(ctx, dx, dy + aralik(t, 26.6, 27.6) * 14, 18, '#8fd3f4', belir(t, 26.55));
    },
  },

  // S8 — sahne: "Bunların haline bak ulan, biraz yerinizi koruyun, koruyun." → seyirciye döner, parmak sallar
  sahneCekim(28.3, 31.9, u => { const f = yumusak(aralik(u, 0.05, 1)); return { hx: 540, hy: kar(1000, 960, f), sx: 540, sy: 960, z: kar(1.12, 1.3, f) }; }, (p, t) => {
    kolProgrami(p, t, [[28.4, 29.7, [-1.95, 1.0], [1.95, 1.0], -45, 45, 'acik', 'acik'], [29.7, 32.2, null, [1.6, 0.15], null, 8, null, 'isaret']]);
    if (t > 29.9) p.elAciB = derece(8 + 16 * Math.sin(t * 7));
    p.don = p.don * 0.4; p.goz.bak = [0, 0]; p.kas = { yuk: 0.2, kiz: 0.6 };
  }, (ctx, t) => rozet(ctx, 540, 260, 'YERİNİZİ KORUYUN', '#c0644e', belir(t, 30.3), -3)),
];
function aileCizTek(ctx, p, t) { const K = p.R === 72 ? KARAKTER.cocuk1 : p.R === 70 ? KARAKTER.cocuk2 : KARAKTER.cocuk3; insanCiz(ctx, K, p, t); }
