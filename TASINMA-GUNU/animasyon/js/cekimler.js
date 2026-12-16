// TAŞINMA GÜNÜ — çekim listesi: her çekim {a, b, kam, dunya(), arayuz()}
// Göz yormasın: çekimler sakin, kamera yalnızca yavaşça yaklaşır; sarsıntı, ani zoom, flaş yok. Geçişler yumuşak (ana.js).
const ANL = { x: 560, y: 1060, R: 112 };                 // sahnedeki anlatıcı
const ANL_KAFA = [ANL.x, ANL.y - 1.3 * ANL.R];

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
// kamera: dünya noktası (hx, hy) ekranda (sx, sy)'de, z kat büyük
function kamera(ctx, k) { ctx.translate(k.sx, k.sy); ctx.scale(k.z, k.z); ctx.translate(-k.hx, -k.hy); }
const ekrana = (k, [x, y]) => [k.sx + (x - k.hx) * k.z, k.sy + (y - k.hy) * k.z];
const kafaDunya = (p, dx, dy) => { const [x, y] = kafaMerkezi(p); return [x + dx * p.R, y + dy * p.R]; };
const icinde = (t, a, b) => t >= a && t < b;
const KS = (u, z, sy, zoom = 0.03) => ({ hx: ANL_KAFA[0], hy: ANL_KAFA[1], sx: 540, sy, z: z * (1 + zoom * yumusak(u)) });
const KD = (hx, hy, sy, z, zoom = 0.03) => u => ({ hx, hy, sx: 540, sy, z: z * (1 + zoom * yumusak(u)) });

// kim ne zaman konuşuyor (diğer zamanlarda anlatıcının sesi dış ses)
const KONUSMA = [[19.78, 22.36, 'anlatici'], [22.52, 23.40, 'kadin'], [26.25, 26.75, 'nak1'], [27.44, 28.06, 'anlatici'], [29.26, 30.06, 'kadin'],
  [30.08, 31.2, 'anlatici'], [35.46, 38.16, 'nak1'], [43.85, 45.45, 'kadin'], [55.6, 58.78, 'anlatici'], [59.26, 60.76, 'nak1'], [63.9, 64.94, 'anlatici'], [65.08, 66.54, 'nak1']];
const konusuyor = (kim, t) => KONUSMA.some(([a, b, k]) => k === kim && t >= a && t < b);

// ayakta duran kişi: zemin = ayak hizası
function kisi(x, zemin, R, t, faz = 0) {
  return {
    x, y: zemin - 5.89 * R, R, basEgim: Math.sin(t * 0.9 + faz) * 2.5, basY: 0, don: 0,
    goz: { tip: 'acik', bak: [0, 0] }, kas: { yuk: 0.2, kiz: 0 }, agiz: { acik: 0, gulum: 0.35 },
    kirp: ((t + faz * 1.37) % 3.6) < 0.11, elA: [-1.0, 3.3], elB: [1.0, 3.3],
    bacak: { A: [-0.5, 5.55], B: [0.5, 5.55] },
  };
}
function konus(p, kim, t, gulum = 0.15) {
  if (!konusuyor(kim, t)) return;
  const a = sesAgiz(t); a.gulum = gulum; p.agiz = a; p.basY += a.acik * 0.02;
}
function bagir(p, t, faz = 0) {
  p.agiz = { acik: 0.6 + 0.22 * Math.abs(Math.sin(t * 7 + faz)), sekil: 'A', gulum: -0.25 };
  p.kas = { yuk: 0, kiz: 1 }; p.basY += 0.015 * Math.sin(t * 7 + faz);
}
function yuru(p, t, hiz = 1, faz = 0, guc = 1) {
  if (guc <= 0.001) return;
  const a = t * 7 * hiz + faz, s = Math.sin(a), c = Math.cos(a);
  p.bacak = { A: [-0.5 + 0.42 * s * guc, 5.55 - Math.max(0, c) * 0.28 * guc], B: [0.5 - 0.42 * s * guc, 5.55 - Math.max(0, -c) * 0.28 * guc] };
  p.y -= (1 - Math.abs(s)) * 0.04 * p.R * guc;
  p.elA = [p.elA[0] - 0.18 * s * guc, p.elA[1]]; p.elB = [p.elB[0] - 0.18 * s * guc, p.elB[1]];
}
// kurutma makinesi koltuk altında: makine gövdenin yanında, kol üstünden sarılır
const koltukAlti = p => { p.onKol = (c, R) => kurutmaMakinesi(c, 2.0 * R, 3.3 * R, 2.4 * R, -0.05, false); p.elB = [2.3, 1.45]; p.elTipB = 'acik'; p.elAciB = derece(150); };
const elleBelde = p => { p.elA = [-1.25, 2.9]; p.elB = [1.25, 2.9]; p.elTipA = p.elTipB = 'yumruk'; };
const kahkaha = (t, faz = 0, guc = 1) => ({ acik: (0.42 + 0.14 * Math.abs(Math.sin(t * 7.5 + faz))) * guc, sekil: 'A', gulum: 1 });
function olcekli(ctx, x, y, s, ciz) { if (s <= 0.01) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ciz(); ctx.restore(); }
const balonYazi = (metin, boyut, renk = KONTUR) => c => {
  c.font = `800 ${boyut}px ${YAZI_TIPI}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = renk; c.fillText(metin, 0, boyut * 0.06);
};
function damla(ctx, x, y, s, renk = '#8fd3f4', alfa = 1) {        // ter / gözyaşı
  if (alfa <= 0.01 || s < 1) return;
  ctx.save(); ctx.globalAlpha = alfa; ctx.translate(x, y);
  ctx.beginPath(); ctx.moveTo(0, -s); ctx.bezierCurveTo(s * 0.5, -s * 0.2, s * 0.75, s * 0.35, 0, s * 0.75); ctx.bezierCurveTo(-s * 0.75, s * 0.35, -s * 0.5, -s * 0.2, 0, -s); ctx.closePath();
  boya(ctx, renk, KONTUR, Math.max(2.5, s * 0.16));
  ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.beginPath(); ctx.ellipse(-s * 0.18, s * 0.22, s * 0.1, s * 0.17, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
function gunes(ctx, x, y, r) {
  ctx.strokeStyle = '#ffd86b'; ctx.lineWidth = 12; ctx.lineCap = 'round';
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * r * 1.3, y + Math.sin(a) * r * 1.3); ctx.lineTo(x + Math.cos(a) * r * 1.6, y + Math.sin(a) * r * 1.6); ctx.stroke(); }
  daire(ctx, x, y, r, '#ffe07a', 6);
}
const ipYumagi = (c, el, R, k = 1) => { if (k <= 0.05) return; daire(c, el[0], el[1] + 0.12 * R, 0.36 * R * k, '#c8a46a', 5); daire(c, el[0], el[1] + 0.12 * R, 0.16 * R * k, '#a98446', 4); };

// sahnedeki anlatıcı: orijinal videodan baş eğimi, başı indirme/kaldırma, göz kırpma, kaş, gülümseme + ses zarfından ağız
function sahnePoz(t) {
  const i = kareNo(t), ag = sesAgiz(t);
  ag.gulum = 0.2 + YUZ.gul[i] * 0.8;
  return {
    x: ANL.x, y: ANL.y, R: ANL.R,
    basEgim: YUZ.egim[i] * 0.8, basY: YUZ.egik[i] + ag.acik * 0.02, don: YUZ.don[i], basX: YUZ.don[i] * 0.04,
    goz: { tip: 'acik', bak: [YUZ.don[i] * 0.25, 0] }, kas: { yuk: 0.15 + YUZ.kas[i] * 0.8, kiz: 0 },
    agiz: ag, kirp: YUZ.kirp[i] === '1' || ((t % 3.9) < 0.1),
    elA: [-0.72, 0.5], elTipA: 'yumruk', esyaA: (c, el, R) => mikrofon(c, el, R, 0.24),
    elB: [1.0, 3.3], elTipB: 'acik', elAciB: derece(30),
    bacak: { A: [-0.55, 5.55], B: [0.55, 5.55] },
  };
}

// ---------------------------------------------------------------- çekimler
const CEKIMLER = [
  // S1 — sahne: "Sonra çocuklar arka arkaya doğunca bir gerginlik oldu tabii evde." → düşünce bulutunda iki bebek, GERGİNLİK ölçeri
  {
    a: 0, b: 3.36, kam: u => KS(u, 1.3, 760),
    dunya(ctx, t, L, u) {
      ctx.save(); kamera(ctx, this.kam(u)); sahne(ctx, t);
      const p = sahnePoz(t);
      p.elB = anahtar(t, [[0.15, [1.0, 3.3]], [0.55, [1.75, 1.95]], [1.35, [1.8, 1.75]], [1.75, [1.25, 2.6]], [2.3, [1.45, 1.55]], [3.2, [1.3, 2.25]]]);
      p.elAciB = derece(t < 1.6 ? 35 : 10);
      if (t > 2.1) p.kas.yuk = Math.max(p.kas.yuk, 0.55);
      insanCiz(ctx, KARAKTER.anlatici, p, t);
      ctx.restore(); this.p = p;
    },
    arayuz(ctx, t, L, u) {
      const k = this.kam(u), tepe = ekrana(k, kafaDunya(this.p, 0.8, -1.3)), durum = t > 2.05 ? 'aglama' : 'uyku';
      dusunceBulutu(ctx, 790, 370, 400, 270, tepe, belir(t, 0.3), c => {
        olcekli(c, -100, 0, belir(t, 0.55, 0.4), () => bebekCiz(c, 0, 0, 50, durum, t));
        olcekli(c, 60, 12, belir(t, 1.05, 0.4), () => bebekCiz(c, 0, 0, 50, durum, t + 0.3));
      });
      olcerKart(ctx, 255, 390, 100, 0.12 + 0.76 * yumusak(aralik(t, 2.1, 2.9)), 'GERGİNLİK', belir(t, 1.85), -4);
    },
  },
  // S2 — koliler, salon: "O dönemde bir de ev taşıma durumumuz oldu. Adamlar evi taşımaya geldi." → kapı çalınır, nakliyeciler girer
  {
    a: 3.36, b: 7.45, kam: KD(560, 1520, 1680, 1.14),
    dunya(ctx, t, L, u) {
      ctx.save(); kamera(ctx, this.kam(u));
      salonTasinma(ctx, t, yumusak(aralik(t, 6.45, 6.95)));
      if (t > 6.6) {                                 // kapı aralığında beliren nakliyeciler
        ctx.save(); ctx.beginPath(); ctx.rect(105, 460, 195, 780); ctx.clip();
        const m2 = kisi(kar(-60, 262, yumusak(aralik(t, 6.95, 7.6))), 1192, 62, t, 2);
        yuru(m2, t, 1, 1, 1 - yumusak(aralik(t, 7.45, 7.6)));
        m2.goz.bak = [0.7, 0.1]; m2.agiz.gulum = 0.7;
        insanCiz(ctx, KARAKTER.nak2, m2, t);
        const m1 = kisi(kar(-90, 168, yumusak(aralik(t, 6.7, 7.3))), 1196, 70, t, 1);
        yuru(m1, t, 1, 0, 1 - yumusak(aralik(t, 7.2, 7.35)));
        m1.goz.bak = [0.8, 0.1]; m1.agiz.gulum = 0.8;
        if (t > 7.05) { m1.elB = anahtar(t, [[7.05, [1.0, 3.3]], [7.35, [1.55, 0.2]]]); m1.elTipB = 'acik'; m1.elAciB = derece(10 + Math.sin(t * 6) * 8); }
        insanCiz(ctx, KARAKTER.nak1, m1, t);
        ctx.restore();
      }
      const kapiya = yumusak(aralik(t, 6.1, 6.4));
      const anne = kisi(930, 1545, 70, t, 3), kadin = kisi(745, 1500, 74, t, 4), adam = kisi(500, 1525, 82, t, 5);
      for (const p of [anne, kadin]) {
        p.elA = [-0.45, 2.15]; p.elB = [0.8, 1.75]; p.elTipA = p.elTipB = 'acik';
        p.onKol = (c, R) => bebekCiz(c, -0.15 * R, 1.75 * R, 0.5 * R, 'uyku', t);
        p.goz.bak = [kar(0, -0.85, kapiya), kar(0.55, 0, kapiya)]; p.agiz.gulum = 0.6;
      }
      adam.elA = anahtar(t, [[4.3, [-1.0, 3.3]], [4.7, [-1.75, 2.0]], [5.8, [-1.75, 2.0]], [6.1, [-1.0, 3.3]]]);
      adam.elB = anahtar(t, [[4.3, [1.0, 3.3]], [4.7, [1.75, 2.0]], [5.8, [1.75, 2.0]], [6.1, [1.0, 3.3]]]);
      adam.elTipA = adam.elTipB = 'acik'; adam.elAciA = derece(-40); adam.elAciB = derece(40);
      adam.goz.bak = [kar(0.2, -0.85, kapiya), 0];
      if (t > 6.1) adam.kas.yuk = 0.7;
      for (const p of [anne, kadin, adam]) p.don = -0.6 * kapiya;
      insanCiz(ctx, KARAKTER.kadin, kadin, t); insanCiz(ctx, KARAKTER.anlatici, adam, t); insanCiz(ctx, KARAKTER.anne, anne, t);
      ctx.restore();
    },
    arayuz(ctx, t, L, u) {
      const k = this.kam(u), e = belir(t, 4.45);
      if (e > 0.01) {                                // "TAŞINMA GÜNÜ" kartı
        ctx.save(); ctx.translate(540, 330); ctx.scale(e, e); ctx.rotate(derece(-2));
        ctx.fillStyle = 'rgba(58,42,34,0.25)'; ctx.beginPath(); ctx.roundRect(-262, -62, 540, 132, 30); ctx.fill();
        ctx.beginPath(); ctx.roundRect(-270, -70, 540, 132, 30); boya(ctx, '#f6b04a', KONTUR, 7);
        koli(ctx, -195, 36, 92, 72, '');
        yaziKonturlu(ctx, 'TAŞINMA GÜNÜ', 52, 0, 60, '#ffffff', 6);
        ctx.restore();
      }
      const [dx, dy] = ekrana(k, [190, 760]);
      sfxYazi(ctx, 'TAK', dx - 30, dy, 84, -10, belir(t, 6.1, 0.25), '#ffe58a', 1 - aralik(t, 6.75, 7.05));
      sfxYazi(ctx, 'TAK', dx + 60, dy + 110, 84, 8, belir(t, 6.3, 0.25), '#ffe58a', 1 - aralik(t, 6.85, 7.15));
    },
  },
  // S3 — buzdolabı: ip sarılır, nakliyeci laflarken dolabı sırtlanıp gider; anlatıcının ağzı açık kalır
  {
    a: 7.45, b: 13.6, kam: KD(620, 1480, 1680, 1.12),
    dunya(ctx, t, L, u) {
      ctx.save(); kamera(ctx, this.kam(u)); salonTasinma(ctx, t, 1);
      const R = 86, xm = t < 12.0 ? 400 : kar(400, -420, (t - 12.0) / 1.6);
      const m = kisi(xm, 1470, R, t, 1);
      const sar = aralik(t, 8.0, 9.6), kaldir = yumusak(aralik(t, 11.0, 11.85));
      m.goz.bak = [0.3, 0.1]; m.agiz.gulum = 0.6;
      // ip sarma → sohbet → kaldırma → sırtta taşıma
      const elB0 = [1.35, 1.9 + 0.8 * Math.sin((t - 8.0) * 4.2) * zarfAc(t, 8.0, 9.6, 0.25, 0.25)];
      const sohbet = yumusak(aralik(t, 9.6, 9.95));
      m.elB = [kar(elB0[0], 1.4, sohbet), kar(elB0[1], 2.3, sohbet)];
      m.elA = [-0.95, 2.9]; m.elTipB = 'acik'; m.elAciB = derece(-20);
      m.esyaA = (c, el, RR) => ipYumagi(c, el, RR, 1 - 0.7 * sar);
      if (t > 9.6) { m.esyaA = undefined; m.elA = [-1.0, 3.3]; }
      if (t > 9.75) { m.don = 0.55; m.goz.bak = [0.85, -0.1]; }
      if (icinde(t, 9.95, 11.0)) m.agiz = { acik: 0.3 * Math.abs(Math.sin(t * 6.5)), sekil: 'E', gulum: 0.6 };
      if (t > 11.0) {
        m.elA = [kar(-1.0, -1.15, kaldir), kar(3.3, -0.55, kaldir)];
        m.elB = [kar(1.4, 1.15, kaldir), kar(2.3, -0.55, kaldir)];
        m.elTipA = m.elTipB = 'yumruk'; m.elAciB = undefined;
        const egil = Math.sin(kaldir * Math.PI);
        m.y += egil * 0.22 * R; m.bacak = { A: [-0.55, 5.55 - egil * 0.22], B: [0.55, 5.55 - egil * 0.22], bukum: egil * 2 };
        m.kas.yuk = 0.5;
      }
      if (t > 12.0) { yuru(m, t, 1.1, 0, 1); m.don = 0.35; }
      // buzdolabı (nakliyecinin arkasında)
      const fx = kar(650, m.x, kaldir), fy = kar(1345, m.y + 2.25 * R, kaldir) - Math.sin(kaldir * Math.PI) * 90;
      buzdolabi(ctx, fx, fy, 560, sar, kar(0, -0.05, kaldir));
      insanCiz(ctx, KARAKTER.nak1, m, t);
      // anlatıcı
      const n = kisi(935, 1500, 80, t, 5);
      n.don = -0.3; n.goz.bak = t < 9.9 ? [-0.6, 0.2] : [-0.85, 0];
      if (icinde(t, 9.95, 11.0)) { n.agiz.gulum = 0.55; n.basY += 0.03 * Math.max(0, Math.sin((t - 9.95) * 6)); }
      if (t > 11.25) {
        const s = yumusak(aralik(t, 11.25, 11.55));
        n.goz.tip = 'genis'; n.agiz = { acik: 0.45 * s, sekil: 'O' }; n.kas.yuk = 0.9;
        n.elA = anahtar(t, [[11.3, [-1.0, 3.3]], [11.7, [-1.45, 2.1]]]); n.elB = anahtar(t, [[11.3, [1.0, 3.3]], [11.7, [1.45, 2.1]]]);
        n.elTipA = n.elTipB = 'acik'; n.elAciA = derece(-30); n.elAciB = derece(30);
      }
      insanCiz(ctx, KARAKTER.anlatici, n, t);
      ctx.restore(); this.m = m;
    },
    arayuz(ctx, t, L, u) {
      const k = this.kam(u), kuyruk = ekrana(k, kafaDunya(this.m, 0.7, -1.0));
      const g = belir(t, 9.95) * (1 - yumusak(aralik(t, 11.55, 11.85)));
      konusmaBalonu(ctx, 640, 640, 430, 150, kuyruk[0], kuyruk[1], g, balonYazi('Nerelisin abi?', 54));
      const [hx, hy] = ekrana(k, [520, 760]);
      sfxYazi(ctx, 'HOP!', hx, hy, 90, -8, belir(t, 11.35, 0.3), '#ffe58a', 1 - aralik(t, 11.9, 12.3));
    },
  },
  // S4 — annem ayrı, karım ayrı bağırıyor: nakliyeciler TABAK kolisini taşırken iki taraftan "DİKKAT!", "YAVAŞ!"
  {
    a: 13.6, b: 18.12, kam: KD(545, 1490, 1680, 1.12),
    dunya(ctx, t, L, u) {
      ctx.save(); kamera(ctx, this.kam(u)); salonTasinma(ctx, t, 1);
      const anne = kisi(165, 1535, 74, t, 3), kadin = kisi(925, 1520, 74, t, 4);
      const n2 = kisi(410, 1450, 72, t, 2), n1 = kisi(680, 1450, 80, t, 1);
      const bak = kar(-0.85, 0.85, yumusak(aralik(t, 15.45, 15.75)));
      for (const p of [n1, n2]) { p.goz.tip = 'genis'; p.goz.bak = [bak, 0]; p.don = bak * 0.5; p.agiz = { acik: 0.18, sekil: 'O' }; p.kas.yuk = 0.9; }
      n2.elB = [0.1, 1.5]; n2.elA = [-0.6, 2.4]; n1.elA = [-0.1, 1.95]; n1.elB = [0.6, 2.4];
      anne.goz.bak = [0.8, 0]; anne.don = 0.4; elleBelde(anne);
      if (t > 13.68) {
        bagir(anne, t, 0);
        anne.elB = anahtar(t, [[13.68, [1.25, 2.9]], [13.95, [1.75, 1.0]]]); anne.elB[1] += 0.1 * Math.sin(t * 5) * aralik(t, 13.95, 14.1);
        anne.elTipB = 'isaret'; anne.elAciB = derece(18 * Math.sin(t * 5));
      }
      elleBelde(kadin); kadin.kas.kiz = 0.7; kadin.goz.bak = [-0.8, 0]; kadin.don = -0.4; kadin.agiz.gulum = -0.3;
      if (t > 15.42) {
        bagir(kadin, t, 1.3);
        kadin.elA = anahtar(t, [[15.42, [-1.25, 2.9]], [15.7, [-1.85, 1.1]]]); kadin.elTipA = 'isaret'; kadin.elAciA = derece(-18 * Math.sin(t * 5 + 1));
      }
      insanCiz(ctx, KARAKTER.nak2, n2, t); insanCiz(ctx, KARAKTER.nak1, n1, t);
      koli(ctx, 545, 1215, 260, 180, 'TABAK');
      daire(ctx, 418, 1125, 0.29 * 72, KARAKTER.nak2.deri); daire(ctx, 672, 1125, 0.29 * 80, KARAKTER.nak1.deri);
      insanCiz(ctx, KARAKTER.kadin, kadin, t); insanCiz(ctx, KARAKTER.anne, anne, t);
      ctx.restore(); Object.assign(this, { anne, kadin, n1, n2 });
    },
    arayuz(ctx, t, L, u) {
      const k = this.kam(u);
      const a1 = ekrana(k, kafaDunya(this.anne, 0.35, -1.15)), a2 = ekrana(k, kafaDunya(this.kadin, -0.35, -1.15));
      bagirmaBalonu(ctx, 255, 700, 330, 180, a1[0], a1[1], belir(t, 13.75), 'DİKKAT!');
      bagirmaBalonu(ctx, 830, 680, 320, 180, a2[0], a2[1], belir(t, 15.5), 'YAVAŞ!');
      for (const [p, dx, t0] of [[this.n1, 1.05, 16.4], [this.n2, -1.05, 16.6]]) {
        const [x, y] = ekrana(k, kafaDunya(p, dx, -0.45));
        damla(ctx, x, y + Math.max(0, t - t0) * 8, 22 * belir(t, t0, 0.35));
      }
    },
  },
  // S5 — "Bunları salona çektim, kapattım kapıyı. Ne yapıyorsunuz? Beni mi öldürtmeye çalışıyorsunuz?" — "Ne alakası var?"
  {
    a: 18.12, b: 23.6, kam: KD(540, 1480, 1660, 1.1, 0.04),
    dunya(ctx, t, L, u) {
      ctx.save(); kamera(ctx, this.kam(u));
      salonTasinma(ctx, t, 1 - yumusak(aralik(t, 19.0, 19.35)));
      const e = yumusak(aralik(t, 17.95, 18.95)), e2 = yumusak(aralik(t, 18.05, 18.9)), yg = zarfAc(t, 17.9, 18.95, 0.05, 0.15);
      const anne = kisi(kar(330, 860, e), kar(1250, 1500, e), kar(62, 72, e), t, 3);
      const kadin = kisi(kar(190, 640, e), kar(1230, 1478, e), kar(64, 74, e), t, 4);
      const adam = kisi(kar(70, 300, e2), kar(1210, 1492, e2), kar(70, 82, e2), t, 5);
      // içeri sürükle → kapıyı kapat → azarla
      adam.elA = anahtar(t, [[18.1, [-1.7, 2.0]], [18.9, [-1.7, 2.0]], [19.1, [-2.0, 1.9]], [19.4, [-2.0, 1.9]], [19.65, [-1.0, 3.3]], [20.0, [-1.7, 1.6]], [22.2, [-1.75, 1.55]], [22.5, [-1.0, 3.3]]]);
      adam.elB = anahtar(t, [[18.1, [1.7, 2.0]], [18.9, [1.7, 2.0]], [19.3, [1.0, 3.3]], [19.7, [1.0, 3.3]], [20.0, [1.7, 1.6]], [20.9, [1.75, 1.55]], [21.2, [0.6, 1.35]], [22.25, [0.6, 1.35]], [22.5, [1.0, 3.3]]]);
      adam.elTipA = adam.elTipB = 'acik'; adam.elAciA = derece(-35); adam.elAciB = derece(35);
      if (icinde(t, 21.1, 22.3)) { adam.elTipB = 'isaret'; adam.elAciB = derece(-90); }
      adam.goz.bak = t < 19.4 ? [-0.6, 0] : [0.85, 0]; adam.don = t < 19.4 ? -0.4 : 0.45;
      if (t > 19.7) { adam.kas.kiz = 0.6; adam.kas.yuk = 0.35; }
      konus(adam, 'anlatici', t, -0.1);
      for (const p of [anne, kadin]) {
        yuru(p, t, 1.1, p === anne ? 0 : 1.5, yg);
        if (t > 18.9) { elleBelde(p); p.goz.bak = [-0.8, 0]; p.don = -0.4; p.kas.kiz = 0.45; p.agiz.gulum = -0.2; }
      }
      yuru(adam, t, 1.1, 0.7, yg);
      if (t > 22.45) {                                // "Ne alakası var?"
        kadin.goz.tip = 'yari'; kadin.basEgim = -8 * yumusak(aralik(t, 22.45, 22.7));
        kadin.elA = anahtar(t, [[22.45, [-1.25, 2.9]], [22.7, [-1.8, 1.5]], [23.3, [-1.8, 1.5]], [23.55, [-1.25, 2.9]]]); kadin.elTipA = 'acik'; kadin.elAciA = derece(-60);
      }
      konus(kadin, 'kadin', t, -0.1);
      for (const p of [adam, kadin, anne].sort((a, b) => (a.y + 5.89 * a.R) - (b.y + 5.89 * b.R)))
        insanCiz(ctx, p === adam ? KARAKTER.anlatici : p === kadin ? KARAKTER.kadin : KARAKTER.anne, p, t);
      ctx.restore();
    },
    arayuz(ctx, t, L, u) {
      const [x, y] = ekrana(this.kam(u), [200, 760]);
      sfxYazi(ctx, 'KÜT', x, y, 86, -8, belir(t, 19.3, 0.3), '#ffe58a', 1 - aralik(t, 19.9, 20.25));
    },
  },
  // S6 — hayal: karısı adama bağırır → "Ne diyorsun?" → "Sen ne diyorsun?" → "Beni öldürecek!" (melek olup yükselir)
  {
    a: 23.6, b: 29.26, kam: KD(545, 1700, 1640, 1.2),
    dunya(ctx, t, L, u) {
      ctx.save(); kamera(ctx, this.kam(u)); hayalArka(ctx, t);
      const kadin = kisi(270, 1700, 76, t, 4), adam = kisi(545, 1712, 78, t, 5), nak = kisi(815, 1700, 95, t, 1);
      kadin.goz.bak = [0.85, 0]; kadin.don = 0.4; kadin.kas.kiz = 0.6; kadin.agiz.gulum = -0.2;
      kadin.elA = [-1.25, 2.9];
      kadin.elB = anahtar(t, [[23.7, [1.25, 2.9]], [23.95, [1.85, 1.0]], [25.0, [1.85, 1.0]], [25.3, [1.25, 2.9]]]);
      kadin.elTipB = icinde(t, 23.85, 25.15) ? 'isaret' : 'yumruk';
      if (icinde(t, 23.75, 25.1)) { bagir(kadin, t); kadin.elAciB = derece(15 * Math.sin(t * 5)); }
      // nakliyeci: önce kaşlar çatılır, sonra "Ne diyorsun?", en sonunda yumruk
      elleBelde(nak); nak.goz.bak = t < 27.2 ? [-0.8, 0] : [-0.55, 0]; nak.don = -0.4; nak.agiz.gulum = -0.4;
      nak.kas.kiz = kar(0.3, 1.0, yumusak(aralik(t, 25.2, 25.6))); nak.egim = -4 * yumusak(aralik(t, 25.2, 25.8));
      konus(nak, 'nak1', t, -0.3);
      if (t > 27.75) { nak.elB = anahtar(t, [[27.75, [1.25, 2.9]], [28.1, [1.55, 0.45]]]); nak.goz.tip = 'yari'; }
      // anlatıcı: ortada tedirgin → adamı gösterir → melek olur
      const melek = yumusak(aralik(t, 28.62, 29.6)), kanat = belir(t, 28.62, 0.5);
      adam.goz.bak = [Math.sin(t * 1.6) * 0.8, 0]; adam.kas.yuk = 0.7; adam.agiz.gulum = -0.1;
      adam.elA = [-0.3, 2.5]; adam.elB = [0.3, 2.5];
      if (t > 27.1) {
        adam.goz.bak = [0.85, 0]; adam.don = 0.4;
        adam.elB = anahtar(t, [[27.1, [0.3, 2.5]], [27.4, [1.85, 1.1]]]); adam.elTipB = 'isaret';
        konus(adam, 'anlatici', t, -0.1);
      }
      if (t > 28.5) {
        adam.goz = { tip: 'mutlu', bak: [0, 0] }; adam.agiz = { acik: 0, gulum: 0.9 }; adam.kas = { yuk: 0.6 }; adam.don = 0;
        adam.elA = [-0.18, 1.45]; adam.elB = [0.18, 1.45]; adam.elTipA = adam.elTipB = 'acik'; adam.elAciA = derece(10); adam.elAciB = derece(-10);
        adam.bacak = { A: [-0.28, 5.5], B: [0.28, 5.5] };
        adam.y -= 150 * melek; adam.basEgim = 6 * Math.sin(t * 2);
      }
      insanCiz(ctx, KARAKTER.kadin, kadin, t);
      if (kanat > 0.01) kanatlar(ctx, adam.x, adam.y + 0.8 * adam.R, adam.R * 1.55 * kanat, Math.sin(t * 4));
      if (melek > 0.01) {                             // altta yumuşak bulut
        ctx.save(); ctx.globalAlpha = Math.min(1, melek * 2);
        daireKumesi(ctx, [[adam.x - 130, 1715, 48], [adam.x - 65, 1695, 62], [adam.x, 1688, 72], [adam.x + 70, 1696, 60], [adam.x + 132, 1716, 46], [adam.x, 1725, 60]], '#ffffff', 6);
        ctx.restore();
      }
      insanCiz(ctx, KARAKTER.anlatici, adam, t);
      if (kanat > 0.01) { const [hx, hy] = kafaMerkezi(adam); hale(ctx, hx, hy - 1.45 * adam.R, 0.55 * adam.R * kanat); }
      insanCiz(ctx, KARAKTER.nak1, nak, t);
      ctx.restore(); Object.assign(this, { kadin, adam, nak });
    },
    arayuz(ctx, t, L, u) {
      const k = this.kam(u);
      hayalCercevesi(ctx, 1);
      const q1 = ekrana(k, kafaDunya(this.kadin, 0.5, -1.1)), q2 = ekrana(k, kafaDunya(this.nak, -0.4, -1.1)), q3 = ekrana(k, kafaDunya(this.adam, 0.3, -1.15));
      bagirmaBalonu(ctx, 280, 640, 290, 170, q1[0], q1[1], belir(t, 23.8) * (1 - yumusak(aralik(t, 25.3, 25.6))), 'HEY!');
      konusmaBalonu(ctx, 790, 640, 390, 150, q2[0], q2[1], belir(t, 26.2) * (1 - yumusak(aralik(t, 27.3, 27.55))), balonYazi('Ne diyorsun?!', 54));
      konusmaBalonu(ctx, 520, 560, 450, 150, q3[0], q3[1], belir(t, 27.4) * (1 - yumusak(aralik(t, 28.35, 28.6))), balonYazi('Sen ne diyorsun?!', 52));
      if (icinde(t, 24.3, 27.2)) { const [x, y] = ekrana(k, kafaDunya(this.adam, 1.0, -0.5)); damla(ctx, x, y + (t - 24.3) * 6, 22 * belir(t, 24.3, 0.35)); }
      const [ax, ay] = ekrana(k, kafaMerkezi(this.adam));
      isilti(ctx, ax - 150, ay - 60, 34, belir(t, 28.8, 0.4));
      isilti(ctx, ax + 160, ay + 40, 28, belir(t, 29.0, 0.4));
    },
  },
  // S7 — "Sen" diyor, "karışma." — "Ya bak, karışma da…"
  {
    a: 29.26, b: 31.25, kam: KD(565, 1485, 1700, 1.3),
    dunya(ctx, t, L, u) {
      ctx.save(); kamera(ctx, this.kam(u)); salonTasinma(ctx, t, 1);
      const kadin = kisi(370, 1480, 80, t, 4), adam = kisi(760, 1490, 84, t, 5);
      elleBelde(kadin); kadin.goz.bak = [0.8, 0]; kadin.don = 0.4; kadin.kas.kiz = 0.8; kadin.agiz.gulum = -0.2;
      kadin.elB = anahtar(t, [[29.2, [1.85, 1.05]], [30.0, [1.85, 1.05]], [30.35, [1.25, 2.9]]]);
      if (t < 30.15) { kadin.elTipB = 'isaret'; kadin.elAciB = derece(16 * Math.sin(t * 6)); }
      else kadin.goz.tip = 'yari';
      konus(kadin, 'kadin', t, -0.2);
      adam.goz.bak = [-0.8, 0]; adam.don = -0.4; adam.kas.yuk = 0.75;
      adam.elA = anahtar(t, [[29.2, [-1.45, 1.5]], [30.4, [-1.45, 1.5]], [30.7, [-1.85, 0.5]]]);
      adam.elB = anahtar(t, [[29.2, [1.45, 1.5]], [30.4, [1.45, 1.5]], [30.8, [1.0, 3.3]]]);
      adam.elTipA = t > 30.55 ? 'isaret' : 'acik'; adam.elTipB = 'acik'; adam.elAciA = t > 30.55 ? derece(-55) : derece(-15); adam.elAciB = derece(15);
      konus(adam, 'anlatici', t, 0.1);
      insanCiz(ctx, KARAKTER.kadin, kadin, t); insanCiz(ctx, KARAKTER.anlatici, adam, t);
      ctx.restore();
    },
    arayuz() { },
  },
  // S8 — "Biraz önce bağırdığın adam kolunun altına kurutma makinesini aldı." → ıslık çalarak, tek kolla 60 kiloluk makine
  {
    a: 31.25, b: 35.45, kam: KD(600, 1200, 1235, 1.3),
    dunya(ctx, t, L, u) {
      ctx.save(); kamera(ctx, this.kam(u)); salonTasinma(ctx, t, 1);
      const m = kisi(kar(740, 360, aralik(t, 31.1, 35.6)), 1470, 88, t, 1);
      koltukAlti(m);
      yuru(m, t, 0.75, 0, 1);
      m.elB = [2.3, 1.45];
      m.goz.bak = [-0.4, 0]; m.agiz.gulum = 0.7; m.don = -0.3;
      if (t > 33.6) { m.goz.tip = 'mutlu'; m.agiz = { acik: 0.22, sekil: 'U', gulum: 0 }; m.basEgim = 5 * Math.sin(t * 3); }
      insanCiz(ctx, KARAKTER.nak1, m, t);
      ctx.restore(); this.m = m;
    },
    arayuz(ctx, t, L, u) {
      const k = this.kam(u), m = this.m;
      const [cx, cy] = ekrana(k, [m.x + 2.0 * m.R, m.y + 0.9 * m.R]);
      const e = belir(t, 32.75);
      if (e > 0.01) {                                // "60 KG" etiketi (makinenin üstünde)
        ctx.save(); ctx.translate(cx + 30, cy - 120);
        ctx.strokeStyle = KONTUR; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 40 * e); ctx.lineTo(-20 * e, 105 * e); ctx.stroke();
        ctx.scale(e, e); ctx.rotate(derece(6));
        ctx.beginPath(); ctx.roundRect(-115, -50, 230, 100, 22); boya(ctx, '#ffe58a', KONTUR, 7);
        yaziKonturlu(ctx, '60 KG', 0, 5, 62, STIL.kirmizi, 5);
        ctx.restore();
      }
      // ıslık notaları
      const [ax, ay] = ekrana(k, kafaDunya(m, 0.1, 0.65));
      for (let i = 0; i < 4; i++) {
        const t0 = 33.75 + i * 0.42, v = t - t0; if (v <= 0) continue;
        nota(ctx, ax + 40 + v * 70, ay - 30 - v * 95 + Math.sin(v * 4 + i) * 10, 46 * belir(t, t0, 0.3), 1 - aralik(v, 0.9, 1.35));
      }
    },
  },
  // S9 — "Elim boş gitmeyeyim, şu kutuyu versene, kolumun altına" → kutuyu gösterir, koltuk altını açar
  {
    a: 35.45, b: 38.35, kam: KD(450, 1500, 1690, 1.12),
    dunya(ctx, t, L, u) {
      ctx.save(); kamera(ctx, this.kam(u)); salonTasinma(ctx, t, 1);
      const adam = kisi(165, 1500, 80, t, 5), m = kisi(650, 1470, 88, t, 1);
      adam.goz.bak = t < 36.9 ? [0.5, 0.5] : [0.85, -0.1]; adam.don = 0.35; adam.kas.yuk = 0.6; adam.agiz.gulum = 0;
      koltukAlti(m);
      m.elA = anahtar(t, [[35.5, [-1.0, 3.3]], [35.8, [-1.9, 2.75]], [36.75, [-1.9, 2.75]], [37.1, [-1.95, 0.05]]]);
      m.elTipA = t < 36.9 ? 'isaret' : 'acik'; m.elAciA = t < 36.9 ? derece(-125) : derece(-25);
      m.goz.bak = t < 36.9 ? [-0.6, 0.45] : [-0.75, 0.2]; m.don = -0.45; m.agiz.gulum = 0.6;
      if (t > 36.9) m.basEgim = -7 * yumusak(aralik(t, 36.9, 37.2));
      konus(m, 'nak1', t, 0.45);
      insanCiz(ctx, KARAKTER.anlatici, adam, t); insanCiz(ctx, KARAKTER.nak1, m, t);
      koli(ctx, 395, 1600, 220, 165, 'KİTAP');
      ctx.restore();
    },
    arayuz(ctx, t, L, u) {
      const [x, y] = ekrana(this.kam(u), [395, 1385]);
      const e = belir(t, 35.95) * (1 - aralik(t, 37.6, 37.9));
      if (e > 0.01) {                                // kutuyu gösteren ok
        ctx.save(); ctx.translate(x, y - 8 * Math.sin((t - 35.95) * 3)); ctx.scale(e, e);
        ctx.beginPath(); ctx.moveTo(-26, -70); ctx.lineTo(26, -70); ctx.lineTo(26, -10); ctx.lineTo(52, -10); ctx.lineTo(0, 40); ctx.lineTo(-52, -10); ctx.lineTo(-26, -10); ctx.closePath();
        boya(ctx, STIL.sari, KONTUR, 7);
        ctx.restore();
      }
    },
  },
  // S10 — "Ben o kutuyu yerden kaldıramadım ya!" → kıpkırmızı, kutu kımıldamaz; nakliyeci arkada sırıtır
  {
    a: 38.35, b: 40.05, kam: KD(540, 1150, 1080, 1.2),
    dunya(ctx, t, L, u) {
      ctx.save(); kamera(ctx, this.kam(u)); salonTasinma(ctx, t, 1);
      const m = kisi(150, 1320, 62, t, 1);
      koltukAlti(m); m.elA = [-1.25, 2.9];
      m.goz.tip = 'yari'; m.goz.bak = [0.8, 0.3]; m.don = 0.4; m.agiz = { acik: 0, gulum: 0.5, smirk: 1 };
      insanCiz(ctx, KARAKTER.nak1, m, t);
      const R = 90, a = kisi(540, 1640, R, t, 5);
      a.y += 0.75 * R; a.bacak = { A: [-0.95, 4.8], B: [0.95, 4.8], bukum: 3 };
      a.elA = [-1.6, 2.6]; a.elB = [1.6, 2.6];
      a.goz.tip = 'sikik'; a.kizar = true; a.kas = { yuk: 0, kiz: 0.85 }; a.agiz = { acik: 0.2, sekil: 'I', gulum: -0.2 };
      a.basEgim = 3 * Math.sin(t * 2.2);
      insanCiz(ctx, KARAKTER.anlatici, a, t);
      koli(ctx, 540, 1650, 270, 234, 'KİTAP');
      for (const sg of [-1, 1]) daire(ctx, a.x + sg * 1.6 * R, a.y + 2.6 * R, 0.29 * R, KARAKTER.anlatici.deri);
      ctx.restore(); this.a_ = a;
    },
    arayuz(ctx, t, L, u) {
      const k = this.kam(u), a = this.a_;
      const [x1, y1] = ekrana(k, kafaDunya(a, 1.05, -0.55)), [x2, y2] = ekrana(k, kafaDunya(a, -1.1, -0.3));
      damla(ctx, x1, y1 + Math.max(0, t - 38.7) * 10, 26 * belir(t, 38.7, 0.35));
      damla(ctx, x2, y2 + Math.max(0, t - 39.1) * 10, 22 * belir(t, 39.1, 0.35));
      const [sx, sy] = ekrana(k, kafaDunya(a, 0, -1.9));
      sfxYazi(ctx, 'ıııh!', sx + 30, sy - 40, 84, -6, belir(t, 38.6, 0.3), '#ffe58a', 1 - aralik(t, 39.75, 40.05));
    },
  },
  // S11 — sahne: "Ya, böyle insanlara bağırıyorsunuz dedim yani…"
  {
    a: 40.05, b: 43.0, kam: u => KS(u, 1.42, 790),
    dunya(ctx, t, L, u) {
      ctx.save(); kamera(ctx, this.kam(u)); sahne(ctx, t);
      const p = sahnePoz(t);
      p.elB = anahtar(t, [[40.1, [1.0, 3.3]], [40.45, [1.7, 1.8]], [41.2, [1.6, 1.9]], [41.5, [1.85, 1.5]], [42.1, [1.8, 1.6]], [42.6, [1.2, 2.6]]]);
      p.elB[1] += Math.sin(t * 3.2) * 0.07 * zarfAc(t, 40.45, 42.3, 0.2, 0.2);
      p.elAciB = derece(40);
      if (icinde(t, 41.4, 42.2)) p.kas.yuk = Math.max(p.kas.yuk, 0.6);
      insanCiz(ctx, KARAKTER.anlatici, p, t);
      ctx.restore();
    },
    arayuz() { },
  },
  // S12 — "Dediler ki bana: Sen yukarıya çık, kamyonun orada dur." → ikisi birden kapıyı gösterir
  {
    a: 43.0, b: 46.5, kam: KD(640, 1500, 1680, 1.13),
    dunya(ctx, t, L, u) {
      ctx.save(); kamera(ctx, this.kam(u)); salonTasinma(ctx, t, 1);
      const anne = kisi(380, 1510, 74, t, 3), kadin = kisi(620, 1495, 76, t, 4), adam = kisi(890, 1520, 82, t, 5);
      for (const [p, gec] of [[anne, 0.1], [kadin, 0]]) {
        elleBelde(p); p.goz.bak = t < 43.8 ? [0.8, 0] : [-0.5, 0]; p.don = t < 43.8 ? 0.4 : -0.2; p.kas.kiz = 0.5; p.agiz.gulum = 0;
        p.elA = anahtar(t, [[43.75 + gec, [-1.25, 2.9]], [44.05 + gec, [-2.0, 1.1]], [46.2, [-2.0, 1.1]]]);
        p.elTipA = t > 43.9 + gec ? 'isaret' : 'yumruk'; p.elAciA = derece(-70);
      }
      konus(kadin, 'kadin', t, 0);
      adam.goz.tip = 'bezgin'; adam.goz.bak = t < 44.2 ? [-0.6, 0] : [-0.85, 0]; adam.don = -0.35; adam.kas.yuk = 0.55; adam.agiz.gulum = -0.15;
      adam.elA = [-0.3, 2.65]; adam.elB = [0.3, 2.65];
      if (t > 45.7) adam.basY = 0.06 * Math.max(0, Math.sin((t - 45.7) * 5));
      insanCiz(ctx, KARAKTER.kadin, kadin, t); insanCiz(ctx, KARAKTER.anne, anne, t); insanCiz(ctx, KARAKTER.anlatici, adam, t);
      ctx.restore(); this.kadin = kadin;
    },
    arayuz(ctx, t, L, u) {
      const q = ekrana(this.kam(u), kafaDunya(this.kadin, 0.2, -1.15));
      konusmaBalonu(ctx, 560, 640, 380, 210, q[0], q[1], belir(t, 43.9), c => {
        c.beginPath(); c.moveTo(-120, 40); c.lineTo(-120, -10); c.lineTo(-150, -10); c.lineTo(-100, -70); c.lineTo(-50, -10); c.lineTo(-80, -10); c.lineTo(-80, 40); c.closePath();
        boya(c, STIL.sari, KONTUR, 6);
        kamyon(c, -10, 62, 0.27, 0, true);
      });
    },
  },
  // S13 — sokak: "Ben de kamyona çıktım. Karımı, annemi o adamlarla bıraktım." → kamyonun kasasında çay keyfi
  {
    a: 46.5, b: 49.45, kam: KD(640, 1350, 1150, 1.25),
    dunya(ctx, t, L, u) {
      ctx.save(); kamera(ctx, this.kam(u)); sokak(ctx, t); gunes(ctx, 900, 420, 64);
      // anlatıcı kasada, kolilerin önünde oturur (yan kapak bacaklarını örter)
      const R = 60, p = { x: 400, y: -130 - 3.15 * R, R, basEgim: 6 + 3 * Math.sin(t * 1.3), basY: 0, don: 0.2,
        goz: { tip: 'mutlu', bak: [0, 0] }, kas: { yuk: 0.3 }, agiz: { acik: 0, gulum: 0.85 }, elA: [-1.25, 2.9], elTipA: 'yumruk' };
      p.elB = anahtar(t, [[47.2, [0.85, 1.55]], [47.5, [0.38, -0.3]], [47.95, [0.38, -0.3]], [48.25, [0.85, 1.55]]]);
      p.esyaB = (c, el, RR) => cayBardagi(c, el[0], el[1] - 0.12 * RR, 0.42 * RR);
      if (icinde(t, 47.45, 48.0)) p.agiz = { acik: 0.2, sekil: 'U', gulum: 0 };
      kamyon(ctx, 300, 1700, 1.3, 0, true, c => insanCiz(c, KARAKTER.anlatici, p, t));
      ctx.restore();
    },
    arayuz(ctx, t, L, u) {
      const k = this.kam(u);
      const [x, y] = ekrana(k, [405, 720]);
      bagirmaBalonu(ctx, x - 70, y - 150, 220, 130, x - 20, y, belir(t, 48.35), '!!!');
      bagirmaBalonu(ctx, x + 170, y - 120, 220, 130, x + 30, y, belir(t, 48.8), '!!!');
    },
  },
  // S14 — "Daha doğrusu adamları karımla annemle baş başa bıraktım." → köşeye sıkışmış nakliyeciler
  {
    a: 49.45, b: 53.36, kam: KD(570, 1490, 1680, 1.12),
    dunya(ctx, t, L, u) {
      ctx.save(); kamera(ctx, this.kam(u)); salonTasinma(ctx, t, 1);
      const anne = kisi(175, 1525, 76, t, 3), kadin = kisi(420, 1515, 76, t, 4);
      const n2 = kisi(960, 1430, 70, t, 2), n1 = kisi(770, 1450, 80, t, 1);
      for (const p of [anne, kadin]) { elleBelde(p); p.goz.tip = 'yari'; p.goz.bak = [0.85, 0]; p.don = 0.4; p.kas.kiz = 0.9; p.agiz = { acik: 0, gulum: -0.15 }; }
      anne.parilti = belir(t, 52.3, 0.35) * (1 - aralik(t, 53.0, 53.3));
      for (const p of [n1, n2]) {
        p.goz.tip = 'genis'; p.goz.bak = [-0.85, 0]; p.don = -0.4; p.agiz = { acik: 0.2, sekil: 'O' }; p.kas.yuk = 1;
        p.elA = [-0.6, 0.95]; p.elB = [0.6, 0.95]; p.elTipA = p.elTipB = 'acik'; p.elAciA = derece(-10); p.elAciB = derece(10);
      }
      n2.basX = -0.25; n2.basEgim = -8;
      insanCiz(ctx, KARAKTER.nak2, n2, t); insanCiz(ctx, KARAKTER.nak1, n1, t);
      insanCiz(ctx, KARAKTER.kadin, kadin, t); insanCiz(ctx, KARAKTER.anne, anne, t);
      ctx.restore(); Object.assign(this, { n1, n2 });
    },
    arayuz(ctx, t, L, u) {
      const k = this.kam(u);
      for (const [p, dx, t0] of [[this.n1, 1.05, 50.2], [this.n2, 1.05, 50.6], [this.n1, -1.05, 51.3]]) {
        const [x, y] = ekrana(k, kafaDunya(p, dx, -0.45));
        damla(ctx, x, y + Math.max(0, t - t0) * 8, 22 * belir(t, t0, 0.35));
      }
      const [x, y] = ekrana(k, kafaDunya(this.n1, 0.2, -1.6));
      sfxYazi(ctx, 'GLUP', x, y - 30, 76, 8, belir(t, 52.4, 0.3), '#ffe58a', 1 - aralik(t, 53.2, 53.45));
    },
  },
  // S15 — kamyon dolu; "Kusura bakmayın, iki çocuk üst üste oldu, onun için hepimiz gerginiz."
  {
    a: 53.36, b: 58.78, kam: KD(480, 1810, 1700, 1.25, 0.025),
    dunya(ctx, t, L, u) {
      ctx.save(); kamera(ctx, this.kam(u)); sokak(ctx, t);
      kamyon(ctx, -120, 1590, 1.0, 0, true);
      const n2 = kisi(170, 1800, 72, t, 2), n1 = kisi(380, 1810, 80, t, 1), adam = kisi(760, 1815, 84, t, 5);
      for (const [p, f] of [[n1, 0], [n2, 1.3]]) {                 // elleri silkeler, sonra dinler
        const sil = zarfAc(t, 53.3, 55.2, 0.1, 0.3);
        p.elA = [kar(-1.0, -0.2 + 0.08 * Math.sin(t * 8 + f), sil), kar(3.3, 2.1, sil)];
        p.elB = [kar(1.0, 0.2 - 0.08 * Math.sin(t * 8 + f), sil), kar(3.3, 2.1, sil)];
        p.elTipA = p.elTipB = 'acik'; p.agiz.gulum = 0.6; p.goz.bak = [0.8, 0]; p.don = 0.35;
      }
      if (t > 56.9) n1.basY = 0.05 * Math.max(0, Math.sin((t - 56.9) * 4.5)) * (1 - aralik(t, 58.0, 58.3));
      adam.goz.bak = [-0.8, 0]; adam.don = -0.4; adam.kas.yuk = 0.6; adam.agiz.gulum = 0.1;
      adam.elB = anahtar(t, [[55.4, [1.0, 3.3]], [55.75, [0.35, 1.55]], [56.35, [0.35, 1.55]], [56.7, [1.6, 1.9]]]);
      adam.elA = anahtar(t, [[56.4, [-1.0, 3.3]], [56.75, [-1.6, 1.9]]]);
      adam.elTipA = adam.elTipB = 'acik'; adam.elAciA = derece(-35); adam.elAciB = t < 56.4 ? derece(-75) : derece(35);
      if (icinde(t, 55.6, 56.5)) { adam.basY += 0.06 * Math.sin(aralik(t, 55.6, 56.4) * Math.PI); adam.basEgim = -6; }
      konus(adam, 'anlatici', t, 0.1);
      insanCiz(ctx, KARAKTER.nak2, n2, t); insanCiz(ctx, KARAKTER.nak1, n1, t); insanCiz(ctx, KARAKTER.anlatici, adam, t);
      ctx.restore(); this.adam = adam;
    },
    arayuz(ctx, t, L, u) {
      const tepe = ekrana(this.kam(u), kafaDunya(this.adam, -0.2, -1.35));
      dusunceBulutu(ctx, 760, 420, 380, 250, tepe, belir(t, 56.42), c => {
        olcekli(c, -95, 0, belir(t, 56.62, 0.4), () => bebekCiz(c, 0, 0, 48, t > 57.6 ? 'aglama' : 'uyku', t));
        olcekli(c, 60, 10, belir(t, 56.95, 0.4), () => bebekCiz(c, 0, 0, 48, t > 57.6 ? 'aglama' : 'uyku', t + 0.3));
      });
      olcerKart(ctx, 290, 410, 96, 0.15 + 0.72 * yumusak(aralik(t, 57.9, 58.5)), 'GERGİNLİK', belir(t, 57.65), -4);
    },
  },
  // S16 — "Dedi ki: Abi, biz sana üzülüyoruz." → elini omzuna koyar; anlatıcı anlamaz (kahkaha boyunca bekleyiş)
  {
    a: 58.78, b: 63.9, kam: KD(570, 1300, 1000, 1.12),
    dunya(ctx, t, L, u) {
      ctx.save(); kamera(ctx, this.kam(u)); sokak(ctx, t);
      kamyon(ctx, -330, 1560, 1.0, 0, true);
      const n = kisi(380, 1780, 92, t, 1), adam = kisi(760, 1790, 88, t, 5);
      adam.goz.bak = t < 60.9 ? [-0.8, 0] : t < 61.4 ? [-0.3, 0] : [0, 0.05]; adam.don = t < 60.9 ? -0.4 : 0;
      adam.agiz = { acik: 0, gulum: 0, duz: t > 60.9 }; adam.kas.yuk = t > 60.9 ? 0.15 : 0.45;
      if (t > 61.2) adam.goz.tip = 'bezgin';
      n.goz.tip = 'yari'; n.goz.bak = [0.85, 0]; n.don = 0.4; n.kas = { yuk: 0.6, kiz: -0.6 }; n.agiz.gulum = -0.3; n.basEgim = 8;
      n.elB = anahtar(t, [[58.9, [1.0, 3.3]], [59.3, [3.0, 0.62]]]);
      n.elB[1] += 0.05 * Math.sin(t * 4) * aralik(t, 59.3, 59.5); n.elTipB = 'acik'; n.elAciB = derece(80);
      if (t > 60.8) n.basY = 0.03 * Math.sin((t - 60.8) * 3);
      konus(n, 'nak1', t, -0.25);
      insanCiz(ctx, KARAKTER.anlatici, adam, t); insanCiz(ctx, KARAKTER.nak1, n, t);
      ctx.restore(); Object.assign(this, { n, adam });
    },
    arayuz(ctx, t, L, u) {
      const k = this.kam(u);
      const [x, y] = ekrana(k, kafaDunya(this.n, 0.42, 0.3));
      damla(ctx, x, y + Math.max(0, t - 59.7) * 7, 18 * belir(t, 59.7, 0.4), '#8fd3f4', 1 - aralik(t, 62.5, 63.0));
      const [ax, ay] = ekrana(k, kafaDunya(this.adam, 0.6, -1.75));
      sfxYazi(ctx, '?', ax, ay, 130, 10, belir(t, 61.4, 0.4), '#ffe58a');
    },
  },
  // S17 — "Niye abi?" — "Biz gidiyoruz, sen kalıyorsun." → kamyon el sallayarak gider, evden "!!!" yükselir
  {
    a: 63.9, b: 67.2, kam: KD(600, 1810, 1720, 1.2, 0.02),
    dunya(ctx, t, L, u) {
      ctx.save(); kamera(ctx, this.kam(u)); sokak(ctx, t);
      const g = aralik(t, 65.8, 67.6), x = 420 - 1100 * g * g, s = 1.0;
      const n = kisi(300, -125, 58, t, 1);
      n.goz.tip = 'yari'; n.goz.bak = [0.8, 0.4]; n.don = 0.3; n.kas = { yuk: 0.5, kiz: -0.5 }; n.agiz.gulum = 0;
      n.elB = anahtar(t, [[65.7, [1.0, 3.3]], [66.0, [1.55, -0.3]]]); n.elTipB = 'acik'; n.elAciB = derece(10 + 18 * Math.sin(t * 5) * aralik(t, 66.0, 66.2));
      konus(n, 'nak1', t, -0.1);
      kamyon(ctx, x, 1640, s, -(420 - x) / s / 48, true, c => insanCiz(c, KARAKTER.nak1, n, t));
      // kabinde şoför
      ctx.save(); ctx.translate(x, 1640); ctx.scale(s, s);
      ctx.beginPath(); ctx.moveTo(22, -225); ctx.quadraticCurveTo(30, -280, 75, -283); ctx.lineTo(150, -283); ctx.lineTo(150, -205); ctx.lineTo(22, -205); ctx.closePath(); ctx.clip();
      ctx.translate(98, -240); kafaCiz(ctx, KARAKTER.nak2, 36, { goz: { tip: 'acik', bak: [-0.7, 0] }, kas: { yuk: 0.2 }, agiz: { acik: 0, gulum: 0.4 }, don: -0.5 }, t);
      ctx.restore();
      const adam = kisi(920, 1810, 84, t, 5);
      adam.goz.bak = [-0.6, -0.5]; adam.don = -0.35; adam.kas.yuk = 0.75;
      adam.elA = anahtar(t, [[63.9, [-1.0, 3.3]], [64.2, [-1.8, 1.9]], [64.9, [-1.8, 1.9]], [65.2, [-1.0, 3.3]]]);
      adam.elB = anahtar(t, [[63.9, [1.0, 3.3]], [64.2, [1.8, 1.9]], [64.9, [1.8, 1.9]], [65.2, [1.0, 3.3]]]);
      adam.elTipA = adam.elTipB = 'acik'; adam.elAciA = derece(-40); adam.elAciB = derece(40);
      konus(adam, 'anlatici', t, 0);
      if (t > 66.0) { adam.goz.tip = 'bezgin'; adam.goz.bak = [-0.8, 0]; adam.agiz = { acik: 0, duz: true }; adam.kas.yuk = 0.1; }
      insanCiz(ctx, KARAKTER.anlatici, adam, t);
      ctx.restore();
    },
    arayuz(ctx, t, L, u) {
      const k = this.kam(u);
      const [x, y] = ekrana(k, [405, 720]);
      bagirmaBalonu(ctx, x - 60, y - 150, 220, 130, x - 20, y, belir(t, 66.15), '!!!');
      bagirmaBalonu(ctx, x + 200, y - 120, 260, 130, x + 30, y, belir(t, 66.5), 'INGAA!');
    },
  },
  // S18 — sahne: kahkahalar; anlatıcı elini yüzüne kapatıp güler
  {
    a: 67.2, b: 70.2, kam: u => KS(u, 1.5, 820, 0.035),
    dunya(ctx, t, L, u) {
      ctx.save(); kamera(ctx, this.kam(u)); sahne(ctx, t);
      const p = sahnePoz(t);
      p.elB = anahtar(t, [[67.3, [1.0, 3.3]], [67.75, [0.35, -1.55]], [69.4, [0.35, -1.55]], [69.9, [1.3, 2.2]]]);
      p.elTipB = 'acik'; p.elAciB = derece(-20);
      p.goz.tip = 'mutlu'; p.agiz = kahkaha(t); p.basY += 0.03 * Math.abs(Math.sin(t * 7.5)); p.basEgim = p.basEgim * 0.5 + 4 * Math.sin(t * 2.4);
      p.esyaA = (c, el, R) => mikrofon(c, el, R, 0.45); p.elA = [-0.8, 0.65];
      insanCiz(ctx, KARAKTER.anlatici, p, t);
      ctx.restore();
    },
    arayuz() { },
  },
];
