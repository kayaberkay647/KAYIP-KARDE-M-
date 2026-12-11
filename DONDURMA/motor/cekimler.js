// DONDURMA — 25 çekim + ekran yazıları + 2D efektler + kare çizimi
/* global THREE, ZAMAN */
const CK = {};
let POST = {};
function kz(s, kel, sira = 0) {
  let n = 0;
  for (const w of ZAMAN.kelime) if (w.a >= s.c.a - 0.05 && w.a < s.c.b && w.k.toLocaleLowerCase('tr').replace(/[^a-zçğıöşü]/g, '').startsWith(kel)) { if (n++ === sira) return w.a - s.c.a; }
  return s.d * 0.5;
}
const konus = (s, hiz = 15) => Math.max(0, Math.sin(s.t * hiz)) * 0.9;
const BASN = (k, y = 0.7) => k.bas.getWorldPosition(V()).add(V(0, y, 0));
function salla(k, i, t, h = 9) { const v = Math.sin(t * h) * 0.35; if (i === 0) k.kolAci(0, -0.2, -2.6 - v); else k.kolAci(1, -0.2, 2.6 + v); }
function kos(k, faz) { k.yuru(faz, 0.95); k.kolAci(0, -Math.sin(faz) * 1.1, -0.15); k.kolAci(1, Math.sin(faz) * 1.1, 0.15); k.govde.rotation.x = 0.12; }
function otur(k) { k.bac[0].rotation.x = -PI / 2; k.bac[1].rotation.x = -PI / 2; }
function kalp(x, y, s, a) { (POST.kalp = POST.kalp || []).push({ x, y, s, a }); }
function kalpler(merkez, u, n = 5) { for (let i = 0; i < n; i++) { const f = (u * 0.7 + i / n) % 1; const [x, y] = ekran(merkez.clone().add(V(Math.sin(i * 2.4) * 2.2, f * 3.4, 0))); kalp(x, y, 0.7 + (i % 3) * 0.25, Math.sin(f * PI)); } }

// 1 — Ela kameraya parmak sallar. "Dikkat!"
CK.dikkat = (s) => {
  parkGoster(); const e = al('ELA').koy(0, 0, 0, 0);
  e.yuz({ tip: 'saskin', agiz: konus(s) }); e.kolAci(0, 0.1, -2.95 + Math.sin(s.t * 18) * 0.12); e.kolAci(1, 0, 0.45);
  kamera([0, 3.4, 14.5], [0, 3.3, 12.5], [0, 3.0, 0], [0, 3.0, 0], s.p, cik);
};
// 2 — Elinde külah, parmak sallar. "Dondurmanı sakın yere düşürme."
CK.dusurme = (s) => {
  parkGoster(); const e = al('ELA').koy(0, 0, 0, -0.2);
  const td = kz(s, 'düşürme');
  e.yuz({ tip: s.u > td ? 'saskin' : 'mutlu', agiz: konus(s) });
  tut(e, 1, KULAH.ela, -1.25, 0.15);
  e.kolAci(0, -1.6, Math.sin(s.t * 16) * 0.3);
  kamera([2.2, 3.8, 13], [1.8, 3.6, 12], [0, 3.0, 0], [0, 3.0, 0], s.p);
};
// 3 — Çimde naneli top uyanır. "Çünkü yere düşen dondurma canlanıyor!"
CK.canlan = (s) => {
  parkGoster({ hedef: [0, 0, 0] }); const tc = kz(s, 'canlan');
  const m = MINI.koy(0, 0, 0.3);
  if (s.u < tc) m.yuz({ tip: 'uyku' }); else { m.yuz({ tip: 'mutlu' }); m.zipla((s.u - tc) * 1.8, 1.4); for (const k of m.kol) k.rotation.z = Math.sin(s.t * 14) * 0.5; }
  if (s.u >= tc && s.u < tc + 0.35) POST.pop = 1 - (s.u - tc) / 0.35, POST.popXY = ekran(V(0, 0.8, 0));
  kamera([0.6, 1.3, 5.2], [0.3, 1.0, 4.2], [0, 0.6, 0], [0, 0.6, 0], s.p);
};
// 4 — Kerem el sallar. "Kardeşim Kerem"
CK.kerem = (s) => {
  parkGoster(); const k = al('KEREM').koy(0, 0, 0, 0.15);
  k.yuz({ tip: 'mutlu' }); salla(k, 0, s.t); k.kolAci(1, 0, 0.35); k.bas.rotation.z = Math.sin(s.t * 6) * 0.08;
  kamera([0, 3.4, 13.5], [0, 3.3, 12.5], [0, 2.9, 0], [0, 2.9, 0], s.p);
};
// 5 — Kerem taşa takılıp düşer. "dünyanın en sakar çocuğu."
CK.sakar = (s) => {
  parkGoster(); const k = al('KEREM'); k.g.rotation.order = 'YXZ';
  const td = 0.9, x = lerp(-3.6, -0.4, kis(s.u / td));
  k.koy(x, 0, 0, PI / 2 - 0.35);
  const tas = PARK.tas || (PARK.tas = kutu(PARK.g, 0.8, 0.5, 0.8, '#8a8a90', -0.1, 0.25, 0.15));
  tas.visible = true;
  if (s.u < td) { k.yuru(s.t * 10, 0.6); k.yuz({ tip: 'mutlu' }); }
  else {
    const f = cik((s.u - td) / 0.35); k.g.rotation.x = f * 1.45; k.g.position.y = f * 0.5;
    k.kolAci(0, -2.6 * f, -0.3); k.kolAci(1, -2.6 * f, 0.3); k.bac[0].rotation.x = -0.4 * f;
    k.yuz({ tip: f < 1 ? 'saskin' : 'sersem' });
    if (s.u > td + 0.4) POST.yildiz = { xy: ekran(BASN(k, 0.4)), t: s.t };
  }
  kamera([-1.0, 3.6, 13.5], [2.6, 3.4, 13.5], [-1.2, 2.4, 0], [2.6, 1.6, 0], s.p);
};
// 6 — Parkta yürüyüş, ikisinde de külah. "Bir gün parkta çilekli dondurmasını yere düşürdü."
CK.park = (s) => {
  parkGoster({ hedef: [0, 0, 4] });
  const z = lerp(0, 3.2, s.p), e = al('ELA').koy(-1.7, 0, z, 0.1), k = al('KEREM').koy(1.7, 0, z, -0.1);
  e.yuru(s.t * 7, 0.45); k.yuru(s.t * 7 + PI, 0.45);
  e.yuz({ tip: 'mutlu' }); tut(e, 0, KULAH.ela, -1.2, -0.1);
  const td = kz(s, 'düşürdü');
  const yala = Math.max(0, Math.sin(s.u * 3)) * (s.u < td ? 1 : 0);
  k.yuz({ tip: s.u > td ? 'saskin' : 'gulus' }); tut(k, 1, KULAH.keremDolu, -1.2 - yala * 0.5, 0.1 + yala * 0.25); k.bas.rotation.x = yala * 0.25;
  if (s.u > td) { const f = cik((s.u - td) / 0.25); k.kolAci(1, -1.2 - f * 0.9, 0.1 - f * 0.5); KULAH.keremDolu.rotation.set(1.2 + f * 0.9 + f * 1.2, 0, -0.1); }
  kamera([0, 5.6, 25], [0, 4.4, 18.5], [0, 3.6, 0], [0, 3.2, 2], s.p);
};
// 7 — Top külahtan düşer: PAT!
CK.pat = (s) => {
  parkGoster(); const k = al('KEREM').koy(0, 0, 0, 0.2);
  k.yuz({ tip: 'korku', agiz: 0.4 }); tut(k, 1, KULAH.kerem, -1.35, 0.1);
  k.kolAci(0, -0.4, -0.9);
  const ust = KULAH.kerem.localToWorld(V(0, 1.15, 0)), hedef = V(ust.x, 0, ust.z + 0.4);
  const f = kis(s.u / 0.32), c = CAN.koy(lerp(ust.x, hedef.x, f), lerp(ust.z, hedef.z, f), 0.2);
  c.yuz({ tip: 'bos' }); c.g.position.y = Math.max(0, (ust.y - 0.4) * (1 - f * f)); c.g.rotation.z = f * 0.6;
  if (f >= 1) { c.g.rotation.z = 0; const e = kis((s.u - 0.32) / 0.25); c.ic.scale.set(1 + 0.6 * (1 - e) + 0.2, 0.5 + 0.3 * e, 1 + 0.6 * (1 - e) + 0.2); POST.pop = 1 - e; POST.popXY = ekran(hedef); }
  kamera([2.8, 3.4, 12.5], [2.6, 3.3, 12], [0.4, 2.6, 0.5], [0.4, 2.5, 0.5], s.p);
};
// ortak: yere düşmüş top, iki çocuk eğilip bakar
function yereBak(s, aralik = 2.2, z = 0.6) {
  const e = al('ELA').koy(aralik, 0, z, -0.75), k = al('KEREM').koy(-aralik, 0, z, 0.75);
  e.bas.rotation.x = 0.35; k.bas.rotation.x = 0.35; e.govde.rotation.x = 0.15; k.govde.rotation.x = 0.15;
  e.kolAci(0, -0.3, -0.3); e.kolAci(1, -0.3, 0.3); k.kolAci(0, -0.3, -0.3); k.kolAci(1, -0.3, 0.3);
  return [e, k];
}
// 8 — Top titrer. "Dondurma titredi,"
CK.titre = (s) => {
  parkGoster(); const [e, k] = yereBak(s); e.yuz({ tip: 'saskin', bak: -0.5 }); k.yuz({ tip: 'saskin', bak: 0.5 });
  const c = CAN.koy(0, 2.4, 0.22); c.yuz({ tip: 'uyku' }); c.ic.scale.set(1.15, 0.85, 1.15);
  c.ic.position.x = Math.sin(s.t * 70) * 0.18; c.ic.rotation.z = Math.sin(s.t * 55) * 0.06;
  kamera([0, 3.4, 18], [0, 3.2, 17], [0, 2.8, 1.2], [0, 2.7, 1.2], s.p);
};
// 9 — Gözlerini açar. "gözlerini açtı"
CK.goz = (s) => {
  parkGoster(); const c = CAN.koy(0, 2.4, 0.22);
  const ta = 0.2; c.yuz({ tip: s.u < ta ? 'uyku' : 'mutlu', bak: s.u > 0.7 ? Math.sin(s.t * 5) * 0.6 : 0 });
  if (s.u > ta) { c.zipla((s.u - ta) * 1.6, 1.0); if (s.u < ta + 0.35) POST.pop = 1 - (s.u - ta) / 0.35, POST.popXY = ekran(V(0, 0.7, 2.4)); }
  kamera([0, 1.1, 6.4], [0, 1.0, 5.6], [0, 0.6, 2.4], [0, 0.6, 2.4], s.p);
};
// 10 — Büyür, çocuklar geri çekilir. "ve büyümeye başladı."
CK.buyu = (s) => {
  parkGoster(); const f = yum(s.u / 1.4);
  const [e, k] = yereBak(s, lerp(2.2, 3.0, f), lerp(0.6, -0.2, f)); e.bas.rotation.x = 0.1; k.bas.rotation.x = 0.1; e.govde.rotation.x = -0.1; k.govde.rotation.x = -0.1;
  e.yuz({ tip: 'saskin', bak: -0.6 }); k.yuz({ tip: 'korku', bak: 0.6 });
  e.kolAci(0, -1.3, -0.5); e.kolAci(1, -1.3, 0.5); k.kolAci(0, -1.3, -0.5); k.kolAci(1, -1.3, 0.5);
  const c = CAN.koy(0, 2.4, lerp(0.22, 0.62, f) * (1 + Math.sin(s.t * 20) * 0.03)); c.yuz({ tip: 'mutlu' });
  kamera([0, 3.4, 17], [0, 3.5, 17.5], [0, 2.8, 1], [0, 3.0, 1], s.p);
};
// 11 — Top kadar. "Önce top kadar oldu,"
CK.top = (s) => {
  parkGoster(); const c = CAN.koy(-1.5, 1.5, 0.55); c.yuz({ tip: 'mutlu', bak: 0.7 }); c.zipla(s.u * 1.5, 0.9);
  const t = PARK.top; t.visible = true; const h = Math.abs(Math.sin(s.u * 1.5 * PI)) * 1.6; t.scale.setScalar(1.1); t.position.set(1.4, 1.1 + h, 1.5); t.rotation.z = -s.u * 2;
  kamera([-0.1, 2.4, 11.5], [-0.1, 2.2, 10.8], [-0.1, 1.7, 1.5], [-0.1, 1.7, 1.5], s.p);
};
// 12 — Araba kadar! Çocuklar önde şaşkın.
CK.araba = (s) => {
  parkGoster({ hedef: [0, 0, -2] }); const f = cik(s.u / 0.5);
  PARK.oto.visible = true; PARK.oto.position.set(4.2, 0, -9); PARK.oto.rotation.y = -PI / 2;
  const c = CAN.koy(-2.4, -7, lerp(1.0, 2.2, f) * (1 + Math.sin(s.t * 9) * 0.02)); c.yuz({ tip: 'dil' }); for (const k of c.kol) k.rotation.z = Math.sin(s.t * 10) * 0.4;
  const e = al('ELA').koy(2.6, 0, 8, -0.15), k = al('KEREM').koy(-2.6, 0, 8, 0.15);
  e.yuz({ tip: 'saskin', agiz: 0.6 }); k.yuz({ tip: 'korku', agiz: 0.5 });
  e.kolAci(0, -0.2, -0.6); e.kolAci(1, -0.2, 0.6); k.kolAci(0, -2.4, -0.4); k.kolAci(1, -2.4, 0.4);
  kamera([0, 12.5, 27], [0, 12.8, 26.5], [0, 4.2, -2], [0, 4.6, -2], s.p);
};
// 13 — Kaç! Kameraya doğru koşarlar, canavar arkada zıplar.
CK.kac = (s) => {
  parkGoster({ hedef: [0, 0, 2] }); const z = lerp(-1, 4, s.p);
  const e = al('ELA').koy(2.7, 0, z, -0.1), k = al('KEREM').koy(-2.7, 0, z + 0.4, 0.1);
  kos(e, s.t * 13); kos(k, s.t * 13 + PI); e.yuz({ tip: 'korku', agiz: 0.6 }); k.yuz({ tip: 'korku', agiz: 0.8 });
  const c = CAN.koy(0, z - 7, 1.35); c.yuz({ tip: 'dil' }); c.zipla(s.u * 2.4, 1.6);
  kamera([0, 7.5, z + 17], [0, 7.5, z + 17], [0, 3.6, z - 3], [0, 3.6, z - 3], s.p);
};
// 14 — Yandan kovalamaca.
CK.kovala = (s) => {
  parkGoster({ hedef: [lerp(-6, 6, s.p), 0, 9] }); const x = lerp(-6, 5, s.p);
  const e = al('ELA').koy(x, 0, 10.0, 0.9), k = al('KEREM').koy(x - 1.6, 0, 8.4, 0.9);
  kos(e, s.t * 13); kos(k, s.t * 13 + 1); e.yuz({ tip: 'korku', agiz: 0.5 }); k.yuz({ tip: 'korku', agiz: 0.7 });
  const c = CAN.koy(x - 6.6, 9.0, 1.3, 0.9); c.yuz({ tip: 'dil' }); c.zipla(s.u * 2.2, 2.0);
  kamera([x - 3.0, 4.6, 31], [x - 3.0, 4.6, 31], [x - 3.0, 3.6, 9], [x - 3.0, 3.6, 9], s.p);
};
// 15 — Kaydıraktan kayarlar.
CK.kaydirak = (s) => {
  parkGoster({ hedef: [-7, 0, -4] }); const kd = PARK.kaydirak.position; PARK.bank.visible = false;
  const kay = (k, bas, son) => {
    const f = cik((s.u - bas) / 0.8), sonra = s.u - bas - 0.8;
    if (f >= 1 && son) { const g = cik(sonra / 0.3); k.koy(kd.x + 5.5 + g * son[0], Math.sin(g * PI) * 0.8, kd.z + g * son[1], 0.3); k.kolAci(0, 0, -2.7); k.kolAci(1, 0, 2.7); k.yuz({ tip: 'gulus' }); return; }
    let x, y;
    if (f <= 0) { x = -2.4; y = 4.95; } else if (f < 1) { x = -1.3 + 6.8 * f; y = 4.8 - 4.2 * f + 0.15; } else { x = 5.5; y = 0.7; }
    k.koy(kd.x + x, y - 1.45, kd.z, PI / 2 - 0.35); otur(k);
    k.kolAci(0, -2.8, -0.5); k.kolAci(1, -2.8, 0.5); k.yuz({ tip: 'gulus' });
  };
  kay(al('ELA'), 0, [2.2, 0.8]); kay(al('KEREM'), 0.4, null);
  kamera([-6.8, 6.6, 18], [-6.4, 6.4, 17.5], [-7.2, 4.2, -4], [-6.6, 3.8, -4], s.p);
};
// 16 — Salıncaktan atlarlar.
CK.salincak = (s) => {
  parkGoster({ hedef: [10, 0, -2] }); const sl = PARK.salincak.position;
  const ta = 0.5;
  [['ELA', 1, 0], ['KEREM', 0, 0.12]].forEach(([ad, i, gec]) => {
    const k = al(ad), p = PARK.koltuk[i]; k.g.rotation.order = 'YXZ';
    const u = s.u - gec, a = u < ta ? Math.sin(u * 4.2 + 0.6) * 0.75 : Math.sin(ta * 4.2 + 0.6) * 0.75 * (1 - kis((u - ta) / 0.6));
    p.rotation.x = -a;
    const kx = sl.x + p.position.x, ky = 7.4 - 5.6 * Math.cos(a), kzz = sl.z + 5.6 * Math.sin(a);
    if (u < ta) { k.koy(kx, ky - 1.4 + 0.1, kzz - 0.2, 0); k.g.rotation.x = -a * 0.6; otur(k); k.kolAci(0, -2.9, -0.15); k.kolAci(1, -2.9, 0.15); k.yuz({ tip: 'gulus' }); }
    else {
      const f = kis((u - ta) / 0.55), y0 = ky - 1.4, ay = f < 1 ? Math.max(0, lerp(y0, 0, f) + Math.sin(f * PI) * 2.6) : 0;
      k.koy(kx, ay, lerp(kzz - 0.2, sl.z + 6.5, f), 0); if (f < 1) { k.bac[0].rotation.x = -0.9; k.bac[1].rotation.x = -0.6; } k.kolAci(0, 0, -2.7); k.kolAci(1, 0, 2.7); k.yuz({ tip: 'gulus' });
    }
  });
  kamera([15, 5.4, 16.5], [15, 5.2, 16], [10, 3.4, -0.5], [10, 3.2, 0], s.p);
};
// 17 — Nefes nefese; arkalarında canavar belirir. "ama o hep arkamızdaydı."
CK.arkada = (s) => {
  parkGoster(); const ta = kz(s, 'arkam');
  const e = al('ELA').koy(2.5, 0, 2, -0.1), k = al('KEREM').koy(-2.5, 0, 2, 0.1);
  for (const c of [e, k]) { c.govde.rotation.x = 0.35 + Math.sin(s.t * 9) * 0.04; c.kolAci(0, -0.9, -0.2); c.kolAci(1, -0.9, 0.2); }
  const sicra = s.u > ta + 0.1 ? Math.sin(kis((s.u - ta - 0.1) / 0.4) * PI) * 1.4 : 0;
  if (s.u > ta + 0.1) { for (const c of [e, k]) { c.g.position.y = sicra; c.govde.rotation.x = -0.1; c.kolAci(0, -0.3, -2.6); c.kolAci(1, -0.3, 2.6); } e.yuz({ tip: 'korku', agiz: 0.7 }); k.yuz({ tip: 'korku', agiz: 0.9 }); }
  else { e.yuz({ tip: 'mutlu' }); k.yuz({ tip: 'gulus' }); }
  const f = cik((s.u - 0.4) / 0.6), c = CAN.koy(0, lerp(-14, -2.6, f), 1.3);
  c.yuz({ tip: 'dil' }); if (f < 1) c.zipla(s.u * 2.4, 1.6); else c.zipla(0.5 + Math.sin(s.t * 6) * 0.08, 0.3);
  kamera([0, 4.4, 16.5], [0, 4.4, 16], [0, 3.6, 0], [0, 3.6, 0], s.p);
};
// 18 — Ela düşünür, ampul yanar. "Sonra bir şey fark ettim."
CK.fark = (s) => {
  parkGoster(); const e = al('ELA').koy(0, 0, 0, -0.15); const tf = kz(s, 'fark');
  const ok = s.u > tf; e.yuz(ok ? { tip: 'saskin', agiz: konus(s) } : { tip: 'dusun' });
  if (!ok) { e.kolAci(0, -0.4, -2.5 + Math.sin(s.t * 12) * 0.1); e.kolAci(1, -0.2, 0.5); e.bas.rotation.z = 0.15; }
  else { e.kolAci(0, 0.1, -2.95); e.kolAci(1, 0, 0.45); POST.ampul = { xy: ekran(BASN(e, 3.4)), a: kis((s.u - tf) / 0.2) }; }
  kamera([0.8, 4.0, 14], [0.6, 3.9, 13], [0, 3.6, 0], [0, 3.6, 0], s.p);
};
// 19 — Canavar kızgın değil: kocaman gülümser, sallanır.
CK.kizgin = (s) => {
  parkGoster(); const c = CAN.koy(0, 0, 1.1); const td = kz(s, 'değil');
  c.yuz({ tip: s.u > td ? 'dil' : 'mutlu', bak: Math.sin(s.t * 3) * 0.3 }); c.ic.rotation.z = Math.sin(s.t * 7) * 0.1;
  c.kol[0].rotation.z = Math.sin(s.t * 12) * 0.6; c.kol[1].rotation.z = -Math.sin(s.t * 12) * 0.6;
  kamera([0, 3.4, 11.5], [0, 3.3, 10.5], [0, 2.4, 0], [0, 2.4, 0], s.p);
};
// 20 — Oyun: canavar topu kafasında sektirir, çocuklar alkışlar.
CK.oyun = (s) => {
  parkGoster(); const c = CAN.koy(0, -0.5, 1.05); c.yuz({ tip: 'kikir' }); c.zipla(s.u * 1.6, 0.8);
  const t = PARK.top; t.visible = true; t.scale.setScalar(0.8); const f = (s.u * 1.6) % 1; t.position.set(0, 4.4 + c.ic.position.y * 1.05 + Math.sin(f * PI) * 3.2, -0.5); t.rotation.z = s.t * 3;
  const e = al('ELA').koy(2.8, 0, 2.6, -0.6), k = al('KEREM').koy(-2.8, 0, 2.6, 0.6);
  for (const [j, x] of [e, k].entries()) { const v = Math.abs(Math.sin(s.t * 10 + j)); x.kolAci(0, -1.4, 0.15 + v * -0.5); x.kolAci(1, -1.4, -0.15 + v * 0.5); x.yuz({ tip: 'gulus' }); x.g.position.y = Math.abs(Math.sin(s.t * 7 + j)) * 0.3; }
  kalpler(V(0, 4.6, -0.5), s.u, 4);
  kamera([0, 4.8, 19], [0, 4.8, 18.4], [0, 3.9, 0], [0, 3.9, 0], s.p);
};
// 21 — Ela durur ve sarılır. "Durdum ve ona kocaman sarıldım."
CK.saril = (s) => {
  parkGoster(); const ts = kz(s, 'sarıl'), f = yum((s.u - 0.2) / Math.max(0.5, ts - 0.2));
  const c = CAN.koy(1.0, 0, 1.25, -0.35); const e = al('ELA').koy(lerp(-4.2, -1.75, f), 0, 1.0, PI / 2 - 0.45);
  if (f < 1) e.yuru(s.t * 8, 0.5);
  const sar = kis((s.u - ts) / 0.3);
  e.kolAci(0, -1.1 - sar * 0.4, -0.2 + sar * 0.55); e.kolAci(1, -1.1 - sar * 0.4, 0.2 - sar * 0.55);
  e.yuz({ tip: sar > 0 ? 'gulus' : 'mutlu' }); c.yuz({ tip: sar > 0.5 ? 'kikir' : 'mutlu', bak: -0.6 });
  c.kol[0].rotation.y = -sar * 0.8; c.kol[1].rotation.y = sar * 0.8;
  const k = al('KEREM').koy(3.4, 0, -2.4, -0.5); k.yuz({ tip: 'mutlu' }); k.kolAci(0, -1.6, 0); k.kolAci(1, -1.6, 0); k.bas.rotation.z = 0.15;
  if (sar > 0) kalpler(V(-0.5, 5.4, 1), s.u, 6);
  kamera([0, 4.4, 18], [0, 4.2, 17], [0.0, 3.3, 1], [0.0, 3.3, 1], s.p);
};
// 22 — Kıkırdar ve küçülür. "Canavar kıkırdadı ve küçücük oldu."
CK.kucul = (s) => {
  parkGoster(); const tk = kz(s, 'küçücük'), f = yum((s.u - (tk - 0.4)) / 0.7);
  const c = CAN.koy(lerp(1.0, 0.2, f), lerp(1.25, 2.2, f), lerp(1.25, 0.35, f), lerp(-0.35, 0, f));
  c.yuz({ tip: 'kikir' }); c.ic.rotation.z = Math.sin(s.t * 26) * 0.07 * (1 - f); if (f >= 1) c.zipla((s.u - tk - 0.3) * 1.8, 1.4);
  if (f > 0.9 && f < 1 || (s.u > tk + 0.3 && s.u < tk + 0.6)) POST.pop = 1 - kis((s.u - tk - 0.3) / 0.3), POST.popXY = ekran(V(0.2, 0.8, 2.2));
  const e = al('ELA').koy(lerp(-1.9, -2.6, f), 0, 1.0, PI / 2 - 0.45 - f * 0.6), k = al('KEREM').koy(lerp(3.4, 2.4, f), 0, lerp(-2.4, 1.2, f), lerp(-0.5, -0.7, f));
  e.yuz({ tip: 'gulus' }); k.yuz({ tip: 'gulus' });
  e.kolAci(0, -0.4, -0.3); e.kolAci(1, -0.4, 0.3); k.kolAci(0, -0.2, -0.3); k.kolAci(1, -0.2, 0.3);
  e.govde.rotation.x = Math.sin(s.t * 12) * 0.06; k.govde.rotation.x = Math.sin(s.t * 12 + 1) * 0.06;
  kamera([0, 4.4, 18], [0, 4.0, 17], [0.0, 3.3, 1], [0.0, 3.0, 1.5], s.p);
};
// 23 — Her gün parkta: yolda birlikte yürürler.
CK.hergun = (s) => {
  parkGoster({ hedef: [lerp(-4, 4, s.p), 0, 9] }); const x = lerp(-4, 3, s.p);
  const e = al('ELA').koy(x + 2.3, 0, 9, 0.9), k = al('KEREM').koy(x - 2.3, 0, 9, 0.9);
  e.yuru(s.t * 7, 0.5); k.yuru(s.t * 7 + PI, 0.5); e.yuz({ tip: 'mutlu' }); k.yuz({ tip: 'gulus' });
  const c = CAN.koy(x, 10.2, 0.38, 0.9); c.yuz({ tip: 'mutlu' }); c.zipla(s.u * 2.2, 1.6);
  kamera([x, 4.8, 26], [x + 0.5, 4.6, 25], [x, 3.4, 9], [x + 0.5, 3.4, 9], s.p);
};
// 24 — Güneşte erir; Kerem kasketini gölge yapar. "Tek bir sorun var: Güneşte biraz eriyor."
CK.eriyor = (s) => {
  parkGoster({ yon: [6, 26, -24] }); const tg = kz(s, 'güneşte'), te = kz(s, 'eriyor');
  const gn = PARK.gunes; gn.visible = true; gn.position.set(5, 23, -32); gn.rotation.z = s.t * 0.4; const ps = 1 + Math.sin(s.t * 6) * 0.04; gn.scale.setScalar(ps);
  const c = CAN.koy(0, 2.6, 0.5); const er = yum((s.u - tg) / (te - tg + 0.8));
  const golge = kis((s.u - (s.d - 0.9)) / 0.4);
  c.ic.scale.set(1 + er * 0.35, 1 - er * 0.45, 1 + er * 0.35); c.golcuk.visible = er > 0; const gs = 3.4 + er * 2.6; c.golcuk.scale.set(gs, 1, gs);
  c.yuz({ tip: s.u < tg ? 'mutlu' : golge > 0.5 ? 'kikir' : 'terli' });
  if (s.u > tg && golge < 0.5) POST.ter = { xy: ekran(V(0.9, 1.6 - er * 0.6, 2.6)), t: s.t };
  const e = al('ELA').koy(2.3, 0, 1.4, -0.5), k = al('KEREM').koy(-2.3, 0, 1.4, 0.5);
  e.yuz({ tip: s.u > tg ? 'saskin' : 'mutlu' }); e.kolAci(0, -1.4, -0.3 + Math.sin(s.t * 22) * 0.4); e.kolAci(1, -0.2, 0.3);
  k.yuz({ tip: golge > 0.5 ? 'gulus' : s.u > tg ? 'korku' : 'mutlu' });
  if (golge > 0) {   // kasketi çıkarıp canavarın üstüne tutar
    const sp = KEREM_SAPKA; k.bas.remove(sp);
    k.kolAci(1, lerp(0, -1.5, golge), lerp(0.2, -0.6, golge)); k.eleKoy(1, sp); sp.position.set(0, -1.1, 0.3); sp.rotation.set(1.5 * golge, 0, 0);
  } else { k.kolAci(0, -0.3, -0.3); k.kolAci(1, -0.3, 0.3); }
  kamera([0, 3.4, 18], [0, 3.2, 17], [0, 5.4, 0], [0, 4.8, 0], s.p);
};
// 25 — Hepsi el sallar; ABONE OL. "Sen de bir dondurma arkadaşı istiyorsan abone ol!"
CK.abone = (s) => {
  parkGoster(); const e = al('ELA').koy(-2.2, 0, 1, 0.12), k = al('KEREM').koy(2.2, 0, 1, -0.12);
  salla(e, 0, s.t); e.kolAci(1, 0, 0.35); salla(k, 1, s.t + 0.5); k.kolAci(0, 0, -0.35);
  e.yuz({ tip: 'mutlu', agiz: konus(s) }); k.yuz({ tip: 'gulus' });
  const c = CAN.koy(0, 2.6, 0.4); c.yuz({ tip: 'dil' }); c.zipla(s.u * 1.8, 1.4); c.kol[0].rotation.z = Math.sin(s.t * 12) * 0.6; c.kol[1].rotation.z = -Math.sin(s.t * 12) * 0.6;
  kamera([0, 3.6, 16], [0, 3.6, 14.8], [0, 2.4, 0.6], [0, 2.5, 0.6], s.p);
  POST.abone = kis((s.u - kz(s, 'abone')) / 0.25); POST.konfeti = s.u; POST.siyah = kis((s.u - (s.d - 0.35)) / 0.3);
};

// ---------- ekran yazıları ----------
const OZEL = /^(Dikkat|Pat)/;
const PARCA = [];
(function () {
  let cur = [];
  const bitir = () => { if (cur.length) PARCA.push({ w: cur, a: cur[0].a, b: cur[cur.length - 1].b }); cur = []; };
  for (const w of ZAMAN.kelime) {
    const metin = cur.map((x) => x.k).join(' ');
    if (cur.length && (cur.length >= 4 || (metin + ' ' + w.k).length > 22 || w.p !== cur[0].p || OZEL.test(w.k))) bitir();
    cur.push(w);
    if (/[.,:!?"]$/.test(w.k)) bitir();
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
  const ozel = OZEL.test(m), sl = satirla(m);
  const pop = 1 + (ozel ? 0.35 : 0.12) * (1 - cik((t - p.a) / (ozel ? 0.18 : 0.1)));
  C2.save(); C2.translate(W / 2, ozel ? 400 : 400); C2.scale(pop, pop); if (ozel) C2.rotate(-0.06);
  C2.font = ozel ? '800 150px Montserrat' : '800 86px Montserrat'; C2.textAlign = 'center'; C2.textBaseline = 'middle'; C2.lineJoin = 'round';
  const lh = ozel ? 160 : 100, y0 = -(sl.length - 1) * lh / 2;
  sl.forEach((sat, i) => {
    const y = y0 + i * lh;
    C2.lineWidth = ozel ? 24 : 14; C2.strokeStyle = ozel ? '#c0102a' : '#000'; C2.shadowColor = 'rgba(0,0,0,0.5)'; C2.shadowBlur = 0; C2.shadowOffsetY = 8; C2.strokeText(sat, 0, y);
    C2.shadowColor = 'transparent'; C2.fillStyle = ozel ? '#ffe01a' : '#ffffff'; C2.fillText(sat, 0, y);
  });
  C2.restore();
}
function aboneCiz(a) {
  if (a <= 0) return;
  const s = 0.6 + 0.4 * cik(a) + Math.sin(Math.min(1, a) * PI) * 0.08;
  C2.save(); C2.translate(W / 2, 1660); C2.scale(s, s); C2.globalAlpha = Math.min(1, a * 2);
  const w = 560, h = 140;
  C2.fillStyle = '#e0242a'; C2.beginPath(); C2.roundRect(-w / 2, -h / 2, w, h, 30); C2.fill();
  C2.lineWidth = 8; C2.strokeStyle = '#000'; C2.stroke();
  C2.fillStyle = '#fff'; C2.font = '800 70px Montserrat'; C2.textAlign = 'center'; C2.textBaseline = 'middle'; C2.fillText('ABONE OL', -30, 4);
  C2.translate(205, 0); C2.fillStyle = '#fff'; C2.beginPath(); C2.moveTo(-26, 22); C2.quadraticCurveTo(-24, -30, 0, -32); C2.quadraticCurveTo(24, -30, 26, 22); C2.closePath(); C2.fill(); C2.beginPath(); C2.arc(0, 30, 8, 0, 7); C2.fill();
  C2.restore();
}
// ---------- 2D efektler ----------
function yildiz5(x, y, r, renk) { C2.fillStyle = renk; C2.beginPath(); for (let n = 0; n < 10; n++) { const rr = n % 2 ? r * 0.45 : r, a = n / 10 * PI * 2 - PI / 2; C2.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } C2.closePath(); C2.fill(); C2.lineWidth = 4; C2.strokeStyle = '#7a4a00'; C2.stroke(); }
function kalpCiz(x, y, s, a) {
  C2.save(); C2.globalAlpha = a; C2.translate(x, y); C2.scale(s, s);
  C2.fillStyle = '#ff3a6a'; C2.beginPath(); C2.moveTo(0, 18); C2.bezierCurveTo(-40, -10, -22, -42, 0, -20); C2.bezierCurveTo(22, -42, 40, -10, 0, 18); C2.fill(); C2.lineWidth = 4; C2.strokeStyle = '#8a0a2a'; C2.stroke();
  C2.restore();
}
function efektler() {
  if (POST.pop && POST.popXY) { const [x, y] = POST.popXY, a = POST.pop; C2.save(); C2.globalAlpha = a; C2.fillStyle = '#fff6a0'; C2.strokeStyle = '#ffb000'; C2.lineWidth = 4;
    for (let i = 0; i < 8; i++) { const an = i / 8 * PI * 2, r = 70 + (1 - a) * 90; C2.beginPath(); C2.ellipse(x + Math.cos(an) * r, y + Math.sin(an) * r, 12, 34, an + PI / 2, 0, 7); C2.fill(); C2.stroke(); } C2.restore(); }
  if (POST.yildiz) { const [x, y] = POST.yildiz.xy; for (let i = 0; i < 3; i++) { const a = POST.yildiz.t * 5 + i * 2.1; yildiz5(x + Math.cos(a) * 80, y + Math.sin(a) * 26 - 10, 22, '#ffe01a'); } }
  if (POST.kalp) for (const k of POST.kalp) kalpCiz(k.x, k.y, k.s, k.a);
  if (POST.ampul && POST.ampul.a > 0) { const [x, y] = POST.ampul.xy, a = POST.ampul.a; C2.save(); C2.translate(x, y); C2.scale(0.42 + 0.28 * cik(a), 0.42 + 0.28 * cik(a)); C2.globalAlpha = Math.min(1, a * 2);
    C2.strokeStyle = '#ffcc00'; C2.lineWidth = 10; C2.lineCap = 'round'; for (let i = 0; i < 7; i++) { const an = -PI + i / 6 * PI; C2.beginPath(); C2.moveTo(Math.cos(an) * 80, Math.sin(an) * 80); C2.lineTo(Math.cos(an) * 110, Math.sin(an) * 110); C2.stroke(); }
    C2.fillStyle = '#fff36a'; C2.beginPath(); C2.arc(0, -6, 56, 0, 7); C2.fill(); C2.lineWidth = 6; C2.strokeStyle = '#7a5a00'; C2.stroke(); C2.fillStyle = '#9a9aa8'; C2.fillRect(-26, 44, 52, 34); C2.strokeRect(-26, 44, 52, 34); C2.restore(); }
  if (POST.ter) { const [x, y] = POST.ter.xy; for (let i = 0; i < 3; i++) { const f = (POST.ter.t * 1.6 + i / 3) % 1; C2.save(); C2.globalAlpha = 1 - f; C2.translate(x + i * 34 - 20, y + f * 60); C2.fillStyle = '#7ad0ff'; C2.beginPath(); C2.moveTo(0, -22); C2.quadraticCurveTo(16, 4, 0, 12); C2.quadraticCurveTo(-16, 4, 0, -22); C2.fill(); C2.lineWidth = 3; C2.strokeStyle = '#2a6aa8'; C2.stroke(); C2.restore(); } }
  if (POST.konfeti != null) { const r = ['#ff3a5a', '#ffd21a', '#3ad06a', '#3a8aff', '#b05aff', '#ff8a2a'];
    for (let i = 0; i < 60; i++) { const x = (i * 0.618 % 1) * W, y = ((POST.konfeti * (180 + (i % 5) * 40) + (i * 0.754 % 1) * H) % (H + 100)) - 50; C2.save(); C2.translate(x + Math.sin(POST.konfeti * 3 + i) * 30, y); C2.rotate(POST.konfeti * 4 + i); C2.fillStyle = r[i % 6]; C2.fillRect(-10, -16, 20, 32); C2.restore(); } }
}
// ---------- kare ----------
let KUR = false, KEREM_SAPKA = null;
function ciz(t) {
  if (!KUR) { parkKur(); KULAH.keremDolu = kulahYap('#ff9ac0'); KEREM_SAPKA = KISILER.KEREM.sapka; KUR = true; }
  sahneSifirla(); POST = {};
  if (KEREM_SAPKA.parent !== KISILER.KEREM.bas) { if (KEREM_SAPKA.parent) KEREM_SAPKA.parent.remove(KEREM_SAPKA); KISILER.KEREM.bas.add(KEREM_SAPKA); }
  KEREM_SAPKA.position.set(0, 0, 0); KEREM_SAPKA.rotation.set(0, 0, 0);
  if (PARK.tas) PARK.tas.visible = false; PARK.bank.visible = true;
  for (const ad of ['ELA', 'KEREM']) KISILER[ad].g.rotation.order = 'XYZ';
  const c = ZAMAN.cekim.find((x) => t >= x.a && t < x.b) || ZAMAN.cekim[ZAMAN.cekim.length - 1];
  const s = { t, u: t - c.a, d: c.b - c.a, c }; s.p = kis(s.u / s.d);
  CK[c.ad](s);
  if (POST.sars) sars(POST.sars);
  R.render(SC, KAM);
  C2.drawImage(glc, 0, 0);
  const v = POST.vin ?? 0.18;
  const g = C2.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.8); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${v})`); C2.fillStyle = g; C2.fillRect(0, 0, W, H);
  efektler();
  if (POST.flas) { C2.fillStyle = `rgba(255,255,255,${Math.min(1, POST.flas)})`; C2.fillRect(0, 0, W, H); }
  yaziCiz(t);
  aboneCiz(POST.abone || 0);
  if (POST.siyah) { C2.fillStyle = `rgba(0,0,0,${POST.siyah})`; C2.fillRect(0, 0, W, H); }
  return cc.toDataURL('image/jpeg', 0.92);
}
window.ciz = ciz;
