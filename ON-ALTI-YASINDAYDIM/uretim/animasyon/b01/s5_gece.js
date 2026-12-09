// 16 YAŞINDAYDIM 1. Bölüm — Çekim 38–48: gece yarısı; ninni, kilitli kapıdan üç vuruş, çeyiz sandığı, Gülizar'ın notu, Hatice lambayı üfler
// Kadraj kuralı: her karakter baştan ayağa kadrajda (kontrol: BOLUM=01 node kadraj.js).
const C = require('../cekirdek');
const O = require('../ortak');
const A = require('./ortak1');
const { kis, lerp, ioCubic, yumusak, cikis, giris } = C;

const S = {};
const ODA = A.ODA;
const LKOL = [22, -40]; // lamba taşıyan kol
const ay = [230, 750, 520, 0.4]; // pencereden ay ışığı
// koridorda derinliğe göre ölçek (zemin genişliğiyle orantılı)
const genis = (y) => 280 + (y - 1170) / 1730 * 2040;
const korSc = (y) => 0.74 * genis(y) / genis(1700);
// tek vuruşun sönümlü titreşimi
const darbe = (u, anlar, sure = 0.25) => anlar.reduce((m, a) => Math.max(m, u >= a && u < a + sure ? 1 - (u - a) / sure : 0), 0);

// Zelal (gecelik) lamba ile
const zelalLamba = (c, s, x, zy, sc, o = {}) => {
  A.kisi(c, s, 'ZELAL_GECE', x, zy, sc, { kolL: 'yan', kolR: LKOL, sonEl: A.elLamba(s.t, o.yanik == null ? 1 : o.yanik), ...o });
  return A.lambaAlevi('ZELAL_GECE', x, zy, sc, LKOL, s.t);
};

// 38 — Siyahtan: Zelal'in odası, gaz lambası; köşede oyma çeyiz sandığı. "Odamda eski bir / çeyiz sandığı vardı."
S[38] = (c, s) => {
  O.kamera(c, s, { x: 600, y: 1400, z: 1.4 }, { x: 610, y: 1440, z: 1.7 }, { ease: (x) => x, el: 0.3 });
  const L = A.zelalOda(c, s, { lamba: 0.7 });
  A.karanlik(c, [...L, ay, [ODA.sx, 1450, 420, 0.4]], 0.84);
};

// 39 — Zelal yer yatağında, uyanık; ninni başlayınca başını kaldırıp kapıya bakar. "Gece yarısı biri / ninni söylemeye başladı."
S[39] = (c, s) => {
  O.kamera(c, s, { x: 400, y: 1330, z: 1.15 }, { x: 420, y: 1330, z: 1.24 }, { ease: yumusak, el: 0.5 });
  const L = A.zelalOda(c, s, { lamba: 0.6 });
  const kalk = ioCubic(kis((s.u - 1.2) / 0.6));
  A.oturan(c, s, 'ZELAL_GECE', 200, 1630, 1712, 0.78, { bakis: [lerp(0.1, 0.85, kalk), lerp(0.5, -0.1, kalk)], don: 0.3 * kalk, egim: 0.04 * (1 - kalk),
    ifade: { kas: -0.5, korku: 0.15 + 0.7 * kalk, kasKalk: 0.6 * kalk }, kolL: 'saril', kolR: 'saril', nefes: true });
  A.karanlik(c, [...L, ay], 0.84);
};

// 40 — Karanlık koridor: Zelal elinde lamba, kilitli kapıya doğru yürür (arkadan). "Ses kilitli odadan / geliyordu."
S[40] = (c, s) => {
  O.kamera(c, s, { x: 540, y: 1190, z: 1.0 }, { x: 540, y: 1150, z: 1.08 }, { ease: yumusak, el: 0.8 });
  const L = A.konakKoridor(c, s, { lamba: 0, kapiIsik: 0.9 });
  const zy = lerp(1760, 1430, s.u / s.d), sc = korSc(zy);
  const [fx, fy] = zelalLamba(c, s, 540, zy, sc, { yon: 'arka', yuru: s.t * 6 });
  A.karanlik(c, [...L, [fx, fy - 40, 820 * sc * A.titre(s.t), 1]], 0.9);
};

// 41 — Kapının dibinde Zelal (arkadan); ninni susar. "Kim var / orada?"
S[41] = (c, s) => {
  O.kamera(c, s, { x: 540, y: 1080, z: 1.75 }, { x: 540, y: 1070, z: 1.85 }, { ease: yumusak, el: 0.5 });
  const g = kis((s.u - 1.9) / 0.6);
  const L = A.konakKoridor(c, s, { lamba: 0, kapiIsik: 0.9, golge: g > 0 && g < 1 ? 0.95 * Math.sin(g * Math.PI) : 0, golgeX: 1 - g });
  const zy = 1290, sc = korSc(zy);
  const [fx, fy] = zelalLamba(c, s, 600, zy, sc, { yon: 'arka' });
  A.karanlik(c, [...L, [fx, fy - 30, 620 * sc * A.titre(s.t), 1]], 0.9);
};

// 42 — Kapı (insert): içeriden üç vuruş, kapı altındaki ışık söner, asma kilit sarsılır.
S[42] = (c, s) => {
  const kv = A.efektAn(s, 'kapi_vurma', 0, 0.15), ka = A.efektAn(s, 'asma_kilit', 0.15, 2.05), ks = A.efektAn(s, 'korku_vurus', 0, 1.9);
  const vur = darbe(s.u, [kv + 0.23, kv + 0.52, kv + 0.9]);
  const kilit = s.u > ka && s.u < ka + 0.6 ? Math.sin((s.u - ka) / 0.6 * Math.PI) : 0;
  O.kamera(c, s, { x: 540, y: 1040, z: 2.9 }, { x: 540, y: 1050, z: 3.15 }, { ease: (x) => x, el: 0.3, sars: vur * 5 + kilit * 2 });
  const son = s.u > ks ? 1 - kis((s.u - ks) / 0.1) : 1;
  const L = A.konakKoridor(c, s, { lamba: 0, kapiIsik: 0.95 * son, vur, sars: kilit });
  A.karanlik(c, [...L, [600, 1260, 420 * A.titre(s.t), 0.75]], 0.9);
};

// 43 — Zelal odasına koşar; arkasında kapı kendiliğinden çarpar. "Koşarak odama / döndüm."
S[43] = (c, s) => {
  const CARP = A.efektAn(s, 'kapi_kapan', 0.27, 1.97); // plan OZEL: ses 0.4 sn öne kaydırılır, çarpma kaydın 0.67. sn'sinde
  const kap = ioCubic(kis((s.u - 1.6) / (CARP - 1.6)));
  O.kamera(c, s, { x: 620, y: 1320, z: 1.1 }, { x: 600, y: 1320, z: 1.14 }, { ease: yumusak, el: 0.5, sars: s.u > CARP && s.u < CARP + 0.3 ? 5 : 0 });
  const L = A.zelalOda(c, s, { lamba: 0.5, kapiAcik: 1 - kap, kapiSars: s.u > CARP ? s.u - CARP : 0 });
  const p = giris(kis(s.u / 0.9));
  const zy = lerp(1575, 1720, p), sc = lerp(0.74, 0.8, p), x = lerp(910, 560, p);
  const don = s.u < 0.9 ? -0.3 : 0.35, irk = s.u > CARP ? 1 : 0;
  const [fx, fy] = zelalLamba(c, s, x, zy, sc, { yuru: p < 1 ? s.t * 15 : null, don, bakis: [s.u < 0.9 ? -0.6 : 0.8, 0], egim: s.u < 0.9 ? -0.05 : 0,
    ifade: { korku: 0.7 + 0.3 * irk, kasKalk: 0.6 + 0.4 * irk } });
  A.karanlik(c, [...L, ay, [fx, fy - 40, 620 * A.titre(s.t), 0.9]], 0.86);
};

// 44 — Zelal donakalır; çeyiz sandığının kapağı gıcırdayarak kendiliğinden aralanır. "Sandığın kapağı / açılmıştı."
S[44] = (c, s) => {
  O.kamera(c, s, { x: 470, y: 1350, z: 1.2 }, { x: 490, y: 1360, z: 1.28 }, { ease: yumusak, el: 0.6 });
  const ac = 0.45 * ioCubic(kis((s.u - 0.2) / 0.6));
  const L = A.zelalOda(c, s, { lamba: 0.5, sandikAcik: ac });
  const [fx, fy] = zelalLamba(c, s, 330, 1730, 0.8, { don: 0.3, bakis: [0.8, 0.3], ifade: { korku: 0.9, kasKalk: 0.8 }, nefes: true });
  A.karanlik(c, [...L, ay, [fx, fy - 40, 640 * A.titre(s.t), 0.95]], 0.86);
};

// 45 — Sandığın içi (insert): katlanmış al duvak; üstünde işlenmiş isim. "İçinde bir duvak vardı. / Üstünde bir isim: Gülizar."
S[45] = (c, s) => {
  O.kamera(c, s, { x: 540, y: 940, z: 1.0 }, { x: 540, y: 880, z: 1.16 }, { ease: (x) => x, el: 0.3 });
  A.sandikIci(c, s, { isim: ioCubic(kis((s.u - 1.8) / 1.4)) });
  A.karanlik(c, [[620, 860, 1100 * A.titre(s.t), 1]], 0.55);
};

// 46 — Duvağın altında el yazısı not (insert). "Kaç. / Beni dere almadı."
S[46] = (c, s) => {
  const sok = s.u > 1.9 && s.u < 2.2;
  O.kamera(c, s, { x: 540, y: 980, z: 1.0 }, { x: 540, y: 960, z: s.u > 1.9 ? 1.18 : 1.08 }, { ease: yumusak, el: 0.4, sars: sok ? 4 : 0 });
  A.notKagidi(c, s, { ac: ioCubic(kis((s.u - 0.1) / 0.6)) });
  A.karanlik(c, [[620, 900, 1100 * A.titre(s.t), 1]], 0.5);
};

// Hatice kapıda (lambalı)
const HK = { x: ODA.kx + ODA.kw / 2, zy: ODA.zem, sc: 0.76 };
const haticeKapi = (c, s, o = {}) => {
  const kol = o.kolR || LKOL, yanik = o.yanik == null ? 1 : o.yanik;
  A.kisi(c, s, 'HATICE', HK.x, HK.zy, HK.sc, { bakis: [-0.6, 0.1], don: -0.25, ifade: { kas: 0.8 }, kolL: 'onde', kolR: kol, sonEl: A.elLamba(s.t, yanik), ...o });
  return A.lambaAlevi('HATICE', HK.x, HK.zy, HK.sc, kol, s.t);
};
const notEl = (q, eL, eR) => { const x = (eL[0] + eR[0]) / 2, y = (eL[1] + eR[1]) / 2 - 20; q.save(); q.translate(x, y); q.rotate(-0.08); C.sekil(q, C.yuvarlakDik(-46, -56, 92, 112, 4), '#efe4c8', { lw: 3 }); q.restore(); };

// 47 — Kapı gıcırdayarak açılır: eşikte lambasıyla Hatice. "O sandığı / kim açtı, gelin?"
S[47] = (c, s) => {
  O.kamera(c, s, { x: 640, y: 1320, z: 1.15 }, { x: 660, y: 1320, z: 1.2 }, { ease: yumusak, el: 0.5 });
  const ac = ioCubic(kis(s.u / 0.8));
  const L = A.zelalOda(c, s, { lamba: 0.45, kapiAcik: ac, sandikAcik: 0.45 });
  // Hatice yalnızca açılan aralıktan görünür
  c.save(); c.beginPath(); c.rect(ODA.kx + ODA.kw * (1 - ac), -2000, 4000, 6000); c.clip();
  const [hx, hy] = haticeKapi(c, s);
  c.restore();
  A.kisi(c, s, 'ZELAL_GECE', 400, 1730, 0.8, { don: 0.35, bakis: [s.u < 0.3 ? 0 : 0.85, 0], ifade: { korku: 1, kasKalk: 0.9 }, kolL: 'onde', kolR: 'onde', sonEl: notEl, nefes: true });
  A.karanlik(c, [...L, ay, [hx, hy - 60, 760 * A.titre(s.t) * (0.3 + 0.7 * ac), 1]], 0.86);
};

// 48 — Zelal donakalır; Hatice lambayı yüzüne kaldırır ve üfler. Lamba söner. Siyah. "Gülizar da / çok meraklıydı."
S[48] = (c, s) => {
  const SON = A.efektAn(s, 'lamba_ufle', 0.12, 3.85);
  const kalk = ioCubic(kis((s.u - 2.9) / 0.6));
  const sonme = s.u < SON ? 1 : 0;
  O.kamera(c, s, { x: 660, y: 1320, z: 1.2 }, { x: 690, y: 1300, z: 1.3 }, { ease: yumusak, el: 0.75 });
  const L = A.zelalOda(c, s, { lamba: 0.45 * sonme, kapiAcik: 1, sandikAcik: 0.45 });
  const kol = [lerp(LKOL[0], -14, kalk), lerp(LKOL[1], -150, kalk)];
  const ufle = s.u > SON - 0.15 && s.u < SON + 0.1;
  const [hx, hy] = haticeKapi(c, s, { kolR: kol, yanik: s.u < SON ? A.titre(s.t * (ufle ? 4 : 1)) : 0, ifade: { kas: 0.9 }, bakis: [-0.6 * (1 - kalk), 0.1], ...(ufle ? { agiz: 0.5 } : {}) });
  A.kisi(c, s, 'ZELAL_GECE', 400, 1730, 0.8, { don: 0.35, bakis: [0.85, -0.05], ifade: { korku: 1, kasKalk: 1, yas: 0.5 }, kolL: 'onde', kolR: 'onde', sonEl: notEl });
  if (s.u < SON) A.karanlik(c, [...L, [hx, hy - 50, (700 + 300 * kalk) * A.titre(s.t), 1], [230, 750, 420, 0.25]], 0.88);
  else { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#000'; c.fillRect(0, 0, C.W, C.H); c.restore(); }
};

module.exports = S;
