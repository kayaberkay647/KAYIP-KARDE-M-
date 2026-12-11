// Kanal profil resmi: kapüşonlu blok "hikâyeci", çenesinin altında fener. → ../profil/profil_N.png (1080x1080)
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const KOK = path.join(__dirname, '..');
const b64 = (f) => fs.readFileSync(f).toString('base64');
const SECENEK = [
  { ad: 'kirmizi', kapuson: '#1c1c24', serit: '#e0242a', ip: '#ff4040', gok: ['#3a0a12', '#0a0206'], sac: '#141014', goz: 'normal' },
  { ad: 'mor', kapuson: '#2a1e44', serit: '#a070ff', ip: '#c8a0ff', gok: ['#2a1050', '#06020e'], sac: '#141014', goz: 'normal' },
  { ad: 'yesil', kapuson: '#16261c', serit: '#30e080', ip: '#80ffb0', gok: ['#0a3020', '#010604'], sac: '#141014', goz: 'kotu' },
];
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('pageerror', (e) => console.error('SAYFA HATASI:', e.message));
  await p.setContent('<html><body style="margin:0"><canvas id=gl width=1080 height=1920></canvas><canvas id=c2 width=1080 height=1920></canvas></body></html>');
  await p.addScriptTag({ path: path.join(__dirname, 'node_modules/three/build/three.min.js') });
  await p.addScriptTag({ content: fs.readFileSync(path.join(__dirname, 'dunya.js'), 'utf8') });
  fs.mkdirSync(path.join(KOK, 'profil'), { recursive: true });
  for (const [i, o] of SECENEK.entries()) {
    const url = await p.evaluate((o) => {
      kur(); hazirla();
      // arka plan: koyu radyal geçiş + uçuşan ayna kırıkları
      const bg = dokuKanvas(512, 910, (q, w, h) => { const g = q.createRadialGradient(w / 2, h * 0.42, 20, w / 2, h * 0.42, h * 0.5); g.addColorStop(0, o.gok[0]); g.addColorStop(1, o.gok[1]); q.fillStyle = g; q.fillRect(0, 0, w, h); });
      SC.background = bg; SC.fog = null;
      HEMI.color.set('#8090c0'); HEMI.groundColor.set('#100810'); HEMI.intensity = 0.4;
      GUN.color.set(o.serit); GUN.intensity = 0.55; GUN.position.set(-8, 6, -6); GUN.target.position.set(0, 4, 0);
      // fener ışığı (aşağıdan yukarı)
      if (!window.SPOT) { window.SPOT = new THREE.SpotLight('#ffe8b0', 1.15, 12, 0.6, 0.6, 1.4); SC.add(SPOT); SC.add(SPOT.target); }
      SPOT.position.set(0.1, 2.9, 1.6); SPOT.target.position.set(0, 5.2, 0.5);
      if (!window.KIS) {
        window.KIS = new Kisi({ sac: 'kisa', sacRenk: o.sac, ust: o.kapuson, alt: '#22222a', ten: '#f0c49a' });
        SC.add(KIS.g);
        // kapüşon
        const h = KIS.bas, km = [];
        km.push(kutu(h, 1.62, 0.3, 1.56, o.kapuson, 0, 1.42, -0.06)); km.push(kutu(h, 0.22, 1.5, 1.5, o.kapuson, 0.79, 0.62, -0.06)); km.push(kutu(h, 0.22, 1.5, 1.5, o.kapuson, -0.79, 0.62, -0.06));
        km.push(kutu(h, 1.62, 1.6, 0.26, o.kapuson, 0, 0.62, -0.82)); km.push(kutu(h, 1.62, 0.22, 0.3, o.kapuson, 0, 1.36, 0.66));
        km.push(kutu(KIS.govde, 2.2, 0.5, 1.5, o.kapuson, 0, 2.05, -0.1));
        window.KM = km;
        // ön şerit ve kapüşon ipleri
        window.SER = kutu(KIS.govde, 2.02, 0.22, 1.02, o.serit, 0, 1.2, 0, { m: { emissive: '#000000' } });
        window.IP = [kutu(KIS.govde, 0.1, 0.8, 0.1, o.ip, -0.3, 1.6, 0.56), kutu(KIS.govde, 0.1, 0.65, 0.1, o.ip, 0.3, 1.66, 0.56)];
        window.FENER = new THREE.Group(); kutu(FENER, 0.42, 1.2, 0.42, '#2a2a30', 0, -0.25, 0); const cam = kutu(FENER, 0.55, 0.22, 0.55, '#fff4c0', 0, 0.4, 0, { m: { emissive: '#ffe890' } });
      }
      for (const m of KM) m.material = mat(o.kapuson); KIS.govde.children[0].material = mat(o.kapuson);
      for (const k of KIS.kol) k.children[0].material = mat(o.kapuson);
      SER.material = mat(o.serit); for (const m of IP) m.material = mat(o.ip);
      if (!window.AYNA_A) {
        window.AYNA_A = new THREE.Group(); SC.add(AYNA_A);
        const t = dokuKanvas(512, 640, (q, w, h) => {
          const g = q.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#3a4660'); g.addColorStop(0.5, '#1a2030'); g.addColorStop(1, '#2a3248'); q.fillStyle = g; q.fillRect(0, 0, w, h);
          q.strokeStyle = 'rgba(230,240,255,0.85)'; q.lineWidth = 4; const cx = 380, cy = 170;
          for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2 + 0.3; let x = cx, y = cy; q.beginPath(); q.moveTo(x, y); for (let k = 0; k < 4; k++) { x += Math.cos(a + Math.sin(i * 3 + k) * 0.5) * 70; y += Math.sin(a + Math.sin(i * 3 + k) * 0.5) * 70; q.lineTo(x, y); } q.stroke(); }
          q.lineWidth = 2; for (let r = 30; r < 120; r += 40) { q.beginPath(); for (let i = 0; i <= 9; i++) { const a = i / 9 * Math.PI * 2 + 0.3; q.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } q.stroke(); }
        });
        const cam = new THREE.Mesh(new THREE.PlaneGeometry(7, 8.75), new THREE.MeshLambertMaterial({ map: t, emissive: '#0a0e18' })); AYNA_A.add(cam);
        for (const [w, h, x, y] of [[7.8, 0.4, 0, 4.57], [7.8, 0.4, 0, -4.57], [0.4, 9.5, 3.7, 0], [0.4, 9.5, -3.7, 0]]) kutu(AYNA_A, w, h, 0.4, '#c8a050', x, y, 0.1);
        AYNA_A.visible = false;
      }
      KIS.sifirla(); KIS.g.visible = true; KIS.koy(0, 0, 0, 0.12);
      KIS.bas.rotation.set(0.12, -0.1, 0.04);
      KIS.yuz({ ifade: o.goz === 'kotu' ? { kotu: 1 } : { gulus: 1 }, bak: 0.3 });
      // fener sağ elde, çenenin altında, yukarı bakar
      KIS.eleKoy(0, FENER); FENER.rotation.set(Math.PI, 0, 0); FENER.position.set(0, 0.2, 0);
      KIS.uzan(0, V(0.15, 3.3, 1.05));
      KIS.kolAci(1, 0.25, 0.1);
      KAM.fov = 30; KAM.updateProjectionMatrix();
      KAM.position.set(0.7, 4.7, 11.8); KAM.lookAt(0.0, 4.15, 0);
      R.render(SC, KAM);
      const s = document.createElement('canvas'); s.width = s.height = 1080; const q = s.getContext('2d');
      q.drawImage(glc, 0, 420, 1080, 1080, 0, 0, 1080, 1080);
      const v = q.createRadialGradient(540, 540, 380, 540, 540, 780); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.55)'); q.fillStyle = v; q.fillRect(0, 0, 1080, 1080);
      return s.toDataURL('image/png');
    }, o);
    fs.writeFileSync(path.join(KOK, `profil/profil_${i + 1}_${o.ad}.png`), Buffer.from(url.split(',')[1], 'base64'));
  }
  await b.close();
})();
