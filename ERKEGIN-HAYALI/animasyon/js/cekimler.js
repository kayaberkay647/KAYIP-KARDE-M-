// ERKEĞİN HAYALİ — çekim listesi: her çekim {a, b, kam, dunya(), arayuz()}
// Göz yormasın: kamera yalnızca yavaşça yaklaşır; sarsıntı, ani zoom, flaş yok. Geçişler yumuşak (ana.js).
// Not: çekim nesnesinde durum saklarken this.a / this.b KULLANILMAZ (çekimin başlangıç/bitişidir) → this.poz, this.k…
const ANL = { x: 540, y: 1060, R: 112 };                 // sahnedeki komedyen
const ANL_KAFA = [ANL.x, ANL.y - 1.3 * ANL.R];
const BR = 92;                                            // sahildeki iki arkadaşın kafa yarıçapı
const HX = 380, AX = 720;                                 // bankta: hayalci (solda), arkadaşı (sağda)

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
// konuşan: verilen aralıklardan birindeyse ağız sese göre oynar
const KONUSMA_H = [[1.98, 3.88], [6.92, 8.38], [10.26, 10.74], [13.84, 16.18], [16.78, 17.56]];   // hayalci
const KONUSMA_A = [[9.14, 9.96], [16.26, 16.78]];                                                // arkadaşı
const konusuyor = (t, ar) => ar.some(([a, b]) => t >= a - 0.03 && t < b + 0.03);
function agizSec(t, ar, gulum) { return konusuyor(t, ar) ? Object.assign(sesAgiz(t), { gulum }) : { acik: 0, gulum }; }

// sahnedeki komedyen: orijinal videodan baş (eğim, iniş-kalkış, dönüş), göz kırpma, kaş, gülümseme, İKİ EL ve
// el şekli (işaret parmağı / açık el / yumruk); ağız ses zarfından. Yanakta ince kafa mikrofonu.
function elTipi(kod, y) { return kod === 'i' ? 'isaret' : kod === 'a' && y < 2.2 ? 'acik' : 'yumruk'; }
function sahnePoz(t) {
  const i = kareNo(t), ag = sesAgiz(t);
  ag.gulum = 0.15 + YUZ.gul[i] * 0.85;
  return {
    x: ANL.x, y: ANL.y, R: ANL.R,
    basEgim: YUZ.egim[i] * 0.8, basY: YUZ.egik[i] + ag.acik * 0.02, don: YUZ.don[i], basX: YUZ.don[i] * 0.04,
    goz: { tip: 'acik', bak: [YUZ.don[i] * 0.25, 0] }, kas: { yuk: 0.2 + Math.max(0, YUZ.kas[i]) * 0.8, kiz: 0 },
    agiz: ag, kirp: YUZ.kirp[i] === '1' || ((t % 3.9) < 0.1),
    elA: [YUZ.elAx[i], YUZ.elAy[i]], elTipA: elTipi(YUZ.elTipA[i], YUZ.elAy[i]),
    elB: [YUZ.elBx[i], YUZ.elBy[i]], elTipB: elTipi(YUZ.elTipB[i], YUZ.elBy[i]),
    bacak: { A: [-0.55, 5.55], B: [0.55, 5.55] },
  };
}
function sahneCekimi(a, b, z, sy, ek) {
  return {
    a, b, kam: u => KS(u, z, sy, 0.03),
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k); perdeSahne(ctx, t);
      const p = sahnePoz(t); insanCiz(ctx, KARAKTER.komedyen, p, t);
      ctx.restore(); this.k = k; this.poz = p;
    },
    arayuz: ek || (() => { }),
  };
}

// ---------------------------------------------------------------- sahil: bankta iki arkadaş + hayal bulutu
function sahilCiz(ctx, t, ayar) {
  sahil(ctx, t); bankArka(ctx); bankOturak(ctx);
  const h = otur(HX, SAHIL.oturak, BR, t, 0.4), a = otur(AX, SAHIL.oturak, BR, t, 2.1);
  h.don = 0.15; h.goz = { tip: 'acik', bak: [-0.3, -0.7] }; h.agiz = agizSec(t, KONUSMA_H, 0.6);
  a.don = -0.1; a.goz = { tip: 'acik', bak: [0.2, -0.1] }; a.agiz = agizSec(t, KONUSMA_A, 0.2);
  a.elB = [0.42, 2.35]; a.esyaB = cayBardagiEl;                     // arkadaşı elinde çay
  ayar(h, a);
  insanCiz(ctx, KARAKTER.hayalci, h, t);
  insanCiz(ctx, KARAKTER.arkadas, a, t);
  cayBardagi(ctx, 552, SAHIL.oturak - 2, 44);
  return { h, a };
}
// hayal bulutundaki sevgili (bulut koordinatında, boyun dibi (x, y)); o.poset: iki elde alışveriş poşeti
function minikSevgili(c, x, y, R, t, o = {}) {
  const s = kisi(x, 0, R, t, 3); s.y = y;
  s.goz = { tip: o.goz || 'mutlu' }; s.agiz = { acik: 0, gulum: 0.85 }; s.basEgim = -6 + Math.sin(t * 1.4) * 3; s.kizar = true;
  if (o.poset) { s.elA = [-1.15, 2.3]; s.esyaA = posetEl('#f29bb5'); s.elB = [1.15, 2.3]; s.esyaB = posetEl('#8fd3f4'); }
  else { s.elB = [1.25, -0.2 + 0.12 * Math.sin(t * 3)]; s.elTipB = 'acik'; }
  if (o.onKol) s.onKol = o.onKol;
  insanCiz(c, KARAKTER.sevgili, s, t);
  return s;
}
function hayalBulutu(ctx, x, y, w, h, kuyruk, olcek, ciz) {
  dusunceBulutu(ctx, x, y, w, h, kuyruk, olcek, c => {
    c.save(); c.beginPath(); c.ellipse(0, 0, w * 0.43, h * 0.4, 0, 0, Math.PI * 2); c.clip();
    c.fillStyle = 'rgba(255,228,240,0.55)'; c.fillRect(-w, -h, 2 * w, 2 * h);
    ciz(c); c.restore();
  });
}
function kalpler(c, t, t0, liste) { for (const [x, y, s, aci, d] of liste) kalp(c, x, y + Math.sin(t * 1.5 + x) * 6, s, belir(t, t0 + (d || 0)), aci); }

// ---------------------------------------------------------------- çekimler
const CEKIMLER = [
  // S1 — sahne: "Erkeğin hayalinde bile borç var." → başlık kartı
  sahneCekimi(0, 1.95, 1.35, 760, (ctx, t) => kart(ctx, 540, 230, 820, 170, '#9b8fd6', 'ERKEĞİN HAYALİ', null, belir(t, 0.1), -2)),

  // S2 — sahilde bank: "'Lan,' diyor, 'şöyle bi sevgilim olsun…'" → hayal bulutunda sevgili, kalpler
  {
    a: 1.95, b: 4.6, kam: KD(540, 900, 980, 0.92, 0.04),
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k);
      const r = sahilCiz(ctx, t, (h, a) => {
        if (t > 2.65) { h.goz = { tip: 'mutlu' }; h.kizar = true; h.basEgim = -7 * yumusak(aralik(t, 2.65, 3.2)); h.agiz.gulum = 0.85; }
        a.goz = { tip: 'acik', bak: [0.4, -0.3] };
      });
      ctx.restore(); this.k = k; this.poz = r.h;
    },
    arayuz(ctx, t) {
      const [hx, hy] = ekrana(this.k, kafaDunya(this.poz, -0.6, -1.4));
      hayalBulutu(ctx, 420, 400, 600, 470, [hx, hy], belir(t, 2.1, 0.5), c => {
        olcekli(c, 0, 0, belir(t, 2.7, 0.5), () => minikSevgili(c, 0, 10, 58, t));
        kalpler(c, t, 3.2, [[-170, -60, 40, -15], [175, -40, 34, 12, 0.2], [150, 90, 26, 8, 0.4], [-150, 100, 24, -6, 0.5]]);
      });
    },
  },

  // S3 — sahne (salon güler)
  sahneCekimi(4.6, 6.78, 1.22, 740),

  // S4 — sahil: "'50 milyon borcum olsun.' — Borç niye abi? — Ödenir…" → bulutta sevgili + 50 MİLYON BORÇ, banknotlar
  {
    a: 6.78, b: 10.9, kam: KD(560, 920, 1000, 1.0, 0.03),
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k);
      const r = sahilCiz(ctx, t, (h, a) => {
        h.goz = { tip: 'mutlu' }; h.kizar = true; h.basEgim = -7; h.agiz.gulum = 0.9;
        if (t > 9.1) { h.goz = { tip: 'mutlu' }; h.basEgim = -4; }
        if (t > 10.2) {
          const f = yumusak(aralik(t, 10.2, 10.45));
          h.elB = [kar(0.62, 1.35, f), kar(3.72, 1.3, f) + 0.12 * Math.sin(t * 6) * f]; h.elTipB = 'acik';
          h.goz = { tip: 'kapali' }; h.don = 0.35;
        }
        if (t > 7.0) { a.goz = { tip: 'acik', bak: [-0.9, 0] }; a.kas = { yuk: 0.1, kiz: 0.55 }; a.don = -0.3; }
        if (t > 9.05) {
          const f = yumusak(aralik(t, 9.05, 9.35)) * (1 - yumusak(aralik(t, 10.3, 10.6)));
          a.elA = [kar(-0.62, -1.3, f), kar(3.72, 1.4, f)]; a.elTipA = 'acik'; a.kas = { yuk: 0.9, kiz: 0 };
        }
      });
      ctx.restore(); this.k = k; this.h = r.h; this.ar = r.a;
    },
    arayuz(ctx, t) {
      const [hx, hy] = ekrana(this.k, kafaDunya(this.h, -0.6, -1.4));
      hayalBulutu(ctx, 450, 400, 640, 500, [hx, hy], 1, c => {
        minikSevgili(c, -170, 20, 54, t);
        kalpler(c, t, 6.6, [[-260, -80, 30, -15], [-60, -130, 26, 10]]);
        for (let k = 0; k < 6; k++) {                     // yavaşça süzülen banknotlar
          const f = ((t - 7.3) * 0.18 + k / 6) % 1;
          if (t > 7.3) banknot(c, 100 + Math.sin(k * 2.1 + t * 0.7) * 150, -170 + f * 340, 34, Math.sin(t + k) * 0.5, belir(t, 7.3 + k * 0.08) * Math.sin(f * Math.PI));
        }
        kart(c, 120, 0, 320, 120, '#e5574a', '50 MİLYON', null, belir(t, 7.0), 4);
        olcekli(c, 110, -95, belir(t, 7.15), () => yaziKonturlu(c, 'BORÇ', 0, 0, 58, STIL.sari, 7));
      });
      const [ax, ay] = ekrana(this.k, kafaDunya(this.ar, 0.3, -1.8));
      sfxYazi(ctx, '?', ax, ay, 120, 8, belir(t, 9.2) * (1 - aralik(t, 10.4, 10.6)), STIL.sari);
    },
  },

  // S5 — sahne (salon güler)
  sahneCekimi(10.9, 13.72, 1.3, 760),

  // S6 — sahil: "1,20 kredi çekeceğin, ihtiyaç… o ödenir ya." — "Abi, yenge?" — "Onun borcu duruyor."
  // bulutta: İHTİYAÇ KREDİSİ → "ÖDENDİ"; sonra sevgili poşetlerle, fiş uzar, "DURUYOR"
  {
    a: 13.72, b: 17.6, kam: KD(560, 940, 1020, 1.1, 0.03),
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k);
      const r = sahilCiz(ctx, t, (h, a) => {
        h.goz = { tip: 'acik', bak: [0.8, 0] }; h.don = 0.35; h.agiz.gulum = 0.5;
        h.elB = [1.1, 0.75 + 0.1 * Math.sin(t * 4)]; h.elTipB = 'isaret'; h.elAciB = derece(-10);
        if (t > 15.6) { h.goz = { tip: 'mutlu' }; h.elB = [1.3, 1.3]; h.elTipB = 'acik'; h.elAciB = undefined; }
        if (t > 16.22) { h.goz = { tip: 'genis', bak: [0.8, 0] }; h.agiz.gulum = 0.25; h.elB = [0.62, 3.72]; h.elTipB = 'yumruk'; }
        if (t > 16.75) { h.goz = { tip: 'bezgin', bak: [0, 0.2] }; h.don = 0.05; h.kas = { yuk: 0.9, kiz: 0 }; h.agiz.gulum = -0.1; }
        a.goz = { tip: 'acik', bak: [-0.9, 0] }; a.don = -0.3; a.kas = { yuk: 0.2, kiz: 0.2, tekSag: 0.8 };
        if (t > 16.15) {
          const f = yumusak(aralik(t, 16.15, 16.45));
          a.elA = [kar(-0.62, -1.15, f), kar(3.72, 0.1, f)]; a.elTipA = 'isaret'; a.kas = { yuk: 1, kiz: 0 };
          if (t > 16.8) { a.goz = { tip: 'acik', bak: [-0.9, -0.3] }; }
        }
      });
      ctx.restore(); this.k = k; this.h = r.h; this.ar = r.a;
    },
    arayuz(ctx, t) {
      const [hx, hy] = ekrana(this.k, kafaDunya(this.h, -0.6, -1.4));
      hayalBulutu(ctx, 450, 390, 640, 500, [hx, hy], 1, c => {
        const kay = yumusak(aralik(t, 16.2, 16.6));
        minikSevgili(c, kar(-150, -110, kay), 10, 54, t, { poset: t > 16.3, goz: t > 16.3 ? 'acik' : 'mutlu' });
        krediKagidi(c, 120, -10, belir(t, 14.5) * (1 - kay), aralik(t, 15.7, 16.0), 5);
        if (t > 16.6) fis(c, 120, -175, 110, 320 * yumusak(aralik(t, 16.8, 17.5)), 0.06);
        kart(c, 120, 115, 250, 90, '#e5574a', 'DURUYOR', null, belir(t, 17.15), -5);
      });
      if (t > 16.9) { const [dx, dy] = ekrana(this.k, kafaDunya(this.h, 1.0, -0.3)); damla(ctx, dx, dy + aralik(t, 16.9, 17.6) * 25, 22, '#8fd3f4', belir(t, 16.95)); }
    },
  },

  // S7 — sahne: "Bi dur bakalım, bi dur." → avucunu kaldırır; DUR tabelası
  sahneCekimi(17.6, 19.45, 1.32, 770, (ctx, t) => durTabelasi(ctx, 840, 430, 120, belir(t, 17.75), 6)),
];
