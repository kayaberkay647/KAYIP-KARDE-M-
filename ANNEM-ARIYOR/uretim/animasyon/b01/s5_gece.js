// ANNEM ARIYOR 1. Bölüm — Çekim 27–41: 03.17. Annesi yeniden arar: "Ben kaza geçirmedim... Geliyor."
// Babası eve çamurlu ayakkabılarla döner; Defne annesini geri arar, kayıp telefon babasının cebinde çalar.
// Kadraj kuralı: her karakter baştan ayağa kadrajda.
const C = require('../cekirdek');
const O = require('../ortak');
const Kr = require('../karakter');
const Y = require('./yardim');
const A = require('./ortak1');
const E = require('./ev');
const { kis, lerp, ioCubic, yumusak, cikis, giris, sekil, rgba } = C;

const S = {};
const D = 'DEFNE_EV';
const KULAK = () => E.kulakKolu('kadin');
const koken = (ad, oturakY, sc) => { const k = Kr.K[ad], b = Kr.TIP[k.tip]; return oturakY - (b.kalcaY + 40) * sc * (k.olcek || 1); };
const otEl = (ad, x, oturakY, sc, kol, taraf, t) => A.elDunya(ad, x, koken(ad, oturakY, sc), sc, kol, taraf, t);
const nabiz = (t) => 0.85 + 0.15 * Math.sin(t * 7);
const cepNabiz = (t) => 0.7 + 0.3 * Math.abs(Math.sin(t * 5.5));

// yatağın kenarında, telefon kulağında
function yatakta(c, s, o = {}) {
  const L = E.defneOda(c, s, { telefon: false });
  const x = o.x || 470, sc = 0.78;
  A.oturan(c, s, D, x, 1440, 1650, sc, { kolL: o.kolL || 'saril', kolR: KULAK(), sonEl: E.elTelefon(1), bakis: o.bakis || [0.1, 0.3], egim: o.egim || 0, ifade: o.ifade });
  const [hx, hy] = otEl(D, x, 1440, sc, KULAK(), 1, s.t);
  A.karanlik(c, [...L.slice(1), [hx, hy, 700, 0.95]], 0.9);
}
// Defne kendi kapısının eşiğinde (koridor)
function esikteDefne(c, s, k, o = {}) {
  const dk = k.dkapi, x = dk.x + 10, zy = dk.zy, sc = E.korSc(zy);
  A.kisi(c, s, D, x, zy, sc, { bakis: o.bakis || [-0.8, -0.05], don: o.don == null ? -0.45 : o.don, kolL: o.kolL || 'kapi', kolR: o.kolR || 'yan', sonEl: o.sonEl, egim: o.egim || 0,
    ifade: o.ifade || { kas: -0.4, korku: 0.7, kasKalk: 0.6 } });
  return { x, zy, sc };
}

// 27 — Flaş → Telefon (insert): 03.17, "Annem arıyor", titreşim. (zil: annemin ninnisi)
S[27] = (c, s) => {
  O.kamera(c, s, { x: 540, y: 900, z: 1.06 }, { x: 540, y: 890, z: 1.14 }, { ease: (x) => x, el: 0.3 });
  E.telefonYakin(c, s, { ekran: E.ekranGelen({ t: s.t }), titre: 1, rot: 0.03 });
};

// 28 — Defne yatağın kenarında, telefon kulağında: "Anne...? Sen misin?"
S[28] = (c, s) => {
  O.kamera(c, s, { x: 480, y: 1290, z: 1.22 }, { x: 480, y: 1295, z: 1.3 }, { ease: (x) => x, el: 0.5 });
  yatakta(c, s, { egim: 0.02 * Math.sin(s.t * 20), ifade: { kas: -0.6, korku: 0.85, kasKalk: 0.8, yas: 0.3 } });
};

// 29 — Telefon (insert): arama ekranı (parazit): "Defne, kızım... beni dinle."
S[29] = (c, s) => {
  O.kamera(c, s, { x: 540, y: 860, z: 1.04 }, { x: 540, y: 820, z: 1.16 }, { ease: (x) => x, el: 0.4 });
  E.telefonYakin(c, s, { ekran: E.ekranKonusma({ t: s.t, sure: 1 + s.u, ses: s.agiz('ANNE'), parazit: 0.3 + 0.2 * Math.max(0, Math.sin(s.t * 11)) }), rot: 0.02 });
};

// 30 — Telefon (insert), kamera yaklaşır: "Ben kaza geçirmedim." (korku vuruşu)
S[30] = (c, s) => {
  const kv = A.efektAn(s, 'korku_vurus', 0, 2.23), p = E.darbe(s.u, kv, 0.6);
  O.kamera(c, s, { x: 540, y: 760, z: 1.16 + E.yumruk(s.u, kv, 0.14) }, { x: 540, y: 640, z: 1.5 + E.yumruk(s.u, kv, 0.14) }, { ease: (x) => x, el: 0.4, sars: p * 8 });
  E.telefonYakin(c, s, { ekran: E.ekranKonusma({ t: s.t, sure: 4 + s.u, ses: s.agiz('ANNE'), parazit: 0.3 + 0.7 * p }), rot: 0.02 });
};

// 31 — Defne ağlayarak: "Ne demek bu, anne? Neredesin?"
S[31] = (c, s) => {
  O.kamera(c, s, { x: 470, y: 1300, z: 1.32 }, { x: 468, y: 1302, z: 1.38 }, { ease: (x) => x, el: 0.8 });
  yatakta(c, s, { egim: 0.05 + 0.02 * Math.sin(s.t * 9), bakis: [0, 0.5], kolL: 'cene', ifade: { kas: -1, korku: 0.6, yas: 1 } });
};

// 32 — Koridor: sonunda dış kapı; kapı altından ışık, bir gölge geçer; kilitte anahtar döner. "Sakın kapıyı açma. Geliyor."
S[32] = (c, s) => {
  const an = A.efektAn(s, 'anahtar', 0, 2.08);
  O.kamera(c, s, { x: 540, y: 1150, z: 1.0 }, { x: 540, y: 1060, z: 1.75 }, { ease: yumusak, el: 0.5 });
  const don = ioCubic(kis((s.u - an - 0.08) / 0.35));
  const k = E.koridor(c, s, { gece: true, anahtar: Math.PI / 2 * don, kapiAltIsik: 0.4 + 0.5 * kis((s.u - 0.6) / 0.3), defneKapi: { acik: 0.6, icIsik: 0.3 } });
  // kapı altındaki ışığın önünden geçen ayaklar
  const g = kis((s.u - 1.1) / 0.9);
  if (g > 0 && g < 1) { c.save(); c.fillStyle = 'rgba(0,0,0,0.85)'; const gx = lerp(470, 590, g); c.fillRect(gx, 1162, 22, 10); c.fillRect(gx + 30, 1162, 22, 10); c.restore(); }
  const isik = [...k.isiklar, [540, 1300, 700, 0.3]];
  if (don > 0 && don < 1) isik.push([540 + 128 * 0.34 - 64, 1060, 120, 0.8]);
  A.karanlik(c, isik, 0.84);
  if (don > 0 && don < 1) C.isik(c, 584, 1062, 40, '#fff4d0', 0.6 * Math.sin(don * Math.PI));
};

// 33 — Telefon (insert): "Arama sona erdi · 00.31". (hat kesilir)
S[33] = (c, s) => {
  const h = A.efektAn(s, 'hat_kesildi', 0, 0.1);
  O.kamera(c, s, { x: 540, y: 880, z: 1.1 }, { x: 540, y: 880, z: 1.14 }, { ease: (x) => x, el: 0.3, sars: E.darbe(s.u, h, 0.3) * 4 });
  E.telefonYakin(c, s, { ekran: E.ekranBitti({ t: s.t, parazit: E.darbe(s.u, h, 0.5) }), rot: 0.02, isik: 0.7 });
};

// 34 — Koridor: dış kapı gıcırdayarak açılır, babam girer; Defne kendi kapısından bakar. "Babam eve döndü."
S[34] = (c, s) => {
  O.kamera(c, s, { x: 600, y: 1250, z: 1.15 }, { x: 590, y: 1245, z: 1.2 }, { ease: (x) => x, el: 0.5 });
  const ac = 0.85 * ioCubic(kis(s.u / 0.9));
  const ad = A.efektAn(s, 'ayak_koridor', 0, 1.0);
  const f = ioCubic(kis((s.u - ad) / 1.6));
  const zy = lerp(1160, 1300, f);
  const baba = (q) => A.kisi(q, s, 'BABA_MONT', 540, zy, E.korSc(zy), { bakis: [0.3, 0.1], yuru: f > 0 && f < 1 ? s.t * 6 : null, ifade: { kas: 0.2 } });
  const k = E.koridor(c, s, { gece: true, kapiAcik: ac, defneKapi: { acik: 0.6, icIsik: 0.3 }, disari: zy < 1170 ? baba : null });
  esikteDefne(c, s, k, { bakis: [-0.85, -0.05], ifade: { kas: -0.3, korku: 0.8, kasKalk: 0.7 } });
  if (zy >= 1170) baba(c);
  A.karanlik(c, [...k.isiklar, [540, 1400, 700, 0.3]], 0.84);
};

// 35 — Paspasta çamurlu ayakkabılar, toprak izi (insert). "Ayakkabılarında taze toprak vardı."
S[35] = (c, s) => {
  O.kamera(c, s, { x: 540, y: 960, z: 1.0 }, { x: 520, y: 940, z: 1.16 }, { ease: yumusak, el: 0.3 });
  E.ayakkabiYakin(c, s);
  A.karanlik(c, [[540, 900, 1100, 0.9]], 0.6);
};

// 36 — Babam koridorda, Defne'ye bakar: "Uyumadın mı, Defne?"
S[36] = (c, s) => {
  O.kamera(c, s, { x: 600, y: 1180, z: 1.28 }, { x: 600, y: 1175, z: 1.33 }, { ease: (x) => x, el: 0.4 });
  const k = E.koridor(c, s, { gece: true, defneKapi: { acik: 0.6, icIsik: 0.3 } });
  esikteDefne(c, s, k, { ifade: { kas: -0.3, korku: 0.9, kasKalk: 0.8 }, kolR: 'arka' });
  const zy = 1420, sc = E.korSc(zy);
  A.kisi(c, s, 'BABA_MONT', 520, zy, sc, { bakis: [0.85, -0.05], don: 0.4, ifade: { kas: 0.15 }, kolL: 'yan', kolR: 'yan', nefes: false });
  A.karanlik(c, [...k.isiklar, [520, zy - 420, 560, 0.55], [540, 1450, 700, 0.3]], 0.84);
};

// 37 — Defne kapı eşiğinde (telefonu arkasında saklar): "Su içecektim, baba."
S[37] = (c, s) => {
  O.kamera(c, s, { x: 875, y: 1200, z: 1.78 }, { x: 872, y: 1195, z: 1.84 }, { ease: (x) => x, el: 0.6 });
  const k = E.koridor(c, s, { gece: true, defneKapi: { acik: 0.6, icIsik: 0.3 } });
  const tr = Math.sin(s.t * 32) * 1.2;
  esikteDefne(c, s, k, { bakis: [-0.85, 0.05], don: -0.35, kolR: 'arka', kolL: 'yan', egim: 0.01 * tr, ifade: { kas: -0.5, korku: 0.7, kasKalk: 0.5, gulus: 0.1 } });
  const dk = k.dkapi;
  A.karanlik(c, [...k.isiklar, [dk.x, dk.zy - 330, 520, 0.55]], 0.84);
};

// 38 — Telefon (insert): "Annem aranıyor..." "Odama dönüp annemi geri aradım."
S[38] = (c, s) => {
  O.kamera(c, s, { x: 540, y: 880, z: 1.05 }, { x: 540, y: 860, z: 1.16 }, { ease: (x) => x, el: 0.3 });
  E.telefonYakin(c, s, { ekran: E.ekranGiden({ t: s.t }), rot: -0.02 });
};

// 39 — Koridor: babamın montunun cebinde bir telefon çalar; ışığı cepten sızar (insert). (zil: annemin ninnisi)
S[39] = (c, s) => {
  const z = A.efektAn(s, 'zil_ninni', 0, 0.2);
  O.kamera(c, s, { x: 560, y: 1150, z: 1.0 }, { x: 640, y: 1260, z: 1.2 }, { ease: yumusak, el: 0.4 });
  const ci = s.u < z ? 0 : cepNabiz(s.t) * kis((s.u - z) / 0.1);
  E.montYakin(c, s, ci, s.t);
  A.karanlik(c, [[715, 1330, 520, 0.95 * ci], [540, 700, 900, 0.35]], 0.88);
};

// 40 — Defne aralık kapıdan bakar, donakalmış; telefon kulağında. "Annemin kaybolan telefonu babamın cebinde çalıyordu."
S[40] = (c, s) => {
  O.kamera(c, s, { x: 600, y: 1245, z: 1.15 }, { x: 590, y: 1235, z: 1.24 }, { ease: (x) => x, el: 0.4 });
  const ci = cepNabiz(s.t);
  const k = E.koridor(c, s, { gece: true, mont: true, cepIsik: ci, t: s.t, defneKapi: { acik: 0.6, icIsik: 0.3 } });
  const d = esikteDefne(c, s, k, { bakis: [-0.95, -0.05], don: -0.5, kolL: 'yan', kolR: KULAK(), sonEl: E.elTelefon(1), ifade: { kas: -0.6, korku: 1, kasKalk: 1 } });
  const [hx, hy] = A.elDunya(D, d.x, d.zy, d.sc, KULAK(), 1, s.t);
  A.karanlik(c, [...k.isiklar, [hx, hy, 380, 0.85]], 0.86);
};

// 41 — Telefon cebinde: ekranda "Defne arıyor" → babam koridorda, annemin telefonu elinde, Defne'ye bakar: "Kimi arıyorsun, Defne?" → korku vuruşu → siyah
S[41] = (c, s) => {
  const kes = 1.15, kv = A.efektAn(s, 'korku_vurus', 0, 2.76), p = E.darbe(s.u, kv, 0.6);
  if (s.u < kes) {
    O.kamera(c, s, { x: 700, y: 1050, z: 1.15 }, { x: 705, y: 1040, z: 1.22 }, { ease: (x) => x, el: 0.3, bas: 0, son: kes });
    E.montYakin(c, s, cepNabiz(s.t), s.t, { disari: 0.55 });
    A.karanlik(c, [[715, 1000, 700, 1], [540, 600, 700, 0.3]], 0.88);
    return;
  }
  O.kamera(c, s, { x: 540, y: 1185, z: 1.26 + E.yumruk(s.u, kv, 0.16) }, { x: 540, y: 1165, z: 1.42 + E.yumruk(s.u, kv, 0.16) }, { ease: (x) => x, el: 0.4, bas: kes, sars: p * 7 });
  const k = E.koridor(c, s, { gece: true, mont: true, cepIsik: 0, t: s.t, defneKapi: { acik: 0.6 } });
  const zy = 1460, sc = E.korSc(zy), ad = 'BABA_KAZAK';
  const kol = Y.kolIK('erkek', 1, [118, -700]);
  const parla = 0.45 + 0.45 * kis((s.u - kv) / 0.12); // vuruşta gözlük camları ekran ışığıyla parlar
  A.kisi(c, s, ad, 540, zy, sc, { bakis: [0, 0.02], ifade: { kas: 0.7 }, kolL: 'yan', kolR: kol, nefes: false, gozlukIsik: `rgba(170,205,255,${parla})`,
    sonEl: (q, eL, eR) => { O.telefon(q, eR[0] - 6, eR[1] - 66, 74, 148, (cc, ex, ey, ew, eh) => { cc.fillStyle = '#1a2240'; cc.fillRect(ex, ey, ew, eh); E.ayAvatar(cc, ex + ew / 2, ey + eh * 0.25, ew * 0.24); cc.fillStyle = '#fff'; cc.font = `bold ${Math.round(ew * 0.2)}px Sans2`; cc.textAlign = 'center'; cc.fillText('Defne', ex + ew / 2, ey + eh * 0.5); cc.fillStyle = '#34c759'; cc.beginPath(); cc.arc(ex + ew * 0.72, ey + eh * 0.82, ew * 0.11, 0, 7); cc.fill(); cc.fillStyle = '#e5484d'; cc.beginPath(); cc.arc(ex + ew * 0.28, ey + eh * 0.82, ew * 0.11, 0, 7); cc.fill(); }, { rot: 0.04 }); } });
  const [hx, hy] = A.elDunya(ad, 540, zy, sc, kol, 1, s.t);
  C.isik(c, hx, hy - 40, 300, E.EKRAN_ISIK, 0.5);
  const son = s.u > kv ? 1 - 0.7 * kis((s.u - kv) / 0.15) : 1;
  A.karanlik(c, [[hx - 20, hy - 120, 560, 0.95], ...k.isiklar.map(([x, y, r, a]) => [x, y, r, a * son * 0.4])], 0.9);
};

module.exports = S;
