// AYNA 2 — "Aynada kopyam görünüyor 2": ek dekorlar + 29 çekim (AYNA/motor/dunya.js üstüne)
/* global THREE, ZAMAN */
const CK = {};
let POST = {};
const PI = Math.PI;
function kz(s, kel, sira = 0) {
  let n = 0;
  for (const w of ZAMAN.kelime) if (w.a >= s.c.a - 0.05 && w.a < s.c.b && w.k.toLocaleLowerCase('tr').replace(/[^a-zçğıöşü]/g, '').startsWith(kel)) { if (n++ === sira) return w.a - s.c.a; }
  return s.d * 0.5;
}
const BAS = (k) => k.bas.getWorldPosition(V()).add(V(0, 0.65, 0));
function ayna(ad, o = {}) {
  const st = goster(ad); st.cam.visible = o.cam !== false;
  if (st.arka) st.arka.visible = !!o.kirik; if (o.kirik) st.a.visible = false;
  return st;
}
function konus(k, s, hiz = 14, g = 0.7) { return Math.max(0, Math.sin(s.t * hiz)) * g; }
function otur(k, x, y, z, ry) { k.koy(x, y - 2, z, ry); k.bac[0].rotation.x = -PI / 2; k.bac[1].rotation.x = -PI / 2; return k; }
function yat(k, x, z, ry) { k.koy(x, 0.5, z, ry); k.g.rotation.order = 'YXZ'; k.g.rotation.x = -PI / 2; return k; }
const fov = (v) => { KAM.fov = v; KAM.updateProjectionMatrix(); };
const gece = (o = {}) => { isik('icGece', o); NOKTA.intensity = 0.75; NOKTA.position.set(0, 8.5, 6); };

// ---------- yüz: kaştaki yara izi (hep karakterin SOL kaşında), ciddi ağız, gözyaşı ----------
function izCiz(q, x) {
  q.lineCap = 'round'; q.strokeStyle = '#b8344a'; q.lineWidth = 6; q.beginPath(); q.moveTo(x + 6, 52); q.lineTo(x - 12, 96); q.stroke();
  q.lineWidth = 3.5; q.beginPath(); q.moveTo(x - 9, 64); q.lineTo(x + 8, 70); q.moveTo(x - 14, 78); q.lineTo(x + 3, 84); q.stroke();
}
function benYuz(q, f, o) {
  yuzCiz(q, { yanak: o.yanak, kasRenk: o.kasRenk, ...f });
  if (f.ciddi) { q.clearRect(84, 148, 90, 74); q.strokeStyle = '#1a1210'; q.lineWidth = 8; q.lineCap = 'round'; q.beginPath(); q.moveTo(104, 186); q.lineTo(152, 186); q.stroke(); }
  if (f.gozyasi != null) for (const x of [84, 172]) for (let i = 0; i < 2; i++) { const g = (f.gozyasi + i * 0.5) % 1; q.globalAlpha = 1 - g; q.fillStyle = '#6ac8ff'; q.beginPath(); q.ellipse(x - 6, 136 + g * 70, 7, 11, 0, 0, 7); q.fill(); q.globalAlpha = 1; }
  izCiz(q, f.iz ?? 172);
}
for (const ad of ['BEN', 'BEN_PJ', 'BEN@', 'BEN_PJ@']) {
  const k = KISILER[ad];
  k.yuz = function (f) { const s = JSON.stringify(f); if (s === this.sonYuz) return; this.sonYuz = s; benYuz(this.yq, f, this.o); this.yt.needsUpdate = true; };
  k.sonYuz = ''; k.yuz({});
}
// küçük yansıma portresi (kaşık, telefon, fotoğraf)
function portre(q, x, y, s, f, o = {}) {
  q.save(); q.translate(x, y); q.scale(s, s);
  if (o.ters) q.rotate(PI);
  q.fillStyle = '#d8642a'; q.fillRect(-70, -78, 140, 150); q.fillRect(-74, -10, 148, 120);
  q.fillStyle = '#f2c9a0'; q.fillRect(-56, -54, 112, 106);
  q.fillStyle = '#d8642a'; q.fillRect(-58, -62, 116, 24);
  if (o.govde) { q.fillStyle = '#e8435a'; q.fillRect(-80, 70, 160, 90); q.fillStyle = '#f2c9a0'; q.fillRect(-22, 52, 44, 20); }
  const c = document.createElement('canvas'); c.width = c.height = 256; benYuz(c.getContext('2d'), f, { yanak: true });
  q.drawImage(c, -56, -54, 112, 112);
  q.restore();
}

// ---------- ek dekorlar ----------
const EK = {};
function ekKur() {
  // aynaya tersten yazı
  const yc = document.createElement('canvas'); yc.width = 512; yc.height = 456; EK.yaziQ = yc.getContext('2d');
  EK.yaziT = new THREE.CanvasTexture(yc); EK.yaziT.encoding = THREE.sRGBEncoding; EK.yaziF = -1;
  EK.yazi = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 3.9), new THREE.MeshBasicMaterial({ map: EK.yaziT, transparent: true, depthWrite: false }));
  EK.yazi.position.set(0, 5.65, 0.05); SETLER.banyo.g.add(EK.yazi);
  // pencere görünümü (yatak odasının boy aynası → gece penceresi)
  const pg = EK.pencere = new THREE.Group(); SETLER.yatak.g.add(pg);
  kutu(pg, 0.25, 6.6, 0.15, '#f4f0ea', 0, 3.6, 0.12); kutu(pg, 3.4, 0.25, 0.15, '#f4f0ea', 0, 3.9, 0.12);
  const ct = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 6.6), new THREE.MeshBasicMaterial({ color: '#030814', transparent: true, opacity: 0.5, depthWrite: false })); ct.position.set(0, 3.6, 0.05); pg.add(ct);
  for (const s of [-1, 1]) kutu(pg, 1.3, 7.6, 0.3, '#4a2a6a', s * 2.55, 3.9, 0.35);
  for (let i = 0; i < 24; i++) kutu(pg, 0.08, 0.08, 0.02, '#ffffff', -1.5 + (i * 0.37 % 3), 0.6 + (i * 1.7 % 6.2), 0.06, { m: { emissive: '#ffffff' }, golge: false });
  // kaşık
  const kk = EK.kasik = new THREE.Group(); SC.add(kk);
  const mm = new THREE.MeshPhongMaterial({ color: '#c8ccd4', shininess: 90, specular: '#ffffff' });
  kutu(kk, 4.2, 0.12, 0.42, mm, -2.7, 0.06, 0);
  const ks = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12), mm); ks.scale.set(1.25, 0.22, 0.95); ks.position.y = 0.1; kk.add(ks);
  const kc = document.createElement('canvas'); kc.width = kc.height = 256; EK.kasikQ = kc.getContext('2d'); EK.kasikT = new THREE.CanvasTexture(kc); EK.kasikT.encoding = THREE.sRGBEncoding;
  const kp = new THREE.Mesh(new THREE.CircleGeometry(0.85, 32), new THREE.MeshBasicMaterial({ map: EK.kasikT, transparent: true, opacity: 0.9 })); kp.rotation.x = -PI / 2; kp.position.y = 0.33; kp.scale.set(1.3, 1, 1); kk.add(kp);
  // telefon
  const tl = EK.tel = new THREE.Group(); SC.add(tl);
  kutu(tl, 1.7, 0.14, 3.3, '#15161c', 0, 0.07, 0);
  const tc = document.createElement('canvas'); tc.width = 256; tc.height = 512; EK.telQ = tc.getContext('2d'); EK.telT = new THREE.CanvasTexture(tc); EK.telT.encoding = THREE.sRGBEncoding;
  const tp = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 3.0), new THREE.MeshBasicMaterial({ map: EK.telT })); tp.rotation.x = -PI / 2; tp.position.y = 0.15; tl.add(tp);
  // fotoğraf duvarı
  const fg = new THREE.Group(); fg.visible = false; SC.add(fg); SETLER.foto = { g: fg };
  kutu(fg, 30, 0.4, 30, dokuluMat(tahtaDoku('#a8744a', 'tz2'), 6, 6), 0, -0.2, 6, { golge: false });
  kutu(fg, 30, 14, 0.4, mat('#c8a08a'), 0, 7, -0.2, { golge: false });
  EK.fotolar = [];
  for (const [i, x] of [-3.4, 0, 3.4].entries()) {
    const c = dokuKanvas(256, 320, (q) => { q.fillStyle = ['#bfe4ff', '#ffe8b0', '#d8f0c8'][i]; q.fillRect(0, 0, 256, 320); portre(q, 128, 150, 1.25, { ifade: { gulus: 1 }, iz: 84 }, { govde: true }); q.strokeStyle = 'rgba(80,50,20,0.25)'; q.lineWidth = 10; q.strokeRect(0, 0, 256, 320); });
    kutu(fg, 2.5, 3.1, 0.2, '#6a4a2a', x, 5.4, 0.1);
    const p = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 2.62), new THREE.MeshLambertMaterial({ map: c })); p.position.set(x, 5.4, 0.22); fg.add(p); EK.fotolar.push(p);
  }
  kutu(fg, 6, 2.6, 1.8, '#8a5a3a', 0, 1.3, 1.0); kutu(fg, 0.6, 1.2, 0.6, '#e0c070', 2.2, 3.2, 1.0); kutu(fg, 1.4, 0.9, 1.4, '#fff4d0', 2.2, 4.2, 1.0, { m: { emissive: '#806020' } });
  // elde tutulan fotoğraf
  const ef = EK.elFoto = new THREE.Group(); SC.add(ef);
  kutu(ef, 1.7, 2.1, 0.14, '#6a4a2a', 0, 0, 0);
  const efp = new THREE.Mesh(new THREE.PlaneGeometry(1.42, 1.78), new THREE.MeshLambertMaterial({ map: EK.fotolar[1].material.map })); efp.position.z = 0.08; ef.add(efp); EK.elFotoYuz = efp;
  // örtüdeki el izi (içeriden itilen)
  EK.elIzi = kutu(SETLER.banyo.g, 1.0, 1.2, 0.3, '#c8bea0', 0.6, 5.6, 0.42); EK.elIzi.visible = false;
}
function ekSifirla() {
  EK.yazi.visible = false; EK.pencere.visible = false; EK.kasik.visible = false; EK.tel.visible = false; EK.elFoto.visible = false; EK.elIzi.visible = false;
  SETLER.yatak.cam.material.opacity = 0.1; SETLER.banyo.cam.material.opacity = 0.1;
}
function yaziGuncelle(f) {
  f = Math.round(f * 60) / 60; if (f === EK.yaziF) return; EK.yaziF = f;
  const q = EK.yaziQ; q.clearRect(0, 0, 512, 456);
  const satir = ['BENİM', 'YERİMİ', 'ALDIN'];
  satir.forEach((m, i) => {
    const fi = kis(f * 3 - i); if (fi <= 0) return;
    q.save(); q.beginPath(); q.rect(512 * (1 - fi), 80 + i * 120 - 70, 512 * fi, 140); q.clip();
    q.translate(512, 0); q.scale(-1, 1);
    q.font = '800 104px Montserrat'; q.textAlign = 'center'; q.textBaseline = 'middle';
    q.lineWidth = 10; q.strokeStyle = 'rgba(80,0,10,0.5)'; q.strokeText(m, 256, 92 + i * 120);
    q.fillStyle = '#d0142a'; q.fillText(m, 256, 92 + i * 120);
    q.restore();
  });
  EK.yaziT.needsUpdate = true;
}
function kasikGuncelle(f) {
  const k = JSON.stringify(f); if (k === EK.kasikK) return; EK.kasikK = k;
  const q = EK.kasikQ; q.clearRect(0, 0, 256, 256); q.fillStyle = 'rgba(120,130,150,0.5)'; q.beginPath(); q.arc(128, 128, 128, 0, 7); q.fill();
  portre(q, 128, 128, 0.95, f, { ters: true }); EK.kasikT.needsUpdate = true;
}
function telGuncelle(f, isik = 0) {
  const k = JSON.stringify(f) + isik; if (k === EK.telK) return; EK.telK = k;
  const q = EK.telQ; const g = q.createLinearGradient(0, 0, 256, 512); g.addColorStop(0, '#1a1c26'); g.addColorStop(1, '#040408'); q.fillStyle = g; q.fillRect(0, 0, 256, 512);
  q.globalAlpha = 0.55 + isik * 0.4; portre(q, 128, 250, 1.1, f, { govde: true }); q.globalAlpha = 1;
  q.fillStyle = 'rgba(255,255,255,0.08)'; q.beginPath(); q.moveTo(0, 0); q.lineTo(256, 0); q.lineTo(0, 300); q.fill();
  EK.telT.needsUpdate = true;
}
// büyüteç (tam boy görüntüyü kesmeden yüze yakın plan)
function buyutec(dunya, dst, o = {}) { const [x, y] = ekran(dunya); (POST.buyutec = POST.buyutec || []).push({ src: [x, y], dst, ...o }); }
function ekran(v) { KAM.updateMatrixWorld(); const p = v.clone().project(KAM); return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; }
const izNokta = (k, x = 0.21) => { k.g.updateMatrixWorld(true); return k.bas.localToWorld(V(x, 0.9, 0.64)); };

// ========== ÇEKİMLER ==========
// 1 — Gündüz, boy aynası: ben el sallıyorum, yansımam kıpırdamıyor. "Üç gündür aynadaki yansımam beni taklit etmiyor."
CK.ayna1 = (s) => {
  isik('ic'); ayna('yatak');
  const b = al('BEN').koy(-0.6, 0, 3.6, PI); b.yuz({ ifade: { gulus: 0.6 } }); b.kolAci(1, 0, 2.5 + Math.sin(s.t * 8) * 0.35);
  const y = yansit('BEN'); y.kolAci(0, 0, 0); y.kolAci(1, 0, 0); y.yuz({ ciddi: 1, bak: 0 });
  fov(76); kamera([6.2, 5.0, 13.4], [5.8, 4.9, 12.9], [-0.9, 3.5, 0.5], [-0.9, 3.5, 0.5], s.p);
};
// 2 — Ben gülüyorum, o ciddi.
CK.gulunce = (s) => {
  isik('ic'); ayna('yatak');
  const b = al('BEN').koy(0.9, 0, 3.6, PI); b.yuz({ ifade: { gulus: 1, kapali: true }, agiz: 0.3 + konus(b, s, 16, 0.4) }); b.govde.rotation.x = Math.sin(s.t * 16) * 0.04; b.kolAci(0, -0.4, -0.2); b.kolAci(1, -0.4, 0.2);
  const y = yansit('BEN'); y.govde.rotation.x = 0; y.kolAci(0, 0, 0); y.kolAci(1, 0, 0); y.yuz({ ciddi: 1 });
  fov(76); kamera([-3.4, 5.4, 13.4], [-3.2, 5.2, 12.9], [0.9, 3.6, 0.5], [0.9, 3.6, 0.5], s.p);
  POST.vin = 0.5;
};
// 3 — Ben uyurken aynadaki kız ayakta bana bakıyor.
CK.uyuyunca = (s) => {
  isik('icGece', { hemi: 0.5 }); ayna('yatak'); NOKTA.intensity = 0.9; NOKTA.position.set(-6, 3.8, 1.6);
  const b = yat(al('BEN_PJ'), -4.4, 8.4, 0); b.g.position.y = 2.35; b.yuz({ ifade: { kapali: true } });
  const y = kisi('BEN_PJ@'); y.g.visible = true; y.koy(0.4, 0, 0.9, PI - 0.5); y.yuz({ ciddi: 1, bak: -1 }); y.bas.rotation.y = -0.3;
  fov(72); kamera([4.8, 7.6, 13.4], [4.5, 7.3, 13.0], [-1.4, 3.0, 3.4], [-1.4, 3.0, 3.4], s.p);
  POST.vin = 0.7;
};
// 4 — Aynayı örtüyorum; örtü içeriden kıpırdıyor. "Bütün aynaları örttüm. Ama o başka yerler buldu:"
CK.orttum = (s) => {
  isik('ic'); const st = ayna('banyo'); saat('18:40');
  const b = al('BEN').koy(3.0, 0, 3.0, -2.5);
  const g = yum((s.u - 0.2) / 1.4), h = 4.2 * g;
  st.ortu.visible = g > 0; st.ortu.scale.set(4.8, Math.max(0.01, h), 1); st.ortu.position.set(0, 7.75 - h / 2, 0.32);
  const ta = kz(s, 'ama');
  if (s.u < ta) { b.uzan(1, V(1.9, 7.75 - h + 0.3, 0.5)); b.uzan(0, V(1.4, 7.75 - h + 0.5, 0.5)); b.yuz({ ifade: { kizgin: 0.5 } }); }
  else { b.koy(2.3, 0, 4.0, 0.3); b.yuz({ ifade: { korku: 1 }, bak: -1 }); const d = Math.sin((s.u - ta) * 9); st.ortu.position.z = 0.32 + Math.max(0, d) * 0.15; EK.elIzi.visible = true; EK.elIzi.position.z = 0.42 + Math.max(0, d) * 0.25; }
  kamera([-1.0, 6.0, 16.5], [-0.8, 5.8, 15.8], [1.3, 4.4, 0.8], [1.3, 4.4, 0.8], s.p);
};
// 5 — Kaşığın içinde (ters) yüzüm bana bakıyor.
CK.kasik = (s) => {
  isik('sabah', { gok: '#f4d88a' }); goster('mutfak');
  const k = EK.kasik; k.visible = true; k.position.set(0.6, 3.15, 1.2); k.rotation.y = 0.3;
  kasikGuncelle({ ciddi: 1, bak: s.u > 0.4 ? 0.8 : 0 });
  kamera([0.7, 7.4, 3.6], [0.66, 6.6, 3.1], [0.4, 3.1, 1.0], [0.4, 3.1, 1.0], s.p);
  POST.vin = 0.55;
};
// 6 — Telefonun kara ekranında.
CK.telefon = (s) => {
  isik('icGece', { hemi: 0.55 }); goster('mutfak');
  const t = EK.tel; t.visible = true; t.position.set(-1.6, 3.15, 0.9); t.rotation.y = -0.25;
  telGuncelle(s.u > 0.55 ? { ifade: { kotu: 1 } } : { ciddi: 1 }, s.u > 0.55 ? 1 : 0);
  kamera([-1.5, 7.6, 3.4], [-1.5, 6.9, 2.9], [-1.6, 3.1, 0.7], [-1.6, 3.1, 0.7], s.p);
  POST.vin = 0.65;
};
// 7 — Karanlık pencere: yansımam bana değil, kameraya bakıyor.
CK.pencere = (s) => {
  isik('icGece', { hemi: 0.4 }); const st = ayna('yatak'); EK.pencere.visible = true; NOKTA.intensity = 0.8; NOKTA.position.set(-6, 3.8, 1.6);
  const b = al('BEN_PJ').koy(-0.5, 0, 3.4, PI); b.yuz({});
  const y = yansit('BEN_PJ'); y.bas.rotation.y = lerp(0, -0.9, yum(s.u / 0.8)); y.yuz({ ciddi: 1 });
  kamera([5.6, 4.6, 13], [5.2, 4.5, 12.4], [-0.6, 3.6, 0.5], [-0.6, 3.6, 0.5], s.p);
  POST.vin = 0.75;
};
// 8 — Mert'e anlattım (gündüz sokak).
CK.anlattim = (s) => {
  isik('gun', { sis: [80, 200], gok: '#8fd0ff' }); goster('kasabaGun');
  const b = al('BEN').koy(-1.6, 0, 10, 0.7), m = al('MERT').koy(1.6, 0, 10, -0.7);
  b.yuz({ ifade: { korku: 0.4 }, agiz: konus(b, s) }); b.kolAci(0, -0.9 - Math.sin(s.t * 7) * 0.4, 0); b.kolAci(1, -0.6, 0.2);
  m.yuz({ ifade: { gulus: 0.4 } });
  kamera([0, 4.6, 23], [0, 4.4, 21.5], [0, 3.4, 10], [0, 3.4, 10], s.p);
};
// 9 — Mert yüzüme uzun uzun bakıyor.
CK.bakti = (s) => {
  isik('gun', { sis: [80, 200], gok: '#8fd0ff' }); goster('kasabaGun');
  const b = al('BEN').koy(-1.0, 0, 10, 0.25), m = al('MERT').koy(lerp(2.4, 1.6, yum(s.p)), 0, 10.6, -PI / 2 - 0.35);
  m.govde.rotation.x = 0.25 * yum(s.p); m.yuz({ ifade: { kizgin: 0.4, gulus: 0.2 }, bak: -1 }); m.kolAci(0, 0, 0.2); m.kolAci(1, -0.3, 0.3);
  b.yuz({ ifade: { korku: 0.5 }, bak: 1 });
  kamera([0.6, 4.6, 22.5], [0.5, 4.5, 21.5], [0.3, 3.4, 10], [0.3, 3.4, 10], s.p);
};
// 10 — "Kaşındaki yara izi hep sağdaydı." Mert gösteriyor; büyüteç.
CK.sagda = (s) => {
  isik('gun', { sis: [80, 200], gok: '#8fd0ff' }); goster('kasabaGun');
  const b = al('BEN').koy(-1.0, 0, 10, 0.25), m = al('MERT').koy(1.6, 0, 10.6, -PI / 2 - 0.35);
  m.govde.rotation.x = 0.2; m.yuz({ ifade: { gulus: 0.1 }, agiz: konus(m, s, 13, 0.6), bak: -1 }); m.uzan(0, izNokta(b).add(V(0.5, 0, 0.6)));
  b.yuz({ ifade: { korku: 0.5 } });
  kamera([0.4, 4.4, 21.5], [0.4, 4.4, 21], [0.3, 3.0, 10], [0.3, 3.0, 10], s.p);
  buyutec(izNokta(b), [540, 1440], { a: kis((s.u - 0.3) / 0.3), r: 230, k: 3.2, halka: 1 });
};
// 11 — "Neden şimdi solda?" Kaşıma dokunuyorum.
CK.solda = (s) => {
  isik('gun', { sis: [80, 200], gok: '#8fd0ff' }); goster('kasabaGun');
  const b = al('BEN').koy(-1.0, 0, 10, 0.15), m = al('MERT').koy(1.6, 0, 10.6, -PI / 2 - 0.35);
  m.yuz({ ifade: { kizgin: 0.3 }, agiz: konus(m, s, 13, 0.6), bak: -1 });
  b.yuz({ ifade: { korku: 1 } }); b.kolAci(1, -1.3, 0.35); b.kolAci(0, -0.6, -0.3);
  kamera([0.4, 4.4, 21], [0.4, 4.4, 20.4], [0.0, 3.0, 10], [0.0, 3.0, 10], s.p);
  buyutec(izNokta(b), [540, 1440], { a: 1, r: 230, k: 3.2, halka: 1 });
};
// 12 — Eski fotoğraflarıma bakıyorum.
CK.foto = (s) => {
  isik('ic', { gok: '#20283a' }); goster('foto');
  const b = al('BEN').koy(lerp(-1.6, -0.4, yum(s.p)), 0, 4.2, PI + 0.25); if (s.p < 0.8) b.yuru(s.t * 7, 0.35); b.yuz({});
  kamera([5.5, 6.0, 15.5], [5.0, 5.8, 14.5], [0, 4.4, 1], [0, 4.6, 1], s.p);
};
// 13 — "Hepsinde yara izim sağdaydı." Eski fotoğraf ile şimdiki ben yan yana.
CK.hepsinde = (s) => {
  isik('ic', { gok: '#20283a' }); goster('foto');
  const b = al('BEN').koy(0, 0, 5, 0); const ts = kz(s, 'sağda');
  b.yuz({ ifade: s.u > ts ? { korku: 1 } : { korku: 0.3 }, bak: s.u > ts ? 0 : -0.6 });
  const f = EK.elFoto; f.visible = true; f.position.set(-1.25, 3.55, 6.4); f.rotation.set(-0.1, 0.15, 0);
  b.uzan(0, V(-1.9, 3.3, 6.3)); b.uzan(1, V(-0.55, 3.3, 6.4));
  kamera([0, 4.8, 16.5], [0, 4.7, 15.8], [0, 3.8, 5], [0, 3.8, 5], s.p);
  f.updateMatrixWorld(true);
  const fotoIz = f.localToWorld(V(-0.135, 0.2, 0.09));
  buyutec(fotoIz, [290, 1450], { a: kis((s.u - 0.15) / 0.3), r: 205, k: 4.0, halka: 1, etiket: 'ESKİ' });
  buyutec(izNokta(b), [790, 1450], { a: kis((s.u - ts) / 0.3), r: 205, k: 3.2, halka: 1, etiket: 'ŞİMDİ' });
};
// 14 — Gece yarısı örtüyü kaldırıyorum. "Gece yarısı aynanın örtüsünü kaldırdım."
CK.geceYarisi = (s) => {
  gece(); const st = ayna('banyo'); saat('00:00');
  const b = al('BEN_PJ').koy(-0.9, 0, 3.4, PI); b.yuz({ ifade: { korku: 0.4 } });
  const tk = kz(s, 'kaldır'), g = yum((s.u - tk) / 1.0);
  st.ortu.visible = true; st.ortu.scale.set(4.8, 4.2, 1); st.ortu.position.set(0, lerp(5.65, 1.6, g * g), lerp(0.32, 2.4, g)); st.ortu.rotation.x = lerp(0, -1.45, g);
  if (g < 0.3) { b.uzan(0, V(-0.6, 7.0 - g * 4, 0.6)); b.uzan(1, V(-1.4, 7.0 - g * 4, 0.6)); } else { b.kolAci(0, -0.3); b.kolAci(1, -0.3); }
  const y = kisi('BEN_PJ@'); y.g.visible = true; y.koy(1.3, 0, 1.0, PI); y.kolAci(0, -1.5, 0.2); y.kolAci(1, -1.5, -0.2); y.yuz({ ifade: { uzgun: 1 }, gozyasi: s.t * 0.8 });
  kamera([4.4, 6.3, 13.4], [4.0, 6.0, 12.4], [-0.4, 4.7, 0], [-0.4, 4.8, 0], s.p);
};
// 15 — Aynadaki kız ağlıyor.
CK.agliyor = (s) => {
  gece(); ayna('banyo'); saat('00:00');
  const b = al('BEN_PJ').koy(-2.9, 0, 4.2, PI - 0.5); b.yuz({ ifade: { korku: 1 } });
  const y = kisi('BEN_PJ@'); y.g.visible = true; y.koy(0.5, 0, 1.0, PI); const v = Math.sin(s.t * 11) * 0.12;
  y.kolAci(0, -2.5 + v, 0.55); y.kolAci(1, -2.5 - v, -0.55); y.govde.rotation.x = 0.12 + v * 0.3; y.yuz({ ifade: { uzgun: 1, kapali: true }, gozyasi: s.t * 0.9 });
  kamera([2.0, 5.7, 9.0], [1.8, 5.6, 8.2], [0.2, 5.1, -1], [0.2, 5.1, -1], s.p);
  POST.vin = 0.6;
};
// 16 — Cama tersten yazıyor. "Cama tersten bir şey yazmıştı:"
CK.yazi = (s) => {
  gece(); ayna('banyo'); saat('00:00');
  const b = al('BEN_PJ').koy(-2.6, 0, 4.4, PI + 0.5); b.yuz({ ifade: { korku: 0.8 } });
  EK.yazi.visible = true; yaziGuncelle(kis(s.u / (s.d * 0.95)));
  const y = kisi('BEN_PJ@'); y.g.visible = true; const yx = lerp(1.4, -1.4, kis(s.u / s.d)); y.koy(yx, 0, 0.9, PI); y.kolAci(0, -1.75 + Math.sin(s.t * 14) * 0.08, 0.15); y.yuz({ ifade: { uzgun: 1 } });
  kamera([0.6, 5.8, 10.2], [0.5, 5.7, 9.4], [0, 5.4, 0], [0, 5.4, 0], s.p);
};
// 17 — "Benim yerimi aldın." Yazı ve arkasında kız.
CK.yerimi = (s) => {
  gece({ hemi: 0.4 }); ayna('banyo'); saat('00:00');
  EK.yazi.visible = true; yaziGuncelle(1);
  const y = kisi('BEN_PJ@'); y.g.visible = true; y.koy(0.2, 0, 1.6, PI); y.yuz({ ifade: { uzgun: 1 }, gozyasi: s.t * 0.8 }); y.kolAci(0, -0.2); y.kolAci(1, -0.2);
  kamera([0, 5.7, 9.4], [0, 5.65, 8.0], [0, 5.5, 0], [0, 5.5, 0], s.p);
  POST.vin = 0.75; POST.vurus = s.u < 0.3 ? 1 : 0;
};
// 18 — "O an anladım."
CK.anladim = (s) => {
  gece(); ayna('banyo'); saat('00:00');
  const b = al('BEN_PJ').koy(0.3, 0, 7, 0.05); b.yuz({ ifade: { korku: 1 }, bak: Math.sin(s.t * 4) * 0.7 });
  kamera([0.3, 4.6, 17], [0.3, 4.5, 15], [0.3, 3.6, 7], [0.3, 3.7, 7], s.p, cik);
  POST.vin = 0.6;
};
// 19 — Geri dönüş: ŞANGIR (sepya). "Ayna kırıldığı gece dışarı çıkan sadece Mert değildi."
CK.kirildi = (s) => {
  gece(); ayna('banyo', { cam: false, kirik: true }); saat('00:00'); NOKTA.intensity = 1.2;
  const kr = set('kirik'); kr.g.visible = true; const u = Math.min(s.u, 1.6) * 0.8;
  for (const p of kr.g.children) { p.position.copy(p.userData.b).addScaledVector(p.userData.v, u).add(V(0, -6 * u * u, 0)); if (p.position.y < 0.05) p.position.y = 0.05; p.rotation.set(p.userData.r.x * u, p.userData.r.y * u, p.userData.r.z * u); }
  const g = cik(s.u / 0.8);
  const b = al('BEN_PJ').koy(-1.2, 0, lerp(3.6, 6.5, g), PI); b.g.rotation.order = 'YXZ'; b.g.rotation.x = -0.4 * g; b.yuz({ ifade: { kotu: 1 } }); b.kolAci(0, -2.2); b.kolAci(1, -2.2);
  const m = al('MERT_PJ').koy(1.6, lerp(4.5, 0, g), lerp(0.8, 5.0, g), PI); m.g.rotation.order = 'YXZ'; m.g.rotation.x = 0.6 * (1 - g); m.yuz({ ifade: { korku: 1 } }); m.kolAci(0, -2.6); m.kolAci(1, -2.6);
  kamera([0.4, 6.0, 16.5], [0.4, 5.8, 15.5], [0.2, 4.2, 0], [0.2, 4.0, 0], s.p);
  POST.flas = Math.max(0, 1 - s.u * 4); POST.sars = Math.max(0, 0.5 - s.u * 0.6); POST.eski = 1;
};
// 20 — "Ben de çıkmıştım." Kırık aynanın önünde sırıtan ben; içeride gerçek ben.
CK.cikmistim = (s) => {
  gece(); ayna('banyo', { cam: false }); saat('00:00'); NOKTA.intensity = 1.1;
  const kr = set('kirik'); kr.g.visible = true; for (const [i, p] of kr.g.children.entries()) { p.position.set(Math.sin(i * 7.7) * 4, 0.05, 3 + Math.abs(Math.cos(i * 3.1)) * 6); p.rotation.set(-PI / 2, 0, i); }
  const b = al('BEN_PJ').koy(-1.6, 0, 5.6, lerp(PI - 0.4, 0.3, yum(s.u / 0.7))); b.yuz({ ifade: { kotu: 1 } });
  const y = kisi('BEN_PJ@'); y.g.visible = true; y.koy(0.6, 0, 1.0, PI); y.yuz({ ifade: { korku: 1 }, agiz: 0.6 }); const v = Math.sin(s.t * 13); y.kolAci(0, -1.75 + v * 0.2, 0.12); y.kolAci(1, -1.75 - v * 0.2, -0.12);
  kamera([0.6, 5.6, 15.5], [0.5, 5.4, 14.5], [-0.3, 4.4, 2], [-0.3, 4.4, 2], s.p);
  POST.eski = 1; POST.flas = Math.max(0, 1 - s.u * 5) * 0.6;
};
// 21 — Şimdi: gerçek ben içeride, avuçları camda.
CK.iceride = (s) => {
  gece({ hemi: 0.45 }); ayna('banyo'); saat('00:00');
  const b = al('BEN_PJ').koy(-2.0, 0, 4.6, PI + 0.2); b.yuz({});
  const y = kisi('BEN_PJ@'); y.g.visible = true; y.koy(0.6, 0, 0.8, PI); y.yuz({ ifade: { uzgun: 1 }, agiz: 0.3 + konus(y, s, 7, 0.3), gozyasi: s.t * 0.8 }); y.kolAci(0, -1.7, 0.1); y.kolAci(1, -1.7, -0.1);
  fov(70); kamera([2.2, 6.2, 11.6], [1.9, 6.0, 10.8], [-0.4, 4.8, 0.5], [-0.2, 4.8, 0.5], s.p);
  POST.vin = 0.6;
};
// 22 — 00:00
CK.saat00 = (s) => { isik('icGece'); goster('saat'); saat('00:00', Math.floor(s.t * 3) % 2); kamera([0, 2.2, 10.5], [0, 1.8, 8.4], [0, 1.4, 0], [0, 1.45, 0], s.p, cik); POST.flas = Math.max(0, 1 - s.u * 3) * 0.6; POST.vin = 0.6; };
// 23 — Aynadaki kız elini cama dayar; ben de elimi kaldırırım.
function elEle(s, uzat) {
  gece(); const st = ayna('banyo'); saat('00:00');
  const b = al('BEN_PJ').koy(0.5, 0, 3.4, PI); b.govde.rotation.x = -0.15 * uzat; b.uzan(0, V(0.6, 5.4, lerp(2.6, 0.6, uzat))); b.yuz({ ifade: { korku: 0.2 } });
  const y = kisi('BEN_PJ@'); y.g.visible = true; y.koy(0.5, 0, 0.9, PI); y.kolAci(0, -1.6, 0.05); y.yuz({ ifade: { uzgun: 1 }, gozyasi: s.t * 0.8 });
  st.cam.material.opacity = 0.1 + 0.1 * uzat;
  return [b, y];
}
CK.dayadi = (s) => { elEle(s, yum(s.p) * 0.6); fov(74); kamera([5.4, 6.0, 8.6], [5.0, 5.8, 8.0], [0.3, 4.6, 1.4], [0.3, 4.6, 1.4], s.p); };
// 24 — "Onu kurtarabilirdim." Ellerimiz neredeyse değiyor.
CK.kurtar = (s) => { elEle(s, 0.6 + yum(s.p) * 0.35); kamera([3.8, 5.6, 2.4], [3.6, 5.5, 2.2], [0.5, 5.3, 0.4], [0.5, 5.3, 0.4], s.p); POST.vin = 0.6; };
// 25 — "Ama örtüyü geri kapattım."
CK.kapattim = (s) => {
  gece(); const st = ayna('banyo'); saat('00:00');
  const b = al('BEN_PJ').koy(1.3, 0, 3.4, PI - 0.3);
  const g = yum((s.u - 0.35) / 1.2), h = 4.2 * g;
  st.ortu.visible = g > 0; st.ortu.scale.set(4.8, Math.max(0.01, h), 1); st.ortu.position.set(0, 7.75 - h / 2, 0.32);
  b.uzan(1, V(1.6, 7.75 - h + 0.3, 0.6)); b.uzan(0, V(0.8, 7.75 - h + 0.5, 0.6)); b.yuz({ ifade: { kotu: g > 0.8 ? 1 : 0, gulus: 0.2 } });
  const y = kisi('BEN_PJ@'); y.g.visible = true; y.koy(0.2, 0, 0.9, PI); y.kolAci(0, -1.7, 0.1); y.kolAci(1, -1.7, -0.1); y.yuz({ ifade: { korku: 1 }, agiz: 0.8 });
  fov(68); kamera([-2.2, 6.0, 12.4], [-1.8, 5.8, 11.6], [0.5, 4.6, 0.5], [0.5, 4.6, 0.5], s.p);
  POST.vin = 0.6 + 0.3 * g;
};
// 26 — Bana dönüyor: sırıtış. "Aynaya bakarken dikkat et."
CK.dikkat = (s) => {
  gece({ hemi: 0.4 }); const st = ayna('banyo'); saat('00:01');
  st.ortu.visible = true; st.ortu.scale.set(4.8, 4.2, 1); st.ortu.position.set(0, 5.65, 0.32);
  const b = al('BEN_PJ').koy(0.2, 0, 6.5, lerp(PI, 0, yum(s.u / 0.8))); b.yuz({ ifade: { kotu: 1 } });
  kamera([0.2, 4.6, 16.5], [0.2, 4.5, 15], [0.2, 3.8, 6.5], [0.2, 3.9, 6.5], s.p);
  POST.vin = 0.8;
};
// 27 — Örtü içeriden itiliyor. "Belki gerçek sen içeridesin."
CK.belki = (s) => {
  gece({ hemi: 0.35 }); const st = ayna('banyo'); saat('00:01');
  st.ortu.visible = true; st.ortu.scale.set(4.8, 4.2, 1); const d = Math.max(0, Math.sin(s.t * 7)); st.ortu.position.set(0, 5.65, 0.32 + d * 0.12);
  EK.elIzi.visible = true; EK.elIzi.position.set(lerp(-0.8, 0.8, Math.sin(s.t * 1.3) * 0.5 + 0.5), 5.6, 0.42 + d * 0.3);
  kamera([0.4, 5.6, 9.5], [0.3, 5.6, 8.2], [0, 5.5, 0], [0, 5.5, 0], s.p);
  POST.vin = 0.85;
};
// 28 — ABONE OL: sırıtan ben, kırmızı göz parıltısı.
CK.abone = (s) => {
  gece({ hemi: 0.45, gun: 0.4 }); const st = ayna('banyo'); saat('00:01');
  st.ortu.visible = true; st.ortu.scale.set(4.8, 4.2, 1); st.ortu.position.set(0, 5.65, 0.32);
  const b = al('BEN_PJ').koy(0.3, 0, 4.6, 0); b.yuz({ ifade: { kotu: 1 }, bak: 0 }); b.kolAci(1, -0.4 - 0.3 * kis((s.u - 1) / 0.5));
  kamera([0.3, 4.4, 14.5], [0.3, 4.4, 13.5], [0.3, 3.8, 4.6], [0.3, 3.8, 4.6], s.p);
  POST.vin = 0.8; POST.abone = kis((s.u - kz(s, 'abone')) / 0.25); POST.siyah = kis((s.u - (s.d - 0.35)) / 0.3);
};

// ---------- ekran yazıları ----------
const OZEL = /^Benim yerimi/;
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
  C2.save(); C2.translate(W / 2, 1560); C2.scale(s, s); C2.globalAlpha = Math.min(1, a * 2);
  const w = 560, h = 140;
  C2.fillStyle = '#e0242a'; C2.beginPath(); C2.roundRect(-w / 2, -h / 2, w, h, 30); C2.fill();
  C2.lineWidth = 8; C2.strokeStyle = '#000'; C2.stroke();
  C2.fillStyle = '#fff'; C2.font = '800 70px Montserrat'; C2.textAlign = 'center'; C2.textBaseline = 'middle'; C2.fillText('ABONE OL', -30, 4);
  C2.translate(205, 0); C2.fillStyle = '#fff'; C2.beginPath(); C2.moveTo(-26, 22); C2.quadraticCurveTo(-24, -30, 0, -32); C2.quadraticCurveTo(24, -30, 26, 22); C2.closePath(); C2.fill(); C2.beginPath(); C2.arc(0, 30, 8, 0, 7); C2.fill();
  C2.restore();
}
function buyutecCiz() {
  for (const b of POST.buyutec || []) {
    const a = b.a ?? 1; if (a <= 0) continue;
    const [sx, sy] = b.src, r = b.r || 200, k = b.k || 3, [dx, dy] = b.dst, rr = r * (0.6 + 0.4 * cik(a)), sw = 2 * r / k;
    C2.save(); C2.globalAlpha = Math.min(1, a * 2);
    C2.save(); C2.beginPath(); C2.arc(dx, dy, rr, 0, 7); C2.clip(); C2.fillStyle = '#000'; C2.fillRect(dx - rr, dy - rr, 2 * rr, 2 * rr);
    C2.drawImage(glc, sx - sw / 2, sy - sw / 2, sw, sw, dx - rr, dy - rr, 2 * rr, 2 * rr); C2.restore();
    C2.beginPath(); C2.arc(dx, dy, rr, 0, 7); C2.lineWidth = 14; C2.strokeStyle = '#ffffff'; C2.stroke(); C2.lineWidth = 4; C2.strokeStyle = '#000'; C2.stroke();
    if (b.halka) { C2.beginPath(); C2.arc(dx, dy, rr * 0.36, 0, 7); C2.lineWidth = 9; C2.strokeStyle = '#ff2a3a'; C2.stroke(); }
    if (b.etiket) { C2.font = '800 54px Montserrat'; C2.textAlign = 'center'; C2.textBaseline = 'middle'; C2.lineWidth = 12; C2.strokeStyle = '#000'; C2.strokeText(b.etiket, dx, dy + rr + 44); C2.fillStyle = '#fff'; C2.fillText(b.etiket, dx, dy + rr + 44); }
    C2.restore();
  }
}
// ---------- kare ----------
let KUR = false;
function ciz(t) {
  if (!KUR) { kur(); ekKur(); KUR = true; }
  hazirla(); ekSifirla(); POST = {}; fov(60);
  for (const k in KISILER) KISILER[k].g.rotation.order = 'XYZ';
  const c = ZAMAN.cekim.find((x) => t >= x.a && t < x.b) || ZAMAN.cekim[ZAMAN.cekim.length - 1];
  const s = { t, u: t - c.a, d: c.b - c.a, c }; s.p = kis(s.u / s.d);
  CK[c.ad](s);
  if (POST.sars) sars(POST.sars);
  R.render(SC, KAM);
  C2.drawImage(glc, 0, 0);
  if (POST.eski) { C2.save(); C2.globalCompositeOperation = 'saturation'; C2.fillStyle = 'hsl(0,0%,50%)'; C2.globalAlpha = POST.eski; C2.fillRect(0, 0, W, H); C2.globalCompositeOperation = 'multiply'; C2.fillStyle = '#e8c890'; C2.fillRect(0, 0, W, H); C2.restore(); }
  const v = POST.vin ?? 0.35;
  const g = C2.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.75); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${v})`); C2.fillStyle = g; C2.fillRect(0, 0, W, H);
  if (POST.vurus) { C2.fillStyle = `rgba(120,0,0,${0.18 * POST.vurus})`; C2.fillRect(0, 0, W, H); }
  if (POST.flas) { C2.fillStyle = `rgba(255,255,255,${Math.min(1, POST.flas)})`; C2.fillRect(0, 0, W, H); }
  buyutecCiz();
  yaziCiz(t);
  aboneCiz(POST.abone || 0);
  if (POST.siyah) { C2.fillStyle = `rgba(0,0,0,${POST.siyah})`; C2.fillRect(0, 0, W, H); }
  return cc.toDataURL('image/jpeg', 0.92);
}
window.ciz = ciz;
