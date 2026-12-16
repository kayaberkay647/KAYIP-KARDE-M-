// SARILMAK — çekim listesi: her çekim {a, b, kam, dunya(), arayuz()}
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

// ---------------------------------------------------------------- amca (röportaj): orijinal videodan baş hareketi + gülümseme
const AMCA = { x: 540, y: 1260, R: 225 };
function amcaPoz(t) {
  const i = kareNo(t), ag = sesAgiz(t), gul = YUZ.gul[i];
  ag.gulum = 0.3 + gul * 0.6;
  return {
    x: AMCA.x, y: AMCA.y, R: AMCA.R,
    basEgim: YUZ.egim[i] * 1.2, basY: YUZ.egik[i] + ag.acik * 0.02, don: YUZ.don[i] * 0.8, basX: YUZ.don[i] * 0.04,
    goz: { tip: 'acik', bak: [YUZ.don[i] * 0.3, 0], kapak: 0.05 + gul * 0.15 }, kas: { yuk: 0.35, kiz: 0 },
    agiz: ag, kirp: YUZ.kirp[i] === '1', elA: [-1.1, 3.4], elB: [1.1, 3.4], bacak: { A: [-0.5, 5.55], B: [0.5, 5.55] },
  };
}
function roportaj(a, b, z, ayar, ek) {
  return {
    a, b, kam: u => ({ hx: 540, hy: AMCA.y - 1.3 * AMCA.R, sx: 540, sy: 760, z: z * (1 + 0.035 * yumusak(u)) }),
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k);
      sokak(ctx, t);
      const p = amcaPoz(t); if (ayar) ayar(p, t);
      insanCiz(ctx, KARAKTER.amca, p, t);
      const [mx, my] = kafaDunya(p, 0.95, 1.55);
      mikrofon(ctx, mx + 50, my + 50, 1.2, -0.5);
      ctx.restore(); this.k = k; this.poz = p;
    },
    arayuz: ek || (() => { }),
  };
}

// ---------------------------------------------------------------- çekimler
const CEKIMLER = [
  // S1 — röportaj: "En son kime sarıldın?" (muhabir sorar; amca gülümseyerek dinler) + başlık kartı
  roportaj(0, 1.38, 0.9, (p, t) => { p.goz.bak = [0.4, 0]; },
    (ctx, t) => kart(ctx, 540, 250, 820, 150, '#d9534f', 'KİME SARILDIN?', null, belir(t, 0.1), -2)),

  // S2 — röportaj: "Onu söyleyeceğim. Bu 25 gündür Van'dayım." → "25 GÜN" rozeti + yol tabelası
  roportaj(1.38, 4.9, 0.98, null, (ctx, t) => {
    rozet(ctx, 250, 300, '25 GÜN', '#3e6fb0', belir(t, 2.55), -5);
    yolTabelasi(ctx, 820, 330, 'VAN', belir(t, 3.35), 3);
  }),

  // S3 — oturma odası: "Desem ki torunlarıma sarıldım." → iki torun sarılır, kalpler
  {
    a: 4.9, b: 7.15, kam: KD(540, 1200, 980, 1.12, 0.04),
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k);
      salon(ctx, t);
      const sar = gecis(t, 5.3, 5.9);
      const a = kisi(540, 1700, 92, t, 0.3);
      a.goz = { tip: sar > 0.5 ? 'mutlu' : 'acik' }; a.agiz = { acik: 0, gulum: 0.8 }; a.kas = { yuk: 0.5, kiz: 0 };
      a.elA = karN([-1.1, 3.3], [-2.0, 2.4], sar); a.elB = karN([1.1, 3.3], [2.0, 2.4], sar); a.elTipA = a.elTipB = 'acik';
      a.basY = 0.05 * sar;
      const o = kisi(kar(250, 345, sar), 1700, 78, t, 1.1, 0.62), kz = kisi(kar(830, 735, sar), 1700, 76, t, 2.2, 0.6);
      for (const [c, sg] of [[o, 1], [kz, -1]]) {
        c.egim = sg * 9 * sar; c.goz = { tip: sar > 0.5 ? 'mutlu' : 'acik', bak: [sg * 0.6, -0.3] }; c.agiz = { acik: 0.15 * sar, sekil: 'A', gulum: 0.9 };
        c.elA = sg > 0 ? [-0.9, 3.0] : karN([-1.0, 3.0], [-2.0, 1.4], sar); c.elB = sg > 0 ? karN([1.0, 3.0], [2.0, 1.4], sar) : [0.9, 3.0];
        if (sar < 1) yuru(c, t, 1.4, 1 - sar);
      }
      insanCiz(ctx, KARAKTER.amca, a, t);
      insanCiz(ctx, KARAKTER.torunO, o, t); insanCiz(ctx, KARAKTER.torunK, kz, t);
      ctx.restore(); this.k = k; this.amca = a;
    },
    arayuz(ctx, t) { if (this.amca) { const [x, y] = ekrana(this.k, kafaDunya(this.amca, 0, -1.6)); kalpler(ctx, x, y, t, 5.8); } },
  },

  // S4 — oturma odası: "Hanıma da sarılmak isterim ama maalesef böyle cenevar olmuş valla."
  // → kollarını açıp yaklaşır; hanım kollarını kavuşturup döner, duvara canavar gölgesi düşer; amca donakalır
  {
    a: 7.15, b: 11.7, kam: KD(540, 1180, 1000, 1.05, 0.04),
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k);
      salon(ctx, t);
      const cv = gecis(t, 9.95, 10.6);
      canavarGolge(ctx, 780, 820, 1.05, cv);
      const h = kisi(780, 1720, 90, t, 0.8);
      const don = gecis(t, 9.1, 9.5);
      h.don = 0.35 - 0.7 * don; h.goz = { tip: don > 0.5 ? 'yari' : 'acik', bak: [kar(0.5, -0.9, don), 0] };
      h.kas = { yuk: 0, kiz: 0.8 * don }; h.agiz = { acik: 0, gulum: kar(0.2, -0.45, don) };
      const kav = gecis(t, 9.2, 9.7); h.elA = karN([-1.05, 3.3], [0.62, 1.95], kav); h.elB = karN([1.05, 3.3], [-0.62, 2.1], kav);
      h.basY = -0.05 * don; h.basEgim = -6 * don;
      const yak = gecis(t, 7.6, 9.0), geri = gecis(t, 10.7, 11.5);
      const a = kisi(kar(kar(190, 430, yak), 330, geri), 1720, 92, t, 0.2);
      if ((t > 7.6 && t < 9.0) || (t > 10.7 && t < 11.5)) yuru(a, t, 1.2, 1);
      const ac = gecis(t, 7.4, 8.1) * (1 - gecis(t, 10.4, 11.2));
      a.elA = karN(a.elA, [-2.05, 1.0], ac); a.elB = karN(a.elB, [2.05, 1.0], ac); a.elTipA = a.elTipB = 'acik';
      a.goz = { tip: t < 9.9 ? 'mutlu' : 'genis', bak: [0.8, -0.3] }; a.agiz = t < 9.9 ? { acik: 0, gulum: 0.8 } : { acik: 0.3, sekil: 'O', gulum: 0 };
      a.kas = { yuk: t < 9.9 ? 0.5 : 0.9, kiz: 0 }; a.don = 0.3;
      insanCiz(ctx, KARAKTER.amca, a, t);
      insanCiz(ctx, KARAKTER.hanim, h, t);
      ctx.restore(); this.k = k; this.amca = a; this.hanim = h;
    },
    arayuz(ctx, t) {
      if (!this.amca) return;
      const [x, y] = ekrana(this.k, kafaDunya(this.amca, 0, -1.6)); kalpler(ctx, x, y, t, 7.7, 1 - gecis(t, 9.3, 9.9));
      const [hx, hy] = ekrana(this.k, kafaDunya(this.hanim, 0, -2.0)); firtinaBulutu(ctx, hx, hy, 0.8, t, gecis(t, 10.0, 10.5));
      const [dx, dy] = ekrana(this.k, kafaDunya(this.amca, 0.95, -0.35)); damla(ctx, dx, dy + aralik(t, 10.3, 11.3) * 18, 20, '#8fd3f4', belir(t, 10.25));
      rozet(ctx, 540, 260, 'CENEVAR!', '#6a4a8a', belir(t, 10.05), -4);
    },
  },

  // S5 — röportaj: "Yani beni görünce…" → güler
  roportaj(11.7, 14.9, 1.06, (p, t) => { if (t > 13.8) { p.goz = { tip: 'mutlu' }; p.agiz = { acik: 0.25 + 0.1 * Math.sin(t * 14), sekil: 'A', gulum: 0.9 }; p.basY += 0.03 * Math.sin(t * 12); } }),

  // S6 — yan yana iki ev: "Şimdi benim bir komşum vardı." → KOMŞU / BİZİM EV rozetleri
  {
    a: 14.9, b: 17.9, kam: KD(540, 900, 960, 0.92, 0.04),
    dunya(ctx, t, L, u) { ctx.save(); const k = this.kam(u); kamera(ctx, k); ikiEv(ctx, t); ctx.restore(); this.k = k; },
    arayuz(ctx, t) {
      const [x1, y1] = ekrana(this.k, [260, 170]), [x2, y2] = ekrana(this.k, [810, 170]);
      rozet(ctx, x1, y1, 'KOMŞU', '#4f8a8b', belir(t, 16.35), -4);
      rozet(ctx, x2, y2, 'BİZİM EV', '#c0644e', belir(t, 16.9), 4);
    },
  },

  // S7 — komşunun kapısı: "Her zaman eşi sabahleyin işe giderken, o da eşine el sallıyordu. Allah'a emanet ol diyor."
  // → komşu çantasıyla çıkar; hanımı kapıda el sallar; komşu dönüp el sallar; kalpler
  {
    a: 17.9, b: 26.0, kam: KD(330, 1060, 980, 1.22, 0.04),
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k);
      ikiEv(ctx, t);
      const kp = EV.komsuKapi;
      // kapıdaki hanım (kapı içi karanlık; kapı kasası önde kalsın diye kırp)
      const h = kisi(kp.x, EV.zemin, 58, t, 0.5);
      const salla = gecis(t, 21.2, 21.6) * (1 - gecis(t, 25.6, 26.0));
      h.elB = karN([1.05, 3.3], [1.7, 0.15], salla); h.elTipB = 'acik'; h.elAciB = derece(20 + 18 * Math.sin(t * 7));
      h.goz = { tip: t > 24.3 ? 'mutlu' : 'acik', bak: [0.7, -0.1] }; h.agiz = Object.assign(alintiAgiz(t, 24.36, 25.4), { gulum: 0.8 });
      h.don = 0.3; h.kas = { yuk: 0.4, kiz: 0 };
      insanCiz(ctx, KARAKTER.komsuHanim, h, t);
      // komşu: kapıdan çıkar, sağa yürür, döner el sallar, gider
      const c1 = gecis(t, 18.3, 20.4), c2 = gecis(t, 24.9, 26.3);
      const c = kisi(kar(kar(kp.x, 600, c1), 900, c2), EV.zemin + 30, 62, t, 1.4);
      if ((t > 18.3 && t < 20.4) || t > 24.9) yuru(c, t, 1.3, 1);
      c.esyaB = canta; c.elB = [1.1, 3.2];
      const don = gecis(t, 20.6, 21.0) * (1 - gecis(t, 24.6, 24.9));
      c.don = -0.4 * don; c.goz = { tip: don > 0.5 ? 'mutlu' : 'acik', bak: [kar(0.6, -0.8, don), 0] }; c.agiz = { acik: 0, gulum: 0.7 };
      const el = gecis(t, 22.2, 22.6) * (1 - gecis(t, 24.4, 24.8));
      c.elA = karN(c.elA, [-1.7, 0.15], el); c.elTipA = el > 0.3 ? 'acik' : 'yumruk'; if (el > 0.3) c.elAciA = derece(-20 - 18 * Math.sin(t * 7 + 1));
      if (t < 18.3) { ctx.save(); ctx.beginPath(); ctx.roundRect(kp.x - 85, kp.ust, 170, EV.zemin - kp.ust + 60, [85, 85, 0, 0]); ctx.clip(); insanCiz(ctx, KARAKTER.komsu, c, t); ctx.restore(); }
      else insanCiz(ctx, KARAKTER.komsu, c, t);
      ctx.restore(); this.k = k; this.hanim = h; this.komsu = c;
    },
    arayuz(ctx, t) {
      if (!this.hanim) return;
      const [x, y] = ekrana(this.k, kafaDunya(this.hanim, 0.4, -1.7)); kalpler(ctx, x, y, t, 24.3, 1 - gecis(t, 25.6, 26.0));
    },
  },

  // S8 — amcanın kapısı: "Ben çıkarken 'Allah belanı versin' diyor bana." → hanım pencereden yumruk sallar, fırtına bulutu
  {
    a: 26.0, b: 29.1, kam: KD(840, 1000, 960, 1.18, 0.04),
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k);
      ikiEv(ctx, t);
      const kp = EV.amcaKapi, pp = EV.amcaPencere;
      // pencerede hanım (büst)
      const h = kisi(pp.x, pp.y + 60 + 4.89 * 46 + 46, 46, t, 0.9);
      h.y = pp.y + 62; h.goz = { tip: 'yari', bak: [-0.8, 0.3] }; h.kas = { yuk: 0, kiz: 0.85 }; h.don = -0.3;
      h.agiz = Object.assign(alintiAgiz(t, 27.4, 28.5), { gulum: -0.5 });
      const yum = gecis(t, 27.3, 27.6); h.elA = karN([-1.05, 3.3], [-1.6, 0.3], yum); h.elAciA = undefined;
      if (yum > 0.5) h.elA = [h.elA[0] + 0.12 * Math.sin(t * 9), h.elA[1]];
      ctx.save(); pencereKirp(ctx); ctx.fillStyle = '#4a5a6a'; ctx.fillRect(pp.x - 90, pp.y - 110, 180, 220); insanCiz(ctx, KARAKTER.hanim, h, t); ctx.restore(); pencereCerceve(ctx);
      // amca kapıdan çıkar, durur, omuz silker
      const c1 = gecis(t, 26.15, 27.3);
      const a = kisi(kar(kp.x, 700, c1), EV.zemin + 40, 66, t, 0.4);
      if (t > 26.15 && t < 27.3) yuru(a, t, 1.2, 1);
      const sil = gecis(t, 28.5, 28.8);
      a.elA = karN(a.elA, [-1.85, 1.2], sil); a.elB = karN(a.elB, [1.85, 1.2], sil); a.elTipA = a.elTipB = sil > 0.4 ? 'acik' : 'yumruk';
      a.elAciA = sil > 0.4 ? derece(-50) : undefined; a.elAciB = sil > 0.4 ? derece(50) : undefined;
      a.goz = { tip: t > 27.5 ? 'bezgin' : 'acik', bak: [0.6, -0.6] }; a.kas = { yuk: 0.85, kiz: 0 }; a.agiz = { acik: 0, gulum: t > 28.5 ? 0.3 : -0.1 };
      a.don = t > 28.5 ? 0 : 0.4;
      if (t < 26.15) { ctx.save(); ctx.beginPath(); ctx.roundRect(kp.x - 85, kp.ust, 170, EV.zemin - kp.ust + 60, [85, 85, 0, 0]); ctx.clip(); insanCiz(ctx, KARAKTER.amca, a, t); ctx.restore(); }
      else insanCiz(ctx, KARAKTER.amca, a, t);
      ctx.restore(); this.k = k; this.amca = a;
    },
    arayuz(ctx, t) {
      const [x, y] = ekrana(this.k, [EV.amcaPencere.x, EV.amcaPencere.y - 190]); firtinaBulutu(ctx, x, y, 0.9, t, gecis(t, 27.4, 27.9));
      if (this.amca) { const [dx, dy] = ekrana(this.k, kafaDunya(this.amca, -0.95, -0.35)); damla(ctx, dx, dy + aralik(t, 27.7, 28.7) * 16, 18, '#8fd3f4', belir(t, 27.65)); }
    },
  },

  // S9 — röportaj: güler (konuşma biter, ses yumuşakça kısılır)
  roportaj(29.1, 31.0, 1.0, (p, t) => { p.goz = { tip: 'mutlu' }; p.agiz = { acik: 0.2 + 0.08 * Math.sin(t * 11), sekil: 'A', gulum: 1 }; p.basY += 0.025 * Math.sin(t * 9); }),
];
