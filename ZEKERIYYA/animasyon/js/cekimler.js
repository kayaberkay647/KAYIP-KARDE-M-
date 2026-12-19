// HZ. ZEKERİYYA — çekim listesi: her çekim {a, b, kam, dunya(), arayuz()}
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
// sakin duruş: eller önde birleşik
function sakin(p, don = 0, bak = 0) {
  Object.assign(p, { goz: { tip: 'acik', bak: [bak, 0] }, kas: { yuk: 0.3, kiz: 0 }, agiz: { acik: 0, gulum: 0.25 }, don, elA: [-0.3, 2.45], elB: [0.3, 2.45], elTipA: 'acik', elTipB: 'acik' });
  return p;
}
// soy ağacı: Süleyman → … → Zekeriyya → Yahya
function soyAgaci(ctx, t) {
  const g = ctx.createLinearGradient(0, -400, 0, 2200); g.addColorStop(0, '#f6ead0'); g.addColorStop(1, '#e8d4ae'); ctx.fillStyle = g; ctx.fillRect(-700, -700, W + 1400, 3400);
  ctx.strokeStyle = rgba('#c8a870', 0.25); ctx.lineWidth = 3; for (let k = 0; k < 14; k++) { ctx.beginPath(); ctx.arc(540, 2100, 300 + k * 120, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); }
  // gövde ve dallar (aşağıdan yukarı büyür)
  const b = gecis(t, 4.0, 7.2);
  ctx.save(); ctx.beginPath(); ctx.rect(-700, kar(1900, 200, b), W + 1400, 2400); ctx.clip();
  ctx.beginPath(); ctx.moveTo(470, 1900); ctx.bezierCurveTo(500, 1500, 560, 1200, 540, 900); ctx.bezierCurveTo(520, 700, 560, 560, 540, 420); ctx.lineTo(580, 420); ctx.bezierCurveTo(600, 560, 580, 700, 600, 900); ctx.bezierCurveTo(620, 1200, 650, 1500, 620, 1900); ctx.closePath(); boya(ctx, '#8a6a4a', KONTUR, 7);
  for (const [x0, y0, x1, y1] of [[560, 1560, 300, 1440], [580, 1180, 840, 1060], [560, 1000, 290, 900], [580, 660, 830, 560]]) { tup(ctx, [[x0, y0], [(x0 + x1) / 2, (y0 + y1) / 2 - 30], [x1, y1]], 22, '#8a6a4a'); yaprakKumesi(ctx, x1, y1 - 20, 70, '#7aa45a', '#92bc72', x0 + y1); }
  yaprakKumesi(ctx, 560, 380, 120, '#7aa45a', '#92bc72', 11);
  ctx.restore();
  madalyon(ctx, 560, 1290, 105, 'SÜLEYMAN', belir(t, 4.4), 0.3, 'aleyhisselam');
  for (let k = 0; k < 3; k++) if (t > 4.9 + k * 0.12) daire(ctx, 560, 1150 - k * 50, 11, '#d8a83e', 4);
  madalyon(ctx, 560, 880, 120, 'ZEKERİYYA', belir(t, 5.2), 0.6, 'aleyhisselam');
  madalyon(ctx, 560, 470, 105, 'YAHYA', belir(t, 6.54), 0.4 + 0.4 * gecis(t, 7.0, 7.8), 'aleyhisselam');
}
const SAHNE_NOTU = 'Peygamberler ve melek tasvir edilmez; yalnız nur ve isim madalyonu.';

const CEKIMLER = [
  // S1 — şafakta Kudüs; gökten tepedeki mabede nur iner: "Zekeriyya aleyhisselam, İsrailoğullarına gönderilen bir peygamberdi."
  cekim(0, 3.93, KD(540, 960, 960, 1.04, 0.04), function (ctx, t) {
    kudus(ctx, t, gecis(t, 0.2, 2.2));
  }, function (ctx, t) {
    kart(ctx, 540, 330, 620, 150, '#5a8a6a', 'ZEKERİYYA', 'aleyhisselam', belir(t, 0.35), 0);
    rozet(ctx, 540, 1150, 'İSRAİLOĞULLARI', '#a8703e', belir(t, 1.6) * (1 - gecis(t, 2.9, 3.2)), -3, 0.95);
    rozet(ctx, 540, 1150, 'PEYGAMBER', '#c9a046', belir(t, 3.15), 0, 1);
  }),
  // S2 — soy ağacı: "Soyu Süleyman aleyhisselama ulaşırdı ve Yahya aleyhisselamın babasıydı."
  cekim(3.93, 8.36, KD(560, 1040, 960, 0.92, 0.05), function (ctx, t) {
    soyAgaci(ctx, t);
  }, function (ctx, t) {
    rozet(ctx, 790, 560, 'BABA', '#5a8a6a', belir(t, 7.75), 8, 0.9);
  }),
  // S3 — marangoz atölyesi: rende kalasın üstünde gidip gelir, talaşlar kıvrılıp düşer; tezgâhın başında nur
  cekim(8.36, 10.18, KD(560, 1240, 960, 1.0, 0.04), function (ctx, t) {
    atolye(ctx, t);
    const x = 600 + 120 * Math.sin((t - 8.36) * 2.4);
    rende(ctx, x, ATL.tezgah - 30, 1.35);
    for (let k = 0; k < 7; k++) {
      const u = ((t - 8.36) * 0.7 + k / 7) % 1, x0 = 520 + (k % 3) * 70;
      talas(ctx, x0 + u * 60 * ((k % 2) ? 1 : -1), ATL.tezgah - 50 + u * (ATL.zemin - ATL.tezgah + 60), 0.9 + 0.2 * (k % 2), u * 5 + k, Math.sin(u * Math.PI) * 0.95);
    }
    nurSutun(ctx, 210, ATL.zemin - 40, 640, t, 0.95);
    gunHuzmesi(ctx, t);
  }, function (ctx, t) {
    rozet(ctx, 540, 1080, 'MARANGOZ', '#a8703e', belir(t, 8.6), -4, 1);
  }),
  // S4 — Beytülmakdis: kemerin altında nur; iki yanda taş sedirlerde tomar okuyan âlimler
  cekim(10.18, 13.75, KD(540, 1080, 960, 0.98, 0.04), function (ctx, t) {
    mabet(ctx, t);
    nurSutun(ctx, 540, 1300, 560, t, 0.75 + 0.25 * gecis(t, 12.2, 13.2));
    const R = 78, oturak = MBT.zemin - 2.6 * R;
    tasSedir(ctx, 190, 300, oturak); tasSedir(ctx, 890, 300, oturak);
    const bak = gecis(t, 11.9, 12.6);
    const a = oturan(190, oturak, R, t, 0.2);
    Object.assign(a, { goz: { tip: bak > 0.5 ? 'acik' : 'yari', bak: [kar(0.2, 0.9, bak), kar(0.4, 0)] }, kas: { yuk: 0.35, kiz: 0 }, agiz: { acik: 0, gulum: 0.3 }, don: kar(0.25, 0.5, bak), basEgim: kar(6, -2, bak) });
    a.elA = [-0.2, 2.35]; a.elB = [0.75, 2.3]; a.elTipA = 'yumruk'; a.elTipB = 'yumruk';
    a.esyaB = (c, el, R) => tomarAcik(c, el[0] - 0.4 * R, el[1] - 0.2 * R, R / 230, -0.25);
    kciz(ctx, 'alim1', a, t);
    const b = oturan(890, oturak, R, t, 1.3);
    Object.assign(b, { goz: { tip: 'acik', bak: [kar(-0.3, -0.9, bak), 0] }, kas: { yuk: 0.4, kiz: 0 }, agiz: { acik: 0, gulum: 0.3 }, don: kar(-0.25, -0.5, bak) });
    kolProgrami(b, t, [[10.6, 13.75, [-1.1, 2.2], null, -30, null, 'acik', null]]);
    kciz(ctx, 'alim2', b, t);
  }, function (ctx, t) {
    kart(ctx, 540, 320, 660, 150, '#8a6a4a', 'KUDÜS', 'BEYTÜLMAKDİS', belir(t, 10.35), 0);
  }),
  // S5 — gece tepeler: gökten kasabadaki eve ışık iner: "Allah-u Teâlâ onu peygamber olarak görevlendirdi."
  cekim(13.75, 17.05, KD(560, 1000, 960, 1.0, 0.05), function (ctx, t) {
    geceTepe(ctx, t, gecis(t, 14.4, 16.3));
    zerreler(ctx, 560, 1180, 160, 700, t, gecis(t, 15.4, 16.5), 14, 0.12);
  }),
  // S6 — avlu: İmran'ın kızı Elisa; yanında nur: "Zekeriyya aleyhisselam, İmran'ın kızı Elisa ile evlendi."
  cekim(17.05, 21.45, KD(540, 1100, 960, 1.02, 0.04), function (ctx, t) {
    avlu(ctx, t);
    nurSutun(ctx, 330, AVL.zemin, 620, t, 0.9);
    const p = sakin(kisi(770, AVL.zemin, 92, t, 0.4), -0.3, -0.7);
    p.goz = { tip: t > 20.4 ? 'mutlu' : 'acik', bak: [-0.7, 0] }; p.agiz = { acik: 0, gulum: kar(0.3, 0.75, gecis(t, 20.3, 20.9)) };
    kciz(ctx, 'elisa', p, t);
    kalpler(ctx, 520, 900, t, 20.6, 0.8 * (1 - gecis(t, 21.0, 21.4)));
  }, function (ctx, t) {
    kart(ctx, 540, 320, 640, 150, '#6a8aa8', 'ELİSA', "İmran'ın kızı", belir(t, 18.6), 0);
  }),
  // S7 — bahçe: Elisa küçük Meryem'in elinden tutup yürür; Meryem büyür: "Hazreti Meryem'in teyzesi olan Elisa, Meryem'i büyüttü."
  cekim(21.45, 25.03, KD(540, 1150, 960, 1.0, 0.03), function (ctx, t) {
    bahce(ctx, t);
    const yur = 1 - gecis(t, 23.4, 23.9), x = kar(250, 520, gecis(t, 21.45, 23.9));
    const p = sakin(kisi(x, BHC.zemin, 90, t, 0.4), 0.3, 0.6);
    if (yur > 0.01) yuru(p, t, 0.8, 0.7 * yur);
    p.goz = { tip: 'mutlu' }; p.agiz = { acik: 0, gulum: 0.8 };
    const c = kar(0.62, 0.8, gecis(t, 23.9, 24.9));
    const m = kisi(x + 230, BHC.zemin, 90, t, 1.1, c);
    if (yur > 0.01) yuru(m, t, 0.8, 0.6 * yur);
    Object.assign(m, { goz: { tip: 'acik', bak: [-0.6, -0.3] }, kas: { yuk: 0.3, kiz: 0 }, agiz: { acik: 0, gulum: 0.4 }, don: -0.2 });
    // el ele: buluşma noktası
    const X = x + 1.25 * p.R, Y = p.y + 3.05 * p.R;
    p.elB = elDunya(p, X, Y); p.elTipB = 'yumruk';
    m.elA = elDunya(m, X + 10, Y + 4); m.elTipA = 'yumruk'; m.elB = [0.8, 2.7 * c / 0.8];
    m.onKol = pece(m);
    kciz(ctx, 'elisa', p, t);
    insanCiz(ctx, Object.assign({}, KARAKTER.meryem, { cocuk: c }), m, t);
  }, function (ctx, t) {
    kart(ctx, 540, 320, 560, 150, '#7a94b4', 'MERYEM', 've teyzesi Elisa', belir(t, 21.9), 0);
    rozet(ctx, 540, 520, 'BÜYÜTTÜ', '#5a8a6a', belir(t, 24.3), -4, 0.9);
  }),
  // S8 — mihrap: Meryem rahlede tomarı okur, yanında öğreten nur; köşede meyve sepeti: "Zekeriyya, Meryem'in hamisi oldu ve ona Tevrat'ı öğretti."
  cekim(25.03, 29.05, KD(560, 1150, 960, 1.0, 0.04), function (ctx, t) {
    mihrapOda(ctx, t);
    nurSutun(ctx, 230, MHR.zemin, 640, t, 0.92);
    meyveSepeti(ctx, 950, MHR.zemin + 10, 1.0, 0.6 + 0.2 * Math.sin(t));
    const c = 0.78, R = 90, oturak = MHR.zemin - 2.6 * R * c;
    ctx.beginPath(); ctx.rect(650, oturak, 190, 30); boya(ctx, '#a8703e', KONTUR, 5); for (const dx of [670, 810]) { ctx.beginPath(); ctx.rect(dx - 9, oturak + 30, 18, MHR.zemin - oturak - 30); boya(ctx, '#96643a', KONTUR, 4); }
    const m = oturanC(745, oturak, R, t, 0.6, c);
    Object.assign(m, { goz: { tip: 'acik', bak: [-0.7, 0.4] }, kas: { yuk: 0.3, kiz: 0 }, agiz: { acik: 0, gulum: 0.3 }, don: -0.35, basEgim: 4 });
    m.elA = [-0.55, 2.2]; m.elB = [0.3, 2.6]; m.elTipA = 'acik'; m.elTipB = 'acik'; m.elAciA = derece(-60);
    m.onKol = pece(m);
    kciz(ctx, 'meryemB', m, t);
    rahle(ctx, 500, MHR.zemin, 0.95);
  }, function (ctx, t) {
    rozet(ctx, 540, 320, 'HÂMİSİ', '#6a8aa8', belir(t, 26.5) * (1 - gecis(t, 27.6, 27.9)), -3, 1);
    kart(ctx, 540, 320, 520, 150, '#8a6a4a', 'TEVRAT', null, belir(t, 27.95), 0);
  }),
  // S9 — gece odası: boş beşik, kandil; seccadede nur ve yükselen dua ışığı: "99 yaşında çocuğu olmayan Zekeriyya aleyhisselam, Allah-u Teâlâ'ya dua etti."
  cekim(29.05, 34.76, u => ({ hx: kar(720, 540, yumusak(aralik(u, 0, 0.55))), hy: 1150, sx: 540, sy: 960, z: 1.0 + 0.03 * yumusak(u) }), function (ctx, t) {
    geceOda(ctx, t, 0);
    besik(ctx, 860, GOD.zemin, 0.8, t, 0, '#cfc6b4');
    const d = gecis(t, 33.9, 34.6);
    nurSutun(ctx, 430, GOD.zemin + 60, 600, t, 0.9);
    if (d > 0.01) { huzme(ctx, 760, 420, 430, 1300, 60, 140, 0.55 * d); zerreler(ctx, 470, 1300, 120, 900, t, d, 16, 0.2); }
  }, function (ctx, t) {
    kart(ctx, 540, 320, 560, 150, '#7a6a9a', '99 YAŞINDA', null, belir(t, 29.2), 0);
    rozet(ctx, 540, 520, 'DUA', '#c9a046', belir(t, 34.1), 0, 1);
  }),
  // S10 — şafak: beşiğin üstünde ışık ve "YAHYA" madalyonu; çiçekler açar: "Allah ona Yahya isminde bir oğul müjdeledi."
  cekim(34.76, 37.58, KD(620, 1150, 960, 1.0, 0.04), function (ctx, t) {
    geceOda(ctx, t, 1);
    for (let k = 0; k < 4; k++) cicek(ctx, 680 + k * 80, 770, 0.7, gecis(t, 35.4 + k * 0.25, 36.2 + k * 0.25), ['#f28aa0', '#f6d04a', '#ffffff', '#b48ae0'][k]);
    nurSutun(ctx, 360, GOD.zemin + 60, 600, t, 0.85);
    besik(ctx, 860, GOD.zemin, 0.8, t, gecis(t, 35.2, 36.4), '#f2ead8');
    madalyon(ctx, 860, 1080, 110, 'YAHYA', belir(t, 35.44), 0.7);
  }, function (ctx, t) {
    kart(ctx, 540, 320, 520, 150, '#5a8a6a', 'MÜJDE', null, belir(t, 36.9), 0);
  }),
  // S11 — ev (akşamüstü): üç güneş birer birer belirir; sessizlik balonu: "Bu müjdeye işaret olarak 3 gün konuşamadı."
  cekim(37.58, 40.5, KD(540, 1100, 960, 1.0, 0.04), function (ctx, t) {
    evDis(ctx, t);
    nurSutun(ctx, 540, EVD.zemin, 520, t, 0.75);
  }, function (ctx, t) {
    for (let k = 0; k < 3; k++) gunes(ctx, 300 + k * 240, 330, 52, belir(t, 38.2 + k * 0.45));
    rozet(ctx, 540, 520, '3 GÜN', '#e8a23a', belir(t, 39.4), 0, 1);
    sessizBalon(ctx, 760, 700, 0.85, belir(t, 39.8));
  }),
  // S12 — iki ışıklı beşik: "YAHYA" → "6 AY" oku → "İSA": "Yahya aleyhisselam doğduktan 6 ay sonra İsa aleyhisselam dünyaya geldi."
  cekim(40.5, 45.7, KD(540, 960, 960, 1.0, 0.03), function (ctx, t) {
    const g = ctx.createLinearGradient(0, -400, 0, 2200); g.addColorStop(0, '#3e4a7a'); g.addColorStop(1, '#8a6a8a'); ctx.fillStyle = g; ctx.fillRect(-700, -700, W + 1400, 3400);
    const r = rastgele(5); for (let k = 0; k < 50; k++) { const x = r() * W, y = r() * 1900, s = 1.5 + r() * 2.5; ctx.fillStyle = `rgba(255,250,225,${0.3 + 0.3 * Math.sin(t + k)})`; ctx.beginPath(); ctx.arc(x, y, s, 0, Math.PI * 2); ctx.fill(); }
    for (const [x, t0, ad] of [[270, 40.6, 'YAHYA'], [810, 43.25, 'İSA']]) {
      const a = belir(t, t0, 0.6);
      ctx.save(); ctx.globalAlpha = Math.min(1, a);
      ctx.beginPath(); ctx.arc(x, 960, 190, 0, Math.PI * 2); boya(ctx, '#5a5078', KONTUR, 7);
      ctx.save(); ctx.beginPath(); ctx.arc(x, 960, 184, 0, Math.PI * 2); ctx.clip();
      ctx.fillStyle = '#4a4266'; ctx.fillRect(x - 200, 1040, 400, 200);
      besik(ctx, x, 1080, 0.55, t, 0.7 + 0.3 * gecis(t, t0, t0 + 1), '#f6efe0');
      ctx.restore();
      madalyon(ctx, x, 670, 90, ad, a, 0.5);
      ctx.restore();
    }
    yildiz(ctx, 810, 500, 34, belir(t, 43.6));
    zamanOku(ctx, 470, 600, 960, gecis(t, 42.4, 43.1), '6 AY');
  }),
  // S13 — sokak: kalabalık uzaktaki nuru gösterip söylenir: "İsrailoğulları … babasız doğması nedeniyle Zekeriyya aleyhisselama iftira attılar."
  cekim(45.7, 52.43, KD(600, 1150, 960, 1.0, 0.04), function (ctx, t) {
    sokak(ctx, t);
    nurSutun(ctx, 110, 1400, 420, t, 0.7);
    const kisiler = [['is3', 400, 0.2], ['is1', 590, 0.9], ['is2', 780, 1.7], ['is4', 970, 2.4]];
    for (let i = 0; i < kisiler.length; i++) {
      const [ad, x, faz] = kisiler[i];
      const p = kisi(x, SKK.zemin, 84, t, faz);
      const kiz = gecis(t, 47.0 + i * 0.3, 48.0 + i * 0.3);
      Object.assign(p, { goz: { tip: 'acik', bak: [-0.8, 0] }, kas: { yuk: 0.3, kiz: kiz }, agiz: { acik: 0, gulum: -0.4 * kiz }, don: -0.35 });
      if (i % 2 === 0) kolProgrami(p, t, [[46.2 + i * 0.4, 52.43, [-2.2, 1.0], null, -95, null, 'isaret', null]]);
      else kolProgrami(p, t, [[48.6, 52.43, [-1.5, 2.0], [1.4, 2.0], -40, 40, 'acik', 'acik']]);
      kciz(ctx, ad, p, t);
    }
  }, function (ctx, t) {
    const bl = (x, y, t0, metin, renk) => konusmaBalonu(ctx, x, y, 170, 120, x + 40, y + 100, belir(t, t0) * (1 - gecis(t, 51.3, 51.6)), c => sfxYazi(c, metin, 0, 6, 58, 0, 1, renk));
    bl(450, 560, 47.4, '?!', '#d8606a'); bl(700, 470, 48.3, 'BABASIZ?', '#8a5a2a'); bl(920, 600, 49.2, '!!', '#d8606a');
    kart(ctx, 540, 320, 520, 150, '#c0504a', 'İFTİRA', null, belir(t, 51.45), -3);
  }),
  // S14 — gece zeytinliği: nur yaşlı ağacın kovuğuna girer; sağdan meşaleler yaklaşır; sonra ışık göğe yükselir
  cekim(52.43, 57.72, u => ({ hx: kar(620, 600, yumusak(u)), hy: 1150, sx: 540, sy: 960, z: 0.96 + 0.04 * yumusak(u) }), function (ctx, t) {
    const gir = gecis(t, 52.6, 54.4), yuksel = gecis(t, 56.55, 57.6);
    zeytinlik(ctx, t, gecis(t, 54.0, 54.6) * (1 - yuksel));
    if (gir < 0.999) nurSutun(ctx, kar(80, 550, gir), ZYT.zemin - 40 * gir, kar(520, 300, gir), t, 0.9 * (1 - gecis(t, 54.1, 54.5)));
    for (let k = 0; k < 4; k++) {
      const x = kar(1350 + k * 120, 860 + k * 90, gecis(t, 53.4 + k * 0.2, 56.0));
      siluet(ctx, x, ZYT.zemin + 30, 0.95 - k * 0.05);
      mesale(ctx, x - 70, ZYT.zemin - 230, 0.8, t, k);
    }
    if (yuksel > 0.01) { zerreler(ctx, 550, 1350, 110, 1100, t, yuksel * (1 - gecis(t, 57.4, 57.72)), 18, 0.35); huzme(ctx, 550, -400, 550, 1300, 30, 90, 0.45 * Math.sin(yuksel * Math.PI)); }
  }, function (ctx, t) {
    rozet(ctx, 540, 330, 'ŞEHİT', '#7a6a9a', belir(t, 56.95), 0, 1);
  }),
  // S15 — Halep (akşamüstü): "Türbesi Halep'tedir."
  cekim(57.72, 59.3, KD(540, 1060, 960, 1.0, 0.04), function (ctx, t) {
    halep(ctx, t);
  }, function (ctx, t) {
    kart(ctx, 540, 330, 520, 150, '#8a6a70', 'HALEP', 'türbesi', belir(t, 58.2), 0);
  }),
];
