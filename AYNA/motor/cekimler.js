// AYNA — 34 çekim + ekran yazıları + kare çizimi
/* global THREE, ZAMAN */
const CK = {};
let POST = {};
const PI = Math.PI;
// çekim içindeki bir kelimenin yerel zamanı
function kz(s, kel, sira = 0) {
  let n = 0;
  for (const w of ZAMAN.kelime) if (w.a >= s.c.a - 0.05 && w.a < s.c.b && w.k.toLocaleLowerCase('tr').replace(/[^a-zçğıöşü]/g, '').startsWith(kel)) { if (n++ === sira) return w.a - s.c.a; }
  return s.d * 0.5;
}
const BAS = (k) => k.bas.getWorldPosition(V()).add(V(0, 0.65, 0));
function ayna(ad, o = {}) {   // banyo/yatak + yansıma dünyası
  const st = goster(ad); st.cam.visible = o.cam !== false;
  if (st.arka) st.arka.visible = !!o.kirik; if (o.kirik) st.a.visible = false;
  return st;
}
function konus(k, s, hiz = 14, g = 0.7) { return Math.max(0, Math.sin(s.t * hiz)) * g; }

// 1 — Gece kasaba üzerinde uçuş. "Bu kasabada tek bir kural var:"
CK.kasaba = (s) => { isik('gece', { sis: [60, 160] }); goster('kasaba'); kamera([0, 34, 70], [0, 20, 34], [0, 6, -10], [0, 5, 0], s.p, (x) => x); };
// 2 — Yatak odası, ayna; önünde çocuk. "Gece yarısı aynaya bakma."
CK.ayna12 = (s) => {
  isik('icGece'); ayna('yatak'); NOKTA.intensity = 0.9; NOKTA.position.set(-6, 3.8, 1.6);
  const k = al('COCUK').koy(0.2, 0, 2.6, PI); k.yuz({ ifade: { gulus: 0.2 } }); yansit('COCUK');
  kamera([1.6, 4.8, 13], [1.2, 4.6, 11.2], [-0.3, 3.6, 0], [-0.2, 3.8, 0], s.p);
};
// 3 — Yansıma sırıtır, cama doğru yürür. "Çünkü saat tam on ikide yansıman camdan dışarı çıkıyor"
CK.cikis = (s) => {
  isik('icGece'); const st = ayna('yatak'); NOKTA.intensity = 0.9; NOKTA.position.set(-6, 3.8, 1.6);
  const k = al('COCUK').koy(0.4, 0, 3.4, PI); k.yuz({ ifade: { korku: 1 } });
  const y = kisi('COCUK@'); y.g.visible = true; const g = cik((s.u - 0.6) / 2.4);
  y.koy(0.4, 0, lerp(3.4, 0.4, g), PI); y.yuz({ ifade: { kotu: 1 } }); if (g > 0 && g < 1) y.yuru(s.t * 9, 0.5); y.kolAci(0, -1.3 * g); y.kolAci(1, -1.3 * g);
  st.cam.material.opacity = 0.1 + 0.4 * Math.max(0, Math.sin(s.t * 20)) * g;
  kamera([3.8, 4.6, 12.2], [3.2, 4.4, 10.8], [-0.6, 3.6, 0], [-0.4, 3.8, 0], s.p);
  POST.vurus = s.u > s.d - 0.2 ? 0.5 : 0;
};
// 4 — Gerçek çocuk aynada kalır, yansıma dışarıda sırıtarak yürür. "ve sen aynanın içinde kalıyorsun."
CK.icinde = (s) => {
  isik('icGece'); ayna('yatak'); NOKTA.intensity = 0.9; NOKTA.position.set(-6, 3.8, 1.6);
  const y = kisi('COCUK@'); y.g.visible = true; y.koy(0.2, 0, 1.0, PI); y.yuz({ ifade: { korku: 1 }, agiz: 0.4 + konus(y, s, 10, 0.5) });
  const v = Math.sin(s.t * 14); y.kolAci(0, -1.5 + v * 0.25); y.kolAci(1, -1.5 - v * 0.25);
  const k = al('COCUK').koy(lerp(1.0, 1.6, s.p), 0, lerp(3.4, 6.0, s.p), 0.15); k.yuru(s.t * 8, 0.45); k.yuz({ ifade: { kotu: 1 } });
  kamera([-2.6, 4.6, 11.5], [-2.2, 4.4, 10.5], [0.4, 3.8, 1], [0.4, 3.8, 1], s.p);
};
// 5 — Anne aynayı örtüyle kapatır. "Bu yüzden herkes yatmadan önce aynasını örter."
CK.ortu = (s) => {
  isik('icGece'); const st = ayna('yatak'); NOKTA.intensity = 1.0; NOKTA.position.set(-6, 3.8, 1.6);
  const a = al('ANNE').koy(2.9, 0, 2.6, -2.6); a.yuz({ ifade: { gulus: 0.3 } }); yansit('ANNE');
  const g = yum((s.u - 0.3) / 1.6), h = 7.2 * g;
  st.ortu.visible = g > 0; st.ortu.scale.set(4.1, Math.max(0.01, h), 1); st.ortu.position.set(0, 7.2 - h / 2, 0.32);
  a.uzan(1, V(1.6, 7.2 - h + 0.4, 0.4)); a.uzan(0, V(1.2, 7.2 - h + 0.6, 0.4)); yansit('ANNE');
  kamera([-1.5, 5.0, 13.4], [-1.2, 4.8, 12.4], [0.8, 3.8, 0.5], [0.8, 3.8, 0.5], s.p);
};
// 6 — Gündüz, ben ve Mert sokakta el sallar. "En yakın arkadaşım Mert'le gizli bir tokalaşmamız var:"
CK.dostlar = (s) => {
  isik('gun', { sis: [80, 200], gok: '#8fd0ff' }); goster('kasabaGun');
  const b = al('BEN').koy(-1.7, 0, 10, 0.15), m = al('MERT').koy(1.7, 0, 10, -0.15);
  b.yuz({ ifade: { gulus: 1 } }); m.yuz({ ifade: { gulus: 1 } });
  b.kolAci(0, 0, -2.6 - Math.sin(s.t * 9) * 0.35); m.kolAci(1, 0, 2.6 + Math.sin(s.t * 9 + 1) * 0.35);
  kamera([0, 4.6, 24], [0, 4.2, 20.5], [0, 3.4, 10], [0, 3.4, 10], s.p);
};
// tokalaşma: sağ el, yumruk, dirsek
function tokalas(s, A, B, bekle = false) {
  const a = al(A), b = al(B);
  a.koy(-1.55, 0, 0, PI / 2); b.koy(1.55, 0, 0, -PI / 2);
  const t1 = kz(s, 'yumruk'), t2 = kz(s, 'dirsek'), t0 = bekle ? kz(s, 'sağ', 1) - 0.1 : 0;
  if (s.u < t0) { b.uzan(0, V(0, 3.0, -0.05)); a.yuz({ ifade: { gulus: 0.5 } }); b.yuz({ ifade: { gulus: 0.8 } }); return [a, b]; }
  if (s.u < t1) { const hy = 3.0 + Math.sin(s.t * 16) * 0.25 * cik((s.u - t0) / 0.2); a.uzan(0, V(0, hy, 0.05)); b.uzan(0, V(0, hy, -0.05)); }
  else if (s.u < t2) { const v = cik((s.u - t1) / 0.2); a.uzan(0, V(lerp(-0.6, 0, v), 3.7, 0)); b.uzan(0, V(lerp(0.6, 0, v), 3.7, 0)); POST.pop = Math.max(0, 1 - Math.abs(s.u - t1 - 0.2) * 6); }
  else { const v = cik((s.u - t2) / 0.25); a.uzan(0, V(0, 5.6, 0)); b.uzan(0, V(0, 5.6, 0)); a.g.position.x = lerp(-1.55, -1.1, v); b.g.position.x = lerp(1.55, 1.1, v); POST.pop = Math.max(0, 1 - Math.abs(s.u - t2 - 0.25) * 6); }
  a.yuz({ ifade: { gulus: 1 } }); b.yuz({ ifade: { gulus: 1 } });
  return [a, b];
}
// 7 — "Sağ el, yumruk, dirsek."
CK.tokalasma = (s) => { isik('gun', { sis: [60, 200] }); goster('kasabaGun'); tokalas(s, 'BEN', 'MERT'); for (const k of [kisi('BEN'), kisi('MERT')]) k.g.position.z += 10; kamera([0.5, 4.4, 19.6], [0, 4.2, 18.8], [0, 3.4, 10], [0, 3.6, 10], s.p); };
// 8 — Yatılı gece: pijamalı ikisi yatakta oturur. "Bir cuma gecesi Mert bende kaldı."
function otur(k, x, y, z, ry) { k.koy(x, y - 2, z, ry); k.bac[0].rotation.x = -PI / 2; k.bac[1].rotation.x = -PI / 2; return k; }
CK.yatili = (s) => {
  isik('icGece', { hemi: 0.55 }); ayna('yatak'); NOKTA.intensity = 1.4; NOKTA.position.set(-6, 4, 1.8);
  const b = otur(al('BEN_PJ'), -3.4, 2.2, 4.4, PI / 2), m = otur(al('MERT_PJ'), -3.4, 2.2, 6.9, PI / 2);
  b.yuz({ ifade: { gulus: 1 } }); m.yuz({ ifade: { gulus: 1 }, agiz: konus(m, s, 12, 0.5) });
  b.kolAci(0, -0.8); b.kolAci(1, -0.6); m.kolAci(1, -0.9 - Math.sin(s.t * 6) * 0.3);
  kamera([5.8, 5.6, 5.4], [5.0, 5.2, 5.6], [-2.6, 3.4, 5.6], [-2.6, 3.5, 5.6], s.p);
};
// 9 — Dijital saat 23:59. "Saat on ikiye bir dakika vardı"
CK.saat2359 = (s) => { isik('icGece'); goster('saat'); saat('23:59', Math.floor(s.t * 2) % 2 === 0 || s.p < 0.5 ? 1 : 1); kamera([0, 2.4, 11], [0, 2.0, 9.2], [0, 1.4, 0], [0, 1.45, 0], s.p); POST.vin = 0.6; };
// 10 — Banyo aynasının örtüsü kayıp yere düşer. "ve banyodaki aynanın örtüsü yere düşmüştü."
CK.ortuDusur = (s) => {
  isik('icGece'); const st = ayna('banyo'); saat('23:59'); NOKTA.intensity = 0.6; NOKTA.position.set(0, 8.5, 6);
  const g = yum((s.u - 0.4) / 1.4); st.ortu.visible = true;
  st.ortu.scale.set(4.6, 4.2, 1); st.ortu.position.set(0, lerp(5.65, 1.6, g * g), lerp(0.3, 2.9, g)); st.ortu.rotation.x = lerp(0, -1.45, g);
  kamera([0.6, 5.8, 11.5], [0.4, 5.6, 9.5], [0, 5.0, 0], [0, 5.2, 0], s.p);
};
// 11 — Mert aynanın önünde dişlerini fırçalar. "Mert dişlerini fırçalıyordu."
function fircalat(k, s, hiz = 18) {
  k.eleKoy(0, AKS.firca); const h = BAS(k).add(V(0, -0.15, -0.9)); h.x += Math.sin(s.t * hiz) * 0.25; k.uzan(0, h);
}
CK.fircala = (s) => {
  isik('icGece'); ayna('banyo'); saat('23:59'); NOKTA.intensity = 0.7; NOKTA.position.set(0, 8.5, 6);
  const m = al('MERT_PJ').koy(0.2, 0, 3.3, PI); m.yuz({ ifade: { gulus: 0.3 } }); fircalat(m, s);
  const y = yansit('MERT_PJ'); y.eleKoy(0, AKS.firca2);
  kamera([2.4, 6.2, 9.6], [2.0, 6.0, 8.6], [0, 5.0, 0], [0, 5.1, 0], s.p);
};
// 12 — Kapıda ben bağırırım; aynadaki Mert sırıtır, saat 00:00. "Bağırdım ama çok geçti."
CK.bagir = (s) => {
  isik('icGece'); ayna('banyo'); NOKTA.intensity = 0.7; NOKTA.position.set(0, 8.5, 6);
  const t2 = kz(s, 'ama');
  if (s.u < t2) {
    saat('23:59');
    const b = al('BEN_PJ').koy(3.0, 0, 14.2, PI + 0.3); b.yuz({ ifade: { korku: 1 }, agiz: 0.9 }); b.kolAci(0, -1.6); b.kolAci(1, -1.3, 0.3);
    kamera([-1.2, 5.8, 5.6], [-1.0, 5.7, 6.6], [3.0, 4.4, 14.2], [3.0, 4.6, 14.2], (s.u) / t2);
  } else {
    saat('00:00');
    const m = al('MERT_PJ').koy(1.4, 0, 3.3, PI); m.yuz({}); fircalat(m, s, 0); const y = yansit('MERT_PJ'); y.eleKoy(0, AKS.firca2); y.yuz({ ifade: { kotu: 1 } });
    kamera([-1.6, 5.5, 5.2], [-1.4, 5.4, 4.6], [1.4, 5.0, -3.3], [1.4, 5.1, -3.3], (s.u - t2) / (s.d - t2));
    POST.flas = Math.max(0, 1 - (s.u - t2) * 4) * 0.8; POST.vurus = 1;
  }
};
// 13 — Sabah mutfak: Mert gülümseyerek gelir. "Sabah Mert kahvaltıya gülümseyerek geldi."
CK.kahvalti = (s) => {
  isik('sabah', { gok: '#f4d88a' }); goster('mutfak');
  const b = otur(al('BEN'), -4.6, 2.15, 0.6, PI / 2); b.yuz({ bak: 1, ifade: { gulus: 0.6 } }); b.kolAci(0, -1.2); b.kolAci(1, -1.2);
  const g = cik(s.u / (s.d * 0.85)); const m = al('MERT').koy(lerp(9, 6.2, g), 0, lerp(5.5, 2.6, g), -PI / 2 + 0.5); if (g < 1) m.yuru(s.t * 9, 0.5); m.yuz({ ifade: { gulus: 1 } });
  kamera([0, 7, 16], [0, 6.6, 14.5], [0, 3, 0], [0.5, 3.2, 0], s.p);
};
// 14 — Mert çatalı sol eliyle tutar. "Ama çatalı sol eliyle tutuyordu. Mert solak değildi."
CK.catal = (s) => {
  isik('sabah', { gok: '#f4d88a' }); goster('mutfak');
  const m = otur(al('MERT'), 4.6, 2.15, 0.6, -PI / 2); m.yuz({ ifade: { gulus: 0.8 } });
  m.eleKoy(1, AKS.catal); m.uzan(1, V(2.4, 3.5 + Math.max(0, Math.sin(s.t * 4)) * 0.6, 1.0));
  const t2 = kz(s, 'mert');
  if (s.u < t2) kamera([4.2, 5.4, 8.0], [3.6, 4.8, 6.0], [3.4, 3.8, 0.8], [3.0, 3.6, 0.9], s.u / t2);
  else { kamera([1.8, 5.8, 6.8], [1.8, 5.6, 6.2], [4.6, 4.6, 0.6], [4.6, 4.7, 0.6], (s.u - t2) / (s.d - t2)); m.yuz({ ifade: { gulus: 0.8 }, bak: -1 }); }
};
// 15 — Defter: ters yazılmış "Mert". "Defterine adını yazdı. Harfler tersti."
CK.defter = (s) => { isik('sabah', { gok: '#c88a4a', gun: 1.0 }); const st = goster('defter'); st.g.userData.kalem.position.set(lerp(1.6, 3.4, s.p), 0.3, lerp(1.6, 1.0, s.p)); kamera([0, 12, 4.0], [0, 9.6, 3.2], [0, 0, -0.2], [-0.2, 0, -0.4], s.p); };
// 16 — Tokalaşmada sol elini uzatır. "Ona tokalaşmamızı yaptım. Sol elini uzattı."
CK.solEl = (s) => {
  isik('sabah', { gok: '#f4d88a' }); goster('mutfak');
  const b = al('BEN').koy(-1.6, 0, 4, PI / 2), m = al('MERT').koy(1.6, 0, 4, -PI / 2);
  const t2 = kz(s, 'sol');
  b.uzan(0, V(0, 3.0, 4.6)); b.yuz({ ifade: { gulus: t2 > s.u ? 0.9 : 0.1 } });
  if (s.u > t2) { m.uzan(1, V(0.1, 3.0, 4.6)); b.yuz({ ifade: { korku: 0.6 } }); }
  m.yuz({ ifade: { gulus: 0.8 } });
  kamera([0, 4.6, 12.5], [0, 4.4, 11], [0, 3.4, 4], [0, 3.2, 4.4], s.p);
};
// 17 — Yüzüm: korku. "O an anladım. Bu Mert değildi."
CK.anladim = (s) => {
  isik('sabah', { gok: '#f4d88a' }); goster('mutfak');
  const b = al('BEN').koy(0, 0, 4, 0.1); b.yuz({ ifade: { korku: 1 }, bak: Math.sin(s.t * 3) });
  kamera([0.3, 5.3, 11], [0.1, 5.2, 7.6], [0, 4.8, 4], [0, 4.9, 4], s.p, cik);
};
// 18 — Mert'in yüzü: sırıtış. "Bu onun yansımasıydı."
CK.yansima = (s) => {
  isik('sabah', { gok: '#5a4a30', hemi: 0.35, gun: 0.5 }); goster('mutfak');
  const m = al('MERT').koy(0, 0, 4, -0.1); m.yuz({ ifade: { kotu: 1 } });
  kamera([0, 5.2, 9], [0, 5.25, 7.3], [0, 4.9, 4], [0, 4.95, 4], s.p);
  POST.vin = 0.9; POST.vurus = s.u < 0.25 ? 1 : 0;
};
// 19 — Banyoya koşarım. "Banyoya koştum."
CK.kos = (s) => {
  isik('ic'); ayna('banyo'); saat('08:14');
  const g = s.p; const b = al('BEN').koy(lerp(3, 1.0, g), 0, lerp(15.6, 5.6, g), PI + 0.3); b.yuru(s.t * 14, 0.8); b.yuz({ ifade: { korku: 0.7 } });
  kamera([-2.8, 6.2, 3.4], [-2.6, 6.0, 3.6], [2.4, 3.6, 13], [1.4, 3.8, 7], s.p);
};
// 20 — Aynada gerçek Mert. "Aynada gerçek Mert vardı."
CK.aynadaMert = (s) => {
  isik('ic'); ayna('banyo'); saat('08:14');
  const b = al('BEN').koy(-1.2, 0, 3.6, PI); b.yuz({ ifade: { korku: 1 } }); yansit('BEN');
  const y = kisi('MERT@'); y.g.visible = true; y.koy(0.9, 0, 1.4, PI); y.yuz({ ifade: { korku: 1, uzgun: 1 } });
  kamera([1.0, 6.3, 10.8], [0.8, 6.0, 9.2], [0, 5.0, 0], [0.4, 5.1, 0], s.p);
};
// 21 — Mert camı yumruklar; ses yok. "Camı yumrukluyordu ama hiç ses çıkmıyordu."
CK.yumruk = (s) => {
  isik('ic'); ayna('banyo');
  const y = kisi('MERT@'); y.g.visible = true; y.koy(0.4, 0, 0.9, PI); y.yuz({ ifade: { korku: 1 }, agiz: 0.5 + konus(y, s, 9, 0.5) });
  const v = Math.sin(s.t * 13); y.kolAci(0, -1.75 + v * 0.22, 0.12); y.kolAci(1, -1.75 - v * 0.22, -0.12);
  kamera([0.6, 5.8, 6.4], [0.4, 5.7, 5.4], [0.4, 5.3, 0], [0.4, 5.4, 0], s.p);
  POST.sars = 0;
};
// 22 — 23:55; ben sahte Mert'i banyoya çağırırım. "Gece yarısına beş kala sahte Mert'i banyoya çağırdım."
CK.cagir = (s) => {
  const t2 = kz(s, 'sahte');
  if (s.u < t2) { isik('icGece'); goster('saat'); saat('23:55'); kamera([0, 2.2, 10.5], [0, 2.0, 9.4], [0, 1.4, 0], [0, 1.45, 0], s.u / t2); POST.vin = 0.6; return; }
  isik('icGece'); ayna('banyo'); saat('23:55'); NOKTA.intensity = 0.8; NOKTA.position.set(0, 8.5, 6);
  const p = (s.u - t2) / (s.d - t2);
  const b = al('BEN_PJ').koy(-0.6, 0, 9.6, 0.4); b.yuz({ ifade: { gulus: 0.4 } }); b.kolAci(1, -1.2 - Math.sin(s.t * 8) * 0.4);
  const g = cik(p * 1.2); const m = al('MERT_PJ').koy(3.0, 0, lerp(16.4, 13.6, g), PI); if (g < 1) m.yuru(s.t * 8, 0.5); m.yuz({ ifade: { gulus: 0.9 } });
  kamera([-2.4, 6.2, 3.2], [-2.2, 6.0, 3.8], [1.6, 3.8, 13], [1.6, 3.8, 13], p);
};
// 23 — "Gel, sana yeni bir tokalaşma öğreteyim."
CK.ogret = (s) => {
  isik('icGece'); ayna('banyo'); saat('23:56'); NOKTA.intensity = 0.8; NOKTA.position.set(0, 8.5, 6);
  const b = al('BEN_PJ').koy(-1.7, 0, 7.6, PI / 2 + 0.3), m = al('MERT_PJ').koy(1.7, 0, 7.4, -PI / 2 - 0.2);
  b.yuz({ ifade: { gulus: 0.7 }, agiz: konus(b, s, 13, 0.6) }); b.uzan(1, V(0, 5.5, 0));
  m.yuz({ ifade: { gulus: 0.6 } });
  kamera([0.4, 5.2, 16.2], [0.2, 5.0, 15.4], [0, 3.6, 7], [0, 3.7, 7], s.p);
};
// 24 — Sahte Mert aynanın önünde; içeride gerçek Mert. "Aynanın tam önüne geldi."
CK.onunde = (s) => {
  isik('icGece'); ayna('banyo'); saat('23:59'); NOKTA.intensity = 0.8; NOKTA.position.set(0, 8.5, 6);
  const m = al('MERT_PJ').koy(0.4, 0, lerp(4.4, 3.3, cik(s.p * 1.6)), PI); m.yuz({ ifade: { gulus: 0.8 } });
  const y = kisi('MERT@'); y.g.visible = true; y.koy(0.4, 0, 1.0, PI); y.yuz({ ifade: { korku: 1 } }); y.kolAci(0, -1.6); y.kolAci(1, -1.6);
  al('BEN_PJ').koy(-3.4, 0, 5.4, PI + 0.4).yuz({ ifade: { korku: 0.6 } }); yansit('BEN_PJ');
  kamera([2.6, 6.2, 10.6], [2.2, 6.0, 9.6], [0, 5.0, 0], [0.2, 5.0, 0], s.p);
};
// 25 — 00:00. "Saat on ikiyi vurdu."
CK.saat00 = (s) => { isik('icGece'); goster('saat'); saat('00:00'); kamera([0, 2.2, 10.5], [0, 1.8, 8.4], [0, 1.4, 0], [0, 1.45, 0], s.p, cik); POST.flas = Math.max(0, 1 - s.u * 3) * 0.9; POST.sars = Math.max(0, 1 - s.u * 2) * 0.3; POST.vin = 0.6; };
// 26 — Sahte Mert camın içine çekilir. "Sahte Mert camın içine çekilmeye başladı. Bırak beni!"
CK.cekil = (s) => {
  isik('icGece'); const st = ayna('banyo'); saat('00:00'); NOKTA.intensity = 0.9; NOKTA.position.set(0, 8.5, 6);
  const g = yum(s.p * 1.05);
  const m = al('MERT_PJ').koy(0.4 + Math.sin(s.t * 23) * 0.06, lerp(0, 2.0, g), lerp(3.3, 0.6, g), PI); m.g.rotation.x = -0.35 * g;
  m.kolAci(0, 2.2 + Math.sin(s.t * 15) * 0.4, -0.4); m.kolAci(1, 2.2 + Math.sin(s.t * 15 + 2) * 0.4, 0.4); m.bac[0].rotation.x = Math.sin(s.t * 12) * 0.5; m.bac[1].rotation.x = -Math.sin(s.t * 12) * 0.5;
  m.yuz({ ifade: { korku: 1, kotu: 0 }, agiz: s.u > kz(s, 'bırak') ? 0.9 : 0.3 });
  st.cam.material.opacity = 0.12 + 0.3 * Math.max(0, Math.sin(s.t * 30));
  al('BEN_PJ').koy(-3.2, 0, 6.2, PI + 0.5).yuz({ ifade: { korku: 1 } });
  kamera([4.4, 6.2, 14.4], [3.8, 6.0, 13.2], [0, 4.6, 1.5], [0, 5.0, 1.0], s.p);
  POST.sars = 0.08;
};
// 27 — Aynadaki gerçek Mert'in elini tutup çekerim. "Ben de aynadaki gerçek Mert'in elini tuttum ve var gücümle çektim."
CK.tut = (s) => {
  isik('icGece'); const st = ayna('banyo'); saat('00:00'); NOKTA.intensity = 0.9; NOKTA.position.set(0, 8.5, 6);
  const t2 = kz(s, 'çektim'), ce = cik((s.u - t2) / 0.6);
  const b = al('BEN_PJ').koy(0.5, 0, lerp(3.3, 3.6, ce), PI); b.yuz({ ifade: { kizgin: 1, korku: 0.3 }, agiz: ce * 0.6 });
  b.govde.rotation.x = -0.28 * ce; b.uzan(0, V(0.6, 5.3, -0.4)); b.uzan(1, V(0.3, 5.2, -0.4));
  const y = kisi('MERT@'); y.g.visible = true; y.koy(0.5, 0, lerp(1.2, 0.8, ce), PI); y.yuz({ ifade: { korku: 1 } }); y.kolAci(0, -1.55); y.kolAci(1, -1.55); y.govde.rotation.x = 0.2 * ce;
  st.cam.material.opacity = 0.1 + 0.25 * ce * Math.max(0, Math.sin(s.t * 40));
  kamera([5.4, 5.8, 7.2], [4.8, 5.6, 6.6], [0.3, 5.0, 1.2], [0.3, 5.0, 1.2], s.p);
  POST.sars = 0.04 + ce * 0.18;
};
// 28 — ŞANGIR! Ayna kırılır.
CK.sangir = (s) => {
  isik('icGece'); const st = ayna('banyo', { cam: false, kirik: true }); saat('00:00'); NOKTA.intensity = 1.2; NOKTA.position.set(0, 8.5, 6);
  const kr = set('kirik'); kr.g.visible = true;
  for (const p of kr.g.children) { const u = s.u; p.position.copy(p.userData.b).addScaledVector(p.userData.v, u).add(V(0, -6 * u * u, 0)); p.rotation.set(p.userData.r.x * u, p.userData.r.y * u, p.userData.r.z * u); }
  const b = al('BEN_PJ').koy(0.4, 0, lerp(3.6, 6.5, cik(s.u / 0.6)), PI); b.g.rotation.x = -0.4 * cik(s.u / 0.6); b.yuz({ ifade: { korku: 1 } }); b.kolAci(0, -2.2); b.kolAci(1, -2.2);
  const m = al('MERT_PJ').koy(0.8, lerp(4.5, 2.0, cik(s.u / 0.6)), lerp(0.8, 4.8, cik(s.u / 0.6)), PI); m.g.rotation.x = 0.6; m.yuz({ ifade: { korku: 1 } }); m.kolAci(0, -2.6); m.kolAci(1, -2.6);
  kamera([0.4, 6.0, 15.2], [0.4, 5.8, 14.8], [0.3, 4.4, 0], [0.3, 4.4, 0], s.p);
  POST.flas = Math.max(0, 1 - s.u * 5); POST.sars = Math.max(0, 0.6 - s.u * 0.5); POST.sangir = 1;
};
// 29 — İkimiz yerde. "İkimiz de banyonun soğuk zeminine yuvarlandık."
function yat(k, x, z, ry) { k.koy(x, 0.5, z, ry); k.g.rotation.x = -PI / 2; k.g.rotation.order = 'YXZ'; return k; }
CK.yerde = (s) => {
  isik('icGece', { hemi: 0.6 }); ayna('banyo', { cam: false, kirik: true }); saat('00:00'); NOKTA.intensity = 1.0; NOKTA.position.set(0, 8.5, 6);
  const kr = set('kirik'); kr.g.visible = true;
  for (const [i, p] of kr.g.children.entries()) { p.position.set(Math.sin(i * 7.7) * 4, 0.05, 3 + Math.abs(Math.cos(i * 3.1)) * 6); p.rotation.set(-PI / 2, 0, i); }
  const b = yat(al('BEN_PJ'), -1.4, 7.2, 0), m = yat(al('MERT_PJ'), 1.4, 7.4, 0); set('banyo').g.userData.tavan.visible = false;
  b.yuz({ ifade: { kapali: s.p < 0.5 }, agiz: 0 }); m.yuz({ ifade: { kapali: s.p < 0.6, gulus: 0.4 } });
  b.kolAci(0, 0, -0.8); m.kolAci(1, 0, 0.8);
  kamera([0.2, 13, 9.6], [0.1, 11.5, 9.2], [0, 0, 5.4], [0, 0, 5.6], s.p);
};
// 30 — Mert sağ elini uzatır: sağ el, yumruk, dirsek.
CK.sagEl = (s) => {
  isik('icGece', { hemi: 0.6 }); ayna('banyo', { cam: false, kirik: true }); saat('00:01'); NOKTA.intensity = 1.0; NOKTA.position.set(0, 8.5, 6);
  const [a, b] = tokalas(s, 'BEN_PJ', 'MERT_PJ', true); a.g.position.z += 6.5; b.g.position.z += 6.5;
  kamera([0.6, 4.6, 15.4], [0.2, 4.4, 14.8], [0, 3.4, 6.5], [0, 3.6, 6.5], s.p);
};
// 31 — Sarılırız. "Gerçek Mert geri dönmüştü."
CK.dondu = (s) => {
  isik('icGece', { hemi: 0.65 }); ayna('banyo', { cam: false, kirik: true }); saat('00:01'); NOKTA.intensity = 1.1; NOKTA.position.set(0, 8.5, 6);
  const a = al('BEN_PJ').koy(-0.95, 0, 6.5, PI / 2), b = al('MERT_PJ').koy(0.95, 0, 6.5, -PI / 2);
  a.uzan(0, V(1.6, 3.6, 7.6)); a.uzan(1, V(1.6, 3.6, 5.4)); b.uzan(0, V(-1.6, 3.4, 5.4)); b.uzan(1, V(-1.6, 3.4, 7.6));
  a.yuz({ ifade: { kapali: true, gulus: 1 } }); b.yuz({ ifade: { kapali: true, gulus: 1 } });
  kamera([0.2, 4.8, 13.6], [0.2, 4.7, 12.6], [0, 4.0, 6.5], [0, 4.1, 6.5], s.p);
};
// 32 — Bu sabah dişlerimi fırçalarken. "Ama bu sabah dişlerimi fırçalarken bir şey fark ettim."
CK.sabahFircala = (s) => {
  isik('ic'); ayna('banyo'); saat('07:30');
  const b = al('BEN').koy(-1.0, 0, 3.3, PI); b.yuz({ ifade: { gulus: 0.2 } }); fircalat(b, s); const y = yansit('BEN'); y.eleKoy(0, AKS.firca2);
  kamera([2.8, 6.3, 11.2], [2.4, 6.0, 10.2], [-0.4, 5.0, 0], [-0.4, 5.1, 0], s.p);
};
// 33 — Aynadaki ben, bir saniye sonra gülümser.
CK.gulumse = (s) => {
  isik('ic', { hemi: 0.55 }); ayna('banyo'); saat('07:30');
  const b = al('BEN').koy(1.3, 0, 3.3, PI); fircalat(b, s, 0); b.yuz({ ifade: { gulus: 0.1 } });
  const y = yansit('BEN'); y.eleKoy(0, AKS.firca2);
  const tg = kz(s, 'gülümsedi');
  y.yuz({ ifade: s.u > tg + 0.1 ? { kotu: 1 } : { gulus: 0.1 }, bak: s.u > tg + 0.1 ? -0.6 : 0 });
  kamera([-0.8, 5.5, 5.4], [-0.5, 5.4, 4.6], [1.3, 5.2, -3.3], [1.3, 5.2, -3.3], s.p);
  POST.vin = 0.5 + 0.4 * kis((s.u - tg) / 0.6);
};
// 34 — Yansıma kameraya bakar; ABONE OL. "Sen de aynada kalmak istemiyorsan abone ol."
CK.abone = (s) => {
  isik('ic', { hemi: 0.45, gun: 0.4 }); ayna('banyo'); saat('07:31');
  const y = kisi('BEN@'); y.g.visible = true; y.koy(0.3, 0, 2.2, PI); y.yuz({ ifade: { kotu: 1 } });
  y.kolAci(1, -0.4 - 0.3 * kis((s.u - 1) / 0.5));
  kamera([0.3, 5.4, 6.2], [0.3, 5.35, 5.0], [0.3, 5.1, -2.2], [0.3, 5.1, -2.2], s.p);
  POST.vin = 0.8; POST.abone = kis((s.u - kz(s, 'abone')) / 0.25); POST.siyah = kis((s.u - (s.d - 0.35)) / 0.3);
};

// ---------- ekran yazıları ----------
const PARCA = [];
(function () {
  let cur = [];
  const bitir = () => { if (cur.length) PARCA.push({ w: cur, a: cur[0].a, b: cur[cur.length - 1].b }); cur = []; };
  for (const w of ZAMAN.kelime) {
    const metin = cur.map((x) => x.k).join(' ');
    if (cur.length && (cur.length >= 4 || (metin + ' ' + w.k).length > 22 || w.p !== cur[0].p)) bitir();
    cur.push(w);
    if (/[.,:!?"]$/.test(w.k) || /Şangır/.test(w.k)) bitir();
  }
  bitir();
  for (let i = 0; i < PARCA.length; i++) PARCA[i].son = Math.min(i + 1 < PARCA.length ? PARCA[i + 1].a : 1e9, PARCA[i].b + 0.6);
})();
function satirla(m) {
  if (m.length <= 13) return [m];
  const w = m.split(' '); if (w.length === 1) return [m];
  let best = 1, bd = 1e9;
  for (let i = 1; i < w.length; i++) { const d = Math.abs(w.slice(0, i).join(' ').length - w.slice(i).join(' ').length); if (d < bd) { bd = d; best = i; } }
  return [w.slice(0, best).join(' '), w.slice(best).join(' ')];
}
function yaziCiz(t) {
  const p = PARCA.find((x) => t >= x.a - 0.02 && t < x.son); if (!p) return;
  const m = p.w.map((x) => x.k).join(' ').replace(/"/g, '');
  const ozel = /Şangır/.test(m);
  const sl = satirla(m);
  const pop = 1 + 0.12 * (1 - cik((t - p.a) / 0.1));
  C2.save(); C2.translate(W / 2, ozel ? 900 : 430); C2.scale(pop, pop);
  C2.font = ozel ? '800 150px Montserrat' : '800 86px Montserrat'; C2.textAlign = 'center'; C2.textBaseline = 'middle'; C2.lineJoin = 'round';
  const lh = ozel ? 160 : 100, y0 = -(sl.length - 1) * lh / 2;
  sl.forEach((sat, i) => {
    const y = y0 + i * lh;
    C2.lineWidth = ozel ? 22 : 14; C2.strokeStyle = '#000'; C2.shadowColor = 'rgba(0,0,0,0.55)'; C2.shadowBlur = 0; C2.shadowOffsetY = 7; C2.strokeText(sat, 0, y);
    C2.shadowColor = 'transparent'; C2.fillStyle = ozel ? '#ffd21a' : '#ffffff'; C2.fillText(sat, 0, y);
  });
  C2.restore();
}
function aboneCiz(a) {
  if (a <= 0) return;
  const s = 0.6 + 0.4 * cik(a) + Math.sin(Math.min(1, a) * PI) * 0.08;
  C2.save(); C2.translate(W / 2, 1420); C2.scale(s, s); C2.globalAlpha = Math.min(1, a * 2);
  const w = 560, h = 140;
  C2.fillStyle = '#e0242a'; C2.beginPath(); C2.roundRect(-w / 2, -h / 2, w, h, 30); C2.fill();
  C2.lineWidth = 8; C2.strokeStyle = '#000'; C2.stroke();
  C2.fillStyle = '#fff'; C2.font = '800 70px Montserrat'; C2.textAlign = 'center'; C2.textBaseline = 'middle'; C2.fillText('ABONE OL', -30, 4);
  // zil
  C2.translate(205, 0); C2.fillStyle = '#fff'; C2.beginPath(); C2.moveTo(-26, 22); C2.quadraticCurveTo(-24, -30, 0, -32); C2.quadraticCurveTo(24, -30, 26, 22); C2.closePath(); C2.fill(); C2.beginPath(); C2.arc(0, 30, 8, 0, 7); C2.fill();
  C2.restore();
}
// ---------- kare ----------
let KUR = false;
function ciz(t) {
  if (!KUR) { kur(); KUR = true; }
  hazirla(); POST = {};
  const c = ZAMAN.cekim.find((x) => t >= x.a && t < x.b) || ZAMAN.cekim[ZAMAN.cekim.length - 1];
  const s = { t, u: t - c.a, d: c.b - c.a, c }; s.p = kis(s.u / s.d);
  CK[c.ad](s);
  if (POST.sars) sars(POST.sars);
  R.render(SC, KAM);
  C2.drawImage(glc, 0, 0);
  // vinyet
  const v = POST.vin ?? 0.35;
  const g = C2.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.75); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${v})`); C2.fillStyle = g; C2.fillRect(0, 0, W, H);
  if (POST.vurus) { C2.fillStyle = `rgba(120,0,0,${0.18 * POST.vurus})`; C2.fillRect(0, 0, W, H); }
  if (POST.pop) { C2.save(); C2.globalAlpha = POST.pop; C2.fillStyle = '#fff6a0'; for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; C2.beginPath(); C2.ellipse(W / 2 + Math.cos(a) * 160, 980 + Math.sin(a) * 160, 18, 50, a + PI / 2, 0, 7); C2.fill(); } C2.restore(); }
  if (POST.flas) { C2.fillStyle = `rgba(255,255,255,${Math.min(1, POST.flas)})`; C2.fillRect(0, 0, W, H); }
  yaziCiz(t);
  aboneCiz(POST.abone || 0);
  if (POST.siyah) { C2.fillStyle = `rgba(0,0,0,${POST.siyah})`; C2.fillRect(0, 0, W, H); }
  return cc.toDataURL('image/jpeg', 0.92);
}
window.ciz = ciz;
