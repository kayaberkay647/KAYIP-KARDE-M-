// GÖRÜMCENİN AYNASI — 1. Bölüm: "Çeyizden Ayna"
'use strict';

const yrep = id => ZAMAN.replikler.find(r => r.id === id);

// ───────────── bölüme özel yardımcılar ─────────────
const geceK = a => g => { g.fillStyle = `rgba(10,12,30,${a})`; g.fillRect(-PAY, -PAY, W + PAY * 2, H + PAY * 2); };
function odaGun(g) { yatakOdasi(g, false); }
function odaAksam(g) { yatakOdasi(g, false); g.fillStyle = 'rgba(90,50,30,.28)'; g.fillRect(-PAY, -PAY, W + PAY * 2, H + PAY * 2); }
function odaGece(g) { yatakOdasi(g, true); geceK(.4)(g); }
function odaGunAyna(g) { odaGun(g); oymaliAyna(g, 170, 560, .5, {}); }
function odaAksamAyna(g) { odaAksam(g); oymaliAyna(g, 170, 560, .5, {}); }
function odaGeceAyna(g) { odaGece(g); oymaliAyna(g, 170, 560, .5, {}); geceK(.15)(g); }
const yakin = (g, ad, fn, mx = 540) => arka(g, ad, fn, { olcek: 1.45, merkez: [mx, 700], blur: 3 });
// aynanın içi: odanın ters ve soğuk bir kopyası
function aynaOdasi(g, gece = true) {
  g.save(); g.scale(-.6, .6); g.translate(-540, -760);
  arka(g, gece ? 'odaGece' : 'odaGun', gece ? odaGece : odaGun);
  g.restore();
  g.fillStyle = 'rgba(40,60,80,.25)'; g.fillRect(-400, -500, 800, 1000);
}
function muratYatakta(g, T, x, y, s, o) {
  yastik(g, x, y - 40, 480, 280, { t: T, gulX: 1e4 });
  MU(g, T, Object.assign({ x, y, s, kiyafet: 'pijama', kollar: { sol: { gizli: true }, sag: { gizli: true } } }, o));
}
function sarilma2(g, T, elifO, muratO) {
  g.save(); g.translate(700 - 108 * 1.3, 690 + 152 * 1.3); g.scale(1.3, 1.3); kol(g, [0, 0], [(318 - 559) / 1.3, (975 - 888) / 1.3], { renk: '#9aa0aa', ten: MURAT.ten, bukum: -1, kalin: 48, mansetRenk: '#7a808a', basparmak: 1 }); g.restore();
  MU(g, T, Object.assign({ x: 700, y: 690, s: 1.3, kiyafet: 'pijama', don: -.35, bak: [-.75, .35], gulum: .1, kas: 'uzgun', egim: -.05, gozAcik: .6, kollar: { sol: { gizli: true }, sag: { gizli: true } } }, muratO));
  EL(g, T, Object.assign({ x: 430, y: 770, s: 1.3, kiyafet: 'gecelik', don: .35, bak: [.7, -.25], egim: .04, kollar: { sag: { el: [118, 410] }, sol: { el: [-125, 415] } } }, elifO));
  g.save(); g.translate(322, 968); g.scale(1.3, 1.3); g.rotate(.9); el(g, 0, 0, 23, 27); dol(g, MURAT.ten[0]); cizgi(g); g.restore();
}
function sacSirti(g, x, y, s) { // ön planda Elif'in saçlı ensesi (omuz üstü çekim)
  g.save(); g.translate(x, y); g.scale(s, s); g.filter = 'blur(4px)';
  g.beginPath(); g.ellipse(0, 0, 230, 280, 0, 0, TAU); dol(g, ELIF.sac[1]);
  g.beginPath(); g.ellipse(0, 330, 330, 160, 0, 0, TAU); dol(g, '#e9e2d8');
  g.filter = 'none'; g.restore();
}
function baslikKarti(g, lt, d, T) {
  g.fillStyle = rg(g, W / 2, H * .45, 50, 1200, [[0, '#2a1426'], [1, '#07040a']]); g.fillRect(0, 0, W, H);
  const gir = easeOut(aralik(lt, 0, .8)), cik = aralik(lt, d - .4, d);
  g.save(); g.globalAlpha = gir; oymaliAyna(g, 540, 470, .62, { parilti: .6 + .4 * Math.sin(lt * 3), ic: g => { g.globalAlpha = .55; YA(g, T, { x: 0, y: -40, s: .55, konus: 0, gulum: .4, kirpma: false, gozAcik: .8, donuk: true }); } }); g.restore();
  g.save(); g.globalAlpha = gir * (1 - cik) * (.92 + .08 * Math.sin(lt * 37) * (lt < 1 ? 1 : 0));
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = '700 86px "Lora"'; g.fillStyle = '#e8e2ea'; g.letterSpacing = '6px'; g.fillText('GÖRÜMCENİN', W / 2, 860);
  g.font = '700 190px "Lora"'; g.lineWidth = 10; g.strokeStyle = '#140510'; g.strokeText('AYNASI', W / 2, 1010); g.fillStyle = '#b8263a'; g.fillText('AYNASI', W / 2, 1010);
  g.letterSpacing = '10px'; g.font = '700 40px "Lora"'; g.fillStyle = '#c9a9b8'; g.fillText('1. BÖLÜM', W / 2, 1180);
  g.letterSpacing = '0px'; g.font = 'italic 600 62px "Lora"'; g.fillStyle = '#efe2ea'; g.fillText('Çeyizden Ayna', W / 2, 1265);
  g.restore();
}
function soruKarti(g, lt, d, T) {
  g.fillStyle = rg(g, W / 2, H * .45, 50, 1200, [[0, '#2a1426'], [1, '#07040a']]); g.fillRect(0, 0, W, H);
  const gir = easeOut(aralik(lt, 0, .6));
  g.save(); g.globalAlpha = gir;
  oymaliAyna(g, W / 2, 560, .95, { parilti: .3, ic: (g, w, h) => { aynaOdasi(g); YA(g, T, { x: 0, y: -40, s: .8, kiyafet: 'gecelik', konus: 0, gulum: .45, kirpma: false, gozAcik: .85, bebek: .5, donuk: true }); } });
  g.restore();
  g.fillStyle = dg(g, 0, 900, 0, 1120, [[0, 'rgba(7,4,10,0)'], [1, 'rgba(7,4,10,.96)']]); g.fillRect(0, 900, W, 1020);
  g.save(); g.globalAlpha = gir; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = '700 76px "Lora"'; g.lineWidth = 12; g.strokeStyle = '#140510'; g.lineJoin = 'round';
  for (const [s, y] of [['Sizce aynadaki', 1190], ['kim?', 1284]]) { g.strokeText(s, W / 2, y); g.fillStyle = '#f5ead8'; g.fillText(s, W / 2, y); }
  g.font = 'italic 600 46px "Lora"'; g.fillStyle = '#d9b9c6'; g.fillText('Cevabını yorumlara yaz', W / 2, 1400);
  const oy = 1490 + Math.sin(lt * 5) * 14; g.beginPath(); g.moveTo(W / 2 - 34, oy); g.lineTo(W / 2, oy + 40); g.lineTo(W / 2 + 34, oy); cizgi(g, 10, '#b8263a');
  g.font = '700 50px "Lora"'; g.letterSpacing = '5px'; g.fillStyle = '#e8c9d2'; g.fillText('DEVAMI 2. BÖLÜMDE…', W / 2, 1660);
  g.restore();
}

// ───────────── ÇEKİMLER ─────────────
const CEKIM = {
  // ═════ SAHNE 1 · ÇEYİZDEN AYNA ═════
  A1: { renk: 'normal', vinyet: .45, kam: (lt, d) => ({ x: 540 + (lt > .6 && lt < 1.2 ? gurultu(lt * 40, 2) * 7 : 0), y: 800, z: lerp(1.0, 1.12, ease(lt / d)) }),
    ciz(g, lt, d, T) {
      yakin(g, 'odaGunAyna', odaGunAyna, 800);
      SU(g, T, { x: 540, y: 800, s: 2.1, kas: 'saskin', gozAcik: 1.1, bebek: .55, kirpma: false, gulum: -.35, bak: [-.4, 0], ter: .5, kollar: { sag: { el: [160, 200], on: true } } });
    } },
  A2: { renk: 'normal', vinyet: .45, kam: KAM(560, 820, 1.0, 1.08),
    ciz(g, lt, d, T) {
      arka(g, 'odaGun', odaGun, { olcek: 1.2, merkez: [400, 700], blur: 2 });
      oymaliAyna(g, 330, 640, .72, { parilti: .3, ic: g => aynaOdasi(g, false) });
      ZE(g, T, { x: 760, y: 800, s: 1.45, gozAcik: .75, kirpma: false, bebek: .6, kas: 'normal', gulum: .3, bak: [.2, 0], don: -.15, kollar: { sol: { el: [-205, -95], on: true } } });
    } },
  A3: { renk: 'normal', vinyet: .4, kam: KAM(540, 790, 1.0, 1.06),
    ciz(g, lt, d, T) { yakin(g, 'odaGunAyna', odaGunAyna, 300); EL(g, T, { x: 540, y: 790, s: 2.0, kas: 'mutlu', gulum: .6, gozAcik: .85, bak: [-.4, -.1] }); } },
  A4: { renk: 'normal', vinyet: .45, kam: KAM(540, 800, 1.0, 1.08),
    ciz(g, lt, d, T) { yakin(g, 'odaGunAyna', odaGunAyna, 800); ZE(g, T, { x: 540, y: 800, s: 2.05, kas: 'uzgun', gulum: -.1, gozAcik: .7, bak: [.4, .2], yas: .3 }); } },
  A4B: { renk: 'normal', vinyet: .4, kam: KAM(540, 790, 1.0, 1.06),
    ciz(g, lt, d, T) { yakin(g, 'odaGunAyna', odaGunAyna, 300); EL(g, T, { x: 540, y: 790, s: 2.0, kas: 'uzgun', gulum: .3, gozAcik: .8, bak: [-.4, 0] }); } },
  A4C: { renk: ['normal', 'korku', .25], vinyet: .55, kam: KAM(540, 800, 1.04, 1.16),
    ciz(g, lt, d, T) { yakin(g, 'odaGunAyna', odaGunAyna, 800); ZE(g, T, { x: 540, y: 800, s: 2.05, kas: 'normal', gulum: 0, gozAcik: .7, kirpma: false, bebek: .6, bak: [.3, 0] }); } },
  A5: { renk: 'normal', vinyet: .5, kam: KAM(540, 820, 1.0, 1.08),
    ciz(g, lt, d, T) {
      yakin(g, 'odaGunAyna', odaGunAyna, 700);
      SU(g, T, { x: 540, y: 820, s: 1.8, kas: 'endise', gozAcik: .7, bak: [.8, .5], don: .3, gulum: -.25, konus: 0, egim: Math.sin(lt * 23) * .006, kollar: { sol: { el: [-30, 300], on: true }, sag: { el: [30, 300], on: true } } });
    } },
  A6: { renk: 'normal', vinyet: .45, kam: KAM(540, 800, 1.0, 1.06),
    ciz(g, lt, d, T) { yakin(g, 'odaGunAyna', odaGunAyna, 700); SU(g, T, { x: 540, y: 800, s: 2.05, kas: 'endise', gulum: .3, gozAcik: .75, bak: [-.4, .05] }); } },
  T1: { renk: 'normal', vinyet: 0, ekran: true, ciz: baslikKarti },

  // ═════ SAHNE 2 · AKŞAM ═════
  B1: { renk: 'sicak', giris: .4, vinyet: .45, kam: KAM(560, 880, 1.0, 1.06),
    ciz(g, lt, d, T) {
      arka(g, 'odaAksamAyna', odaAksamAyna);
      EL(g, T, { x: 380, y: 820, s: 1.3, kas: 'endise', gulum: .05, gozAcik: .8, bak: [.7, 0], don: .35 });
      MU(g, T, { x: 740, y: 800, s: 1.32, kas: 'mutlu', gulum: .45, gozAcik: .75, bak: [-.7, 0], don: -.35 });
    } },
  B2: { renk: 'sicak', vinyet: .45, kam: KAM(540, 790, 1.0, 1.06),
    ciz(g, lt, d, T) { yakin(g, 'odaAksamAyna', odaAksamAyna, 300); EL(g, T, { x: 540, y: 790, s: 2.0, kas: 'endise', gulum: -.1, gozAcik: .8, bak: [.4, .1] }); } },
  B3: { renk: 'sicak', vinyet: .45, kam: KAM(540, 790, 1.0, 1.06),
    ciz(g, lt, d, T) { yakin(g, 'odaAksamAyna', odaAksamAyna, 800); MU(g, T, { x: 540, y: 790, s: 2.0, kas: 'uzgun', gulum: .3, gozAcik: .7, bak: [-.4, .05] }); } },
  B4: { renk: 'sicak', vinyet: .45, kam: KAM(540, 960, 1.0, 1.05),
    ciz(g, lt, d, T) {
      arka(g, 'mutfak', mutfakArka);
      EL(g, T, { x: 220, y: 800, s: 1.1, kas: 'normal', gulum: .1, gozAcik: .8, bak: [.6, 0], don: .3, konus: 0 });
      SU(g, T, { x: 860, y: 790, s: 1.1, kas: 'endise', gulum: -.1, gozAcik: .75, bak: [-.6, .1], don: -.3, konus: 0 });
      ZE(g, T, { x: 540, y: 760, s: 1.15, kas: 'normal', gulum: .3, gozAcik: .8, kirpma: false, bebek: .6, bak: [-.6, 0] });
      arka(g, 'masa', g => { yemekMasasi(g, 1240); cayBardagi(g, 360, 1290, .7); cayBardagi(g, 700, 1290, .7); });
    } },
  B5: { renk: 'sicak', vinyet: .45, kam: KAM(540, 790, 1.0, 1.06),
    ciz(g, lt, d, T) { arka(g, 'mutfak', mutfakArka, { olcek: 1.45, merkez: [300, 700], blur: 3 }); EL(g, T, { x: 540, y: 790, s: 2.0, kas: 'mutlu', gulum: .3, gozAcik: .65, bak: [.4, .2] }); } },
  B6: { renk: ['sicak', 'korku', .35], vinyet: .6, kam: KAM(540, 800, 1.04, 1.25),
    ciz(g, lt, d, T) { arka(g, 'mutfak', mutfakArka, { olcek: 1.45, merkez: [600, 700], blur: 3 }); ZE(g, T, { x: 540, y: 800, s: 2.1, kas: 'normal', gulum: .25, gozAcik: .85, kirpma: false, bebek: .5, bak: [-.3, 0] }); } },
  B7: { renk: 'sicak', vinyet: .5, kam: (lt, d) => ({ x: 540 + (lt < .6 ? gurultu(lt * 40, 3) * 8 : 0), y: 800, z: 1.1 }),
    ciz(g, lt, d, T) { arka(g, 'mutfak', mutfakArka, { olcek: 1.45, merkez: [800, 700], blur: 3 }); SU(g, T, { x: 540, y: 800, s: 2.05, kas: 'kizgin', gulum: -.35, gozAcik: 1.0, bebek: .6, bak: [-.4, 0], ter: .4 }); } },

  // ═════ SAHNE 3 · İLK GECE ═════
  C1: { renk: 'gece', giris: .4, vinyet: .65, kam: KAM(540, 860, 1.0, 1.08),
    ciz(g, lt, d, T) {
      arka(g, 'odaGece', odaGece, { olcek: 1.4, merkez: [300, 700], blur: 4 });
      oymaliAyna(g, 560, 820, 1.7, { parilti: .2, ic: g => { aynaOdasi(g); YA(g, T, { x: 0, y: -40, s: .62, kiyafet: 'gecelik', kas: 'normal', gulum: .1, gozAcik: .8, konus: 0 }); } });
      isikHalesi(g, 900, 1100, 600, '255,200,140', .18, T); karanlik(g, 540, 860, 520, 1300, .45, T);
    } },
  C2: { renk: 'gece', vinyet: .55, kam: KAM(540, 790, 1.0, 1.06),
    ciz(g, lt, d, T) { yakin(g, 'odaGece', odaGece, 700); EL(g, T, { x: 540, y: 790, s: 2.0, kiyafet: 'gecelik', kas: 'mutlu', gulum: .55, gozAcik: .7, bak: [0, 0], isik: altIsik('255,200,140', .25) }); karanlik(g, 540, 800, 480, 1300, .35, T); } },
  C3: { renk: ['gece', 'korku', .3], vinyet: .7, kam: KAM(560, 780, 1.6, 1.85),
    ciz(g, lt, d, T) {
      g.fillStyle = '#100c14'; g.fillRect(-PAY, -PAY, W + PAY * 2, H + PAY * 2);
      const gul = ease(aralik(lt, 1.4, 2.8));
      oymaliAyna(g, 560, 820, 1.7, { parilti: .2 + gul * .4, ic: g => { aynaOdasi(g); YA(g, T, { x: 0, y: -40, s: .62, kiyafet: 'gecelik', kas: 'normal', gulum: lerp(0, .5, gul), gozAcik: .78, kirpma: false, bebek: lerp(1, .6, gul), konus: 0 }); } });
      karanlik(g, 560, 800, 420, 1100, .35, T);
    } },
  C4: { renk: ['gece', 'korku', .3], vinyet: .65, kam: (lt, d) => ({ x: 540, y: 790, z: lerp(1.12, 1.0, ease(aralik(lt, 0, 1.2))) }),
    ciz(g, lt, d, T) { yakin(g, 'odaGece', odaGece, 700); EL(g, T, { x: 540, y: 790, s: 2.0, kiyafet: 'gecelik', kas: 'saskin', gulum: lerp(.4, -.35, ease(aralik(lt, 0, .5))), gozAcik: 1.1, bebek: .5, kirpma: false, bak: [0, 0], ter: .5 }); karanlik(g, 540, 800, 480, 1300, .4, T); } },
  C5: { renk: 'korku', vinyet: .8, kirmiziVinyet: true, kam: KAM(560, 700, 2.0, 2.6),
    ciz(g, lt, d, T) {
      g.fillStyle = '#100c14'; g.fillRect(-PAY, -PAY, W + PAY * 2, H + PAY * 2);
      oymaliAyna(g, 560, 820, 1.7, { parilti: .5, ic: g => { aynaOdasi(g); YA(g, T, { x: 0, y: -40, s: .62, kiyafet: 'gecelik', kas: 'mutlu', gulum: .95, gozAcik: .8, kirpma: false, bebek: .45, donuk: true, konus: 0 }); } });
    } },
  C6: { renk: ['gece', 'korku', .3], vinyet: .65, kam: (lt, d) => ({ x: 540 + gurultu(lt * 35, 4) * 7, y: 790, z: 1.1 }),
    ciz(g, lt, d, T) { yakin(g, 'odaGece', odaGece, 900); EL(g, T, { x: 540, y: 790, s: 2.0, kiyafet: 'gecelik', kas: 'saskin', gulum: -.4, gozAcik: 1.1, bebek: .5, kirpma: false, bak: [.7, 0], don: .3, yas: .6, ter: .5 }); } },
  C7: { renk: 'gece', vinyet: .6, kam: KAM(540, 760, 1.15, 1.22),
    ciz(g, lt, d, T) {
      arka(g, 'odaGece', odaGece);
      muratYatakta(g, T, 540, 740, 1.25, { kas: 'saskin', gozAcik: lerp(.2, 1.0, ease(aralik(lt, 0, .4))), bebek: .6, gulum: -.2, bak: [-.4, 0] });
      arka(g, 'yatakOnGece', g => yatakOn(g, true));
    } },
  C8: { renk: ['gece', 'korku', .2], vinyet: .6, kam: KAM(540, 790, 1.04, 1.12),
    ciz(g, lt, d, T) { yakin(g, 'odaGece', odaGece, 900); EL(g, T, { x: 540, y: 790, s: 2.0, kiyafet: 'gecelik', kas: 'uzgun', gulum: -.4, gozAcik: 1.0, bak: [.5, 0], yas: 1, yasDamla: aralik(lt, 0, d) }); } },
  C9: { renk: 'gece', vinyet: .6, kam: KAM(560, 860, 1.0, 1.06),
    ciz(g, lt, d, T) {
      arka(g, 'odaGece', odaGece, { olcek: 1.4, merkez: [300, 700], blur: 4 });
      oymaliAyna(g, 560, 820, 1.7, { parilti: .15, ic: g => { aynaOdasi(g);
        karakter(g, MURAT, { x: -70, y: -50, s: .58, t: T, T, ayna: true, kiyafet: 'pijama', kas: 'uzgun', gulum: .25, gozAcik: .75, bak: [.4, 0], don: .2 });
        YA(g, T, { x: 60, y: -30, s: .56, kiyafet: 'gecelik', kas: 'uzgun', gulum: -.2, gozAcik: .85, bak: [0, 0], konus: 0, yas: .8 }); } });
      karanlik(g, 560, 860, 520, 1300, .45, T);
    } },
  C10: { renk: 'gece', vinyet: .55, kam: KAM(540, 790, 1.0, 1.06),
    ciz(g, lt, d, T) { yakin(g, 'odaGece', odaGece, 900); EL(g, T, { x: 540, y: 790, s: 2.0, kiyafet: 'gecelik', kas: 'uzgun', gulum: -.3, gozAcik: .85, bak: [.5, .05], yas: 1, yasDamla: aralik(lt, 0, d) }); } },
  C10B: { renk: ['gece', 'sicak', .3], vinyet: .55, kam: KAM(560, 880, 1.0, 1.06),
    ciz(g, lt, d, T) { arka(g, 'odaGece', odaGece, { olcek: 1.15, merkez: [540, 800], blur: 1.5 }); sarilma2(g, T, { kas: 'uzgun', gulum: -.1, gozAcik: .5, yas: 1, konus: 0 }, { gozAcik: .55 }); } },
  C11: { renk: 'gece', vinyet: .65, kam: KAM(540, 780, 1.05, 1.15),
    ciz(g, lt, d, T) {
      arka(g, 'odaGeceAyna', odaGeceAyna);
      yastik(g, 540, 700, 760, 280, { t: T, gulX: 1e4 });
      MU(g, T, { x: 660, y: 740, s: 1.05, kiyafet: 'pijama', gozAcik: .05, kirpma: false, konus: 0, gulum: 0, egim: .08, kollar: { sol: { gizli: true }, sag: { gizli: true } } });
      EL(g, T, { x: 420, y: 750, s: 1.05, kiyafet: 'gecelik', kas: 'endise', gozAcik: .9, kirpma: false, bebek: .6, bak: [-.9, -.3], gulum: -.2, konus: 0, egim: -.06, kollar: { sol: { gizli: true }, sag: { gizli: true } } });
      arka(g, 'yatakOnGece', g => yatakOn(g, true));
      karanlik(g, 540, 800, 500, 1300, .4, T);
    } },

  // ═════ SAHNE 4 · GÖRÜMCENİN ODASI ═════
  D1: { renk: ['gece', 'korku', .3], giris: .4, vinyet: .7, kam: KAM(560, 860, 1.0, 1.08),
    ciz(g, lt, d, T) {
      arka(g, 'zerrinOdasi', zerrinOdasi);
      isikHalesi(g, 778, 1060, 520, '255,190,120', .4, T);
      oymaliAyna(g, 700, 720, .85, { ortu: 1 });
      ZE(g, T, { x: 330, y: 820, s: 1.35, kas: 'mutlu', gulum: .4, gozAcik: .7, kirpma: false, bebek: .6, bak: [.8, -.1], don: .35, isik: altIsik('255,190,120', .3) });
      karanlik(g, 520, 900, 450, 1300, .5, T);
    } },
  D2: { renk: ['gece', 'korku', .4], vinyet: .75, kam: KAM(560, 800, 1.3, 1.6),
    ciz(g, lt, d, T) {
      g.fillStyle = '#1e1418'; g.fillRect(-PAY, -PAY, W + PAY * 2, H + PAY * 2);
      const ac = ease(aralik(lt, .2, 1.6));
      oymaliAyna(g, 560, 820, 1.4, { ortu: 1 - ac, parilti: .3, ic: g => {
        aynaOdasi(g);
        yastik(g, 0, 20, 330, 120, { t: T, gulX: 1e4 });
        EL(g, T, { x: -40, y: 30, s: .45, kiyafet: 'gecelik', gozAcik: .05, kirpma: false, konus: 0, kollar: { sol: { gizli: true }, sag: { gizli: true } } });
        g.save(); g.fillStyle = '#8f9fc0'; g.beginPath(); g.moveTo(-180, 80); g.quadraticCurveTo(0, 50, 180, 80); g.lineTo(180, 300); g.lineTo(-180, 300); g.closePath(); g.fill(); cizgi(g, 3); g.restore(); } });
      if (ac < 1) elMitt(g, lerp(700, 1000, ac), lerp(380, 420, ac), 2.4, -.4, ZERRIN.ten, -1);
      karanlik(g, 560, 820, 500, 1200, .35, T);
    } },
  D3: { renk: 'korku', vinyet: .82, kirmiziVinyet: true, kam: KAM(560, 720, 1.5, 1.9),
    ciz(g, lt, d, T) {
      g.fillStyle = '#100c14'; g.fillRect(-PAY, -PAY, W + PAY * 2, H + PAY * 2);
      oymaliAyna(g, 560, 820, 1.7, { parilti: .4, ic: g => { aynaOdasi(g); YA(g, T, { x: 0, y: -40, s: .62, kiyafet: 'gecelik', kas: 'normal', gulum: .15, gozAcik: .85, kirpma: false, bebek: .45, donuk: true, bak: [0, 0] }); } });
    } },
  E1: { renk: 'normal', vinyet: 0, ekran: true,
    ciz(g, lt, d, T) { g.fillStyle = '#000'; g.fillRect(0, 0, W, H); if (lt > .03 && lt < .16) { g.fillStyle = 'rgba(150,10,30,.45)'; g.fillRect(0, 0, W, H); } } },
  E2: { renk: 'normal', vinyet: 0, ekran: true, ciz: soruKarti },
};
