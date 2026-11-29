// YASTIĞIMDAKİ MUSKA — 10. Bölüm: "Mezardaki Kaynana"
'use strict';

const yrep = id => ZAMAN.replikler.find(r => r.id === id);

// ───────────── bölüme özel yardımcılar ─────────────
function HT3(g, T, o) { return HT(g, T, Object.assign({ bilezikSay: 3 }, o)); }
const EMRE_BOS = { gozAcik: .85, kirpma: false, bebek: .3, donuk: true, gulum: 0, kas: 'normal' };
const MOR_TEN = ['#d9b3c4', '#b48a9e'];
function odaGece(g) { yatakOdasi(g, true); g.fillStyle = 'rgba(10,12,30,.35)'; g.fillRect(-PAY, -PAY, W + PAY * 2, H + PAY * 2); }
function mezarlikIci(g) {
  g.fillStyle = dg(g, 0, -PAY, 0, 1200, [[0, '#0f1226'], [.7, '#2a2444'], [1, '#3a2c48']]); g.fillRect(-PAY, -PAY, W + PAY * 2, 1300);
  el(g, 820, 330, 70, 70); dol(g, 'rgba(240,235,215,.9)'); isikHalesi(g, 820, 330, 340, '220,220,255', .25);
  for (let i = 0; i < 30; i++) { el(g, hash(i) * W, hash(i + 9) * 700, 2.5, 2.5); dol(g, 'rgba(255,255,255,.7)'); }
  for (const [x, h, w] of [[-60, 900, 90], [120, 700, 70], [960, 820, 85], [1130, 640, 70], [380, 520, 55]]) { g.beginPath(); g.ellipse(x, 1200 - h / 2, w, h / 2, 0, 0, TAU); dol(g, '#0c1410'); }
  g.fillStyle = dg(g, 0, 1150, 0, H + PAY, [[0, '#1d2418'], [1, '#2e2a1c']]); g.fillRect(-PAY, 1150, W + PAY * 2, H);
  g.beginPath(); g.moveTo(-PAY, 1150); g.lineTo(W + PAY, 1150); cizgi(g, 4, '#0a0c08');
  for (let r = 0; r < 3; r++) { const y = 1190 + r * 150, s = .35 + r * .2; for (let i = 0; i < 7 - r; i++) { const x = 60 + i * (W / (6 - r)) + (r % 2) * 60 + hash(i + r * 10) * 30; mezarTasi(g, x, y, s, '', { renk: r === 2 ? '#7a7a80' : '#5e5e66' }); } }
}
function mezarTasi(g, x, y, s, yazi, o = {}) {
  g.save(); g.translate(x, y); g.scale(s, s); g.rotate(o.aci || 0);
  g.beginPath(); g.moveTo(-120, 0); g.lineTo(-120, -260); g.quadraticCurveTo(-120, -360, 0, -360); g.quadraticCurveTo(120, -360, 120, -260); g.lineTo(120, 0); g.closePath();
  g.fillStyle = dg(g, -120, 0, 120, 0, [[0, o.renk || '#8a8a90'], [.5, o.yeni ? '#d6d6da' : '#a0a0a6'], [1, o.renk || '#6e6e74']]); g.fill(); cizgi(g, 5, '#1a1a1e');
  if (!o.yeni) { g.globalAlpha = .4; for (let i = 0; i < 5; i++) { el(g, -80 + hash(i + x) * 160, -300 + hash(i + 3) * 260, 14, 8); dol(g, '#4a5a3a'); } g.globalAlpha = 1; }
  if (yazi) { g.textAlign = 'center'; g.textBaseline = 'middle'; yazi.split('\n').forEach((s_, i) => { g.font = i ? '700 30px "Lora"' : '700 52px "Lora"'; g.fillStyle = 'rgba(40,40,46,.9)'; g.fillText(s_, 0, -230 + i * 66); }); }
  if (o.toprak > 0) { g.globalAlpha = o.toprak; for (let i = 0; i < 16; i++) { el(g, -90 + hash(i) * 180, -270 + hash(i + 4) * 140, 40 + hash(i + 2) * 30, 22 + hash(i + 6) * 14); dol(g, i % 2 ? '#4a3a26' : '#5c4830'); } g.globalAlpha = 1; }
  g.beginPath(); g.ellipse(0, 6, 170, 26, 0, 0, TAU); dol(g, '#2a2216');
  g.restore();
}
function nazliBilegi(g, hx, hy, dugum, ten = NAZLI.ten, kolRenk = NAZLI.kolRenk) {
  const mx = hx - 420, my = hy + 380, ck = (x0, y0, x1, y1, w, renk) => { g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.lineCap = 'round'; g.lineWidth = w + LW * 2; g.strokeStyle = OUT; g.stroke(); g.lineWidth = w; g.strokeStyle = renk; g.stroke(); };
  ck(mx, my, hx - 20, hy + 20, 100, NAZLI.ten[0]);
  ck(-PAY - 100, my + 560, mx, my, 170, kolRenk);
  elMitt(g, hx, hy, 4.2, .75, ten);
  if (dugum > 0) {
    const kx = lerp(mx, hx, .72), ky = lerp(my, hy, .72), a = Math.atan2(hy - my, hx - mx);
    g.save(); g.globalAlpha = dugum; g.translate(kx, ky); g.rotate(a);
    el(g, 0, 0, 14, 54); g.lineWidth = 9; g.strokeStyle = '#d0303a'; g.stroke(); g.lineWidth = 3; g.strokeStyle = '#3a0508'; g.stroke();
    el(g, 0, -50, 16, 14); dol(g, '#b01f28'); cizgi(g, 3, '#3a0508');
    g.restore(); isikHalesi(g, kx, ky, 300, '255,40,40', .5 * dugum);
  }
}
function nazliEli(g, hx, hy, aci = -.6, renk = NAZLI.kolRenk) {
  g.beginPath(); g.moveTo(hx - 30, hy + 20); g.lineTo(-PAY - 100, hy + 300); g.lineCap = 'round'; g.lineWidth = 120 + LW * 2; g.strokeStyle = OUT; g.stroke(); g.lineWidth = 120; g.strokeStyle = renk; g.stroke();
  elMitt(g, hx, hy, 2.4, aci, NAZLI.ten);
}
function emreYatakta(g, T, o) { // yatakta yarı oturan Emre, başının arkasında kırmızı dikişli yeni yastık
  yastik(g, o.x, o.y - 40, 520, 300, { t: T, gulX: 150, gulY: 70, dikis: { x: -90, y0: -90, y1: 90 } });
  EM(g, T, Object.assign({ x: o.x, y: o.y, s: o.s, kiyafet: 'pijama', kollar: { sol: { gizli: true }, sag: { gizli: true } } }, o.em));
  arka(g, 'yatakOnGece', g => yatakOn(g, true));
}
function baslikKarti10(g, lt, d, T) {
  g.fillStyle = rg(g, W / 2, H * .45, 50, 1200, [[0, '#2a0d10'], [1, '#050203']]); g.fillRect(0, 0, W, H);
  const gir = easeOut(aralik(lt, 0, .8)), cik = aralik(lt, d - .4, d);
  g.save(); g.globalAlpha = gir; mezarTasi(g, 540, 640, 1.0, '?'); g.restore();
  g.save(); g.globalAlpha = gir * (1 - cik) * (.92 + .08 * Math.sin(lt * 37) * (lt < 1 ? 1 : 0));
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = '700 88px "Lora"'; g.fillStyle = '#efe2cc'; g.letterSpacing = '6px'; g.fillText('YASTIĞIMDAKİ', W / 2, 790);
  g.font = '700 190px "Lora"'; g.lineWidth = 10; g.strokeStyle = '#1a0507'; g.strokeText('MUSKA', W / 2, 940); g.fillStyle = '#c0262f'; g.fillText('MUSKA', W / 2, 940);
  g.letterSpacing = '10px'; g.font = '700 40px "Lora"'; g.fillStyle = '#c9a98a'; g.fillText('10. BÖLÜM', W / 2, 1150);
  g.letterSpacing = '0px'; g.font = 'italic 600 62px "Lora"'; g.fillStyle = '#efe2cc'; g.fillText('Mezardaki Kaynana', W / 2, 1240);
  g.restore();
}
function soruKarti10(g, lt, d, T) {
  g.fillStyle = rg(g, W / 2, H * .45, 50, 1200, [[0, '#1a1428'], [1, '#050306']]); g.fillRect(0, 0, W, H);
  const gir = easeOut(aralik(lt, 0, .6));
  g.save(); g.globalAlpha = gir;
  EM(g, T, { x: W / 2, y: 600, s: 1.7, konus: 0, gozAcik: .7, kirpma: false, bebek: .5, kas: 'uzgun', gulum: -.2, bak: [0, .1], yas: .8 });
  g.restore();
  g.fillStyle = dg(g, 0, 850, 0, 1100, [[0, 'rgba(5,3,6,0)'], [1, 'rgba(5,3,6,.96)']]); g.fillRect(0, 850, W, 1070);
  g.save(); g.globalAlpha = gir; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = '700 72px "Lora"'; g.lineWidth = 12; g.strokeStyle = '#1a0507'; g.lineJoin = 'round';
  for (const [s, y] of [['Sizce Emre', 1150], ['annesine karşı', 1242], ['uyanabilecek mi?', 1334]]) { g.strokeText(s, W / 2, y); g.fillStyle = '#f5ead8'; g.fillText(s, W / 2, y); }
  g.font = 'italic 600 46px "Lora"'; g.fillStyle = '#d9b9a0'; g.fillText('Cevabını yorumlara yaz', W / 2, 1460);
  const oy = 1550 + Math.sin(lt * 5) * 14; g.beginPath(); g.moveTo(W / 2 - 34, oy); g.lineTo(W / 2, oy + 40); g.lineTo(W / 2 + 34, oy); cizgi(g, 10, '#c0262f');
  g.font = '700 38px "Lora"'; g.letterSpacing = '4px'; g.fillStyle = '#8a6a60'; g.fillText('SONRAKİ BÖLÜM: EMRE UYANIYOR', W / 2, 1710);
  g.restore();
}
const odaYakin = (g, mx = 540) => arka(g, 'odaGece', odaGece, { olcek: 1.45, merkez: [mx, 700], blur: 3 });
const mezarYakin = (g, mx = 540) => arka(g, 'mezarlikIci', mezarlikIci, { olcek: 1.5, merkez: [mx, 900], blur: 4 });

// ───────────── ÇEKİMLER ─────────────
const CEKIM = {
  // ═════ SAHNE 1 · SON SÖZ ═════
  A1: { renk: 'gece', vinyet: .7, giris: .15, kam: KAM(540, 790, 1.04, 1.14),
    ciz(g, lt, d, T) {
      odaYakin(g, 300);
      N(g, T, { x: 540, y: 790, s: 2.05, kiyafet: 'pijama', morluk: .4, kas: 'uzgun', gozAcik: .85, bebek: .65, bak: [-.4, .2], gulum: -.15, yas: 1, yasDamla: aralik(lt, 0, d) * .6 });
      isikHalesi(g, 900, 400, 500, '200,210,255', .2, T); karanlik(g, 540, 800, 400, 1300, .45, T);
    } },
  A2: { renk: ['gece', 'normal', .4], vinyet: .7, kam: KAM(600, 900, 1.5, 1.7),
    ciz(g, lt, d, T) {
      g.fillStyle = '#1a1424'; g.fillRect(-PAY, -PAY, W + PAY * 2, H + PAY * 2);
      const mor = aralik(lt, .5, 3.0);
      nazliBilegi(g, 720 + Math.sin(lt * 14) * 2, 820, 1, mor > .5 ? MOR_TEN : NAZLI.ten, '#c3b1dc');
      karanlik(g, 600, 900, 400, 1000, .3, T);
    } },
  A3: { renk: 'gece', vinyet: .7, kam: KAM(540, 980, 1.0, 1.15),
    ciz(g, lt, d, T) {
      arka(g, 'masaYakin', g => masa(g, -PAY));
      defter(g, 540, lerp(1300, 980, ease(aralik(lt, 0, .8))), 1.7, 'Annemin mezarı\n3. sıra, 13. taş', -.04, 54);
      isikHalesi(g, 540, 900, 600, '255,190,120', .3, T); karanlik(g, 540, 980, 420, 1100, .45, T);
    } },
  A4: { renk: 'gece', vinyet: .7, kam: KAM(540, 820, 1.0, 1.1),
    ciz(g, lt, d, T) {
      arka(g, 'odaGece', odaGece);
      emreYatakta(g, T, { x: 540, y: 760, s: 1.25, em: { kas: 'endise', gozAcik: lerp(.2, .6, ease(aralik(lt, 0, 1.2))), bebek: .7, gulum: -.2, bak: [-.3, 0], yas: .5 } });
      karanlik(g, 540, 820, 420, 1200, .45, T);
    } },
  A5: { renk: 'gece', vinyet: .7, kam: KAM(540, 790, 1.0, 1.08),
    ciz(g, lt, d, T) { odaYakin(g, 300); N(g, T, { x: 540, y: 790, s: 2.05, kiyafet: 'pijama', morluk: .4, kas: 'uzgun', gozAcik: .85, bak: [.4, .15], gulum: -.1, yas: 1, yasDamla: aralik(lt, 0, d) }); karanlik(g, 540, 800, 400, 1300, .4, T); } },
  A6: { renk: 'gece', vinyet: .72, kam: KAM(540, 760, 1.15, 1.25),
    ciz(g, lt, d, T) {
      arka(g, 'odaGece', odaGece);
      emreYatakta(g, T, { x: 540, y: 760, s: 1.25, em: { kas: 'endise', gozAcik: .7, bebek: .7, gulum: -.3, bak: [-.4, 0], yas: 1, yasDamla: aralik(lt, 0, d) } });
      karanlik(g, 540, 800, 400, 1200, .4, T);
    } },
  A7: { renk: 'gece', vinyet: .7, kam: KAM(540, 790, 1.04, 1.14),
    ciz(g, lt, d, T) { odaYakin(g, 300); N(g, T, { x: 540, y: 790, s: 2.05, kiyafet: 'pijama', morluk: .4, kas: 'kizgin', gozAcik: .9, bak: [.4, .1], gulum: -.1, yas: 1 }); karanlik(g, 540, 800, 400, 1300, .4, T); } },
  A8: { renk: ['gece', 'korku', .4], vinyet: .75, kam: KAM(540, 760, 1.15, 1.3),
    ciz(g, lt, d, T) {
      arka(g, 'odaGece', odaGece);
      const bos = ease(aralik(lt, 0, .7));
      emreYatakta(g, T, { x: 540, y: 760, s: 1.25, em: bos > .5 ? Object.assign({ bak: [0, 0] }, EMRE_BOS) : { kas: 'endise', gozAcik: .7, bak: [-.4, 0], yas: 1 } });
      karanlik(g, 540, 800, 400, 1200, .5, T);
    } },
  A9: { renk: 'gece', vinyet: .72, kam: KAM(540, 790, 1.0, 1.1),
    ciz(g, lt, d, T) { odaYakin(g, 300); N(g, T, { x: 540, y: 790, s: 2.05, kiyafet: 'pijama', morluk: .4, kas: 'uzgun', gozAcik: .75, bak: [.4, .2], gulum: -.35, yas: 1, yasDamla: aralik(lt, 0, d), konus: 0 }); karanlik(g, 540, 800, 400, 1300, .45, T); } },
  A10: { renk: 'gece', vinyet: .7, kam: KAM(560, 820, 1.0, 1.06),
    ciz(g, lt, d, T) {
      arka(g, 'odaGece', odaGece);
      emreYatakta(g, T, { x: 660, y: 760, s: 1.15, em: Object.assign({ bak: [0, 0] }, EMRE_BOS) });
      N(g, T, { x: 330, y: 830, s: 1.3, kiyafet: 'pijama', morluk: .4, kas: 'uzgun', gozAcik: .6, bak: [.8, .1], don: .45, gulum: -.1, yas: 1, egim: .08 });
      karanlik(g, 520, 850, 450, 1200, .45, T);
    } },
  T1: { renk: 'normal', vinyet: 0, ekran: true, ciz: baslikKarti10 },

  // ═════ SAHNE 2 · MEZARLIK ═════
  B1: { renk: ['gece', 'normal', .3], giris: .4, vinyet: .7, kam: KAM(560, 1100, 1.0, 1.1),
    ciz(g, lt, d, T) {
      arka(g, 'mezarlikSokagi', mezarlikSokagi);
      g.fillStyle = 'rgba(10,12,40,.55)'; g.fillRect(-PAY, -PAY, W + PAY * 2, H + PAY * 2);
      const yuru = ease(aralik(lt, 0, d));
      N(g, T, { x: lerp(120, 420, yuru), y: 1250, s: .75, solgun: true, kas: 'endise', gozAcik: .9, bak: [.6, 0], don: .3, konus: 0, egim: Math.sin(lt * 5) * .02,
        kollar: { sag: { el: [90, 260], on: true } }, kolSonrasi: g => mum(g, 90, 260, .45, T) });
      isikHalesi(g, lerp(120, 420, yuru) + 70, 1250 + 160, 240, '255,190,110', .45, T);
    } },
  B2: { renk: 'gece', vinyet: .72, kam: (lt, d) => ({ x: lerp(380, 700, ease(lt / d)), y: 1250, z: 1.35 }),
    ciz(g, lt, d, T) { arka(g, 'mezarlikIci', mezarlikIci); karanlik(g, 540, 1300, 500, 1300, .35, T); } },
  B3: { renk: 'gece', vinyet: .72, kam: KAM(560, 900, 1.0, 1.1),
    ciz(g, lt, d, T) {
      mezarYakin(g, 700);
      N(g, T, { x: 640, y: 900, s: 1.7, solgun: true, morluk: .3, kas: 'uzgun', gozAcik: .8, bak: [-.6, .35], don: -.3, gulum: -.2, yas: 1, yasDamla: aralik(lt, 0, d) * .7 });
      mezarTasi(g, 230, 1640, 1.6, 'SABİHA\n13', { toprak: 0 });
      mum(g, 470, 1680, .7, T); isikHalesi(g, 470, 1560, 520, '255,180,100', .5, T);
      karanlik(g, 500, 1000, 480, 1300, .4, T);
    } },
  B4: { renk: ['gece', 'normal', .5], vinyet: .7, kam: KAM(600, 900, 1.6, 1.75),
    ciz(g, lt, d, T) {
      g.fillStyle = '#16141c'; g.fillRect(-PAY, -PAY, W + PAY * 2, H + PAY * 2);
      nazliBilegi(g, 720, 820, 1 - .65 * ease(aralik(lt, .4, 2.6)));
      isikHalesi(g, 900, 1200, 500, '255,180,100', .25, T);
    } },
  B5: { renk: 'gece', vinyet: .7, kam: KAM(540, 790, 1.0, 1.08),
    ciz(g, lt, d, T) { mezarYakin(g, 300); N(g, T, { x: 540, y: 790, s: 2.05, solgun: true, morluk: .3, kas: 'mutlu', gozAcik: .7, bak: [-.3, .3], gulum: .35, yas: 1, isik: altIsik('255,170,90', .35) }); karanlik(g, 540, 800, 420, 1300, .4, T); } },

  // ═════ SAHNE 3 · YENİ TAŞ ═════
  C1: { renk: ['gece', 'korku', .3], vinyet: .75, kam: KAM(540, 880, 1.0, 1.08),
    ciz(g, lt, d, T) {
      arka(g, 'mezarlikIci', mezarlikIci, { olcek: 1.25, merkez: [300, 900], blur: 3 });
      HT3(g, T, { x: 540, y: 760, s: 1.5, gozAcik: .75, kirpma: false, bebek: .55, kas: 'normal', gulum: .1, bak: [.2, .3], isik: altIsik('255,170,90', .4),
        kollar: { sag: { el: [120, 300], on: true } }, kolSonrasi: g => mum(g, 120, 300, .5, T) });
      isikHalesi(g, 540 + 120 * 1.5, 760 + 230 * 1.5, 420, '255,180,100', .45, T); karanlik(g, 560, 1000, 420, 1300, .5, T);
    } },
  C2: { renk: ['gece', 'korku', .3], vinyet: .72, kam: (lt, d) => ({ x: 540, y: 790, z: lt < .25 ? 1.0 + lt * .6 : 1.15 }),
    ciz(g, lt, d, T) { mezarYakin(g, 300); N(g, T, { x: 540, y: 790, s: 2.05, solgun: true, morluk: .3, kas: 'saskin', gozAcik: 1.1, bebek: .5, kirpma: false, bak: [.4, -.1], gulum: -.3, yas: .8 }); karanlik(g, 540, 800, 400, 1300, .45, T); } },
  C3: { renk: ['gece', 'korku', .4], vinyet: .75, kam: KAM(540, 800, 1.0, 1.12),
    ciz(g, lt, d, T) { mezarYakin(g, 800); HT3(g, T, { x: 540, y: 800, s: 2.15, gozAcik: .72, kirpma: false, bebek: .55, kas: 'normal', gulum: .15, bak: [-.4, .2], isik: altIsik('255,170,90', .4) }); karanlik(g, 540, 800, 420, 1300, .45, T); } },
  C4: { renk: ['gece', 'korku', .3], vinyet: .75, kam: KAM(540, 820, 1.25, 1.55),
    ciz(g, lt, d, T) {
      g.fillStyle = '#16141c'; g.fillRect(-PAY, -PAY, W + PAY * 2, H + PAY * 2);
      g.fillStyle = '#2a2216'; g.fillRect(-PAY, 1180, W + PAY * 2, H);
      const gel = ease(aralik(lt, .2, 1.6)), sil = ease(aralik(lt, 1.8, 4.0));
      mezarTasi(g, 540, 1200, 1.9, 'NAZLI\n40. GECE', { yeni: true, toprak: 1 - sil });
      mum(g, lerp(1100, 820, gel), lerp(1500, 1260, gel), .7, T); isikHalesi(g, lerp(1100, 820, gel), lerp(1400, 1160, gel), 620, '255,180,100', .55, T);
      if (sil > .2) nazliEli(g, lerp(700, 400, sil), lerp(700, 800, sil) + Math.sin(lt * 10) * 20, -.4);
      karanlik(g, 600, 900, 450, 1200, .35, T);
    } },
  C5: { renk: ['gece', 'korku', .4], vinyet: .75, kam: (lt, d) => ({ x: 540 + gurultu(lt * 25, 4) * 5, y: 790, z: 1.12 }),
    ciz(g, lt, d, T) { mezarYakin(g, 300); N(g, T, { x: 540, y: 790, s: 2.05, solgun: true, morluk: .4, kas: 'saskin', gozAcik: 1.15, bebek: .45, kirpma: false, bak: [0, .4], gulum: -.4, yas: 1, yasDamla: aralik(lt, 0, d), ter: .5 }); karanlik(g, 540, 800, 400, 1300, .45, T); } },
  C6: { renk: 'korku', vinyet: .8, kirmiziVinyet: true, kam: KAM(540, 800, 1.04, 1.2),
    ciz(g, lt, d, T) { mezarYakin(g, 800); HT3(g, T, { x: 540, y: 800, s: 2.2, gozAcik: .75, kirpma: false, bebek: .5, kas: 'normal', gulum: .3, bak: [-.3, .1], isik: altIsik('255,120,80', .45) }); karanlik(g, 540, 800, 420, 1300, .45, T); } },
  C7: { renk: ['gece', 'korku', .4], vinyet: .75, kam: (lt, d) => ({ x: 540 + gurultu(lt * 25, 4) * 4, y: 790, z: 1.08 }),
    ciz(g, lt, d, T) { mezarYakin(g, 300); N(g, T, { x: 540, y: 790, s: 2.05, solgun: true, morluk: .4, kas: 'kizgin', gozAcik: 1.0, bebek: .6, bak: [.4, 0], gulum: -.35, yas: 1, yasDamla: aralik(lt, 0, d) }); karanlik(g, 540, 800, 400, 1300, .45, T); } },
  C8: { renk: ['gece', 'korku', .4], vinyet: .75, kam: KAM(540, 800, 1.0, 1.1),
    ciz(g, lt, d, T) { mezarYakin(g, 800); HT3(g, T, { x: 540, y: 800, s: 2.15, gozAcik: .7, kirpma: false, bebek: .55, kas: 'normal', gulum: .35, bak: [-.4, .1], isik: altIsik('255,170,90', .4) }); karanlik(g, 540, 800, 420, 1300, .45, T); } },
  C9: { renk: ['gece', 'korku', .5], vinyet: .78, kam: (lt, d) => ({ x: 540 + gurultu(lt * 30, 7) * 7, y: 790, z: 1.1 + lt * .02 }),
    ciz(g, lt, d, T) { mezarYakin(g, 300); N(g, T, { x: 540, y: 790, s: 2.05, solgun: true, morluk: .4, kas: 'kizgin', gozAcik: 1.05, bebek: .6, bak: [.4, -.05], gulum: -.4, yas: 1, yasDamla: aralik(lt, 0, d), egim: Math.sin(lt * 9) * .015 }); karanlik(g, 540, 800, 400, 1300, .45, T); } },
  C10: { renk: 'korku', vinyet: .82, kirmiziVinyet: true, kam: KAM(540, 820, 1.05, 1.3),
    ciz(g, lt, d, T) { mezarYakin(g, 800); HT3(g, T, { x: 540, y: 820, s: 2.45, gozAcik: .7, kirpma: false, bebek: .5, kas: 'normal', gulum: .2, bak: [-.2, 0], isik: altIsik('255,120,80', .45) }); karanlik(g, 540, 820, 420, 1300, .45, T); } },
  C10B: { renk: ['gece', 'korku', .4], vinyet: .75, kam: KAM(560, 900, 1.0, 1.08),
    ciz(g, lt, d, T) {
      arka(g, 'mezarlikIci', mezarlikIci, { olcek: 1.25, merkez: [300, 900], blur: 3 });
      HT3(g, T, { x: 560, y: 760, s: 1.5, gozAcik: .7, kirpma: false, bebek: .55, kas: 'normal', gulum: .15, bak: [-.2, .2], konus: 0, isik: altIsik('255,170,90', .4),
        kollar: { sag: { el: [120, 300], on: true } }, kolSonrasi: g => { g.save(); g.translate(120, 300); g.rotate(Math.sin(lt * 20) * .03); mum(g, 0, 0, .5, T); g.restore(); } });
      isikHalesi(g, 560 + 120 * 1.5, 760 + 230 * 1.5, 420, '255,180,100', .4 + .1 * Math.sin(lt * 20), T); karanlik(g, 560, 1000, 420, 1300, .5, T);
    } },
  C11: { renk: ['gece', 'korku', .4], vinyet: .8, kam: KAM(540, 900, 1.2, 1.4),
    ciz(g, lt, d, T) {
      g.fillStyle = '#16141c'; g.fillRect(-PAY, -PAY, W + PAY * 2, H + PAY * 2);
      g.fillStyle = '#2a2216'; g.fillRect(-PAY, 1180, W + PAY * 2, H);
      const son = aralik(lt, d - 1.4, d - .9);
      mezarTasi(g, 540, 1200, 1.9, 'NAZLI\n40. GECE', { yeni: true, toprak: 0 });
      mum(g, 820, 1260, .7, T, son > 0 ? { sonuk: true, duman: son } : {});
      if (son <= 0) isikHalesi(g, 820, 1160, 620, '255,180,100', .55, T);
      karanlik(g, 600, 900, 450, 1200, .4 + son * .4, T);
    } },
  D1: { renk: 'normal', vinyet: 0, ekran: true,
    ciz(g, lt, d, T) { g.fillStyle = '#000'; g.fillRect(0, 0, W, H); if (lt > .03 && lt < .16) { g.fillStyle = 'rgba(150,10,20,.45)'; g.fillRect(0, 0, W, H); } } },
  D2: { renk: 'normal', vinyet: 0, ekran: true, ciz: soruKarti10 },
};
