// ALIŞVERİŞ YAPANI MAKBUL — çekim listesi: her çekim {a, b, kam, dunya(), arayuz()}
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
// ---------------------------------------------------------------- yardımcılar
function soruYagmuru(ctx, x, y, t, t0, alfa = 1, n = 5, yay = 230) {
  if (t < t0) return;
  for (let k = 0; k < n; k++) {
    const a = belir(t, t0 + k * 0.14) * alfa, ang = -Math.PI / 2 + (k - (n - 1) / 2) * 0.45, r = yay + (k % 2) * 50;
    sfxYazi(ctx, '?', x + Math.cos(ang) * r, y + Math.sin(ang) * r * 0.75 + 8 * Math.sin(t * 1.5 + k), 80 - (k % 3) * 10, (k - 2) * 8, Math.min(1, a), ['#f6d04a', '#8ad0f0', '#f08a7a'][k % 3]);
  }
}
const avuc = (a, b) => [a, b, [-1.55, 1.05], [1.55, 1.05], -40, 40, 'acik', 'acik'];
const telEl = (ctx, el, R) => {
  ctx.save(); ctx.translate(el[0] - 0.05 * R, el[1] - 0.45 * R);
  ctx.beginPath(); ctx.roundRect(-0.3 * R, -0.5 * R, 0.6 * R, 1.0 * R, 0.1 * R); boya(ctx, '#2a2a30', KONTUR, LW * 0.7);
  ctx.fillStyle = '#f4e8f0'; ctx.fillRect(-0.24 * R, -0.42 * R, 0.48 * R, 0.84 * R);
  for (let k = 0; k < 3; k++) { ctx.fillStyle = ['#f27a9b', '#4a8aa8', '#f2c14e'][k]; ctx.fillRect(-0.18 * R, (-0.34 + k * 0.22) * R, 0.16 * R, 0.16 * R); }
  ctx.restore();
};
// sepet ekranı (arayüz): ürünler + "SİPARİŞ VER" tuşu → basılınca onay
function sepetEkrani(ctx, x, y, s, t, tBas, alfa = 1) {
  if (s <= 0.01 || alfa <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha = alfa;
  ctx.beginPath(); ctx.roundRect(-150, -270, 300, 540, 44); boya(ctx, '#2a2a30', KONTUR, 7);
  ctx.beginPath(); ctx.roundRect(-132, -250, 264, 500, 32); boya(ctx, '#fbf4f8', null, 0);
  yaziKonturlu(ctx, 'SEPETİM', 0, -206, 38, '#d8505e', 0);
  [['#f27a9b', 'ELBİSE'], ['#4a8aa8', 'ÇANTA'], ['#f2c14e', 'AYAKKABI']].forEach(([c, ad], k) => {
    ctx.beginPath(); ctx.roundRect(-112, -160 + k * 92, 70, 70, 12); boya(ctx, c, KONTUR, 4);
    yaziKonturlu(ctx, ad, 30, -125 + k * 92, 26, '#3a2a22', 0);
  });
  const bas = t >= tBas, b = 1 - 0.08 * Math.max(0, 1 - Math.abs(t - tBas) / 0.12);
  ctx.save(); ctx.translate(0, 180); ctx.scale(b, b);
  ctx.beginPath(); ctx.roundRect(-110, -40, 220, 80, 24); boya(ctx, bas ? '#3cbf6a' : '#d8505e', KONTUR, 5);
  yaziKonturlu(ctx, bas ? 'ONAYLANDI' : 'SİPARİŞ VER', 0, 2, 30, '#ffffff', 0);
  ctx.restore();
  if (bas) onayRozeti(ctx, 90, 110, 46, belir(t, tBas + 0.1));
  ctx.restore();
}
// yükselen ekonomi kartı (arayüz): çubuklar + yukarı ok
function ekonomiKarti(ctx, x, y, s) {
  if (s <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.roundRect(-190, -150, 380, 300, 30); boya(ctx, '#ffffff', KONTUR, 7);
  [0.3, 0.45, 0.62, 0.85].forEach((h, k) => { ctx.beginPath(); ctx.rect(-140 + k * 72, 90 - 180 * h, 52, 180 * h); boya(ctx, ['#8ac88a', '#6aa85a', '#5fa05a', '#3e8a4a'][k], KONTUR, 4); });
  ctx.strokeStyle = KONTUR; ctx.lineWidth = 18; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-140, 40); ctx.lineTo(-30, -20); ctx.lineTo(40, 10); ctx.lineTo(130, -90); ctx.stroke();
  ctx.strokeStyle = '#e8a23a'; ctx.lineWidth = 10; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(150, -112); ctx.lineTo(96, -100); ctx.lineTo(140, -56); ctx.closePath(); boya(ctx, '#e8a23a', KONTUR, 5);
  yaziKonturlu(ctx, 'EKONOMİ', 0, 122, 40, '#3e8a4a', 0);
  ctx.restore();
}

// ---------------------------------------------------------------- stüdyo: anlatıcı konuşur (sesle)
function anlaticiPoz(t) {
  const p = oturan(540, STD.oturak, 100, t, 0.3);
  Object.assign(p, { agiz: sesAgiz(t, 1.1), goz: { tip: 'acik', bak: [0, 0.05] }, kas: { yuk: 0.45, kiz: 0 }, don: -0.05 });
  yuz(p, t);
  p.elA = [-0.8, 2.85]; p.elB = [0.85, 2.85]; p.elTipA = 'acik'; p.elTipB = 'acik';
  return p;
}
function studyoCekim(a, b, kam, ayar, ek) {
  return {
    a, b, kam,
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k); studyo(ctx, t);
      const p = anlaticiPoz(t); if (ayar) ayar(p, t);
      insanCiz(ctx, KARAKTER.anlatici, p, t); studyoMasa(ctx, t);
      ctx.restore(); this.k = k; this.p = p;
    },
    arayuz: ek || (() => { }),
  };
}
// hanım (ayakta): ağzı kapalı, keyifli
function hanimPoz(x, zemin, t, faz = 0.9) {
  const p = kisi(x, zemin, 94, t, faz);
  Object.assign(p, { agiz: { acik: 0, gulum: 0.85 }, goz: { tip: 'acik', bak: [0.4, 0] }, kas: { yuk: 0.5, kiz: 0 }, don: 0.2 });
  return p;
}
function cekim(a, b, kam, ciz, ek) {
  return {
    a, b, kam,
    dunya(ctx, t, L, u) { ctx.save(); const k = this.kam(u); kamera(ctx, k); ciz.call(this, ctx, t, u); ctx.restore(); this.k = k; },
    arayuz: ek || (() => { }),
  };
}

const CEKIMLER = [
  // S1 — stüdyo: "Bir kadının çok alışveriş yapanı makbuldür."
  studyoCekim(0, 2.08, KD(540, 1130, 860, 1.15, 0.04), (p, t) => {
    kolProgrami(p, t, [[0.35, 2.08, null, [1.2, 0.45], null, -10, null, 'isaret']]);
  }, function (ctx, t) {
    const [x, y] = ekrana(this.k, kafaDunya(this.p, -1.6, -1.3));
    rozet(ctx, x, y, 'MAKBUL', '#5fa05a', belir(t, 1.62), -6, 1);
  }),
  // S2 — çarşı: elleri poşetli hanım hışır hışır dolanır: "Kazanıp çalışacak, eli poşetli hışır hışır dolanacak."
  cekim(2.08, 5.2, KD(540, 1250, 980, 1.0, 0.03), function (ctx, t) {
    carsi(ctx, t);
    const p = hanimPoz(kar(140, 900, aralik(t, 2.1, 5.2)), CRS.zemin, t);
    yuru(p, t, 1.15, 1);
    p.goz = { tip: 'mutlu' }; p.don = 0.35;
    p.elA = [-1.1, 3.0 + 0.06 * Math.sin(t * 7)]; p.elB = [1.1, 3.0 + 0.06 * Math.sin(t * 7 + 2)]; p.elTipA = 'yumruk'; p.elTipB = 'yumruk';
    p.esyaA = posetlerEl(-1, t); p.esyaB = posetlerEl(1, t, 1.5);
    insanCiz(ctx, KARAKTER.hanim, p, t); this.p = p;
  }, function (ctx, t) {
    const [x, y] = ekrana(this.k, [this.p.x, this.p.y + 3.4 * this.p.R]);
    sfxYazi(ctx, 'HIŞIR', x - 170, y - 40, 56, -10, belir(t, 4.04), '#f2c14e', 1 - aralik(t, 4.9, 5.2));
    sfxYazi(ctx, 'HIŞIR', x + 170, y - 70, 56, 10, belir(t, 4.40), '#8ad0f0', 1 - aralik(t, 4.9, 5.2));
  }),
  // S3 — dükkân: elinde küçük çanta, tezgâha bir çuval para boşaltır; esnafın gözleri büyür
  cekim(5.2, 8.33, KD(620, 1200, 960, 0.95, 0.03), function (ctx, t) {
    dukkan(ctx, t);
    const e = kisi(960, DKN.zemin, 100, t, 1.4);
    Object.assign(e, { agiz: { acik: 0, gulum: 0.7 }, goz: { tip: t > 7.0 ? 'genis' : 'acik', bak: [-0.8, 0.2] }, kas: { yuk: t > 7.0 ? 0.95 : 0.4, kiz: 0 }, don: -0.3 });
    kolProgrami(e, t, [[7.1, 8.33, [-1.4, 1.0], [1.4, 1.0], -40, 40, 'acik', 'acik']]);
    insanCiz(ctx, KARAKTER.esnaf, e, t);
    tezgah(ctx, t);
    const p = hanimPoz(320, DKN.zemin, t); p.don = 0.35; p.goz = { tip: 'acik', bak: [0.8, 0.2] };
    p.elA = [-1.05, 3.0]; p.elTipA = 'yumruk'; p.esyaA = cantaEl;
    const dok = gecis(t, 6.5, 7.1);
    p.elB = [kar(1.1, 1.75, gecis(t, 5.6, 6.4)), kar(3.0, 1.35, gecis(t, 5.6, 6.4))]; p.elTipB = 'yumruk';
    p.esyaB = (c, el, R) => cuval(c, el[0], el[1] + 0.1 * R, 0.7, kar(0.15, 2.5, dok));
    if (t > 7.0) p.goz = { tip: 'mutlu' };
    insanCiz(ctx, KARAKTER.hanim, p, t);
    // banknotlar: çuvalın ağzından tezgâha süzülür; tezgâhta yığın büyür
    const hx = p.x + p.elB[0] * p.R, hy = p.y + p.elB[1] * p.R;
    if (t > 6.95) for (let k = 0; k < 12; k++) {
      const u = ((t - 6.95) * 0.9 + k / 12) % 1; if (t - 6.95 < k / 12 / 0.9) continue;
      const x = hx + 30 + u * (120 + (k % 4) * 40) + Math.sin(u * 6 + k) * 16, y = hy + 20 + u * (DKN.tezgah - hy - 30);
      banknot(ctx, x, y, 0.8, Math.sin(u * 5 + k) * 0.8, 1 - aralik(u, 0.85, 1));
    }
    const yig = aralik(t, 7.0, 8.3);
    for (let k = 0; k < Math.floor(yig * 8); k++) banknot(ctx, 560 + (k % 3) * 34, DKN.tezgah - 10 - k * 9, 0.8, (k % 3 - 1) * 0.2);
  }),
  // S4 — park: kahvesiyle keyifle gezinir, iki yana salınır: "Keyfinden yanını öte yanına devirip gezecek."
  cekim(8.33, 10.76, KD(520, 1200, 950, 1.05, 0.03), function (ctx, t) {
    park(ctx, t);
    const p = hanimPoz(kar(260, 760, aralik(t, 8.3, 10.8)), PRK.zemin, t);
    yuru(p, t, 0.8, 0.8);
    p.egim = (p.egim || 0) + 7 * Math.sin(t * 2.6); p.basEgim = 6 * Math.sin(t * 2.6 + 0.5);
    p.goz = { tip: 'mutlu' }; p.don = 0.3;
    p.elA = [-1.05, 3.0]; p.elTipA = 'yumruk'; p.esyaA = cantaEl;
    p.elB = [0.95, 1.5]; p.elTipB = 'yumruk'; p.esyaB = kahveEl;
    insanCiz(ctx, KARAKTER.hanim, p, t); this.p = p;
  }, function (ctx, t) {
    const [x, y] = ekrana(this.k, kafaDunya(this.p, 0, -1.6));
    for (let k = 0; k < 3; k++) isilti(ctx, x - 120 + k * 120, y - 20 * Math.sin(t * 2 + k), 18, 0.7 * belir(t, 8.6 + k * 0.3));
  }),
  // S5 — stüdyo: anlatıcı avuçlarını açar: "Böyle hiçbir şey harcamayan, erkeğin parasına düşmanlığı olmayan kadın mı olur ya?"
  studyoCekim(10.76, 14.52, KD(540, 1110, 840, 1.25, 0.04), (p, t) => {
    kolProgrami(p, t, [[10.9, 12.3, null, [1.3, 0.9], null, 20, null, 'acik'], avuc(12.3, 14.52)]);
    if (t > 13.6) { p.kas = { yuk: 0.95, kiz: 0 }; p.goz = { tip: 'genis', bak: [0, 0.05] }; }
  }, function (ctx, t) { const [x, y] = ekrana(this.k, kafaDunya(this.p, 0, 0)); soruYagmuru(ctx, x, y, t, 13.75, 0.95, 5, 230); }),
  // S6 — çarşı: vitrinler aydınlanır, esnaf alkışlar, ekonomi kartı yükselir: "Kadın dediğin alışverişi sevecek, ekonomiye can gelecek."
  cekim(14.52, 17.4, KD(560, 1230, 960, 0.95, 0.03), function (ctx, t) {
    const isik = gecis(t, 16.0, 16.8);
    carsi(ctx, t, isik);
    const e = kisi(880, CRS.zemin, 100, t, 1.4);
    Object.assign(e, { agiz: { acik: 0, gulum: 0.85 }, goz: { tip: 'mutlu' }, kas: { yuk: 0.6, kiz: 0 }, don: -0.25 });
    const alk = Math.max(0, Math.sin((t - 16.2) * 12)) * (t > 16.2 ? 1 : 0);
    e.elA = [-0.35 - 0.25 * alk, 1.55]; e.elB = [0.35 + 0.25 * alk, 1.55]; e.elTipA = 'acik'; e.elTipB = 'acik'; e.elAciA = derece(80); e.elAciB = derece(-80);
    insanCiz(ctx, KARAKTER.esnaf, e, t);
    const p = hanimPoz(420, CRS.zemin, t); p.goz = { tip: 'mutlu' }; p.don = 0.15;
    p.elA = [-1.1, 3.0]; p.elB = [1.1, 3.0]; p.elTipA = 'yumruk'; p.elTipB = 'yumruk';
    kolProgrami(p, t, [[15.0, 16.0, null, [1.5, 0.6], null, 20, null, 'yumruk']]);
    p.esyaA = posetlerEl(-1, t); p.esyaB = posetlerEl(1, t, 1.5);
    insanCiz(ctx, KARAKTER.hanim, p, t);
  }, function (ctx, t) { ekonomiKarti(ctx, 540, 330, belir(t, 16.25) * 0.85); }),
  // S7 — salon: kanepede telefondan tek tık; kapının önüne kargo kutuları dizilir: "İnternetten tek tıkla her şeyi adrese getirecek."
  cekim(17.4, 20.05, KD(560, 1250, 980, 0.95, 0.03), function (ctx, t) {
    evSalonu(ctx, t);
    const p = oturan(300, EVS.oturak, 94, t, 0.9);
    Object.assign(p, { agiz: { acik: 0, gulum: 0.8 }, goz: { tip: 'acik', bak: [0.2, 0.8] }, kas: { yuk: 0.5, kiz: 0 }, don: 0.1, basEgim: 5 });
    const tik = Math.max(0, 1 - Math.abs(t - 18.44) / 0.12);
    p.elB = [0.42, 1.75]; p.elTipB = 'acik'; p.elAciB = derece(-15); p.esyaB = telEl;
    p.elA = [-0.05, 1.5 + 0.1 * tik]; p.elTipA = 'isaret'; p.elAciA = derece(60);
    if (t > 18.9) { p.goz = { tip: 'mutlu' }; p.basEgim = -4; }
    insanCiz(ctx, KARAKTER.hanim, p, t); kanepeOnu(ctx);
    [19.0, 19.25, 19.5, 19.75, 19.95].forEach((a, k) => {
      const s = belir(t, a, 0.3), dus = 60 * (1 - yumusak(aralik(t, a, a + 0.3)));
      const [x, y, w, h] = [[880, EVS.zemin, 200, 150], [1010, EVS.zemin, 170, 130], [900, EVS.zemin - 150, 160, 120], [1000, EVS.zemin - 130, 130, 100], [940, EVS.zemin - 270, 120, 90]][k];
      kutu(ctx, x, y - dus, w, h, s);
    });
  }, function (ctx, t) {
    sepetEkrani(ctx, 860, 520, belir(t, 17.6) * 0.62, t, 18.44, 1 - aralik(t, 19.2, 19.6));
    sfxYazi(ctx, 'TIK!', 640, 640, 60, -8, belir(t, 18.44, 0.25), '#ffffff', 1 - aralik(t, 18.9, 19.2));
  }),
  // S8 — çarşıda poz: poşetler bir elde, kart havada: "'Keyif bu, çatarım, param var harcarım' diyecek." (söz aktarılıyor, ağzı kapalı)
  cekim(20.05, 22.38, KD(540, 1060, 820, 1.35, 0.03), function (ctx, t) {
    carsi(ctx, t, 0.4);
    const p = hanimPoz(540, CRS.zemin, t); p.don = 0;
    p.goz = { tip: t % 2.2 < 1.1 ? 'mutlu' : 'acik', bak: [0, 0] }; p.basEgim = 6 * Math.sin(t * 1.8);
    p.elA = [-1.1, 3.0]; p.elTipA = 'yumruk'; p.esyaA = posetlerEl(-1, t);
    p.elB = [1.1, 3.0];
    kolProgrami(p, t, [[20.2, 22.38, null, [1.35, -0.35 + 0.08 * Math.sin(t * 3)], null, 0, null, 'yumruk']]);
    if (t > 20.35) p.esyaB = kartEl;
    insanCiz(ctx, KARAKTER.hanim, p, t); this.p = p;
  }, function (ctx, t) {
    const R = this.p.R, [x, y] = ekrana(this.k, [this.p.x + this.p.elB[0] * R, this.p.y + (this.p.elB[1] - 0.45) * R]);
    for (let k = 0; k < 4; k++) { const a = t * 1.2 + k * Math.PI / 2; isilti(ctx, x + Math.cos(a) * 110, y + Math.sin(a) * 80, 20, 0.85 * belir(t, 20.5)); }
  }),
  // S9 — yakın: kartı yanağına bastırır, kalpler, "TAKSİT" rozeti: "Karta taksiti sevecek."
  cekim(22.38, 23.7, KD(540, 1000, 760, 1.6, 0.03), function (ctx, t) {
    carsi(ctx, t, 0.4);
    const p = hanimPoz(540, CRS.zemin, t); p.don = 0; p.goz = { tip: 'mutlu' }; p.basEgim = 8;
    p.elA = [-1.1, 3.0]; p.elB = [0.62, -0.25]; p.elTipB = 'yumruk'; p.esyaB = kartEl;
    insanCiz(ctx, KARAKTER.hanim, p, t); this.p = p;
  }, function (ctx, t) {
    const [x, y] = ekrana(this.k, kafaDunya(this.p, -0.2, -1.4)); kalpler(ctx, x, y, t, 22.5, 0.9);
    rozet(ctx, 300, 1050, '12 TAKSİT', '#6a4ab0', belir(t, 22.75), -6, 1);
  }),
  // S10 — salon: kocasına poşetleri gösterir, sonra omzunu sıvazlar; başında taç: "Sevdiceğine: 'Bunlar zaruri ihtiyaç, her şey senin için aslanım' diyecek."
  cekim(23.7, 27.38, KD(450, 1150, 900, 1.05, 0.03), function (ctx, t) {
    evSalonu(ctx, t);
    const k = oturan(580, EVS.oturak, 100, t, 0.4);
    Object.assign(k, { agiz: { acik: 0, gulum: 0.3 }, goz: { tip: 'acik', bak: [-0.8, 0] }, kas: { yuk: 0.7, kiz: 0 }, don: -0.25 });
    k.elA = [-0.8, 2.9]; k.elB = [0.85, 2.9]; k.elTipA = 'acik'; k.elTipB = 'acik';
    if (t > 26.6) { k.goz = { tip: 'mutlu' }; k.agiz = { acik: 0, gulum: 0.9 }; }
    insanCiz(ctx, KARAKTER.koca, k, t); kanepeOnu(ctx);
    const p = hanimPoz(330, EVS.zemin, t); p.don = 0.35; p.goz = { tip: 'acik', bak: [0.8, 0] };
    p.elA = [-1.1, 3.0]; p.elTipA = 'yumruk'; p.esyaA = posetlerEl(-1, t);
    const pat = Math.max(0, Math.sin((t - 25.8) * 9));
    kolProgrami(p, t, [[23.9, 25.6, null, [1.5, 0.5], null, 10, null, 'yumruk'], [25.7, 27.38, null, [2.4, -0.55 + 0.08 * pat], null, 90, null, 'acik']]);
    if (t > 23.95 && t < 25.5) p.esyaB = posetlerEl(1, t, 1.5);
    if (t > 25.8) p.goz = { tip: 'mutlu' };
    insanCiz(ctx, KARAKTER.hanim, p, t);
    this.k2 = k;
  }, function (ctx, t) {
    const [x, y] = ekrana(this.k, kafaDunya(this.k2, 0, -1.25));
    tac(ctx, x, y, belir(t, 26.62) * 0.9, 1);
    rozet(ctx, x + 10, y - 150, 'ASLANIM', '#e8a23a', belir(t, 26.7), 5, 0.9);
    const [dx, dy] = ekrana(this.k, kafaDunya(this.k2, 0.85, -0.5));
    damla(ctx, dx, dy + 40 * aralik(t, 24.6, 25.8), 0.9, '#8fd3f4', belir(t, 24.5) * (1 - aralik(t, 25.6, 25.9)));
  }),
  // S11 — mahalle: kocanın parası çarşıya akar, geri yol, su, elektrik olarak döner
  cekim(27.38, 33.1, KD(480, 1300, 820, 0.8, 0.03), function (ctx, t) {
    const yol = gecis(t, 31.1, 32.3), su = gecis(t, 31.45, 31.9), lamba = gecis(t, 31.8, 32.3);
    mahalle(ctx, t, yol, su, lamba);
    const k = kisi(380, MHL.zemin, 100, t, 0.4);
    Object.assign(k, { agiz: { acik: 0, gulum: 0.4 }, goz: { tip: 'acik', bak: [0.8, -0.2] }, kas: { yuk: 0.5, kiz: 0 }, don: 0.2 });
    kolProgrami(k, t, [[27.5, 30.6, null, [1.6, 1.3], null, 40, null, 'acik']]);
    if (t > 31.2) { k.goz = { tip: 'genis', bak: [-0.3, 0.4] }; k.kas = { yuk: 0.9, kiz: 0 }; }
    if (t > 32.3) { k.goz = { tip: 'mutlu' }; k.agiz = { acik: 0, gulum: 0.9 }; }
    insanCiz(ctx, KARAKTER.koca, k, t);
    // para akışı: elinden çarşıya
    if (t > 27.7 && t < 31.0) for (let n = 0; n < 8; n++) {
      const u = ((t - 27.7) * 0.5 + n / 8) % 1; if (t - 27.7 < n / 8 / 0.5) continue;
      const x = kar(560, 1020, u), y = kar(1080, 760, u) - 160 * Math.sin(u * Math.PI);
      banknot(ctx, x, y, 0.9, Math.sin(u * 6 + n) * 0.6, Math.sin(u * Math.PI) * (1 - aralik(t, 30.6, 31.0)));
    }
  }, function (ctx, t) {
    simgeKart(ctx, 250, 300, belir(t, 31.24) * 0.85, yolSimge, 'YOL', '#4a4e58');
    simgeKart(ctx, 540, 260, belir(t, 31.5) * 0.85, suSimge, 'SU', '#3e8ab0');
    simgeKart(ctx, 830, 300, belir(t, 31.8) * 0.85, isikSimge, 'ELEKTRİK', '#d89a2a');
  }),
  // S12 — salon: koca kartı ve nakiti uzatır, hanım sevinçle alır: "O yüzden hiç kısma, kartı nakiti ver ona,"
  cekim(33.1, 35.8, KD(470, 1150, 900, 1.05, 0.03), function (ctx, t) {
    evSalonu(ctx, t); kanepeOnu(ctx);
    const ver = gecis(t, 34.0, 34.6), al = t > 35.0;
    const k = kisi(640, EVS.zemin, 100, t, 0.4);
    Object.assign(k, { agiz: { acik: 0, gulum: 0.8 }, goz: { tip: 'acik', bak: [-0.8, 0] }, kas: { yuk: 0.5, kiz: 0 }, don: -0.3 });
    k.elA = karN([-1.05, 3.25], [-1.55, 1.5], ver * (1 - gecis(t, 35.2, 35.6))); k.elTipA = 'yumruk';
    k.elB = [0.9, 2.2]; k.elTipB = 'yumruk';
    k.esyaB = (c, el, R) => { for (let n = 0; n < 4; n++) banknot(c, el[0] + 6, el[1] - 0.35 * R - n * 6, 0.55, -0.9 + n * 0.25); };
    if (!al && t > 33.3) k.esyaA = kartEl;
    insanCiz(ctx, KARAKTER.koca, k, t);
    const p = hanimPoz(330, EVS.zemin, t); p.don = 0.35; p.goz = { tip: t > 34.4 ? 'mutlu' : 'genis', bak: [0.8, 0] };
    p.elA = [-1.1, 3.0]; p.elTipA = 'yumruk';
    p.elB = karN([1.1, 3.0], [1.55, 1.3], gecis(t, 34.5, 35.0)); p.elTipB = 'yumruk';
    if (al) { p.elB = karN([1.55, 1.3], [0.8, 0.2], gecis(t, 35.1, 35.6)); p.esyaB = kartEl; }
    insanCiz(ctx, KARAKTER.hanim, p, t); this.p = p;
  }, function (ctx, t) { const [x, y] = ekrana(this.k, kafaDunya(this.p, 0.3, -1.5)); kalpler(ctx, x, y, t, 35.0, 0.9); }),
  // S13 — sahil: bankta gün batımı; koca kollarını yaslayıp gözlerini kapar, hanım omzuna yaslanır: "bir ömür kafan deniz, otur bir yanına."
  cekim(35.8, 38.4, KD(540, 1150, 880, 1.0, -0.04), function (ctx, t) {
    sahil(ctx, t);
    const k = oturan(660, SHL.oturak, 100, t, 0.4);
    Object.assign(k, { agiz: { acik: 0, gulum: 0.9 }, goz: { tip: 'kapali' }, kas: { yuk: 0.4, kiz: 0 }, don: 0, basEgim: -6 + 2 * Math.sin(t * 0.8) });
    k.elA = [-1.9, 0.75]; k.elB = [1.95, 0.75]; k.elTipA = 'acik'; k.elTipB = 'acik'; k.elAciA = derece(-20); k.elAciB = derece(20);
    const p = oturan(420, SHL.oturak, 94, t, 1.1);
    Object.assign(p, { agiz: { acik: 0, gulum: 0.9 }, goz: { tip: 'mutlu' }, kas: { yuk: 0.5, kiz: 0 }, don: 0.25, basEgim: 9 });
    p.elA = [-0.8, 2.9]; p.elB = [0.8, 2.9]; p.elTipA = 'acik'; p.elTipB = 'acik';
    insanCiz(ctx, KARAKTER.hanim, p, t); insanCiz(ctx, KARAKTER.koca, k, t); bankOn(ctx);
    poset(ctx, 230, SHL.zemin - 150, 110, 140, '#f27a9b', 0, 'kalp'); poset(ctx, 320, SHL.zemin - 130, 96, 120, '#4a8aa8', 0.05, 'yildiz');
    this.k2 = k;
  }, function (ctx, t) { const [x, y] = ekrana(this.k, kafaDunya(this.k2, -0.6, -1.5)); kalpler(ctx, x, y, t, 36.4, 0.8); }),
];
