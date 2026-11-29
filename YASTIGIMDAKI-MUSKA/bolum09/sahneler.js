// YASTIĞIMDAKİ MUSKA — 9. Bölüm: "Kaynananın Oyunu"
'use strict';

const yrep = id => ZAMAN.replikler.find(r => r.id === id);

// ───────────── bölüme özel yardımcılar ─────────────
const PIJAMA = '#c3b1dc';
function HT3(g, T, o) { return HT(g, T, Object.assign({ bilezikSay: 3 }, o)); }
const GH = (g, T, o) => karakter(g, GENC_HATICE, Object.assign({ t: T, T, konus: 0 }, o));
const EMRE_BOS = { gozAcik: .85, kirpma: false, bebek: .3, donuk: true, gulum: 0, kas: 'normal' };
function geceKatman(g, a = .62) { g.fillStyle = `rgba(10,12,30,${a})`; g.fillRect(-PAY, -PAY, W + PAY * 2, H + PAY * 2); }
function antreGece(g) { antreDuvar(g); antreKapi(g, 0); geceKatman(g, .6); }
function odaGece(g) { yatakOdasi(g, true); geceKatman(g, .35); }
function odaKapiGece(g) { g.fillStyle = '#4a3a3e'; g.fillRect(-PAY, -PAY, W + PAY * 2, H + PAY * 2); rr(g, 270, 250, 540, 1500, 6); dol(g, '#4a3424'); cizgi(g); g.fillStyle = '#0d0a0c'; g.fillRect(300, 280, 480, 1470); g.fillStyle = '#3a2a22'; g.fillRect(-PAY, 1750, W + PAY * 2, H); }
function nazliEli(g, hx, hy, aci = -.6, renk = NAZLI.kolRenk) {
  g.beginPath(); g.moveTo(hx - 30, hy + 20); g.lineTo(-PAY - 100, hy + 300); g.lineCap = 'round'; g.lineWidth = 120 + LW * 2; g.strokeStyle = OUT; g.stroke(); g.lineWidth = 120; g.strokeStyle = renk; g.stroke();
  elMitt(g, hx, hy, 2.4, aci, NAZLI.ten);
}
function ikiEl(g, kx, ky, s = 1, renk = NAZLI.kolRenk) {
  for (const yon of [-1, 1]) {
    const hx = kx + yon * 58 * s, hy = ky + 34 * s;
    g.beginPath(); g.moveTo(hx, hy + 8 * s); g.lineTo(hx + yon * 230 * s, hy + 700 * s); g.lineCap = 'round';
    g.lineWidth = 62 * s + LW * 2; g.strokeStyle = OUT; g.stroke(); g.lineWidth = 62 * s; g.strokeStyle = renk; g.stroke();
    elMitt(g, hx, hy, 1.45 * s, yon < 0 ? -.35 : .35, NAZLI.ten, yon < 0 ? 1 : -1);
  }
}
function kirmiziDugum(g, x, y, s, a = 1) {
  isikHalesi(g, x, y, 220 * s, '255,30,30', .6 * a); g.save(); g.globalAlpha = a; g.translate(x, y); g.scale(s, s);
  g.beginPath(); g.moveTo(-60, 6); g.quadraticCurveTo(-30, -8, -16, 0); g.moveTo(16, 0); g.quadraticCurveTo(36, 10, 64, -4); cizgi(g, 5, '#7a1218');
  el(g, 0, 0, 18, 14); dol(g, '#d0303a'); cizgi(g, 3, '#3a0508'); g.beginPath(); g.moveTo(-12, -5); g.quadraticCurveTo(0, 7, 12, -5); cizgi(g, 3, '#ff6060'); g.restore();
}
function nazliBilegi(g, hx, hy, dugum) { // pijama kolu sıvalı; bilekte beliren kırmızı düğüm
  const mx = hx - 420, my = hy + 380, cizgiKol = (x0, y0, x1, y1, w, renk) => { g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.lineCap = 'round'; g.lineWidth = w + LW * 2; g.strokeStyle = OUT; g.stroke(); g.lineWidth = w; g.strokeStyle = renk; g.stroke(); };
  cizgiKol(mx, my, hx - 20, hy + 20, 100, NAZLI.ten[0]);
  cizgiKol(-PAY - 100, my + 560, mx, my, 170, PIJAMA);
  elMitt(g, hx, hy, 4.2, .75, NAZLI.ten);
  if (dugum > 0) {
    const kx = lerp(mx, hx, .72), ky = lerp(my, hy, .72), a = Math.atan2(hy - my, hx - mx);
    g.save(); g.globalAlpha = dugum; g.translate(kx, ky); g.rotate(a);
    el(g, 0, 0, 14, 54); g.lineWidth = 9; g.strokeStyle = '#d0303a'; g.stroke(); g.lineWidth = 3; g.strokeStyle = '#3a0508'; g.stroke();
    el(g, 0, -50, 16, 14); dol(g, '#b01f28'); cizgi(g, 3, '#3a0508');
    g.restore(); isikHalesi(g, kx, ky, 300, '255,40,40', .5 * dugum);
  }
}
function tarak(g, x, y, s, aci = 0, sac = 1) { // Hatice'nin kaynanasından kalma tahta tarak, gri saçlar
  g.save(); g.translate(x, y); g.rotate(aci); g.scale(s, s); tahtaTarak(g);
  if (sac > 0) { g.globalAlpha = sac; for (let i = 0; i < 9; i++) sacTeli(g, -70 + i * 17, 30 + hash(i) * 10, 70 + hash(i + 2) * 40, Math.PI / 2 + (hash(i + 3) - .5) * .8, (hash(i + 4) - .5) * 1.2, i % 2 ? '#d2ccc6' : '#a29c96', 2); }
  g.restore();
}
function mendil(g, x, y, s, kat) {
  g.save(); g.translate(x, y); g.scale(s, s); g.rotate(-.15);
  const w = lerp(220, 90, kat), h = lerp(220, 70, kat);
  rr(g, -w / 2, -h / 2, w, h, 8); dol(g, '#f4f0e8'); cizgi(g, 4);
  g.globalAlpha = .6; rr(g, -w / 2 + 12, -h / 2 + 12, w - 24, h - 24, 4); cizgi(g, 2, '#6a7a9a'); g.globalAlpha = 1;
  if (kat < .6) { g.globalAlpha = 1 - kat / .6; for (let i = 0; i < 4; i++) sacTeli(g, -60, -20 + i * 8, 150, .2, .6, i % 2 ? '#d2ccc6' : '#a29c96', 2.5); g.globalAlpha = 1; }
  g.restore();
}
function caydanlik(g, x, y, s) {
  g.save(); g.translate(x, y); g.scale(s, s);
  rr(g, -80, -40, 160, 130, 40); dol(g, '#c9cdd1'); cizgi(g, 4); g.beginPath(); g.moveTo(80, 0); g.quadraticCurveTo(140, 10, 150, -40); cizgi(g, 14, OUT); g.beginPath(); g.moveTo(80, 0); g.quadraticCurveTo(140, 10, 150, -40); cizgi(g, 8, '#c9cdd1');
  rr(g, -60, -110, 120, 80, 30); dol(g, '#dde1e4'); cizgi(g, 4); el(g, 0, -116, 16, 10); dol(g, '#2a2626');
  g.beginPath(); g.moveTo(-70, -30); g.quadraticCurveTo(0, -170, 70, -30); cizgi(g, 6, '#2a2626');
  g.restore();
}
function kahvaltiMasasi(g) {
  yemekMasasi(g, 1240);
  for (const [x, y] of [[230, 1330], [540, 1345], [850, 1330]]) { el(g, x, y, 120, 50); dol(g, '#fbfaf6'); cizgi(g, 4); el(g, x - 30, y - 6, 34, 18); dol(g, '#f3e7a8'); cizgi(g, 2.5); for (let k = 0; k < 4; k++) { el(g, x + 30 + k * 14, y + (k % 2) * 8, 8, 10); dol(g, '#2a2420'); } el(g, x + 10, y + 18, 22, 10); dol(g, '#c8452e'); }
  cayBardagi(g, 360, 1290, .7); cayBardagi(g, 700, 1290, .7); cayBardagi(g, 980, 1300, .7);
}
function baslikKarti9(g, lt, d, T) {
  g.fillStyle = rg(g, W / 2, H * .45, 50, 1200, [[0, '#2a0d10'], [1, '#050203']]); g.fillRect(0, 0, W, H);
  const gir = easeOut(aralik(lt, 0, .8)), cik = aralik(lt, d - .4, d);
  g.save(); g.globalAlpha = gir; tarak(g, 540, 470, 2.4, Math.sin(lt * 2) * .05, 1); g.restore();
  g.save(); g.globalAlpha = gir * (1 - cik) * (.92 + .08 * Math.sin(lt * 37) * (lt < 1 ? 1 : 0));
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = '700 88px "Lora"'; g.fillStyle = '#efe2cc'; g.letterSpacing = '6px'; g.fillText('YASTIĞIMDAKİ', W / 2, 790);
  g.font = '700 190px "Lora"'; g.lineWidth = 10; g.strokeStyle = '#1a0507'; g.strokeText('MUSKA', W / 2, 940); g.fillStyle = '#c0262f'; g.fillText('MUSKA', W / 2, 940);
  g.letterSpacing = '10px'; g.font = '700 40px "Lora"'; g.fillStyle = '#c9a98a'; g.fillText('9. BÖLÜM', W / 2, 1150);
  g.letterSpacing = '0px'; g.font = 'italic 600 62px "Lora"'; g.fillStyle = '#efe2cc'; g.fillText('Kaynananın Oyunu', W / 2, 1240);
  g.restore();
}
function soruKarti9(g, lt, d, T) {
  g.fillStyle = rg(g, W / 2, H * .45, 50, 1200, [[0, '#2a0d10'], [1, '#050203']]); g.fillRect(0, 0, W, H);
  const gir = easeOut(aralik(lt, 0, .6));
  g.save(); g.globalAlpha = gir;
  HT3(g, T, { x: W / 2, y: 600, s: 1.7, konus: 0, gozAcik: .8, kirpma: false, bebek: .55, gulum: .35, kas: 'normal', bak: [0, .1],
    kollar: { sag: { el: [90, 200], on: true } }, enUst: g => { tarak(g, 90, 160, .9, -.3, 1); elMitt(g, 90, 200, 1, -.4, HATICE.ten, -1); } });
  g.restore();
  g.fillStyle = dg(g, 0, 850, 0, 1100, [[0, 'rgba(5,2,3,0)'], [1, 'rgba(5,2,3,.96)']]); g.fillRect(0, 850, W, 1070);
  g.save(); g.globalAlpha = gir; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = '700 72px "Lora"'; g.lineWidth = 12; g.strokeStyle = '#1a0507'; g.lineJoin = 'round';
  for (const [s, y] of [['Sizce Nazlı', 1150], ['bu düğümden', 1242], ['nasıl kurtulur?', 1334]]) { g.strokeText(s, W / 2, y); g.fillStyle = '#f5ead8'; g.fillText(s, W / 2, y); }
  g.font = 'italic 600 46px "Lora"'; g.fillStyle = '#d9b9a0'; g.fillText('Cevabını yorumlara yaz', W / 2, 1460);
  const oy = 1550 + Math.sin(lt * 5) * 14; g.beginPath(); g.moveTo(W / 2 - 34, oy); g.lineTo(W / 2, oy + 40); g.lineTo(W / 2 + 34, oy); cizgi(g, 10, '#c0262f');
  g.font = '700 38px "Lora"'; g.letterSpacing = '4px'; g.fillStyle = '#8a6a60'; g.fillText('SONRAKİ BÖLÜM: MEZARDAKİ KAYNANA', W / 2, 1710);
  g.restore();
}
const IP_N = 26;

// ───────────── ÇEKİMLER ─────────────
const CEKIM = {
  // ═════ SAHNE 1 · KAPIDAKİ ÇANTA ═════
  A1: { renk: 'gece', vinyet: .7, giris: .15, kam: KAM(600, 900, 1.0, 1.08),
    ciz(g, lt, d, T) {
      arka(g, 'antreGece', antreGece);
      kapiZinciri(g, 700, 860, Math.sin(lt * 3.6) * .3 * Math.exp(-lt * .3), .9);
      N(g, T, { x: 360, y: 830, s: 1.1, kiyafet: 'pijama', kas: 'endise', gozAcik: 1.0, bebek: .6, kirpma: false, bak: [.8, 0], don: .4, gulum: -.2, konus: 0,
        kollar: { sol: { el: [-120, 330] } }, kolSonrasi: g => canta(g, -120, 400, .55) });
      HT3(g, T, { x: 830, y: 800, s: 1.35, gozAcik: .78, kirpma: false, bebek: .6, kas: 'kizgin', gulum: .05, bak: [-.8, .05], don: -.4 });
      isikHalesi(g, 860, 700, 500, '255,200,140', .18, T); karanlik(g, 620, 900, 500, 1300, .45, T);
    } },
  A2: { renk: 'gece', vinyet: .7, kam: KAM(540, 790, 1.0, 1.08),
    ciz(g, lt, d, T) {
      arka(g, 'antreGece', antreGece, { olcek: 1.45, merkez: [400, 800], blur: 3 });
      N(g, T, { x: 540, y: 790, s: 2.05, kiyafet: 'pijama', kas: 'kizgin', gozAcik: .95, bebek: .65, bak: [.55, 0], gulum: -.25, yas: .3 });
    } },
  A3: { renk: 'gece', vinyet: .72, kam: KAM(540, 800, 1.0, 1.1),
    ciz(g, lt, d, T) {
      arka(g, 'antreGece', antreGece, { olcek: 1.45, merkez: [760, 800], blur: 3 });
      HT3(g, T, { x: 540, y: 800, s: 2.15, gozAcik: .75, kirpma: false, bebek: .6, kas: 'normal', gulum: .05, bak: [-.5, 0] });
      karanlik(g, 540, 900, 450, 1300, .4, T);
    } },
  A4: { renk: 'gece', vinyet: .72, kam: KAM(560, 980, 1.0, 1.1),
    ciz(g, lt, d, T) {
      arka(g, 'antreGece', antreGece, { olcek: 1.25, merkez: [480, 900], blur: 2 });
      const don = ease(aralik(lt, .3, 1.0)), dus = aralik(lt, 3.0, 3.35);
      N(g, T, { x: 540, y: 820, s: 1.5, kiyafet: 'pijama', kas: dus > 0 ? 'uzgun' : 'endise', gozAcik: 1.05, bebek: .55, kirpma: false, bak: [lerp(.5, -.9, don), 0], don: lerp(.2, -.3, don), gulum: -.3, konus: 0,
        kollar: { sol: { el: [-140, 340] } }, kolSonrasi: g => { if (dus <= 0) canta(g, -140, 410, .55); } });
      if (dus > 0) canta(g, 540 - 140 * 1.5, lerp(820 + 410 * 1.5, 1640, ease(dus)), .55 * 1.5);
      isikHalesi(g, -60, 700, 500, '255,210,150', .25 + .1 * Math.sin(lt * 9), T);
      karanlik(g, 540, 900, 450, 1300, .4, T);
    } },
  A5: { renk: 'gece', vinyet: .75, kirmiziVinyet: true, kam: KAM(540, 800, 1.04, 1.2),
    ciz(g, lt, d, T) {
      arka(g, 'antreGece', antreGece, { olcek: 1.45, merkez: [760, 800], blur: 3 });
      HT3(g, T, { x: 540, y: 800, s: 2.2, gozAcik: .72, kirpma: false, bebek: .55, kas: 'normal', gulum: .35, bak: [-.3, .05] });
      karanlik(g, 540, 900, 450, 1300, .45, T);
    } },
  T1: { renk: 'normal', vinyet: 0, ekran: true, ciz: baslikKarti9 },

  // ═════ SAHNE 2 · TAHTA TARAK ═════
  B1: { renk: 'normal', giris: .4, vinyet: .45, kam: KAM(560, 820, 1.0, 1.08),
    ciz(g, lt, d, T) {
      arka(g, 'oda', g => yatakOdasi(g, false), { olcek: 1.25, merkez: [600, 700], blur: 2 });
      N(g, T, { x: 520, y: 800, s: 1.75, morluk: .3, kas: 'endise', gozAcik: .85, bebek: .6, bak: [.3, .45], gulum: -.1, konus: 0 });
    } },
  B2: { renk: 'sepya', vinyet: .72, kam: (lt, d) => ({ x: clamp(100 + 1700 / (IP_N + 1) * (aralik(lt, .3, d - .2) * 10 + 1), 300, 780), y: 960, z: 1.8 }),
    ciz(g, lt, d, T) {
      arka(g, 'masaYakin', g => masa(g, -PAY));
      const ad = 1700 / (IP_N + 1), coz = Math.floor(aralik(lt, .3, d - .2) * 10);
      dugumluIp(g, 100, 1800, 960, IP_N, { t: T, sacli: true, cozulmus: Array.from({ length: coz }, (_, i) => i), cozulen: coz, cozulme: (aralik(lt, .3, d - .2) * 10) % 1 });
      ikiEl(g, 100 + ad * (coz + 1), 960, 1);
      karanlik(g, 540, 960, 400, 1000, .4, T);
    } },
  B3: { renk: 'normal', vinyet: .45, kam: KAM(540, 900, 1.0, 1.35, { y1: 1020 }),
    ciz(g, lt, d, T) {
      arka(g, 'banyo', banyoArka);
      rr(g, -PAY, 1100, W + PAY * 2, 60, 8); dol(g, '#f4f1ea'); cizgi(g, 4);
      rr(g, 180, 960, 70, 140, 12); dol(g, '#9fc4d8'); cizgi(g, 3); rr(g, 280, 1000, 50, 100, 10); dol(g, '#f0d58a'); cizgi(g, 3);
      tarak(g, 600, 1060, 1.6, -.08, 1);
      isikHalesi(g, 600, 1040, 360, '255,240,210', .25, T);
    } },
  B4: { renk: 'normal', vinyet: .55, kam: KAM(560, 980, 1.0, 1.08),
    ciz(g, lt, d, T) {
      arka(g, 'banyoYakin', g => { banyoArka(g); rr(g, -PAY, 1180, W + PAY * 2, 80, 8); dol(g, '#f4f1ea'); cizgi(g, 4); }, { olcek: 1.6, merkez: [540, 1000], blur: 3 });
      const cek = ease(aralik(lt, .3, 1.6)), sar = ease(aralik(lt, 1.8, 3.6));
      tarak(g, 640, 1120, 2.6, -.08, 1 - cek);
      if (cek > 0 && sar < 1) mendil(g, lerp(640, 470, cek), lerp(1100, 900, cek), 2.0, sar);
      else if (sar >= 1) mendil(g, 470, 900, 2.0, 1);
      nazliEli(g, lerp(640, 430, cek), lerp(1120, 930, cek), -.6);
    } },
  B4B: { renk: 'sicak', vinyet: .4, kam: KAM(540, 960, 1.0, 1.05),
    ciz(g, lt, d, T) {
      arka(g, 'mutfak', mutfakArka);
      N(g, T, { x: 220, y: 810, s: 1.1, don: .35, bak: [.75, .1], gulum: -.05, kas: 'endise', gozAcik: .85, konus: 0 });
      EM(g, T, Object.assign({ x: 860, y: 800, s: 1.1, don: -.2, bak: [0, .2] }, EMRE_BOS));
      HT3(g, T, { x: 600, y: 740, s: 1.15, gulum: .4, gozAcik: .6, kas: 'mutlu', bak: [.5, .2], don: .2,
        kollar: { sag: { el: [170, 330], on: true } }, kolSonrasi: g => { caydanlik(g, 230, 330, .55); elMitt(g, 170, 330, 1, 1.2, HATICE.ten); } });
      kahvaltiMasasi(g);
    } },
  B5: { renk: 'sicak', vinyet: .4, kam: KAM(560, 800, 1.0, 1.08),
    ciz(g, lt, d, T) { arka(g, 'mutfak', mutfakArka, { olcek: 1.45, merkez: [600, 700], blur: 3 }); HT3(g, T, { x: 560, y: 800, s: 2.1, gulum: .4, gozAcik: .62, kas: 'mutlu', bak: [-.5, .1] }); } },
  B6: { renk: 'sicak', vinyet: .4, kam: KAM(540, 790, 1.0, 1.06),
    ciz(g, lt, d, T) { arka(g, 'mutfak', mutfakArka, { olcek: 1.45, merkez: [450, 700], blur: 3 }); N(g, T, { x: 540, y: 790, s: 2.05, morluk: .3, kas: 'uzgun', gulum: .05, bak: [.5, .1], gozAcik: .7 }); } },
  B7: { renk: ['sicak', 'korku', 'ilerle'], vinyet: [.4, .65], kam: KAM(540, 800, 1.0, 1.2),
    ciz(g, lt, d, T) {
      arka(g, 'mutfak', mutfakArka, { olcek: 1.45, merkez: [600, 700], blur: 3 });
      const don = ease(aralik(lt, 2.0, 3.0));
      HT3(g, T, { x: 540, y: 800, s: 2.15, gulum: lerp(.45, .3, don), gozAcik: lerp(.6, .8, don), kirpma: don < .5, bebek: lerp(1, .55, don), kas: don > .5 ? 'normal' : 'mutlu', bak: [lerp(-.5, 0, don), .05] });
    } },

  // ═════ SAHNE 3 · ÖLÜNÜN SAÇI ═════
  C1: { renk: 'gece', giris: .4, vinyet: .72, kam: KAM(540, 960, 1.0, 1.12),
    ciz(g, lt, d, T) {
      arka(g, 'masaYakin', g => masa(g, -PAY));
      muskaKagit(g, 380, 760, .55, 1, T);
      dugumluIp(g, -100, 1180, 1180, 14, { t: T, sacli: true });
      const gel = ease(aralik(lt, 2.4, 3.6));
      if (gel > 0) mendil(g, lerp(-80, 700, gel), lerp(1400, 1150, gel), 1.4, 1 - gel * .8);
      nazliEli(g, lerp(-100, 640, gel), lerp(1450, 1180, gel), -.5, PIJAMA);
      isikHalesi(g, 540, 1180, 600, '255,40,40', .35, T); karanlik(g, 540, 1000, 400, 1200, .5, T);
    } },
  C2: { renk: 'gece', vinyet: .72, kam: (lt, d) => ({ x: clamp(100 + 1700 / (IP_N + 1) * (aralik(lt, .4, d - .3) * 9 + 1), 300, 780), y: 960, z: 1.8 }),
    ciz(g, lt, d, T) {
      arka(g, 'masaYakin', g => masa(g, -PAY));
      const ad = 1700 / (IP_N + 1), p = aralik(lt, .4, d - .3) * 9, coz = Math.floor(p);
      dugumluIp(g, 100, 1800, 960, IP_N, { t: T, sacli: true, cozulmus: Array.from({ length: coz }, (_, i) => i), cozulen: coz, cozulme: p % 1 });
      const kx = 100 + ad * (coz + 1);
      ikiEl(g, kx, 960, 1, PIJAMA);
      isikHalesi(g, kx + 200, 960, 500, '255,40,40', lerp(.45, .12, aralik(lt, 0, d)), T); karanlik(g, kx, 960, 320, 900, .45, T);
    } },
  C3: { renk: ['gece', 'korku', .4], vinyet: .78, kam: KAM(540, 900, 1.0, 1.08),
    ciz(g, lt, d, T) {
      arka(g, 'odaKapiGece', odaKapiGece);
      HT3(g, T, { x: 540, y: 640, s: 1.28, kirpma: false, gozAcik: .8, bebek: .55, bak: [-.2, .35], gulum: .3, kas: 'normal' });
      isikHalesi(g, 540, 900, 500, '255,60,40', .2, T); karanlik(g, 540, 1000, 300, 1100, .65, T);
    } },
  C4: { renk: ['gece', 'korku', .3], vinyet: .72, kam: (lt, d) => ({ x: 540, y: 790, z: lt < .25 ? 1.0 + lt * .6 : 1.15 }),
    ciz(g, lt, d, T) { arka(g, 'odaGece', odaGece, { olcek: 1.45, merkez: [540, 700], blur: 3 }); N(g, T, { x: 540, y: 790, s: 2.05, kiyafet: 'pijama', kas: 'saskin', gozAcik: 1.1, bebek: .5, kirpma: false, bak: [-.4, 0], gulum: -.3 }); karanlik(g, 540, 800, 380, 1250, .5, T); } },
  C5: { renk: ['gece', 'korku', .4], vinyet: .75, kam: KAM(540, 800, 1.0, 1.12),
    ciz(g, lt, d, T) { arka(g, 'odaGece', odaGece, { olcek: 1.45, merkez: [300, 700], blur: 3 }); HT3(g, T, { x: 540, y: 800, s: 2.15, gozAcik: .78, kirpma: false, bebek: .55, kas: 'normal', gulum: .2, bak: [.4, 0] }); karanlik(g, 540, 800, 400, 1300, .5, T); } },
  C6: { renk: ['gece', 'korku', .4], vinyet: .75, kirmiziVinyet: true, kam: KAM(560, 860, 1.0, 1.1),
    ciz(g, lt, d, T) {
      arka(g, 'odaGece', odaGece, { olcek: 1.3, merkez: [300, 700], blur: 3 });
      HT3(g, T, { x: 560, y: 760, s: 1.6, gozAcik: .8, kirpma: false, bebek: .55, kas: 'normal', gulum: .2, bak: [.3, 0],
        kollar: { sag: { el: [120, 210], on: true } }, enUst: g => { tarak(g, 120, 170, .9, -.3, 1); elMitt(g, 120, 210, 1, -.4, HATICE.ten, -1); } });
      karanlik(g, 560, 860, 400, 1300, .5, T);
    } },
  C7: { renk: ['normal', 'korku', .3], vinyet: .7, kam: KAM(600, 900, 1.6, 1.8),
    ciz(g, lt, d, T) {
      g.fillStyle = '#1a1220'; g.fillRect(-PAY, -PAY, W + PAY * 2, H + PAY * 2);
      const cik = ease(aralik(lt, 1.0, 2.6));
      nazliBilegi(g, 720 + Math.sin(lt * 18) * 3 * cik, 820, cik);
      karanlik(g, 560, 960, 400, 1100, .35, T);
    } },
  C8: { renk: ['gece', 'korku', .4], vinyet: .72, kam: (lt, d) => ({ x: 540 + gurultu(lt * 25, 4) * 4, y: 790, z: 1.06 }),
    ciz(g, lt, d, T) { arka(g, 'odaGece', odaGece, { olcek: 1.45, merkez: [540, 700], blur: 3 }); N(g, T, { x: 540, y: 790, s: 2.05, kiyafet: 'pijama', kas: 'kizgin', gozAcik: 1.0, bebek: .6, bak: [-.4, 0], gulum: -.35, yas: .8 }); karanlik(g, 540, 800, 380, 1250, .5, T); } },
  C9: { renk: ['gece', 'korku', .4], vinyet: .75, kam: KAM(540, 800, 1.0, 1.08),
    ciz(g, lt, d, T) { arka(g, 'odaGece', odaGece, { olcek: 1.45, merkez: [300, 700], blur: 3 }); HT3(g, T, { x: 540, y: 800, s: 2.15, gozAcik: .7, kirpma: false, bebek: .55, kas: 'normal', gulum: .3, bak: [.4, .05] }); karanlik(g, 540, 800, 400, 1300, .5, T); } },
  C10: { renk: ['gece', 'korku', .4], vinyet: .72, kam: KAM(540, 900, 1.0, 1.08),
    ciz(g, lt, d, T) { arka(g, 'odaGece', odaGece, { olcek: 1.3, merkez: [540, 900], blur: 3 }); N(g, T, { x: 540, y: 980, s: 1.9, kiyafet: 'pijama', kas: 'uzgun', gozAcik: .95, bak: [-.3, -.2], gulum: -.4, yas: 1, yasDamla: aralik(lt, 0, d), egim: .05 }); karanlik(g, 540, 900, 380, 1250, .5, T); } },
  C11: { renk: 'sepya', vinyet: .75, kam: KAM(540, 820, 1.0, 1.12),
    ciz(g, lt, d, T) {
      arka(g, 'banyo', banyoArka, { olcek: 1.4, merkez: [540, 800], blur: 3 });
      GH(g, T, { x: 540, y: 800, s: 2.0, gozAcik: .9, kirpma: false, bebek: .6, kas: 'endise', gulum: -.1, bak: [.3, .4],
        kollar: { sag: { el: [100, 230], on: true } }, enUst: g => { tarak(g, 100, 190, .9, -.2, 1); elMitt(g, 100, 230, 1, -.4, GENC_HATICE.ten, -1); } });
    } },
  C11B: { renk: ['gece', 'korku', .3], vinyet: .72, kam: KAM(540, 790, 1.0, 1.1),
    ciz(g, lt, d, T) { arka(g, 'odaGece', odaGece, { olcek: 1.45, merkez: [540, 700], blur: 3 }); N(g, T, { x: 540, y: 790, s: 2.05, kiyafet: 'pijama', kas: 'uzgun', gozAcik: .85, bak: [0, .3], gulum: -.3, yas: 1, yasDamla: aralik(lt, 0, d), konus: 0 }); karanlik(g, 540, 800, 380, 1250, .5, T); } },
  C12: { renk: ['gece', 'korku', .5], vinyet: .78, kam: KAM(540, 900, 1.0, 1.06),
    ciz(g, lt, d, T) {
      arka(g, 'odaKapiGece', odaKapiGece);
      const gir = ease(aralik(lt, 0, 1.0));
      EM(g, T, Object.assign({ x: 540, y: lerp(660, 640, gir), s: lerp(1.2, 1.28, gir), bak: [0, .3] }, EMRE_BOS));
      karanlik(g, 540, 1000, 300, 1100, .62, T);
    } },
  C13: { renk: ['gece', 'korku', .5], vinyet: .75, kam: KAM(560, 880, 1.0, 1.06),
    ciz(g, lt, d, T) {
      arka(g, 'odaGece', odaGece, { olcek: 1.2, merkez: [540, 800], blur: 2 });
      EM(g, T, Object.assign({ x: 320, y: 780, s: 1.3, don: .2, bak: [.3, 0] }, EMRE_BOS));
      HT3(g, T, { x: 760, y: 770, s: 1.4, gozAcik: .7, kas: 'mutlu', gulum: .35, bak: [-.7, 0], don: -.35 });
      karanlik(g, 560, 900, 350, 1200, .55, T);
    } },
  C14: { renk: 'korku', vinyet: .82, kirmiziVinyet: true, kam: KAM(540, 820, 1.05, 1.32),
    ciz(g, lt, d, T) { arka(g, 'odaGece', odaGece, { olcek: 1.45, merkez: [300, 700], blur: 3 }); HT3(g, T, { x: 540, y: 820, s: 2.5, gozAcik: .78, kirpma: false, bebek: .5, kas: 'normal', gulum: .35, bak: [0, 0] }); karanlik(g, 540, 820, 400, 1300, .5, T); } },
  D1: { renk: 'normal', vinyet: 0, ekran: true,
    ciz(g, lt, d, T) { g.fillStyle = '#000'; g.fillRect(0, 0, W, H); if (lt > .03 && lt < .16) { g.fillStyle = 'rgba(150,10,20,.45)'; g.fillRect(0, 0, W, H); } } },
  D2: { renk: 'normal', vinyet: 0, ekran: true, ciz: soruKarti9 },
};
