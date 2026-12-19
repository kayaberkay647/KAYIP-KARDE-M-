// DERT HAVUZU — çekim listesi: her çekim {a, b, kam, dunya(), arayuz()}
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
// Tek ses: anlatıcı adam. "Şimdi" çekimlerinde (berjer) anlatırken ağzı oynar; anıda (çay masası) yalnız kendi
// sözünde ("Çok kafana takıyorsun ya") konuşur. Nesrin'in sözlerini de o aktarır: Nesrin'in ağzı kapalı kalır.
const ADAM_SATIR = [[4.62, 6.05]];
const satirAgiz = (t, L, kapali) => L.some(([a, b]) => t >= a && t <= b) ? sesAgiz(t, 1.1) : Object.assign({}, kapali);
const ELK = Object.assign({}, KARAKTER.adam, { ust: { tip: 'kazak', renk: '#7a6a9a', isik: '#8c7cac' } });

// ---------------------------------------------------------------- şimdi: anlatıcı berjerde
function anlaticiPoz(t) {
  const i = kareNo(t), p = oturan(540, KSE.oturak, 110, t, 0.5);
  Object.assign(p, { agiz: sesAgiz(t, 1.1), goz: { tip: 'acik', bak: [0, 0.05] }, kas: { yuk: 0.3, kiz: 0 },
    basEgim: YUZ.egim[i] * 1.2, basY: YUZ.egik[i], kirp: YUZ.kirp[i] === '1' });
  return p;
}
function koseCekim(a, b, kam, ayar, ek) {
  return {
    a, b, kam,
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k); anlaticiKose(ctx, t);
      const p = anlaticiPoz(t); if (ayar) ayar(p, t);
      insanCiz(ctx, KARAKTER.adam, p, t); berjerOn(ctx);
      ctx.restore(); this.k = k; this.p = p;
    },
    arayuz: ek || (() => { }),
  };
}
// ---------------------------------------------------------------- anı: çay masasında Nesrin ile
function adamPoz(t) {
  const p = oturan(DRT.adamX, DRT.oturak, 96, t, 0.3);
  Object.assign(p, { agiz: satirAgiz(t, ADAM_SATIR, { acik: 0, gulum: 0.3 }), goz: { tip: 'acik', bak: [0.75, 0.05] }, kas: { yuk: 0.3, kiz: 0 }, don: 0.35 });
  p.elB = [1.15, 2.35]; p.elTipB = 'yumruk';
  return p;
}
function nesrinPoz(t) {
  const p = oturan(DRT.nesX, DRT.oturak, 92, t, 1.1);
  Object.assign(p, { agiz: { acik: 0, gulum: -0.1 }, goz: { tip: 'yari', bak: [-0.5, 0.35] }, kas: { yuk: 0.65, kiz: 0 }, don: -0.35, basEgim: -4 + Math.sin(t * 0.8) * 1.5 });
  p.elA = [-1.15, 2.35]; p.elTipA = 'yumruk';
  return p;
}
function masaCekim(a, b, kam, ayar, ek, bulutBoy = 0.55) {
  return {
    a, b, kam,
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k); masaOdasi(ctx, t); sarkanLamba(ctx, t);
      const m = adamPoz(t), n = nesrinPoz(t); if (ayar) ayar(m, n, t);
      insanCiz(ctx, KARAKTER.adam, m, t); insanCiz(ctx, KARAKTER.nesrin, n, t); cayMasasi(ctx, t);
      const bul = t < 34.5 ? belir(t, 2.6, 0.8) : solar(t, 34.7, 0.8);
      const [bx, by] = kafaDunya(n, 0.1, -2.05); dertBulutu(ctx, bx, by, bulutBoy, t, Math.min(1, bul));
      ctx.restore(); this.k = k; this.m = m; this.n = n;
    },
    arayuz: ek || (() => { }),
  };
}
// ---------------------------------------------------------------- dünya: her insan derdini yazıp havuza atar
const HAVUZ = { x: 540, y: 380, rx: 330, ry: 92 };
const RENKLER = [['#c0644e', '#2a2220'], ['#4a7a9a', '#5a3424'], ['#6a9a6a', '#2a2220'], ['#e0a040', '#3e2a1e'], ['#8a6aa0', '#1e1a18'], ['#d0705a', '#7a4a2c'], ['#3e8a8a', '#2a2220'], ['#c8865a', '#e0c27e']];
const TENLER = ['#f0c4a0', '#e0aa86', '#c88e68', '#a86e4e', '#f2caa8', '#8a5a3e'];
const KISILER = (() => {
  const r = rastgele(8), L = [];
  const n = 17;
  for (let i = 0; i < n; i++) {
    const th = -0.62 + i * (1.24 / (n - 1)) + (r() - 0.5) * 0.02;
    if (Math.abs(th) < 0.06) continue;                    // ortada çift (anlatıcı + Nesrin) durur
    const [ust, sac] = RENKLER[i % RENKLER.length], kadin = r() < 0.5;
    L.push({ th, s: 0.92 + r() * 0.16, d: { ust, sac: kadin && r() < 0.4 ? ['#6a8aa8', '#c86a7a', '#6a9a6a'][i % 3] : sac, kadin, basortu: kadin && r() < 0.4, ten: TENLER[i % TENLER.length], faz: i * 1.3, alt: '#3a3e4c' },
      yaz: 15.3 + r() * 0.9, at: 17.55 + ((i * 7) % 15) * 0.13, hedef: [HAVUZ.x + (r() - 0.5) * 420, HAVUZ.y + (r() - 0.5) * 80] });
  }
  L.push({ th: -0.045, s: 1.0, d: { ust: KARAKTER.adam.ust.renk, sac: KARAKTER.adam.sac.renk, ten: KARAKTER.adam.deri, faz: 2, alt: '#4a4440' }, yaz: 15.4, at: 19.6, hedef: [HAVUZ.x - 30, HAVUZ.y - 6], biz: true });
  L.push({ th: 0.045, s: 0.95, d: { ust: KARAKTER.nesrin.ust.renk, sac: KARAKTER.nesrin.sac.renk, ten: KARAKTER.nesrin.deri, kadin: true, faz: 3, alt: '#4a4e64' }, yaz: 15.6, at: 19.75, hedef: [HAVUZ.x + 40, HAVUZ.y + 8], biz: true });
  return L;
})();
const UCUS = 0.95;
function kisiYeri(k) { return [KURE.x + KURE.r * Math.sin(k.th), KURE.y - KURE.r * Math.cos(k.th)]; }
function kureCekim(a, b, kam, havuzGor, ek) {
  return {
    a, b, kam,
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k); kureSahne(ctx, t);
      let inen = 0;
      if (havuzGor) {
        for (const q of KISILER) if (t > q.at + UCUS) inen++;
        dertHavuzu(ctx, HAVUZ.x, HAVUZ.y, HAVUZ.rx, HAVUZ.ry, t, Math.min(1, 0.12 + inen / KISILER.length));
      }
      // bizim çift: yumuşak sarı hale
      const hal = belir(t, 19.3, 0.6) * (1 - aralik(t, 21.4, 21.9));
      if (hal > 0.01) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(540, 1140, 20, 540, 1140, 200); g.addColorStop(0, `rgba(255,220,120,${0.45 * Math.min(1, hal)})`); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(340, 940, 400, 400); ctx.restore(); }
      for (const q of KISILER) {
        const [x, y] = kisiYeri(q);
        const kol = Math.max(aralik(t, q.at - 0.35, q.at), 0) * (1 - aralik(t, q.at + 0.2, q.at + 0.6)) || 0;
        const elde = t >= q.yaz && t < q.at;
        miniInsan(ctx, x, y, q.th, q.s, q.d, t, kol, elde);
        if (elde && t < q.yaz + 0.5) { ctx.save(); ctx.translate(x, y); ctx.rotate(q.th); isilti(ctx, 40, -190, 0.5, 1 - aralik(t, q.yaz, q.yaz + 0.5)); ctx.restore(); }
      }
      // uçan kâğıtlar
      for (const q of KISILER) {
        if (t < q.at || t > q.at + UCUS) continue;
        const uu = aralik(t, q.at, q.at + UCUS), [x, y] = kisiYeri(q);
        const ex = x + Math.sin(q.th) * 160 + Math.cos(q.th) * 40, ey = y - Math.cos(q.th) * 160;
        const px = kar(ex, q.hedef[0], uu), py = kar(ey, q.hedef[1], uu) - 260 * Math.sin(uu * Math.PI);
        notKagit(ctx, px, py, kar(0.34, 0.42, uu), uu * 5 + q.th, 1, q.biz ? 1 : 0);
      }
      ctx.restore(); this.k = k;
    },
    arayuz: ek || (() => { }),
  };
}
// ---------------------------------------------------------------- havuzdan bir dert çekilir
const SECILEN = (() => { for (let i = 0; i < 120; i++) { const [x, y] = havuzKagitYeri(i, 24.7); if (Math.hypot(x - 540, y - 840) < 170) return i; } return 3; })();
const ELR = 280;
function cekisCekim(a, b, kam) {
  return {
    a, b, kam,
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k);
      havuzUstten(ctx, t, SECILEN);
      const [sx, sy, ss, sa] = havuzKagitYeri(SECILEN, Math.min(t, 24.7));
      const in1 = yumusak(aralik(t, 23.7, 24.6)), cik = yumusak(aralik(t, 24.85, 25.4)), tut = t >= 24.7;
      const hx = sx, hy = kar(-300, sy - 70, in1) - 1500 * cik * cik;
      if (tut) notKagit(ctx, hx, hy + 70, ss, sa * (1 - cik), 1, 1);
      else notKagit(ctx, sx, sy, ss, sa, 1, belir(t, 23.2, 0.8));
      if (t > 23.6) devEl(ctx, hx, hy, ELR, tut ? 'yumruk' : 'acik', t, ELK);
      ctx.restore(); this.k = k;
    },
    arayuz() { },
  };
}
function soruCekim(a, b) {
  return {
    a, b, kam: KD(540, 960, 960, 1.0, 0.04),
    dunya(ctx, t, L, u) {
      ctx.save(); kamera(ctx, this.kam(u));
      havuzUstten(ctx, t * 0.6 + 10, SECILEN);
      ctx.fillStyle = 'rgba(20,26,54,0.6)'; ctx.fillRect(-700, -900, W + 1400, 4000);
      const y = 860 + 14 * Math.sin(t * 1.1), aci = 0.06 * Math.sin(t * 0.8);
      notKagit(ctx, 540, y, 3.4, aci, 1, 1);
      devEl(ctx, 520, y - 170, 300, 'yumruk', t, ELK);
      yaziKonturlu(ctx, '?', 700 + 6 * Math.sin(t * 1.5), y - 210, 150, '#f6d04a', 9);
      ctx.restore();
    },
    arayuz(ctx, t) { rozet(ctx, 540, 300, 'KABUL MÜSÜN?', '#c0644e', belir(t, 25.6), -3, 1.1); },
  };
}
// ---------------------------------------------------------------- gece apartmanı: kamera yavaşça yukarı
function apartmanCekim(a, b) {
  return {
    a, b, kam: u => ({ hx: 540, hy: kar(1500, 900, yumusak(u)), sx: 540, sy: 960, z: 1.0 }),
    dunya(ctx, t, L, u) { ctx.save(); kamera(ctx, this.kam(u)); apartman(ctx, t); ctx.restore(); },
    arayuz() { },
  };
}

// ---------------------------------------------------------------- çekimler
// kesmeler: 2.5 3.92 6.45 10.55 14.1 17.2 22.0 25.3 27.45 31.25 34.5 38.2 · süre 42.3
const elAc = (a, b) => [a, b, null, [1.55, 0.75], null, 25, null, 'acik'];
const CEKIMLER = [
  // S1 — şimdi: berjerde anlatıcı: "Geçenlerde Nesrin bana bir cümle kurdu, biliyor musun?"
  koseCekim(0, 2.5, KD(540, 1250, 1010, 1.15, 0.03), (p, t) => { kolProgrami(p, t, [elAc(0.6, 2.5)]); },
    (ctx, t) => kart(ctx, 540, 230, 600, 150, '#3e5a7e', 'DERT HAVUZU', null, belir(t, 0.1), -2)),
  // S2 — anı: çay masası, Nesrin'in canı sıkkın (başının üstünde gri bulut)
  masaCekim(2.5, 3.92, KD(540, 1230, 1000, 1.0, 0.03), (m, n, t) => { n.elB = [0.42, -0.05]; n.elTipB = 'yumruk'; m.goz = { tip: 'acik', bak: [0.8, 0.2] }; }),
  // S3 — adam: "Çok kafana takıyorsun ya." (avucunu açar)
  masaCekim(3.92, 6.45, KD(400, 1200, 1000, 1.35, 0.03), (m, n, t) => {
    n.elB = [0.42, -0.05]; n.elTipB = 'yumruk'; m.kas = { yuk: 0.5, kiz: 0 };
    kolProgrami(m, t, [[4.45, 6.45, null, [1.5, 0.75], null, 30, null, 'acik']]);
  }),
  // S4 — Nesrin: "Aslında evet, çok kafama takıyorum. Sorunlarıma baktım da…" (başını sallar, elini alnına koyar)
  masaCekim(6.45, 10.55, KD(720, 1150, 980, 1.4, 0.03), (m, n, t) => {
    n.goz = { tip: 'yari', bak: [-0.4, 0.4] };
    n.basY = 0.06 * Math.sin(Math.PI * 2 * 1.2 * (t - 6.9)) * (1 - aralik(t, 7.0, 7.9)) * (t > 6.9 ? 1 : 0);
    kolProgrami(n, t, [[7.6, 9.0, null, [0.2, -1.55], null, -10, null, 'acik'], [9.0, 10.55, null, [0.42, -0.05], null, null, null, 'yumruk']]);
  }, function (ctx, t) {
    const [x, y] = ekrana(this.k, kafaDunya(this.n, 0, 0));
    [[9.0, -250, -120, -0.25], [9.3, 230, -60, 0.2], [9.6, -200, 160, 0.15]].forEach(([t0, dx, dy, a]) => notKagit(ctx, x + dx, y + dy + 8 * Math.sin(t * 1.2 + dx), 1.0, a, Math.min(1, belir(t, t0))));
  }, 0.75),
  // S5 — telefon: "İnternetten bir cümle gördüm, onu söylemek isterim şimdi sana:" (söz kartı telefondan yükselir)
  masaCekim(10.55, 14.1, KD(690, 1180, 1000, 1.3, 0.03), (m, n, t) => {
    n.goz = { tip: 'acik', bak: t < 12.4 ? [-0.2, 0.6] : [-0.85, 0.1] }; n.kas = { yuk: 0.45, kiz: 0 };
    n.esyaB = telBize; kolProgrami(n, t, [[10.6, 14.1, null, [0.75, 1.25], null, 0, null, 'yumruk']]);
    if (t > 12.4) { n.basEgim = -6; n.agiz = { acik: 0, gulum: 0.25 }; m.goz = { tip: 'acik', bak: [0.8, 0] }; }
  }, function (ctx, t) {
    const [x, y] = ekrana(this.k, [this.n.x + 0.75 * this.n.R, this.n.y + 1.0 * this.n.R]);
    const u = yumusak(aralik(t, 11.0, 11.8));
    alintiKart(ctx, kar(x, 470, u), kar(y, 470, u), 0.9, Math.min(1, belir(t, 11.0, 0.6)), t);
  }, 0.6),
  // S6 — dünya: her insan derdini kâğıda yazar
  kureCekim(14.1, 17.2, KD(540, 1150, 960, 1.25, 0.03), false),
  // S7 — kâğıtlar havuza atılır; "sen de dahil" (ortadaki çift de atar)
  kureCekim(17.2, 22.0, KD(540, 1150, 1080, 0.78, 0.02), true, (ctx, t) => rozet(ctx, 540, 880, 'SEN DE DAHİL', '#c0644e', belir(t, 19.5), -3, 1.0)),
  // S8 — havuz üstten: kâğıtlar yavaşça döner; yukarıdan bir el bir dert çeker
  cekisCekim(22.0, 25.3, KD(540, 960, 960, 1.0, 0.06)),
  // S9 — çekilen dert: "kabul müsün?"
  soruCekim(25.3, 27.45),
  // S10 — şimdi: anlatıcı düşünür, sonra başını iki yana sallar: "Değilim abi…"
  koseCekim(27.45, 31.25, KD(540, 1180, 980, 1.4, 0.03), (p, t) => {
    if (t < 28.1) { p.goz = { tip: 'acik', bak: [0.5, -0.7] }; p.elB = [0.42, -0.05]; p.elTipB = 'yumruk'; }
    else {
      const u = aralik(t, 28.1, 29.6); p.basEgim += 8 * Math.sin(u * Math.PI * 4) * (1 - u);
      p.kas = { yuk: 0.55, kiz: 0 }; kolProgrami(p, t, [[28.4, 31.25, [-1.5, 0.8], [1.5, 0.8], -25, 25, 'acik', 'acik']]);
    }
  }, function (ctx, t) {
    const [hx, hy] = ekrana(this.k, kafaDunya(this.p, 0.9, -1.0));
    dusunceBulutu(ctx, 800, 340, 300, 230, [hx, hy], belir(t, 27.55) * (1 - aralik(t, 28.4, 28.8)), c => { dertHavuzu(c, 0, 10, 92, 26, t, 0.7); });
  }),
  // S11 — gece apartmanı: "Kim bilir ne dertler vardır"
  apartmanCekim(31.25, 34.5),
  // S12 — anı: Nesrin gülümser: "O da, ben de kabul etmiyorum." (kendi derdini göğsüne bastırır)
  masaCekim(34.5, 38.2, KD(540, 1230, 1000, 1.05, 0.03), (m, n, t) => {
    n.goz = { tip: 'mutlu' }; n.agiz = { acik: 0, gulum: 0.85 }; n.kas = { yuk: 0.4, kiz: 0 };
    const u = aralik(t, 35.0, 36.2); n.basEgim = -3 + 6 * Math.sin(u * Math.PI * 4) * (1 - u);
    n.esyaB = (c, el, R) => notKagit(c, el[0] + 0.1 * R, el[1] - 0.35 * R, R / 120, -0.2);
    kolProgrami(n, t, [[34.8, 38.2, null, [0.25, 1.25], null, -60, null, 'acik']]);
    m.goz = { tip: 'mutlu' }; m.agiz = { acik: 0, gulum: 0.8 };
  }, function (ctx, t) { const [x, y] = ekrana(this.k, [540, 1000]); kalpler(ctx, x, y, t, 36.6, 0.85); }),
  // S13 — şimdi: "Yani bazen dertlerimizin bile değerini bilmemiz gerekiyor demek ki." (kamera yavaşça geri çekilir)
  koseCekim(38.2, 42.3, KD(540, 1200, 980, 1.35, -0.2), (p, t) => {
    p.kas = { yuk: 0.35, kiz: 0 }; p.goz = { tip: 'acik', bak: [0, 0.05] };
    kolProgrami(p, t, [[38.5, 40.6, null, [0.3, 1.15], null, -70, null, 'acik']]);
  }),
];
