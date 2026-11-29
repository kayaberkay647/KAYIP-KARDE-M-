// YASTIĞIMDAKİ MUSKA — 11. Bölüm: "Emre Uyanıyor"
'use strict';

const yrep = id => ZAMAN.replikler.find(r => r.id === id);

// ───────────── bölüme özel yardımcılar ─────────────
function HT3(g, T, o) { return HT(g, T, Object.assign({ bilezikSay: 3 }, o)); }
const EMRE_BOS = { gozAcik: .85, kirpma: false, bebek: .3, donuk: true, gulum: 0, kas: 'normal' };
const geceK = a => g => { g.fillStyle = `rgba(10,12,30,${a})`; g.fillRect(-PAY, -PAY, W + PAY * 2, H + PAY * 2); };
function odaSafak(g) { yatakOdasi(g, true); g.fillStyle = 'rgba(60,80,130,.25)'; g.fillRect(-PAY, -PAY, W + PAY * 2, H + PAY * 2); }
function odaSabah(g) { yatakOdasi(g, false); }
function mutfakSafak(g) { mutfakArka(g); geceK(.5)(g); }
function mutfakGece(g) { mutfakArka(g); geceK(.65)(g); }
const KIRMIZI_YASTIK = T => ({ t: T, gulX: 150, gulY: 70, dikis: { x: -90, y0: -90, y1: 90 } });
function emreYatakta(g, T, o, oda = 'odaSafak', odaFn = odaSafak, yastikVar = true) {
  if (yastikVar) yastik(g, o.x, o.y - 40, 520, 300, KIRMIZI_YASTIK(T)); else yastik(g, o.x, o.y - 40, 520, 300, { t: T, gulX: 1e4 });
  EM(g, T, Object.assign({ x: o.x, y: o.y, s: o.s, kollar: { sol: { gizli: true }, sag: { gizli: true } } }, o.em));
  arka(g, 'yatakOn_' + oda, g => yatakOn(g, oda !== 'odaSabah'));
}
function haticeBilegi(g, hx, hy, say, sx = 1320, sy = 620) {
  g.save(); g.translate(sx, sy); g.scale(2.6, 2.6);
  const [ex, ey, a] = kol(g, [0, 0], [(hx - sx) / 2.6, (hy - sy) / 2.6], { renk: HATICE.kolRenk, ten: HATICE.ten, bilezik: say > 0, bilezikSay: say, kalin: 46, mansetRenk: HATICE.manset, basparmak: -1 });
  g.translate(ex, ey); g.rotate(a - Math.PI / 2); el(g, 0, -44, 30, 7); g.lineWidth = 5; g.strokeStyle = '#d0303a'; g.stroke(); el(g, 22, -44, 8, 7); dol(g, '#b01f28'); cizgi(g, 2, '#3a0508');
  g.restore();
}
function soba(g, x, y, s, t, o = {}) {
  g.save(); g.translate(x, y); g.scale(s, s);
  rr(g, -40, -900, 80, 600, 10); dol(g, '#2a2626'); cizgi(g, 5, '#0d0b0b');
  rr(g, -220, -320, 440, 520, 30); g.fillStyle = dg(g, -220, 0, 220, 0, [[0, '#3a3434'], [.5, '#5a5252'], [1, '#2a2626']]); g.fill(); cizgi(g, 6, '#0d0b0b');
  rr(g, -150, -200, 300, 230, 16); dol(g, '#120806'); cizgi(g, 5, '#0d0b0b');
  g.save(); g.beginPath(); g.roundRect(-150, -200, 300, 230, 16); g.clip();
  if (o.yastik) { g.save(); g.translate(0, -40); g.scale(.36, .36); yastik(g, 0, 0, 500, 300, Object.assign(KIRMIZI_YASTIK(t), { renk: '#d9cfc0', golge: '#5a4a3a' })); g.restore(); }
  const guc = o.guc ?? 1;
  for (let i = 0; i < 7; i++) { const fx = -110 + i * 36, h = (90 + gurultu(t * 4 + i, i) * 40 + 40) * guc; g.beginPath(); g.moveTo(fx - 26, 30); g.quadraticCurveTo(fx - 10, 30 - h * .6, fx + gurultu(t * 3, i) * 10, 30 - h); g.quadraticCurveTo(fx + 12, 30 - h * .6, fx + 26, 30); g.closePath(); g.fillStyle = i % 2 ? 'rgba(255,140,40,.9)' : 'rgba(255,200,80,.85)'; g.fill(); }
  g.restore();
  rr(g, -180, 200, 40, 60, 6); dol(g, '#1a1616'); rr(g, 140, 200, 40, 60, 6); dol(g, '#1a1616');
  g.restore();
  isikHalesi(g, x, y - 80 * s, 500 * s, '255,150,60', .5 * guc, t);
}
function kaynanaPortresi(g, x, y, s) {
  g.save(); g.translate(x, y); g.scale(s, s);
  rr(g, -220, -300, 440, 560, 10); dol(g, '#3a2414'); cizgi(g, 8); rr(g, -186, -266, 372, 492, 6); dol(g, '#9a8a6e');
  el(g, 0, -60, 90, 100); dol(g, '#c9b38e'); el(g, 0, -160, 60, 40); dol(g, '#6a6258'); el(g, 0, -110, 96, 60); dol(g, '#7a7268');
  for (const k of [-1, 1]) { el(g, k * 34, -60, 12, 6); dol(g, '#3a2a1a'); }
  g.beginPath(); g.moveTo(-26, 0); g.quadraticCurveTo(0, -8, 26, 0); cizgi(g, 5, '#3a2a1a');
  poly(g, [[-150, 60], [150, 60], [186, 226], [-186, 226]]); dol(g, '#3a3030');
  poly(g, [[110, -300], [220, -300], [220, -190]]); dol(g, '#0a0606'); g.beginPath(); g.moveTo(110, -300); g.lineTo(220, -190); cizgi(g, 18, '#0a0606');
  g.restore();
}
function sarilma(g, T, solK, solO, ex = {}) { // Emre sağda, solda sarıldığı kişi (Ep7 kucaklaşma kurgusu)
  g.save(); g.translate(700 - 108 * 1.3, 690 + 152 * 1.3); g.scale(1.3, 1.3); kol(g, [0, 0], [(318 - 559) / 1.3, (975 - 888) / 1.3], { renk: EMRE.kolRenk, ten: EMRE.ten, bukum: -1, kalin: 48, mansetRenk: EMRE.manset, basparmak: 1 }); g.restore();
  EM(g, T, Object.assign({ x: 700, y: 690, s: 1.3, don: -.35, bak: [-.75, .35], gulum: .2, kas: 'uzgun', egim: -.05, gozAcik: .6, kollar: { sol: { gizli: true }, sag: { gizli: true } } }, ex));
  solK(g, T, Object.assign({ x: 430, y: 770, s: 1.3, don: .35, bak: [.7, -.25], egim: .04, kollar: { sag: { el: [118, 410] }, sol: { el: [-125, 415] } } }, solO));
  g.save(); g.translate(322, 968); g.scale(1.3, 1.3); g.rotate(.9); el(g, 0, 0, 23, 27); dol(g, EMRE.ten[0]); cizgi(g); g.restore();
}
function baslikKarti11(g, lt, d, T) {
  g.fillStyle = rg(g, W / 2, H * .45, 50, 1200, [[0, '#2a0d10'], [1, '#050203']]); g.fillRect(0, 0, W, H);
  const gir = easeOut(aralik(lt, 0, .8)), cik = aralik(lt, d - .4, d);
  g.save(); g.globalAlpha = gir; soba(g, 540, 640, .7, T, { yastik: true }); g.restore();
  g.save(); g.globalAlpha = gir * (1 - cik) * (.92 + .08 * Math.sin(lt * 37) * (lt < 1 ? 1 : 0));
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = '700 88px "Lora"'; g.fillStyle = '#efe2cc'; g.letterSpacing = '6px'; g.fillText('YASTIĞIMDAKİ', W / 2, 790);
  g.font = '700 190px "Lora"'; g.lineWidth = 10; g.strokeStyle = '#1a0507'; g.strokeText('MUSKA', W / 2, 940); g.fillStyle = '#c0262f'; g.fillText('MUSKA', W / 2, 940);
  g.letterSpacing = '10px'; g.font = '700 40px "Lora"'; g.fillStyle = '#c9a98a'; g.fillText('11. BÖLÜM', W / 2, 1150);
  g.letterSpacing = '0px'; g.font = 'italic 600 62px "Lora"'; g.fillStyle = '#efe2cc'; g.fillText('Emre Uyanıyor', W / 2, 1240);
  g.restore();
}
function soruKarti11(g, lt, d, T) {
  g.fillStyle = rg(g, W / 2, H * .45, 50, 1200, [[0, '#2a0d10'], [1, '#050203']]); g.fillRect(0, 0, W, H);
  const gir = easeOut(aralik(lt, 0, .6));
  g.save(); g.globalAlpha = gir;
  HT3(g, T, { x: W / 2, y: 600, s: 1.7, konus: 0, gozAcik: .78, kirpma: false, bebek: .55, gulum: .35, kas: 'normal', bak: [0, .1],
    kollar: { sag: { el: [90, 200], on: true } }, enUst: g => { sacTeli(g, 90, 160, 160, Math.PI / 2 + .2, .4, EMRE.sac[0], 3.5); elMitt(g, 90, 175, 1, Math.PI + .2, HATICE.ten, -1); } });
  g.restore();
  g.fillStyle = dg(g, 0, 850, 0, 1100, [[0, 'rgba(5,2,3,0)'], [1, 'rgba(5,2,3,.96)']]); g.fillRect(0, 850, W, 1070);
  g.save(); g.globalAlpha = gir; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = '700 72px "Lora"'; g.lineWidth = 12; g.strokeStyle = '#1a0507'; g.lineJoin = 'round';
  for (const [s, y] of [['Sizce Emre', 1150], ['annesinin oyununu', 1242], ['fark edecek mi?', 1334]]) { g.strokeText(s, W / 2, y); g.fillStyle = '#f5ead8'; g.fillText(s, W / 2, y); }
  g.font = 'italic 600 46px "Lora"'; g.fillStyle = '#d9b9a0'; g.fillText('Cevabını yorumlara yaz', W / 2, 1460);
  const oy = 1550 + Math.sin(lt * 5) * 14; g.beginPath(); g.moveTo(W / 2 - 34, oy); g.lineTo(W / 2, oy + 40); g.lineTo(W / 2 + 34, oy); cizgi(g, 10, '#c0262f');
  g.font = '700 38px "Lora"'; g.letterSpacing = '4px'; g.fillStyle = '#8a6a60'; g.fillText('SONRAKİ BÖLÜM: OĞLUNUN SAÇI', W / 2, 1710);
  g.restore();
}
const safakYakin = (g, mx = 300) => arka(g, 'odaSafak', odaSafak, { olcek: 1.45, merkez: [mx, 700], blur: 3 });
const sabahYakin = (g, mx = 300) => arka(g, 'odaSabah', odaSabah, { olcek: 1.45, merkez: [mx, 700], blur: 3 });
const mutfakYakin = (g, mx = 540) => arka(g, 'mutfak', mutfakArka, { olcek: 1.45, merkez: [mx, 700], blur: 3 });

// ───────────── ÇEKİMLER ─────────────
const CEKIM = {
  // ═════ SAHNE 1 · YASTIK YANIYOR ═════
  A1: { renk: 'gece', vinyet: .7, giris: .15, kam: KAM(560, 860, 1.0, 1.1),
    ciz(g, lt, d, T) {
      arka(g, 'odaSafak', odaSafak);
      const cek = ease(aralik(lt, .2, 1.4));
      emreYatakta(g, T, { x: 700, y: 760, s: 1.1, em: { gozAcik: .05, kirpma: false, kas: 'normal', gulum: 0, bak: [0, 0] } }, 'odaSafak', odaSafak, false);
      N(g, T, { x: 330, y: 800, s: 1.35, kiyafet: 'pijama', morluk: .4, solgun: true, kas: 'kizgin', gozAcik: .95, bebek: .65, bak: [.7, .1], don: .35, gulum: -.2, yas: .6,
        onGovde: g => yastik(g, 0, 330, 330, 210, KIRMIZI_YASTIK(T)), kollar: { sol: { el: [-150, 330], on: true }, sag: { el: [150, 330], on: true } } });
      karanlik(g, 520, 860, 450, 1250, .4 - cek * .05, T);
    } },
  A2: { renk: 'gece', vinyet: .7, kam: KAM(540, 800, 1.0, 1.08),
    ciz(g, lt, d, T) {
      mutfakYakin(g, 300); geceK(.5)(g);
      N(g, T, { x: 540, y: 790, s: 1.8, kiyafet: 'pijama', morluk: .4, solgun: true, kas: 'endise', gozAcik: 1.0, bebek: .6, kirpma: false, bak: [-.6, 0], don: -.2, gulum: -.25, konus: 0,
        onGovde: g => yastik(g, 0, 330, 330, 210, KIRMIZI_YASTIK(T)), kollar: { sol: { el: [-150, 330], on: true }, sag: { el: [150, 330], on: true } } });
      karanlik(g, 540, 900, 450, 1250, .4, T);
    } },
  A3: { renk: ['gece', 'normal', .5], vinyet: .75, kam: KAM(540, 1000, 1.1, 1.35),
    ciz(g, lt, d, T) {
      g.fillStyle = '#1a0e0a'; g.fillRect(-PAY, -PAY, W + PAY * 2, H + PAY * 2);
      soba(g, 540, 1200, 1.8, T, { yastik: true, guc: lerp(.6, 1.3, ease(aralik(lt, .3, 3.0))) });
      karanlik(g, 540, 1000, 500, 1300, .3, T);
    } },
  A4: { renk: ['gece', 'korku', .3], vinyet: .72, kam: (lt, d) => ({ x: 540 + gurultu(lt * 30, 3) * 8 * (1 - aralik(lt, 0, d)), y: 760, z: 1.18 }),
    ciz(g, lt, d, T) {
      arka(g, 'odaSafak', odaSafak);
      emreYatakta(g, T, { x: 540, y: 740, s: 1.25, em: { kas: 'saskin', gozAcik: 1.15, bebek: .5, kirpma: false, gulum: -.3, bak: [-.5, 0], ter: .8 } }, 'odaSafak', odaSafak, false);
      karanlik(g, 540, 800, 420, 1200, .4, T);
    } },
  T1: { renk: 'normal', vinyet: 0, ekran: true, ciz: baslikKarti11 },

  // ═════ SAHNE 2 · UYANIŞ ═════
  B1: { renk: ['gece', 'normal', .5], vinyet: .6, kam: KAM(540, 780, 1.1, 1.2),
    ciz(g, lt, d, T) {
      arka(g, 'odaSafak', odaSafak);
      emreYatakta(g, T, { x: 540, y: 740, s: 1.25, em: { kas: 'endise', gozAcik: .85, bebek: .7, gulum: -.2, bak: [-.45, .05], yas: .4, ter: .4 } }, 'odaSafak', odaSafak, false);
      karanlik(g, 540, 800, 450, 1200, .3, T);
    } },
  B2: { renk: ['gece', 'normal', .5], vinyet: .6, kam: KAM(540, 790, 1.0, 1.08),
    ciz(g, lt, d, T) { safakYakin(g, 300); N(g, T, { x: 540, y: 790, s: 2.05, kiyafet: 'pijama', morluk: .4, kas: 'uzgun', gozAcik: .9, bak: [.45, .1], gulum: .05, yas: 1, yasDamla: aralik(lt, 0, d) }); } },
  B3: { renk: ['gece', 'normal', .5], vinyet: .6, kam: KAM(540, 760, 1.15, 1.25),
    ciz(g, lt, d, T) {
      arka(g, 'odaSafak', odaSafak);
      emreYatakta(g, T, { x: 540, y: 740, s: 1.25, em: { kas: 'uzgun', gozAcik: .75, bebek: .75, gulum: .25, bak: [-.45, .05], yas: 1, yasDamla: aralik(lt, 0, d) } }, 'odaSafak', odaSafak, false);
    } },
  B4: { renk: ['gece', 'sicak', .5], vinyet: .55, kam: KAM(560, 900, 1.0, 1.06),
    ciz(g, lt, d, T) { arka(g, 'odaSafak', odaSafak, { olcek: 1.15, merkez: [540, 800], blur: 1.5 }); sarilma(g, T, N, { kiyafet: 'pijama', gulum: .25, gozAcik: .25, kas: 'uzgun', yas: 1, konus: 0 }, { kiyafet: 'pijama', gozAcik: .3, yas: .8, konus: 0 }); } },
  B4B: { renk: ['gece', 'sicak', .5], vinyet: .55, kam: KAM(560, 860, 1.06, 1.12),
    ciz(g, lt, d, T) { arka(g, 'odaSafak', odaSafak, { olcek: 1.15, merkez: [540, 800], blur: 1.5 }); sarilma(g, T, N, { kiyafet: 'pijama', gulum: .2, gozAcik: .55, kas: 'uzgun', yas: 1 }, { kiyafet: 'pijama', gozAcik: .55, yas: 1 }); } },
  B5: { renk: 'normal', vinyet: .45, kam: KAM(540, 790, 1.0, 1.1),
    ciz(g, lt, d, T) { sabahYakin(g, 700); EM(g, T, { x: 540, y: 790, s: 2.0, kas: 'endise', gozAcik: .75, bebek: .7, gulum: -.2, bak: [.3, .4] }); } },
  B6: { renk: 'normal', vinyet: .45, kam: KAM(540, 790, 1.0, 1.06),
    ciz(g, lt, d, T) { sabahYakin(g, 300); N(g, T, { x: 540, y: 790, s: 2.05, morluk: .3, kas: 'kizgin', gozAcik: .9, bak: [.45, .05], gulum: -.2, yas: .7 }); } },
  B7: { renk: 'normal', vinyet: .45, kam: KAM(540, 790, 1.04, 1.12),
    ciz(g, lt, d, T) { sabahYakin(g, 700); EM(g, T, { x: 540, y: 790, s: 2.0, kas: 'uzgun', gozAcik: .7, bebek: .75, gulum: -.25, bak: [-.4, .1], yas: 1, yasDamla: aralik(lt, 0, d) }); } },
  B8: { renk: 'normal', vinyet: .5, kam: KAM(540, 790, 1.06, 1.2),
    ciz(g, lt, d, T) { sabahYakin(g, 700); EM(g, T, { x: 540, y: 790, s: 2.0, kas: 'kizgin', gozAcik: .9, bebek: .6, gulum: -.2, bak: [.6, 0], yas: .4 }); } },

  // ═════ SAHNE 3 · ANNE VE OĞUL ═════
  C1: { renk: 'sicak', vinyet: .45, kam: KAM(540, 960, 1.0, 1.05),
    ciz(g, lt, d, T) {
      arka(g, 'mutfak', mutfakArka);
      const gir = ease(aralik(lt, 0, 1.0));
      HT3(g, T, { x: 760, y: 780, s: 1.2, gozAcik: .7, kas: 'saskin', gulum: 0, bak: [-.7, 0], don: -.35 });
      EM(g, T, { x: lerp(140, 320, gir), y: 800, s: 1.25, kas: 'kizgin', gozAcik: .85, bak: [.7, 0], don: .35, gulum: -.2 });
      arka(g, 'masa3', g => yemekMasasi(g, 1400));
    } },
  C2: { renk: 'sicak', vinyet: .45, kam: KAM(560, 800, 1.0, 1.1),
    ciz(g, lt, d, T) { mutfakYakin(g, 700); HT3(g, T, { x: 560, y: 800, s: 2.1, gozAcik: .8, kas: 'uzgun', gulum: .2, bak: [-.5, .05], yas: 1, yasDamla: aralik(lt, 0, d) }); } },
  C3: { renk: 'sicak', vinyet: .5, kam: (lt, d) => ({ x: 540 + gurultu(lt * 30, 4) * 5, y: 790, z: 1.1 }),
    ciz(g, lt, d, T) { mutfakYakin(g, 300); EM(g, T, { x: 540, y: 790, s: 2.0, kas: 'kizgin', gozAcik: .95, bebek: .6, gulum: -.35, bak: [.5, 0], yas: .6 }); } },
  C4: { renk: 'sicak', vinyet: .5, kam: KAM(560, 800, 1.04, 1.16),
    ciz(g, lt, d, T) { mutfakYakin(g, 700); HT3(g, T, { x: 560, y: 800, s: 2.1, gozAcik: .7, kas: 'uzgun', gulum: -.15, bak: [-.4, .25], yas: 1, yasDamla: aralik(lt, 0, d) }); } },
  C4B: { renk: 'sicak', vinyet: .5, kam: KAM(540, 790, 1.0, 1.06),
    ciz(g, lt, d, T) { mutfakYakin(g, 300); EM(g, T, { x: 540, y: 790, s: 2.0, kas: 'uzgun', gozAcik: .75, bebek: .75, gulum: -.25, bak: [.5, .05], yas: .8 }); } },
  C4C: { renk: 'sicak', vinyet: .5, kam: KAM(560, 800, 1.06, 1.18),
    ciz(g, lt, d, T) { mutfakYakin(g, 700); HT3(g, T, { x: 560, y: 800, s: 2.1, gozAcik: .6, kas: 'uzgun', gulum: -.1, bak: [-.2, .35], yas: 1, yasDamla: aralik(lt, 0, d) }); } },
  C5: { renk: 'sicak', vinyet: .5, kam: KAM(540, 800, 1.0, 1.08),
    ciz(g, lt, d, T) {
      arka(g, 'antre', antreDuvar, { olcek: 1.4, merkez: [200, 800], blur: 3 });
      N(g, T, { x: 540, y: 800, s: 1.9, morluk: .3, kas: 'endise', gozAcik: .85, bak: [.7, 0], don: .2, gulum: -.1, konus: 0 });
    } },
  C6: { renk: 'sicak', vinyet: .5, kam: KAM(560, 800, 1.0, 1.1),
    ciz(g, lt, d, T) { mutfakYakin(g, 700); HT3(g, T, { x: 560, y: 800, s: 2.1, gozAcik: .7, kas: 'uzgun', gulum: .1, bak: [-.6, .05], yas: 1, yasDamla: aralik(lt, 0, d) }); } },
  C7: { renk: 'sicak', vinyet: .45, kam: KAM(540, 790, 1.0, 1.06),
    ciz(g, lt, d, T) { mutfakYakin(g, 300); EM(g, T, { x: 540, y: 790, s: 2.0, kas: 'uzgun', gozAcik: .65, bebek: .75, gulum: .15, bak: [.5, .1], yas: .8 }); } },
  C8: { renk: ['sicak', 'korku', 'ilerle'], vinyet: [.45, .7], kam: KAM(480, 860, 1.0, 1.25, { x1: 420, y1: 800 }),
    ciz(g, lt, d, T) {
      arka(g, 'mutfak', mutfakArka, { olcek: 1.15, merkez: [540, 800], blur: 1.5 });
      const don = ease(aralik(lt, 1.2, 2.6));
      sarilma(g, T, HT3, { gulum: lerp(-.1, .35, don), gozAcik: lerp(.3, .75, don), kirpma: false, bebek: lerp(.8, .5, don), kas: don > .5 ? 'normal' : 'uzgun', yas: 1 - don, bak: [lerp(.7, 0, don), lerp(-.25, 0, don)], konus: 0 }, { gozAcik: .3, yas: .6, konus: 0 });
    } },
  C9: { renk: ['normal', 'korku', .4], vinyet: .7, kam: KAM(560, 820, 1.2, 1.35),
    ciz(g, lt, d, T) {
      g.fillStyle = '#e8d3b4'; g.fillRect(-PAY, -PAY, W + PAY * 2, H + PAY * 2);
      emreArkaKafa(g, 540, 700, 1.6);
      const cek = ease(aralik(lt, 1.0, 2.6));
      const hx = lerp(600, 720, cek), hy = lerp(880, 680, cek);
      haticeBilegi(g, hx, hy, 3, 1300, 1300);
      if (cek > 0) { sacTeli(g, hx - 30, hy + 10, lerp(20, 170, cek), Math.PI / 2 + .25, .4, '#1a1310', 5); isikHalesi(g, hx - 30, hy + 80, 160, '255,230,200', .25 * cek); }
      karanlik(g, 560, 820, 420, 1200, .35, T);
    } },

  // ═════ SAHNE 4 · KAYNANANIN PORTRESİ ═════
  D1: { renk: 'gece', vinyet: .75, giris: .4, kam: KAM(560, 860, 1.0, 1.1),
    ciz(g, lt, d, T) {
      arka(g, 'mutfakGece', mutfakGece, { olcek: 1.2, merkez: [540, 700], blur: 2 });
      kaynanaPortresi(g, 250, 640, .75); mum(g, 250, 1010, .7, T);
      isikHalesi(g, 250, 900, 520, '255,170,80', .4, T);
      HT3(g, T, { x: 720, y: 820, s: 1.75, gozAcik: .75, kirpma: false, bebek: .6, kas: 'normal', gulum: .3, bak: [-.7, -.1], don: -.35, isik: altIsik('255,150,70', .35),
        kollar: { sag: { el: [60, 260], on: true } }, enUst: g => { sacTeli(g, 60, 225, 150, Math.PI / 2 + .2, .4, EMRE.sac[0], 3.5); g.beginPath(); g.moveTo(-40, 300); g.quadraticCurveTo(40, 260, 140, 300); cizgi(g, 4, '#c0262f'); elMitt(g, 60, 240, 1, Math.PI + .2, HATICE.ten, -1); } });
      karanlik(g, 520, 900, 450, 1300, .55, T);
    } },
  D2: { renk: ['gece', 'korku', .4], vinyet: .78, kam: KAM(540, 800, 1.0, 1.14),
    ciz(g, lt, d, T) {
      arka(g, 'mutfakGece', mutfakGece, { olcek: 1.45, merkez: [500, 700], blur: 3 });
      HT3(g, T, { x: 540, y: 800, s: 2.15, gozAcik: .75, kirpma: false, bebek: .55, kas: 'normal', gulum: .35, bak: [-.3, 0], isik: altIsik('255,150,70', .4) });
      karanlik(g, 540, 1100, 420, 1400, .6, T);
    } },
  D3: { renk: 'korku', vinyet: .82, kirmiziVinyet: true, kam: KAM(540, 820, 1.05, 1.32),
    ciz(g, lt, d, T) {
      arka(g, 'mutfakGece', mutfakGece, { olcek: 1.45, merkez: [500, 700], blur: 3 });
      HT3(g, T, { x: 540, y: 820, s: 2.5, gozAcik: .78, kirpma: false, bebek: .5, kas: 'normal', gulum: .35, bak: [0, 0], isik: altIsik('255,60,40', .4) });
      karanlik(g, 540, 820, 400, 1300, .5, T);
    } },
  E1: { renk: 'normal', vinyet: 0, ekran: true,
    ciz(g, lt, d, T) { g.fillStyle = '#000'; g.fillRect(0, 0, W, H); if (lt > .03 && lt < .16) { g.fillStyle = 'rgba(150,10,20,.45)'; g.fillRect(0, 0, W, H); } } },
  E2: { renk: 'normal', vinyet: 0, ekran: true, ciz: soruKarti11 },
};
