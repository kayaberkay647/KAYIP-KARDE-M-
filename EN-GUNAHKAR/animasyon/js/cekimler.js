// EN GÜNAHKÂR — çekim listesi: her çekim {a, b, kam, dunya(), arayuz()}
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
// ---------------------------------------------------------------- yardımcılar
function cekim(a, b, kam, ciz, ek) {
  return {
    a, b, kam,
    dunya(ctx, t, L, u) { ctx.save(); const k = this.kam(u); kamera(ctx, k); ciz.call(this, ctx, t, u); ctx.restore(); this.k = k; },
    arayuz: ek || (() => { }),
  };
}
const kciz = (ctx, ad, p, t) => insanCiz(ctx, KARAKTER[ad], p, t);
const elDunya = (p, X, Y) => [(X - p.x) / p.R, (Y - p.y) / p.R];
// balon: kaynağın (dünya noktası) ekrandaki yerinden (dx, dy) kadar ötede; kuyruk kaynağa döner
function balon(ctx, k, kaynak, dx, dy, olcek, icerik, w = 230, h = 170) {
  if (olcek <= 0.01) return;
  const [x, y] = ekrana(k, kaynak);
  konusmaBalonu(ctx, x + dx, y + dy, w, h, x + dx * 0.35, y + dy * 0.35, olcek, icerik);
}
const yazi = (metin, renk = '#8a5a2a', boy = 46) => c => yaziKonturlu(c, metin, 0, 4, boy, renk, 0);
const ikili = (sol, sag) => c => { c.save(); c.translate(-48, 0); sol(c); c.restore(); c.save(); c.translate(52, 0); sag(c); c.restore(); };
const soruIsareti = c => sfxYazi(c, '?', 0, 6, 70, 0, 1, '#d8606a');
const MUSA_NUR = [550, 736];
// Hz. Musa: yüzü görünmez — başı opak nurla örtülür, bedeni yumuşak ışık içinde; yuruHiz > 0 ise yürür
function nurluKisi(ctx, x, zemin, R, t, alfa = 1, yuruHiz = 0) {
  if (alfa <= 0.01) return;
  const p = kisi(x, zemin, R, t, 0.7);
  p.agiz = { acik: 0, gulum: 0.3 }; p.elA = [-0.95, 3.25]; p.elB = [0.95, 3.25];
  if (yuruHiz) yuru(p, t, yuruHiz, 0.8);
  const [hx, hy] = kafaMerkezi(p), nf = 1 + 0.04 * Math.sin(t * 1.1);
  ctx.save(); ctx.globalAlpha = alfa;
  const h = ctx.createRadialGradient(x, p.y + 1.6 * R, 0, x, p.y + 1.6 * R, 4.6 * R);
  h.addColorStop(0, 'rgba(255,246,214,0.55)'); h.addColorStop(1, 'rgba(255,240,200,0)');
  ctx.fillStyle = h; ctx.beginPath(); ctx.arc(x, p.y + 1.6 * R, 4.6 * R, 0, Math.PI * 2); ctx.fill();
  insanCiz(ctx, KARAKTER.nebi, p, t);
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const b = ctx.createRadialGradient(x, p.y + 2.2 * R, 0, x, p.y + 2.2 * R, 3.0 * R);
  b.addColorStop(0, 'rgba(255,236,190,0.28)'); b.addColorStop(1, 'rgba(255,236,190,0)');
  ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, p.y + 2.2 * R, 3.0 * R, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  const r = 2.5 * R * nf, g = ctx.createRadialGradient(hx, hy - 0.1 * R, 0, hx, hy - 0.1 * R, r);
  g.addColorStop(0, 'rgba(255,255,252,1)'); g.addColorStop(0.62, 'rgba(255,250,228,1)'); g.addColorStop(0.8, 'rgba(255,238,180,0.55)'); g.addColorStop(1, 'rgba(255,230,160,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(hx, hy - 0.1 * R, r, 0, Math.PI * 2); ctx.fill();
  zerreler(ctx, x, p.y + 5.9 * R, 1.6 * R, 6.5 * R, t, 0.7);
  ctx.restore();
  return p;
}
const MUSA_BAS = [MUSA_NUR[0] + 40, MUSA_NUR[1] - 300];
// baba ve oğul (vaha, ayakta): babanın eli oğlunun omzunda
function babaOgulAyakta(ctx, t, bx = 330, opts = {}) {
  const o = kisi(bx + 200, VH.zemin, 86, t, 1.2, 0.62);
  Object.assign(o, { goz: { tip: 'acik', bak: [-0.6, -0.5] }, kas: { yuk: 0.35, kiz: 0 }, agiz: { acik: 0, gulum: 0.5 }, don: -0.25, elA: [-0.75, 2.4], elB: [0.85, 2.6] });
  const b = kisi(bx, VH.zemin, 86, t, 0.3);
  Object.assign(b, { goz: { tip: 'acik', bak: [0.5, 0.3] }, kas: { yuk: 0.3, kiz: 0 }, agiz: { acik: 0, gulum: 0.45 }, don: 0.25, elA: [-0.3, 2.5] });
  b.elB = elDunya(b, o.x - 0.55 * o.R, o.y + 0.15 * o.R); b.elTipB = 'acik'; b.elAciB = derece(20);
  if (opts.ayar) opts.ayar(b, o, t);
  kciz(ctx, 'baba', b, t); kciz(ctx, 'ogul', o, t);
  return { b, o };
}
// baba ve oğul (kumsal, kayada oturur)
function babaOgulOturan(ctx, t, ayar) {
  const oturak = SHL.zemin - 200, R = 80;
  const b = oturan(600, oturak, R, t, 0.3);
  Object.assign(b, { goz: { tip: 'acik', bak: [-0.4, 0] }, kas: { yuk: 0.3, kiz: 0 }, agiz: { acik: 0, gulum: 0.4 }, don: -0.2 });
  const o = oturanC(415, oturak, R, t, 1.1, 0.62);
  Object.assign(o, { goz: { tip: 'acik', bak: [0.6, -0.4] }, kas: { yuk: 0.4, kiz: 0 }, agiz: { acik: 0, gulum: 0.45 }, don: 0.25 });
  if (ayar) ayar(b, o, t);
  kciz(ctx, 'baba', b, t); kciz(ctx, 'ogul', o, t);
  return { b, o };
}

const CEKIMLER = [
  // S1 — Tur dağı (şafak): zirvede nur; "En günahkâr kimdir?"
  cekim(0, 3.25, KD(540, 780, 960, 1.0, 0.04), function (ctx, t) {
    turDagi(ctx, t, 0.7, 0.35 * gecis(t, 1.0, 2.5));
    nurSutun(ctx, MUSA_NUR[0], MUSA_NUR[1], 300, t, 0.4); nurluKisi(ctx, MUSA_NUR[0], MUSA_NUR[1], 50, t);
  }, function (ctx, t) {
    kart(ctx, 540, 260, 560, 150, '#8a6a4a', 'MUSA', 'aleyhisselam', belir(t, 0.3), 0);
    balon(ctx, this.k, MUSA_BAS, 230, -60, belir(t, 2.0), yazi('EN GÜNAHKÂR?', '#8a5a2a', 46), 400, 150);
  }),
  // S2 — çöl: gökten vahaya ışık; ışıklı yol belirir, nur yola koyulur: "Oraya git…"
  cekim(3.25, 8.25, KD(540, 1250, 960, 1.0, 0.03), function (ctx, t) {
    colYol(ctx, t, gecis(t, 4.6, 7.4));
    huzme(ctx, 900, -300, 900, 1070, 40, 110, 0.7 * gecis(t, 3.5, 4.8));
    const u = 0.42 * gecis(t, 5.6, 8.25), [x, y] = colYolNokta(u);
    nurluKisi(ctx, x, y, kar(380, 200, u / 0.5) / 6.2, t, 1, u > 0.001 && t < 8.2 ? 1.1 : 0);
  }, function (ctx, t) {
    rozet(ctx, 540, 330, 'ORAYA GİT', '#c9a046', belir(t, 5.3), -3, 1);
  }),
  // S3 — vaha: bir baba ve oğlu; uzakta nur; babanın üstünde günah bulutu
  cekim(8.25, 11.55, KD(560, 1150, 960, 1.0, 0.04), function (ctx, t) {
    vaha(ctx, t);
    nurSutun(ctx, 960, VH.zemin - 20, 420, t, 0.35); nurluKisi(ctx, 960, VH.zemin - 20, 68, t);
    const { b } = babaOgulAyakta(ctx, t, 300);
    gunahBulutu(ctx, b.x, b.y - 3.3 * b.R, 0.9, t, gecis(t, 10.3, 11.0));
    this.bp = b;
  }, function (ctx, t) {
    rozet(ctx, 540, 330, 'EN GÜNAHKÂR', '#6a6a78', belir(t, 10.4), 0, 1);
  }),
  // S4 — Tur dağı: nur yeniden sorar: "Ya Rabbi, peki dünyanın en günahsız insanı kimdir?"
  cekim(11.55, 18.0, KD(540, 760, 960, 1.0, 0.05), function (ctx, t) {
    turDagi(ctx, t, 0.85, 0.4 + 0.2 * Math.sin(t * 0.6));
    nurSutun(ctx, MUSA_NUR[0], MUSA_NUR[1], 300, t, 0.4); nurluKisi(ctx, MUSA_NUR[0], MUSA_NUR[1], 50, t);
  }, function (ctx, t) {
    balon(ctx, this.k, MUSA_BAS, 200, -40, belir(t, 15.6), yazi('EN GÜNAHSIZ?', '#a8803a', 46), 400, 150);
    balon(ctx, this.k, [MUSA_NUR[0] - 40, MUSA_NUR[1] - 300], -170, -60, belir(t, 13.0) * (1 - gecis(t, 15.2, 15.5)), soruIsareti, 150, 130);
  }),
  // S5 — çöl: nur aynı yoldan yeniden gider: "Allah onu tekrar aynı yere gönderir."
  cekim(18.0, 20.4, KD(540, 1250, 960, 1.0, 0.03), function (ctx, t) {
    colYol(ctx, t, 1);
    huzme(ctx, 900, -300, 900, 1070, 40, 110, 0.7);
    const u = kar(0.35, 0.8, gecis(t, 18.0, 20.4)), [x, y] = colYolNokta(u);
    nurluKisi(ctx, x, y, kar(380, 160, u) / 6.2, t, 1, 1.1);
  }),
  // S6 — vaha: aynı baba ve oğul; bu kez babanın etrafında ışık: "Musa aleyhisselam aynı adamı tekrar görünce…"
  cekim(20.4, 23.25, KD(560, 1150, 960, 1.0, 0.04), function (ctx, t) {
    vaha(ctx, t);
    nurSutun(ctx, 960, VH.zemin - 20, 420, t, 0.35); nurluKisi(ctx, 960, VH.zemin - 20, 68, t);
    const isik = gecis(t, 21.3, 22.2);
    if (isik > 0.01) { const g = ctx.createRadialGradient(330, 1150, 40, 330, 1150, 420); g.addColorStop(0, `rgba(255,248,220,${0.55 * isik})`); g.addColorStop(1, 'rgba(255,248,220,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(330, 1150, 420, 0, Math.PI * 2); ctx.fill(); }
    babaOgulAyakta(ctx, t, 300);
  }, function (ctx, t) {
    rozet(ctx, 540, 330, 'EN GÜNAHSIZ', '#c9a046', belir(t, 21.5), 0, 1);
    balon(ctx, this.k, [960, VH.zemin - 470], -40, -190, belir(t, 22.6), yazi('?!', '#d8606a', 64), 160, 130);
  }),
  // S7 — Tur dağı: "Ya Rabbi, bunlar aynı adamdır. Bunun hikmeti nedir?"
  cekim(23.25, 27.3, KD(540, 760, 960, 1.0, 0.04), function (ctx, t) {
    turDagi(ctx, t, 0.9, 0.4);
    nurSutun(ctx, MUSA_NUR[0], MUSA_NUR[1], 300, t, 0.4); nurluKisi(ctx, MUSA_NUR[0], MUSA_NUR[1], 50, t);
  }, function (ctx, t) {
    const a = belir(t, 23.8), b = belir(t, 24.6), e = belir(t, 24.3);
    rozet(ctx, 270, 330, 'EN GÜNAHKÂR', '#6a6a78', a, -3, 0.72);
    rozet(ctx, 810, 330, 'EN GÜNAHSIZ', '#c9a046', b, 3, 0.72);
    if (e > 0.01) sfxYazi(ctx, '=', 540, 336, 90, 0, e, '#ffffff');
    balon(ctx, this.k, MUSA_BAS, 200, -40, belir(t, 26.0), yazi('HİKMETİ?', '#8a5a2a', 48), 320, 150);
  }),
  // S8 — Tur dağı: gökten güçlü ışık: "Cenab-ı Hak buyurdu ki: Peki, ey Musa…"
  cekim(27.3, 30.15, KD(540, 760, 960, 1.0, 0.05), function (ctx, t) {
    turDagi(ctx, t, 1.0, 0.5 + 0.45 * gecis(t, 27.4, 28.8));
    nurSutun(ctx, MUSA_NUR[0], MUSA_NUR[1], 300, t, 0.4); nurluKisi(ctx, MUSA_NUR[0], MUSA_NUR[1], 50, t);
    zerreler(ctx, 550, 700, 200, 800, t, gecis(t, 28.0, 29.0), 16, 0.12);
  }),
  // S9 — vaha: nur ayrılır; baba oğluna bir söz söyler; günah bulutu ışığa döner: "…o söz hürmetine bütün günahlarını affettim."
  cekim(30.15, 36.5, KD(560, 1150, 960, 1.0, 0.04), function (ctx, t) {
    vaha(ctx, t, 0.75);
    const git = gecis(t, 30.3, 32.0);
    nurluKisi(ctx, kar(960, 1300, git), VH.zemin - 20, 68, t, 1 - git, git > 0.01 && git < 0.99 ? 1.1 : 0);
    const { b } = babaOgulAyakta(ctx, t, 300, { ayar: (b, o, t) => { b.basEgim = (b.basEgim || 0) + 6 * gecis(t, 32.0, 32.6); b.goz = { tip: 'acik', bak: [0.6, 0.5] }; } });
    gunahBulutu(ctx, b.x, b.y - 3.3 * b.R, 0.9, t, 1 - gecis(t, 35.8, 36.4), gecis(t, 34.7, 36.0));
    if (t > 35.0) zerreler(ctx, b.x, b.y - 2.0 * b.R, 140, 500, t, gecis(t, 35.0, 35.6), 12, 0.2);
    this.bp = b;
  }, function (ctx, t) {
    balon(ctx, this.k, kafaDunya(this.bp, 0.6, -0.6), 170, -260, belir(t, 32.4) * (1 - gecis(t, 34.4, 34.7)), c => kalpSimge(c, 1), 200, 150);
    rozet(ctx, 540, 330, 'AFFEDİLDİ', '#5a9a5a', belir(t, 35.6), 0, 1);
  }),
  // S10 — kumsal (akşam): baba ve oğul kayada oturur; oğul kumu gösterip sorar: "Kaç tane kum tanesi var?"
  cekim(36.5, 41.8, KD(540, 1250, 960, 1.0, 0.04), function (ctx, t) {
    kumsal(ctx, t, 0.65);
    kumParilti(ctx, -100, 1650, 900, 250, t, gecis(t, 40.0, 40.7));
    const { o } = babaOgulOturan(ctx, t, (b, o, t) => {
      const don = gecis(t, 37.8, 38.4); o.don = kar(-0.1, 0.35, don); o.goz = { tip: 'acik', bak: [kar(-0.3, 0.7, don), kar(0.3, -0.3, don)] };
      kolProgrami(o, t, [[39.9, 41.8, [-1.35, 2.5], null, -145, null, 'isaret', null]]);
      b.goz = { tip: 'acik', bak: [-0.6, 0.2] };
    });
    this.op = o;
  }, function (ctx, t) {
    balon(ctx, this.k, kafaDunya(this.op, -0.5, -0.8), -120, -240, belir(t, 40.15), ikili(soruIsareti, c => kumSimge(c, 0.8)), 260, 160);
  }),
  // S11 — kumsal: "Peki, bu kum tanesinden daha çok ne var? — Denizde damlalar var evladım."
  cekim(41.8, 46.35, u => ({ hx: kar(640, 760, yumusak(aralik(u, 0.35, 1))), hy: 1250, sx: 540, sy: 960, z: 1.0 }), function (ctx, t) {
    kumsal(ctx, t, 0.7);
    const { b, o } = babaOgulOturan(ctx, t, (b, o, t) => {
      o.goz = { tip: 'acik', bak: [0.7, -0.3] }; o.don = 0.3;
      kolProgrami(b, t, [[44.4, 46.35, null, [2.1, 1.1], null, 75, null, 'isaret']]);
      b.goz = { tip: 'acik', bak: [kar(-0.4, 0.9, gecis(t, 44.3, 44.8)), 0] }; b.don = kar(-0.2, 0.35, gecis(t, 44.3, 44.8));
      o.goz.bak = [kar(0.7, 0.9, gecis(t, 45.0, 45.6)), kar(-0.3, 0, gecis(t, 45.0, 45.6))];
    });
    this.bp = b; this.op = o;
  }, function (ctx, t) {
    balon(ctx, this.k, kafaDunya(this.op, -0.5, -0.8), -120, -240, belir(t, 42.0) * (1 - gecis(t, 44.2, 44.5)), ikili(soruIsareti, c => kumSimge(c, 0.8)), 260, 160);
    balon(ctx, this.k, kafaDunya(this.bp, 0.4, -0.9), 150, -260, belir(t, 44.6), c => damlaSimge(c, 1), 260, 160);
  }),
  // S12 — yakın: "Peki baba, denizdeki damlalardan daha çok ne var? — Babanın günahları, çocuğum."
  cekim(46.35, 51.3, KD(500, 1260, 960, 1.18, 0.04), function (ctx, t) {
    kumsal(ctx, t, 0.75);
    const uz = gecis(t, 49.4, 50.1);
    const { b, o } = babaOgulOturan(ctx, t, (b, o, t) => {
      o.goz = { tip: 'acik', bak: [0.7, -0.3] }; o.don = 0.3;
      kolProgrami(o, t, [[46.5, 49.2, null, [1.4, 2.2], null, 40, null, 'acik']]);
      b.goz = { tip: uz > 0.5 ? 'yari' : 'acik', bak: [-0.3, kar(0, 0.8, uz)] }; b.kas = { yuk: kar(0.3, 0.75, uz), kiz: 0 }; b.agiz = { acik: 0, gulum: kar(0.4, -0.35, uz) };
      b.basEgim = (b.basEgim || 0) - 9 * uz; b.basY = (b.basY || 0) + 0.06 * uz;
    });
    gunahBulutu(ctx, b.x + 30, b.y - 3.4 * b.R, 0.8, t, uz);
    this.bp = b; this.op = o;
  }, function (ctx, t) {
    balon(ctx, this.k, kafaDunya(this.op, -0.5, -0.8), -120, -250, belir(t, 46.6) * (1 - gecis(t, 49.1, 49.4)), ikili(soruIsareti, c => damlaSimge(c, 0.7)), 260, 160);
    balon(ctx, this.k, kafaDunya(this.bp, 0.4, -0.9), 140, -300, belir(t, 49.7), c => bulutSimge(c, 1, t), 240, 160);
  }),
  // S13 — "Peki senin günahlarından daha fazla ne var? — Allah'ın rahmeti ve merhameti, yavrum." baba göğe bakar, rahmet iner
  cekim(51.3, 56.15, KD(520, 1240, 960, 1.12, 0.04), function (ctx, t) {
    kumsal(ctx, t, 0.8);
    const r = gecis(t, 53.9, 54.7);
    if (r > 0.01) { huzme(ctx, 480, -500, 480, 1300, 120, 320, 0.55 * r); rahmetYagmuru(ctx, 100, 900, 200, 1300, t, r); }
    const { b, o } = babaOgulOturan(ctx, t, (b, o, t) => {
      o.goz = { tip: 'acik', bak: [0.7, -0.3] }; o.don = 0.3;
      b.goz = { tip: r > 0.5 ? 'mutlu' : 'acik', bak: [-0.2, kar(0.5, -1, r)] }; b.agiz = { acik: 0, gulum: kar(-0.2, 0.85, r) }; b.kas = { yuk: kar(0.6, 0.45, r), kiz: 0 };
      b.basEgim = (b.basEgim || 0) + kar(-8, 6, r);
      kolProgrami(b, t, [[54.0, 56.15, [-1.55, 1.05], [1.55, 1.05], -40, 40, 'acik', 'acik']]);
      if (r > 0.5) o.goz = { tip: 'mutlu' };
    });
    gunahBulutu(ctx, b.x + 30, b.y - 3.4 * b.R, 0.8, t, 1 - r * 0.4);
    this.bp = b; this.op = o;
  }, function (ctx, t) {
    balon(ctx, this.k, kafaDunya(this.op, -0.5, -0.8), -120, -250, belir(t, 51.5) * (1 - gecis(t, 53.7, 54.0)), ikili(soruIsareti, c => bulutSimge(c, 0.7, t)), 260, 160);
    balon(ctx, this.k, kafaDunya(this.bp, 0.4, -0.9), 150, -300, belir(t, 54.2), c => kalpSimge(c, 1), 200, 150);
    rozet(ctx, 540, 320, 'RAHMET', '#5a9a5a', belir(t, 54.6), 0, 1);
  }),
  // S14 — geniş kumsal (gün batımı): babanın günah bulutu ışığa döner: "Bu söz sayesinde onun bütün günahlarını affettim."
  cekim(56.15, 59.33, KD(600, 1200, 960, 0.94, 0.04), function (ctx, t) {
    kumsal(ctx, t, 0.85);
    huzme(ctx, 480, -500, 480, 1300, 120, 320, 0.45);
    const { b } = babaOgulOturan(ctx, t, (b, o, t) => { b.goz = { tip: 'mutlu' }; b.agiz = { acik: 0, gulum: 0.85 }; o.goz = { tip: 'mutlu' }; b.basEgim = (b.basEgim || 0) + 4; });
    const c = gecis(t, 56.6, 58.0);
    gunahBulutu(ctx, b.x + 30, b.y - 3.4 * b.R, 0.8, t, 1 - gecis(t, 58.0, 58.5), c);
    zerreler(ctx, 480, 1300, 300, 900, t, 0.8, 16, 0.15);
  }, function (ctx, t) {
    rozet(ctx, 540, 320, 'AFFEDİLDİ', '#5a9a5a', belir(t, 57.6), 0, 1);
  }),
];
