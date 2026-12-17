// YANLIŞ NUMARA — çekim listesi: her çekim {a, b, kam, dunya(), arayuz()}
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

// ---------------------------------------------------------------- kim konuşuyor (sesin konuşmacılara ayrılmış aralıkları)
// S = program sunucusu (erkek sesi) · A = yayındaki anne (kızı Birsen'i arıyor) · B = telefondaki yanlış kişi
// izleyici adam hiç konuşmaz. Aralıklar kelime kelime perde (f0) ölçümüyle ayrıldı: sunucu ~200–275 Hz, kadınlar ~330–450 Hz.
const SUNUCU_ARALIK = [[0.3, 1.55], [9.78, 10.92], [13.7, 18.5], [28.6, 32.05]];
const ANNE_ARALIK = [[1.57, 1.98], [3.1, 6.25], [24.05, 25.58]];
const ARANAN_ARALIK = [[2.15, 2.9], [6.65, 9.45], [11.04, 13.4], [18.9, 20.3], [21.1, 23.8], [25.6, 28.3]];
const icinde = (t, L) => L.some(([a, b]) => t >= a && t <= b);
const sunucuAgiz = t => icinde(t, SUNUCU_ARALIK) ? sesAgiz(t, 1.1) : { acik: 0, gulum: 0.15 };
const anneAgiz = t => icinde(t, ANNE_ARALIK) ? sesAgiz(t, 1.1) : { acik: 0, gulum: -0.1 };
const arananAgiz = t => icinde(t, ARANAN_ARALIK) ? sesAgiz(t, 1.1) : { acik: 0, gulum: -0.2 };

// ---------------------------------------------------------------- karakter pozları
function izleyiciPoz(t) {                     // koltukta oturan, ekrana (sola) bakan adam
  const p = oturan(900, SALON.koltuk.oturak - 10, 100, t, 0.6);
  p.don = -0.25; p.goz = { tip: 'acik', bak: [-0.8, -0.1] }; p.kas = { yuk: 0.2, kiz: 0 }; p.agiz = { acik: 0, gulum: 0.1 };
  p.esyaB = kumanda; p.elB = [0.9, 2.7];
  return p;
}
function annePoz(x, zemin, R, t) {            // stüdyoda masada, ağlamaklı
  const p = kisi(x, zemin, R, t, 0.3);
  p.agiz = anneAgiz(t); p.agiz.gulum = (p.agiz.gulum || 0) - 0.35;
  p.goz = { tip: 'acik', bak: [0.2, 0] }; p.kas = { yuk: 0.85, kiz: 0 };
  if (icinde(t, ANNE_ARALIK)) { p.basEgim += Math.sin(t * 3.1) * 2; p.basY = 0.015 * Math.sin(t * 7); }
  return p;
}
function sunucuPoz(x, zemin, R, t) {          // stüdyoda masada, ciddi
  const p = kisi(x, zemin, R, t, 2.1);
  p.agiz = sunucuAgiz(t); p.goz = { tip: 'acik', bak: [0.5, 0] }; p.kas = { yuk: 0.3, kiz: 0.2 }; p.don = 0.2;
  if (icinde(t, SUNUCU_ARALIK)) { p.basEgim += Math.sin(t * 2.7) * 2; p.basY = 0.012 * Math.sin(t * 6); }
  return p;
}
function arananPoz(x, zemin, R, t, ofke = 0) {   // evinde, telefon kulağında
  const p = kisi(x, zemin, R, t, 1.3);
  p.agiz = arananAgiz(t); p.goz = { tip: 'acik', bak: [-0.3, 0] }; p.kas = { yuk: 0.3 * (1 - ofke), kiz: ofke };
  p.elB = [0.55, -0.35]; p.elTipB = 'yumruk'; p.esyaB = cepTel;
  return p;
}

// ---------------------------------------------------------------- ekran içi yayın (1080×608)
// mod: 'anne' → anne ortada · 'bolunmus' → sunucu + anne solda, sağda telefon bağlantısı kutusu
// ayarA: anneye, ayarS: sunucuya, ayarB: telefondaki kadına uygulanır
function yayin(ctx, t, mod, ayarA, ayarB, kesik = 0, ayarS) {
  studyoFon(ctx);
  const bol = mod === 'bolunmus';
  const ax = bol ? 405 : 540;
  if (bol) { const s = sunucuPoz(160, 790, 84, t); if (ayarS) ayarS(s, t); insanCiz(ctx, KARAKTER.sunucu, s, t); }
  const a = annePoz(ax, bol ? 790 : 830, bol ? 84 : 100, t); if (bol) { a.don = -0.2; a.goz.bak = [-0.5, 0]; } if (ayarA) ayarA(a, t);
  insanCiz(ctx, KARAKTER.anne, a, t);
  studyoMasa(ctx, bol ? 20 : ax - 260, bol ? 570 : ax + 260);
  if (bol) baglantiKutusu(ctx, 600, 70, 430, 420, c => {
    arananEv(c, t, 600, 430, 470);
    vefatFotografi(c, 950, 200, 0.45);
    const b = arananPoz(800, 720, 74, t, 0); if (ayarB) ayarB(b, t);
    insanCiz(c, KARAKTER.aranan, b, t);
  }, kesik);
  // alt bant (kanal adı yok): "CANLI" ve kayan yazı yerine sabit şerit
  ctx.fillStyle = 'rgba(30,20,40,0.85)'; ctx.fillRect(0, 540, 1080, 68);
  ctx.beginPath(); ctx.roundRect(24, 552, 150, 44, 8); boya(ctx, '#e2504f', null, 0);
  yaziKonturlu(ctx, 'CANLI', 99, 575, 32, '#ffffff', 0);
  yaziKonturlu(ctx, 'KAYIP KIZIMI ARIYORUM', 640, 575, 36, '#ffffff', 0);
}

// salon çekimi: geniş plan; ekrandaki yayın + koltukta izleyen adam
function salonCekim(a, b, kam, mod, ayarI, ayarA, ayarB, ek, kesikF, ayarS) {
  return {
    a, b, kam,
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k);
      salonDuvar(ctx, t);
      televizyon(ctx, c => yayin(c, t, mod, ayarA, ayarB, kesikF ? kesikF(t) : 0, ayarS));
      salonKoltuk(ctx);
      const p = izleyiciPoz(t); if (ayarI) ayarI(p, t);
      insanCiz(ctx, KARAKTER.izleyici, p, t);
      salonKoltukKol(ctx);
      ctx.restore(); this.k = k; this.p = p;
    },
    arayuz: ek || (() => { }),
  };
}
// televizyona yakın çekim (ekran kadrajı doldurur)
const TV_YAKIN = (z = 1.46, zoom = 0.035) => KD(SALON.tv.x + SALON.tv.w / 2, SALON.tv.y + SALON.tv.h / 2 + 30, 900, z, zoom);

// aranan kadının evi, tam kadraj
function evCekim(a, b, kam, ayar, ek, foto = 0) {
  return {
    a, b, kam,
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k);
      arananEv(ctx, t);
      vefatFotografi(ctx, 830, 620, 1, foto ? belir(t, foto, 0.6) : 0);
      // pencere + perde
      ctx.beginPath(); ctx.rect(70, 420, 300, 380); boya(ctx, '#bfe0f0', KONTUR, 7);
      ctx.strokeStyle = KONTUR; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(220, 420); ctx.lineTo(220, 800); ctx.moveTo(70, 610); ctx.lineTo(370, 610); ctx.stroke();
      for (const x of [40, 330]) { ctx.beginPath(); ctx.roundRect(x, 400, 70, 440, 20); boya(ctx, '#c97a6a', KONTUR, 6); }
      // sehpa + lamba
      ctx.beginPath(); ctx.rect(790, 1250, 220, 30); boya(ctx, '#7a5a3c', KONTUR, 6); tup(ctx, [[820, 1280], [820, 1560]], 18, '#6a4a30'); tup(ctx, [[980, 1280], [980, 1560]], 18, '#6a4a30');
      tup(ctx, [[900, 1250], [900, 1110]], 12, '#c9a23a'); ctx.beginPath(); ctx.moveTo(840, 1110); ctx.lineTo(960, 1110); ctx.lineTo(930, 1020); ctx.lineTo(870, 1020); ctx.closePath(); boya(ctx, '#f4e2b0', KONTUR, 6);
      const p = arananPoz(470, 1560, 118, t); if (ayar) ayar(p, t);
      insanCiz(ctx, KARAKTER.aranan, p, t);
      ctx.restore(); this.k = k; this.p = p;
    },
    arayuz: ek || (() => { }),
  };
}

// ---------------------------------------------------------------- çekimler
// kesmeler: 3.0, 6.5, 9.6, 13.55, 18.7, 24.0, 28.45 · süre 32.6 (kapanış kartı yok)
const CEKIMLER = [
  // S1 — salon geniş: anne yayında "Değiştirir misiniz sevgili arkadaşlar? Birsen!" → telefondan "Efendim?"
  salonCekim(0, 3.0, KD(560, 960, 940, 1.0, 0.04), 'bolunmus', null, null, null,
    (ctx, t) => kart(ctx, 540, 210, 800, 150, '#c0507e', 'YANLIŞ NUMARA', null, belir(t, 0.1), -2)),

  // S2 — TV yakın: "Kızım, ben televizyondayım. Ne olursun, dön geriye gel kızım."
  {
    a: 3.0, b: 6.5, kam: TV_YAKIN(1.46),
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k);
      salonDuvar(ctx, t);
      televizyon(ctx, c => yayin(c, t, 'anne', (a, t) => {
        kolProgrami(a, t, [[4.8, 6.6, [-1.95, 1.0], [1.95, 1.0], -45, 45, 'acik', 'acik']]);
        a.kas = { yuk: 1, kiz: 0 };
      }));
      ctx.restore(); this.k = k;
    },
    arayuz(ctx, t) {
      for (const sg of [-1, 1]) damla(ctx, 540 + sg * 70, 640 + aralik(t, 3.6, 6.4) * 60, 18, '#8fd3f4', belir(t, 3.5));
      kalpler(ctx, 540, 1250, t, 5.0, 0.7);
    },
  },

  // S3 — aranan kadın evinde: "Yanlış numara kardeşim. Yanlış kişiyi aradınız."
  evCekim(6.5, 9.6, KD(500, 1020, 900, 1.25, 0.04), (p, t) => {
    kolProgrami(p, t, [[6.8, 9.6, [-1.6, 0.4], null, -20, null, 'acik']]);
    p.kas = { yuk: 0.6, kiz: 0.2 };
  }, (ctx, t) => rozet(ctx, 540, 260, 'YANLIŞ NUMARA', '#c0644e', belir(t, 7.3), -3)),

  // S4 — salon: "Birsen değil mi bu?" "Birsen? Hangi Birsen? Soy ismi ne kardeşim?" → adam şaşkın, eller havada
  salonCekim(9.6, 13.55, KD(600, 960, 930, 1.05, 0.04), 'bolunmus', (p, t) => {
    if (t > 11.2) { p.goz = { tip: 'genis', bak: [-0.6, 0] }; p.kas = { yuk: 0.9, kiz: 0 }; p.agiz = { acik: 0.1, sekil: 'O', gulum: 0 }; p.esyaB = null;
      kolProgrami(p, t, [[11.2, 13.8, [-1.95, 1.0], [1.95, 1.0], -45, 45, 'acik', 'acik']]); }
  }, null, (b, t) => { if (t > 11.0) b.kas = { yuk: 0.8, kiz: 0 }; },
    (ctx, t) => rozet(ctx, 540, 250, 'HANGİ BİRSEN?', '#6a4a8a', belir(t, 11.6), -3)),

  // S5 — TV yakın, bölünmüş: "Hanımefendi bakın, sizin numaranızı anneniz verdi. Bu numara size ait."
  {
    a: 13.55, b: 18.7, kam: TV_YAKIN(1.46),
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k);
      salonDuvar(ctx, t);
      televizyon(ctx, c => yayin(c, t, 'bolunmus', (a, t) => { a.kas = { yuk: 0.9, kiz: 0 }; a.goz.bak = [0.8, 0]; a.don = 0.25; },
        (b, t) => { b.kas = { yuk: 0.7, kiz: 0 }; b.goz = { tip: 'genis', bak: [-0.3, 0] }; }, 0, (s, t) => {
          kolProgrami(s, t, [[13.8, 16.0, [-1.6, 0.15], null, -8, null, 'isaret'], [16.0, 18.9, null, [2.05, 1.25], null, 75, null, 'isaret']]);
        }));
      ctx.restore(); this.k = k;
    },
    arayuz(ctx, t) { rozet(ctx, 540, 300, 'ANNENİZ VERDİ', '#3e6fb0', belir(t, 16.2), -3); },
  },

  // S6 — ev: "Öleni biliyor musunuz?" "Hanımefendi, öleni 14-15 sene oluyor kardeşim." → duvarda rahmetli annenin fotoğrafı
  evCekim(18.7, 24.0, KD(620, 1000, 920, 1.12, 0.04), (p, t) => {
    if (t < 20.6) { p.goz = { tip: 'genis', bak: [0.3, 0] }; p.kas = { yuk: 0.9, kiz: 0 }; }
    else { p.goz = { tip: 'yari', bak: [0.8, -0.2] }; p.kas = { yuk: 0.1, kiz: 0.5 }; p.don = 0.15;
      kolProgrami(p, t, [[21.2, 24.2, [-2.05, 1.25], null, -75, null, 'isaret']]); }
  }, (ctx, t) => rozet(ctx, 540, 250, '14-15 SENE', '#4a4a5a', belir(t, 22.4), -3), 19.2),

  // S7 — salon: "Ama bu Birsen'in şeysine benzemiyor." "Kafaya mı indiniz siz? Geri zekâlı mısınız?" → kadın kızar, adam elini başına koyar
  salonCekim(24.0, 28.45, KD(600, 960, 930, 1.05, 0.04), 'bolunmus', (p, t) => {
    if (t > 25.8) { p.goz = { tip: 'bezgin', bak: [-0.6, 0] }; p.kas = { yuk: 0.7, kiz: 0 }; p.agiz = { acik: 0, gulum: -0.2 }; p.esyaB = null;
      kolProgrami(p, t, [[25.8, 28.6, null, [0.8, -0.6], null, -30, null, 'acik']]); }
  }, null, (b, t) => { if (t > 25.5) { b.kas = { yuk: 0, kiz: 1 }; b.goz = { tip: 'sikik', bak: [-0.3, 0] }; } },
    (ctx, t) => {
      rozet(ctx, 540, 250, 'KAFAYA MI İNDİNİZ?', '#c0644e', belir(t, 26.0), -3);
      const al = belir(t, 25.7);
      if (al > 0.01) firtinaBulutu(ctx, ...ekrana(CEKIMLER[6].k, [SALON.tv.x + SALON.tv.w * 0.8, SALON.tv.y + 25]), 0.8, t, al);
    }),

  // S8 — TV yakın: "Bir alın arkadaşlar telefonu, bir dakika, bir saniye." → bağlantı kesilir, anne ekibe döner
  {
    a: 28.45, b: 32.6, kam: u => { const f = yumusak(aralik(u, 0.05, 1)); return { hx: kar(SALON.tv.x + SALON.tv.w / 2, 560, f), hy: kar(SALON.tv.y + SALON.tv.h / 2 + 30, 930, f), sx: 540, sy: kar(900, 930, f), z: kar(1.46, 1.0, f) }; },
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k);
      salonDuvar(ctx, t);
      televizyon(ctx, c => yayin(c, t, 'bolunmus', (a, t) => { a.kas = { yuk: 1, kiz: 0 }; a.goz.bak = [0.6, 0.2]; },
        null, gecis(t, 30.9, 31.3), (s, t) => {
          s.don = -0.35; s.goz = { tip: 'acik', bak: [-0.9, 0] }; s.kas = { yuk: 0.6, kiz: 0.3 };
          kolProgrami(s, t, [[28.6, 32.8, [-1.95, 1.0], null, -45, null, 'acik']]);
        }));
      salonKoltuk(ctx);
      const p = izleyiciPoz(t);
      if (t > 30.2) { gul(p, t, 0.8); p.goz = { tip: 'mutlu' }; p.basEgim += Math.sin(t * 2.2) * 5; }
      insanCiz(ctx, KARAKTER.izleyici, p, t);
      salonKoltukKol(ctx);
      ctx.restore(); this.k = k;
    },
    arayuz() { },
  },
];
