// ÜÇ HARFLİLER — çekim listesi: her çekim {a, b, kam, dunya(), arayuz()}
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
// Tek erkek anlatıcı (baba). Babanın ve oğlunun ağzı yalnız kendi sözlerinde oynar; eşin sözleri balonda (ağzı kapalı); anlatımda ağızlar kapalı.
const BABA_S = [[29.92, 31.56], [34.26, 35.34], [39.86, 42.98], [44.92, 47.94], [55.02, 62.1], [62.38, 67.4]];
const OGUL_S = [[31.72, 32.22], [32.68, 34.16]];
const agizL = (t, L, kapali) => L.some(([a, b]) => t >= a && t <= b) ? sesAgiz(t, 1.1) : Object.assign({}, kapali);
const yuzHareket = (p, t, k = 0.8) => { const i = kareNo(t); p.basEgim = YUZ.egim[i] * k; p.basY = YUZ.egik[i] * k; p.kirp = YUZ.kirp[i] === '1'; };
function sahne(a, b, kam, ciz, ek) {
  return { a, b, kam, dunya(ctx, t, L, u) { ctx.save(); const k = this.kam(u); kamera(ctx, k); this.k = k; ciz.call(this, ctx, t); ctx.restore(); }, arayuz: ek || (() => { }) };
}
function balon(ctx, k, kaynak, dx, dy, olcek, icerik, w = 560, h = 190) { if (olcek <= 0.01) return; const [x, y] = ekrana(k, kaynak); konusmaBalonu(ctx, x + dx, y + dy, w, h, x + dx * 0.25, y + dy * 0.25, olcek, icerik); }
const balonYazi = (s1, s2, renk = '#2e2420') => c => { if (s2) { yaziKonturlu(c, s1, 0, -30, 58, renk, 0); yaziKonturlu(c, s2, 0, 40, 58, renk, 0); } else yaziKonturlu(c, s1, 0, 10, 62, renk, 0); };
const aralikta = (t, a, b) => belir(t, a) * (1 - gecis(t, b, b + 0.3));
// kapağın açısı (derece): hep 45'te bulunur, baba ayağıyla kapatır
function kapakAci(t) {
  if (t < 6.5) return 45; if (t < 7.1) return 45 * (1 - gecis(t, 6.5, 7.1)); if (t < 12.0) return 0;
  if (t < 17.74) return 45; if (t < 18.3) return 45 * (1 - gecis(t, 17.74, 18.3)); if (t < 22.0) return 0;
  if (t < 27.4) return 45; if (t < 28.0) return 45 * (1 - gecis(t, 27.4, 28.0)); if (t < 62.0) return 0;
  return 75;
}
const ayakKapat = (p, t, a) => { if (t > a - 0.2 && t < a + 0.8) { const u = Math.sin(aralik(t, a - 0.2, a + 0.8) * Math.PI); p.bacak = { A: [-0.5, 5.55], B: [0.5 + 0.9 * u, 5.55 - 0.6 * u] }; p.egim = -6 * u; } };
// ---------------------------------------------------------------- mutfak çekimi: baba girer (gx: hedef x), kapağa bakar
function mutfakCiz(ctx, t, o = {}) {
  mutfak(ctx, t); bulasikMakinesi(ctx, kapakAci(t), t);
  if (o.once) o.once(ctx, t);
  const g = o.giris !== undefined ? o.giris : -10, hx = o.x || 250, x = g > -1 ? kar(-200, hx, gecis(t, g, g + 1.0)) : hx;
  const p = kisi(x, MTF.zemin, 100, t, 0.4); if (g > -1 && t < g + 1.0) yuru(p, t, 1.6, 1 - aralik(t, g + 0.8, g + 1.0));
  Object.assign(p, { agiz: agizL(t, BABA_S, { acik: 0, gulum: 0.1 }), goz: { tip: 'acik', bak: [0.7, 0.5] }, kas: { yuk: 0.2, kiz: 0 } }); p.don = 0.3;
  if (o.ayar) o.ayar(p, t);
  insanCiz(ctx, KARAKTER.baba, p, t);
  this.baba = p;
}
// salon: eş kanepede (oturur); erkekler ayakta (liste)
function salonCiz(ctx, t, o = {}) {
  salon(ctx, t); if (o.saat) duvarSaati(ctx, 620, 560, 110, 9, o.saat(t));
  kanepeArka(ctx);
  const e = oturan(o.esX || 420, EV.oturak, 92, t, 1.6);
  Object.assign(e, { agiz: { acik: 0, gulum: 0.3 }, goz: { tip: 'acik', bak: [0.6, 0] }, kas: { yuk: 0.2, kiz: 0 } }); e.don = 0.25;
  if (o.es) o.es(e, t);
  if (o.babaOturur) {
    const b = oturan(700, EV.oturak, 96, t, 0.4); Object.assign(b, { agiz: { acik: 0, gulum: 0.2 }, goz: { tip: 'yari', bak: [-0.3, 0] }, kas: { yuk: 0.1, kiz: 0 } }); b.don = -0.2;
    insanCiz(ctx, KARAKTER.baba, b, t); this.baba = b;
  }
  if (!o.esAyakta) insanCiz(ctx, KARAKTER.es, e, t);
  kanepeOn(ctx);
  if (o.esAyakta) { const ea = kisi(300, EV.zemin, 94, t, 1.6); Object.assign(ea, { agiz: { acik: 0, gulum: -0.2 }, goz: { tip: 'yari', bak: [0.8, 0] }, kas: { yuk: -0.3, kiz: 0.5 } }); ea.don = 0.3; if (o.es) o.es(ea, t); insanCiz(ctx, KARAKTER.es, ea, t); this.es = ea; }
  else this.es = e;
  if (o.erkekler) {
    const L = [['ogul2', 1010, 84, 2.2, []], ['ogul1', 830, 90, 1.1, OGUL_S], ['baba', 630, 100, 0.4, BABA_S]];
    const kay = o.giris !== undefined ? 500 * (1 - gecis(t, o.giris, o.giris + 1.4)) : 0;
    L.forEach(([ad, x, R, f, S]) => {
      const p = kisi(x + kay, EV.zemin + 40, R, t, f); if (kay > 1) yuru(p, t, 1.6, 1);
      Object.assign(p, { agiz: agizL(t, S, { acik: 0, gulum: 0.1 }), goz: { tip: 'acik', bak: [-0.8, 0] }, kas: { yuk: 0.3, kiz: 0 } }); p.don = -0.3;
      o.erkekler(ad, p, t);
      insanCiz(ctx, KARAKTER[ad], p, t); this[ad] = p;
    });
  }
}
const korkak = (p, t) => { korku(p, t, [-0.6, 0]); p.basEgim = 0; };
const gogusTut = p => { p.elA = [-0.35, 1.45]; p.elB = [0.35, 1.45]; p.elTipA = p.elTipB = 'acik'; };

// ---------------------------------------------------------------- çekimler
const CEKIMLER = [
  // S1 — "Mutfağa girdim, mutfakta bulaşık makinesi 45 derece açık kapağı."
  sahne(0, 6.0, KD(540, 1430, 1000, 1.0, 0.03), function (ctx, t) { mutfakCiz.call(this, ctx, t, { giris: 0.1, ayar: (p, t) => { if (t > 3.2) { p.goz = { tip: 'acik', bak: [0.8, 0.6] }; p.kas = { yuk: 0.6, kiz: 0 }; } } }); },
    function (ctx, t) { kart(ctx, 540, 250, 680, 150, '#3e5a86', 'BULAŞIK MAKİNESİ', null, belir(t, 0.15) * (1 - gecis(t, 2.8, 3.1)), -2); const k = this.k; ctx.save(); kamera(ctx, k); aciIsareti(ctx, belir(t, 3.2)); ctx.restore(); }),
  // S2 — "Kapattım." (ayağıyla iter)
  sahne(6.0, 8.2, KD(560, 1500, 1000, 1.3, 0.02), function (ctx, t) { mutfakCiz.call(this, ctx, t, { x: 380, ayar: (p, t) => { ayakKapat(p, t, 6.7); p.goz = { tip: 'acik', bak: [0.7, 0.7] }; } }); },
    (ctx, t) => sfxYazi(ctx, 'TAK!', 820, 900, 100, 8, belir(t, 7.0) * (1 - gecis(t, 7.7, 8.0)), '#ffd24a')),
  // S3 — oğlanın odası: "Gittim, oğlanın odasına girdim. Konuştuk falan filan."
  sahne(8.2, 12.0, KD(500, 1250, 1000, 1.0, 0.03), function (ctx, t) {
    ogulOdasi(ctx, t);
    const o = oturan(130, ODA.oturak, 90, t, 1.1); Object.assign(o, { agiz: { acik: 0, gulum: 0.5 }, goz: { tip: 'acik', bak: [0.8, 0] }, kas: { yuk: 0.3, kiz: 0 } }); o.don = 0.35; o.elA = [-0.6, 2.2]; o.elB = [0.6, 2.2];
    insanCiz(ctx, KARAKTER.ogul1, o, t); ogulMasa(ctx);
    const p = kisi(kar(1250, 560, gecis(t, 8.3, 9.6)), ODA.zemin, 100, t, 0.4); if (t < 9.6) yuru(p, t, 1.6, 1);
    Object.assign(p, { agiz: { acik: 0, gulum: 0.5 }, goz: { tip: 'acik', bak: [-0.8, 0] }, kas: { yuk: 0.3, kiz: 0 } }); p.don = -0.3;
    kolProgrami(p, t, [[10.0, 12.0, [-1.6, 1.2], null, -30, null, 'acik']]);
    insanCiz(ctx, KARAKTER.baba, p, t);
  }),
  // S4 — "Geldim, kapak açık." (kahkahalar) · "Kapattım."
  sahne(12.0, 18.6, KD(540, 1430, 1000, 1.0, 0.05), function (ctx, t) { mutfakCiz.call(this, ctx, t, { giris: 11.7, ayar: (p, t) => { if (t > 12.6) { korkak(p, t); p.goz.bak = [0.8, 0.6]; } ayakKapat(p, t, 17.9); } }); },
    (ctx, t) => rozet(ctx, 540, 330, 'YİNE AÇIK!', '#d9534f', belir(t, 12.6) * (1 - gecis(t, 17.4, 17.7)), -3, 1.1)),
  // S5 — salon: "Salona gittim. Yarım saat, 45 dakika."
  sahne(18.6, 22.1, KD(560, 1200, 1000, 1.0, 0.03), function (ctx, t) { salonCiz.call(this, ctx, t, { babaOturur: true, saat: t => 10 + (t - 18.6) * 13 }); },
    (ctx, t) => rozet(ctx, 540, 300, '45 DAKİKA SONRA', '#3e5a86', belir(t, 20.4), -2, 1)),
  // S6 — "Tekrar mutfağa geldim… 45 derece. Ben korkunca göğsümü tutuyorum da." · "Kapattım."
  sahne(22.1, 28.3, KD(540, 1430, 1000, 1.0, 0.04), function (ctx, t) {
    mutfakCiz.call(this, ctx, t, { giris: 22.0, ayar: (p, t) => { if (t > 23.7) { korkak(p, t); p.goz.bak = [0.8, 0.6]; } if (t > 24.7 && t < 27.2) gogusTut(p); ayakKapat(p, t, 27.6); } });
  }, function (ctx, t) { ctx.save(); kamera(ctx, this.k); aciIsareti(ctx, belir(t, 23.8) * (1 - gecis(t, 27.2, 27.5))); ctx.restore(); }),
  // S7 — oğlanın odası: "Oğlum, siz mi açıyorsunuz bunu?" · "Yoo." · "Açıktı, ben de kapattım demin." · "Ne diyorsun oğlum sen?"
  sahne(28.3, 36.9, KD(500, 1200, 1000, 1.05, 0.03), function (ctx, t) {
    ogulOdasi(ctx, t);
    const o = oturan(130, ODA.oturak, 90, t, 1.1); Object.assign(o, { agiz: agizL(t, OGUL_S, { acik: 0, gulum: 0.2 }), goz: { tip: 'acik', bak: [0.8, 0] }, kas: { yuk: 0.3, kiz: 0 } }); o.don = 0.35; o.elA = [-0.6, 2.2]; o.elB = [0.6, 2.2];
    if (t > 32.6) kolProgrami(o, t, [[32.6, 34.2, null, [1.5, 0.9], null, 20, null, 'acik']]);
    if (t > 34.3) { o.goz = { tip: 'genis', bak: [0.8, 0] }; o.kas = { yuk: 0.8, kiz: 0 }; }
    insanCiz(ctx, KARAKTER.ogul1, o, t); ogulMasa(ctx);
    const p = kisi(kar(1150, 600, gecis(t, 28.3, 29.4)), ODA.zemin, 100, t, 0.4); if (t < 29.4) yuru(p, t, 1.6, 1);
    Object.assign(p, { agiz: agizL(t, BABA_S, { acik: 0, gulum: 0 }), goz: { tip: 'acik', bak: [-0.8, 0] }, kas: { yuk: 0.4, kiz: 0 } }); p.don = -0.3;
    kolProgrami(p, t, [[29.9, 31.6, [-1.6, 1.0], null, -40, null, 'isaret']]);
    if (t > 34.2) { korkak(p, t); p.goz.bak = [-0.8, 0]; }
    insanCiz(ctx, KARAKTER.baba, p, t);
  }),
  // S8 — "Gittik salona, karımın yanına gittik, 3 erkek." · "Bu bulaşık makinesinin kapağını sen mi açıyorsun?"
  sahne(36.9, 43.2, KD(600, 1230, 1000, 1.0, 0.03), function (ctx, t) {
    salonCiz.call(this, ctx, t, { esX: 330, giris: 37.0, erkekler: (ad, p, t) => { if (ad === 'baba') kolProgrami(p, t, [[39.9, 43.0, [-1.6, 1.0], null, -30, null, 'acik']]); p.kas = { yuk: 0.6, kiz: 0 }; } });
  }, (ctx, t) => rozet(ctx, 540, 330, '3 ERKEK', '#3e5a86', belir(t, 39.3) * (1 - gecis(t, 42.8, 43.1)), -3, 1.1)),
  // S9 — eşi: "Ne oluyor sizce?" · baba: "Üç harfliler!" (üçü birden korkar; kahkahalar)
  sahne(43.2, 49.8, KD(600, 1230, 1000, 1.0, 0.03), function (ctx, t) {
    salonCiz.call(this, ctx, t, { esX: 330, es: (e, t) => { if (t > 45.4) { e.goz = { tip: 'yari', bak: [0.7, 0] }; e.kas = { yuk: -0.2, kiz: 0.4 }; } }, erkekler: (ad, p, t) => {
      if (t > 45.4) { korkak(p, t); p.goz.bak = [-0.4, 0]; if (ad !== 'baba') { p.x -= 40 * gecis(t, 45.4, 46.0); gogusTut(p); } }
      if (ad === 'baba' && t > 44.9 && t < 45.6) kolProgrami(p, t, [[44.9, 45.6, [-1.5, 0.4], null, -20, null, 'isaret']]);
    } });
  }, function (ctx, t) {
    balon(ctx, this.k, kafaDunya(this.es, 0.4, -1.1), 230, -230, aralikta(t, 43.4, 44.8), balonYazi('Ne oluyor sizce?'), 520, 150);
    rozet(ctx, 600, 330, 'ÜÇ HARFLİLER?!', '#6a4a8a', belir(t, 46.0), -3, 1.15);
  }),
  // S10 — eşi ayağa kalkar: "Ben açıyorum, ben!" · "O bulaşıklar kendi kendine mi yerleşecek yerine?"
  sahne(49.8, 55.0, KD(600, 1230, 1000, 1.0, 0.03), function (ctx, t) {
    salonCiz.call(this, ctx, t, { esAyakta: true, es: (e, t) => { e.elA = [-1.25, 2.55]; e.elB = [1.25, 2.55]; e.elTipA = e.elTipB = 'yumruk'; e.elAciA = derece(-30); e.elAciB = derece(30); if (t > 52.2) kolProgrami(e, t, [[52.2, 55.0, null, [1.7, 0.5], null, -20, null, 'isaret']]); },
      erkekler: (ad, p, t) => { p.goz = { tip: 'genis', bak: [-0.8, 0] }; p.kas = { yuk: 0.9, kiz: 0 }; p.agiz = { acik: 0.12, sekil: 'O' }; } });
  }, function (ctx, t) {
    balon(ctx, this.k, kafaDunya(this.es, 0.4, -1.1), 240, -250, aralikta(t, 49.95, 51.6), balonYazi('Ben açıyorum, ben!'), 540, 150);
    balon(ctx, this.k, kafaDunya(this.es, 0.4, -1.1), 260, -270, aralikta(t, 52.2, 55.0), balonYazi('Bulaşıklar kendi', 'kendine mi yerleşecek?'), 680, 230);
  }),
  // S11 — "Söyle bize, söyle! Niye? Niye? Neden bize bunu böyle anlatıyorsun, ödümüz ***?"
  sahne(55.0, 62.3, KD(760, 1180, 1000, 1.2, 0.03), function (ctx, t) {
    salonCiz.call(this, ctx, t, { esAyakta: true, es: e => { e.elA = [-1.25, 2.55]; e.elB = [1.25, 2.55]; e.elTipA = e.elTipB = 'yumruk'; e.goz = { tip: 'yari', bak: [0.8, 0] }; },
      erkekler: (ad, p, t) => {
        if (ad === 'baba') { kolProgrami(p, t, [[55.0, 62.3, [-1.6, 1.3], [1.6, 1.3], -30, 30, 'acik', 'acik']]); p.kas = { yuk: 0.9, kiz: 0 }; }
        else { p.basY = 0.05 * Math.max(0, Math.sin(t * 5)); p.goz = { tip: 'acik', bak: [-0.8, 0] }; p.kas = { yuk: 0.7, kiz: 0 }; }
      } });
  }),
  // S12 — mutfak: "Bulaşıkları yerine koyun deyin, biz erkeğiz, bize söyleyeceğini yaparız yani." (üçü tabakları dizer)
  sahne(62.3, 67.7, KD(560, 1330, 1000, 1.0, 0.03), function (ctx, t) {
    mutfak(ctx, t); acikDolap(ctx, 840, 380, Math.min(12, Math.floor((t - 62.6) * 3)));
    bulasikMakinesi(ctx, 75, t);
    [['baba', 160, 100, 0.4, BABA_S], ['ogul1', 470, 90, 1.1, []], ['ogul2', 760, 84, 2.2, []]].forEach(([ad, x, R, f, S], i) => {
      const p = kisi(x, MTF.zemin + 60, R, t, f);
      Object.assign(p, { agiz: agizL(t, S, { acik: 0, gulum: 0.7 }), goz: { tip: 'mutlu' }, kas: { yuk: 0.3, kiz: 0 } }); p.don = 0.3;
      const u = (t * 1.6 + i * 0.33) % 1;
      p.elB = [1.2 + 0.5 * Math.sin(u * Math.PI * 2), 1.2 - 0.6 * Math.sin(u * Math.PI)]; p.elTipB = 'yumruk'; p.esyaB = i === 2 ? eldeBardak : eldeTabak;
      if (ad === 'baba') { p.goz = { tip: 'acik', bak: [0.4, 0] }; p.elB = [1.4, 0.8]; }
      insanCiz(ctx, KARAKTER[ad], p, t);
    });
  }, (ctx, t) => rozet(ctx, 540, 300, 'BİZ ERKEĞİZ!', '#3e5a86', belir(t, 64.0), -3, 1.15)),
];
