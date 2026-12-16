// BİR BARDAK — çekim listesi: her çekim {a, b, kam, dunya(), arayuz()}
// Göz yormasın: çekimler sakin, kamera yalnızca yavaşça yaklaşır; sarsıntı, ani zoom, flaş yok. Geçişler yumuşak (ana.js).
// Not: çekim nesnesinde durum saklarken this.a / this.b KULLANILMAZ (çekimin başlangıç/bitişidir) → this.poz, this.p, this.m…
const ANL = { x: 540, R: 110 };                          // stüdyodaki konuk (beyaz koltukta oturur)
ANL.y = KANEPE_OTURAK + 12 - 3.15 * ANL.R;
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
const elDunya = (p, wx, wy) => [(wx - p.x) / p.R, (wy - p.y) / p.R];     // dünya noktasını kişinin el koordinatına çevir

// hikâyede ağzı oynayan (diğer zamanlarda anlatıcının sesi dış ses)
const KONUSMA = [
  [10.0, 10.44, 'kanka'], [10.94, 11.82, 'anlatici'], [13.42, 13.8, 'kanka'], [14.94, 15.42, 'anlatici'], [16.14, 16.86, 'kanka'],
  [17.56, 18.52, 'anlatici'], [20.46, 21.32, 'kanka'], [21.76, 22.12, 'anlatici'], [22.18, 22.9, 'kanka'], [23.14, 26.42, 'kanka'],
  [30.82, 31.56, 'kizKanka'], [32.3, 33.86, 'kizKanka'],
  [55.88, 56.5, 'kanka'], [56.62, 58.38, 'anlatici'], [58.4, 59.82, 'kanka'],
];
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
// kanepede oturan kişi
function oturan(x, R, t, faz = 0) {
  const p = kisi(x, 0, R, t, faz);
  p.y = KANEPE_OTURAK + 12 - 3.15 * R; p.bacak = { oturma: true };
  p.elA = [-0.62, 3.72]; p.elB = [0.62, 3.72];
  return p;
}
function konus(p, kim, t, gulum = 0.15) {
  if (!konusuyor(kim, t)) return;
  const a = sesAgiz(t); a.gulum = gulum; p.agiz = a; p.basY += a.acik * 0.02;
}
function yuru(p, t, hiz = 1, faz = 0, guc = 1) {
  if (guc <= 0.001) return;
  const a = t * 7 * hiz + faz, s = Math.sin(a), c = Math.cos(a);
  p.bacak = { A: [-0.5 + 0.42 * s * guc, 5.55 - Math.max(0, c) * 0.28 * guc], B: [0.5 - 0.42 * s * guc, 5.55 - Math.max(0, -c) * 0.28 * guc] };
  p.y -= (1 - Math.abs(s)) * 0.04 * p.R * guc;
  p.elA = [p.elA[0] - 0.18 * s * guc, p.elA[1]]; p.elB = [p.elB[0] - 0.18 * s * guc, p.elB[1]];
}
// konsol oynar: iki elle kumanda, başparmaklar hafifçe oynar, gözler televizyonda (kameraya doğru)
function oyna(p, t, faz = 0) {
  const k = 0.03 * Math.sin(t * 11 + faz);
  p.elA = [-0.34, 2.62 + k]; p.elB = [0.34, 2.62 - k]; p.elTipA = p.elTipB = 'yumruk'; p.esyaA = kumandaEl;
  p.goz.bak = [0, 0.15];
}
const kollarCapraz = p => { p.elA = [0.55, 1.95]; p.elB = [-0.55, 1.95]; p.elTipA = p.elTipB = 'yumruk'; };
const kahkaha = (t, faz = 0, guc = 1) => ({ acik: (0.42 + 0.14 * Math.abs(Math.sin(t * 7.5 + faz))) * guc, sekil: 'A', gulum: 1 });
function damla(ctx, x, y, s, renk = '#8fd3f4', alfa = 1) {        // ter damlası
  if (alfa <= 0.01 || s < 1) return;
  ctx.save(); ctx.globalAlpha = alfa; ctx.translate(x, y);
  ctx.beginPath(); ctx.moveTo(0, -s); ctx.bezierCurveTo(s * 0.5, -s * 0.2, s * 0.75, s * 0.35, 0, s * 0.75); ctx.bezierCurveTo(-s * 0.75, s * 0.35, -s * 0.5, -s * 0.2, 0, -s); ctx.closePath();
  boya(ctx, renk, KONTUR, Math.max(2.5, s * 0.16));
  ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.beginPath(); ctx.ellipse(-s * 0.18, s * 0.22, s * 0.1, s * 0.17, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
// kırık kalp
function kirikKalp(ctx, x, y, s, olcek = 1) {
  if (olcek <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(olcek, olcek);
  const ayir = 0.06 * s;
  for (const yon of [-1, 1]) {
    ctx.save(); ctx.translate(yon * ayir, 0); ctx.rotate(derece(yon * 6));
    ctx.beginPath();
    const kesik = [[0, -0.45 * s], [0.1 * s, -0.2 * s], [-0.08 * s, 0], [0.06 * s, 0.18 * s], [0, 0.35 * s]];
    if (yon < 0) { ctx.moveTo(0, 0.35 * s); ctx.bezierCurveTo(-0.9 * s, -0.25 * s, -0.45 * s, -0.95 * s, 0, -0.45 * s); for (const q of kesik.slice(1)) ctx.lineTo(q[0], q[1]); }
    else { ctx.moveTo(0, -0.45 * s); ctx.bezierCurveTo(0.45 * s, -0.95 * s, 0.9 * s, -0.25 * s, 0, 0.35 * s); for (const q of kesik.slice(0, 4).reverse()) ctx.lineTo(q[0], q[1]); }
    ctx.closePath(); boya(ctx, STIL.pembe, KONTUR, 0.11 * s);
    ctx.restore();
  }
  ctx.restore();
}
// yakın planda ekrana uzanan kol: omuz ekran dışında, el (x, y)
function uzananKol(ctx, omuz, el, R, K, esya) {
  const dirsek = [kar(omuz[0], el[0], 0.55) + 0.5 * R, kar(omuz[1], el[1], 0.55) + 0.4 * R];
  tup(ctx, [omuz, dirsek, [kar(dirsek[0], el[0], 0.82), kar(dirsek[1], el[1], 0.82)]], 0.8 * R, K.ust.renk);
  ctx.lineCap = 'butt'; ctx.strokeStyle = K.ust.bant; ctx.lineWidth = 0.8 * R;
  const ux = el[0] - dirsek[0], uy = el[1] - dirsek[1], ul = Math.hypot(ux, uy);
  ctx.beginPath(); ctx.moveTo(el[0] - ux / ul * 0.42 * R, el[1] - uy / ul * 0.42 * R); ctx.lineTo(el[0] - ux / ul * 0.28 * R, el[1] - uy / ul * 0.28 * R); ctx.stroke();
  if (esya) esya(ctx, el, R);
  daire(ctx, el[0], el[1], 0.42 * R, K.deri, LW);
  for (let k = -1; k <= 1; k++) { ctx.beginPath(); ctx.moveTo(el[0] + k * 0.13 * R, el[1] - 0.05 * R); ctx.lineTo(el[0] + k * 0.13 * R, el[1] + 0.22 * R); ctx.strokeStyle = K.deriKoyu; ctx.lineWidth = 4; ctx.stroke(); }
}
// ekran uzayında sakin kar yağışı
function karYagisi(ctx, t, alfa) {
  if (alfa <= 0.01) return;
  for (let k = 0; k < 26; k++) {
    const x = (k * 137 + 40 * Math.sin(t * 0.6 + k)) % 1080, y = ((k * 211 + t * 70) % 1500) - 60, s = 9 + (k % 4) * 3;
    karTanesi(ctx, x, y, s, t * 0.4 + k, alfa * 0.9);
  }
}

// stüdyodaki konuk: orijinal videodan baş eğimi, başı indirme/kaldırma, göz kırpma, kaş, gülümseme + ses zarfından ağız
function studyoPoz(t) {
  const i = kareNo(t), ag = sesAgiz(t);
  ag.gulum = 0.2 + YUZ.gul[i] * 0.8;
  const p = oturan(ANL.x, ANL.R, t, 0);
  Object.assign(p, {
    basEgim: YUZ.egim[i] * 0.8, basY: YUZ.egik[i] + ag.acik * 0.02, don: YUZ.don[i], basX: YUZ.don[i] * 0.04,
    goz: { tip: 'acik', bak: [YUZ.don[i] * 0.25, 0] }, kas: { yuk: 0.2 + YUZ.kas[i] * 0.8, kiz: 0 },
    agiz: ag, kirp: YUZ.kirp[i] === '1' || ((t % 3.9) < 0.1),
    elA: [-0.62, 3.72], elB: [0.62, 3.72], elTipA: 'yumruk', elTipB: 'yumruk',
  });
  return p;
}
function studyoCiz(ctx, t, p) {
  studyo(ctx, t);
  kanepeArka(ctx, 395, 685, KANEPE_R.studyo, 820);
  studyoSehpa(ctx, 905, 1215);
  insanCiz(ctx, KARAKTER.anlatici, p, t);
}

// erkeğin salonunda kanepe: anlatıcı solda (400), kanka sağda (680)
const KNP = { anl: 400, kanka: 680 };
function erkekSalonu(ctx, t, kapiAcik = 0) {
  salon(ctx, t, 'erkek', kapiAcik);
  kanepeArka(ctx, 250, 830, KANEPE_R.erkek);
}
function kanepeIkili(t) {
  const a = oturan(KNP.anl, 84, t, 1), k = oturan(KNP.kanka, 80, t, 2);
  oyna(a, t, 0); oyna(k, t, 1.3);
  a.agiz = { acik: 0, gulum: 0.1 }; k.agiz = { acik: 0, gulum: 0.35 };
  return { a, k };
}
// kanka anlatıcıya döner (ekranda sola)
const kankaDoner = (k, g = 1) => { k.don = -0.45 * g; k.goz.bak = [-0.85 * g, 0.15 * (1 - g)]; };
const anlDoner = (a, g = 1) => { a.don = 0.45 * g; a.goz.bak = [0.85 * g, 0.15 * (1 - g)]; };

// ---------------------------------------------------------------- çekimler
const CEKIMLER = [
  // S1 — stüdyo: "Bence bir kadının en büyük düşmanı en yakın arkadaşıdır." → düşünce bulutunda iki kız arkadaş
  {
    a: 0, b: 3.0, kam: u => KS(u, 1.25, 700),
    dunya(ctx, t, L, u) {
      ctx.save(); kamera(ctx, this.kam(u));
      const p = studyoPoz(t);
      p.elA = anahtar(t, [[0.3, [-0.62, 3.72]], [0.8, [-1.25, 1.6]], [2.4, [-1.25, 1.6]], [2.9, [-0.62, 3.72]]]);
      p.elTipA = t > 0.6 && t < 2.6 ? 'isaret' : 'yumruk'; p.elAciA = derece(-20);
      studyoCiz(ctx, t, p);
      ctx.restore();
    },
    arayuz(ctx, t) {
      const e = belir(t, 0.9, 0.5);
      dusunceBulutu(ctx, 760, 330, 430, 330, [600, 560], e, c => {
        c.save(); c.beginPath(); c.ellipse(0, 0, 190, 140, 0, 0, Math.PI * 2); c.clip();
        const s = kisi(-80, 0, 52, t, 3), k = kisi(85, 0, 52, t, 4);
        s.y = k.y = 30; s.don = 0.3; s.goz.bak = [0.6, 0]; s.agiz.gulum = 0.7;
        k.don = -0.3; k.goz = { tip: 'yari', bak: [-0.7, 0] }; k.kas = { yuk: 0.1, kiz: 0.6 }; k.agiz = { acik: 0, gulum: 0.5 };
        insanCiz(c, KARAKTER.sevgili, s, t); insanCiz(c, KARAKTER.kizKanka, k, t);
        c.restore();
      });
      kart(ctx, 330, 150, 470, 120, '#e5574a', 'DÜŞMAN?', 'EN YAKIN ARKADAŞ', belir(t, 2.05), -3);
    },
  },
  // S2 — stüdyo (geniş): "Şimdi biz ayrıldığımızda ya da kavga ettiğimizde biz de şöyle oluyor." → "ERKEKLERDE", kırık kalp
  {
    a: 3.0, b: 6.15, kam: u => KS(u, 1.05, 760, 0.04),
    dunya(ctx, t, L, u) {
      ctx.save(); kamera(ctx, this.kam(u));
      const p = studyoPoz(t);
      p.elA = anahtar(t, [[3.2, [-0.62, 3.72]], [3.6, [-1.3, 2.0]], [4.6, [-1.1, 2.3]], [5.0, [-1.45, 1.8]], [5.9, [-0.62, 3.72]]]);
      p.elTipA = t > 3.4 && t < 5.8 ? 'acik' : 'yumruk'; p.elAciA = derece(-40);
      studyoCiz(ctx, t, p);
      ctx.restore(); this.p = p;
    },
    arayuz(ctx, t, L, u) {
      kart(ctx, 540, 200, 480, 120, '#5c7fa8', 'ERKEKLERDE', null, belir(t, 3.2), -2);
      const k = this.kam(u), [x, y] = ekrana(k, kafaDunya(this.p, 1.6, -1.2));
      kirikKalp(ctx, x, y, 90, belir(t, 4.85, 0.45));
    },
  },
  // S3 — erkeğin salonu: "Ben bir yere gidiyorum, eve gidiyorum. Bana yakın arkadaşım şöyle diyor…" → eve girer; kanka kanepede
  {
    a: 6.15, b: 8.55, kam: KD(540, 1000, 900, 0.95),
    dunya(ctx, t, L, u) {
      ctx.save(); kamera(ctx, this.kam(u));
      erkekSalonu(ctx, t, yumusak(aralik(t, 6.2, 6.55)));
      tvIsigi(ctx, t, 600, 1020, 520);
      const k = oturan(KNP.kanka, 80, t, 2); oyna(k, t, 1.3);
      if (t > 7.3) {                                  // eve gelene döner, kumandayı bırakmadan el sallar
        kankaDoner(k, yumusak(aralik(t, 7.3, 7.6))); k.agiz = { acik: 0, gulum: 0.9 };
        k.elB = [1.35 + 0.2 * Math.sin(t * 8), 0.3]; k.elTipB = 'acik'; k.elAciB = derece(10 + 12 * Math.sin(t * 8));
      }
      insanCiz(ctx, KARAKTER.kanka, k, t);
      const g = yumusak(aralik(t, 6.45, 7.6));
      const a = kisi(kar(160, 420, g), kar(1190, 1330, g), kar(64, 84, g), t, 1);
      yuru(a, t, 1, 0, 1 - aralik(t, 7.45, 7.65));
      a.agiz = { acik: 0, gulum: 0.4 }; a.goz.bak = [0.3, 0];
      if (t > 7.6) { anlDoner(a, yumusak(aralik(t, 7.6, 7.9))); a.agiz.gulum = 0.7; a.elB = [1.3, 0.6]; a.elTipB = 'acik'; a.elAciB = derece(20); }
      if (t > 6.3) insanCiz(ctx, KARAKTER.anlatici, a, t);
      ctx.restore(); this.k = k;
    },
    arayuz(ctx, t, L, u) {
      const k = this.kam(u), [x, y] = ekrana(k, kafaDunya(this.k, 0, -2.3));
      kart(ctx, x, y, 420, 120, '#e0a53c', 'KANKA', 'EN YAKIN ARKADAŞ', belir(t, 7.45), 3);
    },
  },
  // S4 — kanepe: "Atıyorum bir şey oynuyoruz, konsol oynuyoruz." — "Ne oldu?" — "Yok bir şey."
  {
    a: 8.55, b: 12.4, kam: KD(540, 1010, 900, 1.15),
    dunya(ctx, t, L, u) {
      ctx.save(); kamera(ctx, this.kam(u));
      erkekSalonu(ctx, t); tvIsigi(ctx, t, 540, 1020, 560);
      const { a, k } = kanepeIkili(t);
      if (t > 9.95 && t < 10.9) { kankaDoner(k, yumusak(aralik(t, 9.95, 10.15)) * (1 - aralik(t, 10.6, 10.85))); k.kas.yuk = 0.6; k.agiz.gulum = 0.1; }
      konus(k, 'kanka', t, 0.1);
      if (t > 10.5) { a.goz.tip = 'yari'; a.kas = { yuk: 0, kiz: 0.25 }; a.agiz = { acik: 0, gulum: -0.25 }; }
      konus(a, 'anlatici', t, -0.2);
      insanCiz(ctx, KARAKTER.kanka, k, t); insanCiz(ctx, KARAKTER.anlatici, a, t);
      ctx.restore();
    },
    arayuz(ctx, t) { kart(ctx, 540, 210, 400, 120, '#8f74c9', 'KONSOL', null, belir(t, 8.95) * (1 - aralik(t, 9.9, 10.2)), -2); },
  },
  // S5 — kanepe (yakın): "10 dakika sonra: Ne oldu?" — "Yok bir şey." — "Ne oldu? Bir şey var." — "S. ile kavga ettik ya."
  {
    a: 12.4, b: 18.6, kam: KD(540, 960, 830, 1.32, 0.04),
    dunya(ctx, t, L, u) {
      ctx.save(); kamera(ctx, this.kam(u));
      erkekSalonu(ctx, t); tvIsigi(ctx, t, 540, 1020, 560);
      const { a, k } = kanepeIkili(t);
      a.goz.tip = 'yari'; a.kas = { yuk: 0, kiz: 0.25 }; a.agiz = { acik: 0, gulum: -0.25 };
      if (icinde(t, 13.2, 14.3)) { kankaDoner(k, yumusak(aralik(t, 13.2, 13.4)) * (1 - aralik(t, 14.0, 14.3))); k.kas.yuk = 0.6; }
      if (t > 15.95) {                                // oyunu bırakır, iyice döner: "bir şey var"
        kankaDoner(k, yumusak(aralik(t, 15.95, 16.2))); k.kas.yuk = 0.85; k.egim = -4 * yumusak(aralik(t, 15.95, 16.3));
        k.elB = anahtar(t, [[16.0, [0.34, 2.62]], [16.35, [-0.2, 1.3]]]); k.elTipB = 'isaret'; k.elAciB = derece(-60);
        k.elA = [-0.34, 2.9]; k.goz.tip = t > 16.6 ? 'yari' : 'acik';
      }
      konus(k, 'kanka', t, 0.05);
      if (t > 17.1) {                                 // itiraf: kumandayı indirir, iç çeker
        anlDoner(a, 0.6 * yumusak(aralik(t, 17.1, 17.4)));
        a.elA = [-0.34, 3.05]; a.elB = [0.34, 3.05]; a.goz = { tip: 'yari', bak: [0.5, 0.25] }; a.kas = { yuk: 0.75, kiz: 0 }; a.basY = 0.05;
      }
      konus(a, 'anlatici', t, -0.3);
      insanCiz(ctx, KARAKTER.kanka, k, t); insanCiz(ctx, KARAKTER.anlatici, a, t);
      ctx.restore(); this.poz = a;
    },
    arayuz(ctx, t, L, u) {
      kart(ctx, 540, 200, 460, 120, '#8fd3f4', '10 DK SONRA', null, belir(t, 12.5) * (1 - aralik(t, 13.25, 13.5)), -2);
      kart(ctx, 540, 200, 460, 120, '#8fd3f4', '10 DK SONRA', null, belir(t, 15.55) * (1 - aralik(t, 16.15, 16.4)), 2);
      const k = this.kam(u), [x, y] = ekrana(k, kafaDunya(this.poz, 0.2, -1.9));
      kirikKalp(ctx, x, y - 20 * aralik(t, 17.9, 18.6), 70, belir(t, 17.9, 0.4));
    },
  },
  // S6 — anı (masa yakın plan): "İşte, 'Bardağı şuraya koyma' dedi." → bardak çıplak masaya konur, yasak işareti, "KOYMA!"
  {
    a: 18.6, b: 20.3, kam: KD(540, 960, 960, 1.0, 0.04),
    dunya(ctx, t, L, u) {
      ctx.save(); kamera(ctx, this.kam(u));
      masaYakin(ctx, t);
      altlik(ctx, 300, 1000, 1.0);
      const g = yumusak(aralik(t, 18.65, 19.15));
      const el = [kar(1000, 700, g), kar(700, 1020, g) - 30 * Math.sin(g * Math.PI)];
      const cik = yumusak(aralik(t, 19.25, 19.7));
      const el2 = [kar(el[0], 1250, cik), kar(el[1], 600, cik)];
      if (t < 19.25) uzananKol(ctx, [1320, 500], el, 140, KARAKTER.anlatici, (c, e, R) => bardak(c, e[0], e[1] + 0.95 * R, 1.3 * R, 0.6));
      else { bardak(ctx, 700, 1020 + 0.95 * 140, 1.3 * 140, 0.6); if (cik < 0.99) uzananKol(ctx, [1320, 500], el2, 140, KARAKTER.anlatici, null); }
      ctx.restore();
      ctx.fillStyle = 'rgba(240,200,140,0.16)'; ctx.fillRect(0, 0, W, H);            // anı: sıcak, hafif soluk ton
    },
    arayuz(ctx, t) {
      kart(ctx, 540, 190, 480, 120, '#ffd23f', 'KAVGA SEBEBİ', null, belir(t, 18.7), -2, '#ffffff');
      yasakIsareti(ctx, 700, 1040, 170, belir(t, 19.4, 0.35), 0.85);
      bagirmaBalonu(ctx, 300, 520, 340, 170, 40, 380, belir(t, 19.5, 0.3), 'KOYMA!');
      // ok: altlığa
      const o = belir(t, 19.75, 0.35);
      if (o > 0.01) {
        ctx.save(); ctx.globalAlpha = sinirla(o); ctx.setLineDash([18, 14]); ctx.strokeStyle = KONTUR; ctx.lineWidth = 9; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(560, 1100); ctx.quadraticCurveTo(450, 1180, 360, 1060); ctx.stroke(); ctx.setLineDash([]);
        ctx.beginPath(); ctx.moveTo(360, 1060); ctx.lineTo(395, 1075); ctx.moveTo(360, 1060); ctx.lineTo(372, 1095); ctx.stroke();
        ctx.restore();
      }
    },
  },
  // S7 — kanepe: "Oğlum, sen bu kızı seviyor musun?" — "Seviyorum." — "O seni seviyor mu?"
  {
    a: 20.3, b: 23.0, kam: KD(540, 930, 800, 1.38),
    dunya(ctx, t, L, u) {
      ctx.save(); kamera(ctx, this.kam(u));
      erkekSalonu(ctx, t); tvIsigi(ctx, t, 540, 1020, 560);
      const { a, k } = kanepeIkili(t);
      kankaDoner(k); k.kas.yuk = 0.5; k.elB = [0.4, 3.0];
      k.elA = elDunya(k, KNP.anl + 0.98 * 1.1 * 84, 982 + 0.4 * 84); k.elTipA = 'acik'; k.elAciA = derece(-80); k.esyaA = null;   // elini omzuna koyar
      konus(k, 'kanka', t, 0.25);
      anlDoner(a, 0.7); a.elA = [-0.34, 3.05]; a.elB = [0.34, 3.05]; a.goz.tip = 'yari'; a.kas.yuk = 0.6;
      if (t > 21.6) { a.goz.tip = 'mutlu'; a.agiz = { acik: 0, gulum: 0.8 }; a.kizar = true; a.basY = 0.06 * yumusak(aralik(t, 21.7, 21.9)) * (1 - aralik(t, 22.0, 22.25)); }
      konus(a, 'anlatici', t, 0.6);
      if (t > 22.3) { a.goz = { tip: 'acik', bak: [0.6, 0.2] }; a.agiz = { acik: 0, gulum: 0.2 }; a.kas.yuk = 0.9; a.kizar = false; }
      insanCiz(ctx, KARAKTER.kanka, k, t); insanCiz(ctx, KARAKTER.anlatici, a, t);
      ctx.restore(); this.poz = a;
    },
    arayuz(ctx, t, L, u) {
      const k = this.kam(u), [x, y] = ekrana(k, kafaDunya(this.poz, 0, -1.4));
      for (let i = 0; i < 3; i++) {
        const tt = t - 21.8 - i * 0.18; if (tt <= 0) continue;
        kalp(ctx, x + (i - 1) * 80, y - tt * 80, 40 - i * 5, Math.max(0, 1 - tt / 1.3));
      }
    },
  },
  // S8 — kanka: "Tamam, suç sendedir oğlum. Ara. Ara. Özür dile. Ne olacak? Bir bardak değil mi?"
  {
    a: 23.0, b: 26.5, kam: KD(560, 950, 830, 1.32),
    dunya(ctx, t, L, u) {
      ctx.save(); kamera(ctx, this.kam(u));
      erkekSalonu(ctx, t); tvIsigi(ctx, t, 540, 1020, 560);
      const { a, k } = kanepeIkili(t);
      kankaDoner(k); k.kas.yuk = 0.4; k.esyaA = null; k.elA = [-0.5, 3.3]; k.elB = [0.5, 3.3];
      if (t < 24.15) { k.elB = [-0.6, 1.0]; k.elTipB = 'isaret'; k.elAciB = derece(-90); k.goz.tip = 'yari'; }           // "suç sende": parmakla gösterir
      else if (t < 25.1) { k.elB = [0.85, -0.25]; k.elTipB = 'acik'; k.elAciB = derece(-20); }                          // "ara": eli kulakta, telefon gibi
      else if (t > 25.4) { k.elA = [-1.5, 1.0]; k.elB = [1.5, 1.0]; k.elTipA = k.elTipB = 'acik'; k.elAciA = derece(-60); k.elAciB = derece(60); k.kas.yuk = 0.9; }  // omuz silker
      konus(k, 'kanka', t, 0.2);
      anlDoner(a, 0.7); a.elA = [-0.34, 3.05]; a.elB = [0.34, 3.05]; a.kas.yuk = 0.7; a.agiz = { acik: 0, gulum: 0 };
      if (t > 25.5) { a.goz.tip = 'yari'; a.agiz.gulum = 0.3; }
      insanCiz(ctx, KARAKTER.kanka, k, t); insanCiz(ctx, KARAKTER.anlatici, a, t);
      ctx.restore();
    },
    arayuz(ctx, t) {
      kart(ctx, 540, 200, 460, 120, '#e5574a', 'SUÇ SENDE', null, belir(t, 23.4) * (1 - aralik(t, 24.1, 24.35)), -3);
      kart(ctx, 540, 200, 360, 130, '#5fb84a', 'ARA!', null, belir(t, 24.3) * (1 - aralik(t, 25.3, 25.55)), 3);
      const e = belir(t, 25.6);
      if (e > 0.01) { kart(ctx, 600, 210, 520, 130, '#ffffff', 'BİR BARDAK', null, e, -2, '#8fd3f4'); olcekli(ctx, 300, 300, e, () => bardak(ctx, 0, 0, 110, 0.6)); }
    },
  },
  // S9 — anlatıcı (yakın): "…diyorsun ve bir an seni arıyorum." → telefon kulakta, "ARANIYOR…"
  {
    a: 26.5, b: 28.6, kam: KD(420, 900, 760, 1.6),
    dunya(ctx, t, L, u) {
      ctx.save(); kamera(ctx, this.kam(u));
      erkekSalonu(ctx, t); tvIsigi(ctx, t, 420, 1000, 460, 0.7);
      const a = oturan(KNP.anl, 84, t, 1);
      a.elB = anahtar(t, [[26.7, [0.62, 3.72]], [27.1, [0.55, -0.35]]]); a.elTipB = 'yumruk'; a.esyaB = t > 26.95 ? telefonEl : null;
      a.goz = { tip: 'acik', bak: [0.4, -0.2] }; a.kas.yuk = 0.7; a.agiz = { acik: 0, gulum: 0.25 };
      a.basEgim = 6 * yumusak(aralik(t, 27.0, 27.4));
      insanCiz(ctx, KARAKTER.anlatici, a, t);
      ctx.restore();
    },
    arayuz(ctx, t) {
      const e = belir(t, 27.2);
      olcekli(ctx, 830, 470, e, () => telefon(ctx, 0, 0, 380, 'ariyor', t, 0.08));
    },
  },
  // S10 — kadının salonu: "Senin yanında bir kız arkadaşın var. Diyor ki: 'Açma! Açma! Yarım saat sonra story at!'"
  {
    a: 28.6, b: 33.95, kam: KD(540, 1010, 900, 1.12),
    dunya(ctx, t, L, u) {
      ctx.save(); kamera(ctx, this.kam(u));
      salon(ctx, t, 'kadin'); kanepeArka(ctx, 250, 830, KANEPE_R.kadin);
      const k = oturan(400, 80, t, 4), s = oturan(680, 80, t, 3);     // arkadaş solda, kız sağda
      // kızın elinde çalan telefon
      s.elA = [-0.5, 2.35]; s.elTipA = 'yumruk'; s.esyaA = telefonOnEl('gelen', t); s.elB = [0.62, 3.72];
      s.goz.bak = [-0.3, 0.7]; s.agiz.gulum = 0.4; s.basY = 0.04;
      k.goz.bak = [0.5, 0.6]; k.agiz.gulum = 0.3;
      const ac = yumusak(aralik(t, 30.0, 30.4)) * (1 - yumusak(aralik(t, 32.0, 32.4)));
      if (ac > 0) { s.elB = [kar(0.62, -0.2, ac), kar(3.72, 2.15, ac)]; s.elTipB = 'isaret'; s.elAciB = derece(-70); s.kas.yuk = 0.5; s.agiz.gulum = 0.7; }   // açmaya uzanır
      // arkadaşı bileğini tutar
      const tut = yumusak(aralik(t, 30.45, 30.8)) * (1 - yumusak(aralik(t, 32.0, 32.5)));
      if (t > 30.3) { k.don = 0.45; k.goz = { tip: 'acik', bak: [0.85, 0.2] }; k.kas = { yuk: 0.8, kiz: 0 }; }
      if (tut > 0) { const h = elDunya(k, s.x - 0.5 * s.R, s.y + 2.45 * s.R); k.elB = [kar(0.62, h[0], tut), kar(3.72, h[1], tut)]; k.elTipB = 'acik'; k.elAciB = derece(80); }
      if (t > 30.75 && t < 32.0) { s.don = -0.45; s.goz.bak = [-0.85, 0]; s.kas.yuk = 0.8; s.agiz = { acik: 0.15, sekil: 'O', gulum: 0 }; }
      if (t > 32.5) {                                 // "yarım saat sonra story at": sinsi gülümseme, parmak havada
        k.goz = { tip: 'yari', bak: [0.8, 0] }; k.kas = { yuk: 0.55, kiz: 0 }; k.agiz = { acik: 0, gulum: 0.8 };
        k.elA = [-1.25, 0.4 + 0.08 * Math.sin(t * 6)]; k.elTipA = 'isaret'; k.elAciA = derece(-10);
        s.don = -0.45; s.goz = { tip: 'yari', bak: [-0.85, 0] }; s.agiz = { acik: 0, gulum: 0.6 }; s.kas.yuk = 0.4;
      }
      konus(k, 'kizKanka', t, t > 32.5 ? 0.5 : -0.1);
      insanCiz(ctx, KARAKTER.kizKanka, k, t); insanCiz(ctx, KARAKTER.sevgili, s, t);
      if (t < 33.8 && Math.sin(t * 5.6) > 0) {          // titreşim halkaları (sakin)
        const [px, py] = [s.x - 0.5 * s.R, s.y + 1.75 * s.R];
        ctx.strokeStyle = rgba(KONTUR, 0.6); ctx.lineWidth = 5; ctx.lineCap = 'round';
        for (const yon of [-1, 1]) for (let j = 0; j < 2; j++) { const r = 70 + j * 18; ctx.beginPath(); ctx.arc(px, py, r, yon < 0 ? Math.PI - 0.35 : -0.35, yon < 0 ? Math.PI + 0.35 : 0.35); ctx.stroke(); }
      }
      ctx.restore(); this.k = k;
    },
    arayuz(ctx, t, L, u) {
      kart(ctx, 430, 190, 520, 120, '#d98b9a', 'KADINLARDA', null, belir(t, 28.75) * (1 - aralik(t, 30.2, 30.5)), -2);
      olcekli(ctx, 860, 330, belir(t, 29.2) * (1 - aralik(t, 30.3, 30.55)), () => telefon(ctx, 0, 0, 320, 'gelen', t, 0.08));
      const k = this.kam(u), [x, y] = ekrana(k, kafaDunya(this.k, -0.4, -1.5));
      bagirmaBalonu(ctx, x - 120, y - 170, 330, 170, x - 60, y - 30, belir(t, 30.82, 0.3) * (1 - aralik(t, 31.6, 31.85)), 'AÇMA!');
      bagirmaBalonu(ctx, x - 100, y - 180, 330, 170, x - 60, y - 30, belir(t, 32.3, 0.3) * (1 - aralik(t, 32.85, 33.05)), 'AÇMA!');
      const e = belir(t, 33.0);
      if (e > 0.01) { kart(ctx, 610, 210, 470, 130, '#ffffff', '30 DK SONRA', null, e, 2, '#e5578b'); olcekli(ctx, 290, 260, e, () => telefon(ctx, 0, 0, 230, 'story', t, -0.1)); }
    },
  },
  // S11 — anlatıcı tek başına: "Ya sen zaten açsan biz zaten barıştık!" → telefon çalar, açılmaz; ekrana bakar
  {
    a: 33.95, b: 36.2, kam: KD(420, 900, 760, 1.55),
    dunya(ctx, t, L, u) {
      ctx.save(); kamera(ctx, this.kam(u));
      erkekSalonu(ctx, t); tvIsigi(ctx, t, 420, 1000, 460, 0.7);
      const a = oturan(KNP.anl, 84, t, 1);
      a.goz = { tip: 'acik', bak: [0.4, -0.2] }; a.kas = { yuk: 0.7, kiz: 0 }; a.agiz = { acik: 0, gulum: 0 };
      if (t < 35.0) { a.elB = [0.55, -0.35]; a.esyaB = telefonEl; a.basEgim = 6; }
      else {                                          // telefonu indirip ekrana bakar: bıkkın
        a.elB = anahtar(t, [[35.0, [0.55, -0.35]], [35.35, [0.5, 1.6]]]); a.esyaB = telefonOnEl('ariyor', t);
        a.goz = { tip: 'yari', bak: [0.3, 0.6] }; a.kas = { yuk: 0, kiz: 0.5 }; a.agiz = { acik: 0, gulum: -0.35 }; a.basY = 0.05;
      }
      insanCiz(ctx, KARAKTER.anlatici, a, t);
      ctx.restore(); this.poz = a;
    },
    arayuz(ctx, t, L, u) {
      sfxYazi(ctx, 'ÇALIYOR…', 780, 330, 64, -6, belir(t, 34.05, 0.35), '#ffffff', 1 - aralik(t, 34.9, 35.15));
      const k = this.kam(u), [x, y] = ekrana(k, kafaDunya(this.poz, -1.0, -0.6));
      damla(ctx, x, y + 20 * aralik(t, 35.3, 36.1), 26, '#8fd3f4', belir(t, 35.3, 0.3));
      dusunceBulutu(ctx, 800, 360, 360, 260, [660, 640], belir(t, 35.2, 0.45), c => {
        kalp(c, -45, 10, 90, 1, -12); kalp(c, 45, 10, 90, 1, 12);
      });
    },
  },
  // S12 — stüdyo: "Bizim bu kadar basit oluyorken, kadınların taktik taktik üstüne… Sonra ne oluyor? Ben seninle barışıyorum. Ama ne oldu?"
  {
    a: 36.2, b: 42.6, kam: u => KS(u, 1.15, 760, 0.04),
    dunya(ctx, t, L, u) {
      ctx.save(); kamera(ctx, this.kam(u));
      const p = studyoPoz(t);
      p.elA = anahtar(t, [[36.3, [-0.62, 3.72]], [36.7, [-1.4, 1.7]], [37.7, [-1.4, 1.7]], [38.1, [-0.9, 1.3]], [38.5, [-0.9, 0.6]], [38.9, [-0.9, 1.2]], [39.3, [-0.9, 0.4]],
        [39.7, [-1.6, 1.6]], [40.3, [-0.4, 1.4]], [41.4, [-0.4, 1.4]], [41.8, [-1.6, 1.3]], [42.6, [-1.6, 1.3]]]);
      p.elTipA = 'acik'; p.elAciA = t > 40.2 && t < 41.5 ? derece(-100) : derece(-30);
      if (t > 41.7) { p.elB = [1.6, 1.3]; p.elTipB = 'acik'; p.elAciB = derece(30); p.kas.yuk = Math.max(p.kas.yuk, 0.8); }
      if (t > 40.2 && t < 41.5) p.goz.tip = 'mutlu';
      studyoCiz(ctx, t, p);
      ctx.restore(); this.p = p;
    },
    arayuz(ctx, t, L, u) {
      const s1 = 1 - aralik(t, 39.6, 39.9);
      kart(ctx, 300, 250, 380, 120, '#5fb84a', 'BASİT', 'ERKEK', belir(t, 36.6) * s1, -4);
      for (let i = 0; i < 3; i++) kart(ctx, 760 + (i - 1) * 24, 250 + i * 70, 360, 110, '#8f74c9', 'TAKTİK', null, belir(t, 38.2 + i * 0.4) * s1, -6 + i * 6);
      const k = this.kam(u), [x, y] = ekrana(k, kafaDunya(this.p, 0, -1.4));
      for (let i = 0; i < 3; i++) {
        const tt = t - 40.4 - i * 0.18; if (tt <= 0) continue;
        kalp(ctx, x + (i - 1) * 90, y - tt * 80, 44 - i * 5, Math.max(0, 1 - tt / 1.2));
      }
      sfxYazi(ctx, '?', x + 170, y - 60, 130, 8, belir(t, 41.75, 0.4), '#ffffff', 1);
    },
  },
  // S13 — kadının salonu: "En yakın arkadaş her şeyi bildiği için biz onunla bir türlü kaynaşamıyoruz. Bu sefer ondan başka info, benden başka info."
  {
    a: 42.6, b: 49.5, kam: KD(560, 1000, 900, 1.0, 0.04),
    dunya(ctx, t, L, u) {
      ctx.save(); kamera(ctx, this.kam(u));
      salon(ctx, t, 'kadin'); kanepeArka(ctx, 200, 760, KANEPE_R.kadin);
      const k = oturan(330, 80, t, 4), s = oturan(610, 80, t, 3);
      k.don = 0.45; k.goz = { tip: 'yari', bak: [0.85, 0] }; k.kas = { yuk: 0.1, kiz: 0.6 }; k.agiz = { acik: 0, gulum: -0.2 }; kollarCapraz(k);
      s.agiz.gulum = 0.5; s.goz.bak = [0.3, 0];
      const a = kisi(905, 1335, 80, t, 1);
      a.don = -0.4; a.goz.bak = [-0.8, 0]; a.agiz = { acik: 0, gulum: 0.45 }; a.kas.yuk = 0.75;
      if (icinde(t, 43.0, 44.2)) { a.elB = [1.4 + 0.15 * Math.sin(t * 8), 0.5]; a.elTipB = 'acik'; a.elAciB = derece(15); }   // çekingen el sallama
      if (t > 46.5 && t < 48.2) {                     // kız, arkadaşına fısıldar
        const g = yumusak(aralik(t, 46.5, 46.8)) * (1 - aralik(t, 47.9, 48.2));
        s.don = -0.45 * g; s.goz.bak = [-0.85 * g, 0]; s.egim = -7 * g; s.elA = [kar(-0.62, -0.35, g), kar(3.72, -0.4, g)]; s.elTipA = 'acik'; s.elAciA = derece(-10);
        k.don = 0.45 * (1 - g) + 0.2 * g; k.goz = { tip: 'acik', bak: [0.5, 0] }; k.agiz.gulum = 0.4 * g;
      }
      if (t > 48.25) {                               // sonra anlatıcıya başka bir şey anlatır
        const g = yumusak(aralik(t, 48.25, 48.55));
        s.don = 0.45 * g; s.goz.bak = [0.85 * g, 0]; s.egim = 5 * g; s.elB = [kar(0.62, 1.3, g), kar(3.72, 0.4, g)]; s.elTipB = 'acik'; s.elAciB = derece(30);
        a.goz.tip = 'genis';
      }
      insanCiz(ctx, KARAKTER.kizKanka, k, t); insanCiz(ctx, KARAKTER.sevgili, s, t); insanCiz(ctx, KARAKTER.anlatici, a, t);
      ctx.restore(); this.k = k; this.s = s; this.poz = a;
    },
    arayuz(ctx, t, L, u) {
      const kam = this.kam(u);
      const [kx, ky] = ekrana(kam, kafaDunya(this.k, 0, -1.6));
      kart(ctx, kx, ky - 70, 420, 120, '#8f74c9', 'HER ŞEYİ', 'BİLİYOR', belir(t, 43.1) * (1 - aralik(t, 45.0, 45.3)), -3);
      const [ax, ay] = ekrana(kam, kafaDunya(this.poz, 0, 0));
      karTanesi(ctx, (kx + ax) / 2, ky + 60, 46, t * 0.3, belir(t, 45.35, 0.4) * (1 - aralik(t, 46.3, 46.55)));
      const [sx, sy] = ekrana(kam, kafaDunya(this.s, 0, 0));
      fisiltiBalonu(ctx, kx + 10, ky - 120, 300, 130, kx + 60, ky - 20, belir(t, 46.7, 0.3) * (1 - aralik(t, 48.0, 48.25)), 'İNFO A', '#8f74c9');
      fisiltiBalonu(ctx, ax - 40, ay - 230, 300, 130, ax - 30, ay - 120, belir(t, 48.4, 0.3), 'İNFO B', '#e5578b');
    },
  },
  // S14 — soğuk: "Yalnızlaşmaya başlıyorsun, ortamda çok çirkin hareketler, yani böyle soğuk soğuk." → mavi ton, sakin kar
  {
    a: 49.5, b: 53.3, kam: KD(820, 930, 820, 1.25, 0.05),
    dunya(ctx, t, L, u) {
      ctx.save(); kamera(ctx, this.kam(u));
      salon(ctx, t, 'kadin'); kanepeArka(ctx, 200, 760, KANEPE_R.kadin);
      const k = oturan(330, 80, t, 4), s = oturan(610, 80, t, 3);
      k.don = 0.45; k.goz = { tip: 'mutlu', bak: [0.85, 0] }; s.don = -0.45; s.goz = { tip: 'mutlu', bak: [-0.85, 0] };   // kendi aralarında gülüşürler
      k.agiz = kahkaha(t, 0, 0.45); s.agiz = kahkaha(t, 1, 0.4);
      const a = kisi(905, 1335, 80, t, 1);
      a.goz = { tip: 'yari', bak: [-0.6, 0.1] }; a.kas = { yuk: 0.7, kiz: 0 }; a.agiz = { acik: 0, gulum: -0.3 };
      if (t > 50.4) { kollarCapraz(a); }             // üşür: kollarını sarar
      insanCiz(ctx, KARAKTER.kizKanka, k, t); insanCiz(ctx, KARAKTER.sevgili, s, t); insanCiz(ctx, KARAKTER.anlatici, a, t);
      ctx.restore();
      ctx.fillStyle = `rgba(120,170,230,${0.24 * yumusak(aralik(t, 49.7, 51.0))})`; ctx.fillRect(0, 0, W, H);
    },
    arayuz(ctx, t) {
      karYagisi(ctx, t, yumusak(aralik(t, 50.2, 51.2)));
      kart(ctx, 540, 210, 500, 130, '#cfe6f7', 'SOĞUK SOĞUK', null, belir(t, 52.25), -2, '#ffffff');
      kart(ctx, 540, 210, 500, 130, '#cfe6f7', 'YALNIZ', null, belir(t, 49.75) * (1 - aralik(t, 50.6, 50.85)), 2, '#ffffff');
    },
  },
  // S15 — stüdyo: "O yüzden ben daha mahrem kalsın isterim yani." → parmak dudakta, kilit
  {
    a: 53.3, b: 55.85, kam: u => KS(u, 1.3, 720, 0.03),
    dunya(ctx, t, L, u) {
      ctx.save(); kamera(ctx, this.kam(u));
      const p = studyoPoz(t);
      p.elA = anahtar(t, [[53.9, [-0.62, 3.72]], [54.3, [-0.1, -0.62]], [55.2, [-0.1, -0.62]], [55.7, [-0.62, 3.72]]]);
      p.elTipA = t > 54.0 && t < 55.4 ? 'isaret' : 'yumruk'; p.elAciA = 0;
      if (icinde(t, 54.2, 55.2)) p.agizGizli = false;
      studyoCiz(ctx, t, p);
      ctx.restore();
    },
    arayuz(ctx, t) {
      const e = belir(t, 54.45);
      kart(ctx, 600, 260, 440, 130, '#f2c14e', 'MAHREM', null, e, -2);
      kilit(ctx, 300, 260, 130, e);
    },
  },
  // S16 — kanepe: "Ne oldu kanka?" — "S. ile kavga ettik, bardak yüzünden." — "Ara oğlum. Sen haksızsındır." — "Bizde bu kadar basit."
  {
    a: 55.85, b: 61.5, kam: KD(540, 1000, 880, 1.15, 0.04),
    dunya(ctx, t, L, u) {
      ctx.save(); kamera(ctx, this.kam(u));
      erkekSalonu(ctx, t); tvIsigi(ctx, t, 540, 1020, 560);
      const { a, k } = kanepeIkili(t);
      if (t < 56.6) { kankaDoner(k, yumusak(aralik(t, 55.85, 56.05)) * (1 - aralik(t, 56.4, 56.6))); k.agiz.gulum = 0.3; }
      if (icinde(t, 56.55, 58.4)) { anlDoner(a, 0.6); a.goz.tip = 'yari'; a.kas.yuk = 0.7; }
      if (icinde(t, 58.3, 60.0)) {                    // "ara oğlum, sen haksızsın": döner, parmakla gösterir
        kankaDoner(k); k.elB = [-0.6, 1.0]; k.elTipB = 'isaret'; k.elAciB = derece(-90); k.kas.yuk = 0.6;
      }
      konus(k, 'kanka', t, 0.25); konus(a, 'anlatici', t, -0.1);
      if (t > 59.4) {                                 // anlatıcı telefonu çıkarır, gülümser: barışma araması
        a.elB = anahtar(t, [[59.4, [0.34, 2.62]], [59.8, [0.55, -0.35]]]); a.elTipB = 'yumruk'; a.esyaB = t > 59.6 ? telefonEl : null;
        a.esyaA = null; a.elA = [-0.62, 3.6]; a.goz = { tip: 'mutlu', bak: [0, 0] }; a.agiz = { acik: 0, gulum: 0.9 }; a.basEgim = 5;
      }
      if (t > 60.0) { k.goz.tip = 'mutlu'; k.agiz = { acik: 0, gulum: 0.8 }; }
      insanCiz(ctx, KARAKTER.kanka, k, t); insanCiz(ctx, KARAKTER.anlatici, a, t);
      ctx.restore(); this.poz = a;
    },
    arayuz(ctx, t, L, u) {
      const e = belir(t, 59.95);
      kart(ctx, 590, 210, 560, 130, '#5fb84a', 'BU KADAR BASİT', null, e, -2);
      onayRozeti(ctx, 250, 210, 70, belir(t, 60.25));
      const k = this.kam(u), [x, y] = ekrana(k, kafaDunya(this.poz, 0, -1.4));
      for (let i = 0; i < 3; i++) {
        const tt = t - 60.0 - i * 0.2; if (tt <= 0) continue;
        kalp(ctx, x + (i - 1) * 80, y - tt * 70, 38 - i * 5, Math.max(0, 1 - tt / 1.3));
      }
    },
  },
];
function olcekli(ctx, x, y, s, ciz) { if (s <= 0.01) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ciz(); ctx.restore(); }
