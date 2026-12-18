// BİN ALTIN — çekim listesi: her çekim {a, b, kam, dunya(), arayuz()}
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
// Tek erkek anlatıcı (hoca). Genç, soran adam ve tüccar yalnız kendi sözlerinde konuşur; anlatım dış sestir.
// Gelinin sözü erkek sesiyle anlatıldığı için gelinin ağzı kapalıdır; söyledikleri balonda resimlerle verilir.
const SATIR = {
  hoca: [[0.05, 3.4], [92.3, 100.66], [119.76, 129.08]],
  genc: [[3.52, 6.68], [16.36, 19.78], [64.12, 65.58]],
  soran: [[10.22, 12.64], [12.68, 14.1]],
  soran2: [], tuccar: [[34.9, 36.5]], gelin: [],
};
const satirAgiz = (t, L, kapali) => L.some(([a, b]) => t >= a && t <= b) ? sesAgiz(t, 1.1) : Object.assign({}, kapali);
const konusuyor = (t, L) => L.some(([a, b]) => t >= a - 0.1 && t <= b + 0.1);
function cekim(a, b, kam, ciz, ek) {
  return {
    a, b, kam,
    dunya(ctx, t, L, u) { ctx.save(); const k = this.kam(u); kamera(ctx, k); this.o = ciz.call(this, ctx, t) || {}; ctx.restore(); this.k = k; },
    arayuz: ek || (() => { }),
  };
}
const FAZ = { hoca: 0.7, genc: 1.3, soran: 0.4, soran2: 2.1, tuccar: 1.8, gelin: 2.6 };
function poz(ad, t, x, zemin, yon = 1, gulum = 0.1, R = 100) {
  const i = kareNo(t), p = kisi(x, zemin, R, t, FAZ[ad]);
  const k = konusuyor(t, SATIR[ad]);
  Object.assign(p, { don: 0.25 * yon, basEgim: k ? YUZ.egim[i] : p.basEgim, goz: { tip: 'acik', bak: [0.8 * yon, 0] }, kas: { yuk: 0.2, kiz: 0 },
    agiz: satirAgiz(t, SATIR[ad], { acik: 0, gulum }), kirp: YUZ.kirp[(i + Math.round(FAZ[ad] * 7)) % YUZ.kirp.length] === '1' });
  return p;
}
const kciz = (ctx, ad, p, t) => insanCiz(ctx, KARAKTER[ad], p, t);
const diz = (p, zemin) => { p.y = zemin - 4.29 * p.R; p.bacak = { diz: true }; p.elA = [-0.85, 3.5]; p.elB = [0.85, 3.5]; };
const duaEl = p => { p.elA = [-0.72, 1.6]; p.elB = [0.72, 1.6]; p.elTipA = p.elTipB = 'acik'; p.elAciA = derece(-8); p.elAciB = derece(8); };
const elDunya = (p, el) => [p.x + el[0] * p.R, p.y + el[1] * p.R];
const sasir = p => { p.goz = { tip: 'genis', bak: p.goz.bak }; p.kas = { yuk: 0.85, kiz: 0 }; p.agiz = { acik: 0.05, sekil: 'O', gulum: 0 }; };
// anlatıcı hoca: masasında oturur, kendi çekimlerinde konuşur
function hocaPoz(t) {
  const p = oturan(540, ODA.oturak, 110, t, FAZ.hoca), i = kareNo(t);
  if (konusuyor(t, SATIR.hoca)) { p.basEgim = YUZ.egim[i] * 1.2; p.don = YUZ.don[i] * 0.4; }
  Object.assign(p, { agiz: satirAgiz(t, SATIR.hoca, { acik: 0, gulum: 0.3 }), goz: { tip: 'acik', bak: [0, 0.1] }, kas: { yuk: 0.3, kiz: 0 }, kirp: YUZ.kirp[i] === '1',
    elA: [-1.15, 2.45], elB: [1.15, 2.45] });
  kolProgrami(p, t, [
    [96.4, 100.5, null, [1.45, 1.2], null, 30, null, 'acik'],
    [120.0, 122.5, [-1.4, 1.3], [1.4, 1.3], -30, 30, 'acik', 'acik'],
    [122.7, 127.4, null, [1.3, 0.5], null, -10, null, 'isaret'],
    [127.7, 129.3, [-0.35, 2.0], null, 60, null, 'acik', null],
  ]);
  return p;
}
function hocaSahnesi(ctx, t) { mumOdasi(ctx, t); const h = hocaPoz(t); kciz(ctx, 'hoca', h, t); mumMasa(ctx, t); return { h }; }
// küçük Kâbe simgesi (balon içi)
function kabeIkon(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.rect(-60, -66, 120, 126); boya(ctx, '#1e1c20', KONTUR, 5);
  ctx.beginPath(); ctx.rect(-60, -42, 120, 16); boya(ctx, '#c9a23a', KONTUR, 3);
  ctx.restore();
}
function balonIcerik(c, t, liste) {          // [t0, t1, ciz] — yumuşak geçişle sırayla
  for (const [a, b, f] of liste) { const al = Math.min(aralik(t, a, a + 0.35), 1 - aralik(t, b - 0.3, b)); if (al <= 0) continue; c.save(); c.globalAlpha = al; f(c); c.restore(); }
}
function donusOku(ctx, r, t) {               // torbanın etrafında dönen ok (dönüp dolaşıp)
  ctx.save(); ctx.rotate(t * 0.8); ctx.strokeStyle = '#5a9a4a'; ctx.lineWidth = 14; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(0, 0, r, 0.3, Math.PI * 1.7); ctx.stroke();
  const a = Math.PI * 1.7, x = Math.cos(a) * r, y = Math.sin(a) * r;
  ctx.translate(x, y); ctx.rotate(a + Math.PI / 2); ctx.beginPath(); ctx.moveTo(-22, -6); ctx.lineTo(16, 0); ctx.lineTo(-22, 20); ctx.closePath(); boya(ctx, '#5a9a4a', null, 0);
  ctx.restore();
}
function dersArka(ctx, t) {
  const g = ctx.createLinearGradient(0, -400, 0, 1600); g.addColorStop(0, '#f6e6c4'); g.addColorStop(1, '#ecd6a8');
  ctx.fillStyle = g; ctx.fillRect(-700, -700, W + 1400, 3200);
  ctx.fillStyle = '#d8c094'; ctx.fillRect(-700, 1560, W + 1400, 1200);
  ctx.beginPath(); ctx.moveTo(-700, 1560); ctx.lineTo(W + 700, 1560); boya(ctx, null, KONTUR, 6);
}
function seccade(ctx, x, zemin) {
  ctx.beginPath(); ctx.moveTo(x - 150, zemin + 50); ctx.lineTo(x + 150, zemin + 50); ctx.lineTo(x + 120, zemin - 40); ctx.lineTo(x - 120, zemin - 40); ctx.closePath(); boya(ctx, '#8a2e3a', KONTUR, 5);
  ctx.beginPath(); ctx.moveTo(x - 126, zemin + 38); ctx.lineTo(x + 126, zemin + 38); ctx.lineTo(x + 102, zemin - 30); ctx.lineTo(x - 102, zemin - 30); ctx.closePath(); ctx.strokeStyle = '#c9a23a'; ctx.lineWidth = 4; ctx.stroke();
}

// ---------------------------------------------------------------- çekimler
// kesmeler: 3.45 6.8 10.15 14.9 19.82 24.45 26.45 29.4 33.3 37.6 43.95 47.45 55.4 58.55 65.9 74.3 82.0 92.25 100.7 107.2 114.55 119.7 · süre 129.3
const CEKIMLER = [
  // S1 — hoca masasında anlatmaya başlar · başlık
  cekim(0, 3.45, KD(540, 1060, 1000, 1.25, 0.03), hocaSahnesi,
    function (ctx, t) { kart(ctx, 540, 250, 520, 150, '#c9a23a', 'BİN ALTIN', null, belir(t, 0.15), -2); }),
  // S2 — Kâbe'nin karşısında diz çökmüş genç: "Allah'ım, beni haramdan koruduğun için sana hamdolsun."
  cekim(3.45, 6.8, KD(540, 1150, 1000, 0.95, 0.03), function (ctx, t) {
    kabeAvlu(ctx, t, 280); seccade(ctx, 760, HRM.zemin);
    const g = poz('genc', t, 760, HRM.zemin, -1, 0.2); diz(g, HRM.zemin); duaEl(g); g.goz = { tip: 'kapali' }; g.basY = 0.05;
    kciz(ctx, 'genc', g, t); return { g };
  }),
  // S3 — hep aynı duayı tekrarladığını görenler merak eder
  cekim(6.8, 10.15, KD(540, 1150, 1000, 0.95, 0.03), function (ctx, t) {
    kabeAvlu(ctx, t, 640); seccade(ctx, 860, HRM.zemin - 60);
    const g = poz('genc', t, 860, HRM.zemin - 60, -1, 0.2, 80); diz(g, HRM.zemin - 60); duaEl(g); g.goz = { tip: 'kapali' };
    kciz(ctx, 'genc', g, t);
    const s2 = poz('soran2', t, 400, HRM.zemin + 20, 1, 0.1), s1 = poz('soran', t, 190, HRM.zemin + 40, 1, 0.1);
    s2.elB = [0.3, 0.1]; s2.elTipB = 'yumruk'; s2.goz.bak = [0.9, 0.1]; s1.goz.bak = [0.9, 0.1]; s1.kas = { yuk: 0.6, kiz: 0 };
    kciz(ctx, 'soran2', s2, t); kciz(ctx, 'soran', s1, t); return { s1, s2 };
  }, function (ctx, t) {
    const [x, y] = ekrana(this.k, kafaDunya(this.o.s1, 0.2, -1.9)); rozet(ctx, x, y, '?', '#e0a030', belir(t, 8.2), -6, 1.0);
    const [x2, y2] = ekrana(this.k, kafaDunya(this.o.s2, 0.2, -1.9)); rozet(ctx, x2, y2, '?', '#e0a030', belir(t, 8.6), 6, 0.9);
  }),
  // S4 — soran: "Yahu kardeşim, başka dua bilmiyor musun sen? Neden sürekli bunu söylüyorsun?"
  cekim(10.15, 14.9, KD(560, 1110, 990, 1.2, 0.04), function (ctx, t) {
    kabeAvlu(ctx, t, 980);
    const g = poz('genc', t, 790, HRM.zemin, -1, 0.2); diz(g, HRM.zemin); g.goz.bak = [-0.8, -0.1];
    const s = poz('soran', t, 330, HRM.zemin, 1, 0.1);
    kolProgrami(s, t, [[10.3, 12.6, null, [1.45, 1.1], null, 40, null, 'acik'], [12.75, 14.2, [-1.25, 0.9], [1.25, 0.9], -40, 40, 'acik', 'acik']]);
    s.kas = { yuk: 0.55, kiz: 0 };
    kciz(ctx, 'genc', g, t); kciz(ctx, 'soran', s, t); return { g, s };
  }),
  // S5 — genç anlatmaya başlar: "Bundan yıllar önce yine Kâbe'nin yakınlarındaydım."
  cekim(14.9, 19.82, KD(720, 1180, 1000, 1.35, 0.04), function (ctx, t) {
    kabeAvlu(ctx, t, 330);
    const g = poz('genc', t, 760, HRM.zemin, -1, 0.25); diz(g, HRM.zemin); g.goz.bak = [-0.8, 0];
    kolProgrami(g, t, [[16.4, 19.7, [-1.35, 1.5], null, -30, null, 'acik', null]]);
    kciz(ctx, 'genc', g, t); return { g };
  }, function (ctx, t) { rozet(ctx, 540, 330, 'YILLAR ÖNCE', '#b07a3a', belir(t, 16.9), -3, 1.0); }),
  // S6 — (anı) yerde bir torba bulur; açınca altınla dolu
  cekim(19.82, 24.45, KD(540, 1160, 1000, 1.05, 0.03), function (ctx, t) {
    tasSokak(ctx, t);
    const yur = aralik(t, 19.85, 20.9), al = gecis(t, 20.95, 21.5), ac = t > 21.4;
    const g = poz('genc', t, kar(120, 440, yur), SKK.zemin, 1, 0.1);
    if (yur < 1) yuru(g, t, 1.0, 0.6); else if (al < 1) { g.goz.bak = [0.6, 0.9]; g.basY = 0.05; }
    const elHedef = [1.05, 1.65];
    g.elB = karN([1.05, 3.3], elHedef, al); g.elTipB = 'yumruk';
    if (al < 1) { const [hx, hy] = elDunya(g, g.elB); torba(ctx, kar(660, hx, al), kar(SKK.zemin, hy + 85, al), 0.85, false, 0); }
    else g.esyaB = torbaEl(ac, ac ? belir(t, 21.45, 0.8) : 0);
    if (ac) { sasir(g); g.goz.bak = [0.5, 0.3]; }
    kciz(ctx, 'genc', g, t); ani(ctx); return { g };
  }),
  // S7 — saydı: tam bin altın
  cekim(24.45, 26.45, KD(560, 1080, 990, 1.35, 0.03), function (ctx, t) {
    tasSokak(ctx, t);
    const g = poz('genc', t, 520, SKK.zemin, 1, 0.3); g.elB = [1.0, 1.6]; g.elTipB = 'yumruk'; g.esyaB = torbaEl(true, 0.8);
    g.goz = { tip: 'genis', bak: [0.5, 0.3] }; g.kas = { yuk: 0.7, kiz: 0 };
    kciz(ctx, 'genc', g, t); ani(ctx); return { g };
  }, function (ctx, t) { kart(ctx, 540, 300, 560, 170, '#c9a23a', '1000 ALTIN', null, belir(t, 24.7), -2); }),
  // S8 — nefsi: "Al bu altınları, hayatın kurtulsun."
  cekim(26.45, 29.4, KD(560, 1080, 990, 1.35, 0.03), function (ctx, t) {
    tasSokak(ctx, t);
    const g = poz('genc', t, 520, SKK.zemin, 1, 0.45); g.elB = [1.0, 1.6]; g.elTipB = 'yumruk'; g.esyaB = torbaEl(true, 0.6);
    g.goz = { tip: 'yari', bak: [0.6, -0.6] };
    kciz(ctx, 'genc', g, t); ani(ctx); return { g };
  }, function (ctx, t) {
    const [hx, hy] = ekrana(this.k, kafaDunya(this.o.g, 0.9, -1.2));
    dusunceBulutu(ctx, 760, 400, 400, 300, [hx, hy], belir(t, 26.7), c => { evIkon(c, -70, 30, 1.0); altinYigini(c, 95, 70, 0.55); });
    rozet(ctx, 760, 210, 'NEFİS', '#b4504a', belir(t, 26.9), -4, 0.8);
  }),
  // S9 — vicdanı razı olmaz; torbanın sahibini aramaya başlar
  cekim(29.4, 33.3, KD(600, 1120, 1000, 1.05, 0.03), function (ctx, t) {
    tasSokak(ctx, t);
    const yur = aralik(t, 31.45, 33.3), x = kar(440, 720, yur);
    const g = poz('genc', t, x, SKK.zemin, 1, 0.0);
    g.elB = [1.0, 1.9]; g.elTipB = 'yumruk'; g.esyaB = torbaEl(false, 0);
    if (t < 31.4) { g.basEgim = 9 * Math.sin((t - 29.4) * 7) * zarfAc(t, 29.6, 31.2, 0.3, 0.3); g.elA = [-0.3, 2.0]; g.elTipA = 'acik'; g.elAciA = derece(60); g.kas = { yuk: 0.5, kiz: 0 }; g.goz = { tip: 'acik', bak: [0, 0.2] }; }
    else { yuru(g, t, 0.9, 0.5); g.elA = [-0.25, -1.62]; g.elTipA = 'acik'; g.elAciA = derece(90); g.goz.bak = [0.8 * Math.sin(t * 2.2), 0]; g.kas = { yuk: 0.45, kiz: 0 }; }
    kciz(ctx, 'genc', g, t); ani(ctx); return { g };
  }, function (ctx, t) {
    const s = zarfAc(t, 29.6, 31.3, 0.35, 0.3); if (s <= 0) return;
    const [hx, hy] = ekrana(this.k, kafaDunya(this.o.g, 0.9, -1.2));
    dusunceBulutu(ctx, 760, 400, 380, 290, [hx, hy], s, c => { evIkon(c, 0, 30, 1.0); yasakIsareti(c, 0, 0, 110, belir(t, 29.8), 1); });
  }),
  // S10 — bir adam seslenir: "Altın dolu torbamı bulan var mı?"
  cekim(33.3, 37.6, KD(540, 1120, 1000, 1.05, 0.03), function (ctx, t) {
    tasSokak(ctx, t);
    const g = poz('genc', t, 250, SKK.zemin, 1, 0.1); g.elB = [1.0, 1.9]; g.elTipB = 'yumruk'; g.esyaB = torbaEl(false, 0);
    if (t > 35.2) { g.goz.bak = [0.9, 0]; g.kas = { yuk: 0.6, kiz: 0 }; } else g.goz.bak = [-0.6, 0];
    const k = poz('tuccar', t, kar(900, 760, gecis(t, 33.4, 34.6)), SKK.zemin, -1, -0.2);
    if (t < 34.6) yuru(k, t, 0.8, 0.5);
    k.kas = { yuk: 0.8, kiz: 0 }; k.goz.bak = [-0.6, 0.1];
    kolProgrami(k, t, [[34.85, 37.5, [-1.35, -0.2], [0.35, 1.9], -150, 60, 'acik', 'acik']]);
    kciz(ctx, 'genc', g, t); kciz(ctx, 'tuccar', k, t); ani(ctx); return { g, k };
  }),
  // S11 — yanına gider; adam torbayı doğru tarif eder; torbayı eksiltmeden teslim eder
  cekim(37.6, 43.95, KD(590, 1120, 1000, 1.1, 0.03), function (ctx, t) {
    tasSokak(ctx, t);
    const yur = gecis(t, 37.66, 38.66), ver = gecis(t, 41.3, 42.3);
    const g = poz('genc', t, kar(260, 440, yur), SKK.zemin, 1, 0.2); if (yur > 0 && yur < 1) yuru(g, t, 1.0, 0.6);
    const k = poz('tuccar', t, 740, SKK.zemin, -1, -0.1); k.kas = { yuk: 0.6, kiz: 0 }; k.goz.bak = [-0.8, 0];
    kolProgrami(k, t, [[38.8, 40.7, [-0.9, 1.3], [0.9, 1.3], -60, 60, 'acik', 'acik']]);
    g.elB = [1.0, 1.9]; g.elTipB = 'yumruk';
    if (t > 40.8) { g.elB = karN([1.0, 1.9], [1.5, 1.5], gecis(t, 40.8, 41.3)); k.elA = karN(k.elA, [-1.5, 1.5], gecis(t, 40.9, 41.4)); k.elTipA = 'yumruk'; }
    if (ver < 0.5) g.esyaB = torbaEl(false, 0); else k.esyaA = torbaEl(false, 0);
    if (t > 42.4) { k.elA = karN([-1.5, 1.5], [-0.35, 1.9], gecis(t, 42.4, 43.0)); g.elB = karN([1.5, 1.5], [1.05, 3.3], gecis(t, 42.4, 43.0)); k.goz = { tip: 'mutlu' }; k.agiz = { acik: 0, gulum: 0.8 }; k.kas = { yuk: 0.5, kiz: 0 }; }
    kciz(ctx, 'genc', g, t); kciz(ctx, 'tuccar', k, t); ani(ctx); return { g, k };
  }, function (ctx, t) {
    const s = zarfAc(t, 38.85, 40.9, 0.35, 0.3); if (s <= 0) return;
    const [mx, my] = ekrana(this.k, kafaDunya(this.o.k, -0.4, 0.7));
    konusmaBalonu(ctx, 720, 400, 440, 280, mx, my, s, c => { torba(c, -70, 70, 0.75, false, 0); yaziKonturlu(c, '1000', 90, 10, 80, '#c9a23a', 8); });
  }),
  // S12 — çok duygulanır, teşekkür için 30 altın verir
  cekim(43.95, 47.45, KD(600, 1070, 980, 1.3, 0.03), function (ctx, t) {
    tasSokak(ctx, t);
    const g = poz('genc', t, 420, SKK.zemin, 1, 0.3), k = poz('tuccar', t, 760, SKK.zemin, -1, 0.7);
    k.goz = { tip: 'mutlu' }; k.kas = { yuk: 0.7, kiz: 0 }; k.elA = [-0.35, 1.9]; k.elTipA = 'yumruk'; k.esyaA = torbaEl(false, 0);
    const ver = gecis(t, 45.0, 45.7);
    k.elB = karN([1.05, 3.3], [-1.3, 1.6], ver); k.elTipB = 'yumruk';
    g.elB = karN([1.05, 3.3], [1.3, 1.7], gecis(t, 45.3, 45.9)); g.elTipB = 'acik'; g.elAciB = derece(80);
    if (t > 45.8) { g.esyaB = (c, el, R) => altinYigini(c, el[0], el[1] - 0.05 * R, 0.3); k.elB = karN([-1.3, 1.6], [0.35, 2.0], gecis(t, 45.9, 46.5)); g.goz = { tip: 'mutlu' }; g.agiz = { acik: 0, gulum: 0.6 }; }
    kciz(ctx, 'genc', g, t); kciz(ctx, 'tuccar', k, t); ani(ctx); return { g, k };
  }, function (ctx, t) {
    for (const sg of [-1, 1]) { const u = ((t - 44) * 0.7 + (sg > 0 ? 0.5 : 0)) % 1; const [x, y] = ekrana(this.k, kafaDunya(this.o.k, sg * 0.42, 0.35 + u * 0.5)); damla(ctx, x, y, 26, '#8fd3f4', Math.sin(u * Math.PI) * belir(t, 44.1)); }
    kart(ctx, 540, 300, 520, 170, '#c9a23a', '30 ALTIN', 'teşekkür', belir(t, 45.6), -2);
  }),
  // S13 — çevresindekiler güzel ahlaklı bir tüccar kızından bahseder, evlenmelerini uygun görür; kabul eder
  cekim(47.45, 55.4, KD(550, 1120, 1000, 1.0, 0.03), function (ctx, t) {
    dugunYolu(ctx, t);
    const g = poz('genc', t, 560, SKK.zemin, 1, 0.2), s1 = poz('soran', t, 250, SKK.zemin, 1, 0.5), s2 = poz('soran2', t, 860, SKK.zemin, -1, 0.5);
    kolProgrami(s1, t, [[48.9, 53.4, null, [1.4, 1.2], null, 40, null, 'acik']]);
    kolProgrami(s2, t, [[50.4, 54.2, [-1.3, 1.4], null, -40, null, 'acik', null]]);
    g.goz.bak = [Math.sin(t * 0.8) > 0 ? -0.8 : 0.8, 0];
    if (t > 53.0) { g.goz = { tip: 'acik', bak: [0, 0.1] }; g.agiz = { acik: 0, gulum: 0.5 }; g.kizar = true; }
    if (t > 54.45) { g.basY = 0.05 * Math.sin((t - 54.45) * 13) * zarfAc(t, 54.45, 55.35, 0.1, 0.2); g.goz = { tip: 'mutlu' }; g.agiz = { acik: 0, gulum: 0.8 }; }
    kciz(ctx, 'soran', s1, t); kciz(ctx, 'soran2', s2, t); kciz(ctx, 'genc', g, t); ani(ctx); return { g, s1 };
  }, function (ctx, t) {
    const s = zarfAc(t, 49.3, 54.2, 0.35, 0.35);
    if (s > 0) { const [mx, my] = ekrana(this.k, kafaDunya(this.o.s1, 0.4, 0.7)); konusmaBalonu(ctx, 400, 420, 440, 300, mx, my, s, c => { yuzukIkon(c, -80, 0, 1.0); kalp(c, 90, -10, 70, 1, -8); }); }
    const [x, y] = ekrana(this.k, kafaDunya(this.o.g, 0, -1.9)); onayRozeti(ctx, x, y, 46, belir(t, 54.6));
  }),
  // S14 — düğün hazırlıkları; kızın çeyizi katırlarla getirilir
  cekim(55.4, 58.55, KD(540, 1010, 1000, 0.95, 0.02), function (ctx, t) {
    dugunYolu(ctx, t);
    const u = aralik(t, 55.4, 58.55);
    katir(ctx, kar(1150, 440, u), SKK.zemin + 20, 1.25, t, 0); katir(ctx, kar(1620, 910, u), SKK.zemin + 20, 1.25, t, 1.7);
    const g = poz('genc', t, 170, SKK.zemin, 1, 0.8); g.goz = { tip: 'mutlu' }; g.elA = [-0.35, 2.2]; g.elB = [0.35, 2.2]; g.elTipA = g.elTipB = 'yumruk';
    kciz(ctx, 'genc', g, t); ani(ctx); return { g };
  }, function (ctx, t) { rozet(ctx, 540, 320, 'DÜĞÜN', '#c0444e', belir(t, 55.6), -3, 1.0); }),
  // S15 — çeyizin arasında tanıdık bir torba; eline alır: "Bu torba nereden geldi?"
  cekim(58.55, 65.9, KD(470, 1140, 1000, 0.95, 0.02), function (ctx, t) {
    ceyizOdasi(ctx, t);
    const al = gecis(t, 62.7, 63.3);
    const g = poz('genc', t, 260, CYZ.zemin, -1, 0.2), e = poz('gelin', t, 840, CYZ.zemin, -1, 0.35);
    e.elA = [-0.3, 2.5]; e.elB = [0.3, 2.5]; e.elTipA = e.elTipB = 'yumruk'; e.goz.bak = [-0.8, 0];
    g.goz.bak = t > 59.4 ? [-0.8, 0.3] : [0.6, 0];
    if (t > 59.6) g.kas = { yuk: 0.6, kiz: 0 };
    const parla = 0.4 + 0.25 * Math.sin(t * 2.4);
    g.elA = karN([-1.05, 3.3], [-1.55, 1.9], gecis(t, 62.3, 62.8)); g.elTipA = 'yumruk';
    if (al < 0.5) torba(ctx, 60, CYZ.zemin - 200, 0.7, false, t > 59.4 ? parla : 0);
    else g.esyaA = torbaEl(false, parla);
    if (t > 63.4) { g.don = 0.25; g.goz.bak = [0.8, 0]; g.elA = karN([-1.55, 1.9], [-0.7, 1.6], gecis(t, 63.4, 63.9)); }
    kciz(ctx, 'gelin', e, t); kciz(ctx, 'genc', g, t); ani(ctx); return { g, e };
  }, function (ctx, t) {
    if (t > 59.4 && t < 62.6) { const [x, y] = ekrana(this.k, [60, CYZ.zemin - 300]); isilti(ctx, x, y, 60, zarfAc(t, 59.5, 62.6, 0.3, 0.3)); }
  }),
  // S16 — kız anlatır (sesi anlatıcıda; ağzı kapalı, sözü balonda): babam yıllar önce Kâbe'nin yakınında bin altınlık torbasını kaybetmiş; dürüst bir genç bulmuş
  cekim(65.9, 74.3, KD(560, 1080, 990, 1.2, 0.03), function (ctx, t) {
    ceyizOdasi(ctx, t);
    const g = poz('genc', t, 340, CYZ.zemin, 1, 0.1), e = poz('gelin', t, 740, CYZ.zemin, -1, 0.35);
    g.elA = [-0.7, 1.7]; g.elTipA = 'yumruk'; g.esyaA = torbaEl(false, 0.3); g.goz.bak = [0.8, 0];
    if (t > 72.3) g.kas = { yuk: 0.6, kiz: 0 };
    e.elA = [-0.3, 2.5]; e.elB = [0.3, 2.5]; e.elTipA = e.elTipB = 'yumruk';
    kolProgrami(e, t, [[67.2, 71.8, [-1.3, 1.6], null, -40, null, 'acik', null]]);
    kciz(ctx, 'genc', g, t); kciz(ctx, 'gelin', e, t); ani(ctx); return { g, e };
  }, function (ctx, t) {
    const [mx, my] = ekrana(this.k, kafaDunya(this.o.e, -0.3, 0.7));
    konusmaBalonu(ctx, 650, 400, 600, 340, mx, my, belir(t, 66.2), c => balonIcerik(c, t, [
      [67.1, 72.25, c2 => { kabeIkon(c2, -170, 10, 1.0); torba(c2, 10, 80, 0.8, true, 0.6); yaziKonturlu(c2, '1000', 175, 10, 78, '#c9a23a', 8); }],
      [72.3, 99, c2 => { yaziKonturlu(c2, 'DÜRÜST', 0, -30, 84, '#5a9a4a', 9); yaziKonturlu(c2, 'BİR GENÇ', 0, 60, 66, '#5a9a4a', 8); }],
    ]));
  }),
  // S17 — "tek bir altın bile almadan babama teslim etmiş; babam ona 30 altın vermiş; kalanını çeyizime saklamış"
  cekim(74.3, 82.0, KD(520, 1080, 990, 1.25, 0.03), function (ctx, t) {
    ceyizOdasi(ctx, t);
    const g = poz('genc', t, 340, CYZ.zemin, 1, 0.1), e = poz('gelin', t, 740, CYZ.zemin, -1, 0.4);
    g.elA = [-0.7, 1.7]; g.elTipA = 'yumruk'; g.esyaA = torbaEl(false, 0.3); g.goz.bak = [0.8, 0];
    const s = aralik(t, 75.5, 80.5); g.kas = { yuk: kar(0.5, 0.95, s), kiz: 0 }; if (t > 76.5) { g.goz = { tip: 'genis', bak: [0.8, 0] }; g.agiz = { acik: 0.03, sekil: 'O', gulum: 0 }; }
    e.elA = [-0.3, 2.5]; e.elB = [0.3, 2.5]; e.elTipA = e.elTipB = 'yumruk';
    kolProgrami(e, t, [[79.9, 81.9, [-1.2, 1.7], null, -40, null, 'acik', null]]);
    kciz(ctx, 'genc', g, t); kciz(ctx, 'gelin', e, t); ani(ctx); return { g, e };
  }, function (ctx, t) {
    const [mx, my] = ekrana(this.k, kafaDunya(this.o.e, -0.3, 0.7));
    konusmaBalonu(ctx, 620, 400, 600, 340, mx, my, 1, c => balonIcerik(c, t, [
      [74.0, 77.75, c2 => { torba(c2, -60, 80, 0.8, false, 0); onayRozeti(c2, 120, 0, 72, 1); }],
      [77.8, 79.8, c2 => { daire(c2, -70, 0, 80, '#f2c14e', 7); daire(c2, -70, 0, 54, '#e0a830', 0); yaziKonturlu(c2, '30', -70, 22, 66, '#ffffff', 7); yaziKonturlu(c2, 'ALTIN', 110, 22, 64, '#c9a23a', 7); }],
      [79.85, 99, c2 => { sandik(c2, -70, 90, 0.75, '#8a5a34'); kalp(c2, 130, -10, 70, 1, 8); }],
    ]));
  }),
  // S18 — olduğu yerde kalakalır: haramdan sakınıp verdiği altınlar dönüp dolaşıp helal olarak karşısına çıkmış
  cekim(82.0, 92.25, KD(470, 1060, 990, 1.35, 0.03), function (ctx, t) {
    ceyizOdasi(ctx, t);
    const g = poz('genc', t, 400, CYZ.zemin, 1, 0.0), e = poz('gelin', t, 780, CYZ.zemin, -1, 0.5);
    g.elA = [-0.35, 1.8]; g.elTipA = 'yumruk'; g.esyaA = torbaEl(false, 0.4 + 0.4 * gecis(t, 88.6, 89.6));
    sasir(g); g.goz.bak = [0.3, 0]; g.basEgim = 0;
    if (t > 88.8) { g.goz = { tip: 'mutlu' }; g.agiz = { acik: 0, gulum: 0.8 }; g.kas = { yuk: 0.5, kiz: 0 }; g.kizar = true; g.elB = [0.35, 2.0]; g.elTipB = 'acik'; g.elAciB = derece(-60); }
    e.elA = [-0.3, 2.5]; e.elB = [0.3, 2.5]; e.elTipA = e.elTipB = 'yumruk'; e.goz.bak = [-0.8, 0];
    kciz(ctx, 'gelin', e, t); kciz(ctx, 'genc', g, t); ani(ctx); return { g, e };
  }, function (ctx, t) {
    const s = zarfAc(t, 84.8, 89.4, 0.4, 0.35);
    if (s > 0) { const [hx, hy] = ekrana(this.k, kafaDunya(this.o.g, 0.8, -1.2)); dusunceBulutu(ctx, 700, 400, 400, 320, [hx, hy], s, c => { torba(c, 0, 70, 0.7, false, 0.5); donusOku(c, 120, t); }); }
    kart(ctx, 540, 330, 480, 170, '#5a9a4a', 'HELAL', 'dönüp dolaşıp geldi', belir(t, 89.6), -2);
  }),
  // S19 — hoca: "Nasip, peşinden haram yollarla koşarak yakalayacağımız bir şey değildir."
  cekim(92.25, 100.7, KD(540, 1060, 1000, 1.2, 0.03), hocaSahnesi,
    function (ctx, t) { rozet(ctx, 540, 300, 'NASİP', '#5a9a4a', belir(t, 96.5), -3, 1.0); }),
  // S20 — rızık, zamanı gelince yolunu bulup ulaşır
  cekim(100.7, 107.2, KD(540, 1100, 980, 0.95, 0.02), function (ctx, t) { rizikYolu(ctx, t, gecis(t, 100.9, 106.9)); return {}; },
    function (ctx, t) { kart(ctx, 540, 300, 600, 180, '#5a9a4a', 'RIZIK', 'yolunu bulur', belir(t, 101.2), -2); }),
  // S21 — nefsine yenilseydi haram olacaktı; sabretti, emanete sahip çıktı
  cekim(107.2, 114.55, KD(540, 1100, 990, 1.0, 0.02), function (ctx, t) {
    dersArka(ctx, t);
    const g = poz('genc', t, 540, 1560, 1, 0.1); g.elA = [-0.35, 1.9]; g.elB = [0.35, 1.9]; g.elTipA = g.elTipB = 'yumruk'; g.esyaB = torbaEl(false, 0);
    g.goz.bak = t < 111.9 ? [-0.8, -0.3] : [0.8, -0.3]; if (t > 112.4) { g.goz = { tip: 'mutlu' }; g.agiz = { acik: 0, gulum: 0.7 }; }
    kciz(ctx, 'genc', g, t); return { g };
  }, function (ctx, t) {
    kart(ctx, 290, 460, 420, 200, '#b4504a', 'NEFİS', 'haram yol', belir(t, 108.6), -3);
    yasakIsareti(ctx, 290, 460, 130, belir(t, 110.3), 0.9);
    kart(ctx, 790, 460, 420, 200, '#5a9a4a', 'SABIR', 'emanete sahip çık', belir(t, 112.4), 3);
    onayRozeti(ctx, 960, 370, 48, belir(t, 112.9));
  }),
  // S22 — hiç beklemediği kapılardan helal nasip
  cekim(114.55, 119.7, KD(540, 1200, 1000, 0.95, 0.02), function (ctx, t) { kapilarSahnesi(ctx, t, gecis(t, 115.6, 117.2)); return {}; },
    function (ctx, t) { kart(ctx, 540, 320, 600, 160, '#c9a23a', 'HELAL NASİP', null, belir(t, 117.3), -2); }),
  // S23 — hoca: "Ümitsizliğe kapılma, helal dairesinde kal, emanete ihanet etme… Rabbine güven."
  cekim(119.7, 129.3, KD(540, 1060, 1000, 1.2, 0.03), hocaSahnesi, function (ctx, t) {
    rozet(ctx, 540, 300, 'HELAL DAİRESİNDE KAL', '#5a9a4a', zarfAc(t, 123.0, 127.5, 0.4, 0.4), -3, 0.9);
    kart(ctx, 540, 300, 620, 180, '#c9a23a', 'RABBİNE GÜVEN', null, belir(t, 128.3), -2);
  }),
];
