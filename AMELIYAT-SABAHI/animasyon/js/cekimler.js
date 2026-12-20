// AMELİYAT SABAHI — çekim listesi: her çekim {a, b, kam, dunya(), arayuz()}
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
// Tek erkek anlatıcı. Anlatıcı masada konuşurken ağzı oynar; hikâyede gencin ve hasta bakıcının ağzı yalnız kendi sözlerinde oynar, annenin sözü balonda.
// Çıplaklık yok: genç hasta önlüğüyle, sedyede çarşafın altında; lavman yalnız ima edilir (dev "biberon", "DAN!" yazısı, sallanan WC kapısı).
const BAK_S = [[7.1, 7.6], [8.5, 9.55], [19.25, 19.95], [31.0, 31.8], [32.05, 33.3], [59.45, 60.35], [60.6, 61.7]];
const GENC_S = [[29.45, 30.6], [33.35, 34.65], [35.1, 36.0], [45.3, 47.1]];
const agizL = (t, L, kapali) => L.some(([a, b]) => t >= a && t <= b) ? sesAgiz(t, 1.1) : Object.assign({}, kapali);
const yuzHareket = (p, t, k = 0.8) => { const i = kareNo(t); p.basEgim = YUZ.egim[i] * k; p.basY = YUZ.egik[i] * k; p.kirp = YUZ.kirp[i] === '1'; };
function sahne(a, b, kam, ciz, ek) {
  return { a, b, kam, dunya(ctx, t, L, u) { ctx.save(); const k = this.kam(u); kamera(ctx, k); this.k = k; ciz.call(this, ctx, t); ctx.restore(); }, arayuz: ek || (() => { }) };
}
function balon(ctx, k, kaynak, dx, dy, olcek, icerik, w = 520, h = 170) { if (olcek <= 0.01) return; const [x, y] = ekrana(k, kaynak); konusmaBalonu(ctx, x + dx, y + dy, w, h, x + dx * 0.25, y + dy * 0.25, olcek, icerik); }
const ter = (ctx, k, p, t, t0) => { const [x, y] = ekrana(k, kafaDunya(p, 0.95, -0.4)); damla(ctx, x, y + 26 * ((t * 0.8) % 1), 24 * k.z, '#8fd3f4', belir(t, t0)); };
// ---------------------------------------------------------------- anlatıcı masada (konuşurken eller anlatır)
const JEST = [[[-1.5, 1.3], [1.5, 1.3], -25, 25, 'acik', 'acik'], [[-0.9, 2.5], [1.3, 0.4], 0, 40, 'yumruk', 'isaret'], [[-1.4, 1.0], [0.9, 2.5], -40, 0, 'acik', 'yumruk'], [[-0.5, 1.9], [0.5, 1.9], -10, 10, 'acik', 'acik']];
function anlaticiCiz(ctx, t, o = {}) {
  anlaticiOdasi(ctx, t);
  const p = oturan(540, MASA.oturak, 112, t, 0);
  Object.assign(p, { agiz: sesAgiz(t, 1.1), goz: { tip: 'acik', bak: [0, 0.05] }, kas: { yuk: 0.45, kiz: 0 } });
  yuzHareket(p, t, 0.9);
  p.elA = [-0.9, 2.55]; p.elB = [0.9, 2.55]; p.elTipA = p.elTipB = 'yumruk';
  const n = Math.floor(t / 2.0), j = JEST[n % JEST.length], u = (t % 2.0) / 2.0, g = Math.min(gecis(u, 0, 0.18), 1 - gecis(u, 0.82, 1));
  p.elA = karN(p.elA, j[0], g); p.elB = karN(p.elB, j[1], g); if (g > 0.5) { p.elAciA = derece(j[2]); p.elAciB = derece(j[3]); p.elTipA = j[4]; p.elTipB = j[5]; }
  if (o.ayar) o.ayar(p, t);
  insanCiz(ctx, KARAKTER.anlatici, p, t); masaOn(ctx);
  this.anl = p;
}
const anlaticiCekim = (a, b, kam, o, ek) => sahne(a, b, kam, function (ctx, t) { anlaticiCiz.call(this, ctx, t, o); }, ek);
const KAM_A = KD(540, 1150, 1000, 1.0, 0.03), KAM_AY = KD(540, 1060, 950, 1.32, 0.03);
// ---------------------------------------------------------------- genç sedyede/yatakta yatar (çarşaf altında)
function yatanGenc(ctx, t, o = {}) {
  const c = kisi(0, 0, 82, t, 0.4); c.x = 0; c.y = 0; c.bacak = null; c.basEgim = 0;
  Object.assign(c, { goz: o.goz || { tip: 'acik', bak: [0.2, -0.6] }, kas: { yuk: 0.5, kiz: 0 }, agiz: agizL(t, GENC_S, { acik: 0, gulum: -0.1 }), elA: [-0.3, 2.2], elB: [0.3, 2.2] });
  if (o.ayar) o.ayar(c, t);
  sedye(ctx, 140, 1330, 780, c2 => { c2.save(); c2.translate(345, 1285); c2.rotate(derece(-78)); insanCiz(c2, KARAKTER.genc, c, t); c2.restore(); }, o.carsaf);
  this.genc = c;
  return c;
}
const gencBas = k => ekrana(k, [300, 1180]);   // yatan gencin kafası (ekran)
function bakiciCiz(ctx, t, x, zemin, R, o = {}) {
  const b = kisi(x, zemin, R, t, 1.2);
  Object.assign(b, { agiz: agizL(t, BAK_S, { acik: 0, gulum: -0.2 }), goz: { tip: 'yari', bak: [-0.7, 0] }, kas: { yuk: -0.5, kiz: 0.9 } }); b.don = -0.3;
  b.elA = [-0.6, 2.4]; b.elB = [0.6, 2.4]; b.elTipA = b.elTipB = 'yumruk';
  if (o.ayar) o.ayar(b, t);
  insanCiz(ctx, KARAKTER.bakici, b, t);
  this.bak = b; return b;
}
function gencAyakta(ctx, t, x, zemin, o = {}) {
  const g = kisi(x, zemin, 92, t, 0.4);
  Object.assign(g, { agiz: agizL(t, GENC_S, { acik: 0, gulum: -0.2 }), goz: { tip: 'acik', bak: [0.7, 0] }, kas: { yuk: 0.6, kiz: 0 } }); g.don = 0.3;
  g.elA = [-0.9, 3.0]; g.elB = [0.9, 3.0]; g.elTipA = g.elTipB = 'acik';
  if (o.ayar) o.ayar(g, t);
  insanCiz(ctx, KARAKTER.genc, g, t);
  this.genc = g; return g;
}
const sarilir = g => { g.elA = [0.45, 1.5]; g.elB = [-0.45, 1.5]; g.elTipA = g.elTipB = 'acik'; };
const dua = g => { g.elA = [-0.2, 1.3]; g.elB = [0.2, 1.3]; g.elTipA = g.elTipB = 'acik'; g.elAciA = derece(-20); g.elAciB = derece(20); };

// ---------------------------------------------------------------- çekimler
const CEKIMLER = [
  // S1 — gece, hasta odası: "Ulan yatıyoz gece, 5'te uyandırdılar bizi. 9'da 10'da ameliyatım var."
  sahne(0, 4.1, KD(540, 1250, 1000, 1.0, 0.03), function (ctx, t) { hastaOdasi(ctx, t, 0); yatanGenc.call(this, ctx, t, { goz: t < 1.6 ? { tip: 'kapali' } : { tip: 'genis', bak: [0.4, -0.6] } }); },
    (ctx, t) => { saatKart(ctx, 540, 330, 1, '05:00', belir(t, 1.1) * (1 - gecis(t, 2.6, 2.9)), -3); rozet(ctx, 540, 330, 'AMELİYAT: 09:00', '#3f8f8a', belir(t, 2.8), 2, 1.05); }),
  // S2 — kapıda hasta bakıcı: "Bir tane hasta bakıcı. Kirli sakallı, garip bir tip. 'Hasta bizle gelecek' dedi."
  sahne(4.1, 9.85, KD(640, 1250, 1000, 1.0, 0.03), function (ctx, t) {
    hastaOdasi(ctx, t, gecis(t, 4.2, 5.0)); yatanGenc.call(this, ctx, t, { goz: { tip: 'genis', bak: [0.9, -0.3] } });
    if (t > 4.6) bakiciCiz.call(this, ctx, t, 970, 1610, 100, { ayar: b => { b.esyaB = eldeFener; b.elB = [1.0, 1.6]; } });
  }, (ctx, t) => rozet(ctx, 600, 330, 'KİRLİ SAKALLI, GARİP BİR TİP', '#5a4a3a', belir(t, 5.5) * (1 - gecis(t, 9.4, 9.7)), -2, 0.85)),
  // S3 — annesi: "Annem yanımda kalıyordu işte." · "Tamam, götürün."
  sahne(9.85, 13.16, KD(640, 1250, 1000, 1.0, 0.03), function (ctx, t) {
    hastaOdasi(ctx, t, 0); yatanGenc.call(this, ctx, t, { goz: { tip: 'acik', bak: [0.9, -0.2] } });
    const a = oturan(960, 1420, 92, t, 1.6); Object.assign(a, { agiz: { acik: 0, gulum: 0.2 }, goz: { tip: 'yari', bak: [-0.7, 0] }, kas: { yuk: 0.2, kiz: 0 } }); a.don = -0.3; a.elA = [-0.6, 2.2]; a.elB = [0.6, 2.2]; a.elTipA = a.elTipB = 'acik';
    if (t > 11.6) a.basY = 0.06 * Math.max(0, Math.sin((t - 11.6) * 7));
    ctx.beginPath(); ctx.roundRect(820, 1300, 300, 300, 30); boya(ctx, '#6a8a9a', KONTUR, 6);
    insanCiz(ctx, KARAKTER.anne, a, t); this.anne = a;
  }, function (ctx, t) { balon(ctx, this.k, kafaDunya(this.anne, -0.4, -1.1), -260, -230, belir(t, 11.6) * (1 - gecis(t, 13.0, 13.16)), c => yaziKonturlu(c, 'Tamam, götürün.', 0, 12, 58, '#2e2420', 0), 520, 150); }),
  // S4 — karanlık oda: "Abi beni karanlık bir odaya soktu lavuk. Cam raflar var, bilmem neler var."
  sahne(13.16, 18.36, KD(540, 1250, 1000, 1.0, 0.04), function (ctx, t) {
    karanlikOda(ctx, t);
    gencAyakta.call(this, ctx, t, kar(1250, 470, gecis(t, 13.3, 14.8)), 1640, { ayar: (g, t) => { if (t < 14.8) yuru(g, t, 1.6, 1); g.don = -0.2; const y = Math.sin((t - 15.9) * 1.6); g.goz = { tip: 'genis', bak: [t > 15.9 ? 0.9 * y : -0.6, -0.3] }; g.kas = { yuk: 0.8, kiz: 0 }; } });
    if (t > 14.0) bakiciCiz.call(this, ctx, t, kar(1400, 830, gecis(t, 14.0, 15.4)), 1640, 100, { ayar: (b, t) => { if (t < 15.4) yuru(b, t, 1.4, 1); } });
  }),
  // S5 — "Bana dedi ki: 'Soyun.' Sabahın 5'inde ne olabilir ***? Bu karanlık suratlı adam beni sabahın 5'inde niye soyuyor abi?"
  sahne(18.36, 26.6, KD(620, 1150, 1000, 1.15, 0.05), function (ctx, t) {
    karanlikOda(ctx, t);
    gencAyakta.call(this, ctx, t, 470, 1640, { ayar: (g, t) => { g.don = 0.3; if (t > 19.9) { sarilir(g); g.goz = { tip: 'genis', bak: [0.8, 0] }; g.kas = { yuk: 0.95, kiz: 0 }; g.agiz = { acik: 0.1, sekil: 'O', gulum: -0.5 }; } } });
    bakiciCiz.call(this, ctx, t, 830, 1640, 100, { ayar: (b, t) => { kolProgrami(b, t, [[19.2, 20.4, [-1.6, 0.9], null, -40, null, 'isaret']]); } });
  }, function (ctx, t) { ter(ctx, this.k, this.genc, t, 20.5); rozet(ctx, 600, 330, 'SOYUN!', '#3f8f8a', belir(t, 19.3) * (1 - gecis(t, 21.6, 21.9)), -3, 1.1); }),
  // S6 — anlatıcı: "Abi lise 2'deyim daha ya. Niye soyuyorsun beni?"
  anlaticiCekim(26.6, 29.4, KAM_AY, {}),
  // S7 — "'Abi, pardon?' dedim. 'Soyun' dedi, 'şuraya uzan.' 'Hasbinallah' diyorum, 'hasbinallah' diyorum."
  sahne(29.4, 36.55, KD(620, 1180, 1000, 1.08, 0.04), function (ctx, t) {
    karanlikOda(ctx, t);
    gencAyakta.call(this, ctx, t, 470, 1640, { ayar: (g, t) => { g.don = 0.3; g.kas = { yuk: 0.9, kiz: 0 }; if (t < 30.7) kolProgrami(g, t, [[29.4, 30.7, null, [1.3, 1.1], null, 20, null, 'acik']]); if (t > 33.3) { dua(g); g.goz = { tip: 'kapali' }; } } });
    bakiciCiz.call(this, ctx, t, 830, 1640, 100, { ayar: (b, t) => { kolProgrami(b, t, [[32.0, 34.0, [-1.8, 1.6], null, -10, null, 'isaret']]); } });
  }),
  // S8 — anlatıcı: "Soyunmalı uzanmalı bir şeyler var. 'Soyun' dedi, 'yüzükoyun uzan' dedi şuraya. Yüzükoyun bir de, 'uzan' diyor abi."
  anlaticiCekim(36.55, 44.4, KAM_A, {}, (ctx, t) => rozet(ctx, 540, 330, 'YÜZÜKOYUN!', '#3f8f8a', belir(t, 40.9), -3, 1.05)),
  // S9 — "Uzandım. 'Abi' dedim, 'artık ne olacaksa olsun.'" (sedyede, çarşaf altında)
  sahne(44.4, 47.16, KD(560, 1220, 1000, 1.0, 0.03), function (ctx, t) {
    karanlikOda(ctx, t);
    bakiciCiz.call(this, ctx, t, 960, 1640, 100, { ayar: b => { b.goz = { tip: 'yari', bak: [-0.8, 0.3] }; } });
    yatanGenc.call(this, ctx, t, { goz: t > 46.2 ? { tip: 'kapali' } : { tip: 'acik', bak: [0, -0.6] }, ayar: c => { c.kas = { yuk: 0.8, kiz: 0 }; } });
  }),
  // S10 — "O camlı dolaptan bir tane büyük, hani devasa bebek biberonu gibi bir şey çıkardı."
  sahne(47.16, 54.0, KD(600, 1200, 1000, 1.0, 0.03), function (ctx, t) {
    karanlikOda(ctx, t);
    bakiciCiz.call(this, ctx, t, 920, 1640, 100, { ayar: (b, t) => {
      b.don = 0.3; b.goz = { tip: 'yari', bak: [0.6, -0.4] };
      if (t > 48.2) kolProgrami(b, t, [[48.2, 50.4, null, [1.3, -0.2], null, 0, null, 'yumruk']]);
      if (t > 50.4) { b.don = -0.3; b.elB = [1.45, 0.5]; b.elTipB = 'yumruk'; b.esyaB = eldeBiberon; b.goz = { tip: 'yari', bak: [-0.8, 0.3] }; }
    } });
    yatanGenc.call(this, ctx, t, { goz: t > 51.0 ? { tip: 'genis', bak: [0.8, -0.6] } : { tip: 'acik', bak: [0.6, -0.6] }, ayar: (c, t) => { if (t > 51.0) c.kas = { yuk: 1, kiz: 0 }; } });
  }, (ctx, t) => rozet(ctx, 540, 330, 'DEV BİR BİBERON?!', '#e8823a', belir(t, 51.3), -3, 1.0)),
  // S11 — "Abi o biberonu lavuk bana 'DAN!' diye bir saplarsın sen. O sabunlu suymuş."
  sahne(54.0, 59.45, KD(420, 1180, 960, 1.6, 0.03), function (ctx, t) {
    karanlikOda(ctx, t);
    yatanGenc.call(this, ctx, t, { goz: t > 55.8 ? { tip: 'genis', bak: [0, -0.9] } : { tip: 'acik', bak: [0.6, -0.6] }, ayar: (c, t) => { c.kas = { yuk: 1, kiz: 0 }; if (t > 55.8) c.agiz = { acik: 0.35, sekil: 'O' }; } });
  }, (ctx, t) => { sfxYazi(ctx, 'DAN!', 640, 520, 170, -8, belir(t, 55.8) * (1 - gecis(t, 57.6, 57.9)), '#ffd24a'); kopukler(ctx, 540, 1200, t, belir(t, 58.0)); }),
  // S12 — bakıcı: "Birazdan," dedi, "tuvalete gireceksin." · "Abi bana lavman yapmışlar."
  sahne(59.45, 63.6, KD(820, 1100, 980, 1.35, 0.03), function (ctx, t) {
    karanlikOda(ctx, t);
    bakiciCiz.call(this, ctx, t, 830, 1640, 100, { ayar: (b, t) => { kolProgrami(b, t, [[59.5, 61.7, [-1.8, 0.8], null, -60, null, 'isaret']]); } });
  }, (ctx, t) => rozet(ctx, 540, 330, 'LAVMAN!', '#d9534f', belir(t, 62.0), -3, 1.15)),
  // S13 — WC kapısı sallanır: "Ne varsa s*çtım. Ama nasıl s*çıyorum biliyor musun? Yüzümü parmaklarımla yola yola…"
  sahne(63.6, 71.6, KD(540, 1150, 1000, 1.0, 0.04), function (ctx, t) { wcKoridor(ctx, t, 1); }, (ctx, t) => {
    sfxYazi(ctx, '!!!', 840, 700, 110, 10, belir(t, 64.0), '#ffd24a');
    sfxYazi(ctx, 'OF OF!', 250, 860, 80, -10, belir(t, 67.0), '#ffffff');
  }),
  // S14 — anlatıcı: "'S*çmak' nedir mesela? Oturursun böyle, değil mi? O değil. 'ZAVAFLAK!' diye iniyor böyle."
  anlaticiCekim(71.6, 77.4, KAM_AY, {}, (ctx, t) => sfxYazi(ctx, 'ZAVAFLAK!', 540, 330, 120, -6, belir(t, 75.8), '#ffd24a')),
  // S15 — genç WC'den çıkar, rahatlamış: "İnanılmaz… bambaşka… O güne kadar hiç s*çmamışsın."
  sahne(77.4, 83.1, KD(540, 1180, 1000, 1.0, 0.04), function (ctx, t) {
    wcKoridor(ctx, t, 0);
    gencAyakta.call(this, ctx, t, 540, 1700, { ayar: (g, t) => { g.y += 140 * (1 - gecis(t, 77.5, 78.6)); g.goz = { tip: 'mutlu' }; g.agiz = { acik: 0, gulum: 0.9 }; g.kas = { yuk: 0.6, kiz: 0 }; g.elA = [-1.5, 1.3]; g.elB = [1.5, 1.3]; } });
  }, (ctx, t) => { for (let k = 0; k < 8; k++) isilti(ctx, 140 + k * 115, 560 + (k % 3) * 160, 34, belir(t, 78.4) * (0.5 + 0.5 * Math.sin(t * 2.5 + k))); rozet(ctx, 540, 330, 'BAMBAŞKA!', '#3f8f8a', belir(t, 79.8), -3, 1.1); }),
];
