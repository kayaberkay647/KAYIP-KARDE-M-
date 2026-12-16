// SOĞAN YOK Kİ — çekim listesi: her çekim {a, b, kam, dunya(), arayuz()}
// Göz yormasın: az çekim, kamera yalnızca yavaşça yaklaşır; sarsıntı, ani zoom, flaş yok. Geçişler yumuşak (ana.js).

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
const icinde = (t, a, b) => t >= a && t < b;
const KD = (hx, hy, sy, z, zoom = 0.035) => u => ({ hx, hy, sx: 540, sy, z: z * (1 + zoom * yumusak(u)) });
function olcekli(ctx, x, y, s, ciz) { if (s <= 0.01) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ciz(); ctx.restore(); }
const balonYazi = (metin, boyut, renk = KONTUR) => c => {
  c.font = `800 ${boyut}px ${YAZI_TIPI}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = renk; c.fillText(metin, 0, boyut * 0.06);
};
const kahkaha = (t, faz = 0, guc = 1) => ({ acik: (0.42 + 0.14 * Math.abs(Math.sin(t * 7.5 + faz))) * guc, sekil: 'A', gulum: 1 });

// kim ne zaman konuşuyor
const KONUSMA = [[0, 3.5, 'baskan'], [3.56, 4.36, 'baskan'], [4.52, 4.82, 'baba'], [4.98, 5.64, 'baskan'], [5.68, 6.54, 'baba'],
  [6.7, 11.18, 'baskan'], [11.28, 13.6, 'baskan'], [13.64, 15.34, 'baskan'], [15.56, 16.22, 'baskan'], [16.62, 17.1, 'oglan'],
  [17.24, 17.82, 'baskan'], [17.86, 18.06, 'oglan'], [18.16, 19.18, 'baskan'], [19.32, 21.02, 'baba'], [21.16, 21.74, 'baskan'],
  [21.84, 22.62, 'baba'], [22.66, 25.26, 'baskan']];
const konusuyor = (kim, t) => KONUSMA.some(([a, b, k]) => k === kim && t >= a && t < b);
function konus(p, kim, t, gulum = 0.15) {
  if (!konusuyor(kim, t)) return;
  const a = sesAgiz(t); a.gulum = gulum; p.agiz = a; p.basY += a.acik * 0.02;
}

// ---------------------------------------------------------------- oda düzeni
// oturanlar: kanepe oturağında (kalça = oturak hizası); ayakta duranlar kanepenin arkasında
const YER = {
  cenk: [130, 74], baskan: [335, 80], baba: [565, 80], kiz: [735, 56], genc: [915, 72],   // [x, R]
  oglan2: [215, 62], oglan: [455, 60],
};
function oturan(kim, t, faz) {
  const [x, R] = YER[kim];
  return {
    x, y: OTURAK + 12 - 3.15 * R, R, basEgim: Math.sin(t * 0.8 + faz) * 2.5, basY: 0, don: 0,
    goz: { tip: 'acik', bak: [0, 0] }, kas: { yuk: 0.2, kiz: 0 }, agiz: { acik: 0, gulum: 0.3 },
    kirp: ((t + faz * 1.37) % 3.7) < 0.11, elA: [-0.62, 3.72], elB: [0.62, 3.72], elTipA: 'yumruk', elTipB: 'yumruk',
    bacak: { oturma: true },
  };
}
function ayakta(kim, t, faz) {
  const [x, R] = YER[kim], p = oturan(kim, t, faz);
  p.y = 1185 - 5.89 * R; p.bacak = { A: [-0.5, 5.55], B: [0.5, 5.55] }; p.elA = [-1.0, 3.3]; p.elB = [1.0, 3.3];
  p.elTipA = p.elTipB = 'yumruk'; p.elAciA = p.elAciB = undefined;
  return p;
}
// başkan: orijinal videodan baş eğimi ve çevirme (yarım güçte), konuşurken ağız
function baskanPoz(t) {
  const p = oturan('baskan', t, 0), i = kareNo(t);
  p.basEgim = YUZ.egim[i] * 0.5; p.don = YUZ.don[i] * 0.6; p.basX = YUZ.don[i] * 0.03;
  p.agiz.gulum = 0.35; p.kas.yuk = 0.25 + YUZ.kas[i] * 0.4;
  konus(p, 'baskan', t, 0.3);
  return p;
}
const KISILER = ['cenk', 'baskan', 'baba', 'kiz', 'genc'];
// tüm odayı çiz: pozlar = {kim: p}; eksik olanlar varsayılan pozla
const SEHPA = [540, 1560, 400, 110];
function odaCiz(ctx, t, pozlar, sogan_ = 0, arka = null, gizle = []) {
  oda(ctx, t);
  if (arka) arka();
  for (const kim of ['oglan2', 'oglan']) if (!gizle.includes(kim)) insanCiz(ctx, KARAKTER[kim], pozlar[kim] || ayakta(kim, t, kim.length), t);
  kanepeArka(ctx, 60, 1010);
  // başkan en son: jest yapan eli komşusunun önünde kalsın
  for (const kim of ['cenk', 'baba', 'kiz', 'genc', 'baskan']) {
    const p = pozlar[kim] || oturan(kim, t, kim.length * 0.7);
    // dizden kalkan el açılır (jest); dizdeki el yumruk kalır
    if (p.elTipA === 'yumruk' && p.elA[1] < 3.5) p.elTipA = 'acik';
    if (p.elTipB === 'yumruk' && p.elB[1] < 3.5) p.elTipB = 'acik';
    insanCiz(ctx, KARAKTER[kim], p, t);
  }
  const [x, y, rx, ry] = SEHPA;
  sehpa(ctx, x, y, rx, ry, t);
  if (sogan_ > 0.01) { const [tx, ty] = TABAK_MERKEZ(x, y, rx, ry); olcekli(ctx, tx, ty + ry * 0.05, sogan_, () => sogan(ctx, 0, 0, ry * 1.05)); }
}

// ---------------------------------------------------------------- çekimler
const CEKIMLER = [
  // S1 — kameraya: "Bugün açlıktan ağzı kokan, rezil, fakir, perişan bir aileyi ziyarete geldik."
  {
    a: 0, b: 3.53, kam: KD(400, 960, 800, 1.5),
    dunya(ctx, t, L, u) {
      ctx.save(); kamera(ctx, this.kam(u));
      const b = baskanPoz(t);
      b.goz.bak = [-0.1, 0];
      b.elB = anahtar(t, [[0.2, [0.62, 3.72]], [0.6, [1.55, 2.0]], [1.3, [1.6, 1.9]], [1.7, [1.35, 2.3]], [2.4, [1.45, 2.1]], [2.75, [2.05, 1.7]], [3.4, [2.0, 1.75]]]);
      b.elTipB = 'acik'; b.elAciB = derece(t < 2.6 ? 40 : 70);
      const baba = oturan('baba', t, 1); baba.goz.tip = 'bezgin'; baba.goz.bak = [-0.2, 0.4]; baba.agiz.gulum = -0.1; baba.kas = { yuk: 0.5, kiz: -0.4 };
      const cenk = oturan('cenk', t, 2); cenk.goz.tip = 'bezgin';
      odaCiz(ctx, t, { baskan: b, baba, cenk });
      ctx.restore();
    },
    arayuz(ctx, t) { kayitCercevesi(ctx, t, belir(t, 0.15)); },
  },
  // S2 — "Hükümetten memnun muyuz?" — "Değilim." — "Kaç yıldır fakirsin?" — "Doğuştan fakiriz."
  {
    a: 3.53, b: 6.65, kam: KD(470, 960, 860, 1.38),
    dunya(ctx, t, L, u) {
      ctx.save(); kamera(ctx, this.kam(u));
      const b = baskanPoz(t);
      b.don = 0.5; b.goz.bak = [0.85, 0];
      b.elB = anahtar(t, [[3.6, [0.62, 3.72]], [3.9, [1.6, 2.0]], [4.4, [1.6, 2.0]], [4.7, [0.62, 3.72]], [5.0, [1.6, 2.0]], [5.6, [1.6, 2.0]], [5.9, [0.62, 3.72]]]);
      b.elAciB = derece(40);
      if (t > 4.5 && t < 4.95) b.kas.yuk = 0.8;
      const baba = oturan('baba', t, 1);
      baba.don = -0.4; baba.goz.bak = [-0.8, 0]; baba.kas = { yuk: 0.1, kiz: 0.5 }; baba.agiz.gulum = -0.3;
      if (t > 5.6) {                                // "doğuştan": avuçlar yukarı, omuz silker
        baba.elA = anahtar(t, [[5.65, [-0.62, 3.72]], [5.95, [-1.5, 2.3]]]); baba.elB = anahtar(t, [[5.65, [0.62, 3.72]], [5.95, [1.5, 2.3]]]);
        baba.elAciA = derece(-40); baba.elAciB = derece(40); baba.kas = { yuk: 0.7, kiz: -0.3 };
        baba.basY = -0.03 * Math.sin(aralik(t, 5.9, 6.5) * Math.PI);
      }
      konus(baba, 'baba', t, -0.2);
      const kiz = oturan('kiz', t, 3); kiz.goz.bak = [-0.6, -0.2];
      odaCiz(ctx, t, { baskan: b, baba, kiz });
      ctx.restore();
    },
    arayuz() { },
  },
  // S3 — kameraya: "Arkadaşlar, burası yemin ediyorum bir kara delik. Şurda yarım saat kaldım, hayallerim mayallerim hiçbir şeyim yok."
  {
    a: 6.65, b: 11.24, kam: KD(385, 960, 840, 1.9),
    dunya(ctx, t, L, u) {
      ctx.save(); kamera(ctx, this.kam(u));
      const b = baskanPoz(t);
      b.goz.bak = [-0.1, 0];
      b.elB = anahtar(t, [[6.7, [0.62, 3.72]], [7.0, [1.5, 2.1]], [7.6, [0.45, 1.4]], [8.15, [0.45, 1.4]], [8.4, [1.9, 1.3]], [9.0, [1.9, 1.3]], [9.3, [1.5, 2.2]], [9.85, [0.62, 3.72]]]);
      b.elTipB = icinde(t, 7.5, 8.2) ? 'acik' : icinde(t, 8.35, 9.1) ? 'isaret' : 'acik';
      b.elAciB = icinde(t, 7.5, 8.2) ? derece(-70) : icinde(t, 8.35, 9.1) ? derece(35) : derece(40);
      if (icinde(t, 8.25, 9.5)) { b.goz.bak = [0.7, -0.5]; b.don = 0.3; }
      if (t > 9.8) {                                  // hayaller söner: üzgün
        const s = yumusak(aralik(t, 9.8, 10.4));
        b.kas = { yuk: 0.6 * s, kiz: -0.7 * s }; b.goz.tip = t > 10.3 ? 'yari' : 'acik'; b.basY += 0.05 * s; b.agiz.gulum = kar(0.3, -0.4, s);
        if (!konusuyor('baskan', t)) b.agiz = { acik: 0, gulum: -0.4 };
      }
      odaCiz(ctx, t, { baskan: b }, 0, () => karaDelik(ctx, 560, 650, 120, belir(t, 8.2, 0.6) * (1 - yumusak(aralik(t, 9.0, 9.35))), t), ['oglan', 'oglan2']);
      ctx.restore(); this.poz = b;
    },
    arayuz(ctx, t, L, u) {
      kayitCercevesi(ctx, t, 1);
      saatIkonu(ctx, 250, 400, 80, belir(t, 8.95) * (1 - yumusak(aralik(t, 9.75, 10.05))), t * 2);
      const k = this.kam(u), tepe = ekrana(k, kafaDunya(this.poz, 0.85, -1.3));
      const g = belir(t, 9.85) * (1 - yumusak(aralik(t, 10.85, 11.15))), soluk = yumusak(aralik(t, 10.35, 10.85));
      dusunceBulutu(ctx, 760, 360, 430, 280, tepe, g, c => {
        hayalEv(c, -120, 40, 100, soluk); hayalAraba(c, 40, 50, 110, soluk); hayalYildiz(c, 150, -10, 90, soluk);
      });
    },
  },
  // S4 — "Kardeşim Cenk 25 yaşında ama bu halde. Neden? Ülkenin sinirinden, stresinden."
  {
    a: 11.24, b: 15.5, kam: KD(250, 960, 880, 1.42),
    dunya(ctx, t, L, u) {
      ctx.save(); kamera(ctx, this.kam(u));
      const b = baskanPoz(t);
      b.don = -0.45; b.goz.bak = [-0.85, 0];
      b.elA = anahtar(t, [[11.3, [-0.62, 3.72]], [11.6, [-1.85, 1.7]], [13.5, [-1.85, 1.7]], [13.75, [-1.5, 2.1]], [14.0, [-1.85, 1.6]], [15.2, [-1.8, 1.7]]]);
      b.elB = anahtar(t, [[13.55, [0.62, 3.72]], [13.8, [1.5, 2.1]], [14.0, [0.62, 3.72]]]);
      b.elAciA = derece(-45); b.elAciB = derece(40);
      const cenk = oturan('cenk', t, 2);
      cenk.goz.tip = 'bezgin'; cenk.goz.bak = [0.6, 0.2]; cenk.don = 0.3; cenk.kas = { yuk: 0.55, kiz: -0.5 }; cenk.agiz = { acik: 0, gulum: -0.35 };
      cenk.basY = 0.06 + 0.035 * Math.max(0, Math.sin((t - 12.2) * 3.2)) * aralik(t, 12.2, 12.4);
      cenk.elA = [-0.62, 3.72]; cenk.elB = [0.62, 3.72];
      odaCiz(ctx, t, { baskan: b, cenk }, 0, null, ['oglan2']);     // Cenk'in üstü boş kalsın: kart ve stres bulutu
      ctx.restore(); this.cenk = cenk;
    },
    arayuz(ctx, t, L, u) {
      const k = this.kam(u), [x, y] = ekrana(k, kafaDunya(this.cenk, 0.0, -2.0));
      const e = belir(t, 11.95) * (1 - yumusak(aralik(t, 13.8, 14.05)));
      if (e > 0.01) {                                  // "25 YAŞINDA" kartı (altında: görünüş 65)
        ctx.save(); ctx.translate(Math.max(200, x + 30), y - 330); ctx.scale(e, e); ctx.rotate(derece(4));
        ctx.fillStyle = 'rgba(58,42,34,0.25)'; ctx.beginPath(); ctx.roundRect(-142, -92, 300, 200, 26); ctx.fill();
        ctx.beginPath(); ctx.roundRect(-150, -100, 300, 200, 26); boya(ctx, '#fffaf0', KONTUR, 7);
        yaziKonturlu(ctx, '25', 0, -30, 96, STIL.sari, 7);
        ctx.font = `800 34px ${YAZI_TIPI}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = KONTUR; ctx.fillText('YAŞINDA', 0, 40);
        const e2 = belir(t, 12.75, 0.4);
        if (e2 > 0.01) {
          ctx.save(); ctx.translate(95, 95); ctx.rotate(derece(-8)); ctx.scale(e2, e2);
          ctx.beginPath(); ctx.roundRect(-110, -30, 220, 60, 16); boya(ctx, '#e3625f', KONTUR, 6);
          yaziKonturlu(ctx, 'görünüş: 65', 0, 3, 34, '#ffffff', 4);
          ctx.restore();
        }
        ctx.restore();
      }
      const [bx, by] = ekrana(k, kafaDunya(this.cenk, 0.05, -2.6));
      stresBulutu(ctx, bx, by, 150, belir(t, 14.0, 0.5), t);
    },
  },
  // S5 — "Büyüyünce ne olacaksın?" — "Bilmiyorum." — "Yok mu bir şey?" — "Yok." — "Evet, gençlerin umudu yok."
  {
    a: 15.5, b: 19.28, kam: KD(420, 900, 770, 1.45),
    dunya(ctx, t, L, u) {
      ctx.save(); kamera(ctx, this.kam(u));
      const b = baskanPoz(t);
      const kameraya = t > 18.1;
      b.don = kameraya ? -0.1 : 0.35; b.goz.bak = kameraya ? [-0.1, 0] : [0.6, -0.75];
      b.elB = anahtar(t, [[15.55, [0.62, 3.72]], [15.85, [1.5, 1.7]], [16.3, [1.5, 1.7]], [16.6, [0.62, 3.72]], [17.2, [0.62, 3.72]], [17.45, [1.5, 1.8]], [17.9, [1.5, 1.8]], [18.2, [0.62, 3.72]], [18.4, [1.45, 2.2]], [19.2, [1.4, 2.3]]]);
      b.elAciB = derece(40);
      if (t > 18.3) { b.kas = { yuk: 0.6, kiz: -0.5 }; b.agiz.gulum = -0.3; }
      const o = ayakta('oglan', t, 5);
      o.goz.bak = [-0.6, 0.5]; o.don = -0.3; o.agiz.gulum = 0;
      const silk = zarfAc(t, 16.55, 17.25, 0.2, 0.25);
      o.elA = [kar(-1.0, -1.4, silk), kar(3.3, -0.4, silk)]; o.elB = [kar(1.0, 1.4, silk), kar(3.3, -0.4, silk)];   // eller yüz hizasında: "bilmem"
      o.elTipA = o.elTipB = silk > 0.3 ? 'acik' : 'yumruk'; o.elAciA = derece(-55); o.elAciB = derece(55); o.basEgim = 8 * silk;
      o.kas = { yuk: 0.4 + 0.5 * silk };
      if (icinde(t, 17.85, 18.4)) { o.basX = 0.08 * Math.sin((t - 17.85) * 18); o.don = -0.3 + 0.4 * Math.sin((t - 17.85) * 18); }
      konus(o, 'oglan', t, 0);
      const baba = oturan('baba', t, 1); baba.goz.bak = [-0.4, -0.3];
      odaCiz(ctx, t, { baskan: b, oglan: o, baba });
      ctx.restore();
    },
    arayuz(ctx, t) {
      kayitCercevesi(ctx, t, belir(t, 18.15));
      umutPili(ctx, 800, 430, 110, anahtar(t, [[18.5, 0.6], [19.05, 0.0]]), belir(t, 18.3));
    },
  },
  // S6 — baba: "Başkanım, gitmeden bir soğan kıralım." — "Hadi kıralım." (ellerini ovuşturur)
  {
    a: 19.28, b: 21.8, kam: KD(500, 980, 880, 1.48),
    dunya(ctx, t, L, u) {
      ctx.save(); kamera(ctx, this.kam(u));
      const baba = oturan('baba', t, 1);
      baba.don = -0.4; baba.goz.bak = [-0.8, 0]; baba.agiz.gulum = 0.5;
      baba.elA = anahtar(t, [[19.3, [-0.62, 3.72]], [19.6, [-1.6, 2.5]], [20.9, [-1.6, 2.5]], [21.2, [-0.62, 3.72]]]); baba.elAciA = derece(-80);
      konus(baba, 'baba', t, 0.4);
      const b = baskanPoz(t);
      b.don = 0.45; b.goz.bak = [0.85, 0];
      if (t > 21.0) {
        const ov = Math.sin(t * 11) * 0.12;
        b.elA = anahtar(t, [[21.0, [-0.62, 3.72]], [21.25, [-0.12 + ov, 2.05]]]); b.elB = anahtar(t, [[21.0, [0.62, 3.72]], [21.25, [0.12 + ov, 2.0]]]);
        b.elAciA = derece(80); b.elAciB = derece(-80); b.goz.tip = 'mutlu'; b.agiz.gulum = 0.9;
      }
      const kiz = oturan('kiz', t, 3); kiz.goz.bak = [-0.6, -0.2];
      odaCiz(ctx, t, { baskan: b, baba, kiz });
      ctx.restore();
    },
    arayuz() { },
  },
  // S7 — sehpa: "Soğan yok ki." — "Var mı?" — "Ben eklerim ya, Photoshop'la falan bir şeyler." → seçim çerçevesi + soğan belirir
  {
    a: 21.8, b: 25.3, kam: KD(470, 1450, 894, 1.3, 0.03),
    dunya(ctx, t, L, u) {
      ctx.save(); kamera(ctx, this.kam(u));
      const baba = oturan('baba', t, 1);
      baba.don = -0.3; baba.goz.bak = [-0.4, 0.6]; baba.kas = { yuk: 0.6, kiz: -0.4 }; baba.agiz.gulum = -0.1;
      if (t < 23.0) { baba.elB = anahtar(t, [[21.85, [0.62, 3.72]], [22.15, [0.75, -0.35]]]); baba.elTipB = 'acik'; baba.elAciB = derece(-160); }   // ensesini kaşır
      else baba.elB = anahtar(t, [[23.0, [0.75, -0.35]], [23.3, [0.62, 3.72]]]);
      if (t > 22.7 && t < 23.5) { baba.basX = 0.07 * Math.sin((t - 22.7) * 14); }   // "yok" diye başını sallar
      konus(baba, 'baba', t, -0.1);
      const b = baskanPoz(t);
      b.don = 0.3; b.goz.bak = t < 22.6 ? [0.5, 0.8] : t < 23.35 ? [0.85, 0] : [-0.1, 0];
      if (t > 23.35) {                                // "ben eklerim ya": parmak kaldırır, göz kırpar
        b.elB = anahtar(t, [[23.35, [0.62, 3.72]], [23.65, [1.35, 0.8]], [25.1, [1.35, 0.8]]]); b.elTipB = 'isaret'; b.elAciB = derece(8);
        b.goz.kirpSag = icinde(t, 24.0, 24.35); b.agiz.gulum = 0.7;
      }
      const kiz = oturan('kiz', t, 3); kiz.goz.bak = [-0.4, 0.5];
      if (icinde(t, 22.75, 23.45)) { kiz.basX = 0.08 * Math.sin((t - 22.75) * 14 + 1); }
      odaCiz(ctx, t, { baskan: b, baba, kiz }, belir(t, 24.6, 0.45));
      ctx.restore();
    },
    arayuz(ctx, t, L, u) {
      const k = this.kam(u), [tx, ty] = TABAK_MERKEZ(...SEHPA);
      const [x0, y0] = ekrana(k, [tx - 95, ty - 140]), [x1, y1] = ekrana(k, [tx + 95, ty + 40]);
      secimCercevesi(ctx, x0, y0, x1 - x0, y1 - y0, t, aralik(t, 24.15, 24.3) * (1 - aralik(t, 25.0, 25.3)));
      const [sx, sy] = ekrana(k, [tx, ty - 60]);
      isilti(ctx, sx - 110, sy - 40, 34, belir(t, 24.65, 0.35) * (1 - aralik(t, 25.1, 25.3)));
      isilti(ctx, sx + 115, sy + 10, 28, belir(t, 24.8, 0.35) * (1 - aralik(t, 25.1, 25.3)));
      const e = belir(t, 24.65) * (1 - aralik(t, 25.05, 25.3));
      if (e > 0.01) {                                  // "+ SOĞAN" etiketi
        ctx.save(); ctx.translate(sx + 190, sy - 150); ctx.scale(e, e); ctx.rotate(derece(-5));
        ctx.beginPath(); ctx.roundRect(-120, -40, 240, 80, 20); boya(ctx, '#5fb84a', KONTUR, 6);
        yaziKonturlu(ctx, '+ SOĞAN', 0, 4, 46, '#ffffff', 5);
        ctx.restore();
      }
    },
  },
  // S8 — geniş plan: herkes güler; tabakta "eklenmiş" soğan, başkan kameraya başparmak kaldırır
  {
    a: 25.3, b: 28.35, kam: KD(540, 1200, 1000, 1.08, 0.03),
    dunya(ctx, t, L, u) {
      ctx.save(); kamera(ctx, this.kam(u));
      const P = {};
      for (const kim of KISILER) { P[kim] = oturan(kim, t, kim.length * 0.7); P[kim].goz.tip = 'mutlu'; P[kim].agiz = kahkaha(t, kim.length, 0.9); P[kim].basY = 0.03 * Math.abs(Math.sin(t * 7.5 + kim.length)); }
      for (const kim of ['oglan2', 'oglan']) { P[kim] = ayakta(kim, t, kim.length); P[kim].goz.tip = 'mutlu'; P[kim].agiz = kahkaha(t, kim.length, 0.8); }
      P.cenk.goz.tip = 'bezgin'; P.cenk.agiz = { acik: 0, gulum: 0.4 }; P.cenk.kas = { yuk: 0.5, kiz: -0.4 };
      P.baskan.agiz = { acik: 0, gulum: 1 }; P.baskan.goz.tip = 'acik';
      P.baskan.elB = anahtar(t, [[25.4, [0.62, 3.72]], [25.75, [0.95, 1.25]]]); P.baskan.elTipB = t > 25.6 ? 'bas' : 'acik'; P.baskan.elAciB = 0;
      P.baba.elB = anahtar(t, [[25.5, [0.62, 3.72]], [25.9, [1.3, 1.7]], [27.2, [1.35, 1.6]], [27.6, [0.62, 3.72]]]); P.baba.elAciB = derece(30 + 15 * Math.sin(t * 5));
      odaCiz(ctx, t, P, 1);
      ctx.restore(); this.k = this.kam(u);
    },
    arayuz(ctx, t, L, u) {
      kayitCercevesi(ctx, t, 1);
      const k = this.kam(u), [tx, ty] = TABAK_MERKEZ(...SEHPA), [x, y] = ekrana(k, [tx, ty - 60]);
      isilti(ctx, x - 90, y - 50, 30, 0.8 + 0.2 * Math.sin(t * 2));
    },
  },
];
