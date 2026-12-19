// AYLIK KAZANÇ — çekim listesi: her çekim {a, b, kam, dunya(), arayuz()}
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
// İki ses: kadın sunucu ve erkek konuk; her biri yalnız kendi sözlerinde konuşur.
const SUN_SATIR = [[0, 0.82], [4.06, 4.64], [8.38, 9.48]];
const KONUK_SATIR = [[0.96, 3.84], [5.26, 8.02], [9.74, 11.04], [11.26, 13.3]];
const satirAgiz = (t, L, kapali) => L.some(([a, b]) => t >= a && t <= b) ? sesAgiz(t, 1.1) : Object.assign({}, kapali);
const konusuyor = (t, L) => L.some(([a, b]) => t >= a - 0.1 && t <= b + 0.1);

function sunucuPoz(t) {
  const i = kareNo(t), p = oturan(240, STD.oturak, 90, t, 1.2), k = konusuyor(t, SUN_SATIR);
  Object.assign(p, { agiz: satirAgiz(t, SUN_SATIR, { acik: 0, gulum: 0.35 }), goz: { tip: 'acik', bak: [0.8, 0] }, kas: { yuk: 0.35, kiz: 0 }, don: 0.3,
    basEgim: k ? YUZ.egim[i] : 2, kirp: YUZ.kirp[i] === '1' });
  p.elB = [0.42, -0.05]; p.elTipB = 'yumruk';                         // dinlerken eli çenesinde
  return p;
}
function konukPoz(t) {
  const i = kareNo(t), p = oturan(790, STD.oturak, 96, t, 0.4), k = konusuyor(t, KONUK_SATIR);
  Object.assign(p, { agiz: satirAgiz(t, KONUK_SATIR, { acik: 0, gulum: 0.3 }), goz: { tip: 'acik', bak: [-0.6, 0] }, kas: { yuk: 0.3, kiz: 0 }, don: -0.25,
    basEgim: k ? YUZ.egim[(i + 11) % YUZ.egim.length] * 1.2 : -1, kirp: YUZ.kirp[(i + 9) % YUZ.kirp.length] === '1' });
  return p;
}
function studyoCekim(a, b, kam, ayar, ek) {
  return {
    a, b, kam,
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k); studyo(ctx, t);
      const s = sunucuPoz(t), o = konukPoz(t); if (ayar) ayar(s, o, t);
      insanCiz(ctx, KARAKTER.sunucu, s, t); insanCiz(ctx, KARAKTER.konuk, o, t); studyoOn(ctx);
      ctx.restore(); this.k = k; this.s = s; this.o = o;
    },
    arayuz: ek || (() => { }),
  };
}
// para kesesi (üstünde ₺), yavaşça süzülür
function paraKesesi(ctx, x, y, s, alfa) {
  if (alfa <= 0.01) return;
  ctx.save(); ctx.globalAlpha = alfa; ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-30, -70); ctx.quadraticCurveTo(0, -50, 30, -70); ctx.lineTo(18, -44); ctx.quadraticCurveTo(80, -10, 70, 40); ctx.quadraticCurveTo(60, 80, 0, 80); ctx.quadraticCurveTo(-60, 80, -70, 40); ctx.quadraticCurveTo(-80, -10, -18, -44); ctx.closePath();
  boya(ctx, '#d9a441', KONTUR, 6);
  ctx.strokeStyle = KONTUR; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-20, -44); ctx.lineTo(20, -44); ctx.stroke();
  yaziKonturlu(ctx, '₺', 0, 24, 64, '#fff6dc', 5);
  ctx.restore();
}
const elAc = (a, b) => [a, b, null, [1.55, 0.7], null, 25, null, 'acik'];

// ---------------------------------------------------------------- sokak: konuk taburede, kabına para düşer
const PARA = [[11.7, 12.05], [12.6, 12.95]];          // [elden çıkış, kaba düşüş]
function sokakCekim(a, b, kam, ek) {
  return {
    a, b, kam,
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k); sokak(ctx, t);
      tabure(ctx, 330, SOK.oturak);
      const i = kareNo(t), p = oturan(330, SOK.oturak, 96, t, 0.4);
      Object.assign(p, { agiz: satirAgiz(t, KONUK_SATIR, { acik: 0, gulum: 0.7 }), goz: { tip: 'acik', bak: [0.7, 0.1] }, kas: { yuk: 0.4, kiz: 0 }, don: 0.25,
        basEgim: YUZ.egim[(i + 11) % YUZ.egim.length] * 1.2, kirp: YUZ.kirp[(i + 9) % YUZ.kirp.length] === '1' });
      kolProgrami(p, t, [[11.3, 13.6, null, [1.5, 0.5], null, 30, null, 'acik']]);
      insanCiz(ctx, KARAKTER.konuk, p, t);
      const dolu = PARA.filter(([, d]) => t >= d).length;
      kap(ctx, 600, SOK.zemin - 8, dolu);
      // yoldaş: sağdan gelir, durur, iki kez para bırakır
      const yx = kar(1180, 820, yumusak(aralik(t, 11.15, 11.75)));
      const y = kisi(yx, SOK.zemin + 40, 92, t, 2.2);
      yuru(y, t, 1.1, 1 - aralik(t, 11.55, 11.75));
      Object.assign(y, { agiz: { acik: 0, gulum: 0.4 }, goz: { tip: 'acik', bak: [-0.6, 0.5] }, kas: { yuk: 0.2, kiz: 0 }, don: -0.3, basEgim: 4 });
      kolProgrami(y, t, [[11.45, 13.6, [-1.75, 2.3], null, -40, null, 'acik', null]]);
      insanCiz(ctx, KARAKTER.yolcu, y, t);
      const el = [y.x + y.elA[0] * y.R, y.y + y.elA[1] * y.R];
      for (const [c0, d0] of PARA) {
        if (t < c0 - 0.4 || t > d0) continue;
        const uu = aralik(t, c0, d0), px = kar(el[0], 600, uu), py = kar(el[1], SOK.zemin - 130, uu * uu) - 60 * Math.sin(uu * Math.PI) * 0.5;
        bozukPara(ctx, t < c0 ? el[0] : px, t < c0 ? el[1] : py, 1, 1);
      }
      ctx.restore(); this.k = k;
    },
    arayuz: ek || (() => { }),
  };
}

// ---------------------------------------------------------------- çekimler
// kesmeler: 0.9 3.95 5.1 8.25 9.6 11.15 · süre 13.55
const CEKIMLER = [
  // S1 — sunucu: "Kaç para kazanıyorsun?" · başlık
  studyoCekim(0, 0.9, KD(300, 1020, 1000, 1.45, 0.03), (s, o, t) => { kolProgrami(s, t, [[0.05, 1.0, null, [1.6, 0.4], null, 20, null, 'acik']]); },
    (ctx, t) => kart(ctx, 540, 250, 600, 150, '#c0644e', 'AYLIK KAZANÇ', null, belir(t, 0.1), -2)),
  // S2 — konuk: "Ben mi? Benim aylık kazancım, Cumhurbaşkanı alamaz o parayı." (eli göğsünde, sonra parmak havada)
  studyoCekim(0.9, 3.95, KD(760, 1020, 1000, 1.35, 0.03), (s, o, t) => {
    kolProgrami(o, t, [[0.95, 1.9, null, [0.25, 1.3], null, -80, null, 'acik'], [2.0, 3.95, null, [1.3, -0.25], null, 0, null, 'isaret']]);
    o.kas = { yuk: 0.6, kiz: 0 };
  }, function (ctx, t) { const [x, y] = ekrana(this.k, kafaDunya(this.o, -1.6, -1.7)); paraKesesi(ctx, x, y - 20 * Math.sin(t * 1.6), 0.9, belir(t, 2.4)); }),
  // S3 — sunucu öne eğilir: "Kaç para?"
  studyoCekim(3.95, 5.1, KD(300, 1020, 1000, 1.5, 0.03), (s, o, t) => {
    s.kas = { yuk: 0.8, kiz: 0 }; s.basEgim += 4; kolProgrami(s, t, [[4.0, 5.1, null, [1.6, 0.6], null, 25, null, 'acik']]);
  }),
  // S4 — konuk: "Benim mi? Benim aylık kazancım 200-300 milyar." · para yağmuru
  studyoCekim(5.1, 8.25, KD(760, 1020, 1000, 1.35, 0.03), (s, o, t) => {
    o.kas = { yuk: 0.6, kiz: 0 }; kolProgrami(o, t, [[5.2, 6.0, null, [0.25, 1.3], null, -80, null, 'acik'], elAc(6.2, 8.25)]);
  }, function (ctx, t) { paraYagmuru(ctx, t, 7.3, 0.9); rozet(ctx, 540, 300, '200-300 MİLYAR', '#4a9a5a', belir(t, 7.3), -3, 1.05); }),
  // S5 — ikisi: sunucu şaşkın: "Dilenerek mi? Dilenerek!"
  studyoCekim(8.25, 9.6, KD(540, 1060, 1000, 1.0, 0.03), (s, o, t) => {
    s.goz = { tip: 'genis', bak: [0.8, 0] }; s.kas = { yuk: 0.95, kiz: 0 };
    kolProgrami(s, t, [[8.3, 9.6, [-1.4, 0.6], [1.4, 0.6], -30, 30, 'acik', 'acik']]);
    o.agiz = { acik: 0, gulum: 0.7 }; o.goz = { tip: 'mutlu' };
  }),
  // S6 — konuk gururla: "Ben dilenerek." (başparmak yukarı)
  studyoCekim(9.6, 11.15, KD(760, 1020, 1000, 1.4, 0.03), (s, o, t) => {
    o.kas = { yuk: 0.5, kiz: 0 }; kolProgrami(o, t, [[9.7, 11.15, null, [1.25, 0.55], null, 0, null, 'bas']]);
  }),
  // S7 — sokak: "Çalma çırpma yok bende. Ben dilenirim." · kabına para düşer
  sokakCekim(11.15, 13.55, KD(600, 1160, 1240, 1.0, 0.03),
    (ctx, t) => kart(ctx, 540, 250, 680, 130, '#3e6fb0', 'İŞ TAVSİYESİ DEĞİLDİR', null, belir(t, 12.4), -2)),
];
