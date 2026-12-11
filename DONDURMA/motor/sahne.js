// DONDURMA — park, iki çocuk (Ela ve Kerem), dondurma canavarı. AYNA/motor/dunya.js üstüne kurulur.
/* global THREE */
const PI = Math.PI;

// ---------- çocuk yüzü ----------
// f.tip: mutlu | saskin | korku | gulus | dusun | sersem ; f.agiz (0-1) konuşma, f.bak (-1..1)
function cocukYuz(q, f) {
  q.clearRect(0, 0, 256, 256); q.lineCap = 'round'; q.lineJoin = 'round';
  const tip = f.tip || 'mutlu', bak = f.bak || 0, ag = f.agiz || 0;
  const ex = [84, 172], ey = 108;
  // kaşlar
  q.strokeStyle = '#2a1a12'; q.lineWidth = 9;
  const kasY = tip === 'saskin' || tip === 'korku' ? 44 : 62;
  for (const [i, x] of ex.entries()) {
    q.beginPath();
    if (tip === 'dusun' && i === 1) { q.moveTo(x - 22, 50); q.quadraticCurveTo(x, 36, x + 22, 46); }
    else q.moveTo(x - 22, kasY + 2), q.quadraticCurveTo(x, kasY - 14, x + 22, kasY + 2);
    q.stroke();
  }
  // gözler
  for (const x of ex) {
    if (tip === 'gulus') { q.strokeStyle = '#1a1210'; q.lineWidth = 9; q.beginPath(); q.arc(x, ey + 10, 18, 1.1 * PI, 1.9 * PI); q.stroke(); continue; }
    if (tip === 'sersem') { q.strokeStyle = '#1a1210'; q.lineWidth = 6; q.beginPath(); for (let a = 0; a < 12; a += 0.3) { const r = a * 1.8; q.lineTo(x + Math.cos(a) * r, ey + Math.sin(a) * r); } q.stroke(); continue; }
    if (tip === 'saskin' || tip === 'korku') {
      q.fillStyle = '#fff'; q.beginPath(); q.ellipse(x, ey, 26, 30, 0, 0, 7); q.fill(); q.strokeStyle = '#1a1210'; q.lineWidth = 5; q.stroke();
      q.fillStyle = '#1a1210'; q.beginPath(); q.arc(x + bak * 8, ey + 3, 11, 0, 7); q.fill(); q.fillStyle = '#fff'; q.beginPath(); q.arc(x + bak * 8 + 4, ey - 2, 4, 0, 7); q.fill();
      continue;
    }
    const by = tip === 'dusun' ? -8 : 0, bx = tip === 'dusun' ? 6 : bak * 6;
    q.fillStyle = '#1a1210'; q.beginPath(); q.ellipse(x + bx, ey + by, 20, 26, 0, 0, 7); q.fill();
    q.fillStyle = '#fff'; q.beginPath(); q.arc(x + bx + 7, ey + by - 10, 8, 0, 7); q.fill(); q.beginPath(); q.arc(x + bx - 7, ey + by + 10, 4, 0, 7); q.fill();
  }
  // yanak
  q.fillStyle = 'rgba(255,110,120,0.5)'; q.beginPath(); q.ellipse(46, 160, 20, 12, 0, 0, 7); q.ellipse(210, 160, 20, 12, 0, 0, 7); q.fill();
  // ağız
  q.strokeStyle = '#1a1210'; q.lineWidth = 6;
  const D = (y0, alt, gen) => { q.beginPath(); q.moveTo(128 - gen, y0); q.quadraticCurveTo(128, y0 + 2, 128 + gen, y0); q.quadraticCurveTo(128 + gen - 6, alt, 128, alt); q.quadraticCurveTo(128 - gen + 6, alt, 128 - gen, y0); q.closePath(); };
  if (tip === 'mutlu' || tip === 'gulus') {
    const alt = 206 + 30 * (tip === 'gulus' ? 1 : 0.5 + ag * 0.5), gen = 58;
    D(160, alt, gen); q.fillStyle = '#6a1a24'; q.fill();
    q.save(); q.clip(); q.fillStyle = '#fff'; q.fillRect(60, 158, 136, 18); q.fillStyle = '#ff6a7a'; q.beginPath(); q.ellipse(128, alt - 2, 34, 20, 0, 0, 7); q.fill(); q.restore();
    D(160, alt, gen); q.stroke();
  } else if (tip === 'saskin') {
    q.fillStyle = '#6a1a24'; q.beginPath(); q.ellipse(128, 190, 18 + ag * 6, 22 + ag * 10, 0, 0, 7); q.fill(); q.stroke();
  } else if (tip === 'korku') {
    q.fillStyle = '#6a1a24'; q.beginPath(); q.roundRect(78, 168, 100, 44 + ag * 12, 16); q.fill(); q.stroke();
    q.fillStyle = '#fff'; q.fillRect(84, 172, 88, 12); q.fillRect(84, 198 + ag * 12, 88, 10);
  } else if (tip === 'dusun') {
    q.beginPath(); q.moveTo(108, 190); q.quadraticCurveTo(134, 184, 156, 178); q.stroke();
  } else if (tip === 'sersem') {
    q.beginPath(); q.moveTo(90, 190); for (let i = 0; i <= 8; i++) q.lineTo(90 + i * 10, 190 + (i % 2 ? 8 : -8)); q.stroke();
  }
}
function yildizDoku(renk) {
  return dokuKanvas(128, 128, (q) => { q.fillStyle = renk; q.beginPath(); for (let n = 0; n < 10; n++) { const r = n % 2 ? 26 : 60, a = n / 10 * PI * 2 - PI / 2; q.lineTo(64 + Math.cos(a) * r, 66 + Math.sin(a) * r); } q.closePath(); q.fill(); q.lineWidth = 6; q.strokeStyle = 'rgba(0,0,0,0.25)'; q.stroke(); });
}
function cocukYap(ad, o) {
  const k = new Kisi({ sac: o.sac, sacRenk: o.sacRenk, ust: o.ust, alt: o.alt, ten: o.ten });
  if (o.sapka) { k.sapka = new THREE.Group(); k.bas.add(k.sapka); kutu(k.sapka, 1.5, 0.45, 1.45, o.sapka, 0, 1.45, -0.02); kutu(k.sapka, 1.1, 0.14, 0.9, o.sapka, 0, 1.28, -1.05); kutu(k.sapka, 0.3, 0.2, 0.3, '#ffffff', 0, 1.72, 0); }
  if (o.kuyruk) for (const s of [-1, 1]) { kutu(k.bas, 0.5, 1.2, 0.5, o.sacRenk, s * 1.0, 0.7, -0.3); kutu(k.bas, 0.62, 0.36, 0.3, '#ffe04a', s * 0.85, 1.35, -0.3); }
  const yp = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.2), new THREE.MeshLambertMaterial({ map: yildizDoku(o.yildiz), transparent: true })); yp.position.set(0, 1.0, 0.505); k.govde.add(yp);
  k.g.traverse((m) => { if (m.isMesh) m.castShadow = true; });
  k.yuz = function (f) { const s = JSON.stringify(f); if (s === this.sonYuz) return; this.sonYuz = s; cocukYuz(this.yq, f); this.yt.needsUpdate = true; };
  k.sonYuz = ''; k.yuz({});
  KISILER[ad] = k; SC.add(k.g); return k;
}
cocukYap('ELA', { sac: 'uzun', sacRenk: '#2a1a12', ust: '#ff6ab0', alt: '#7a4ae0', ten: '#f6d2b0', yildiz: '#ffffff', kuyruk: true });
cocukYap('KEREM', { sac: 'kisa', sacRenk: '#6a3a1a', ust: '#ffd21a', alt: '#2e6ad8', ten: '#f2c9a0', sapka: '#e8243a', yildiz: '#ff5a2a' });

// ---------- külah (elde dondurma) ----------
function kulahYap(top) {
  const g = new THREE.Group();
  const k = new THREE.Mesh(new THREE.ConeGeometry(0.42, 1.2, 4), mat('#e0a860')); k.rotation.set(PI, PI / 4, 0); k.position.y = 0.2; k.castShadow = true; g.add(k);
  kutu(g, 0.62, 0.1, 0.62, '#c88a40', 0, 0.78, 0);
  g.userData.top = top ? [kutu(g, 0.8, 0.7, 0.8, top, 0, 1.15, 0), kutu(g, 0.28, 0.28, 0.28, '#e8202a', 0, 1.62, 0)] : [];
  return g;
}
const KULAH = { ela: kulahYap('#fff0c8'), kerem: kulahYap(null) };
// kolu rx açısına kaldırıp külahı dik tutar
function tut(k, i, kul, rx, rz = 0) {
  k.kolAci(i, rx, rz); kul.rotation.set(-rx, 0, -rz); kul.position.set(0, 0.35, 0.15); k.eleKoy(i, kul);
}
function elDunya(k, i) { k.g.updateMatrixWorld(true); return k.kol[i].userData.el.getWorldPosition(V()); }

// ---------- dondurma canavarı ----------
function canavarYap(renk, koyu) {
  const g = new THREE.Group(), ic = new THREE.Group(); g.add(ic);
  kutu(ic, 3.2, 1.8, 3.2, renk, 0, 0.9, 0);
  kutu(ic, 3.5, 0.36, 3.5, renk, 0, 1.8, 0);
  for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2, r = 1.72, h = 0.4 + (i * 0.37 % 0.5); kutu(ic, 0.42, h, 0.42, renk, Math.cos(a) * r, 1.62 - h / 2, Math.sin(a) * r); }
  kutu(ic, 2.6, 0.9, 2.6, renk, 0, 2.4, 0);
  kutu(ic, 1.8, 0.6, 1.8, koyu, 0, 3.1, 0);
  const kiraz = new THREE.Group(); kiraz.position.y = 3.65; ic.add(kiraz); kutu(kiraz, 0.7, 0.7, 0.7, '#e8202a', 0, 0, 0); kutu(kiraz, 0.1, 0.6, 0.1, '#3a8a2a', 0.1, 0.6, 0);
  const sr = ['#ff3a5a', '#ffd21a', '#3ad06a', '#3a8aff', '#ffffff', '#b05aff'];
  for (let i = 0; i < 26; i++) {
    const ust = i < 14, x = ((i * 0.618) % 1 - 0.5) * (ust ? 2.4 : 3.2), z = ((i * 0.754) % 1 - 0.5) * (ust ? 2.4 : 3.2);
    const y = ust ? 2.87 : 2.0;
    if (!ust && Math.abs(x) < 1.35 && Math.abs(z) < 1.35) continue;
    const p = kutu(ic, 0.1, 0.08, 0.36, sr[i % 6], x, y, z, { golge: false }); p.rotation.y = i * 1.3;
  }
  const kol = [];
  for (const s of [-1, 1]) { const p = new THREE.Group(); p.position.set(1.6 * s, 1.0, 0.2); ic.add(p); kutu(p, 0.8, 0.55, 0.6, renk, 0.35 * s, 0, 0); kol.push(p); }
  const yc = document.createElement('canvas'); yc.width = 256; yc.height = 160; const yq = yc.getContext('2d');
  const yt = new THREE.CanvasTexture(yc); yt.encoding = THREE.sRGBEncoding;
  const yz = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 1.75), new THREE.MeshLambertMaterial({ map: yt, transparent: true })); yz.position.set(0, 0.95, 1.61); ic.add(yz);
  const golcuk = kutu(g, 1, 0.06, 1, renk, 0, 0.03, 0, { golge: false }); golcuk.visible = false;
  g.traverse((m) => { if (m.isMesh && m !== golcuk) m.castShadow = true; });
  SC.add(g);
  const c = { g, ic, kol, kiraz, golcuk, son: '',
    yuz(f) {
      const s = JSON.stringify(f); if (s === c.son) return; c.son = s;
      const q = yq; q.clearRect(0, 0, 256, 160); q.lineCap = 'round'; q.lineJoin = 'round';
      const tip = f.tip || 'mutlu', bak = f.bak || 0;
      if (tip === 'bos') { yt.needsUpdate = true; return; }
      for (const x of [78, 178]) {
        if (tip === 'uyku' || tip === 'kikir') { q.strokeStyle = '#3a1020'; q.lineWidth = 9; q.beginPath(); if (tip === 'uyku') q.arc(x, 52, 20, 0.15 * PI, 0.85 * PI); else q.arc(x, 66, 20, 1.1 * PI, 1.9 * PI); q.stroke(); continue; }
        q.fillStyle = '#fff'; q.beginPath(); q.ellipse(x, 56, 30, 34, 0, 0, 7); q.fill(); q.strokeStyle = '#3a1020'; q.lineWidth = 5; q.stroke();
        q.fillStyle = '#2a0a18'; q.beginPath(); q.arc(x + bak * 10, 60, 16, 0, 7); q.fill(); q.fillStyle = '#fff'; q.beginPath(); q.arc(x + bak * 10 + 6, 52, 6, 0, 7); q.fill();
      }
      q.fillStyle = 'rgba(255,80,110,0.55)'; q.beginPath(); q.ellipse(34, 104, 20, 11, 0, 0, 7); q.ellipse(222, 104, 20, 11, 0, 0, 7); q.fill();
      q.strokeStyle = '#3a1020'; q.lineWidth = 6;
      if (tip === 'uyku') { q.beginPath(); q.moveTo(112, 110); q.quadraticCurveTo(128, 120, 144, 110); q.stroke(); }
      else if (tip === 'terli') { q.beginPath(); q.moveTo(96, 118); for (let i = 0; i <= 6; i++) q.lineTo(96 + i * 11, 118 + (i % 2 ? 7 : -7)); q.stroke(); }
      else {
        const alt = tip === 'kikir' ? 150 : 140 + (f.agiz || 0) * 10;
        q.beginPath(); q.moveTo(80, 100); q.quadraticCurveTo(128, 104, 176, 100); q.quadraticCurveTo(170, alt, 128, alt); q.quadraticCurveTo(86, alt, 80, 100); q.closePath(); q.fillStyle = '#6a1a24'; q.fill();
        q.save(); q.clip(); q.fillStyle = '#fff'; q.fillRect(80, 98, 96, 12); q.fillStyle = '#ff6a8a'; q.beginPath(); q.ellipse(tip === 'dil' ? 140 : 128, alt - 2, 26, 16, 0, 0, 7); q.fill(); q.restore(); q.stroke();
        if (tip === 'dil') { q.fillStyle = '#ff6a8a'; q.beginPath(); q.roundRect(124, alt - 10, 34, 34, 14); q.fill(); q.stroke(); }
      }
      yt.needsUpdate = true;
    },
    sifirla() {
      g.visible = false; g.position.set(0, 0, 0); g.rotation.set(0, 0, 0); g.scale.setScalar(1);
      ic.position.set(0, 0, 0); ic.scale.set(1, 1, 1); ic.rotation.set(0, 0, 0);
      for (const k of kol) k.rotation.set(0, 0, 0); kiraz.visible = true; golcuk.visible = false; c.yuz({});
    },
    // ölçek, zıplama yüksekliği, ezilme
    koy(x, z, s, ry = 0) { g.visible = true; g.position.set(x, 0, z); g.scale.setScalar(s); g.rotation.y = ry; return c; },
    zipla(faz, yuk = 1.2) {   // faz: sürekli artan; 0..1 bir zıplama
      const f = faz % 1, h = Math.sin(f * PI);
      ic.position.y = h * yuk;
      const ez = f < 0.12 ? (0.12 - f) / 0.12 : f > 0.9 ? (f - 0.9) / 0.1 : 0;
      ic.scale.set(1 + ez * 0.25, 1 - ez * 0.3 + h * 0.08, 1 + ez * 0.25);
    },
  };
  c.sifirla(); return c;
}
const CAN = canavarYap('#ff9ac0', '#ff7aa8');     // çilekli
const MINI = canavarYap('#a8f0cc', '#7ad8a8');    // naneli (giriş)

// ---------- park ----------
const PARK = {};
function parkKur() {
  const g = PARK.g = new THREE.Group(); SC.add(g);
  const cim = dokuKanvas(256, 256, (q) => { q.fillStyle = '#5ac84a'; q.fillRect(0, 0, 256, 256); for (let i = 0; i < 260; i++) { q.fillStyle = i % 2 ? '#4ab83c' : '#6ad458'; q.fillRect((i * 97) % 256, (i * 57) % 256, 6, 10); } });
  cim.wrapS = cim.wrapT = THREE.RepeatWrapping;
  kutu(g, 240, 0.4, 240, dokuluMat(cim, 40, 40), 0, -0.2, 0, { golge: false });
  // yürüme yolu (x ekseni boyunca) ve çevresi
  kutu(g, 240, 0.42, 5, '#f0d8a0', 0, -0.18, 9, { golge: false });
  for (let x = -110; x < 110; x += 3.2) kutu(g, 0.15, 0.44, 5, '#e0c488', x, -0.17, 9, { golge: false });
  // ağaçlar
  const agac = (x, z, s = 1, r = '#3aa83a') => { kutu(g, 1 * s, 4 * s, 1 * s, '#7a4a2a', x, 2 * s, z); kutu(g, 4.4 * s, 2.6 * s, 4.4 * s, r, x, 5 * s, z); kutu(g, 3.2 * s, 1.8 * s, 3.2 * s, '#4ac04a', x, 6.9 * s, z); };
  for (let i = 0; i < 26; i++) { const a = i / 26 * PI * 2, r = 26 + (i * 7 % 9); if (Math.sin(a) * r - 6 > 10) continue; agac(Math.cos(a) * r, Math.sin(a) * r - 6, 1 + (i % 3) * 0.2, i % 2 ? '#3aa83a' : '#2e9a3a'); }
  for (const [x, z] of [[-16, -14], [18, -16], [-24, 2], [26, 0], [-40, 18], [40, 20], [-8, -22], [10, -24]]) agac(x, z, 1.3);
  // çiçekler
  const cr = ['#ff5a7a', '#ffd21a', '#ffffff', '#b07aff', '#ff8a3a'];
  for (let i = 0; i < 120; i++) { const x = ((i * 0.618) % 1 - 0.5) * 60, z = ((i * 0.754) % 1 - 0.5) * 40 - 4; if (Math.abs(z - 9) < 3.5) continue; kutu(g, 0.3, 0.3, 0.3, cr[i % 5], x, 0.2, z, { golge: false }); }
  // kaydırak (merdiven x=-13, platform, kayma yüzeyi +x yönünde aşağı)
  const kd = PARK.kaydirak = new THREE.Group(); kd.position.set(-10, 0, -4); g.add(kd);
  for (const z of [-1.2, 1.2]) { kutu(kd, 0.3, 6.5, 0.3, '#3a8aff', -3.5, 3.25, z); kutu(kd, 0.3, 6.5, 0.3, '#3a8aff', -1.5, 3.25, z); }
  for (let y = 0.8; y < 5; y += 0.8) kutu(kd, 0.3, 0.2, 2.4, '#ffd21a', -3.8, y, 0);
  kutu(kd, 2.4, 0.3, 2.7, '#ffd21a', -2.5, 4.8, 0);
  for (const z of [-1.3, 1.3]) kutu(kd, 2.4, 1.0, 0.2, '#ff5a3a', -2.5, 5.4, z);
  const ky = new THREE.Group(); ky.position.set(-1.3, 4.8, 0); kd.add(ky); const eg = Math.atan2(4.2, 6.8); ky.rotation.z = -eg; PARK.kayEgim = eg;
  const L = Math.hypot(6.8, 4.2); kutu(ky, L, 0.25, 2.2, '#ff5a3a', L / 2, 0, 0); for (const z of [-1.15, 1.15]) kutu(ky, L, 0.6, 0.2, '#ff7a4a', L / 2, 0.3, z);
  kutu(kd, 1.6, 0.25, 2.2, '#ff5a3a', 6.2, 0.55, 0);
  // salıncak (x=+10)
  const sl = PARK.salincak = new THREE.Group(); sl.position.set(10, 0, -4); g.add(sl);
  for (const x of [-4.2, 4.2]) { const a = kutu(sl, 0.35, 8, 0.35, '#e8243a', x, 3.8, -1.2); a.rotation.x = 0.28; const b = kutu(sl, 0.35, 8, 0.35, '#e8243a', x, 3.8, 1.2); b.rotation.x = -0.28; }
  kutu(sl, 8.8, 0.4, 0.4, '#e8243a', 0, 7.6, 0);
  PARK.koltuk = [];
  for (const x of [-2, 2]) { const p = new THREE.Group(); p.position.set(x, 7.4, 0); sl.add(p); for (const dx of [-0.8, 0.8]) kutu(p, 0.08, 5.6, 0.08, '#8a8a90', dx, -2.8, 0, { golge: false }); kutu(p, 1.9, 0.2, 1.0, '#3a3a40', 0, -5.6, 0); PARK.koltuk.push(p); }
  // bank
  const bk = PARK.bank = new THREE.Group(); bk.position.set(-5, 0, 3.5); g.add(bk); kutu(bk, 4.4, 0.3, 1.4, '#c87a3a', 0, 1.5, 0); kutu(bk, 4.4, 1.0, 0.25, '#c87a3a', 0, 2.3, -0.6); for (const x of [-1.8, 1.8]) kutu(bk, 0.3, 1.5, 1.2, '#4a4a50', x, 0.75, 0);
  // dondurma arabası (seyyar)
  const da = PARK.araba = new THREE.Group(); da.position.set(4, 0, -9); g.add(da);
  kutu(da, 4, 2.6, 2.2, '#ffffff', 0, 2.0, 0); kutu(da, 4.1, 0.6, 2.3, '#ff7aa8', 0, 1.0, 0);
  for (const x of [-1.4, 1.4]) { const t = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.3, 12), mat('#3a3a40')); t.rotation.x = PI / 2; t.position.set(x, 0.6, 1.15); da.add(t); }
  kutu(da, 0.15, 3.5, 0.15, '#8a8a90', 0, 5, 0);
  for (let i = 0; i < 8; i++) { const p = kutu(da, 2.6, 0.2, 0.9, i % 2 ? '#ffffff' : '#ff5a8a', 0, 6.6, 0); p.rotation.y = i / 8 * PI; p.position.set(Math.cos(i / 8 * PI * 2) * 0.0, 6.6, 0); }
  kutu(da, 1.2, 1.2, 0.1, '#ffd21a', 0, 2.3, 1.12, { m: { emissive: '#4a3a00' } });
  // otomobil (karşılaştırma için)
  const ot = PARK.oto = new THREE.Group(); g.add(ot); ot.visible = false;
  kutu(ot, 7.6, 2.0, 3.6, '#3a8aff', 0, 1.6, 0); kutu(ot, 4.4, 1.6, 3.3, '#3a8aff', -0.4, 3.4, 0); kutu(ot, 4.0, 1.2, 3.4, '#bfe8ff', -0.4, 3.4, 0, { m: { emissive: '#2a4a6a' } });
  for (const x of [-2.5, 2.5]) for (const z of [-1.8, 1.8]) { const t = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.5, 14), mat('#2a2a2e')); t.rotation.x = PI / 2; t.position.set(x, 0.9, z); t.castShadow = true; ot.add(t); }
  kutu(ot, 0.2, 0.5, 0.8, '#fff6a0', 3.8, 1.9, 1.1, { m: { emissive: '#8a7a20' } }); kutu(ot, 0.2, 0.5, 0.8, '#fff6a0', 3.8, 1.9, -1.1, { m: { emissive: '#8a7a20' } });
  // top
  const tp = dokuKanvas(128, 64, (q) => { q.fillStyle = '#ffffff'; q.fillRect(0, 0, 128, 64); q.fillStyle = '#ff3a4a'; q.fillRect(0, 0, 32, 64); q.fillRect(64, 0, 32, 64); q.fillStyle = '#3a8aff'; q.fillRect(0, 28, 128, 8); });
  PARK.top = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), new THREE.MeshLambertMaterial({ map: tp })); PARK.top.castShadow = true; SC.add(PARK.top); PARK.top.visible = false;
  // güneş
  const gn = PARK.gunes = new THREE.Group(); SC.add(gn); gn.visible = false;
  kutu(gn, 6, 6, 1, '#ffe030', 0, 0, 0, { m: { emissive: '#ffc000' }, golge: false });
  for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2, r = kutu(gn, 1, 3, 0.6, '#ffd000', Math.cos(a) * 5.2, Math.sin(a) * 5.2, 0, { m: { emissive: '#ffb000' }, golge: false }); r.rotation.z = a - PI / 2; }
  // bulutlar
  for (let i = 0; i < 9; i++) { const x = (i - 4) * 22 + (i * 7 % 9), y = 34 + (i * 5 % 12), z = -70 - (i * 13 % 30); kutu(g, 10, 2.4, 4, '#ffffff', x, y, z, { golge: false, m: { emissive: '#8a9aaa' } }); kutu(g, 6, 2.0, 3.6, '#ffffff', x - 1, y + 1.6, z, { golge: false, m: { emissive: '#8a9aaa' } }); }
}
function parkGoster(o = {}) {
  PARK.g.visible = true; isik('gun', { gok: '#8fd0ff', sis: [70, 190], hedef: o.hedef || [0, 0, 0], yon: o.yon || [14, 26, 18] });
}
function sahneSifirla() {
  hazirla(); PARK.g.visible = false; PARK.oto.visible = false; PARK.top.visible = false; PARK.gunes.visible = false;
  for (const p of PARK.koltuk) p.rotation.set(0, 0, 0);
  CAN.sifirla(); MINI.sifirla();
  for (const k in KULAH) { const u = KULAH[k]; if (u.parent) u.parent.remove(u); for (const m of u.userData.top) m.visible = true; }
}
// ekran koordinatı (2D efektler için)
function ekran(v) { const p = v.clone().project(KAM); return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; }
