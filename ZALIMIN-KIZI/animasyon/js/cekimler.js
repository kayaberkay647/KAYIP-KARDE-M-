// ZALIMIN KIZI — çekim listesi: her çekim {a, b, kam, dunya(), arayuz()}
// Göz yormasın: çekimler sakin, kamera yalnızca yavaşça yaklaşır/uzaklaşır; sarsıntı, ani zoom, flaş yok. Geçişler yumuşak (ana.js).
// Not: çekim nesnesinde durum saklarken this.a / this.b KULLANILMAZ (çekimin başlangıç/bitişidir) → this.poz, this.p…

// ---------------------------------------------------------------- yardımcılar
const kareNo = t => Math.min(SES.acik.length - 1, Math.max(0, Math.round(t * SES.fps)));
function sesAgiz(t, carp = 1) { const i = kareNo(t); return { acik: sinirla(SES.acik[i] * carp), sekil: SES.sekil[i] }; }
function anahtar(t, k) {
  if (t <= k[0][0]) return k[0][1].slice ? k[0][1].slice() : k[0][1];
  for (let i = 1; i < k.length; i++) if (t < k[i][0]) {
    const u = yumusak((t - k[i - 1][0]) / (k[i][0] - k[i - 1][0])), a = k[i - 1][1], b = k[i][1];
    return Array.isArray(a) ? a.map((v, j) => kar(v, b[j], u)) : kar(a, b, u);
  }
  const s = k[k.length - 1][1]; return s.slice ? s.slice() : s;
}
function kamera(ctx, k) { ctx.translate(k.sx, k.sy); ctx.scale(k.z, k.z); ctx.translate(-k.hx, -k.hy); }
const ekrana = (k, [x, y]) => [k.sx + (x - k.hx) * k.z, k.sy + (y - k.hy) * k.z];
const kafaDunya = (p, dx, dy) => { const [x, y] = kafaMerkezi(p); return [x + dx * p.R, y + dy * p.R]; };
const KD = (hx, hy, sy, z, zoom = 0.03) => u => ({ hx, hy, sx: 540, sy, z: z * (1 + zoom * yumusak(u)) });
function olcekli(ctx, x, y, s, ciz) { if (s <= 0.01) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ciz(); ctx.restore(); }
const HIZ = 6;                                            // scooter hızı (yol birimi / sn): çizgiler sakin akar

// ---------------------------------------------------------------- sürücü (anlatıcı): sesten ağız, sesten üretilen baş hareketi
const SURUCU = { x: 540, y: 900, R: 100 };
function surucuPoz(t) {
  const i = kareNo(t), ag = sesAgiz(t); ag.gulum = -0.1;
  const sal = Math.sin(t * 0.5);
  return {
    x: SURUCU.x + 6 * sal, y: SURUCU.y, R: SURUCU.R, egim: 1.5 * sal,
    basEgim: YUZ.egim[i], basY: YUZ.egik[i] + ag.acik * 0.02, don: YUZ.don[i] * 0.3, basX: 0,
    goz: { tip: 'acik', bak: [0, 0] }, kas: { yuk: 0.15 + YUZ.kas[i] * 0.85, kiz: 0 },
    agiz: ag, kirp: YUZ.kirp[i] === '1',
    elA: [-1.85, 2.1], elB: [1.85, 2.1], elTipA: 'yumruk', elTipB: 'yumruk', bacak: null,
    onKol: (c, R) => scooterOn(c, R, t, KARAKTER.surucu),
  };
}
function yolCiz(ctx, t, isik = 0) { aksamYolu(ctx, t, t * HIZ, isik); }

// ---------------------------------------------------------------- kadın: dokunuşlar zamana göre birikir
const DOKUNUS = { lens: 2.3, burun: 4.45, dolgu: 7.05, kaynak: 9.3 };
function kadinK(t) {
  const K = KARAKTER.kadin;
  const l = yumusak(aralik(t, 2.15, 2.45)), b = yumusak(aralik(t, 4.45, 4.8)), d = yumusak(aralik(t, 7.05, 7.6)), s = yumusak(aralik(t, 9.3, 10.2));
  return Object.assign({}, K, {
    iris: renkKar('#7a5236', '#4fc3f7', l),
    burunOlcek: kar(1.3, 0.7, b), burunBant: yumusak(aralik(t, 4.25, 4.45)) * (1 - yumusak(aralik(t, 4.85, 5.15))),
    dudak: kar(1.0, 1.55, d), ruj: renkKar('#d9737f', '#e0566e', d),
    sac: Object.assign({}, K.sac, { uzun: s }),
  });
}
const KADIN = { x: 540, y: 1080, R: 150 };
function kadinPoz(t, x = KADIN.x, y = KADIN.y, R = KADIN.R) {
  return {
    x, y, R, basEgim: Math.sin(t * 0.8) * 2.5, basY: 0, don: 0,
    goz: { tip: 'acik', bak: [0, 0] }, kas: { yuk: 0.35, kiz: 0 }, agiz: { acik: 0, gulum: 0.55 },
    kirp: (t % 3.7) < 0.1, elA: [-0.9, 2.45], elB: [0.9, 2.45], elTipA: 'acik', elTipB: 'acik', elAciA: derece(-150), elAciB: derece(150), bacak: null,
  };
}
const surat = p => { p.goz = { tip: 'yari', bak: [0.25, 0] }; p.kas = { yuk: 0, kiz: 0.7 }; p.agiz = { acik: 0, gulum: -0.6 }; p.basEgim = -6; };
function kadinSahnesi(ctx, t, p) {
  aynaOdasi(ctx, t);
  insanCiz(ctx, kadinK(t), p, t);
  makyajMasasi(ctx, KADIN.y + 2.6 * KADIN.R);
}
// üstte dört kutulu liste: doğal hâli dönerek yenisine çevrilir
const LISTE = [['GÖZ', 'LENS', 'lens'], ['BURUN', 'ESTETİK', 'burun'], ['DUDAK', 'DOLGU', 'dolgu'], ['SAÇ', 'KAYNAK', 'kaynak']];
function listeCiz(ctx, t, olcek = 1) {
  LISTE.forEach(([on, arka, k], i) => {
    const u = aralik(t, DOKUNUS[k] + 0.25, DOKUNUS[k] + 0.65);
    donenEtiket(ctx, 135 + i * 270, 150, 240, 120, u,
      { renk: '#ffffff', ust: 'DOĞAL', yazi: on, yaziRenk: '#8fd3f4' },
      { renk: '#f27a9b', ust: 'YENİ', ustRenk: '#ffffff', yazi: arka, yaziRenk: '#ffffff' }, olcek * belir(t, 1.45 + i * 0.08));
  });
}

// ---------------------------------------------------------------- çekimler
const CEKIMLER = [
  // S1 — yol: "Allah kadına göz verdi," → mavi scooterla akşam yolunda; söylenir
  {
    a: 0, b: 1.4, kam: KD(540, 1000, 960, 1.0, 0.03),
    dunya(ctx, t, L, u) {
      ctx.save(); kamera(ctx, this.kam(u)); yolCiz(ctx, t);
      insanCiz(ctx, KARAKTER.surucu, surucuPoz(t), t);
      ctx.restore();
    },
    arayuz(ctx, t) { ruzgar(ctx, 540, 900, 100, t, 0.8); },
  },
  // S2 — ayna: "…gitti lens taktı." → iki lens süzülür, gözler açık maviye döner
  {
    a: 1.4, b: 3.02, kam: KD(540, 900, 820, 1.3, 0.04),
    dunya(ctx, t, L, u) {
      ctx.save(); kamera(ctx, this.kam(u));
      const p = kadinPoz(t);
      if (t > 2.4 && t < 2.95) p.goz.tip = 'mutlu';
      kadinSahnesi(ctx, t, p);
      ctx.restore(); this.p = p;
    },
    arayuz(ctx, t, L, u) {
      listeCiz(ctx, t);
      const k = this.kam(u);
      for (const sg of [-1, 1]) {
        const [gx, gy] = ekrana(k, kafaDunya(this.p, sg * 0.38, 0.04));
        const g = yumusak(aralik(t, 1.8, 2.2));
        lens(ctx, kar(gx + sg * 220, gx, g), kar(gy - 300, gy, g), 34, belir(t, 1.75, 0.3) * (1 - aralik(t, 2.2, 2.4)));
        isilti(ctx, gx + sg * 70, gy - 60, 40, belir(t, 2.35, 0.3) * (1 - aralik(t, 2.75, 2.95)));
      }
    },
  },
  // S3 — ayna: "Burun verdi, gitti estetik yaptı." → bant, burun küçülür, bant çıkar
  {
    a: 3.02, b: 5.56, kam: KD(540, 930, 850, 1.42, 0.04),
    dunya(ctx, t, L, u) {
      ctx.save(); kamera(ctx, this.kam(u));
      const p = kadinPoz(t);
      if (t < 4.0) { p.goz.bak = [0, 0.55]; p.kas.yuk = 0.1; p.agiz.gulum = 0.1; }               // burnuna bakar
      if (t > 5.15) { p.goz.tip = 'mutlu'; p.agiz.gulum = 0.9; }
      kadinSahnesi(ctx, t, p);
      ctx.restore(); this.p = p;
    },
    arayuz(ctx, t, L, u) {
      listeCiz(ctx, t);
      const k = this.kam(u), [x, y] = ekrana(k, kafaDunya(this.p, 0, 0.36));
      isilti(ctx, x + 110, y - 70, 44, belir(t, 5.15, 0.3) * (1 - aralik(t, 5.4, 5.56)));
    },
  },
  // S4 — ayna: "Dudak verdi, gitti dolgu yaptı." → şırınga, dudaklar dolgunlaşır
  {
    a: 5.56, b: 8.2, kam: KD(540, 960, 880, 1.42, 0.04),
    dunya(ctx, t, L, u) {
      ctx.save(); kamera(ctx, this.kam(u));
      const p = kadinPoz(t);
      p.agiz = { acik: 0, gulum: t < 7.6 ? 0.2 : 0.5, smirk: t > 7.7 ? 0.3 : 0 };
      if (t > 7.7) p.goz = { tip: 'yari', bak: [0.3, 0] };                                        // "öpücük" havası
      kadinSahnesi(ctx, t, p);
      ctx.restore(); this.p = p;
    },
    arayuz(ctx, t, L, u) {
      listeCiz(ctx, t);
      const k = this.kam(u), [x, y] = ekrana(k, kafaDunya(this.p, 0.25, 0.64));
      const g = belir(t, 6.75, 0.35) * (1 - aralik(t, 7.65, 7.9));
      const yak = yumusak(aralik(t, 6.75, 7.05));
      siringa(ctx, x + kar(260, 40, yak), y - kar(160, 20, yak), 260, derece(-30), aralik(t, 7.05, 7.55), g);
      isilti(ctx, x + 60, y - 40, 36, belir(t, 7.65, 0.3) * (1 - aralik(t, 8.0, 8.2)));
    },
  },
  // S5 — ayna (geniş): "Saç verdi, gitti kaynak yaptı." → saçlar bele kadar uzar, dalgalanır
  {
    a: 8.2, b: 10.8, kam: KD(540, 1100, 970, 0.92, 0.03),
    dunya(ctx, t, L, u) {
      ctx.save(); kamera(ctx, this.kam(u));
      const p = kadinPoz(t);
      if (t < 9.2) { p.elB = [1.1, -0.6]; p.elAciB = derece(20); p.goz.bak = [0.5, -0.3]; }        // kısa saçını yoklar
      if (t > 10.2) { p.goz.tip = 'mutlu'; p.agiz.gulum = 0.9; p.basEgim = 6; }
      kadinSahnesi(ctx, t, p);
      ctx.restore(); this.p = p;
    },
    arayuz(ctx, t, L, u) {
      listeCiz(ctx, t);
      const k = this.kam(u);
      for (const [dx, dy, t0] of [[-1.3, 1.2, 9.6], [1.35, 2.0, 9.8], [-1.2, 3.0, 10.0]]) {
        const [x, y] = ekrana(k, kafaDunya(this.p, dx, dy));
        isilti(ctx, x, y, 38, belir(t, t0, 0.3) * (1 - aralik(t, t0 + 0.5, t0 + 0.75)));
      }
    },
  },
  // S6 — yol: "Ya bana söylesene şimdi neden surat asarsın ki, heee?" → düşüncede surat asan kız
  {
    a: 10.8, b: 14.2, kam: KD(540, 980, 960, 1.08, 0.04),
    dunya(ctx, t, L, u) {
      ctx.save(); kamera(ctx, this.kam(u)); yolCiz(ctx, t);
      const p = surucuPoz(t);
      if (t > 11.05 && t < 13.55) {                   // sağ elini gidondan kaldırıp açar
        p.elB = anahtar(t, [[11.05, [1.85, 2.1]], [11.4, [1.55, 0.8]], [13.25, [1.55, 0.8]], [13.55, [1.85, 2.1]]]); p.elTipB = 'acik'; p.elAciB = derece(40);
      }
      if (t > 13.6) { p.kas.yuk = 1; p.basEgim += 7; p.goz.tip = 'genis'; }
      insanCiz(ctx, KARAKTER.surucu, p, t);
      ctx.restore(); this.p = p;
    },
    arayuz(ctx, t, L, u) {
      ruzgar(ctx, 540, 900, 100, t, 0.7);
      dusunceBulutu(ctx, 780, 330, 420, 320, [640, 560], belir(t, 11.4, 0.5), c => {
        c.save(); c.beginPath(); c.ellipse(0, 0, 185, 135, 0, 0, Math.PI * 2); c.clip();
        const q = kadinPoz(t, 0, 0, 62); q.y = 25; surat(q); q.elA = [0.55, 1.95]; q.elB = [-0.55, 1.95]; q.elTipA = q.elTipB = 'yumruk';
        insanCiz(c, kadinK(99), q, t);
        c.restore();
      });
      const k = this.kam(u), [x, y] = ekrana(k, kafaDunya(this.p, -1.6, -0.9));
      sfxYazi(ctx, 'HEEE?', x - 40, y, 96, -8, belir(t, 13.68, 0.35), '#ffd23f', 1);
    },
  },
  // S7 — ayna: "Ya seni yaratan Rabbin bir kere memnun edememiş." → yeni hâliyle bile surat asar; ibre kırmızıda
  {
    a: 14.2, b: 17.15, kam: KD(540, 1080, 960, 0.95, 0.03),
    dunya(ctx, t, L, u) {
      ctx.save(); kamera(ctx, this.kam(u));
      const p = kadinPoz(t); surat(p);
      p.elA = [0.55, 1.95]; p.elB = [-0.55, 1.95]; p.elTipA = p.elTipB = 'yumruk';                // kollar kavuşturulmuş
      p.basEgim = -6 + Math.sin(t * 0.8) * 2;
      kadinSahnesi(ctx, t, p);
      ctx.restore();
    },
    arayuz(ctx, t) {
      listeCiz(ctx, t);
      const d = anahtar(t, [[14.4, 0.15], [15.6, 0.25], [16.5, 0.97]]);
      olcerKart(ctx, 830, 390, 125, d, 'MEMNUN DEĞİL', belir(t, 14.45), 4);
    },
  },
  // S8 — yol (yakın): "Ben nasıl seni memnun edeyim, heee?" → eli göğsünde, sonra açar
  {
    a: 17.15, b: 18.95, kam: KD(540, 860, 780, 1.5, 0.04),
    dunya(ctx, t, L, u) {
      ctx.save(); kamera(ctx, this.kam(u)); yolCiz(ctx, t);
      const p = surucuPoz(t);
      p.elB = anahtar(t, [[17.2, [1.85, 2.1]], [17.5, [0.35, 1.1]], [18.05, [0.35, 1.1]], [18.35, [1.6, 0.7]], [18.95, [1.6, 0.7]]]);
      p.elTipB = 'acik'; p.elAciB = t < 18.1 ? derece(-110) : derece(40);
      if (t > 18.6) { p.kas.yuk = 1; p.goz.tip = 'genis'; p.basEgim += 6; }
      insanCiz(ctx, KARAKTER.surucu, p, t);
      ctx.restore(); this.p = p;
    },
    arayuz(ctx, t, L, u) {
      const k = this.kam(u), [x, y] = ekrana(k, kafaDunya(this.p, -1.5, -0.9));
      sfxYazi(ctx, 'HEEE?', x - 20, y, 96, -8, belir(t, 18.68, 0.3), '#ffd23f', 1);
    },
  },
  // S9 — yol (geniş): "Zalımın kızı!" → gökyüzüne doğru bağırır; kamera yavaşça geri çekilir, scooter yoluna devam eder
  {
    a: 18.95, b: 21.75, kam: KD(540, 1000, 960, 1.1, -0.14),
    dunya(ctx, t, L, u) {
      ctx.save(); kamera(ctx, this.kam(u)); yolCiz(ctx, t, yumusak(aralik(t, 19.5, 21.5)));
      const p = surucuPoz(t);
      const bag = t < 21.5;
      if (bag) {
        p.agiz = sesAgiz(t, 1.25); p.agiz.gulum = 0; if (p.agiz.acik > 0.2) p.agiz.sekil = t < 20.1 ? 'A' : 'I';
        p.goz.tip = 'sikik'; p.kas = { yuk: 0, kiz: 0.8 }; p.basY = -0.06; p.basEgim = 4 * Math.sin(t * 1.2);
      }
      insanCiz(ctx, KARAKTER.surucu, p, t);
      ctx.restore(); this.p = p;
    },
    arayuz(ctx, t, L, u) {
      ruzgar(ctx, 540, 900, 100, t, 0.9);
      const k = this.kam(u), [x, y] = ekrana(k, kafaDunya(this.p, 0, -1.4));
      for (const [dx, a, t0] of [[-150, -20, 19.1], [150, 18, 19.3], [0, 0, 20.2]]) sfxYazi(ctx, '!', x + dx, y - 70 - (dx ? 0 : 40), 110, a, belir(t, t0, 0.3), '#ffd23f', 1 - aralik(t, 21.2, 21.6));
    },
  },
];
