// Çocuklara özel eğlenceli profil resmi: el sallayan, kocaman gülen blok karakter, güneş ışınları ve konfeti. → ../profil/cocuk_N.png
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const KOK = path.join(__dirname, '..');
const SECENEK = [
  { ad: 'erkek', ten: '#f2c9a0', sac: 'kisa', sacRenk: '#6a3a1a', ust: '#ffd21a', alt: '#2e6ad8', sapka: '#e8243a', isin: ['#3ab0ff', '#7ad0ff'], yildiz: '#ff5a2a' },
  { ad: 'kiz', ten: '#f6d2b0', sac: 'uzun', sacRenk: '#2a1a12', ust: '#ff6ab0', alt: '#7a4ae0', sapka: null, isin: ['#ffb020', '#ffd060'], yildiz: '#ffffff', kuyruk: true },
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
    const url = await p.evaluate(([o, i]) => {
      kur(); hazirla();
      // güneş ışınları arka planı (kare kırpmanın ortası = görüntünün ortası)
      SC.background = dokuKanvas(540, 960, (q, w, h) => {
        q.fillStyle = o.isin[0]; q.fillRect(0, 0, w, h);
        const cx = w / 2, cy = h * 0.47; q.fillStyle = o.isin[1];
        for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2; q.beginPath(); q.moveTo(cx, cy); q.arc(cx, cy, 1200, a, a + Math.PI / 16); q.closePath(); q.fill(); }
        const g = q.createRadialGradient(cx, cy, 10, cx, cy, 260); g.addColorStop(0, 'rgba(255,255,255,0.7)'); g.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = g; q.fillRect(0, 0, w, h);
      });
      SC.fog = null;
      HEMI.color.set('#ffffff'); HEMI.groundColor.set('#8a9ab0'); HEMI.intensity = 0.75;
      GUN.color.set('#fff6e0'); GUN.intensity = 0.75; GUN.position.set(6, 12, 14); GUN.target.position.set(0, 4, 0);
      if (window.SPOT) SPOT.intensity = 0;
      // karakter (her seçenekte yeni)
      if (window.KC) SC.remove(KC.g);
      window.KC = new Kisi({ sac: o.sac, sacRenk: o.sacRenk, ust: o.ust, alt: o.alt, ten: o.ten, yanak: true });
      SC.add(KC.g); const k = KC;
      if (o.sapka) {   // ters kasket
        kutu(k.bas, 1.5, 0.45, 1.45, o.sapka, 0, 1.45, -0.02); kutu(k.bas, 1.1, 0.14, 0.9, o.sapka, 0, 1.28, -1.05); kutu(k.bas, 0.3, 0.2, 0.3, '#ffffff', 0, 1.72, 0);
      }
      if (o.kuyruk) {  // iki yandan kuyruk + fiyonk
        for (const s of [-1, 1]) { kutu(k.bas, 0.5, 1.2, 0.5, o.sacRenk, s * 1.0, 0.7, -0.3); kutu(k.bas, 0.62, 0.36, 0.3, '#ffe04a', s * 0.85, 1.35, -0.3); }
      }
      // tişörtte yıldız
      const yz = dokuKanvas(128, 128, (q) => { q.fillStyle = o.yildiz; q.beginPath(); for (let n = 0; n < 10; n++) { const r = n % 2 ? 26 : 60, a = n / 10 * Math.PI * 2 - Math.PI / 2; q.lineTo(64 + Math.cos(a) * r, 66 + Math.sin(a) * r); } q.closePath(); q.fill(); q.lineWidth = 6; q.strokeStyle = 'rgba(0,0,0,0.25)'; q.stroke(); });
      const yp = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.2), new THREE.MeshLambertMaterial({ map: yz, transparent: true })); yp.position.set(0, 1.0, 0.505); k.govde.add(yp);
      k.koy(0, 0, 0, -0.18);
      k.bas.rotation.set(-0.05, 0.12, -0.1);
      k.govde.rotation.z = 0.04;
      // sağ kol yukarıda el sallar, sol kol başparmak yukarı
      k.kolAci(0, -0.25, -2.75);
      k.kolAci(1, -1.35, 0.35); const bas = kutu(null, 0.3, 0.55, 0.3, o.ten, 0, 0.1, 0.35); bas.rotation.x = 0; k.eleKoy(1, bas);
      // yüz: parlak gözler, kocaman D gülüş
      const q = k.yq; q.clearRect(0, 0, 256, 256);
      q.lineCap = 'round'; q.strokeStyle = '#2a1a12'; q.lineWidth = 9;
      for (const x of [84, 172]) { q.beginPath(); q.moveTo(x - 22, 64); q.quadraticCurveTo(x, 50, x + 22, 64); q.stroke(); }
      for (const x of [84, 172]) { q.fillStyle = '#1a1210'; q.beginPath(); q.ellipse(x, 108, 20, 26, 0, 0, 7); q.fill(); q.fillStyle = '#fff'; q.beginPath(); q.arc(x + 7, 98, 8, 0, 7); q.fill(); q.beginPath(); q.arc(x - 7, 118, 4, 0, 7); q.fill(); }
      q.fillStyle = 'rgba(255,110,120,0.5)'; q.beginPath(); q.ellipse(46, 160, 20, 12, 0, 0, 7); q.ellipse(210, 160, 20, 12, 0, 0, 7); q.fill();
      q.beginPath(); q.moveTo(70, 160); q.quadraticCurveTo(128, 162, 186, 160); q.quadraticCurveTo(180, 236, 128, 236); q.quadraticCurveTo(76, 236, 70, 160); q.closePath(); q.fillStyle = '#6a1a24'; q.fill();
      q.save(); q.clip(); q.fillStyle = '#ffffff'; q.fillRect(70, 158, 116, 18); q.fillStyle = '#ff6a7a'; q.beginPath(); q.ellipse(128, 232, 34, 22, 0, 0, 7); q.fill(); q.restore();
      q.strokeStyle = '#1a1210'; q.lineWidth = 6; q.beginPath(); q.moveTo(70, 160); q.quadraticCurveTo(128, 162, 186, 160); q.quadraticCurveTo(180, 236, 128, 236); q.quadraticCurveTo(76, 236, 70, 160); q.closePath(); q.stroke();
      k.yt.needsUpdate = true; k.sonYuz = 'ozel';
      // konfeti küpleri
      if (!window.KONF) { window.KONF = new THREE.Group(); SC.add(KONF); const r = ['#ff3a5a', '#ffd21a', '#3ad06a', '#3a8aff', '#b05aff', '#ff8a2a'];
        for (let n = 0, m = 0; n < 400 && m < 26; n++) { const x = ((n * 0.6180339) % 1) * 5.6 - 2.8, y = ((n * 0.7548776) % 1) * 5.6 + 1.9, z = 1.5 + (n % 4) * 1.1;
          if (Math.abs(x) < 1.5 && y > 3.0 && y < 6.4) continue; if (y < 3.6 && Math.abs(x) < 2.2) continue;
          const q = kutu(KONF, 0.22, 0.22, 0.05, r[m % 6], x, y, z, { m: { emissive: '#333333' }, golge: false }); q.rotation.set(n, n * 0.7, n * 1.3); m++; } }
      KAM.fov = 30; KAM.updateProjectionMatrix();
      KAM.position.set(0.2, 4.9, 18); KAM.lookAt(0.0, 4.5, 0);
      R.render(SC, KAM);
      const s = document.createElement('canvas'); s.width = s.height = 1080; const c = s.getContext('2d');
      c.drawImage(glc, 0, 420, 1080, 1080, 0, 0, 1080, 1080);
      return s.toDataURL('image/png');
    }, [o, i]);
    fs.writeFileSync(path.join(KOK, `profil/cocuk_${i + 1}_${o.ad}.png`), Buffer.from(url.split(',')[1], 'base64'));
  }
  await b.close();
})();
