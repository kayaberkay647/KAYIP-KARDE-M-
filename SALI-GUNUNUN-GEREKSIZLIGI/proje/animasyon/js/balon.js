// SALI GÜNÜNÜN GEREKSİZLİĞİ — başlık etiketi + kelime kelime ilerleyen konuşma balonları
const YAZI = '"Baloo 2", "Arial Rounded MT Bold", system-ui, sans-serif';

function baslikCiz(ctx, t) {
  const g = kar(0.55, 1, geriAt(t / 0.4));
  const y = 190 + Math.sin(t * 1.8) * 4;
  ctx.save();
  ctx.translate(W / 2, y); ctx.rotate(derece(-2.2)); ctx.scale(g, g);
  ctx.font = `800 60px ${YAZI}`;
  const metin = 'Salı gününün gereksizliği';
  const mw = ctx.measureText(metin).width;
  const gen = mw + 200, yuk = 116;
  // gölge
  ctx.fillStyle = 'rgba(40,20,10,0.35)';
  ctx.beginPath(); ctx.roundRect(-gen / 2 + 10, -yuk / 2 + 12, gen, yuk, 34); ctx.fill();
  ctx.beginPath(); ctx.roundRect(-gen / 2, -yuk / 2, gen, yuk, 34);
  boya(ctx, '#ffd84d', '#2a1712', 8);
  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  ctx.beginPath(); ctx.roundRect(-gen / 2 + 16, -yuk / 2 + 12, gen - 32, 22, 11); ctx.fill();
  // takvim yaprağı
  ctx.save(); ctx.translate(-gen / 2 + 72, 0); ctx.rotate(derece(-8 + Math.sin(t * 3) * 3));
  ctx.beginPath(); ctx.roundRect(-46, -50, 92, 100, 12); boya(ctx, '#ffffff', '#2a1712', 6);
  ctx.save(); ctx.beginPath(); ctx.roundRect(-46, -50, 92, 100, 12); ctx.clip();
  ctx.fillStyle = '#e8463a'; ctx.fillRect(-46, -50, 92, 34); ctx.restore();
  ctx.beginPath(); ctx.moveTo(-46, -16); ctx.lineTo(46, -16); boya(ctx, null, '#2a1712', 5);
  ctx.fillStyle = '#ffffff'; ctx.font = `800 24px ${YAZI}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('SALI', 0, -32);
  ctx.fillStyle = '#2a1712'; ctx.font = `800 50px ${YAZI}`; ctx.fillText('?!', 0, 20);
  for (const x of [-22, 22]) { ctx.beginPath(); ctx.arc(x, -52, 7, 0, Math.PI * 2); boya(ctx, '#bfc5cc', '#2a1712', 4); }
  ctx.restore();
  ctx.font = `800 60px ${YAZI}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round'; ctx.lineWidth = 10; ctx.strokeStyle = '#ffffff';
  ctx.strokeText(metin, -gen / 2 + 140, 6);
  ctx.fillStyle = '#2a1712'; ctx.fillText(metin, -gen / 2 + 140, 6);
  ctx.restore();
}

function satirlaraBol(ctx, kelimeler, boyutlar, maks) {
  const satirlar = []; let sat = [], gen = 0;
  const bosluk = 0.46 * Math.max(...boyutlar);
  kelimeler.forEach((k, i) => {
    ctx.font = `800 ${boyutlar[i]}px ${YAZI}`;
    const w = ctx.measureText(k.k).width;
    if (sat.length && gen + bosluk + w > maks) { satirlar.push({ ogeler: sat, gen }); sat = []; gen = 0; }
    gen += (sat.length ? bosluk : 0) + w; sat.push({ k, i, w, boyut: boyutlar[i] });
  });
  if (sat.length) satirlar.push({ ogeler: sat, gen });
  return satirlar;
}

function balonCiz(ctx, t, agizNoktasi) {
  for (const s of ALTYAZI) {
    if (t < s.bas || t > s.son) continue;
    const giris = geriAt((t - s.bas) / 0.24), cikis = 1 - yumusak((t - (s.son - 0.12)) / 0.12);
    let olcek = giris * kar(0.9, 1, cikis), alfa = cikis;
    if (s.tip === 'inilti' && t > 13.0) olcek *= 1 - 0.14 * yumusak((t - 13.0) / 1.9);
    if (alfa <= 0.01) continue;
    const bagir = s.tip === 'bagir', inilti = s.tip === 'inilti';
    const temel = bagir ? 92 : inilti ? 84 : 76;
    const boyutlar = s.kelimeler.map((k, i) => bagir ? temel * [1, 1.22, 1.5][i] : temel);
    const satirlar = satirlaraBol(ctx, s.kelimeler, boyutlar, 820);
    const satirYuk = satirlar.map(r => Math.max(...r.ogeler.map(o => o.boyut)) * 1.08);
    const icGen = Math.max(...satirlar.map(r => r.gen)), icYuk = satirYuk.reduce((a, b) => a + b, 0);
    const gen = icGen + (bagir ? 170 : 110), yuk = icYuk + (bagir ? 150 : 70);
    let cx = W / 2, cy = 600;
    if (inilti && t > 13.0) { const u = yumusak((t - 13.0) / 1.9); cy += 330 * u; cx += Math.sin(t * 2.4) * 14 * u; }
    if (bagir) { cx += Math.sin(t * 47) * 7; cy += Math.cos(t * 39) * 6; }
    // kuyruk hedefi: ağız (kadraj dışındaysa aşağı doğru)
    const hx = sinirla(agizNoktasi[0], 160, W - 160), hy = Math.min(agizNoktasi[1], H + 200);
    ctx.save(); ctx.globalAlpha = alfa;
    ctx.translate(cx, cy); ctx.scale(olcek, olcek);
    const renkDolgu = bagir ? '#ffe14d' : inilti ? '#dfe6ff' : '#ffffff';
    const kenar = '#2a1712';
    // kuyruk
    const kx = (hx - cx), ky = (hy - cy);
    const kd = Math.hypot(kx, ky) || 1;
    const ucy = yuk / 2 + 95;
    const ucx = sinirla(kx / Math.max(60, ky) * 95 * 1.6, -gen / 2 + 60, gen / 2 - 60);
    const kok = Math.max(-gen / 2 + 120, Math.min(gen / 2 - 120, ucx * 0.6));
    const kuyruk = () => { ctx.moveTo(kok - 52, yuk / 2 - 30); ctx.quadraticCurveTo(kok - 30 + (ucx - kok) * 0.3, yuk / 2 + 40, ucx, ucy); ctx.quadraticCurveTo(kok + 26 + (ucx - kok) * 0.15, yuk / 2 + 30, kok + 52, yuk / 2 - 30); ctx.closePath(); };
    const govde = () => {
      if (bagir) {
        const n = 26;
        for (let i = 0; i <= n; i++) {
          const a = i / n * Math.PI * 2, r = i % 2 ? 0.86 : 1.06 + 0.06 * Math.sin(i * 7.3);
          const x = Math.cos(a) * gen / 2 * r * 1.04, y = Math.sin(a) * yuk / 2 * r * 1.08;
          i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
        }
        ctx.closePath();
      } else if (inilti) {
        const n = 14, pts = [];
        for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; pts.push([Math.cos(a) * (gen / 2 + 10), Math.sin(a) * (yuk / 2 + 12)]); }
        ctx.moveTo(pts[0][0], pts[0][1]);
        for (let i = 0; i < n; i++) {
          const a = pts[i], b = pts[(i + 1) % n], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
          const d = Math.hypot(m[0], m[1]) || 1;
          ctx.quadraticCurveTo(m[0] + m[0] / d * 34, m[1] + m[1] / d * 34, b[0], b[1]);
        }
        ctx.closePath();
      } else ctx.roundRect(-gen / 2, -yuk / 2, gen, yuk, Math.min(70, yuk / 2));
    };
    // gölge
    ctx.save(); ctx.translate(8, 12); ctx.fillStyle = 'rgba(30,15,10,0.28)';
    ctx.beginPath(); govde(); ctx.fill(); if (!bagir) { ctx.beginPath(); kuyruk(); ctx.fill(); } ctx.restore();
    if (!bagir) { ctx.beginPath(); kuyruk(); boya(ctx, renkDolgu, kenar, 8); }
    ctx.beginPath(); govde(); boya(ctx, renkDolgu, kenar, 8);
    if (!bagir) { ctx.beginPath(); ctx.moveTo(kok - 44, yuk / 2 - 6); ctx.lineTo(kok + 44, yuk / 2 - 6); ctx.strokeStyle = renkDolgu; ctx.lineWidth = 12; ctx.stroke(); }
    // yazı
    ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
    let y = -icYuk / 2;
    satirlar.forEach((r, si) => {
      y += satirYuk[si];
      let x = -r.gen / 2;
      for (const o of r.ogeler) {
        const k = o.k;
        const simdi = t >= k.a && t < k.b, gecti = t >= k.b;
        let sc = 1;
        if (simdi || (gecti && t < k.b + 0.1)) sc = 1 + 0.11 * Math.sin(Math.PI * sinirla((t - k.a) / 0.22));
        const ox = x + o.w / 2, oy = y - o.boyut * 0.3;
        ctx.save(); ctx.translate(ox, oy);
        if (inilti) ctx.translate(0, Math.sin(t * 6 + o.i * 1.3) * 6);
        if (bagir && (simdi || gecti)) ctx.rotate(derece((o.i % 2 ? 4 : -4) + Math.sin(t * 30 + o.i) * 1.5));
        ctx.scale(sc, sc);
        ctx.font = `800 ${o.boyut}px ${YAZI}`;
        const renk = simdi ? (bagir ? '#e8331f' : '#ff7a1a') : gecti ? (bagir ? '#c62a18' : '#2a1712') : rgba('#2a1712', 0.32);
        if (bagir) { ctx.lineJoin = 'round'; ctx.lineWidth = 9; ctx.strokeStyle = gecti || simdi ? '#ffffff' : 'rgba(255,255,255,0.4)'; ctx.strokeText(k.k, -o.w / 2, o.boyut * 0.3); }
        if (simdi && !bagir) { ctx.lineJoin = 'round'; ctx.lineWidth = 7; ctx.strokeStyle = '#2a1712'; ctx.strokeText(k.k, -o.w / 2, o.boyut * 0.3); }
        ctx.fillStyle = renk; ctx.fillText(k.k, -o.w / 2, o.boyut * 0.3);
        ctx.restore();
        x += o.w + 0.46 * temel;
      }
    });
    ctx.restore();
  }
}
