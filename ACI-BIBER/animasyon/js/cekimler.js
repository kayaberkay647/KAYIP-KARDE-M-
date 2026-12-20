// ACI BİBER — çekim listesi: her çekim {a, b, kam, dunya(), arayuz()}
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
// Tek erkek anlatıcı. Anlatıcının ağzı kendi sözlerinde, garsonların ağzı kendi sözlerinde oynar; anlatımda ağızlar kapalı.
const ANL_S = [[11.2, 13.95], [16.52, 17.6], [19.24, 20.46], [53.48, 55.1], [71.32, 73.3], [73.68, 74.8]];
const G1_S = [[14.26, 16.0], [17.92, 18.75], [55.34, 56.6], [60.52, 60.78], [66.28, 69.98]];
const G2_S = [[61.78, 63.6]];
const agizL = (t, L, kapali) => L.some(([a, b]) => t >= a && t <= b) ? sesAgiz(t, 1.1) : Object.assign({}, kapali);
const yuzHareket = (p, t, k = 0.9) => { const i = kareNo(t); p.basEgim = YUZ.egim[i] * k; p.basY = YUZ.egik[i] * k; p.kirp = YUZ.kirp[i] === '1'; };
function balon(ctx, k, kaynak, dx, dy, olcek, icerik, w = 520, h = 190) {
  if (olcek <= 0.01) return;
  const [x, y] = ekrana(k, kaynak);
  konusmaBalonu(ctx, x + dx, y + dy, w, h, x + dx * 0.25, y + dy * 0.25, olcek, icerik);
}
const yazi = (metin, renk = '#2e2420', boy = 54) => c => yaziKonturlu(c, metin, 0, 4, boy, renk, 0);
// kızarma: ilk biberden sonra yüz kızarır, sudan sonra geçer
const kizarma = t => Math.min(0.55 * yumusak(aralik(t, 29.4, 31.5)) + 0.35 * yumusak(aralik(t, 40.2, 42.0)), 1) * (1 - 0.7 * yumusak(aralik(t, 76.0, 79.0)));
const anlK = t => { const u = kizarma(t); return u < 0.01 ? KARAKTER.anlatici : Object.assign({}, KARAKTER.anlatici, { deri: hexKar('#e8b48e', '#ec7a62', u * 0.75), deriKoyu: hexKar('#d29a74', '#c85a46', u * 0.75), burun: hexKar('#dea482', '#d8302a', u), yanak: hexKar('#ea8c78', '#d8302a', u) }); };

const AX = 420, GX = 860;
function anlPoz(t) {
  const p = oturan(AX, LKN.oturak, 92, t, 0.4);
  Object.assign(p, { agiz: agizL(t, ANL_S, { acik: 0, gulum: 0.15 }), goz: { tip: 'acik', bak: [0.6, 0] }, kas: { yuk: 0.3, kiz: 0 }, don: 0.2 });
  yuzHareket(p, t); p.elA = [-0.85, 1.9]; p.elB = [0.85, 1.9]; p.elTipA = p.elTipB = 'acik';
  if (kizarma(t) > 0.3) p.kizar = true;
  return p;
}
function garsonPoz(K, x, t, L, faz = 1.1) {
  const p = kisi(x, LKN.zemin, 94, t, faz);
  Object.assign(p, { agiz: agizL(t, L, { acik: 0, gulum: 0.1 }), goz: { tip: 'acik', bak: [-0.7, 0.15] }, kas: { yuk: 0.1, kiz: 0.2 }, don: -0.25 });
  return p;
}
// o: {g1: x|fonk, g2: x|fonk, masa(t)}; ayar(a, g1, g2, t)
function lokantaCekim(a, b, kam, o, ayar, ek) {
  return {
    a, b, kam,
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k); lokanta(ctx, t);
      const m = anlPoz(t);
      const x1 = typeof o.g1 === 'function' ? o.g1(t) : o.g1, x2 = typeof o.g2 === 'function' ? o.g2(t) : o.g2;
      const g = x1 !== undefined ? garsonPoz(KARAKTER.garson, x1, t, G1_S) : null;
      const h = x2 !== undefined ? garsonPoz(KARAKTER.garson2, x2, t, G2_S, 2.3) : null;
      if (ayar) ayar(m, g, h, t);
      lSandalye(ctx, AX);
      if (h) insanCiz(ctx, KARAKTER.garson2, h, t);
      if (g) insanCiz(ctx, KARAKTER.garson, g, t);
      insanCiz(ctx, anlK(t), m, t);
      lMasa(ctx, t, o.masa ? o.masa(t) : { biber: 3, yesil: 1 });
      ctx.restore(); this.k = k; this.m = m; this.g = g; this.h = h;
    },
    arayuz: ek || (() => { }),
  };
}
const kizgin = p => { p.kas = { yuk: -0.5, kiz: 1 }; };
const yemeEl = (p, t, a, b) => { kolProgrami(p, t, [[a, b, null, [0.4, -0.55], null, -20, null, 'yumruk']]); if (t > a + 0.15 && t < b - 0.35) p.esyaB = eldeBiber1; };
const isaret = (a, b) => [a, b, null, [1.6, 0.4], null, 60, null, 'isaret'];

// ---------------------------------------------------------------- çekimler
// kesmeler: 5.3 7.8 11.1 14.2 16.4 21.0 26.8 29.9 35.2 39.9 44.4 53.4 59.2 64.6 71.3 · süre 80.5
const CEKIMLER = [
  // S1 — "Çorba geldi. Adana'da yeşillik bol gelir yemeğin yanında." (garson çorbayı bırakır)
  lokantaCekim(0, 5.3, KD(540, 1190, 950, 1.02, 0.03), { g1: t => kar(1180, GX, yumusak(aralik(t, 0.2, 2.0))), masa: t => ({ corba: t > 2.2, biber: 3, yesil: belir(t, 3.0, 0.8) }) }, (m, g, h, t) => {
    if (t < 2.0) { yuru(g, t, 1.6, 1 - aralik(t, 1.7, 2.0)); g.elA = [-1.2, 1.6]; g.elTipA = 'acik'; g.esyaA = (ctx, el, R) => corbaKase(ctx, el[0], el[1] + 0.05 * R, R / 100, t); }
    m.goz = { tip: 'acik', bak: [0.5, 0.3] }; m.agiz.gulum = 0.5;
  }, (ctx, t) => kart(ctx, 540, 250, 620, 150, '#2f7a52', 'ACI BİBER', null, belir(t, 0.15), -2)),
  // S2 — "Hatta yemeği bile unuturlar bazen." (yeşillik yığını büyür)
  lokantaCekim(5.3, 7.8, KD(330, 1310, 970, 1.80, 0.03), { masa: t => ({ biber: 3, yesil: 1 + 1.3 * yumusak(aralik(t, 5.5, 7.4)) }) }, (m, g, h, t) => { m.goz = { tip: 'genis', bak: [-0.3, 0.6] }; }),
  // S3 — "Çorbanın yanına sadece 3 tane biber koymuş adam. Ben de bunu yadırgadım."
  lokantaCekim(7.8, 11.1, KD(520, 1300, 970, 1.64, 0.03), { masa: t => ({ biber: 3, yesil: 1 }) }, (m, g, h, t) => {
    m.goz = { tip: t > 10.1 ? 'yari' : 'acik', bak: [0.5, 0.7] }; if (t > 10.1) m.kas = { yuk: -0.3, kiz: 0.5 };
  }, function (ctx, t) {
    [8.75, 8.95, 9.1].forEach((t0, k) => { const [x, y] = ekrana(this.k, [560 + k * 40, LKN.masa - 110 - k * 30]); ctx.save(); ctx.globalAlpha = 1 - gecis(t, 10.6, 11.0); daire(ctx, x, y, 34 * belir(t, t0), '#e0443a', 6); if (t > t0 + 0.1) yaziKonturlu(ctx, String(k + 1), x, y + 3, 44 * belir(t, t0), '#ffffff', 5); ctx.restore(); });
  }),
  // S4 — anlatıcı: "Abi, ben bu biberleri severim. Bana biraz daha getirir misin?"
  lokantaCekim(11.1, 14.2, KD(620, 1170, 960, 1.27, 0.03), { g1: GX }, (m, g, h, t) => {
    kolProgrami(m, t, [isaret(11.3, 13.9)]); m.goz = { tip: 'acik', bak: [0.8, -0.1] }; m.agiz.gulum = 0.5;
  }),
  // S5 — garson: "Sen önce bunları ye, getiririm."
  lokantaCekim(14.2, 16.4, KD(760, 1110, 970, 1.54, 0.03), { g1: GX }, (m, g, h, t) => {
    kolProgrami(g, t, [[14.3, 16.3, [-1.7, 0.9], null, -60, null, 'isaret']]); g.goz = { tip: 'yari', bak: [-0.8, 0.3] }; g.kas = { yuk: -0.2, kiz: 0.6 };
  }),
  // S6 — "Abi, ben yerim, sen getir." · "Hayır, önce bunları ye." · "İyi, iyiyim de getir."
  lokantaCekim(16.4, 21.0, KD(640, 1160, 960, 1.22, 0.03), { g1: GX }, (m, g, h, t) => {
    kolProgrami(m, t, [[16.5, 17.7, null, [1.5, 0.6], null, 30, null, 'acik'], isaret(19.2, 20.6)]);
    kolProgrami(g, t, [[17.8, 18.9, [-1.7, 0.9], null, -60, null, 'isaret']]);
    if (t > 17.8) { kizgin(g); } if (t > 19.0) kizgin(m);
    m.goz = { tip: 'acik', bak: [0.8, -0.1] };
  }),
  // S7 — "İki Adanalı deli gibi yükseliyor birbirine." (aralarında şimşekler)
  lokantaCekim(21.0, 26.8, KD(640, 1140, 960, 1.33, 0.03), { g1: 800 }, (m, g, h, t) => {
    kizgin(m); kizgin(g); m.goz = { tip: 'yari', bak: [0.9, -0.2] }; g.goz = { tip: 'yari', bak: [-0.9, 0.2] };
    const yuk = yumusak(aralik(t, 21.6, 23.6)); m.y -= 18 * yuk; m.egim = 4 * yuk; g.egim = -4 * yuk;
    g.elA = [-0.6, 2.2]; g.elB = [0.6, 2.2]; g.elTipA = g.elTipB = 'yumruk';
  }, function (ctx, t) {
    const [x1, y1] = ekrana(this.k, kafaDunya(this.m, 0.9, 0)), [x2, y2] = ekrana(this.k, kafaDunya(this.g, -0.9, 0));
    const a = belir(t, 22.0) * (1 - gecis(t, 26.2, 26.8));
    ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = '#f6d04a'; ctx.lineWidth = 12; ctx.lineJoin = 'round';
    const n = 6; ctx.beginPath(); for (let k = 0; k <= n; k++) { const u = k / n, j = (k % 2 ? 1 : -1) * 22 * Math.sin(t * 6 + k); k ? ctx.lineTo(kar(x1, x2, u), kar(y1, y2, u) + j) : ctx.moveTo(x1, y1); } ctx.stroke();
    ctx.restore();
  }),
  // S8 — "Başımda duruyor." · "Hemen ağzıma attım."
  lokantaCekim(26.8, 29.9, KD(600, 1150, 970, 1.27, 0.03), { g1: 780 }, (m, g, h, t) => {
    g.elA = [-0.5, 2.0]; g.elB = [0.5, 2.0]; g.goz = { tip: 'yari', bak: [-0.8, 0.4] }; g.kas = { yuk: -0.2, kiz: 0.5 };
    yemeEl(m, t, 28.6, 29.9); m.goz = { tip: t > 29.4 ? 'kapali' : 'acik', bak: [0.5, 0.4] };
    if (t > 29.3) m.agiz = { acik: 0.22 * Math.abs(Math.sin(t * 9)), gulum: -0.1 };
  }, null),
  // S9 — "Bu acı değil. Bu başka bir aşama. Bu level atlamış yani." (gösterge kırmızıya)
  lokantaCekim(29.9, 35.2, KD(420, 1110, 1120, 1.59, 0.03), { masa: () => ({ biber: 2, yesil: 1 }) }, (m, g, h, t) => {
    m.goz = { tip: 'genis', bak: [0, 0.05] }; m.kas = { yuk: 0.9, kiz: 0 }; m.agiz = { acik: 0.1, sekil: 'O', gulum: -0.4 }; m.don = 0;
    m.basX = 0.03 * Math.sin(t * 7) * aralik(t, 30.2, 31.0);
  }, function (ctx, t) {
    aciOlcer(ctx, 540, 330, 1.0, 0.25 + 0.55 * yumusak(aralik(t, 30.3, 31.4)) + 0.3 * yumusak(aralik(t, 33.0, 33.8)), t > 33.4 ? 'LEVEL ATLADI!' : 'ACI', belir(t, 30.1));
    const [x, y] = ekrana(this.k, kafaDunya(this.m, 1.05, 0.1)); kulakDuman(ctx, x, y, 1, t, belir(t, 31.5) * 0.8);
    const [x2] = ekrana(this.k, kafaDunya(this.m, -1.05, 0.1)); kulakDuman(ctx, x2, y, -1, t, belir(t, 31.5) * 0.8);
  }),
  // S10 — "Gözümden yaş fışkırdı. Adama da artistlik yaptık." (gözyaşı içinde başparmak yukarı gülümser)
  lokantaCekim(35.2, 39.9, KD(600, 1150, 970, 1.27, 0.03), { g1: 820, masa: () => ({ biber: 2, yesil: 1 }) }, (m, g, h, t) => {
    m.goz = { tip: 'kapali' }; m.kas = { yuk: 0.7, kiz: 0 }; m.agiz = { acik: 0, gulum: t > 36.5 ? 0.9 : -0.3 };
    kolProgrami(m, t, [[36.6, 39.9, null, [1.5, 0.3], null, 0, null, 'bas']]);
    g.goz = { tip: 'yari', bak: [-0.8, 0.3] }; g.elA = [-0.5, 2.0]; g.elB = [0.5, 2.0];
  }, function (ctx, t) { const [x, y] = ekrana(this.k, kafaDunya(this.m, 0, 0.05)); gozYasi(ctx, x, y, this.m.R * this.k.z, t, belir(t, 35.3)); }),
  // S11 — "İkinciyi attım. Burnum kıpkırmızı oldu. Kulaklarım bir tarafa gitti."
  lokantaCekim(39.9, 44.4, KD(420, 1120, 1070, 1.59, 0.03), { masa: () => ({ biber: 1, yesil: 1 }) }, (m, g, h, t) => {
    yemeEl(m, t, 39.9, 40.9); m.don = 0;
    m.goz = { tip: t > 40.8 ? 'genis' : 'acik', bak: [0, 0.05] }; m.kas = { yuk: 0.9, kiz: 0 }; m.agiz = { acik: 0.08, sekil: 'O', gulum: -0.4 };
    m.basEgim = (m.basEgim || 0) + 5 * Math.sin(t * 3) * aralik(t, 42.2, 42.8);
  }, function (ctx, t) {
    const [x, y] = ekrana(this.k, kafaDunya(this.m, 0, 0)), R = this.m.R * this.k.z;
    kulakDuman(ctx, x + 1.05 * R, y, 1, t, belir(t, 41.2)); kulakDuman(ctx, x - 1.05 * R, y, -1, t, belir(t, 41.2));
    const [nx, ny] = ekrana(this.k, kafaDunya(this.m, 0.02, 0.36)); isilti(ctx, nx + 40, ny - 30, 40, belir(t, 41.4) * (0.6 + 0.4 * Math.sin(t * 4)));
  }),
  // S12 — "Ben artık ben değilim. Yüzümdeki bütün organlar bağımsızlığını ilan etti… Kaçan kaçana yüzümden."
  lokantaCekim(44.4, 53.4, KD(420, 1110, 1120, 1.59, 0.025), { masa: () => ({ biber: 1, yesil: 1 }) }, (m, g, h, t) => {
    m.don = 0; m.goz = { tip: 'genis', bak: [0, 0.1] }; m.kas = { yuk: 0.9, kiz: 0 }; m.agiz = { acik: 0.1, sekil: 'O', gulum: -0.5 };
    m.basEgim = (m.basEgim || 0) + 3 * Math.sin(t * 5);
  }, function (ctx, t) {
    const [x, y] = ekrana(this.k, kafaDunya(this.m, 0, 0.1));
    const L = [['burun', 46.9, -1, 0.3], ['goz', 47.6, 1, -0.2], ['kulak', 48.3, -1, -0.5], ['goz', 50.9, 1, 0.5], ['kulak', 51.8, 1, -0.6], ['burun', 52.3, -1, 0.7]];
    for (const [tip, t0, sg, dy] of L) { const u = aralik(t, t0, t0 + 2.2); if (u <= 0 || u >= 1) continue; kacanOrgan(ctx, x + sg * (120 + 460 * u), y + dy * 200 + 40 * u, tip, 1.3, t, Math.min(1, 4 * u) * (1 - aralik(u, 0.8, 1))); }
    rozet(ctx, 540, 330, 'BAĞIMSIZLIK!', '#e0443a', belir(t, 47.4) * (1 - gecis(t, 50.0, 50.5)), -3, 1.1);
  }),
  // S13 — "Abi, ben tıkandım, getirme." · "Yok, getireceğim. Ye. Bunu da ye." (garson tabak dolusu biberle gelir)
  lokantaCekim(53.4, 59.2, KD(620, 1160, 960, 1.22, 0.03), { g1: GX, masa: t => ({ biber: t > 56.2 ? 6 : 0, biberZ: [56.1, 56.2, 56.3, 56.4, 56.5, 56.6], yesil: 1 }) }, (m, g, h, t) => {
    kolProgrami(m, t, [[53.5, 55.2, [-1.4, 0.7], [1.4, 0.7], -30, 30, 'acik', 'acik']]); m.goz = { tip: 'acik', bak: [0.8, -0.1] }; m.kas = { yuk: 0.8, kiz: 0 };
    kolProgrami(g, t, [[55.2, 56.4, [-2.4, 1.2], null, 0, null, 'acik']]); if (t > 55.2 && t < 56.1) g.esyaA = eldeBiberTabak(6);
    if (t > 56.4) { g.goz = { tip: 'yari', bak: [-0.8, 0.4] }; g.elA = [-0.5, 2.0]; g.elB = [0.5, 2.0]; }
    if (t > 56.6) { m.goz = { tip: 'genis', bak: [0.3, 0.6] }; }
  }),
  // S14 — "Ben öksürmeye başladım." · "Ye." · Öbür garson: "Ne yapıyorsun? Adam boğuluyor! Su versene!"
  lokantaCekim(59.2, 64.6, KD(660, 1150, 960, 1.11, 0.03), { g1: 780, g2: t => kar(1260, 1000, yumusak(aralik(t, 60.8, 62.0))), masa: () => ({ biber: 5, yesil: 1 }) }, (m, g, h, t) => {
    const oks = aralik(t, 59.3, 61.0) > 0 && t < 64.0; m.goz = { tip: 'kapali' }; m.kas = { yuk: 0.8, kiz: 0 };
    m.agiz = { acik: oks ? 0.25 + 0.15 * Math.sin(t * 12) : 0, sekil: 'O', gulum: -0.4 }; m.basY = 0.06 * Math.abs(Math.sin(t * 6)) * (oks ? 1 : 0);
    kolProgrami(m, t, [[59.3, 64.6, null, [0.35, -0.35], null, 0, null, 'yumruk']]);
    kolProgrami(g, t, [[60.4, 60.9, [-1.6, 0.9], null, -60, null, 'isaret']]);
    if (t < 62.0) yuru(h, t, 1.6, 1 - aralik(t, 61.7, 62.0));
    h.goz = { tip: 'genis', bak: [-0.8, 0.1] }; kolProgrami(h, t, [[62.0, 64.6, [-1.5, 0.8], null, -30, null, 'acik']]);
  }),
  // S15 — garson öbürünü iter: "Sanki biz yeşillikten yokmuşuz gibi bize trip atıyor!"
  lokantaCekim(64.6, 71.3, KD(720, 1140, 960, 1.22, 0.03), { g1: 780, g2: t => kar(1000, 1110, yumusak(aralik(t, 65.1, 65.8))), masa: () => ({ biber: 5, yesil: 1 }) }, (m, g, h, t) => {
    kolProgrami(g, t, [[64.7, 65.9, null, [1.9, 1.2], null, 0, null, 'acik']]);
    h.egim = -6 * yumusak(aralik(t, 65.1, 65.5)) * (1 - aralik(t, 66.2, 67.0)); h.goz = { tip: 'genis', bak: [-0.8, 0] };
    kizgin(g); g.goz = { tip: 'yari', bak: t > 66.0 ? [-0.8, 0.2] : [0.8, 0] };
    kolProgrami(g, t, [[66.3, 70.0, [-1.6, 0.9], null, -60, null, 'isaret']]);
    m.goz = { tip: 'genis', bak: [0.8, -0.2] }; m.kas = { yuk: 0.8, kiz: 0 }; m.agiz = { acik: 0, gulum: -0.3 };
  }),
  // S16 — "Ya kardeşim, kavgaya çekmeyin ya. Abi, ben de Adanalıyım!" … "Yoksa adam beni acı biberle öldürüyordu." (su içer)
  lokantaCekim(71.3, 80.5, KD(660, 1160, 960, 1.14, 0.03), { g1: 790, g2: t => kar(1110, 1300, yumusak(aralik(t, 75.8, 77.4))), masa: t => ({ biber: 5, yesil: 1, su: t < 75.6 }) }, (m, g, h, t) => {
    kolProgrami(m, t, [[71.4, 73.3, [-1.4, 0.7], [1.4, 0.7], -30, 30, 'acik', 'acik'], [73.6, 75.0, null, [0.3, 1.0], null, 0, null, 'acik']]);
    m.goz = { tip: 'acik', bak: [0.8, -0.1] }; m.kas = { yuk: 0.7, kiz: 0 };
    const iyi = gecis(t, 74.8, 75.4); g.kas = { yuk: kar(-0.5, 0.5, iyi), kiz: kar(1, 0, iyi) }; g.agiz.gulum = kar(-0.2, 0.8, iyi); g.goz = { tip: iyi > 0.5 ? 'mutlu' : 'yari', bak: [-0.8, 0.2] };
    if (iyi > 0.5) kolProgrami(g, t, [[75.0, 80.5, [-1.6, 0.4], null, 0, null, 'bas']]);
    if (t > 75.8) { yuru(h, t, 1.6, 1); h.don = 0.4; }
    kolProgrami(m, t, [[75.6, 80.5, null, [0.4, -0.5], null, 0, null, 'yumruk']]); if (t > 75.8) { m.esyaB = eldeSu; m.goz = { tip: 'kapali' }; m.agiz = { acik: 0, gulum: 0.3 }; }
  }),
];
