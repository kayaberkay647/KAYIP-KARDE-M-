// İKİ ANNE — yeni korku bölümü: oturma odası seti + 20 çekim (AYNA/motor/dunya.js üstüne)
/* global THREE, ZAMAN */
const CK = {};
let POST = {};
const PI = Math.PI;
function kz(s, kel, sira = 0) {
  let n = 0;
  for (const w of ZAMAN.kelime) if (w.a >= s.c.a - 0.05 && w.a < s.c.b && w.k.toLocaleLowerCase('tr').replace(/[^a-zçğıöşü]/g, '').startsWith(kel)) { if (n++ === sira) return w.a - s.c.a; }
  return s.d * 0.5;
}
function konus(k, s, hiz = 14, g = 0.7) { return Math.max(0, Math.sin(s.t * hiz)) * g; }
function otur(k, x, y, z, ry) { k.koy(x, y - 2, z, ry); k.bac[0].rotation.x = -PI / 2; k.bac[1].rotation.x = -PI / 2; return k; }
const fov = (v) => { KAM.fov = v; KAM.updateProjectionMatrix(); };
function ekran(v) { KAM.updateMatrixWorld(); const p = v.clone().project(KAM); return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; }

function buyutec(dunya, dst, o = {}) { const [x, y] = ekran(dunya); (POST.buyutec = POST.buyutec || []).push({ src: [x, y], dst, ...o }); }
const YUZ = (k) => { k.g.updateMatrixWorld(true); return k.bas.localToWorld(V(0, 0.62, 0.6)); };
// ---------- karakterler: kız + ikinci anne ----------
KISILER.KIZ = new Kisi({ sac: 'uzun', sacRenk: '#141018', ust: '#1fa8a0', alt: '#2e3a5a', yanak: true, ayakkabi: '#2a2a2e' }); SC.add(KISILER.KIZ.g);
KISILER.ANNE2 = new Kisi(TANIM.ANNE); SC.add(KISILER.ANNE2.g);

// ---------- ek ışıklar (sayısı sabit, şiddet her karede sıfırlanır) ----------
const TV = new THREE.PointLight('#6a9cff', 0, 22, 1.5); SC.add(TV);
const DIS = new THREE.PointLight('#ffd27a', 0, 26, 1.4); SC.add(DIS);
const MUT = new THREE.PointLight('#ffe8c0', 0, 16, 1.6); SC.add(MUT);

// ---------- oturma odası + mutfak (gece evi) ----------
const EK = {};
function evSet(g) {
  const zm = dokuluMat(tahtaDoku('#8a603e', 'evz'), 5, 5), dm = mat('#a89880');
  kutu(g, 26, 0.4, 32, zm, 0, -0.2, 4, { golge: false });
  kutu(g, 8.5, 0.42, 4.2, dokuluMat(fayans('#e8e0d0', '#b8ae9a', 6, 'evm'), 4, 2), 7.6, -0.18, -8, { golge: false });   // mutfak zemini
  // arka duvar (kapı deliği x -8.5..-5.5, y 0..6.6)
  const H2 = 13;
  kutu(g, 3.5, H2, 0.4, dm, -10.75, H2 / 2, -10.2, { golge: false });
  kutu(g, 18.5, H2, 0.4, dm, 3.75, H2 / 2, -10.2, { golge: false });
  kutu(g, 3, H2 - 6.6, 0.4, dm, -7, 6.6 + (H2 - 6.6) / 2, -10.2, { golge: false });
  kutu(g, 0.4, H2, 34, dm, -12.7, H2 / 2, 4, { golge: false }); kutu(g, 0.4, H2, 34, dm, 12.7, H2 / 2, 4, { golge: false });
  kutu(g, 26, 0.4, 34, mat('#eee6da'), 0, H2, 4, { golge: false });
  // süpürgelik
  kutu(g, 25, 0.4, 0.2, '#6a4a32', 0, 0.2, -9.95, { golge: false });
  // kapı kasası + dışarısı
  kutu(g, 0.35, 6.9, 0.6, '#f4efe6', -8.65, 3.45, -10.1); kutu(g, 0.35, 6.9, 0.6, '#f4efe6', -5.35, 3.45, -10.1); kutu(g, 3.6, 0.35, 0.6, '#f4efe6', -7, 6.75, -10.1);
  kutu(g, 8, 0.4, 8, '#5a5a62', -7, -0.2, -14.5, { golge: false });
  kutu(g, 14, 12, 0.4, '#141a2c', -7, 6, -17, { golge: false });
  kutu(g, 0.6, 0.6, 0.3, '#fff0b0', -4.6, 7.4, -10.5, { m: { emissive: '#ffd060' }, golge: false });   // dış lamba
  for (let i = 0; i < 18; i++) kutu(g, 0.1, 0.1, 0.05, '#ffffff', -12 + (i * 1.37 % 10), 7 + (i * 2.3 % 4.5), -16.7, { m: { emissive: '#ffffff' }, golge: false });
  // kapı (menteşe x=-8.5)
  const kp = EK.kapi = new THREE.Group(); kp.position.set(-8.5, 0, -10.05); g.add(kp);
  kutu(kp, 3, 6.6, 0.25, '#6a3e26', 1.5, 3.3, 0); kutu(kp, 2.2, 2.4, 0.08, '#5a321e', 1.5, 4.7, 0.15); kutu(kp, 2.2, 2.4, 0.08, '#5a321e', 1.5, 1.7, 0.15);
  kutu(kp, 0.5, 0.18, 0.3, '#d8b060', 2.5, 3.1, 0.25);
  // askılık + paspas
  kutu(g, 2.4, 0.3, 0.3, '#6a4a32', -10.6, 6.2, -9.85); kutu(g, 1.0, 2.6, 0.3, '#8a3a3a', -11.1, 4.8, -9.7); kutu(g, 1.0, 2.2, 0.3, '#3a4a6a', -10.0, 5.0, -9.7);
  kutu(g, 3.2, 0.06, 1.6, '#7a5a3a', -7, 0.03, -8.6, { golge: false });
  // koltuk (yüzü +z)
  const kr = '#6a5a8a';
  kutu(g, 7.4, 1.5, 2.8, kr, -0.4, 0.75, -2.4); kutu(g, 7.4, 3.2, 0.9, kr, -0.4, 1.6, -3.85); kutu(g, 0.8, 2.3, 2.8, '#5a4a7a', -4.1, 1.15, -2.4); kutu(g, 0.8, 2.3, 2.8, '#5a4a7a', 3.3, 1.15, -2.4);
  kutu(g, 3.2, 0.4, 2.4, '#7a6a9a', -2.1, 1.7, -2.3); kutu(g, 3.2, 0.4, 2.4, '#7a6a9a', 1.3, 1.7, -2.3);
  kutu(g, 1.3, 1.1, 0.4, '#e8c060', 2.5, 2.4, -3.2);   // yastık
  // sehpa
  kutu(g, 3.6, 0.3, 2.0, '#8a5a3a', 0.6, 1.4, 1.6); for (const [x, z] of [[-1.0, 0.8], [2.2, 0.8], [-1.0, 2.4], [2.2, 2.4]]) kutu(g, 0.25, 1.3, 0.25, '#6a4a2a', x, 0.65, z);
  kutu(g, 0.6, 0.5, 0.6, '#f4f4f4', -0.4, 1.8, 1.4);
  // halı
  kutu(g, 9, 0.05, 7, '#8a4a4a', -0.4, 0.025, 0, { golge: false }); kutu(g, 8, 0.06, 6, '#a86a5a', -0.4, 0.03, 0, { golge: false });
  // lambader
  kutu(g, 0.25, 6, 0.25, '#2a2a30', -11.2, 3, 3.0); kutu(g, 1.4, 1.2, 1.4, '#f4e4c0', -11.2, 6.4, 3.0, { m: { emissive: '#3a3020' } });
  // duvar saati (dijital) + tablo
  const sm = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.0), new THREE.MeshBasicMaterial({ map: SAAT_DOKU })); sm.position.set(-0.4, 8.0, -9.93); g.add(sm); kutu(g, 2.7, 1.25, 0.2, '#1a1a1e', -0.4, 8.0, -10.0);
  kutu(g, 3.4, 2.4, 0.15, '#6a4a2a', -2.4, 5.4, -9.95); kutu(g, 3.0, 2.0, 0.05, '#5a8ab0', -2.4, 5.4, -9.85); kutu(g, 1.4, 0.9, 0.06, '#3a6a3a', -2.9, 4.9, -9.82);
  kutu(g, 1.4, 2.0, 0.15, '#6a4a2a', 1.6, 5.6, -9.95); kutu(g, 1.1, 1.7, 0.05, '#e8a070', 1.6, 5.6, -9.85);
  // pencere (sol duvar, gece)
  kutu(g, 0.2, 3.6, 4.2, '#0e1630', -12.45, 6.2, -2, { m: { emissive: '#0a1024' } }); kutu(g, 0.3, 0.25, 4.4, '#f4efe6', -12.4, 6.2, -2); kutu(g, 0.3, 3.8, 0.25, '#f4efe6', -12.4, 6.2, -2);
  for (const z of [-4.6, 0.6]) kutu(g, 0.3, 5.2, 1.2, '#4a3a6a', -12.3, 5.6, z);
  // mutfak: tezgâh, üst dolaplar, ocak, buzdolabı, sarkıt lamba
  kutu(g, 6.6, 3, 2, '#f4f4f0', 6.8, 1.5, -9.1); kutu(g, 6.8, 0.3, 2.2, '#5a5a62', 6.8, 3.15, -9.1);
  for (const x of [4.6, 6.8, 9.0]) kutu(g, 0.2, 0.2, 0.1, '#8a8a90', x, 2.6, -8.08);
  kutu(g, 6.6, 2.2, 1.2, '#e8e0d0', 6.8, 7.4, -9.55); kutu(g, 1.6, 0.1, 1.2, '#2a2a2e', 8.4, 3.32, -9.0);
  kutu(g, 1.0, 1.0, 0.3, '#c8ccd4', 5.0, 3.8, -9.6);
  kutu(g, 2.6, 7.2, 2.4, '#dfe6ee', 11.2, 3.6, -8.9); kutu(g, 0.15, 1.6, 0.15, '#9aa0a8', 10.2, 4.8, -7.65);
  kutu(g, 0.12, 2.6, 0.12, '#2a2a30', 6.8, 11.7, -7.0); kutu(g, 1.4, 0.7, 1.4, '#2a2a30', 6.8, 10.1, -7.0); kutu(g, 0.9, 0.2, 0.9, '#fff0c0', 6.8, 9.75, -7.0, { m: { emissive: '#c0a060' } });
  // TV (koltuğun karşısı, kameranın arkasında kalır)
  kutu(g, 6, 1.6, 1.6, '#3a2a20', -0.4, 0.8, 9.2); kutu(g, 5.2, 3.0, 0.25, '#0a0a0e', -0.4, 3.4, 9.2);
  const ekr = kutu(g, 4.9, 2.7, 0.05, '#2a4a8a', -0.4, 3.4, 9.05, { m: { emissive: '#3a5ab0' } }); ekr.rotation.y = 0;
}

// telefon (gelen arama ekranı)
function telCiz(mod, t) {
  const q = EK.telQ; const k = mod + Math.floor(t * 6); if (k === EK.telK) return; EK.telK = k;
  const g = q.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, '#2a3a5a'); g.addColorStop(1, '#0a0e18'); q.fillStyle = g; q.fillRect(0, 0, 256, 512);
  q.textAlign = 'center'; q.textBaseline = 'middle';
  const nb = Math.floor(t * 6) % 6;
  q.strokeStyle = 'rgba(120,220,140,0.6)'; q.lineWidth = 4; if (mod === 'ariyor') { q.beginPath(); q.arc(128, 170, 56 + nb * 8, 0, 7); q.globalAlpha = 1 - nb / 6; q.stroke(); q.globalAlpha = 1; }
  q.fillStyle = '#6a5ab0'; q.beginPath(); q.arc(128, 170, 54, 0, 7); q.fill();
  q.fillStyle = '#2a1a12'; q.fillRect(98, 128, 60, 30); q.fillStyle = '#f2c9a0'; q.fillRect(104, 146, 48, 44); q.fillStyle = '#2a1a12'; q.fillRect(116, 118, 24, 14);
  q.fillStyle = '#fff'; q.font = '800 52px Montserrat'; q.fillText('ANNEM', 128, 270);
  q.fillStyle = '#b8c4d8'; q.font = '800 26px Montserrat'; q.fillText(mod === 'ariyor' ? 'arıyor...' : '00:0' + (Math.floor(t) % 10), 128, 314);
  if (mod === 'ariyor') {
    q.fillStyle = '#e0242a'; q.beginPath(); q.arc(64, 430, 34, 0, 7); q.fill();
    q.fillStyle = '#2ac84a'; q.beginPath(); q.arc(192, 430 - (nb % 2) * 6, 34, 0, 7); q.fill();
  }
  EK.telT.needsUpdate = true;
}
function ekKur() {
  const g = new THREE.Group(); evSet(g); g.visible = false; SC.add(g); SETLER.ev = { g };
  // telefon
  const tl = EK.tel = new THREE.Group(); SC.add(tl);
  kutu(tl, 1.7, 0.14, 3.3, '#15161c', 0, 0.07, 0);
  const tc = document.createElement('canvas'); tc.width = 256; tc.height = 512; EK.telQ = tc.getContext('2d'); EK.telT = new THREE.CanvasTexture(tc); EK.telT.encoding = THREE.sRGBEncoding;
  const tp = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 3.0), new THREE.MeshBasicMaterial({ map: EK.telT })); tp.rotation.x = -PI / 2; tp.position.y = 0.15; tl.add(tp);
  // çanta (gerçek anne)
  EK.canta = new THREE.Group(); kutu(EK.canta, 1.4, 1.2, 0.5, '#8a3a2a', 0, -0.9, 0.2); kutu(EK.canta, 0.12, 0.8, 0.12, '#5a2a1a', 0, -0.1, 0.2);
  // yatak odası: aynayı kapat (poster), kapı ve kol, kapı altı ışık
  const y = SETLER.yatak.g;
  kutu(y, 4.6, 7.8, 0.3, mat('#7a9ac8'), 0, 3.7, -0.15, { golge: false });
  kutu(y, 2.6, 3.4, 0.08, '#f0c050', 0, 4.6, 0.05); kutu(y, 1.6, 1.6, 0.06, '#e8435a', 0, 4.9, 0.1);
  y.traverse((m) => {
    if (!m.isMesh) return;
    if (Math.abs(m.position.x - 4) < 0.01 && Math.abs(m.position.z - 13.95) < 0.01) EK.yKapi = m;
    if (Math.abs(m.position.x - 5) < 0.01 && Math.abs(m.position.z - 13.75) < 0.01) EK.yKol = m;
  });
  EK.yKolBar = kutu(y, 0.7, 0.16, 0.16, '#d8b060', 4.75, 2.8, 13.62);
  EK.serit = kutu(y, 2.8, 0.04, 0.6, '#ffd890', 4, 0.03, 13.6, { m: { emissive: '#ffc860' }, golge: false });
  EK.ayak = [0, 1].map(() => kutu(y, 0.55, 0.05, 0.62, '#06060a', 4, 0.06, 13.6, { golge: false }));
  EK.golgeH = kutu(y, 1.6, 4.5, 0.02, '#000000', 4, 2.4, 13.8, { m: { transparent: true, opacity: 0.0 }, golge: false });
}
function ekSifirla() {
  EK.tel.visible = false; EK.tel.rotation.set(0, 0, 0); EK.tel.scale.set(1, 1, 1);
  if (EK.canta.parent) EK.canta.parent.remove(EK.canta);
  TV.intensity = 0; DIS.intensity = 0; MUT.intensity = 0; NOKTA.color.set('#ffd9a0');
  EK.kapi.rotation.y = 0; kapiAc(0); EK.yKolBar.rotation.x = 0; for (const a of EK.ayak) a.visible = false; EK.serit.visible = false;
}
function kapiAc(a) {   // yatak odası kapısı (menteşe x=2.6)
  const hx = 2.6, z = 13.95;
  EK.yKapi.position.set(hx + Math.cos(a) * 1.4, 2.8, z - Math.sin(a) * 1.4); EK.yKapi.rotation.y = a;
  const r = 2.4; EK.yKol.position.set(hx + Math.cos(a) * r, 2.8, z - Math.sin(a) * r - 0.2); EK.yKol.rotation.y = a;
  EK.yKolBar.visible = a < 0.01;
}
// ortak ışıklar
function evGece(o = {}) {
  isik('icGece', { hemi: o.hemi ?? 0.26, gun: o.gun ?? 0.18 }); goster('ev'); saat(o.saat || '23:47');
  TV.position.set(-0.4, 3.6, 7.6); TV.intensity = (o.tv ?? 1.5) * (0.85 + 0.15 * Math.sin(ZT * 9) * Math.sin(ZT * 3.3));
  NOKTA.color.set('#ffd9a0'); NOKTA.position.set(-10.6, 6.2, 3.0); NOKTA.intensity = o.lamba ?? 0.45;
  MUT.position.set(6.8, 9.2, -6.6); MUT.intensity = o.mut ?? 0.5;
}
function yatakGece(o = {}) {
  isik('icGece', { hemi: o.hemi ?? 0.3, gun: 0.18 }); const st = goster('yatak'); st.a.visible = false; st.cam.visible = false; st.g.userData.tavan.visible = false;
  NOKTA.color.set('#ffe0a8'); NOKTA.position.set(-6, 3.8, 1.6); NOKTA.intensity = o.lamba ?? 0.8;
  return st;
}
let ZT = 0;
// kız koltukta
function kizKoltuk(s, o = {}) {
  const k = otur(al('KIZ'), -1.6, 1.95, -2.5, o.ry ?? 0);
  k.kolAci(0, -0.35, 0.05); k.kolAci(1, -0.35, -0.05);
  return k;
}
// anne yürüyüşü: kapıdan mutfağa
function anneYol(u) {   // 0: kapı eşiği, 1: tezgâh önü
  const P = [[-7, -11.2], [-7, -7.4], [-3, -6.4], [3, -6.4], [6.8, -7.3]];
  const n = P.length - 1, x = Math.min(n - 1e-6, Math.max(0, u) * n), i = Math.floor(x), f = x - i;
  const a = P[i], b = P[i + 1];
  return [lerp(a[0], b[0], f), lerp(a[1], b[1], f), Math.atan2(b[0] - a[0], b[1] - a[1])];
}

// ========== ÇEKİMLER ==========
// 1 — "Annem eve girdi." Kapı açılır, ışığın içinden annem girer.
CK.girdi0 = (s) => {
  evGece({ tv: 0.8, mut: 0.2 });
  const g = cik(s.u / 0.5); EK.kapi.rotation.y = -1.35 * g;
  DIS.position.set(-7, 5.5, -13.5); DIS.intensity = 1.6 * g;
  const a = al('ANNE').koy(-7.1, 0, lerp(-12.6, -8.6, yum((s.u - 0.15) / 1.3)), 0); a.yuru(s.t * 8, 0.45); a.yuz({ ifade: { gulus: 0.6 } });
  fov(62); kamera([-3.6, 4.6, 5.0], [-4.0, 4.5, 3.6], [-7, 3.3, -9.5], [-7, 3.3, -9.5], s.p);
  POST.vin = 0.6; POST.flas = Math.max(0, 0.6 - s.u * 2);
};
// 2 — "Beş dakika sonra annem beni aradı." Sehpada çalan telefon; arkada mutfakta annem.
CK.aradi0 = (s) => {
  evGece({ mut: 0.9 });
  const t = EK.tel; t.visible = true; t.position.set(2.0 + Math.sin(s.t * 60) * 0.03, 1.57, 1.0); t.rotation.y = -0.45 + Math.sin(s.t * 47) * 0.02; telCiz('ariyor', s.t);
  const a = al('ANNE').koy(6.6, 0, -7.2, PI); a.kolAci(0, -0.6); a.kolAci(1, -0.6);
  fov(60); kamera([-0.6, 6.4, 6.8], [-0.5, 6.3, 6.4], [3.4, 1.9, -3.6], [3.5, 2.0, -3.6], s.p);
  POST.vin = 0.6; POST.vurus = kis(1 - s.u / 0.5) * 0.7;
};
// 3 — "Gece evde yalnızdım." Koltukta tek başıma, TV ışığı.
CK.yalniz = (s) => {
  evGece({ mut: 0 });
  const k = kizKoltuk(s); k.yuz({ ifade: { gulus: 0.2 }, bak: 0 });
  fov(62); kamera([-0.8, 5.4, 8.2], [-1.0, 5.2, 7.6], [-1.4, 3.2, -3], [-1.4, 3.2, -3], s.p);
  POST.vin = 0.6;
};
// 4 — "Kapı açıldı, annem içeri girdi," Kız arkaya döner; kapıda annem.
CK.kapi = (s) => {
  evGece({ mut: 0 });
  const g = cik(s.u / 0.7); EK.kapi.rotation.y = -1.35 * g; DIS.position.set(-7, 5.5, -13.5); DIS.intensity = 1.4 * g;
  const k = kizKoltuk(s); k.bas.rotation.y = -1.0 * yum(s.u / 0.6); k.govde.rotation.y = -0.25 * yum(s.u / 0.6); k.yuz({ ifade: { gulus: 0.4 }, bak: -1 });
  const a = al('ANNE').koy(-7.1, 0, lerp(-12.4, -7.8, yum((s.u - 0.4) / 1.6)), 0.25); if (s.u < 2.0) a.yuru(s.t * 8, 0.45); a.yuz({ ifade: { gulus: 0.6 } });
  fov(62); kamera([2.2, 6.4, 8.4], [2.0, 6.3, 8.0], [-4.2, 2.8, -6.0], [-4.2, 2.8, -6.0], s.p);
};
// 5 — "bana gülümsedi" Fazla geniş gülümseme.
CK.gulumsedi = (s) => {
  evGece({ mut: 0 }); EK.kapi.rotation.y = -1.35; DIS.position.set(-7, 5.5, -13.5); DIS.intensity = 1.0;
  const a = al('ANNE').koy(-6.0, 0, -6.6, 0.2); a.yuz({ ifade: { gulus: 1.4 }, bak: 1 }); a.bas.rotation.z = 0.12 * yum(s.p);
  fov(60); kamera([-6.8, 4.6, 3.8], [-6.8, 4.6, 3.0], [-6.1, 3.4, -6.6], [-6.1, 3.4, -6.6], s.p);
  buyutec(YUZ(a), [810, 1500], { a: kis((s.u - 0.1) / 0.25), r: 260, k: 2.6 });
  POST.vin = 0.7;
};
// 6 — "ve mutfağa geçti." Annem koltuğun arkasından mutfağa yürür.
CK.mutfaga = (s) => {
  evGece({ mut: 0.5 });
  const k = kizKoltuk(s); k.bas.rotation.y = lerp(-0.9, 0.9, yum(s.p)); k.yuz({ ifade: { gulus: 0.1 }, bak: lerp(-1, 1, s.p) });
  const [x, z, r] = anneYol(lerp(0.35, 0.92, s.p)); const a = al('ANNE').koy(x, 0, z, r); a.yuru(s.t * 8, 0.45); a.yuz({ ifade: { gulus: 0.6 } });
  fov(66); kamera([0.0, 6.4, 8.4], [0.6, 6.3, 8.2], [-0.6, 3.0, -4.5], [1.8, 3.0, -4.5], s.p);
};
// 7 — "Sonra telefonum çaldı." Yakın plan telefon.
CK.caldi = (s) => {
  evGece({ mut: 0.5 });
  const t = EK.tel; t.visible = true; t.position.set(1.4 + Math.sin(s.t * 60) * 0.03, 1.57, 1.7); t.rotation.y = -0.2 + Math.sin(s.t * 47) * 0.02; telCiz('ariyor', s.t);
  fov(56); kamera([1.4, 6.0, 4.4], [1.4, 5.3, 3.6], [1.4, 1.5, 1.6], [1.4, 1.5, 1.6], s.p);
  POST.vin = 0.55;
};
// telefon kulakta
function kulakta(k, s, i = 1) {
  k.g.updateMatrixWorld(true);
  const sag = i === 0 ? -1 : 1;
  const kulak = k.bas.localToWorld(V(0.92 * sag, 0.55, -0.05)), omuz = k.bas.localToWorld(V(1.35 * sag, 0.2, -0.1));
  k.uzan(i, omuz);
  const t = EK.tel; t.visible = true; t.scale.set(0.55, 0.55, 0.55);
  t.position.copy(kulak); t.rotation.order = 'YXZ'; t.rotation.set(PI / 2, k.g.rotation.y + sag * PI / 2, 0);
  telCiz('konusma', s.t);
}
// 8 — "Arayan annemdi:" Kulağımda telefon.
CK.arayan = (s) => {
  evGece({ mut: 0.5 });
  const k = kizKoltuk(s); kulakta(k, s, 1); k.yuz({ ifade: { gulus: 0.5 }, agiz: konus(k, s, 12, 0.4) });
  fov(60); kamera([-1.3, 5.0, 8.4], [-1.4, 4.9, 7.8], [-1.6, 3.2, -2.5], [-1.6, 3.3, -2.5], s.p);
  buyutec(YUZ(k), [830, 980], { a: kis((s.u - 0.2) / 0.25), r: 190, k: 2.4 });
};
// 9 — "Kızım, işten yeni çıktım." Gerçek annem dışarıda, gece sokakta.
CK.isten = (s) => {
  isik('gece', { sis: [60, 160] }); goster('kasaba');
  const a = al('ANNE2').koy(5.2, 0, lerp(4, 7, s.p), 0); a.yuru(s.t * 7, 0.4);
  kulakta(a, s, 1); a.eleKoy(0, EK.canta); a.kol[0].rotation.x = Math.sin(s.t * 7) * 0.2; a.yuz({ ifade: { gulus: 0.2 }, agiz: konus(a, s, 13, 0.6), bak: 0 });
  fov(60); kamera([4.4, 5.0, 19], [4.4, 5.0, 20], [5.2, 3.2, 5.5], [5.2, 3.2, 8.5], s.p);
  POST.vin = 0.55;
};
// 10 — "Kapıyı kimseye açma." Yüzüm donuyor; arkada mutfakta annem sırtı dönük.
CK.acma = (s) => {
  evGece({ mut: 0.9 });
  const k = kizKoltuk(s); kulakta(k, s, 1); k.yuz({ ifade: { korku: 1 }, bak: 0 });
  const a = al('ANNE').koy(6.8, 0, -7.3, PI); a.kolAci(0, -0.6); a.kolAci(1, -0.6);
  fov(64); kamera([-4.6, 5.6, 9.0], [-4.4, 5.5, 8.6], [1.6, 3.2, -4.5], [1.6, 3.2, -4.5], s.p);
  buyutec(YUZ(k), [830, 1620], { a: kis((s.u - 0.15) / 0.25), r: 220, k: 2.4, renk: '#ff2a3a' });
  POST.vin = 0.6;
};
// 11 — "Mutfağa baktım." Omzumun üstünden mutfak.
CK.bakti = (s) => {
  evGece({ mut: 0.9, tv: 1.2 });
  const g = yum(s.u / 0.6), k = al('KIZ').koy(lerp(-1.6, -6.0, g), 0, lerp(-1.6, 0.6, g), lerp(0, 2.12, g)); if (s.u < 0.6) k.yuru(s.t * 10, 0.4);
  kulakta(k, s, 1); k.yuz({ ifade: { korku: 0.7 }, bak: 1 });
  const a = al('ANNE').koy(6.8, 0, -7.3, PI); a.kolAci(0, -0.6); a.kolAci(1, -0.6);
  fov(64); kamera([-9.4, 6.0, 9.6], [-9.0, 5.9, 9.2], [-0.9, 3.0, -4.0], [-0.7, 3.0, -4.0], s.p);
  POST.vin = 0.6;
};
// 12 — "Annem sırtı dönük duruyordu" Yavaş yaklaşma.
CK.sirti = (s) => {
  evGece({ mut: 1.0, tv: 0.6, lamba: 0.25 });
  const a = al('ANNE').koy(6.8, 0, -7.3, PI); a.kolAci(0, -0.6); a.kolAci(1, -0.6);
  fov(60); kamera([5.4, 4.6, 5.0], [5.9, 4.5, 3.4], [6.8, 3.6, -7.3], [6.8, 3.6, -7.3], s.p);
  POST.vin = 0.75;
};
// 13 — "ama yüzü bana bakıyordu." Kafa 180 derece döner.
CK.yuzu = (s) => {
  evGece({ mut: 1.1, tv: 0.5, lamba: 0.2 });
  const a = al('ANNE').koy(6.8, 0, -7.3, PI); a.kolAci(0, -0.6); a.kolAci(1, -0.6);
  const ty = kz(s, 'yüzü'), g = cik((s.u - ty + 0.05) / 0.35);
  a.bas.rotation.y = PI * g; a.yuz({ ifade: { kotu: 1 } });
  fov(60); kamera([6.2, 4.4, 2.6], [6.3, 4.4, 2.0], [6.8, 3.4, -7.3], [6.8, 3.4, -7.3], s.p);
  buyutec(YUZ(a), [540, 1500], { a: kis((s.u - ty - 0.25) / 0.25), r: 270, k: 2.6, renk: '#ff2a3a' });
  POST.vin = 0.75; POST.vurus = g > 0.9 ? kis(1 - (s.u - ty - 0.3) / 0.8) : 0; POST.sars = g > 0.5 && g < 1 ? 0.15 : 0;
};
// 14 — "Odama kaçıp kapıyı kilitledim." Koşarak girip kilitler.
CK.kac = (s) => {
  yatakGece({ lamba: 0.6 });
  const tk = s.d * 0.62;
  const ac = s.u < tk ? 1.4 * (1 - yum((s.u - 0.5) / 0.4)) : 0; kapiAc(Math.max(0, ac));
  const k = al('KIZ');
  if (s.u < tk) { const z = lerp(14.6, 10.5, cik(s.u / 0.6)); k.koy(lerp(3.6, 3.9, s.p), 0, z, lerp(PI, 0, yum((s.u - 0.45) / 0.3))); if (s.u < 0.6) k.yuru(s.t * 12, 0.8); k.yuz({ ifade: { korku: 1 } }); }
  else { k.koy(4.2, 0, 11.6, 0); k.uzan(1, V(4.75, 2.8, 13.6)); k.uzan(0, V(4.0, 3.6, 13.7)); k.yuz({ ifade: { korku: 1 } }); EK.yKolBar.rotation.x = (s.u - tk) < 0.15 ? 0.6 : 0; }
  fov(64); kamera([-4.6, 6.8, 1.0], [-4.4, 6.6, 1.4], [3.4, 2.6, 12.4], [3.4, 2.6, 12.4], s.p);
  POST.sars = s.u > tk && s.u < tk + 0.2 ? 0.25 : 0;
};
// 15 — "Kapının önünden annemin sesi geldi:" Kapı altındaki ışık, gölge ayaklar.
CK.ses = (s) => {
  yatakGece({ lamba: 0.2, hemi: 0.3 }); kapiAc(0);
  EK.serit.visible = true; const ax = lerp(5.2, 4.0, yum(s.u / 1.2));
  EK.ayak.forEach((a, i) => { a.visible = s.u > 0.25; a.position.x = ax + (i ? 0.55 : -0.55); });
  fov(54); kamera([2.4, 1.1, 7.6], [2.8, 0.9, 8.6], [4.0, 0.9, 13.8], [4.0, 0.9, 13.8], s.p);
  POST.vin = 0.8;
};
// 16 — "Kızım, aç. Benim." Kapı kolu oynuyor, yatakta titreyen ben.
CK.benim = (s) => {
  yatakGece({ lamba: 0.3, hemi: 0.28 }); kapiAc(0);
  EK.serit.visible = true; EK.ayak.forEach((a, i) => { a.visible = true; a.position.x = 4.0 + (i ? 0.55 : -0.55); });
  const v = Math.max(0, Math.sin(s.t * 18)); EK.yKolBar.rotation.x = v * 0.55; EK.yKapi.position.z = 13.95 - v * 0.05;
  fov(60); kamera([2.0, 4.4, 6.0], [2.3, 4.2, 6.8], [4.0, 2.8, 13.9], [4.0, 2.8, 13.9], s.p);
  POST.vin = 0.75; POST.sars = 0.05;
};
// 17 — "Açmadım." Kollarım dizlerimde, sessizlik.
CK.acmadim = (s) => {
  yatakGece({ lamba: 0.45 }); kapiAc(0); EK.serit.visible = true;
  const k = otur(al('KIZ'), -3.6, 2.25, 7.4, 0.7); k.kolAci(0, -1.3, 0.35); k.kolAci(1, -1.3, -0.35); k.yuz({ ifade: { korku: 0.6, kapali: s.u > 0.3 } }); k.bas.rotation.x = 0.15;
  fov(72); kamera([1.6, 6.6, 13.2], [1.4, 6.4, 12.8], [-3.4, 2.6, 7.4], [-3.4, 2.6, 7.4], s.p);
  POST.vin = 0.75;
};
// sabah mutfağı, iki anne
function ikiAnne(s, o = {}) {
  isik('sabah', { gok: '#f4d88a' }); goster('mutfak');
  const a = al('ANNE').koy(-2.15, 0, 3.6, 0), b = al('ANNE2').koy(2.15, 0, 3.6, 0);
  for (const k of [a, b]) { k.kolAci(0, -0.2, 0.06); k.kolAci(1, -0.2, -0.06); k.yuz({ ifade: { gulus: 0.8, kapali: o.kirp && (s.t % 2.2) < 0.12 } }); }
  return [a, b];
}
// 18 — "Sabah mutfakta iki annem vardı."
CK.iki = (s) => {
  const [a, b] = ikiAnne(s, { kirp: 1 });
  const ti = kz(s, 'iki'); const g = yum((s.u - 0.3) / 0.8);
  a.bas.rotation.y = 0.3 * (1 - g); b.bas.rotation.y = -0.3 * (1 - g);
  fov(62); kamera([0, 4.6, 16.2], [0, 4.5, 15.4], [0, 3.9, 3.6], [0, 3.9, 3.6], s.p);
  POST.vurus = s.u > ti ? kis(1 - (s.u - ti) / 0.8) * 0.6 : 0;
};
// 19 — "Hangisi gerçek, hâlâ bilmiyorum." Yavaş yaklaşma, ikisi aynı anda başını eğer.
CK.hangisi = (s) => {
  const [a, b] = ikiAnne(s, { kirp: 1 });
  const e = 0.18 * yum((s.u - 0.6) / 0.6); a.bas.rotation.z = e; b.bas.rotation.z = e;
  fov(62); kamera([0, 4.6, 15.6], [0, 4.5, 14.4], [0, 4.0, 3.6], [0, 4.0, 3.6], s.p);
  POST.vin = 0.5; POST.soru = kis((s.u - 0.2) / 0.3);
};
// 20 — "Sen hangisine kapıyı açardın? Abone ol." 1 mi 2 mi?
CK.abone = (s) => {
  const [a, b] = ikiAnne(s, { kirp: 1 });
  const ta = kz(s, 'abone');
  const son = s.u > s.d - 0.6; if (son) for (const k of [a, b]) k.yuz({ ifade: { kotu: 1 } });
  const el = yum((s.u - 0.3) / 0.4); a.kolAci(0, -0.2 - 2.4 * el, -0.25 * Math.sin(s.t * 9) * el); b.kolAci(1, -0.2 - 2.4 * el, 0.25 * Math.sin(s.t * 9) * el);
  fov(62); kamera([0, 4.6, 15.0], [0, 4.6, 14.6], [0, 4.0, 3.6], [0, 4.0, 3.6], s.p);
  POST.vin = son ? 0.8 : 0.5; POST.etiket = [a, b]; POST.abone = kis((s.u - ta) / 0.25); POST.siyah = kis((s.u - (s.d - 0.35)) / 0.3);
  POST.vurus = son ? 0.8 : 0;
};

// ---------- ekran yazıları ----------
const OZEL = /^(aç\.|Benim\.|Hangisi gerçek)/;
const PARCA = [];
(function () {
  let cur = [];
  const bitir = () => { if (cur.length) PARCA.push({ w: cur, a: cur[0].a, b: cur[cur.length - 1].b }); cur = []; };
  for (const w of ZAMAN.kelime) {
    const metin = cur.map((x) => x.k).join(' ');
    if (cur.length && (cur.length >= 4 || (metin + ' ' + w.k).length > 22 || w.p !== cur[0].p)) bitir();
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
  const pop = 1 + (ozel ? 0.25 : 0.12) * (1 - cik((t - p.a) / 0.12));
  C2.save(); C2.translate(W / 2, 430); C2.scale(pop, pop);
  C2.font = ozel ? '800 100px Montserrat' : '800 86px Montserrat'; C2.textAlign = 'center'; C2.textBaseline = 'middle'; C2.lineJoin = 'round';
  const lh = ozel ? 112 : 100, y0 = -(sl.length - 1) * lh / 2;
  sl.forEach((sat, i) => {
    const y = y0 + i * lh;
    C2.lineWidth = ozel ? 18 : 14; C2.strokeStyle = '#000'; C2.shadowColor = 'rgba(0,0,0,0.55)'; C2.shadowOffsetY = 7; C2.strokeText(sat, 0, y);
    C2.shadowColor = 'transparent'; C2.fillStyle = ozel ? '#ff2a3a' : '#ffffff'; C2.fillText(sat, 0, y);
  });
  C2.restore();
}
function aboneCiz(a) {
  if (a <= 0) return;
  const s = 0.6 + 0.4 * cik(a) + Math.sin(Math.min(1, a) * PI) * 0.08;
  C2.save(); C2.translate(W / 2, 1640); C2.scale(s, s); C2.globalAlpha = Math.min(1, a * 2);
  const w = 560, h = 140;
  C2.fillStyle = '#e0242a'; C2.beginPath(); C2.roundRect(-w / 2, -h / 2, w, h, 30); C2.fill();
  C2.lineWidth = 8; C2.strokeStyle = '#000'; C2.stroke();
  C2.fillStyle = '#fff'; C2.font = '800 70px Montserrat'; C2.textAlign = 'center'; C2.textBaseline = 'middle'; C2.fillText('ABONE OL', -30, 4);
  C2.translate(205, 0); C2.fillStyle = '#fff'; C2.beginPath(); C2.moveTo(-26, 22); C2.quadraticCurveTo(-24, -30, 0, -32); C2.quadraticCurveTo(24, -30, 26, 22); C2.closePath(); C2.fill(); C2.beginPath(); C2.arc(0, 30, 8, 0, 7); C2.fill();
  C2.restore();
}
// başların üstünde 1 / 2 (yorum sorusu) ve "?" işaretleri
function etiketCiz() {
  const L = POST.etiket, q = POST.soru || 0;
  if (!L && q <= 0) return;
  const ks = L || [kisi('ANNE'), kisi('ANNE2')];
  ks.forEach((k, i) => {
    k.g.updateMatrixWorld(true); const [x, y] = ekran(k.bas.localToWorld(V(0, 2.4, 0)));
    const m = L ? String(i + 1) : '?', a = L ? 1 : q, sz = 1 + Math.sin(ZT * 6 + i * PI) * 0.05;
    C2.save(); C2.globalAlpha = a; C2.translate(x, y - 20); C2.scale(sz, sz);
    if (L) { C2.fillStyle = '#ffd400'; C2.beginPath(); C2.arc(0, 0, 70, 0, 7); C2.fill(); C2.lineWidth = 8; C2.strokeStyle = '#000'; C2.stroke(); }
    C2.font = '800 110px Montserrat'; C2.textAlign = 'center'; C2.textBaseline = 'middle'; C2.lineJoin = 'round';
    if (!L) { C2.lineWidth = 16; C2.strokeStyle = '#000'; C2.strokeText(m, 0, 4); C2.fillStyle = '#ff2a3a'; } else C2.fillStyle = '#000';
    C2.fillText(m, 0, 6); C2.restore();
  });
}
function buyutecCiz() {
  for (const b of POST.buyutec || []) {
    const a = b.a ?? 1; if (a <= 0) continue;
    const [sx, sy] = b.src, r = b.r || 200, k = b.k || 3, [dx, dy] = b.dst, rr = r * (0.6 + 0.4 * cik(a)), sw = 2 * r / k;
    C2.save(); C2.globalAlpha = Math.min(1, a * 2);
    C2.save(); C2.beginPath(); C2.arc(dx, dy, rr, 0, 7); C2.clip(); C2.fillStyle = '#000'; C2.fillRect(dx - rr, dy - rr, 2 * rr, 2 * rr);
    C2.drawImage(glc, sx - sw / 2, sy - sw / 2, sw, sw, dx - rr, dy - rr, 2 * rr, 2 * rr); C2.restore();
    C2.beginPath(); C2.arc(dx, dy, rr, 0, 7); C2.lineWidth = 14; C2.strokeStyle = b.renk || '#ffffff'; C2.stroke(); C2.lineWidth = 4; C2.strokeStyle = '#000'; C2.stroke();
    C2.restore();
  }
}
// ---------- kare ----------
let KUR = false;
function ciz(t) {
  if (!KUR) { kur(); ekKur(); KUR = true; }
  ZT = t; hazirla(); ekSifirla(); POST = {}; fov(60);
  for (const k in KISILER) KISILER[k].g.rotation.order = 'XYZ';
  const c = ZAMAN.cekim.find((x) => t >= x.a && t < x.b) || ZAMAN.cekim[ZAMAN.cekim.length - 1];
  const s = { t, u: t - c.a, d: c.b - c.a, c }; s.p = kis(s.u / s.d);
  CK[c.ad](s);
  if (POST.sars) sars(POST.sars);
  R.render(SC, KAM);
  C2.drawImage(glc, 0, 0);
  const v = POST.vin ?? 0.35;
  const g = C2.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.75); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${v})`); C2.fillStyle = g; C2.fillRect(0, 0, W, H);
  if (POST.vurus) { C2.fillStyle = `rgba(120,0,0,${0.22 * POST.vurus})`; C2.fillRect(0, 0, W, H); }
  if (POST.flas) { C2.fillStyle = `rgba(255,240,210,${Math.min(1, POST.flas)})`; C2.fillRect(0, 0, W, H); }
  buyutecCiz();
  etiketCiz();
  yaziCiz(t);
  aboneCiz(POST.abone || 0);
  if (POST.siyah) { C2.fillStyle = `rgba(0,0,0,${POST.siyah})`; C2.fillRect(0, 0, W, H); }
  return cc.toDataURL('image/jpeg', 0.92);
}
window.ciz = ciz;
