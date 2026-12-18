// İSTİHBARAT — çekim listesi: her çekim {a, b, kam, dunya(), arayuz()}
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
// Tek ses (erkek komedyen). Sahnede komedyenin ağzı kendi sesiyle oynar. Hikâyede anlatım dış sestir (ağızlar kapalı);
// alıntı sözlerde yalnız o sözü söyleyen erkek karakterin ağzı oynar: ben, şoför, albay, yolcu.
const SAHNE_RENK = ['#1e3e4a', '#2a5262', '#14303a'];       // koyu camgöbeği perde
const BEN = [[34.0, 35.76], [36.86, 37.54], [55.24, 59.76], [64.12, 67.88], [68.68, 70.36], [85.48, 89.42], [99.14, 100.9]];
const SOFOR = [[35.9, 36.54]];
const ALBAY = [[45.58, 46.24], [78.46, 78.78], [79.2, 84.9], [91.38, 92.54], [95.24, 98.68]];
const YOLCU = [[63.2, 63.98]];
const konusuyor = (t, L) => L.some(([a, b]) => t >= a - 0.1 && t <= b + 0.1);
KARAKTER.komedyenG = Object.assign({}, KARAKTER.komedyen, { gozluk: { w: 0.56, h: 0.4, kal: 0.06, renk: '#1a1a1e', dolgu: 'rgba(22,26,36,0.94)' } });
function cekim(a, b, kam, ciz, ek) {
  return {
    a, b, kam,
    dunya(ctx, t, L, u) { ctx.save(); const k = this.kam(u); kamera(ctx, k); this.o = ciz.call(this, ctx, t) || {}; ctx.restore(); this.k = k; },
    arayuz: ek || (() => { }),
  };
}
const kciz = (ctx, ad, p, t) => insanCiz(ctx, KARAKTER[ad], p, t);
// ayakta / oturan kişi: ağız yalnız kendi alıntı aralıklarında oynar
function ayakta(t, x, zemin, L, gulum = 0.2, faz = 0, yon = 0) {
  const i = kareNo(t), p = kisi(x, zemin, 100, t, faz);
  Object.assign(p, { don: 0.22 * yon, goz: { tip: 'acik', bak: [0.7 * yon, 0] }, kas: { yuk: 0.25, kiz: 0 }, agiz: alintiAgizL(t, L, { acik: 0, gulum }) });
  if (L.length && konusuyor(t, L)) p.basEgim = YUZ.egim[i];
  return p;
}
function oturanK(t, x, oturak, L, gulum = 0.2, faz = 0, yon = 0) {
  const i = kareNo(t), p = oturan(x, oturak, 100, t, faz);
  Object.assign(p, { don: 0.22 * yon, goz: { tip: 'acik', bak: [0.7 * yon, 0] }, kas: { yuk: 0.25, kiz: 0 }, agiz: alintiAgizL(t, L, { acik: 0, gulum }) });
  if (L.length && konusuyor(t, L)) p.basEgim = YUZ.egim[i];
  return p;
}
const terler = (ctx, k, p, t, alfa) => {
  if (alfa <= 0.01) return;
  for (const [sg, f] of [[-1, 0], [1, 0.5]]) { const u = (t * 0.7 + f) % 1; const [x, y] = ekrana(k, kafaDunya(p, sg * 0.95, -0.4 + u * 0.7)); damla(ctx, x, y, 26 * k.z, '#8fd3f4', alfa * Math.sin(u * Math.PI)); }
};
const sasirmaIsareti = (ctx, k, p, t0, t) => { const s = belir(t, t0); if (s > 0.01) { const [x, y] = ekrana(k, kafaDunya(p, 0.2, -2.05)); sfxYazi(ctx, '!', x, y, 110 * k.z, 0, s, STIL.sari); } };
// mesajlaşırken elde tutulan telefon (ekran ışığı yüze vurur)
const mesajTel = (ctx, el, R) => {
  ctx.save(); ctx.translate(el[0] - 0.25 * R, el[1] - 0.35 * R); ctx.rotate(-0.12); ctx.scale(1.35, 1.35);
  const g = ctx.createRadialGradient(0, -0.6 * R, 4, 0, -0.6 * R, 1.8 * R); g.addColorStop(0, 'rgba(170,215,255,0.32)'); g.addColorStop(1, 'rgba(170,215,255,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, -0.6 * R, 1.8 * R, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.roundRect(-0.24 * R, -0.4 * R, 0.48 * R, 0.8 * R, 0.08 * R); boya(ctx, '#2a2a30', KONTUR, LW * 0.7);
  ctx.fillStyle = '#d6ecff'; ctx.fillRect(-0.18 * R, -0.32 * R, 0.36 * R, 0.62 * R);
  ctx.fillStyle = '#7ab4e8'; ctx.beginPath(); ctx.roundRect(-0.14 * R, -0.26 * R, 0.2 * R, 0.08 * R, 0.03 * R); ctx.fill(); ctx.beginPath(); ctx.roundRect(-0.14 * R, -0.08 * R, 0.16 * R, 0.08 * R, 0.03 * R); ctx.fill();
  ctx.fillStyle = '#9ad48a'; ctx.beginPath(); ctx.roundRect(-0.02 * R, -0.17 * R, 0.16 * R, 0.08 * R, 0.03 * R); ctx.fill(); ctx.beginPath(); ctx.roundRect(0.0, 0.02 * R, 0.14 * R, 0.08 * R, 0.03 * R); ctx.fill();
  ctx.restore();
};
// şoför yanı konsol: takograf + vites kolu
const KNS = { x: 585, tk: 1230, vx: 620, vy: 1390 };
function konsol(ctx, t, kartDurum) {
  ctx.beginPath(); ctx.roundRect(KNS.x - 140, 1130, 280, 600, 30); boya(ctx, '#30343e', KONTUR, 7);
  ctx.save(); ctx.translate(KNS.x, KNS.tk); ctx.scale(0.9, 0.9); takograf(ctx, 0, 0, t, kartDurum); ctx.restore();
  vitesKolu(ctx, KNS.vx, KNS.vy);
}
// şoför: oturur, elleri direksiyonda
function soforPoz(t, faz = 0.3) {
  const p = oturanK(t, SFR.x, SFR.oturak, SOFOR, 0.2, faz, -0.3);
  p.elA = [-1.75, 2.35]; p.elB = [1.75, 2.35]; p.goz = { tip: 'acik', bak: [-0.2, 0.1] };
  return p;
}
const elDunyaA = (p, X, Y) => [(X - p.x) / p.R, (Y - p.y) / p.R];
// komedyen sahne çekimi (perde rengi sabit)
const sahne = (a, b, kam, ayar, ek) => sahneCekim(a, b, kam, ayar, ek, SAHNE_RENK);

// ---------------------------------------------------------------- çekimler
// kesmeler: 2.38 8.75 12.2 16.9 20.9 25.3 31.38 33.9 39.6 43.98 47.55 50.6 55.2 60 62.1 67.95 72.3 76.4 85.3 90 95 99.02 101 · süre 102.6
const CEKIMLER = [
  // S1 — sahne: "Bu istihbarat lafını dilime bir doladım," + başlık
  sahne(0, 2.38, KD(540, 940, 960, 1.25, 0.04), (p, t) => {
    kolProgrami(p, t, [[0.3, 2.3, [-1.5, 0.9], null, -30, null, 'acik']]);
  }, (ctx, t) => { kart(ctx, 540, 250, 640, 150, '#2a5262', 'İSTİHBARAT', null, belir(t, 0.15), -2); }),

  // S2 — mahalle: güneş gözlüklü "ben", bakkala ve komşuya "gizli görev" fısıldar; "başıma iş alacağım"
  cekim(2.38, 8.75, KD(540, 1150, 1000, 0.95, 0.03), function (ctx, t) {
    mahalle(ctx, t);
    const b = ayakta(t, 120, MAH.zemin, [], 0.3, 1.1, 0.6), k = ayakta(t, 960, MAH.zemin, [], 0.3, 2.3, -0.6);
    const yur = aralik(t, 2.4, 3.4), x = kar(1250, 560, yumusak(yur));
    const p = ayakta(t, x, MAH.zemin, [], 0.55, 0.4, -1);
    if (yur > 0 && yur < 1) yuru(p, t, 1.1, 0.7);
    const sola = t < 5.0;
    p.don = sola ? -0.25 : 0.25; p.goz = { tip: 'acik', bak: [sola ? -0.7 : 0.7, 0] }; p.kas = { yuk: 0.5, kiz: 0 };
    kolProgrami(p, t, [[3.4, 4.9, [-0.55, -0.6], null, -20, null, 'acik'], [5.2, 6.9, null, [0.55, -0.6], null, 20, null, 'acik']]);
    p.parilti = belir(t, 3.0) * (t < 7.2 ? 1 : 0);
    if (t > 3.4) { b.goz = { tip: 'genis', bak: [0.7, 0] }; b.kas = { yuk: 0.8, kiz: 0 }; b.agiz = { acik: 0.05, sekil: 'O', gulum: 0 }; }
    if (t > 5.4) { k.goz = { tip: 'genis', bak: [-0.7, 0] }; k.kas = { yuk: 0.8, kiz: 0 }; k.agiz = { acik: 0.05, sekil: 'O', gulum: 0 }; k.elB = [0.35, -0.2]; k.elTipB = 'acik'; }
    kciz(ctx, 'bakkal', b, t); kciz(ctx, 'komsu', k, t); kciz(ctx, 'komedyenG', p, t);
    return { p };
  }, function (ctx, t) {
    const [hx, hy] = ekrana(this.k, kafaDunya(this.o.p, t < 5.0 ? -0.9 : 0.9, -0.9));
    const s1 = belir(t, 3.0) * (1 - gecis(t, 4.9, 5.2)), s2 = belir(t, 5.4) * (1 - gecis(t, 6.8, 7.1));
    if (s1 > 0.01) konusmaBalonu(ctx, 300, 520, 430, 170, hx, hy, s1, c => yaziKonturlu(c, 'GİZLİ GÖREV!', 0, 4, 58, '#2a5262', 0));
    if (s2 > 0.01) konusmaBalonu(ctx, 780, 520, 430, 170, hx, hy, s2, c => yaziKonturlu(c, 'İSTİHBARAT!', 0, 4, 58, '#2a5262', 0));
    const [ux, uy] = ekrana(this.k, kafaDunya(this.o.p, 0, -2.3));
    uyariUcgen(ctx, ux, uy, 0.9, belir(t, 7.3));
  }),

  // S3 — gece yolu: "Bir gün İstanbul'a geliyoruz otobüste."
  cekim(8.75, 12.2, KD(540, 1080, 960, 0.85, 0.03), function (ctx, t) {
    const akis = (t - 8.75) * 420;
    geceDis(ctx, t, 0, akis);
    yolTabela(ctx, kar(1050, 640, aralik(t, 8.75, 12.2)), 1060, 'İSTANBUL', '#2e7d4f', 0.8 * belir(t, 10.2), true);
    const [x, y] = yolNokta(0, -60, 0);
    otobus(ctx, x, y + 70, 0.95, 0, t, 0, akis / 58);
  }),

  // S4 — sahne: "Pardon, bir su içeyim. İstanbul'a geliyoruz otobüste." + kahkaha
  sahne(12.2, 16.9, KD(540, 960, 960, 1.15, 0.03), (p, t) => {
    if (t < 13.5) { p.esyaA = suSiseEl; p.elTipA = 'yumruk'; }
    kolProgrami(p, t, [[12.2, 13.45, [-1.25, 0.55], null, 0, null, 'yumruk'], [13.4, 14.5, [-1.5, 0.9], null, -30, null, 'acik']]);
    if (t > 14.6) { p.goz = { tip: 'mutlu' }; p.agiz = { acik: 0, gulum: 0.9 }; }
  }),

  // S5 — yokuşta ağır ağır giden otobüs: "Otobüste bir sıkıntı var… Yavaş yavaş."
  cekim(16.9, 20.9, KD(540, 1080, 960, 0.85, 0.02), function (ctx, t) {
    const akis = (t - 16.9) * 55;
    geceDis(ctx, t, -7, akis);
    const [x, y] = yolNokta(-7, 0, 0);
    otobus(ctx, x, y + 2, 0.95, -7, t, 0, akis / 58);
  }, function (ctx, t) { rozet(ctx, 540, 360, 'YAVAŞ YAVAŞ…', '#2f8f9a', belir(t, 19.0), -3, 1.0); }),

  // S6 — rampa + tabela: "Çerkeş'in oralara bir yere geldik. Rampada otobüsü durdurdu şoför."
  cekim(20.9, 25.3, KD(540, 1080, 960, 0.85, 0.02), function (ctx, t) {
    const akis = 160 * gecis(t, 20.9, 24.3);
    geceDis(ctx, t, -12, akis);
    yolTabela(ctx, 200 - akis * 0.5, 1180, 'ÇERKEŞ', '#2e5aa0', 0.75 * belir(t, 21.3));
    const [x, y] = yolNokta(-12, 0, 0);
    otobus(ctx, x, y + 2, 0.95, -12, t, gecis(t, 23.6, 24.1), akis / 58);
  }, function (ctx, t) { rozet(ctx, 540, 360, 'RAMPA', '#c0505a', belir(t, 23.1), -3, 0.95); }),

  // S7 — şoför, rampada takograftan kartı değiştiriyor
  cekim(25.3, 31.38, KD(660, 1250, 980, 1.0, 0.03), function (ctx, t) {
    otobusIc(ctx, t);
    const kd = 1 - gecis(t, 25.9, 26.4) + gecis(t, 27.4, 27.9);
    konsol(ctx, t, kd);
    soforKoltuk(ctx);
    const p = soforPoz(t);
    const hedef = elDunyaA(p, KNS.x - 10, KNS.tk + 20), uzak = elDunyaA(p, KNS.x + 40, KNS.tk + 180);
    kolProgrami(p, t, [[25.5, 26.4, hedef, null, -70, null, 'yumruk'], [26.3, 27.4, uzak, null, -50, null, 'yumruk'], [27.3, 28.3, hedef, null, -70, null, 'yumruk']]);
    if (t > 26.35 && t < 27.45) p.esyaA = kartEl;
    if (t > 25.4 && t < 28.4) { p.goz = { tip: 'yari', bak: [-0.9, 0.4] }; p.don = -0.35; }
    kciz(ctx, 'sofor', p, t); soforOn(ctx, t);
    return { p };
  }, function (ctx, t) {
    const [x, y] = ekrana(this.k, [KNS.x, KNS.tk - 140]);
    rozet(ctx, x + 40, y - 40, 'TAKOGRAF', '#3e4656', belir(t, 25.8), -4, 0.85);
  }),

  // S8 — otobüs rampada geri geri kayar
  cekim(31.38, 33.9, KD(540, 1080, 960, 0.85, 0.02), function (ctx, t) {
    const akis = 160 - 170 * gecis(t, 31.5, 33.9);
    geceDis(ctx, t, -12, akis);
    yolTabela(ctx, 200 - akis * 0.5, 1180, 'ÇERKEŞ', '#2e5aa0', 0.75);
    const [x, y] = yolNokta(-12, 0, 0);
    otobus(ctx, x, y + 2, 0.95, -12, t, 0, akis / 58);
  }, function (ctx, t) { rozet(ctx, 540, 360, '◀ GERİ GERİ!', '#e5383b', belir(t, 31.8), -3, 1.0); }),

  // S9 — "Abi, otobüs geri geri gidiyor!" — "Ne diyorsun ya sen?" — "Vallahi abi!" — vitesi taktı
  cekim(33.9, 39.6, KD(560, 1250, 980, 0.92, 0.03), function (ctx, t) {
    otobusIc(ctx, t);
    const b = ayakta(t, 300, OTB.taban, BEN, -0.2, 0.5, 1);
    korku(b, t, [0.8, 0]);
    b.agiz = alintiAgizL(t, BEN, { acik: 0.05, sekil: 'O', gulum: -0.3 });
    kolProgrami(b, t, [[34.0, 35.8, [-1.5, 1.0], [1.6, 0.6], -40, 30, 'acik', 'isaret'], [36.8, 37.7, null, [0.35, 1.4], null, 0, null, 'acik']]);
    kciz(ctx, 'komedyen', b, t);
    konsol(ctx, t, 1);
    soforKoltuk(ctx);
    const p = soforPoz(t);
    if (t > 35.0) { p.don = -0.35; p.goz = { tip: 'yari', bak: [-0.9, 0] }; p.kas = { yuk: -0.3, kiz: 0.6 }; }
    kolProgrami(p, t, [[37.85, 38.8, elDunyaA(p, KNS.vx, KNS.vy - 10), null, -60, null, 'yumruk']]);
    kciz(ctx, 'sofor', p, t); soforOn(ctx, t);
    return { b, p };
  }),

  // S10 — gece 01:30: 3 numarada mesajlaşan "ben", 1 numarada yolcu, 2'de uyuyan biri
  cekim(39.6, 43.98, KD(520, 1150, 980, 0.9, 0.03), function (ctx, t) {
    otobusIc(ctx, t);
    for (const [x, no] of [[160, 1], [420, 2], [880, 3]]) koltukArka(ctx, x, no);
    const a = oturanK(t, 160, KLT.oturak, [], 0.1, 1.3); a.goz = { tip: 'yari', bak: [0, 0] };
    const u = oturanK(t, 420, KLT.oturak, [], 0.1, 2.1); u.goz = { tip: 'kapali' }; u.basEgim = 12; u.agiz = { acik: 0.04, sekil: 'O', gulum: 0 };
    const b = oturanK(t, 880, KLT.oturak, [], 0.5, 0.7);
    b.goz = { tip: 'acik', bak: [0, 0.9] }; b.basY = 0.06; b.elB = [0.5, 1.75]; b.elTipB = 'yumruk'; b.esyaB = mesajTel; b.elA = [-0.15, 1.9];
    kciz(ctx, 'albay', a, t); kciz(ctx, 'yolcu2', u, t); kciz(ctx, 'komedyen', b, t);
    for (const x of [160, 420, 880]) koltukOn(ctx, x);
    return { b };
  }, function (ctx, t) { saatKarti(ctx, 540, 300, '01:30', belir(t, 42.9)); }),

  // S11 — bir numaradaki bağırır: "Lan lan lan!"; "ben" başını kaldırır
  cekim(43.98, 47.55, KD(520, 1150, 980, 0.9, 0.03), function (ctx, t) {
    otobusIc(ctx, t);
    for (const [x, no] of [[160, 1], [420, 2], [880, 3]]) koltukArka(ctx, x, no);
    const a = oturanK(t, 160, KLT.oturak, ALBAY, 0.1, 1.3);
    if (t > 45.0) { korku(a, t, [0, 0]); a.agiz = alintiAgizL(t, ALBAY, { acik: 0.06, sekil: 'O', gulum: -0.3 }); }
    kolProgrami(a, t, [[45.3, 47.5, [-1.3, 0.5], null, -30, null, 'acik']]);
    const u = oturanK(t, 420, KLT.oturak, [], 0.1, 2.1); u.goz = { tip: 'kapali' }; u.basEgim = 12; u.agiz = { acik: 0.04, sekil: 'O', gulum: 0 };
    const b = oturanK(t, 880, KLT.oturak, [], 0.5, 0.7);
    b.elB = [0.5, 1.75]; b.elTipB = 'yumruk'; b.esyaB = mesajTel; b.elA = [-0.15, 1.9];
    if (t < 46.62) { b.goz = { tip: 'acik', bak: [0, 0.9] }; b.basY = 0.06; } else { korku(b, t, [0, 0]); }
    kciz(ctx, 'albay', a, t); kciz(ctx, 'yolcu2', u, t); kciz(ctx, 'komedyen', b, t);
    for (const x of [160, 420, 880]) koltukOn(ctx, x);
    return { a, b };
  }, function (ctx, t) { sasirmaIsareti(ctx, this.k, this.o.b, 46.7, t); }),

  // S12 — ön camdan: "Tırın kapağına yapışmışız usta! Girdik gireceğiz."
  cekim(47.55, 50.6, KD(540, 960, 960, 1.0, 0.02), function (ctx, t) {
    onCamGorunum(ctx, t, gecis(t, 47.55, 48.7));
  }, function (ctx, t) { rozet(ctx, 540, 420, 'TIR!', '#e5383b', belir(t, 47.8), -4, 1.1); }),

  // S13 — "Bende de panik atak var. Korktum. Anam!"
  cekim(50.6, 55.2, KD(860, 1130, 990, 1.3, 0.03), function (ctx, t) {
    otobusIc(ctx, t);
    for (const [x, no] of [[420, 2], [880, 3]]) koltukArka(ctx, x, no);
    const b = oturanK(t, 880, KLT.oturak, [], 0, 0.7);
    korku(b, t, [0, 0]);
    kolProgrami(b, t, [[50.7, 53.0, null, [0.35, 1.3], null, 0, null, 'acik'], [53.1, 55.2, [-0.95, -0.55], [0.95, -0.55], 30, -30, 'acik', 'acik']]);
    kciz(ctx, 'komedyen', b, t);
    for (const x of [420, 880]) koltukOn(ctx, x);
    return { b };
  }, function (ctx, t) {
    terler(ctx, this.k, this.o.b, t, belir(t, 51.2));
    rozet(ctx, 540, 330, 'PANİK ATAK', '#c0505a', belir(t, 50.9), -3, 1.0);
    panikKalp(ctx, 870, 560, t, belir(t, 51.3) * 0.9);
  }),

  // S14 — şoföre bağırır: "Bu kadar adamın hakkına nasıl girersin? Adi namussuz! Bırakın lan beni!"
  cekim(55.2, 60.0, KD(500, 1250, 980, 0.92, 0.03), function (ctx, t) {
    otobusIc(ctx, t);
    const y = ayakta(t, 80, OTB.taban, [], 0.1, 1.7, 1);
    y.goz = { tip: 'acik', bak: [0.8, 0] }; y.kas = { yuk: 0.6, kiz: 0 };
    kolProgrami(y, t, [[57.9, 60.0, null, [2.1, 1.7], null, -30, null, 'acik']]);
    kciz(ctx, 'yolcu1', y, t);
    const b = ayakta(t, 330, OTB.taban, BEN, -0.4, 0.5, 1);
    b.kas = { yuk: -0.5, kiz: 0.9 }; b.goz = { tip: 'acik', bak: [0.9, 0] };
    kolProgrami(b, t, [[55.3, 57.8, [-1.3, 1.2], [1.65, 0.5], -40, 20, 'acik', 'isaret'], [57.9, 59.8, [-1.3, 2.4], [1.7, 0.1], null, 30, 'yumruk', 'isaret']]);
    kciz(ctx, 'komedyen', b, t);
    konsol(ctx, t, 1);
    soforKoltuk(ctx);
    const p = soforPoz(t); korku(p, t, [-0.9, 0]); p.don = -0.3;
    kciz(ctx, 'sofor', p, t); soforOn(ctx, t);
    return { p };
  }, function (ctx, t) { terler(ctx, this.k, this.o.p, t, belir(t, 56.0)); }),

  // S15 — "Şoför kaçtı, kaçtı." — direksiyonun ardına sinen şoför
  cekim(60.0, 62.1, KD(760, 1150, 980, 1.3, 0.03), function (ctx, t) {
    otobusIc(ctx, t);
    konsol(ctx, t, 1);
    soforKoltuk(ctx);
    const p = soforPoz(t); korku(p, t, [-0.6, 0.2]);
    const sin = gecis(t, 60.1, 61.2); p.y += 70 * sin; p.elA = [-1.75, 2.35 - 0.7 * sin]; p.elB = [1.75, 2.35 - 0.7 * sin];
    kciz(ctx, 'sofor', p, t); soforOn(ctx, t);
    return { p };
  }, function (ctx, t) { terler(ctx, this.k, this.o.p, t, belir(t, 60.2)); }),

  // S16 — yolcular tutar: "Beyefendi, sakin olun." — "Lan bırakın, jandarma gelecek! Şikâyetçiyim!"
  cekim(62.1, 67.95, KD(540, 1250, 980, 0.95, 0.03), function (ctx, t) {
    otobusIc(ctx, t);
    const s = Math.sin(t * 2.2) * 10;
    const b = ayakta(t, 540 + s, OTB.taban, BEN, -0.4, 0.5, 0);
    b.kas = { yuk: -0.5, kiz: 0.9 };
    kolProgrami(b, t, [[62.2, 64.0, [-1.3, 2.4], [1.5, 1.6], null, null, 'yumruk', 'yumruk'], [64.1, 65.3, null, [1.45, -0.6], null, -10, null, 'isaret'], [65.3, 67.9, null, [0.4, 1.4], null, 0, null, 'acik']]);
    const y1 = ayakta(t, 250, OTB.taban, [], 0.1, 1.7, 1), y2 = ayakta(t, 830, OTB.taban, YOLCU, 0.1, 2.4, -1);
    y1.elB = elDunyaA(y1, 425 + s, 1270); y1.elTipB = 'acik'; y1.kas = { yuk: 0.6, kiz: 0 };
    y2.elA = elDunyaA(y2, 650 + s, 1220); y2.elTipA = 'acik'; y2.kas = { yuk: 0.6, kiz: 0 };
    kciz(ctx, 'komedyen', b, t); kciz(ctx, 'yolcu1', y1, t); kciz(ctx, 'yolcu2', y2, t);
    return { b };
  }),

  // S17 — "Bir daha çektiler. Lan bıraksanıza, ben jandarma istihbaratım!" — herkes donar
  cekim(67.95, 72.3, KD(540, 1200, 980, 1.08, 0.03), function (ctx, t) {
    otobusIc(ctx, t);
    const s = -18 * gecis(t, 67.98, 68.5) * (1 - gecis(t, 70.4, 71.0));
    const b = ayakta(t, 540 + s, OTB.taban, BEN, -0.4, 0.5, 0);
    b.kas = { yuk: -0.5, kiz: 0.9 };
    kolProgrami(b, t, [[68.6, 70.4, [-1.3, 2.4], [1.45, 0.3], null, 10, 'yumruk', 'yumruk'], [70.5, 72.3, null, [0.2, -0.45], null, 0, null, 'acik']]);
    if (t > 70.45) { korku(b, t, [0, 0]); b.agiz = { acik: 0, gulum: -0.2 }; }
    const y1 = ayakta(t, 250, OTB.taban, [], 0.1, 1.7, 1), y2 = ayakta(t, 830, OTB.taban, [], 0.1, 2.4, -1);
    y1.elB = elDunyaA(y1, 425 + s, 1270); y1.elTipB = 'acik'; y2.elA = elDunyaA(y2, 650 + s, 1220); y2.elTipA = 'acik';
    if (t > 69.7) { for (const y of [y1, y2]) korku(y, t, [y === y1 ? 0.8 : -0.8, 0]); }
    kciz(ctx, 'komedyen', b, t); kciz(ctx, 'yolcu1', y1, t); kciz(ctx, 'yolcu2', y2, t);
    return { y1, y2 };
  }, function (ctx, t) { sasirmaIsareti(ctx, this.k, this.o.y1, 69.7, t); sasirmaIsareti(ctx, this.k, this.o.y2, 69.85, t); }),

  // S18 — sahne: "Ağzımdan çıktı. Geri de alamıyorum." + kahkaha
  sahne(72.3, 76.4, KD(540, 960, 960, 1.15, 0.03), (p, t) => {
    kolProgrami(p, t, [[72.4, 73.3, [-0.25, -0.45], null, 20, null, 'acik'], [73.4, 74.5, [-1.6, 0.8], null, -40, null, 'acik']]);
    if (t > 74.6) { p.goz = { tip: 'mutlu' }; p.agiz = { acik: 0, gulum: 0.9 }; }
  }),

  // S19 — bir numaradaki köşeye çeker: "Evladım, şimdi jandarma gelirse… dilekçe milekçe… İstersen bin gidelim."
  cekim(76.4, 85.3, KD(560, 1250, 990, 0.95, 0.03), function (ctx, t) {
    otobusIc(ctx, t); onKapi(ctx);
    const cek = gecis(t, 76.6, 78.0);
    const b = ayakta(t, kar(930, 800, cek), OTB.taban, [], -0.2, 0.5, -1);
    b.kas = { yuk: 0.2, kiz: 0.5 }; b.goz = { tip: 'acik', bak: [-0.8, 0] };
    if (cek > 0 && cek < 1) yuru(b, t, 1.0, 0.5);
    const a = ayakta(t, 450, OTB.taban, ALBAY, 0.2, 1.3, 1);
    a.goz = { tip: 'acik', bak: [0.8, 0] };
    a.elB = elDunyaA(a, kar(930, 800, cek) - 110, 1240); a.elTipB = 'acik';
    if (t > 78.3) kolProgrami(a, t, [[78.3, 85.3, null, [1.2, 2.6], null, 0, null, 'yumruk'], [79.1, 81.6, [-1.35, 1.3], null, -40, null, 'acik'], [81.6, 83.5, [-1.5, 0.9], null, -60, null, 'acik'], [83.6, 85.2, [-1.6, 1.8], null, -100, null, 'acik']]);
    kciz(ctx, 'albay', a, t); kciz(ctx, 'komedyen', b, t);
  }, function (ctx, t) { dilekceKagit(ctx, 300, 470, 0.8, belir(t, 81.8) * (1 - gecis(t, 83.4, 83.7)), -8); }),

  // S20 — "Hayır, ben şikâyetçiyim! Bu namussuz bunun hesabını verecek!"
  cekim(85.3, 90.0, KD(690, 1230, 990, 1.1, 0.03), function (ctx, t) {
    otobusIc(ctx, t); onKapi(ctx);
    const a = ayakta(t, 450, OTB.taban, [], 0.1, 1.3, 1); a.goz = { tip: 'acik', bak: [0.8, 0] }; a.kas = { yuk: 0.1, kiz: 0.3 };
    const b = ayakta(t, 800, OTB.taban, BEN, -0.3, 0.5, -1);
    b.kas = { yuk: -0.4, kiz: 0.9 };
    kolProgrami(b, t, [[85.4, 87.3, [-1.6, 2.2], [1.6, 2.2], 0, 0, 'yumruk', 'yumruk'], [87.4, 89.6, null, [1.6, 0.4], null, 20, null, 'isaret']]);
    kciz(ctx, 'albay', a, t); kciz(ctx, 'komedyen', b, t);
  }, function (ctx, t) { rozet(ctx, 600, 330, 'ŞİKÂYETÇİYİM!', '#c0505a', belir(t, 85.9), -3, 0.95); }),

  // S21 — kimliği çıkarır: "Oğlum, ben jandarma albayıyım."
  cekim(90.0, 95.0, KD(610, 1250, 990, 1.0, 0.03), function (ctx, t) {
    otobusIc(ctx, t); onKapi(ctx);
    const a = ayakta(t, 450, OTB.taban, ALBAY, 0.3, 1.3, 1); a.goz = { tip: 'acik', bak: [0.8, 0] };
    kolProgrami(a, t, [[90.3, 95.0, null, [1.25, 0.55], null, 0, null, 'yumruk']]);
    if (t > 90.6) a.esyaB = kimlikEl;
    const b = ayakta(t, 800, OTB.taban, [], -0.2, 0.5, -1); b.kas = { yuk: -0.3, kiz: 0.7 };
    if (t > 91.7) { korku(b, t, [-0.8, 0.2]); b.elA = [-1.0, 3.35]; b.elB = [1.0, 3.35]; }
    kciz(ctx, 'albay', a, t); kciz(ctx, 'komedyen', b, t);
    return { b };
  }, function (ctx, t) {
    kimlikKarti(ctx, 540, 420, 1.0, belir(t, 90.9), -3);
    terler(ctx, this.k, this.o.b, t, belir(t, 92.0));
  }),

  // S22 — "İstihbarat 'istihbaratım' diye bağırmaz. Bak, başına iş alacaksın."
  cekim(95.0, 99.02, KD(520, 1150, 1000, 1.25, 0.03), function (ctx, t) {
    otobusIc(ctx, t); onKapi(ctx);
    const a = ayakta(t, 450, OTB.taban, ALBAY, 0.2, 1.3, 1); a.goz = { tip: 'acik', bak: [0.8, 0] }; a.kas = { yuk: 0.1, kiz: 0.4 };
    kolProgrami(a, t, [[95.3, 97.4, null, [1.1, -0.5], null, -10, null, 'isaret'], [97.5, 99.0, null, [1.9, 0.6], null, -30, null, 'acik']]);
    const b = ayakta(t, 800, OTB.taban, [], -0.3, 0.5, -1); korku(b, t, [-0.8, 0]); b.agiz = { acik: 0, gulum: -0.3 };
    kciz(ctx, 'albay', a, t); kciz(ctx, 'komedyen', b, t);
    return { a };
  }, function (ctx, t) {
    const s = belir(t, 96.4);
    if (s > 0.01) {
      const [hx, hy] = ekrana(this.k, kafaDunya(this.o.a, 0.9, -0.9));
      konusmaBalonu(ctx, 560, 470, 520, 180, hx, hy, s, c => { yaziKonturlu(c, 'İSTİHBARATIM!', 0, 4, 56, '#2a5262', 0); yasakIsareti(c, 0, 0, 120, 1, 0.85); });
    }
  }),

  // S23 — "Ha, tamam o zaman abi… bin gidelim."
  cekim(99.02, 101.0, KD(780, 1150, 1000, 1.25, 0.03), function (ctx, t) {
    otobusIc(ctx, t); onKapi(ctx);
    const a = ayakta(t, 450, OTB.taban, [], 0.3, 1.3, 1); a.goz = { tip: 'acik', bak: [0.8, 0] };
    const b = ayakta(t, 800, OTB.taban, BEN, 0.7, 0.5, -1);
    b.kas = { yuk: 0.5, kiz: 0 }; b.goz = { tip: 'acik', bak: [-0.8, 0] };
    kolProgrami(b, t, [[99.1, 101.0, null, [0.95, -1.05], null, -30, null, 'acik'], [100.3, 101.0, [-1.6, 0.9], null, -60, null, 'acik']]);
    if (t > 100.8) b.goz = { tip: 'mutlu' };
    kciz(ctx, 'albay', a, t); kciz(ctx, 'komedyen', b, t);
  }),

  // S24 — sahne: kahkaha
  sahne(101.0, 102.6, KD(540, 960, 960, 1.15, 0.03), (p, t) => {
    p.goz = { tip: 'mutlu' }; p.agiz = { acik: 0, gulum: 0.9 }; p.elA = [-1.2, 2.2];
  }),
];
