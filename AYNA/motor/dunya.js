// AYNA — 3D blok dünya (tarayıcıda, global THREE). Karakterler, mekânlar, ayna dünyası, kamera, yazılar.
/* global THREE */
const W = 1080, H = 1920;
const glc = document.getElementById('gl'), cc = document.getElementById('c2'), C2 = cc.getContext('2d');
const R = new THREE.WebGLRenderer({ canvas: glc, antialias: true, preserveDrawingBuffer: true });
R.setSize(W, H, false); R.setPixelRatio(1);
R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
R.outputEncoding = THREE.sRGBEncoding;
const SC = new THREE.Scene();
const KAM = new THREE.PerspectiveCamera(60, W / H, 0.1, 600);
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const lerp = (a, b, t) => a + (b - a) * t;
const kis = (x) => Math.max(0, Math.min(1, x));
const yum = (x) => { x = kis(x); return x * x * (3 - 2 * x); };
const cik = (x) => { x = kis(x); return 1 - Math.pow(1 - x, 3); };

// ---------- malzeme / kutu ----------
const MAT = {};
function mat(renk, o = {}) {
  const k = renk + JSON.stringify(o);
  if (!MAT[k]) MAT[k] = new THREE.MeshLambertMaterial({ color: renk, ...o });
  return MAT[k];
}
const KG = {};
function kutuGeo(w, h, d) { const k = w + ',' + h + ',' + d; return KG[k] || (KG[k] = new THREE.BoxGeometry(w, h, d)); }
function kutu(ana, w, h, d, renk, x = 0, y = 0, z = 0, o = {}) {
  const m = new THREE.Mesh(kutuGeo(w, h, d), typeof renk === 'string' ? mat(renk, o.m || {}) : renk);
  m.position.set(x, y, z); m.castShadow = o.golge !== false; m.receiveShadow = true;
  if (ana) ana.add(m); return m;
}
function dokuKanvas(w, h, ciz) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const q = c.getContext('2d'); ciz(q, w, h);
  const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; return t;
}
const DOKU = {};
function fayans(renk1, renk2, n = 8, key) {
  if (DOKU[key]) return DOKU[key];
  const t = dokuKanvas(256, 256, (q) => { q.fillStyle = renk2; q.fillRect(0, 0, 256, 256); const s = 256 / n; q.fillStyle = renk1; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) q.fillRect(i * s + 3, j * s + 3, s - 6, s - 6); });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; return (DOKU[key] = t);
}
function tahtaDoku(renk, key) {
  if (DOKU[key]) return DOKU[key];
  const t = dokuKanvas(256, 256, (q) => { q.fillStyle = renk; q.fillRect(0, 0, 256, 256); for (let i = 0; i < 8; i++) { q.fillStyle = i % 2 ? 'rgba(0,0,0,0.08)' : 'rgba(255,255,255,0.05)'; q.fillRect(0, i * 32, 256, 32); q.fillStyle = 'rgba(0,0,0,0.25)'; q.fillRect(0, i * 32, 256, 2); q.fillRect(((i * 97) % 200) + 20, i * 32, 2, 32); } });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; return (DOKU[key] = t);
}
function dokuluMat(t, rx, ry, o = {}) { const tt = t.clone(); tt.needsUpdate = true; tt.repeat.set(rx, ry); return new THREE.MeshLambertMaterial({ map: tt, ...o }); }

// ---------- yüz ----------
function yuzCiz(q, f) {
  q.clearRect(0, 0, 256, 256);
  const g = f.ifade || {};
  const ex = [84, 172], ey = 112;
  q.lineCap = 'round';
  // kaşlar
  q.strokeStyle = f.kasRenk || '#2a1a12'; q.lineWidth = 9;
  for (const [i, x] of ex.entries()) {
    const s = i ? 1 : -1, yuk = (g.korku || 0) * 14, kiz = (g.kizgin || 0) * 12;
    q.beginPath(); q.moveTo(x - 22, ey - 38 - yuk + (s < 0 ? -kiz : kiz) * 0); q.lineTo(x + 22, ey - 38 - yuk);
    if (kiz) { q.beginPath(); q.moveTo(x - 22 * s * -1, ey - 44); q.lineTo(x + 22 * s * -1, ey - 32); }
    q.stroke();
  }
  // gözler
  for (const x of ex) {
    if (g.kapali) { q.strokeStyle = '#1a1210'; q.lineWidth = 7; q.beginPath(); q.arc(x, ey - 2, 16, 0.15 * Math.PI, 0.85 * Math.PI); q.stroke(); continue; }
    if (g.korku > 0.5) {
      q.fillStyle = '#fff'; q.beginPath(); q.ellipse(x, ey, 22, 26, 0, 0, 7); q.fill(); q.strokeStyle = '#1a1210'; q.lineWidth = 4; q.stroke();
      q.fillStyle = '#1a1210'; q.beginPath(); q.arc(x + (f.bak || 0) * 6, ey + 2, 9, 0, 7); q.fill();
    } else {
      const h = g.kotu ? 18 : 30;
      q.fillStyle = '#1a1210'; q.beginPath(); q.ellipse(x + (f.bak || 0) * 5, ey, 12, h / 2 + 2, 0, 0, 7); q.fill();
      q.fillStyle = g.kotu ? '#ff3030' : '#ffffff'; q.beginPath(); q.arc(x + (f.bak || 0) * 5 + 4, ey - 6, g.kotu ? 4 : 5, 0, 7); q.fill();
    }
  }
  if (f.yanak) { q.fillStyle = 'rgba(255,120,120,0.35)'; q.beginPath(); q.ellipse(52, 158, 18, 10, 0, 0, 7); q.ellipse(204, 158, 18, 10, 0, 0, 7); q.fill(); }
  // ağız
  const ag = f.agiz || 0, my = 184;
  q.strokeStyle = '#1a1210'; q.lineWidth = 8; q.fillStyle = '#5a1a1a';
  if (ag > 0.05) { q.beginPath(); q.ellipse(128, my, 16 + ag * 10, 6 + ag * 22, 0, 0, 7); q.fill(); q.lineWidth = 5; q.stroke(); }
  else if (g.kotu) { q.beginPath(); q.moveTo(70, my - 12); q.quadraticCurveTo(128, my + 40, 186, my - 12); q.closePath(); q.fillStyle = '#fff'; q.fill(); q.lineWidth = 6; q.stroke(); q.beginPath(); q.moveTo(80, my - 4); q.lineTo(176, my - 4); q.lineWidth = 3; q.stroke(); }
  else if ((g.uzgun || 0) > 0.3 || (g.korku || 0) > 0.5) { q.beginPath(); q.arc(128, my + 22, 26, 1.15 * Math.PI, 1.85 * Math.PI); q.stroke(); }
  else { const gl = g.gulus == null ? 0.6 : g.gulus; q.beginPath(); q.arc(128, my - 26 * gl, 30 * (0.6 + gl * 0.5), (0.2) * Math.PI, 0.8 * Math.PI); q.stroke(); }
}

// ---------- karakter ----------
const KISILER = {};
class Kisi {
  constructor(o) {
    this.o = o; const g = this.g = new THREE.Group();
    const ten = o.ten || '#f2c9a0', ust = o.ust, alt = o.alt, ayk = o.ayakkabi || '#2a2a2e';
    const ustM = o.pijama ? dokuluMat(cizgiDoku(o.ust, o.pijama), 1, 1) : mat(ust);
    const altM = o.pijama ? dokuluMat(cizgiDoku(o.alt, o.pijama), 1, 1) : mat(alt);
    this.bac = [];
    for (const s of [-1, 1]) { const p = new THREE.Group(); p.position.set(0.5 * s, 2, 0); kutu(p, 0.96, 1.7, 0.96, altM, 0, -0.85, 0); kutu(p, 1.0, 0.32, 1.06, ayk, 0, -1.84, 0.04); g.add(p); this.bac.push(p); }
    this.govde = new THREE.Group(); this.govde.position.y = 2; g.add(this.govde);
    kutu(this.govde, 2, 2, 1, ustM, 0, 1, 0);
    this.kol = [];
    for (const s of [-1, 1]) {   // s=-1: sağ kol (karakterin sağı, -x)
      const p = new THREE.Group(); p.position.set(1.5 * s, 1.85, 0);
      kutu(p, 0.95, 1.3, 0.95, ustM, 0, -0.6, 0); kutu(p, 0.9, 0.7, 0.9, ten, 0, -1.55, 0);
      const el = new THREE.Group(); el.position.y = -1.9; p.add(el); p.userData.el = el;
      this.govde.add(p); this.kol.push(p);
    }
    this.bas = new THREE.Group(); this.bas.position.y = 2; this.govde.add(this.bas);
    kutu(this.bas, 1.3, 1.25, 1.25, ten, 0, 0.64, 0);
    // saç
    const sr = o.sacRenk || '#3a2416';
    kutu(this.bas, 1.42, 0.42, 1.38, sr, 0, 1.38, -0.02);
    kutu(this.bas, 1.42, 1.0, 0.36, sr, 0, 0.9, -0.55);
    if (o.sac === 'uzun') { kutu(this.bas, 1.44, 2.0, 0.4, sr, 0, 0.2, -0.6); kutu(this.bas, 0.3, 1.6, 1.0, sr, 0.72, 0.5, -0.15); kutu(this.bas, 0.3, 1.6, 1.0, sr, -0.72, 0.5, -0.15); kutu(this.bas, 1.0, 0.3, 0.2, sr, 0.15, 1.12, 0.62); }
    else if (o.sac === 'kivircik') { for (let i = 0; i < 6; i++) kutu(this.bas, 0.5, 0.5, 0.5, sr, -0.5 + (i % 3) * 0.5, 1.5 + Math.floor(i / 3) * 0.1, -0.3 + Math.floor(i / 3) * 0.5); kutu(this.bas, 0.25, 0.7, 1.0, sr, 0.7, 1.0, -0.1); kutu(this.bas, 0.25, 0.7, 1.0, sr, -0.7, 1.0, -0.1); }
    else { kutu(this.bas, 0.26, 0.55, 1.1, sr, 0.7, 1.05, -0.08); kutu(this.bas, 0.26, 0.55, 1.1, sr, -0.7, 1.05, -0.08); kutu(this.bas, 1.0, 0.24, 0.2, sr, -0.2, 1.18, 0.62); }
    if (o.topuz) kutu(this.bas, 0.7, 0.7, 0.7, sr, 0, 1.7, -0.5);
    // yüz
    this.yc = document.createElement('canvas'); this.yc.width = this.yc.height = 256; this.yq = this.yc.getContext('2d');
    this.yt = new THREE.CanvasTexture(this.yc); this.yt.encoding = THREE.sRGBEncoding;
    const yuz = new THREE.Mesh(new THREE.PlaneGeometry(1.22, 1.22), new THREE.MeshLambertMaterial({ map: this.yt, transparent: true }));
    yuz.position.set(0, 0.62, 0.632); this.bas.add(yuz);
    this.sonYuz = '';
    g.traverse((m) => { if (m.isMesh) m.castShadow = true; });
    this.sifirla();
  }
  sifirla() {
    this.g.position.set(0, 0, 0); this.g.rotation.set(0, 0, 0); this.g.scale.set(1, 1, 1);
    this.govde.rotation.set(0, 0, 0); this.govde.position.y = 2; this.bas.rotation.set(0, 0, 0);
    for (const k of this.kol) { k.rotation.set(0, 0, 0); k.quaternion.identity(); for (const c of [...k.userData.el.children]) k.userData.el.remove(c); }
    for (const b of this.bac) b.rotation.set(0, 0, 0);
    this.yuz({});
  }
  yuz(f) {
    const k = JSON.stringify(f); if (k === this.sonYuz) return; this.sonYuz = k;
    yuzCiz(this.yq, { yanak: this.o.yanak, kasRenk: this.o.kasRenk, ...f }); this.yt.needsUpdate = true;
  }
  // kol hedefe uzansın (dünya koordinatı); i: 0 sağ, 1 sol
  uzan(i, hedef) {
    this.g.updateMatrixWorld(true);
    const k = this.kol[i], omuz = k.getWorldPosition(V());
    const ana = k.parent; const q = ana.getWorldQuaternion(new THREE.Quaternion()).invert();
    const yon = hedef.clone().sub(omuz).normalize().applyQuaternion(q);
    k.quaternion.setFromUnitVectors(V(0, -1, 0), yon);
  }
  kolAci(i, rx, rz = 0) { const k = this.kol[i]; k.rotation.set(rx, 0, rz); }
  yuru(faz, genlik = 0.6) {
    const s = Math.sin(faz) * genlik;
    this.bac[0].rotation.x = s; this.bac[1].rotation.x = -s;
    this.kol[0].rotation.x = -s * 0.9; this.kol[1].rotation.x = s * 0.9;
    this.govde.position.y = 2 + Math.abs(Math.cos(faz)) * 0.12;
  }
  koy(x, y, z, ry = 0) { this.g.position.set(x, y, z); this.g.rotation.y = ry; return this; }
  eleKoy(i, obj) { this.kol[i].userData.el.add(obj); }
}
function cizgiDoku(r1, r2) {
  const k = 'c' + r1 + r2; if (DOKU[k]) return DOKU[k];
  return (DOKU[k] = dokuKanvas(64, 64, (q) => { q.fillStyle = r1; q.fillRect(0, 0, 64, 64); q.fillStyle = r2; for (let i = 0; i < 4; i++) q.fillRect(0, i * 16, 64, 7); }));
}
function kisi(ad) { return KISILER[ad]; }
const TANIM = {
  BEN: { sac: 'uzun', sacRenk: '#d8642a', ust: '#e8435a', alt: '#2e4a8a', yanak: true },
  BEN_PJ: { sac: 'uzun', sacRenk: '#d8642a', ust: '#b8a0e8', alt: '#b8a0e8', pijama: '#f4f0ff', yanak: true },
  MERT: { sac: 'kisa', sacRenk: '#4a2c1a', ust: '#2fae6a', alt: '#3a3a4a', ten: '#e0a878' },
  MERT_PJ: { sac: 'kisa', sacRenk: '#4a2c1a', ust: '#4a8ad8', alt: '#4a8ad8', pijama: '#e8f2ff', ten: '#e0a878' },
  COCUK: { sac: 'kivircik', sacRenk: '#1a1210', ust: '#f0b429', alt: '#4a4a58', ten: '#c08a5a' },
  ANNE: { sac: 'uzun', sacRenk: '#2a1a12', ust: '#6a5ab0', alt: '#3a3040', topuz: true },
};
// ayna dünyası: z = AYNA_Z düzleminde yansıyan grup
const AYNA_Z = 0;
const aynaDunya = new THREE.Group(); aynaDunya.scale.z = -1; SC.add(aynaDunya);
for (const ad in TANIM) { KISILER[ad] = new Kisi(TANIM[ad]); SC.add(KISILER[ad].g); KISILER[ad + '@'] = new Kisi(TANIM[ad]); aynaDunya.add(KISILER[ad + '@'].g); }

// ---------- ışık ----------
const HEMI = new THREE.HemisphereLight('#ffffff', '#55606a', 0.6); SC.add(HEMI);
const GUN = new THREE.DirectionalLight('#ffffff', 0.85); GUN.castShadow = true; GUN.shadow.mapSize.set(2048, 2048);
Object.assign(GUN.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, near: 1, far: 120 }); GUN.shadow.bias = -0.0008; SC.add(GUN); SC.add(GUN.target);
const NOKTA = new THREE.PointLight('#ffd9a0', 0, 30, 1.6); SC.add(NOKTA);
function isik(tur, o = {}) {
  const P = {
    gun: ['#9ad4ff', '#ffffff', '#6a7a5a', 0.75, '#fff6e0', 0.9, [14, 26, 18]],
    gece: ['#0e1630', '#6a80c8', '#1a1a2a', 0.5, '#9ab0ff', 0.45, [-12, 24, 14]],
    ic: ['#20283a', '#fff0e0', '#5a5048', 0.65, '#fff0dc', 0.6, [6, 14, 16]],
    icGece: ['#0a0e1a', '#7a8ad0', '#2a2a38', 0.45, '#a8b8ff', 0.35, [6, 14, 16]],
    sabah: ['#bfe4ff', '#ffffff', '#8a7a60', 0.8, '#fff2d0', 0.85, [10, 16, 18]],
  }[tur];
  SC.background = new THREE.Color(o.gok || P[0]); HEMI.color.set(P[1]); HEMI.groundColor.set(P[2]); HEMI.intensity = o.hemi ?? P[3];
  GUN.color.set(P[4]); GUN.intensity = o.gun ?? P[5]; GUN.position.set(...(o.yon || P[6])); GUN.target.position.set(...(o.hedef || [0, 0, 0]));
  NOKTA.intensity = 0; SC.fog = o.sis ? new THREE.Fog(P[0], o.sis[0], o.sis[1]) : null;
}

// ---------- mekânlar ----------
const SETLER = {};
function set(ad) { return SETLER[ad]; }
function oda(g, o) {   // arka duvar z=0 (ayna deliği), oda +z yönünde; o: en, boy, derin, duvar, zemin, ayna [x0,x1,y0,y1]
  const { en, boy, derin } = o, [ax0, ax1, ay0, ay1] = o.ayna;
  const zm = o.zeminMat || mat('#8a6a4a'), dm = o.duvarMat || mat('#e8dcc8');
  kutu(g, en, 0.4, derin + 0.4, zm, 0, -0.2, derin / 2, { golge: false });
  g.userData.tavan = kutu(g, en, 0.4, derin + 0.4, mat('#f4f0ea'), 0, boy + 0.2, derin / 2, { golge: false });
  // arka duvar (delikli)
  const ar = (x0, x1, y0, y1) => kutu(g, x1 - x0, y1 - y0, 0.4, dm, (x0 + x1) / 2, (y0 + y1) / 2, -0.2, { golge: false });
  ar(-en / 2, ax0, 0, boy); ar(ax1, en / 2, 0, boy); ar(ax0, ax1, 0, ay0); ar(ax0, ax1, ay1, boy);
  kutu(g, 0.4, boy, derin, dm, -en / 2 - 0.2, boy / 2, derin / 2, { golge: false }); kutu(g, 0.4, boy, derin, dm, en / 2 + 0.2, boy / 2, derin / 2, { golge: false });
  kutu(g, en, boy, 0.4, dm, 0, boy / 2, derin + 0.2, { golge: false });
  // ayna çerçevesi
  const cr = o.cerceve || '#d8b060', t = 0.35;
  kutu(g, ax1 - ax0 + 2 * t, t, 0.3, cr, (ax0 + ax1) / 2, ay0 - t / 2, 0.1); kutu(g, ax1 - ax0 + 2 * t, t, 0.3, cr, (ax0 + ax1) / 2, ay1 + t / 2, 0.1);
  kutu(g, t, ay1 - ay0, 0.3, cr, ax0 - t / 2, (ay0 + ay1) / 2, 0.1); kutu(g, t, ay1 - ay0, 0.3, cr, ax1 + t / 2, (ay0 + ay1) / 2, 0.1);
  // ön duvarda kapı
  kutu(g, 2.8, 5.6, 0.2, '#8a5a3a', o.kapiX ?? -3, 2.8, derin - 0.05);
  kutu(g, 0.3, 0.3, 0.3, '#d8b060', (o.kapiX ?? -3) + 1, 2.8, derin - 0.25);
}
function banyo(g) {
  oda(g, { en: 12, boy: 9, derin: 17, ayna: [-2.2, 2.2, 3.7, 7.6], zeminMat: dokuluMat(fayans('#e8e8ee', '#b8bcc8', 8, 'fz'), 6, 6), duvarMat: dokuluMat(fayans('#a8d4e8', '#88b4c8', 8, 'fd'), 4, 3), cerceve: '#e0c070', kapiX: 3 });
  // lavabo
  kutu(g, 4.2, 0.6, 2.2, '#f4f4f8', 0, 3.0, 1.1); kutu(g, 1.6, 2.7, 1.4, '#e8e8ee', 0, 1.35, 0.8);
  kutu(g, 0.3, 0.7, 0.3, '#b8bcc8', 0, 3.6, 0.3); kutu(g, 0.3, 0.2, 0.8, '#b8bcc8', 0, 3.9, 0.6);
  kutu(g, 0.4, 0.8, 0.4, '#5ab0f0', 1.5, 3.7, 0.4); kutu(g, 0.12, 0.9, 0.12, '#f05a7a', 1.45, 4.1, 0.4); kutu(g, 0.12, 0.9, 0.12, '#5af07a', 1.6, 4.1, 0.45);
  // havlu, küvet köşesi
  kutu(g, 0.2, 2.4, 1.6, '#f07a5a', -5.8, 4.2, 4); kutu(g, 3.6, 2.2, 6, '#f4f4f8', 4.1, 1.1, 6);
  // saat (dijital)
  const sm = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.0), new THREE.MeshBasicMaterial({ map: SAAT_DOKU })); sm.position.set(-4.0, 6.8, 0.05); g.add(sm); kutu(g, 2.7, 1.25, 0.2, '#1a1a1e', -4.0, 6.8, -0.06);
}
function yatakOdasi(g) {
  oda(g, { en: 14, boy: 9, derin: 14, ayna: [-1.7, 1.7, 0.3, 6.9], zeminMat: dokuluMat(tahtaDoku('#a8744a', 'tz'), 3, 3), duvarMat: mat('#7a9ac8'), cerceve: '#6a4a2a', kapiX: 4 });
  // yatak
  kutu(g, 4.4, 1.4, 6.4, '#8a5a3a', -4.4, 0.7, 5.5); kutu(g, 4.2, 0.6, 6.2, '#f4f0ea', -4.4, 1.6, 5.5); kutu(g, 4.3, 0.5, 4.0, '#e8435a', -4.4, 1.95, 6.5); kutu(g, 3, 0.6, 1.2, '#ffffff', -4.4, 2.1, 3.0);
  // komodin + lamba
  kutu(g, 1.8, 2.2, 1.6, '#8a5a3a', -6.0, 1.1, 1.4); kutu(g, 0.5, 1.0, 0.5, '#e0c070', -6.0, 2.7, 1.4); kutu(g, 1.2, 0.8, 1.2, '#fff4d0', -6.0, 3.5, 1.4, { m: { emissive: '#806020' } });
  // pencere
  kutu(g, 0.2, 3, 3.4, '#20305a', 6.9, 5.2, 7, { m: { emissive: '#101a38' } }); kutu(g, 0.3, 0.2, 3.6, '#f4f0ea', 6.85, 5.2, 7);
  kutu(g, 3.4, 4.6, 1.2, '#c88a4a', 4.6, 2.3, 1.0);   // dolap
}
function mutfak(g) {
  kutu(g, 30, 0.4, 30, dokuluMat(fayans('#f0e6d0', '#d8c8a8', 6, 'mz'), 8, 8), 0, -0.2, 0, { golge: false });
  kutu(g, 30, 10, 0.4, mat('#f4d88a'), 0, 5, -6, { golge: false }); kutu(g, 0.4, 10, 30, mat('#f0d080'), -9, 5, 0, { golge: false });
  // pencere (sabah)
  kutu(g, 5, 3.4, 0.2, '#bfe8ff', 2, 6, -5.8, { m: { emissive: '#7ab0d0' } }); kutu(g, 5.4, 0.3, 0.4, '#ffffff', 2, 4.2, -5.7); kutu(g, 0.2, 3.4, 0.25, '#ffffff', 2, 6, -5.7);
  // tezgâh, dolap, buzdolabı
  kutu(g, 8, 3, 2, '#ffffff', -4, 1.5, -4.9); kutu(g, 8, 0.3, 2.2, '#8a8a90', -4, 3.1, -4.9); kutu(g, 3, 7, 2.4, '#e8eef4', 6.5, 3.5, -4.7);
  // masa + sandalyeler
  kutu(g, 7, 0.4, 4, '#c88a4a', 0, 2.8, 0); for (const [x, z] of [[-3.2, -1.7], [3.2, -1.7], [-3.2, 1.7], [3.2, 1.7]]) kutu(g, 0.4, 2.6, 0.4, '#8a5a3a', x, 1.3, z);
  kutu(g, 6.8, 0.06, 3.8, '#f4f4f8', 0, 3.03, 0);
  for (const x of [-1.8, 1.8]) { kutu(g, 1.6, 0.12, 1.6, '#ffffff', x, 3.1, 0.9); kutu(g, 0.8, 0.14, 0.6, '#ffd84a', x, 3.2, 0.9); kutu(g, 0.6, 0.7, 0.6, '#e8435a', x + 1, 3.4, -0.3); }
  kutu(g, 1.2, 0.5, 1.2, '#f4c080', 0, 3.3, -0.6);
  for (const x of [-4.6, 4.6]) { kutu(g, 2.2, 0.3, 2.2, '#8a5a3a', x, 2.0, 0.6); for (const dx of [-0.9, 0.9]) for (const dz of [-0.9, 0.9]) kutu(g, 0.25, 2, 0.25, '#6a4a2a', x + dx, 1, 0.6 + dz); }
}
function kasaba(g, gece = true) {
  kutu(g, 200, 0.4, 200, '#3e7a3a', 0, -0.2, 0, { golge: false });
  kutu(g, 8, 0.42, 200, '#4a4a52', 0, -0.18, 0, { golge: false });
  for (let z = -90; z < 90; z += 6) kutu(g, 0.4, 0.44, 2.4, '#e8e0a0', 0, -0.15, z, { golge: false });
  for (const s of [-1, 1]) kutu(g, 3, 0.5, 200, '#a8a8a8', s * 5.5, -0.1, 0, { golge: false });
  const renkler = ['#e8735a', '#f0c050', '#6ab0e0', '#e8e0d0', '#a8d08a', '#d890c0'];
  for (let i = 0; i < 16; i++) {
    const s = i % 2 ? 1 : -1, z = 30 - Math.floor(i / 2) * 14, x = s * 15, r = renkler[i % 6];
    const ev = new THREE.Group(); ev.position.set(x, 0, z); g.add(ev);
    kutu(ev, 10, 7, 9, r, 0, 3.5, 0);
    const cati = new THREE.Mesh(new THREE.ConeGeometry(7.6, 4, 4), mat(i % 3 ? '#8a3a2a' : '#4a4a6a')); cati.rotation.y = Math.PI / 4; cati.position.y = 9; cati.scale.z = 0.92; cati.castShadow = true; ev.add(cati);
    const pv = gece ? { m: { emissive: i % 3 ? '#a08030' : '#202840' } } : {};
    kutu(ev, 0.2, 2, 2, gece ? '#ffe08a' : '#9ad4ff', -s * 5, 4.5, -2.2, pv); kutu(ev, 0.2, 2, 2, gece ? (i % 4 ? '#ffe08a' : '#1a2040') : '#9ad4ff', -s * 5, 4.5, 2.2, pv);
    kutu(ev, 0.2, 3.6, 2, '#8a5a3a', -s * 5, 1.8, 0);
    // ağaç
    kutu(g, 1, 4, 1, '#6a4a2a', s * 9, 2, z + 6); kutu(g, 4, 3.4, 4, gece ? '#2a5a2a' : '#3a9a3a', s * 9, 5.4, z + 6);
    // sokak lambası
    if (i % 4 === 0) { kutu(g, 0.4, 8, 0.4, '#2a2a30', s * 4.6, 4, z + 3); kutu(g, 1.8, 0.3, 0.6, '#2a2a30', s * 3.9, 8, z + 3); kutu(g, 1.0, 0.4, 0.8, '#fff4c0', s * 3.6, 7.75, z + 3, { m: { emissive: gece ? '#ffe090' : '#000000' } }); }
  }
  if (gece) {
    kutu(g, 6, 6, 1, '#f4f0d0', -30, 60, -120, { m: { emissive: '#e8e4c0' }, golge: false });
    for (let i = 0; i < 70; i++) { const a = (i * 137.5) % 360 * Math.PI / 180; kutu(g, 0.6, 0.6, 0.6, '#ffffff', Math.cos(a) * (40 + (i * 13) % 60), 40 + (i * 7) % 50, -130 + Math.sin(a) * 20, { m: { emissive: '#ffffff' }, golge: false }); }
  }
}
function defterSet(g) {
  kutu(g, 30, 0.4, 30, '#c88a4a', 0, -0.2, 0, { golge: false });
  const t = dokuKanvas(512, 640, (q) => {
    q.fillStyle = '#fbfaf4'; q.fillRect(0, 0, 512, 640); q.strokeStyle = '#a8c8e8'; q.lineWidth = 2;
    for (let y = 90; y < 640; y += 48) { q.beginPath(); q.moveTo(0, y); q.lineTo(512, y); q.stroke(); }
    q.strokeStyle = '#f0a0a0'; q.beginPath(); q.moveTo(70, 0); q.lineTo(70, 640); q.stroke();
    q.save(); q.translate(270, 250); q.scale(-1, 1); q.font = 'bold 120px "Patrick Hand", cursive'; q.fillStyle = '#2a3a8a'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('Mert', 0, 0); q.restore();
  });
  const k = new THREE.Mesh(new THREE.PlaneGeometry(8, 10), new THREE.MeshLambertMaterial({ map: t })); k.rotation.x = -Math.PI / 2; k.position.y = 0.02; k.receiveShadow = true; g.add(k);
  const kalem = new THREE.Group(); kutu(kalem, 0.4, 0.4, 6, '#f0c040', 0, 0, 0); kutu(kalem, 0.3, 0.3, 0.6, '#f4c8a0', 0, 0, -3.2); kutu(kalem, 0.42, 0.42, 0.6, '#f07a8a', 0, 0, 3.2);
  kalem.position.set(3.2, 0.3, 1); kalem.rotation.y = 0.6; g.add(kalem); g.userData.kalem = kalem;
}
// saat dokusu (metni değiştirilebilir)
const saatC = document.createElement('canvas'); saatC.width = 256; saatC.height = 108; const saatQ = saatC.getContext('2d');
const SAAT_DOKU = new THREE.CanvasTexture(saatC); SAAT_DOKU.encoding = THREE.sRGBEncoding; let saatMetin = '';
function saat(metin, yan = 1) {
  if (metin + yan === saatMetin) return; saatMetin = metin + yan;
  saatQ.fillStyle = '#0a0a0c'; saatQ.fillRect(0, 0, 256, 108); saatQ.font = 'bold 84px "Montserrat"'; saatQ.textAlign = 'center'; saatQ.textBaseline = 'middle';
  saatQ.fillStyle = yan ? '#ff2a2a' : '#3a0a0a'; saatQ.fillText(metin, 128, 58); SAAT_DOKU.needsUpdate = true;
}
function saatSet(g) {
  kutu(g, 30, 0.4, 30, '#6a4a32', 0, -0.2, 0, { golge: false }); kutu(g, 30, 20, 0.4, mat('#2a3450'), 0, 8, -4, { golge: false });
  kutu(g, 6.2, 2.8, 2.4, '#1a1a1e', 0, 1.4, 0);
  const sm = new THREE.Mesh(new THREE.PlaneGeometry(5.4, 2.28), new THREE.MeshBasicMaterial({ map: SAAT_DOKU })); sm.position.set(0, 1.45, 1.22); g.add(sm);
}
function cam(g) {   // ayna camı (hafif mavi parıltı)
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: '#cfe8ff', transparent: true, opacity: 0.1, depthWrite: false }));
  m.position.z = 0.02; g.add(m); return m;
}
function kur() {
  const mk = (ad, f, aynali) => { const g = new THREE.Group(); f(g); g.visible = false; SC.add(g); const s = SETLER[ad] = { g };
    if (aynali) { const a = new THREE.Group(); f(a); a.visible = false; aynaDunya.add(a); s.a = a; s.cam = cam(g); } };
  mk('banyo', banyo, true); mk('yatak', yatakOdasi, true); mk('mutfak', mutfak); mk('kasaba', (g) => kasaba(g, true)); mk('kasabaGun', (g) => kasaba(g, false)); mk('defter', defterSet); mk('saat', saatSet);
  SETLER.banyo.cam.scale.set(4.4, 3.9, 1); SETLER.banyo.cam.position.set(0, 5.65, 0.02);
  SETLER.yatak.cam.scale.set(3.4, 6.6, 1); SETLER.yatak.cam.position.set(0, 3.6, 0.02);
  SETLER.banyo.arka = kutu(SETLER.banyo.g, 4.4, 3.9, 0.2, '#24242a', 0, 5.65, -0.4); SETLER.banyo.arka.visible = false;
  // örtüler
  for (const ad of ['banyo', 'yatak']) { const o = kutu(SETLER[ad].g, 1, 1, 0.12, '#e8e0c8', 0, 0, 0.3); o.visible = false; SETLER[ad].ortu = o; }
  // ayna kırıkları
  const kir = new THREE.Group(); SC.add(kir); kir.visible = false;
  for (let i = 0; i < 40; i++) { const p = kutu(kir, 0.3 + (i % 3) * 0.2, 0.3 + (i % 4) * 0.15, 0.05, '#dff0ff', 0, 0, 0, { m: { emissive: '#4a6a8a' } }); p.userData.v = V(Math.sin(i * 7.1) * 4, 2 + (i % 5), 3 + (i % 7)); p.userData.r = V(i % 3, i % 5, i % 2).multiplyScalar(3); p.userData.b = V(Math.sin(i * 3.3) * 2, 5.6 + Math.cos(i * 2.1) * 1.8, 0.1); }
  SETLER.kirik = { g: kir };
  // aksesuarlar
  const fircaYap = () => { const f = new THREE.Group(); kutu(f, 0.2, 1.4, 0.2, '#5ab0f0', 0, -0.2, 0.3); kutu(f, 0.26, 0.3, 0.3, '#ffffff', 0, -0.9, 0.42); return f; };
  AKS.firca = fircaYap(); AKS.firca2 = fircaYap();
  AKS.catal = new THREE.Group(); kutu(AKS.catal, 0.14, 1.4, 0.14, '#c8c8d0', 0, -0.1, 0.35); kutu(AKS.catal, 0.4, 0.4, 0.08, '#c8c8d0', 0, -0.9, 0.35);
}
const AKS = {};

// ---------- çerçeve sıfırlama ----------
function hazirla() {
  for (const k in SETLER) { SETLER[k].g.visible = false; if (SETLER[k].g.userData.tavan) SETLER[k].g.userData.tavan.visible = true; if (SETLER[k].a) SETLER[k].a.visible = false; if (SETLER[k].ortu) SETLER[k].ortu.visible = false; }
  for (const k in KISILER) { KISILER[k].g.visible = false; KISILER[k].sifirla(); }
  for (const k in AKS) if (AKS[k].parent) AKS[k].parent.remove(AKS[k]);
}
function goster(ad) { const s = SETLER[ad]; s.g.visible = true; if (s.a) s.a.visible = true; return s; }
// kişiyi göster (ayna dünyasında ise ad + '@')
function al(ad) { const k = KISILER[ad]; k.g.visible = true; return k; }
// yansıma: aynı poz, ayna dünyasında
function yansit(ad, adY = ad + '@') {
  const a = KISILER[ad], b = KISILER[adY]; b.g.visible = true;
  b.g.position.copy(a.g.position); b.g.rotation.copy(a.g.rotation); b.govde.position.copy(a.govde.position); b.govde.rotation.copy(a.govde.rotation); b.bas.rotation.copy(a.bas.rotation);
  for (let i = 0; i < 2; i++) { b.kol[i].quaternion.copy(a.kol[i].quaternion); b.bac[i].rotation.copy(a.bac[i].rotation); }
  b.yuz(JSON.parse(a.sonYuz || '{}')); return b;
}
function kamera(a, b, ba, bb, p, ease = yum) {
  const e = ease(p);
  KAM.position.set(lerp(a[0], b[0], e), lerp(a[1], b[1], e), lerp(a[2], b[2], e));
  KAM.lookAt(lerp(ba[0], bb[0], e), lerp(ba[1], bb[1], e), lerp(ba[2], bb[2], e));
}
function sars(g) { if (g > 0) { KAM.position.x += (Math.random() - 0.5) * g; KAM.position.y += (Math.random() - 0.5) * g; } }
