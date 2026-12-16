// ÜMİTSİZ OLMA — çekim listesi: her çekim {a, b, kam, dunya(), arayuz()}
// Göz yormasın: kamera yalnızca yavaşça yaklaşır ya da yavaşça kayar; sarsıntı, ani zoom, flaş yok. Geçişler yumuşak (ana.js).
// Not: çekim nesnesinde durum saklarken this.a / this.b KULLANILMAZ (çekimin başlangıç/bitişidir) → this.poz, this.k…
const HOCA = { x: 540, y: 1000, R: 128 };                 // avluda bankta oturan hoca
const HOCA_KAFA = [HOCA.x, HOCA.y - 1.3 * HOCA.R];

// ---------------------------------------------------------------- yardımcılar
const kareNo = t => Math.min(SES.acik.length - 1, Math.max(0, Math.round(t * SES.fps)));
function sesAgiz(t, carp = 1) { const i = kareNo(t); return { acik: sinirla(SES.acik[i] * carp), sekil: SES.sekil[i] }; }
function kamera(ctx, k) { ctx.translate(k.sx, k.sy); ctx.scale(k.z, k.z); ctx.translate(-k.hx, -k.hy); }
const ekrana = (k, [x, y]) => [k.sx + (x - k.hx) * k.z, k.sy + (y - k.hy) * k.z];
const kafaDunya = (p, dx, dy) => { const [x, y] = kafaMerkezi(p); return [x + dx * p.R, y + dy * p.R]; };
const KS = (u, z, sy, zoom = 0.03) => ({ hx: HOCA_KAFA[0], hy: HOCA_KAFA[1], sx: 540, sy, z: z * (1 + zoom * yumusak(u)) });
const KD = (hx, hy, sy, z, zoom = 0.03) => u => ({ hx, hy, sx: 540, sy, z: z * (1 + zoom * yumusak(u)) });
const gecis = (t, a, b) => yumusak(aralik(t, a, b));
const karN = (a, b, u) => a.map((v, i) => kar(v, b[i], u));

function kisi(x, zemin, R, t, faz = 0) {
  return {
    x, y: zemin - 5.89 * R, R, basEgim: Math.sin(t * 0.9 + faz) * 2, basY: 0, don: 0,
    goz: { tip: 'acik', bak: [0, 0] }, kas: { yuk: 0.2, kiz: 0 }, agiz: { acik: 0, gulum: 0.2 },
    kirp: ((t + faz * 1.37) % 3.6) < 0.11, elA: [-1.05, 3.3], elB: [1.05, 3.3],
    bacak: { A: [-0.5, 5.55], B: [0.5, 5.55] },
  };
}
// yürüme: ayaklar sırayla kalkar, gövde hafifçe sallanır (genlik 0 → durur)
function yuru(p, t, hiz, genlik) {
  const f = t * Math.PI * 2 * hiz, s = Math.sin(f);
  p.bacak = { A: [-0.5, 5.55 - 0.24 * Math.max(0, s) * genlik], B: [0.5, 5.55 - 0.24 * Math.max(0, -s) * genlik] };
  p.egim = (p.egim || 0) + 2.2 * s * genlik; p.y -= 0.05 * p.R * Math.abs(s) * genlik;
  return s;
}
// arkadaki yumuşak ışık halesi (umut)
function hale(ctx, x, y, r, alfa, renk = '#ffe6a8') {
  if (alfa <= 0.01) return;
  const g = ctx.createRadialGradient(x, y, r * 0.1, x, y, r);
  g.addColorStop(0, rgba(renk, 0.55 * alfa)); g.addColorStop(1, rgba(renk, 0));
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
}

// ---------------------------------------------------------------- hoca: orijinal videodan baş (eğim, iniş-kalkış, dönüş),
// göz kırpma, kaş, sağ elin yeri ve şekli (işaret parmağı / açık el); ağız ses zarfından. Sol el dizinde durur.
function elTipi(kod, y) { return kod === 'i' ? 'isaret' : kod === 'a' && y < 2.2 ? 'acik' : 'yumruk'; }
function hocaPoz(t) {
  const i = kareNo(t), ag = sesAgiz(t);
  ag.gulum = 0.28 + YUZ.gul[i] * 0.18;
  // sağ el: mocap'teki el şekline göre üç duruş (işaret parmağı yüz hizasında / açık avuç / dizde), ±6 kare ortalamayla yumuşak geçiş
  let ex = 0, ey = 0, n = 0;
  for (let j = Math.max(0, i - 6); j <= Math.min(YUZ.elTipA.length - 1, i + 6); j++, n++) {
    const c = YUZ.elTipA[j], y = YUZ.elAy[j];
    const h = c === 'i' ? [-1.2, -0.12] : c === 'a' && y < 2.2 ? [-1.3, 0.85] : y < 1.6 ? [-1.12, 1.3] : [-0.66, 3.5];
    ex += h[0]; ey += h[1];
  }
  ex /= n; ey /= n;
  const c0 = YUZ.elTipA[i], tipA = ey > 2.6 ? 'yumruk' : c0 === 'i' ? 'isaret' : c0 === 'a' && YUZ.elAy[i] < 2.2 ? 'acik' : 'yumruk';
  return {
    x: HOCA.x, y: HOCA.y, R: HOCA.R,
    basEgim: YUZ.egim[i] * 0.7, basY: YUZ.egik[i] + ag.acik * 0.02, don: YUZ.don[i], basX: YUZ.don[i] * 0.04,
    goz: { tip: 'acik', bak: [YUZ.don[i] * 0.25, 0.1], kapak: 0.2 }, kas: { yuk: 0.4 + Math.max(0, YUZ.kas[i]) * 0.5, kiz: 0 },
    agiz: ag, kirp: YUZ.kirp[i] === '1' || ((t % 4.1) < 0.1),
    elA: [ex, ey], elTipA: tipA, elAciA: tipA === 'isaret' ? derece(-6) : tipA === 'acik' ? derece(-18) : undefined,
    elB: [0.66, 3.5], elTipB: 'yumruk',
    bacak: { oturma: true },
  };
}
function hocaCekimi(a, b, z, sy, safak, ayar, ek, arka) {
  return {
    a, b, kam: u => KS(u, z, sy, 0.03),
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k);
      const sf = typeof safak === 'function' ? safak(t) : safak;
      avlu(ctx, t, sf);
      if (arka) arka(ctx, t);
      avluBank(ctx, sf);
      const p = hocaPoz(t); if (ayar) ayar(p, t);
      insanCiz(ctx, KARAKTER.hoca, p, t);
      ctx.restore(); this.k = k; this.poz = p;
    },
    arayuz: ek || (() => { }),
  };
}

// ---------------------------------------------------------------- hikâye sahneleri
// kara taşlar: iki yığın (seccadenin iki yanında); her taşın yığındaki yeri ve havadaki yeri
const TASLAR = [];
{
  const r = rastgele(13);
  for (let k = 0; k < 10; k++) {
    const sol = k < 5, j = k % 5;
    const yer = [(sol ? 165 : 915) + [-38, 38, 0, -22, 24][j], 1610 + [0, 4, -36, -66, -62][j] * 0.9];
    const a = derece(198 + k * 16), hava = [540 + Math.cos(a) * 360, 1010 + Math.sin(a) * 330];
    TASLAR.push({ yer, hava, s: 26 + r() * 10, tohum: 100 + k, gecikme: [0, 4, 8, 2, 6, 1, 5, 9, 3, 7][k] * 0.085 });
  }
}

// ---------------------------------------------------------------- çekimler
const CEKIMLER = [
  // S1 — avlu, gece: "Bir mümin 50-100 sene günah işlemiş," → başlık kartı
  hocaCekimi(0, 1.9, 1.08, 820, 0, null,
    (ctx, t) => kart(ctx, 540, 230, 720, 150, '#4f9a8c', 'ÜMİTSİZ OLMA', null, belir(t, 0.1), -2)),

  // S2 — gece yolu: adam sırtında kara çuvalla yürür; durur, çuvalı bırakır, ellerini açıp tövbe eder, gözünden yaş süzülür
  {
    a: 1.9, b: 4.6, kam: KD(540, 1150, 1150, 1.0, 0.04),
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k);
      geceYolu(ctx, t, 0);
      const w = yumusak(aralik(t, 1.3, 3.1)) , R = kar(70, 90, w), zemin = kar(1480, 1640, w);
      const p = kisi(540, zemin, R, t, 1.3);
      const genlik = 1 - aralik(t, 2.75, 3.05);
      if (genlik > 0) yuru(p, t, 0.9, genlik);
      p.goz = { tip: 'bezgin', bak: [0, 0.5] }; p.kas = { yuk: 0.75, kiz: 0 }; p.agiz = { acik: 0, gulum: -0.2 }; p.basY = 0.08;
      // çuval: omuzda → yere bırakılır (3.05–3.4)
      const d = gecis(t, 3.05, 3.4), s = 1.45 * R;
      const omuz = [p.x + 0.95 * R, p.y - 0.55 * R], yer = [p.x + 2.35 * R, zemin - 1.55 * s - 8];
      const cv = karN(omuz, yer, d);
      hale(ctx, p.x, p.y + 0.5 * R, 520, gecis(t, 3.9, 4.6) * 0.9);
      cuval(ctx, cv[0], cv[1], s, kar(-0.32, 0, d), d);
      const tutma = [(cv[0] - p.x) / R, (cv[1] - p.y) / R + 0.08];
      p.elB = d < 0.55 ? tutma : karN([1.75, 1.95], [1.05, 3.3], gecis(t, 3.25, 3.45));
      // tövbe: eller açılır (avuçlar yukarı), baş eğik, gözler kapalı
      const du = gecis(t, 3.45, 3.85);
      if (du > 0) {
        p.elA = karN(p.elA, [-0.72, 1.55], du); p.elB = karN(p.elB, [0.72, 1.55], du);
        if (du > 0.4) { p.elTipA = p.elTipB = 'acik'; p.elAciA = derece(-8); p.elAciB = derece(8); }
        p.goz = { tip: 'kapali' }; p.basY = 0.12; p.kas = { yuk: 0.85, kiz: 0 };
      }
      insanCiz(ctx, KARAKTER.adam, p, t);
      ctx.restore(); this.k = k; this.poz = p;
    },
    arayuz(ctx, t) {
      if (t > 3.9) {                                   // gözyaşı
        const [x, y] = ekrana(this.k, kafaDunya(this.poz, 0.42, 0.22 + 0.35 * yumusak(aralik(t, 3.95, 4.6))));
        damla(ctx, x, y, 15, '#a9dcf6', belir(t, 3.9));
      }
    },
  },

  // S3 — eski duvar ve kapı: "bir daha o kötülüklerine dönmese," → kapıyı kapatır, kilitler, arkasını dönüp ışığa yürür
  {
    a: 4.6, b: 7.0, kam: u => ({ hx: kar(470, 610, yumusak(u)), hy: 1200, sx: 540, sy: 1150, z: 1.0 }),
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k);
      geceYolu(ctx, t, 0.5);
      hale(ctx, 1000, 1030, 640, 0.5 + 0.4 * gecis(t, 5.8, 7.0));
      const kapan = gecis(t, 4.62, 5.12), kilit = gecis(t, 5.35, 5.68);
      duvarKapi(ctx, t, 0.5 * (1 - kapan), kilit, 1 - gecis(t, 5.6, 6.3));
      const yur = gecis(t, 5.95, 7.2);
      const p = kisi(kar(520, 760, yur), 1585, 78, t, 0.7);
      if (t > 5.95) yuru(p, t, 1.0, 1);
      p.goz = { tip: 'acik', bak: [-0.8, 0.1] }; p.don = -0.5; p.kas = { yuk: 0.1, kiz: 0.35 }; p.agiz = { acik: 0, duz: true };
      // kapıyı iter (el kanat kenarında), sonra anahtarı çevirir
      const kenar = kar(KAPI.x0 + (KAPI.x1 - KAPI.x0) * kar(1, 0.22, 0.5), KAPI.x1, kapan);
      const hedef = t < 5.25 ? [kenar - 6, 1262] : [KAPI.x1 - 40 + 30 * kilit, 1262 + 10 * kilit];
      const elA = [(hedef[0] - p.x) / p.R, (hedef[1] - p.y) / p.R];
      const birak = gecis(t, 5.72, 6.0);
      p.elA = karN(elA, [-1.05, 3.3], birak); p.elTipA = birak > 0.5 ? 'yumruk' : 'acik';
      if (t < 5.72) p.egim = -5;
      if (t > 5.72) { p.goz = { tip: 'kapali' }; p.kas = { yuk: 0.3, kiz: 0 }; p.agiz = { acik: 0, gulum: 0.3 }; p.don = kar(-0.5, 0, birak); }
      if (t > 6.0) { p.goz = { tip: 'acik', bak: [0.7, -0.1] }; p.don = 0.4 * gecis(t, 6.0, 6.3); p.agiz = { acik: 0, gulum: 0.55 }; p.kas = { yuk: 0.35, kiz: 0 }; }
      insanCiz(ctx, KARAKTER.adam, p, t);
      ctx.restore(); this.k = k; this.poz = p;
    },
    arayuz() { },
  },

  // S4 — avlu, gece: "'Ben o kulumun bütün günahlarını…' — Buraya dikkat edin —" → işaret parmağı
  hocaCekimi(7.0, 10.9, 1.16, 800, 0.08, (p, t) => {
    const f = gecis(t, 9.6, 9.85) * (1 - gecis(t, 10.75, 11.0));
    if (f > 0) { p.elA = karN(p.elA, [-1.2, -0.12], f); if (f > 0.5) { p.elTipA = 'isaret'; p.elAciA = derece(-6); } p.kas.yuk = 0.6; }
  }),

  // S5 — şafakta oda, seccade: "'onların seyyiatlarını, günahlarını sevaba çeviririm.'" (Furkân 70)
  // yığılmış kara taşlar havalanır, birer birer nur küresine döner ve yükselir; adamın yüzü aydınlanır
  {
    a: 10.9, b: 15.4, kam: KD(540, 1080, 1060, 1.0, 0.04),
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k);
      safakOdasi(ctx, t, 0.45 + 0.45 * aralik(t, 10.9, 15.4));
      seccade(ctx, 540, 1350, 1690, 440, 610);
      hale(ctx, 540, 1080, 620, gecis(t, 13.6, 14.6));
      const R = 92, p = kisi(540, 0, R, t, 2.2); p.y = 1525 - 4.29 * R; p.bacak = { diz: true };
      p.elA = [-0.72, 1.6]; p.elB = [0.72, 1.6]; p.elTipA = p.elTipB = 'acik'; p.elAciA = derece(-8); p.elAciB = derece(8);
      p.goz = { tip: 'kapali' }; p.basY = 0.1; p.kas = { yuk: 0.55, kiz: 0 }; p.agiz = { acik: 0, gulum: 0.1 };
      if (t > 13.95) { p.goz = { tip: 'mutlu' }; p.basY = 0.1 - 0.12 * gecis(t, 13.95, 14.4); p.kizar = true; p.agiz.gulum = 0.75; p.kas = { yuk: 0.35, kiz: 0 }; }
      // taşlar (yerde yığın) — havalanmadan önce adamın arkasında kalmasınlar diye önce çizilir
      this.taslar = TASLAR.map((ts, j) => {
        const kalk = gecis(t, 11.6 + ts.gecikme, 12.6 + ts.gecikme);
        const [x, y] = karN(ts.yer, ts.hava, kalk);
        return [x, y + Math.sin(t * 1.6 + j) * 10 * kalk, ts, j];
      });
      insanCiz(ctx, KARAKTER.adam, p, t);
      for (const [x, y, ts, j] of this.taslar) {
        const don = gecis(t, 13.62 + ts.gecikme, 13.95 + ts.gecikme);
        const yuksel = Math.max(0, t - 14.6 - ts.gecikme) * 55;
        karaTas(ctx, x, y, ts.s * (1 - 0.6 * don), ts.tohum, 1 - don);
        nurKure(ctx, x, y - yuksel, 30 * belir(t, 13.62 + ts.gecikme, 0.45), Math.min(1, don * 1.5), t);
      }
      ctx.restore(); this.k = k; this.poz = p;
    },
    arayuz(ctx, t) { ayetKarti(ctx, 540, 250, 'Furkân', 70, belir(t, 11.2)); },
  },

  // S6 — tepe: "Allah o kullarına diyor: 'Kulum! Benim rahmetimden ümitsiz olma.'"
  // gece, çıplak ağacın yanında başı önde oturan adam → başını kaldırır; şafak söker, rahmet yağar, ağaç çiçek açar
  {
    a: 15.4, b: 20.0, kam: KD(560, 1100, 1080, 1.0, 0.04),
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k);
      const safak = 0.85 * gecis(t, 17.0, 19.9), yesil = gecis(t, 18.8, 19.9);
      tepe(ctx, t, safak, yesil);
      agac(ctx, TEPE.agacX, TEPE.agacY, 0.95, aralik(t, 18.7, 19.9), t);
      const R = 84, p = kisi(370, 0, R, t, 0.4); p.y = TEPE.tas + 12 - 3.15 * R; p.bacak = { oturma: true };
      p.elA = [-0.6, 3.68]; p.elB = [0.6, 3.68];
      p.goz = { tip: 'bezgin', bak: [0, 0.8] }; p.kas = { yuk: 0.8, kiz: 0 }; p.agiz = { acik: 0, gulum: -0.25 }; p.basY = 0.16; p.egim = -2;
      const kalk = gecis(t, 17.0, 17.5);
      if (kalk > 0) { p.basY = kar(0.16, -0.04, kalk); p.goz = { tip: 'acik', bak: [0.5, -0.8] }; p.kas = { yuk: 0.55, kiz: 0 }; p.agiz.gulum = 0; p.don = 0.25 * kalk; }
      if (t > 18.9) {
        const f = gecis(t, 18.9, 19.3);
        p.goz = { tip: 'mutlu' }; p.agiz = { acik: 0, gulum: 0.8 }; p.kizar = true; p.kas = { yuk: 0.3, kiz: 0 };
        p.elB = karN([0.6, 3.68], [1.3, 1.25], f); if (f > 0.5) { p.elTipB = 'acik'; p.elAciB = derece(20); }
      }
      hale(ctx, p.x, p.y, 420, gecis(t, 18.9, 19.8) * 0.8);
      insanCiz(ctx, KARAKTER.adam, p, t);
      rahmetBulutu(ctx, 650, 640, 430, belir(t, 17.55, 0.6), 0.9);
      rahmetYagmuru(ctx, 440, 860, 720, 1480, t, 17.6, gecis(t, 17.75, 18.2) * (1 - gecis(t, 19.5, 20.0)));
      ctx.restore(); this.k = k; this.poz = p;
    },
    arayuz() { },
  },

  // S7 — avlu, şafak: "Allah bütün günahları bağışlayandır." (Zümer 53) → "Rabbim bizi onun rahmetini uman kullarından eylesin."
  // hoca ellerini açıp dua eder; arkada nur küreleri yavaşça yükselir
  hocaCekimi(20.0, 26.5, 1.06, 820, t => 0.2 + 0.55 * aralik(t, 20.0, 26.5), (p, t) => {
    const f = gecis(t, 22.1, 22.55);
    if (f > 0) {
      p.elA = karN(p.elA, [-0.74, 1.72], f); p.elB = karN(p.elB, [0.74, 1.72], f);
      if (f > 0.5) { p.elTipA = p.elTipB = 'acik'; p.elAciA = derece(-8); p.elAciB = derece(8); }
      p.goz = { tip: 'acik', bak: [0, 0.6], kapak: 0.55 }; p.basY += 0.06 * f;
    }
    if (t > 25.75) { p.goz = { tip: 'kapali' }; p.agiz.gulum = 0.45; }
  }, (ctx, t) => ayetKarti(ctx, 540, 250, 'Zümer', 53, belir(t, 20.45) * (1 - gecis(t, 22.25, 22.6))),
  (ctx, t) => {
    for (let k = 0; k < 7; k++) {
      const t0 = 23.3 + k * 0.32, x = [190, 880, 300, 760, 110, 980, 640][k];
      if (t > t0) nurKure(ctx, x, 1150 - (t - t0) * 70, 22, Math.min(1, (t - t0) * 1.5), t);
    }
  }),
];
