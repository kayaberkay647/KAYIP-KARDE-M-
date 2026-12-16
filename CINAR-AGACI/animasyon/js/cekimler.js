// ÇINAR AĞACI — çekim listesi: her çekim {a, b, kam, dunya(), arayuz()}
// Göz yormasın: kamera yalnızca yavaşça yaklaşır/kayar; sarsıntı, ani zoom, flaş yok. Geçişler yumuşak (ana.js).
// Not: çekim nesnesinde durum saklarken this.a / this.b KULLANILMAZ (çekimin başlangıç/bitişidir) → this.poz, this.k…
const ANL = { x: 540, y: 1060, R: 112 };                 // sahnedeki komedyen
const ANL_KAFA = [ANL.x, ANL.y - 1.3 * ANL.R];
const AR = 58, KR = 50, CK = KARAKTER.ogul.cocuk;       // yetişkin ve çocuk kafa yarıçapı (piknik)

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
const KS = (u, z, sy, zoom = 0.03) => ({ hx: ANL_KAFA[0], hy: ANL_KAFA[1], sx: 540, sy, z: z * (1 + zoom * yumusak(u)) });
const KD = (hx, hy, sy, z, zoom = 0.03) => u => ({ hx, hy, sx: 540, sy, z: z * (1 + zoom * yumusak(u)) });
// hız profili: %25 hızlanma, sabit hız, %25 yavaşlama (yumusak'a göre daha düşük tepe hızı)
function trapez(x, r = 0.25) {
  x = sinirla(x); const v = 1 / (1 - r);
  if (x < r) return v * x * x / (2 * r);
  if (x > 1 - r) return 1 - v * (1 - x) * (1 - x) / (2 * r);
  return v * (x - r / 2);
}
function olcekli(ctx, x, y, s, ciz) { if (s <= 0.01) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ciz(); ctx.restore(); }

function kisi(x, zemin, R, t, faz = 0, c = 1) {
  return {
    x, y: zemin - 5.89 * R * c, R, cocuk: c, basEgim: Math.sin(t * 0.9 + faz) * 2.5, basY: 0, don: 0,
    goz: { tip: 'acik', bak: [0, 0] }, kas: { yuk: 0.2, kiz: 0 }, agiz: { acik: 0, gulum: 0.35 },
    kirp: ((t + faz * 1.37) % 3.6) < 0.11, elA: [-1.0, 3.3], elB: [1.0, 3.3],
    bacak: { A: [-0.5, 5.55], B: [0.5, 5.55] },
  };
}
function otur(x, oturak, R, t, faz = 0, c = 1) {
  const p = kisi(x, 0, R, t, faz, c);
  p.y = oturak + 12 - 3.15 * R * c; p.bacak = { oturma: true };
  p.elA = [-0.62, 3.72]; p.elB = [0.62, 3.72];
  return p;
}

// sahnedeki komedyen: orijinal videodan baş (eğim, iniş-kalkış, dönüş), göz kırpma, kaş, gülümseme ve İKİ EL;
// ağız ses zarfından. Sağ elde (ekranda sağda) mikrofon.
function sahnePoz(t) {
  const i = kareNo(t), ag = sesAgiz(t);
  ag.gulum = 0.15 + YUZ.gul[i] * 0.85;
  return {
    x: ANL.x, y: ANL.y, R: ANL.R,
    basEgim: YUZ.egim[i] * 0.8, basY: YUZ.egik[i] + ag.acik * 0.02, don: YUZ.don[i], basX: YUZ.don[i] * 0.04,
    goz: { tip: 'acik', bak: [YUZ.don[i] * 0.25, 0] }, kas: { yuk: 0.2 + YUZ.kas[i] * 0.8, kiz: 0 },
    agiz: ag, kirp: YUZ.kirp[i] === '1' || ((t % 3.9) < 0.1),
    elA: [YUZ.elAx[i], YUZ.elAy[i]], elTipA: YUZ.elAy[i] < 2.2 ? 'acik' : 'yumruk',
    elB: [YUZ.elBx[i], YUZ.elBy[i]], elTipB: 'yumruk', esyaB: mikrofonEl,
    bacak: { A: [-0.55, 5.55], B: [0.55, 5.55] },
  };
}
function sahneCekimi(a, b, z, sy, ek) {
  return {
    a, b, kam: u => KS(u, z, sy, 0.03),
    dunya(ctx, t, L, u) {
      ctx.save(); kamera(ctx, this.kam(u)); perdeSahne(ctx, t);
      const p = sahnePoz(t); insanCiz(ctx, KARAKTER.komedyen, p, t);
      ctx.restore();
    },
    arayuz: ek || (() => { }),
  };
}

// ---------------------------------------------------------------- piknik: aile
function babaPoz(t, x = PIK.TX) {
  const b = otur(x, PIK.oturak, AR, t, 0.5);
  b.goz = { tip: 'acik', bak: [0.3, 0.1] }; b.agiz = { acik: 0, gulum: 0.4 };
  b.elA = [-1.25, 2.75]; b.elB = [0.55, 2.55]; b.esyaB = cayBardagiEl;
  return b;
}
function annePoz(t) {
  const a = otur(880, PIK.oturak, AR, t, 2.1);
  a.goz = { tip: 'acik', bak: [-0.4, 0.1] }; a.agiz = { acik: 0, gulum: 0.5 }; a.don = -0.25;
  a.elA = [-0.6, 1.6]; a.elB = [0.6, 1.6];
  return a;
}
// piknik sahnesi: gökyüzü → gövde → (ağaçtaki çocuk) → taç → sandalye, baba, anne, masa → (masadaki çocuk)
function piknikCiz(ctx, t, o = {}) {
  piknikArka(ctx, t); cinarGovde(ctx, t);
  if (o.tacOncesi) o.tacOncesi(ctx);
  cinarTac(ctx, t);
  if (o.tacSonrasi) o.tacSonrasi(ctx);
  const bx = o.babaX || PIK.TX;
  const b = babaPoz(t, bx); if (o.baba) o.baba(b);
  const a = annePoz(t); if (o.anne) o.anne(a);
  if (!o.anneYok) insanCiz(ctx, KARAKTER.anne, a, t);
  piknikMasasi(ctx, t, o.masa || {});
  kampSandalyesi(ctx, bx);
  insanCiz(ctx, KARAKTER.baba, b, t);
  if (o.ogul) insanCiz(ctx, KARAKTER.ogul, o.ogul, t);
  if (o.son) o.son(ctx);
  return { b, a };
}

// oğul: düşüş (yukarıdan masaya, dönerek sırtüstü), masada yatış, oturuş, tırmanış
const MASADA = [700, 1452];                               // masada sırtüstü yatarken boyun noktası
function ogulDusen(t, t0, t1, x0 = 770, y0 = metreY(10) + 60) {
  const u = aralik(t, t0, t1), p = kisi(x0, 0, KR, t, 1, CK);
  p.x = kar(x0, MASADA[0], u); p.y = kar(y0, MASADA[1], Math.pow(u, 1.5));
  p.egim = -84 * yumusak(aralik(u, 0.35, 1));
  p.goz = { tip: 'genis', bak: [0, -0.3] }; p.kas = { yuk: 1, kiz: 0 }; p.agiz = { acik: 0.5, sekil: 'O', gulum: 0 };
  p.elA = [-1.3, -1.3 + 0.2 * Math.sin(t * 9)]; p.elB = [1.3, -1.4 + 0.2 * Math.sin(t * 9 + 1)]; p.elTipA = p.elTipB = 'acik';
  p.bacak = { A: [-0.8, 4.5], B: [0.7, 4.9] };
  return p;
}
function ogulYatan(t, x = MASADA[0], y = MASADA[1]) {
  const p = kisi(x, 0, KR, t, 1, CK);
  p.x = x; p.y = y; p.egim = -84; p.basEgim = 0;
  p.goz = { tip: 'sikik' }; p.agiz = { acik: 0.12, sekil: 'O', gulum: -0.2 }; p.kas = { yuk: 0.8, kiz: 0 };
  p.elA = [-0.7, 2.6]; p.elB = [1.7, 1.0]; p.elTipB = 'acik';
  p.bacak = { A: [-0.45, 5.45], B: [0.6, 5.3] };
  return p;
}
// düşen yapraklar (yavaşça salınarak iner)
function yapraklar(ctx, t, t0, x, y, n = 7) {
  if (t < t0) return;
  const r = rastgele(5);
  for (let i = 0; i < n; i++) {
    const g = t - t0 - r() * 0.2, ox = (r() - 0.5) * 260, hiz = 90 + r() * 60, faz = r() * 6;
    if (g < 0) continue;
    const px = x + ox + Math.sin(g * 2.2 + faz) * 40, py = y + g * hiz, a = Math.sin(g * 2 + faz) * 0.8;
    ctx.save(); ctx.translate(px, py); ctx.rotate(a); ctx.globalAlpha = 1 - aralik(g, 1.6, 2.4);
    ctx.beginPath(); ctx.ellipse(0, 0, 24, 13, 0, 0, Math.PI * 2); boya(ctx, i % 2 ? '#73b259' : '#5f9e4a', KONTUR, 4);
    ctx.restore();
  }
}
// hız çizgileri (ağır çekim düşüşte, çocuğun üstünde)
function hizCizgileri(ctx, x, y, alfa) {
  if (alfa <= 0.01) return;
  ctx.save(); ctx.globalAlpha = alfa * 0.7; ctx.strokeStyle = '#ffffff'; ctx.lineCap = 'round';
  for (const [dx, L, k] of [[-60, 150, 8], [0, 210, 10], [60, 160, 8], [-25, 110, 6], [35, 120, 6]]) { ctx.lineWidth = k; ctx.beginPath(); ctx.moveTo(x + dx, y - 120); ctx.lineTo(x + dx, y - 120 - L); ctx.stroke(); }
  ctx.restore();
}

// düşüş + "BUM!" + baş dönmesi: çocuk, yiyecek zıplaması, annenin tepkisi, babanın ağır tepkisi
function dususCekimi(t, t0, tInis, y0 = metreY(10) + 60) {
  const inis = t >= tInis;
  const ogul = inis ? ogulYatan(t) : ogulDusen(t, t0, tInis, 770, y0);
  return {
    ogul: t >= t0 ? ogul : null,
    masa: { ziplama: aralik(t, tInis, tInis + 0.35) },
    anne: a => {
      if (t > tInis) { a.goz = { tip: 'genis', bak: [-0.6, 0.3] }; a.kas = { yuk: 1, kiz: 0 }; a.agiz = { acik: 0.42, sekil: 'O', gulum: 0 }; a.elA = [-0.75, -0.95]; a.elB = [0.75, -0.95]; a.elTipA = a.elTipB = 'acik'; }
    },
    baba: b => {
      b.elB = anahtar(t, [[t0 - 0.5, [0.55, 2.55]], [t0, [0.25, -0.55]], [tInis + 0.9, [0.25, -0.55]], [tInis + 1.4, [0.55, 2.55]]]);
      b.goz = { tip: 'bezgin', bak: [0.2, 0.2] }; b.agiz = { acik: 0, gulum: 0.2 };
      if (t > tInis + 1.0) { b.don = 0.45 * yumusak(aralik(t, tInis + 1.0, tInis + 1.8)); b.goz = { tip: 'acik', bak: [0.8, 0.2] }; b.kas = { yuk: 0.5, kiz: 0 }; }
    },
  };
}

// ---------------------------------------------------------------- çekimler
const CEKIMLER = [
  // S1 — sahne: "Piknik yaparken böyle sırtımı…" → başlık kartı
  sahneCekimi(0, 1.5, 1.42, 740, (ctx, t) => kart(ctx, 540, 230, 640, 190, '#8cc265', 'ÇINAR AĞACI', 'bir piknik hikâyesi', belir(t, 0.05), -2, '#ffffff')),

  // S2 — piknik (geniş → masa): "10 metre bi çınar ağacına dayamışım… ailece hep beraber."
  {
    a: 1.5, b: 6.6,
    kam(u) {
      const t = this.a + u * (this.b - this.a), v = yumusak(aralik(t, 2.9, 6.6));
      return { hx: kar(380, 620, v), hy: kar(520, 1440, v), sx: 540, sy: 960, z: kar(0.56, 1.08, v) };
    },
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k);
      piknikCiz(ctx, t, {
        anne: a => { if (icinde(t, 5.7, 6.6)) { a.elB = [1.2, -0.4 + 0.15 * Math.sin(t * 7)]; a.elTipB = 'acik'; a.goz.tip = 'mutlu'; a.agiz.gulum = 0.8; } },
        baba: b => { if (t > 5.7) { b.goz.tip = 'mutlu'; b.agiz.gulum = 0.7; } },
        son: c => olcuCizgisi(c, PIK.TX - 330, PIK.zemin, metreY(10), null, yumusak(aralik(t, 1.6, 2.4))),
      });
      ctx.restore(); this.k = k;
    },
    arayuz(ctx, t) {
      const [x, y] = ekrana(this.k, [PIK.TX - 330, metreY(5)]);
      kart(ctx, x + 150, y, 330, 120, '#ffd23f', '10 METRE', null, belir(t, 2.3) * (1 - aralik(t, 3.6, 3.9)), -4);
    },
  },

  // S3 — piknik: "Yukarıdan oğlum düştü. Böyle 'bum!' diye masaya ve…" (baba hâlâ çayını içiyor)
  {
    a: 6.6, b: 9.9, kam: KD(650, 1460, 960, 1.0, 0.03),
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k);
      const d = dususCekimi(t, 7.5, 8.36, -200);
      piknikCiz(ctx, t, d);
      yapraklar(ctx, t, 7.5, 770, 420);
      ctx.restore(); this.k = k; this.poz = d.ogul;
    },
    arayuz(ctx, t) {
      if (t >= 8.36 && this.poz) {
        const [x, y] = ekrana(this.k, kafaDunya(this.poz, 0, 0));
        sfxYazi(ctx, 'BUM!', 600, 660, 190, -6, belir(t, 8.36, 0.35), STIL.sari);
        basDonmesi(ctx, x, y - 70, 70, t, belir(t, 8.8));
      }
    },
  },

  // S4 — sahne: "…ben oğlumun yukarıda olduğunu bilmiyordum."
  sahneCekimi(9.9, 12.9, 1.3, 760),

  // S5 — piknik, ağır çekim tekrar: "Böyle bak: 'Bum!' dedi böyle."
  {
    a: 12.9, b: 16.5, kam: KD(640, 1350, 1000, 0.7, 0.04),
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k);
      const t0 = 13.2, tI = 14.42;
      const d = dususCekimi(t, t0, tI);
      d.ogul = t >= t0 ? (t >= tI ? ogulYatan(t) : ogulDusen(t, t0, tI)) : null;
      piknikCiz(ctx, t, Object.assign(d, {
        tacSonrasi: c => {           // düşüş yolu (kesik çizgi)
          if (t < 13.4) return;
          c.save(); c.setLineDash([26, 22]); c.strokeStyle = 'rgba(255,255,255,0.85)'; c.lineWidth = 9; c.lineCap = 'round';
          c.beginPath(); c.moveTo(770, metreY(10) + 60); c.lineTo(MASADA[0] + 20, kar(metreY(10) + 60, MASADA[1] - 260, sinirla((t - 13.4) / 0.9))); c.stroke(); c.restore();
        },
      }));
      if (d.ogul && t < tI) hizCizgileri(ctx, d.ogul.x, d.ogul.y, aralik(t, t0 + 0.3, t0 + 0.6));
      yapraklar(ctx, t, 13.4, 770, 420, 6);
      ctx.restore(); this.k = k; this.poz = d.ogul;
    },
    arayuz(ctx, t) {
      kart(ctx, 210, 180, 300, 100, '#e5574a', 'TEKRAR', null, belir(t, 13.0), -3);
      ctx.save(); ctx.globalAlpha = belir(t, 13.0); ctx.font = `800 40px ${YAZI_TIPI}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.lineWidth = 8; ctx.strokeStyle = STIL.kontur; ctx.strokeText('ağır çekim', 380, 182); ctx.fillStyle = '#ffffff'; ctx.fillText('ağır çekim', 380, 182); ctx.restore();
      if (t >= 14.42 && this.poz) {
        const [x, y] = ekrana(this.k, kafaDunya(this.poz, 0, 0));
        sfxYazi(ctx, 'BUM!', 640, 700, 170, 5, belir(t, 14.42, 0.35), STIL.sari);
        basDonmesi(ctx, x, y - 55, 55, t, belir(t, 14.9));
      }
    },
  },

  // S6 — "Allah'tan masa var da, Hollywood filmlerindeki gibi 'bum!' dedi 'bum!' dedi yani." → film şeridi, klaket,
  // masa ortadan kırılır, çocuk yuvarlanıp çime iner, kalkıp başparmak gösterir (dublör gibi)
  {
    a: 16.5, b: 20.25, kam: KD(690, 1430, 1000, 1.0, 0.03),
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k);
      const t0 = 18.0, t1 = 18.78, t2 = 19.5, t3 = 19.75;
      let ogul = null;
      if (t >= t0 && t < t1) ogul = ogulDusen(t, t0, t1, 770, 150);
      else if (t >= t1 && t < t3) {                     // masadan çime
        ogul = ogulYatan(t, kar(MASADA[0], 740, aralik(t, t1, t2)), kar(MASADA[1], 1650, Math.pow(aralik(t, t1 + 0.1, t2), 1.6)));
      } else if (t >= t3) {                              // kalkar, başparmak
        const v = yumusak(aralik(t, t3, t3 + 0.45));
        ogul = kisi(740, 1712, KR, t, 1, CK);
        ogul.egim = -84 * (1 - v); ogul.y = kar(1650, ogul.y, v); ogul.x = kar(740, 760, v);
        ogul.goz = { tip: v > 0.8 ? 'mutlu' : 'yari' }; ogul.agiz = { acik: 0, gulum: 0.9 };
        ogul.elB = [1.25, 0.55]; ogul.elTipB = 'bas'; ogul.elAciB = 0; ogul.elA = [-1.0, 3.0];
      }
      piknikCiz(ctx, t, {
        ogul, masa: { kirik: yumusak(aralik(t, t1, t1 + 0.28)), ziplama: aralik(t, t1, t1 + 0.4) },
        anne: a => { if (t > t1) { a.goz = { tip: 'genis', bak: [-0.5, 0.4] }; a.kas = { yuk: 1, kiz: 0 }; a.agiz = { acik: 0.4, sekil: 'O', gulum: 0 }; a.elA = [-0.75, -0.95]; a.elB = [0.75, -0.95]; a.elTipA = a.elTipB = 'acik'; } },
        baba: b => { b.goz = { tip: 'bezgin', bak: [0.4, 0.2] }; if (t > t3 + 0.3) { b.elA = [-1.3, 0.7]; b.elTipA = 'bas'; b.goz = { tip: 'mutlu' }; b.agiz.gulum = 0.8; } },
      });
      ctx.restore(); this.k = k;
    },
    arayuz(ctx, t) {
      filmSeridi(ctx, t, belir(t, 16.55, 0.5));
      klaket(ctx, 540, 400, 150, aralik(t, 16.7, 16.86), belir(t, 16.55) * (1 - aralik(t, 17.35, 17.65)), -4);
      kart(ctx, 540, 360, 520, 120, '#5fb84a', 'MASA VAR!', null, belir(t, 17.4) * (1 - aralik(t, 18.05, 18.3)), 3);
      sfxYazi(ctx, 'BUM!', 380, 560, 150, -8, belir(t, 18.78, 0.3) * (1 - aralik(t, 19.4, 19.6)), STIL.sari);
      sfxYazi(ctx, 'BUM!', 760, 640, 150, 7, belir(t, 19.5, 0.3), STIL.turuncu);
    },
  },

  // S7 — sahne: "Yoksa başka bi şey konuşuyorduk, dümdüz düşseydi yani."
  sahneCekimi(20.25, 22.5, 1.38, 750),

  // S8 — kahvehane: "Arkadaşlarım da diyorlar ki: 'Oğlum montofon gibi adamsın, çocuk düştü, sen hâlâ yavaş…'"
  {
    a: 22.5, b: 27.2, kam: KD(540, 1290, 960, 1.32, 0.03),
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k);
      kafe(ctx, t);
      const R = 66;
      const a1 = otur(250, KAFE.oturak, R, t, 0.3), bb = otur(540, KAFE.oturak, R, t, 1.1), a2 = otur(830, KAFE.oturak, R, t, 2.2);
      a1.don = 0.4; a1.goz = { tip: 'acik', bak: [0.8, 0] }; a1.kas = { yuk: 0.5, kiz: 0.2 };
      a1.agiz = icinde(t, 23.74, 27.2) ? Object.assign(sesAgiz(t), { gulum: 0.2 }) : { acik: 0, gulum: 0.3 };
      a1.elA = [-0.6, 1.45]; a1.elB = icinde(t, 23.9, 26.9) ? [1.75, 0.55 + 0.08 * Math.sin(t * 6)] : [0.6, 1.45]; a1.elTipB = icinde(t, 23.9, 26.9) ? 'isaret' : 'yumruk'; a1.elAciB = derece(90);
      bb.goz = { tip: 'bezgin', bak: [-0.5, 0.1] }; bb.agiz = { acik: 0, gulum: 0.1 };
      bb.elA = [-0.6, 1.45]; bb.elB = anahtar(t, [[22.6, [0.55, 1.3]], [23.1, [0.25, -0.55]], [23.9, [0.25, -0.55]], [24.4, [0.55, 1.3]]]); bb.esyaB = cayBardagiEl;
      a2.don = -0.4; a2.goz = t > 24.9 ? { tip: 'mutlu' } : { tip: 'acik', bak: [-0.8, 0] }; a2.agiz = t > 24.9 ? { acik: 0.25 + 0.1 * Math.abs(Math.sin(t * 9)), sekil: 'A', gulum: 1 } : { acik: 0, gulum: 0.4 };
      a2.elA = [-0.6, 1.45]; a2.elB = [0.6, 1.45];
      for (const [p, K] of [[a1, KARAKTER.arkadas1], [bb, KARAKTER.baba], [a2, KARAKTER.arkadas2]]) insanCiz(ctx, K, p, t);
      kafeMasa(ctx, t);
      cayBardagi(ctx, 330, KAFE.masaUst + 6, 40); cayBardagi(ctx, 900, KAFE.masaUst + 8, 40);
      salyangoz(ctx, 600 + (t - 26.3) * 14, KAFE.masaUst + 12, 44, t, belir(t, 26.3, 0.5));
      ctx.restore(); this.k = k;
    },
    arayuz(ctx, t) {
      kart(ctx, 540, 560, 300, 110, '#8fd3f4', 'YAVAŞ', null, belir(t, 26.5), -4);
    },
  },

  // S9 — sahne: "Onun için bakmıyorum, yavaş reaksiyon gösterdiğim için değil kardeşim." → salyangoz, yasak
  sahneCekimi(27.2, 31.3, 1.4, 740, (ctx, t) => {
    salyangoz(ctx, 850, 640, 64, t, belir(t, 28.5, 0.5));
    yasakIsareti(ctx, 845, 600, 110, belir(t, 30.1, 0.35), 0.9);
  }),

  // S10 — piknik, kamera gövde boyunca yukarı: "Düştü, yukarıya baktım: ne kadar yukarıdan düştü diye."
  {
    a: 31.3, b: 34.55,
    kam(u) {            // sakin kayış: yumuşak hızlanır, sabit hızla gider, yumuşak durur (tepe hızı düşük)
      const t = this.a + u * (this.b - this.a), v = trapez(aralik(t, 31.35, 34.5));
      return { hx: 420, hy: kar(1060, metreY(10) + 380, v), sx: 540, sy: 980, z: kar(0.82, 0.76, v) };
    },
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k);
      piknikCiz(ctx, t, {
        ogul: ogulYatan(t),
        baba: b => { b.goz = { tip: 'acik', bak: [0.2, -1] }; b.basY = -0.04; b.kas = { yuk: 0.6, kiz: 0 }; b.elB = [0.55, 2.55]; },
        son: c => {                    // metre işaretleri (gövdenin sağında)
          for (let m = 1; m <= 10; m++) {
            const y = metreY(m), x = PIK.TX + 135, on = m === 10;
            c.strokeStyle = KONTUR; c.lineWidth = 16; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 70, y); c.stroke();
            c.strokeStyle = on ? '#e5574a' : '#ffffff'; c.lineWidth = 8; c.stroke();
            yaziKonturlu(c, `${m} M`, x + 100, y, on ? 92 : 66, on ? '#ffd23f' : '#ffffff', 9, 'left');
          }
        },
      });
      ctx.restore();
    },
    arayuz(ctx, t) { kart(ctx, 540, 250, 420, 130, '#e5574a', '10 METRE!', null, belir(t, 34.2), -3); },
  },

  // S11 — baba (yakın): "Hani nasıl heyecanlanmalıyım, ne kadar paniklemeliyim diye baktım." → panik ölçer
  {
    a: 34.55, b: 38.0, kam: KD(360, 1270, 930, 1.55, 0.03),
    dunya(ctx, t, L, u) {
      ctx.save(); kamera(ctx, this.kam(u));
      piknikCiz(ctx, t, {
        ogul: ogulYatan(t),
        baba: b => {
          b.goz = { tip: 'acik', bak: [0.45, -0.85] }; b.kas = { yuk: 0.35, kiz: 0.3 }; b.agiz = { acik: 0, gulum: -0.1, smirk: 0.3 };
          b.elA = [-0.15, -0.2]; b.elTipA = 'yumruk'; b.basEgim = 6;
        },
      });
      ctx.restore();
    },
    arayuz(ctx, t) {
      const d = anahtar(t, [[34.7, 0.08], [35.5, 0.42], [36.3, 0.48], [37.0, 0.9], [37.8, 0.84]]) + 0.015 * Math.sin(t * 5);
      olcerKart(ctx, 760, 400, 150, d, t < 36.45 ? 'HEYECAN?' : 'PANİK?', belir(t, 34.7), 3);
    },
  },

  // S12 — gövdenin dibi: "İlk 3 metre dal yok… [bıp] ya!" → ölçü çizgisi, DAL YOK, ham laf işareti
  {
    a: 38.0, b: 41.45, kam: KD(400, 1230, 880, 0.92, 0.03),
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k);
      const r = piknikCiz(ctx, t, {
        ogul: ogulYatan(t),
        baba: b => {
          b.goz = { tip: t > 39.4 ? 'genis' : 'acik', bak: [-0.3, -0.8] }; b.kas = { yuk: t > 39.4 ? 1 : 0.4, kiz: t > 40.28 ? 0.8 : 0 };
          if (t > 40.28) { b.kas.yuk = 0; b.goz.tip = 'acik'; }
          b.elB = [0.55, 2.55];
        },
        son: c => olcuCizgisi(c, PIK.TX - 250, PIK.zemin, metreY(3), null, yumusak(aralik(t, 38.15, 38.9))),
      });
      ctx.restore(); this.k = k; this.poz = r.b;
    },
    arayuz(ctx, t) {
      const [x, y] = ekrana(this.k, [PIK.TX - 250, metreY(1.5)]);
      kart(ctx, x + 40, y, 300, 110, '#ffd23f', '3 METRE', null, belir(t, 38.9), -4);
      const [dx, dy] = ekrana(this.k, [PIK.TX + 40, metreY(2.4)]);
      kart(ctx, dx + 260, dy - 40, 360, 120, '#e5574a', 'DAL YOK!', null, belir(t, 39.4), 4);
      const [hx, hy] = ekrana(this.k, kafaDunya(this.poz, 0.2, -1.9));
      olcekli(ctx, hx, hy, belir(t, 40.3, 0.3) * (1 - aralik(t, 41.25, 41.45)), () => hamLaf(ctx, 120));
    },
  },

  // S13 — ayın karanlık yüzü: "Ayın karanlık yüzünden tırmanmış. Biz görmeyelim diye arkadan arkadan tırmanmış yani."
  {
    a: 41.45, b: 47.3, kam: KD(440, 1150, 900, 0.92, 0.03),
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k);
      // tırmanış: dört adımda, her adım yumuşak
      const ad = 4, s0 = 42.3, s1 = 46.6, f = sinirla((t - s0) / (s1 - s0)) * ad, adim = Math.min(Math.floor(f), ad - 1);
      const ilerle = t < s0 ? 0 : t >= s1 ? 1 : (adim + yumusak(f - adim)) / ad;
      const o = kisi(PIK.TX - 150, 1712, KR, t, 1, CK);
      o.y = kar(o.y, o.y - 760, ilerle);
      const sal = Math.sin(f * Math.PI);
      o.elA = [1.2, 0.1 + 0.45 * sal]; o.elB = [1.3, 1.25 - 0.45 * sal]; o.elTipA = o.elTipB = 'yumruk';
      o.bacak = { A: [0.35, 4.7 - 0.3 * sal], B: [1.2, 4.0 + 0.3 * sal], bukum: 1 };
      o.goz = { tip: 'yari', bak: [0.7, -0.4] }; o.agiz = { acik: 0, gulum: 0.4, smirk: 0.6 }; o.don = 0.35;
      if (icinde(t, 43.4, 44.75)) { o.elA = [0.05, -0.62]; o.elTipA = 'isaret'; o.elAciA = 0; o.goz = { tip: 'acik', bak: [0, 0] }; o.agiz = { acik: 0, sekil: 'U', gulum: 0 }; }
      piknikCiz(ctx, t, {
        babaX: 470,
        baba: b => { b.goz = { tip: 'mutlu' }; b.agiz.gulum = 0.7; b.don = 0.3; b.elB = anahtar(t, [[44.0, [0.55, 2.55]], [44.5, [0.25, -0.55]], [45.6, [0.25, -0.55]], [46.1, [0.55, 2.55]]]); },
        anne: a => { a.goz = { tip: 'mutlu' }; a.agiz.gulum = 0.7; },
        son: c => {                  // karanlık yarı: gövdenin solu
          c.fillStyle = 'rgba(22,26,74,0.66)'; c.fillRect(-1800, -2700, 1800 + PIK.TX, 5600);
          for (const [x, y, s] of [[-120, 120, 26], [60, 420, 18], [-200, 760, 22], [-40, 980, 15], [150, -60, 20], [-260, 360, 14], [120, 1180, 16]]) yildiz(c, x, y, s, '#ffe58a', 4);
          hilal(c, 20, 660, 85, belir(t, 41.6, 0.5));
          insanCiz(c, KARAKTER.ogul, o, t);
        },
      });
      ctx.restore(); this.k = k; this.poz = o;
    },
    arayuz(ctx, t) {
      kart(ctx, 330, 190, 600, 110, '#2f3a8a', 'AYIN KARANLIK YÜZÜ', null, belir(t, 41.6), -3, '#ffe58a');
      kart(ctx, 860, 520, 200, 100, '#ffd23f', 'BİZ', null, belir(t, 43.45), 4);
      const [x, y] = ekrana(this.k, kafaDunya(this.poz, -1.4, -0.4));
      sfxYazi(ctx, 'şşş', x - 30, y, 64, -8, belir(t, 43.5, 0.3) * (1 - aralik(t, 44.6, 44.8)), '#ffffff');
    },
  },

  // S14 — piknik: "Koala mısın oğlum sen? Niye çıktın oğlum oraya sen ya?" → baba konuşur, çocuğa koala kulakları
  {
    a: 47.3, b: 50.3, kam: KD(540, 1330, 940, 1.15, 0.03),
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k);
      const o = otur(760, PIK.masaUst - 6, KR, t, 1, CK);
      o.goz = { tip: 'acik', bak: [-0.8, 0] }; o.agiz = { acik: 0, gulum: 0.55 }; o.kas = { yuk: 0.6, kiz: 0 }; o.don = -0.35;
      o.koala = belir(t, 47.6, 0.5); o.elA = [-0.62, 3.72]; o.elB = [0.62, 3.72];
      piknikCiz(ctx, t, {
        ogul: o, masa: { yemekYok: false },
        baba: b => {
          b.agiz = Object.assign(sesAgiz(t), { gulum: 0.05 }); b.don = 0.45; b.goz = { tip: 'acik', bak: [0.8, 0] }; b.kas = { yuk: 0.7, kiz: 0.2 };
          b.elB = [1.45, 1.1]; b.elTipB = 'acik'; b.esyaB = null;
          if (t > 48.5) { b.elA = [-0.95, -1.95]; b.elTipA = 'isaret'; b.elAciA = derece(-8); b.goz.bak = [0.3, -0.8]; }
        },
        anne: a => { a.goz = { tip: 'mutlu' }; a.agiz.gulum = 0.85; },
      });
      ctx.restore(); this.k = k; this.poz = o;
    },
    arayuz(ctx, t) {
      const [x, y] = ekrana(this.k, kafaDunya(this.poz, 0, -1.9));
      kart(ctx, x + 70, y - 70, 320, 110, '#a6adb6', 'KOALA?', null, belir(t, 47.7), 4);
    },
  },
];
