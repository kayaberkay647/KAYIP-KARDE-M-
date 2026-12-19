// ANNEN ARIYORSA — çekim listesi: her çekim {a, b, kam, dunya(), arayuz()}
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
// ---------------------------------------------------------------- kişiler
// anne: sedirde, telefon kulağında (sağ elinde); ağzı kapalı, umutla bekler
function annePoz(t, x = 340) {
  const n = oturan(x, KYB.oturak, 94, t, 1.1);
  Object.assign(n, { agiz: { acik: 0, gulum: 0.45 }, goz: { tip: 'acik', bak: [-0.4, -0.1] }, kas: { yuk: 0.45, kiz: 0 }, don: 0.15 });
  n.elB = [0.9, -0.55]; n.elTipB = 'yumruk'; n.esyaB = cepTel;
  n.elA = [-0.55, 2.9]; n.elTipA = 'acik'; n.elAciA = derece(15);
  n.basEgim = 4 + Math.sin(t * 0.8) * 2;
  return n;
}
function koyCekim(a, b, kam, ayar, ek, aksam = 0.25) {
  return {
    a, b, kam,
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k); koyBahce(ctx, t, aksam);
      const n = annePoz(t); if (ayar) ayar(n, t);
      insanCiz(ctx, KARAKTER.anne, n, t); sedirOn(ctx);
      ctx.restore(); this.k = k; this.n = n;
    },
    arayuz: ek || (() => { }),
  };
}
// kulaktaki telefonun dünya konumu (cepTel, sağ el)
const kulakTel = p => [p.x + p.elB[0] * p.R, p.y + (p.elB[1] - 0.25) * p.R];
// oğul: masada oturur
function ogulMasada(t, x = 540) {
  const p = oturan(x, OFS.oturak, 100, t, 0.4);
  Object.assign(p, { agiz: { acik: 0, gulum: 0.1 }, goz: { tip: 'acik', bak: [-0.6, 0.3] }, kas: { yuk: 0.1, kiz: 0.3 }, don: -0.1 });
  p.elA = [-0.55, 2.68 + 0.05 * Math.max(0, Math.sin(t * 17))]; p.elB = [0.6, 2.68 + 0.05 * Math.max(0, Math.sin(t * 15 + 1))];
  p.elTipA = 'acik'; p.elTipB = 'acik'; p.elAciA = derece(-70); p.elAciB = derece(70);
  return p;
}
function ofisCekim(a, b, kam, ayar, ek, aksam = 0) {
  return {
    a, b, kam,
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k); ofisArka(ctx, t, aksam);
      const p = ogulMasada(t); const r = ayar ? ayar(p, t) || {} : {};
      insanCiz(ctx, KARAKTER.ogul, p, t); ofisMasa(ctx, t, aksam);
      if (!r.telYok) masaTelefon(ctx, 720, OFS.masa, t, r.calar, 1, r.ekran !== undefined ? r.ekran : 1);
      if (aksam > 0) { ctx.fillStyle = `rgba(20,24,60,${0.25 * aksam})`; ctx.fillRect(-900, -700, W + 1800, 3200); }
      ctx.restore(); this.k = k; this.p = p;
    },
    arayuz: ek || (() => { }),
  };
}

const CEKIMLER = [
  // S1 — köy: anne sedirde, telefonu kulağında bekler: "Annen arıyorsa aç,"
  koyCekim(0, 1.6, KD(380, 1200, 900, 1.05, 0.04), null, function (ctx, t) {
    const [x, y] = ekrana(this.k, kulakTel(this.n)); titresim(ctx, x + 10, y, t, 0.55);
  }),
  // S2 — ofis: oğul işe gömülmüş, masadaki telefon titrer ("ANNE arıyor"); bırakır, telefonu açar: "meşgulsen bile aç,"
  ofisCekim(1.6, 3.8, KD(600, 1150, 900, 1.1, 0.03), (p, t) => {
    const al = t > 3.15;
    if (t > 2.35) { p.goz = { tip: 'acik', bak: [0.8, 0.5] }; p.kas = { yuk: 0.4, kiz: 0 }; }
    kolProgrami(p, t, [[2.85, 3.3, null, [1.8, 2.75], null, 60, null, 'yumruk'], [3.2, 4.3, null, [0.9, -0.55], null, null, null, 'yumruk']]);
    if (al) { p.esyaB = cepTel; p.elTipB = 'yumruk'; p.goz = { tip: 'acik', bak: [0.2, 0] }; p.agiz = { acik: 0, gulum: 0.5 }; p.kas = { yuk: 0.35, kiz: 0 }; }
    return { calar: !al && t > 1.75, telYok: al };
  }, function (ctx, t) {
    aramaKarti(ctx, 900, 470, belir(t, 1.85) * 0.62, t, 3.35, t > 3.35 ? 1 : 0, 1 - aralik(t, 3.55, 3.8));
  }),
  // S3 — toplantı: telefon masada titrer; oğul özür dileyerek kalkar, telefonu açıp kapıdan çıkar: "toplantıdaysan çık, aç."
  {
    a: 3.8, b: 6.55, kam: KD(600, 1200, 940, 0.95, 0.03),
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k);
      toplantiOdasi(ctx, t, gecis(t, 5.7, 6.1));
      const kz = kisi => Object.assign(kisi, { agiz: { acik: 0, gulum: 0.15 } });
      const a = kz(oturan(200, TOP.oturak, 94, t, 2.1)), b = kz(oturan(880, TOP.oturak, 100, t, 0.8));
      a.goz = { tip: 'acik', bak: t > 4.4 ? [0.9, 0] : [-0.3, -0.2] }; a.don = 0.2; a.elA = [-0.6, 2.75]; a.elB = [0.6, 2.75];
      b.goz = { tip: 'acik', bak: t > 4.4 ? [-0.9, 0] : [-0.5, -0.2] }; b.don = -0.2; b.elA = [-0.6, 2.75]; b.elB = [0.6, 2.75];
      // oğul: kalkar (−0.9R), kapıya yürür
      const kalk = gecis(t, 5.0, 5.4), git = gecis(t, 5.45, 6.45);
      const p = oturan(kar(540, 1060, git), TOP.oturak, 100, t, 0.4); p.y -= 0.9 * p.R * kalk;
      if (git > 0) { p.bacak = { A: [-0.5, 5.55], B: [0.5, 5.55] }; yuru(p, t, 1.2, 1); }
      Object.assign(p, { agiz: { acik: 0, gulum: 0.1 }, goz: { tip: 'acik', bak: t > 3.95 ? [0.2, 0.8] : [-0.6, -0.2] }, kas: { yuk: 0.45, kiz: 0 }, don: git > 0 ? 0.4 : 0 });
      p.elA = [-0.6, 2.75]; p.elB = [0.6, 2.75];
      kolProgrami(p, t, [[4.5, 5.3, [-1.25, 0.15], null, -10, null, 'acik', null], [4.75, 5.35, null, [1.0, 2.6], null, 40, null, 'yumruk']]);
      if (t > 5.3) { p.elB = karN([1.0, 2.6], [0.9, -0.55], gecis(t, 5.3, 5.6)); p.elTipB = 'yumruk'; p.esyaB = cepTel; p.elAciB = undefined; }
      insanCiz(ctx, KARAKTER.meslektasK, a, t); insanCiz(ctx, KARAKTER.meslektasE, b, t);
      ctx.globalAlpha = 1 - aralik(t, 6.15, 6.5); insanCiz(ctx, KARAKTER.ogul, p, t); ctx.globalAlpha = 1;
      toplantiMasasi(ctx, t);
      if (t < 5.25) masaTelefon(ctx, 620, TOP.masa, t, t > 3.9, 0.9);
      ctx.restore(); this.k = k; this.p = p;
    },
    arayuz(ctx, t) {
      aramaKarti(ctx, 880, 330, belir(t, 4.0) * 0.48, t, 5.35, t > 5.35 ? 1 : 0, 1 - aralik(t, 5.6, 5.9));
    },
  },
  // S4 — anne yakın: düşünce balonunda üstü çizili soru işareti: "O seni bir şey sormak için aramıyor,"
  koyCekim(6.55, 9.12, KD(360, 1010, 800, 1.45, 0.04), (n, t) => {
    n.goz = { tip: t > 8.2 ? 'mutlu' : 'acik', bak: [-0.3, -0.2] }; n.agiz = { acik: 0, gulum: 0.7 };
  }, function (ctx, t) {
    const [x, y] = ekrana(this.k, kafaDunya(this.n, -1.4, -1.9));
    const s = belir(t, 7.0) * (1 - aralik(t, 8.8, 9.1));
    dusunceBulutu(ctx, x, y, 300, 230, ekrana(this.k, kafaDunya(this.n, -0.4, -1.0)), s, c => {
      yaziKonturlu(c, '?', 0, 4, 130, '#8ad0f0', 6);
      yasakIsareti(c, 0, 0, 74, belir(t, 7.6), 1);
    });
  }, 0.35),
  // S5 — bölünmüş ekran: üstte gözleri kapalı gülümseyen anne, altta koridorda telefondaki oğul; sesi ona akar: "sesini duymak için arıyor."
  {
    a: 9.12, b: 11.05,
    kamA: KD(360, 980, 470, 1.3, 0.03), kamB: KD(560, 960, 1160, 1.15, 0.03),
    dunya(ctx, t, L, u) {
      // üst panel
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 948); ctx.clip();
      const ka = this.kamA(u); kamera(ctx, ka); koyBahce(ctx, t, 0.45);
      const n = annePoz(t); n.goz = { tip: 'kapali' }; n.agiz = { acik: 0, gulum: 0.9 }; n.basEgim = 8;
      insanCiz(ctx, KARAKTER.anne, n, t); sedirOn(ctx);
      ctx.restore();
      // alt panel
      ctx.save(); ctx.beginPath(); ctx.rect(0, 960, W, H - 960); ctx.clip();
      const kb = this.kamB(u); kamera(ctx, kb); koridor(ctx, t);
      const p = kisi(560, OFS.zemin, 100, t, 0.4);
      Object.assign(p, { agiz: { acik: 0, gulum: 0.75 }, goz: { tip: 'acik', bak: [-0.3, -0.3] }, kas: { yuk: 0.4, kiz: 0 }, don: 0.1 });
      p.elB = [0.9, -0.55]; p.elTipB = 'yumruk'; p.esyaB = cepTel; p.elA = [-1.05, 3.25];
      insanCiz(ctx, KARAKTER.ogul, p, t);
      ctx.restore();
      ctx.fillStyle = '#fff6e8'; ctx.fillRect(0, 946, W, 16); ctx.strokeStyle = KONTUR; ctx.lineWidth = 5; ctx.strokeRect(-10, 946, W + 20, 16);
      this.ka = ka; this.kb = kb; this.n = n; this.p = p;
    },
    arayuz(ctx, t) {
      const [ax, ay] = ekrana(this.ka, kulakTel(this.n)), [bx, by] = ekrana(this.kb, kulakTel(this.p));
      sesDalgasi(ctx, bx + 20, by - 30, ax + 30, ay + 40, t, belir(t, 9.3) * 0.9, '#ffe7a0');
      const [hx, hy] = ekrana(this.ka, kafaDunya(this.n, 0.2, -1.2)); kalpler(ctx, hx, hy, t, 9.4, 0.9);
    },
  },
  // S6 — koridor: oğul telefonuna bir şey yazar; gönderince kâğıt uçak süzülerek çıkar: "Bunu annesini aramayan birine gönder."
  {
    a: 11.05, b: 14.36, kam: KD(560, 1080, 900, 1.3, 0.04),
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k); koridor(ctx, t);
      const p = kisi(560, OFS.zemin, 100, t, 0.4);
      Object.assign(p, { agiz: { acik: 0, gulum: 0.45 }, goz: { tip: 'acik', bak: [0.15, 0.85] }, kas: { yuk: 0.3, kiz: 0 }, don: 0, basEgim: 6 });
      const tik = Math.max(0, Math.sin(t * 11)) * (t < 13.6 ? 1 : 0);
      p.elB = [0.42, 1.75]; p.elTipB = 'acik'; p.elAciB = derece(-15); p.esyaB = elTelefon;
      p.elA = [-0.05, 1.5 + 0.08 * tik]; p.elTipA = 'isaret'; p.elAciA = derece(60);
      if (t > 13.75) { p.goz = { tip: 'acik', bak: [0.8, -0.6] }; p.agiz = { acik: 0, gulum: 0.8 }; p.basEgim = -4; }
      insanCiz(ctx, KARAKTER.ogul, p, t);
      ctx.restore(); this.k = k; this.p = p;
    },
    arayuz(ctx, t) {
      const R = this.p.R, [x0, y0] = ekrana(this.k, [this.p.x + 0.37 * R, this.p.y + 1.3 * R]);
      const u = aralik(t, 13.72, 14.4);
      if (u > 0) { const yu = yumusak(u); kagitUcak(ctx, kar(x0, 1180, yu), kar(y0, 150, yu) - 120 * Math.sin(yu * Math.PI), 1.1, -0.6, 1); }
    },
  },
  // S7 — gece ofis: oğul tek başına; masadaki telefon sessiz, ekranı karanlık: "Çünkü bir gün o numara hiç çalmayacak."
  ofisCekim(14.36, 17.52, KD(640, 1250, 980, 1.05, 0.1), (p, t) => {
    p.elA = [-0.55, 2.7]; p.elB = [0.6, 2.7];
    const bak = Math.max(gecis(t, 14.9, 15.2) * (1 - gecis(t, 15.9, 16.2)), gecis(t, 16.6, 16.9));
    p.goz = { tip: bak > 0.5 ? 'acik' : 'yari', bak: [kar(-0.6, 0.85, bak), kar(0.3, 0.6, bak)] };
    p.kas = { yuk: 0.7, kiz: 0 }; p.agiz = { acik: 0, gulum: -0.2 };
    return { calar: false, ekran: 0 };
  }, null, 1),
  // S8 — gece, pencere önü: oğul telefonu kulağında, gözleri kapalı; balonda annesinin gülümseyen yüzü: "Ve sen o sesi bir kere daha duymak için her şeyini verirsin."
  {
    a: 17.52, b: 24.0, kam: u => ({ hx: 540, hy: 1000, sx: 540, sy: 800, z: kar(1.25, 1.12, yumusak(u)) }),
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k); geceOda(ctx, t);
      const p = kisi(600, GCE.zemin, 100, t, 0.4);
      Object.assign(p, { agiz: { acik: 0, gulum: 0.15 }, goz: { tip: 'kapali' }, kas: { yuk: 0.75, kiz: 0 }, don: -0.1, basEgim: 7 });
      p.elB = [0.9, -0.55]; p.elTipB = 'yumruk'; p.esyaB = cepTel; p.elA = [-1.05, 3.25];
      kolProgrami(p, t, [[20.9, 24.0, [0.15, 1.35], null, 20, null, 'acik', null]]);
      insanCiz(ctx, KARAKTER.ogul, p, t);
      ctx.restore(); this.k = k; this.p = p;
    },
    arayuz(ctx, t) {
      const s = belir(t, 18.0, 0.6) * (1 - aralik(t, 23.3, 23.95));
      const [kx, ky] = ekrana(this.k, kafaDunya(this.p, -0.6, -1.0));
      dusunceBulutu(ctx, 330, 360, 480, 380, [kx, ky], s, c => {
        c.save(); c.beginPath(); c.arc(0, 0, 132, 0, Math.PI * 2); c.clip();
        c.scale(0.85, 0.85); c.translate(-372, -985);
        koyBahce(c, t, 0.3);
        const n = annePoz(t); n.goz = { tip: 'mutlu' }; n.agiz = { acik: 0, gulum: 0.95 };
        n.elB = [1.05 + 0.1 * Math.sin(t * 4), -0.75]; n.elTipB = 'acik'; n.esyaB = null; n.elAciB = derece(10);
        insanCiz(c, KARAKTER.anne, n, t);
        c.restore();
        c.beginPath(); c.arc(0, 0, 132, 0, Math.PI * 2); boya(c, null, KONTUR, 6);
      });
      const [tx, ty] = ekrana(this.k, kulakTel(this.p));
      sesDalgasi(ctx, tx + 10, ty - 10, 330, 520, t, s * 0.6, '#ffe7a0');
      const [gx, gy] = ekrana(this.k, kafaDunya(this.p, -0.32, -0.05));
      const du = aralik(t, 20.4, 22.2); damla(ctx, gx, gy + du * 90, 0.8, '#8fd3f4', Math.sin(du * Math.PI));
    },
  },
];
