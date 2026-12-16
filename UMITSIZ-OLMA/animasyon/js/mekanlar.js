// ÜMİTSİZ OLMA — mekânlar: cami avlusu (gece → şafak), gece yolu, eski duvar ve kapı, şafakta oda (pencere, seccade),
// tepe (çıplak ağaç; şafak, rahmet yağmuru, çiçek). Renkler düz, geceler koyu ama yumuşak (göz yormasın).
// Dünya ölçüsü: 1080 genişlik. "safak" 0 (gece) … 1 (sabah) arası gökyüzü/ışık karışımı.

// gökyüzü: gece laciverti → şafak pembesi/turuncusu; yıldızlar şafakla söner
function gokyuzu(ctx, ufuk, safak, t, tohum = 3) {
  const g = ctx.createLinearGradient(0, -400, 0, ufuk);
  g.addColorStop(0, renkKar('#1b2350', '#7f95cf', safak));
  g.addColorStop(0.6, renkKar('#2c3670', '#e9b7b4', safak));
  g.addColorStop(1, renkKar('#46508a', '#f8d6a2', safak));
  ctx.fillStyle = g; ctx.fillRect(-700, -700, W + 1400, ufuk + 700);
  const r = rastgele(tohum);
  for (let k = 0; k < 70; k++) {
    const x = r() * (W + 600) - 300, y = r() * (ufuk - 150) - 300, s = 1.5 + r() * 3;
    const a = (1 - safak) * (0.45 + 0.35 * Math.sin(t * 0.8 + k));
    if (a > 0.02) { ctx.fillStyle = `rgba(255,250,225,${a})`; ctx.beginPath(); ctx.arc(x, y, s, 0, Math.PI * 2); ctx.fill(); }
  }
  if (safak > 0.01) {          // ufukta ılık ışık
    const gs = ctx.createRadialGradient(W * 0.55, ufuk, 30, W * 0.55, ufuk, 700);
    gs.addColorStop(0, `rgba(255,226,170,${0.75 * safak})`); gs.addColorStop(1, 'rgba(255,226,170,0)');
    ctx.fillStyle = gs; ctx.fillRect(-700, ufuk - 800, W + 1400, 800);
  }
}

// hilal (ince ay)
function hilal(ctx, x, y, r, alfa = 1, renk = '#fff1b8') {
  if (alfa <= 0.01) return;
  ctx.save(); ctx.globalAlpha = alfa;
  const pa = ctx.createRadialGradient(x, y, r * 0.5, x, y, r * 2.6); pa.addColorStop(0, rgba('#fff1b8', 0.25)); pa.addColorStop(1, rgba('#fff1b8', 0));
  ctx.fillStyle = pa; ctx.fillRect(x - r * 3, y - r * 3, r * 6, r * 6);
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.arc(x + r * 0.45, y - r * 0.2, r * 0.85, 0, Math.PI * 2, true);
  ctx.fillStyle = renk; ctx.fill('evenodd');
  ctx.restore();
}

// ince, yavaş kayan bulut şeritleri
function bulutSeritleri(ctx, t, liste, renk) {
  ctx.fillStyle = renk;
  for (const [x, y, w] of liste) {
    const xx = x + t * 5; ctx.beginPath(); ctx.roundRect(xx - w / 2, y, w, 26, 13); ctx.fill(); ctx.beginPath(); ctx.roundRect(xx - w / 2 + 40, y - 22, w * 0.5, 26, 13); ctx.fill();
  }
}

// cami silueti (kubbe + yarım kubbeler + minare, alemli); pencereleri sıcak ışıkla yanar
function camiSiluet(ctx, x, taban, s, renk, pencere, mx = 300) {
  ctx.save(); ctx.translate(x, taban); ctx.scale(s, s);
  ctx.fillStyle = renk;
  ctx.fillRect(-260, -170, 520, 170);                                  // gövde
  ctx.beginPath(); ctx.arc(0, -170, 150, Math.PI, 0); ctx.fill();      // ana kubbe
  ctx.fillRect(-150, -200, 300, 32);
  for (const sg of [-1, 1]) { ctx.beginPath(); ctx.arc(sg * 190, -170, 70, Math.PI, 0); ctx.fill(); }
  ctx.fillRect(-4, -360, 8, 50);                                       // kubbe alemi
  ctx.beginPath(); ctx.arc(0, -372, 14, 0, Math.PI * 2); ctx.arc(5, -376, 12, 0, Math.PI * 2, true); ctx.fill('evenodd');
  // minare (sağda): gövde, şerefe, külah, alem
  ctx.fillRect(mx, -560, 40, 560);
  ctx.fillRect(mx - 12, -430, 64, 16);
  ctx.beginPath(); ctx.moveTo(mx - 4, -560); ctx.lineTo(mx + 20, -680); ctx.lineTo(mx + 44, -560); ctx.closePath(); ctx.fill();
  ctx.fillRect(mx + 18, -712, 4, 34);
  ctx.beginPath(); ctx.arc(mx + 20, -722, 10, 0, Math.PI * 2); ctx.arc(mx + 24, -725, 8.5, 0, Math.PI * 2, true); ctx.fill('evenodd');
  ctx.fillStyle = pencere;                                             // kemerli pencereler
  for (const px of [-180, -90, 0, 90, 180]) { ctx.beginPath(); ctx.roundRect(px - 18, -120, 36, 70, [18, 18, 4, 4]); ctx.fill(); }
  for (const px of [-60, 0, 60]) { ctx.beginPath(); ctx.roundRect(px - 10, -232, 20, 30, [10, 10, 2, 2]); ctx.fill(); }
  ctx.restore();
}

// yaprak kümesi (ağaç tacı): kontur + tek renk + ışık lekeleri
function yaprakKumesi(ctx, x, y, s, renk, isik, tohum = 1) {
  const r = rastgele(tohum), d = [];
  for (let k = 0; k < 9; k++) d.push([x + (r() - 0.5) * 1.6 * s, y + (r() - 0.5) * 1.0 * s, s * (0.42 + r() * 0.25)]);
  daireKumesi(ctx, d, renk, 7);
  ctx.fillStyle = isik; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.ellipse(d[k][0] - d[k][2] * 0.3, d[k][1] - d[k][2] * 0.35, d[k][2] * 0.35, d[k][2] * 0.18, -0.5, 0, Math.PI * 2); ctx.fill(); }
}

// ---------------------------------------------------------------- cami avlusu (hoca oturur)
const AVLU = { duvar: 1160, zemin: 1430, oturak: 1415 };
function avlu(ctx, t, safak) {
  gokyuzu(ctx, AVLU.duvar, safak, t, 11);
  hilal(ctx, 210, 330, 52, 1 - safak * 0.7);
  bulutSeritleri(ctx, t, [[120, 520, 240], [760, 260, 220], [980, 640, 200]], rgba('#ffffff', 0.08 + 0.4 * safak));
  // uzak cami silueti
  camiSiluet(ctx, 760, AVLU.duvar - 10, 0.8, renkKar('#262c55', '#9a7fa6', safak), rgba('#ffd98a', 0.85 - 0.45 * safak), 250);
  // avlu ağaçları (iki yanda, koyu yeşil)
  for (const [x, y, s, tt] of [[-40, 820, 220, 4], [1110, 780, 240, 8]]) {
    ctx.beginPath(); ctx.rect(x - 22, y, 44, AVLU.duvar - y); boya(ctx, renkKar('#3a3036', '#6a5248', safak), KONTUR, 6);
    yaprakKumesi(ctx, x, y - s * 0.1, s, renkKar('#25443f', '#4f8a5e', safak), renkKar('#31574f', '#6aa871', safak), tt);
  }
  // alçak taş duvar + sıcak fenerler
  ctx.fillStyle = renkKar('#4a4560', '#c9b59a', safak); ctx.fillRect(-700, AVLU.duvar, W + 1400, AVLU.zemin - AVLU.duvar);
  ctx.strokeStyle = rgba('#000000', 0.16); ctx.lineWidth = 4;
  for (let r = 0; r < 4; r++) {
    const y = AVLU.duvar + 18 + r * 64; ctx.beginPath(); ctx.moveTo(-700, y); ctx.lineTo(W + 700, y); ctx.stroke();
    for (let x = -700 + (r % 2) * 70; x < W + 700; x += 140) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 64); ctx.stroke(); }
  }
  ctx.beginPath(); ctx.roundRect(-700, AVLU.duvar - 22, W + 1400, 30, 8); boya(ctx, renkKar('#5a5572', '#ddcab0', safak), KONTUR, 6);
  for (const x of [130, 950]) {
    const fl = ctx.createRadialGradient(x, AVLU.duvar - 120, 8, x, AVLU.duvar - 120, 190);
    fl.addColorStop(0, `rgba(255,214,140,${0.55 - 0.35 * safak})`); fl.addColorStop(1, 'rgba(255,214,140,0)');
    ctx.fillStyle = fl; ctx.fillRect(x - 200, AVLU.duvar - 320, 400, 400);
    ctx.beginPath(); ctx.rect(x - 4, AVLU.duvar - 200, 8, 180); boya(ctx, '#3a3238', KONTUR, 4);
    ctx.beginPath(); ctx.moveTo(x - 30, AVLU.duvar - 200); ctx.lineTo(x + 30, AVLU.duvar - 200); ctx.lineTo(x + 22, AVLU.duvar - 150); ctx.lineTo(x - 22, AVLU.duvar - 150); ctx.closePath(); boya(ctx, '#ffe3a0', KONTUR, 5);
    ctx.beginPath(); ctx.moveTo(x - 36, AVLU.duvar - 200); ctx.lineTo(x, AVLU.duvar - 228); ctx.lineTo(x + 36, AVLU.duvar - 200); ctx.closePath(); boya(ctx, '#3a3238', KONTUR, 4);
  }
  // taş döşeme
  ctx.fillStyle = renkKar('#3c3a52', '#b8a68e', safak); ctx.fillRect(-700, AVLU.zemin, W + 1400, 1200);
  ctx.beginPath(); ctx.moveTo(-700, AVLU.zemin); ctx.lineTo(W + 700, AVLU.zemin); boya(ctx, null, KONTUR, 6);
  ctx.strokeStyle = rgba('#000000', 0.14); ctx.lineWidth = 4;
  for (let k = 1; k < 8; k++) { const y = AVLU.zemin + 20 * k + 4 * k * k; ctx.beginPath(); ctx.moveTo(-700, y); ctx.lineTo(W + 700, y); ctx.stroke(); }
}
// hocanın oturduğu ahşap bank (bacaklardan önce)
function avluBank(ctx, safak) {
  const o = AVLU.oturak, x0 = 230, x1 = 850;
  for (const x of [x0 + 40, x1 - 40]) { ctx.beginPath(); ctx.moveTo(x, o + 20); ctx.lineTo(x, o + 190); boya(ctx, null, KONTUR, 22); ctx.strokeStyle = '#4a3a30'; ctx.lineWidth = 10; ctx.stroke(); }
  ctx.beginPath(); ctx.roundRect(x0 - 20, o - 6, x1 - x0 + 40, 40, 10); boya(ctx, renkKar('#7a5a40', '#b07a4e', safak), KONTUR, 6);
  ctx.fillStyle = 'rgba(255,255,255,0.15)'; ctx.fillRect(x0 - 10, o - 2, x1 - x0 + 20, 8);
}

// ---------------------------------------------------------------- gece yolu (patika, tepeler, kuru otlar)
const YOL = { ufuk: 1020, zemin: 1560 };
function geceYolu(ctx, t, isik = 0) {
  gokyuzu(ctx, YOL.ufuk, isik * 0.25, t, 21);
  bulutSeritleri(ctx, t, [[200, 380, 300], [820, 250, 260], [560, 560, 220]], 'rgba(120,126,170,0.35)');
  // uzak tepeler
  ctx.fillStyle = '#2b3160';
  ctx.beginPath(); ctx.moveTo(-700, YOL.ufuk); ctx.quadraticCurveTo(-200, YOL.ufuk - 160, 300, YOL.ufuk - 60); ctx.quadraticCurveTo(700, YOL.ufuk - 170, 1200, YOL.ufuk - 40); ctx.lineTo(1800, YOL.ufuk); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#323a6c';
  ctx.beginPath(); ctx.moveTo(-700, YOL.ufuk + 40); ctx.quadraticCurveTo(100, YOL.ufuk - 90, 700, YOL.ufuk + 10); ctx.quadraticCurveTo(1100, YOL.ufuk - 40, 1800, YOL.ufuk + 30); ctx.lineTo(1800, YOL.ufuk + 60); ctx.lineTo(-700, YOL.ufuk + 60); ctx.closePath(); ctx.fill();
  // ova
  const g = ctx.createLinearGradient(0, YOL.ufuk, 0, 2000); g.addColorStop(0, '#3a4470'); g.addColorStop(1, '#4b4a6a');
  ctx.fillStyle = g; ctx.fillRect(-700, YOL.ufuk + 40, W + 1400, 2000);
  // patika: ufuktan aşağı genişleyen toprak yol
  ctx.beginPath(); ctx.moveTo(500, YOL.ufuk + 45); ctx.quadraticCurveTo(430, YOL.ufuk + 250, 300, 2000); ctx.lineTo(820, 2000); ctx.quadraticCurveTo(620, YOL.ufuk + 250, 580, YOL.ufuk + 45); ctx.closePath();
  boya(ctx, '#6a6078', KONTUR, 6);
  ctx.strokeStyle = rgba('#000000', 0.12); ctx.lineWidth = 4;
  for (let k = 0; k < 9; k++) { const y = YOL.ufuk + 120 + k * k * 14, w = 30 + k * 18; ctx.beginPath(); ctx.moveTo(540 - w / 2 + (k % 2) * 20, y); ctx.lineTo(540 - w / 2 + (k % 2) * 20 + w * 0.4, y); ctx.stroke(); }
  // kuru ot öbekleri
  ctx.strokeStyle = '#7a7090'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  const r = rastgele(5);
  for (let k = 0; k < 16; k++) {
    const x = r() * 1300 - 110, y = YOL.ufuk + 100 + r() * 800;
    if (x > 250 && x < 850 && y > YOL.ufuk + 200) continue;
    for (let j = -2; j <= 2; j++) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + j * 10, y - 26 - Math.abs(j) * -4); ctx.stroke(); }
  }
}

// eski taş duvar + kemerli ahşap kapı (sol). acik: 1 = açık (içerisi karanlık), 0 = kapalı. kilit: 0..1 anahtar dönüşü
const KAPI = { x0: 160, x1: 440, ust: 1080, alt: 1560 };
function duvarKapi(ctx, t, acik, kilit, parilti) {
  const { x0, x1, ust, alt } = KAPI, w = x1 - x0;
  // duvar (soldan kapının biraz sağına kadar)
  ctx.beginPath(); ctx.rect(-700, 960, 1230, alt - 960); boya(ctx, '#58536e', KONTUR, 6);
  ctx.strokeStyle = rgba('#000000', 0.18); ctx.lineWidth = 4;
  for (let r = 0; r < 9; r++) {
    const y = 960 + r * 68; ctx.beginPath(); ctx.moveTo(-700, y); ctx.lineTo(530, y); ctx.stroke();
    for (let x = -700 + (r % 2) * 60; x < 530; x += 120) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 68); ctx.stroke(); }
  }
  ctx.beginPath(); ctx.roundRect(-700, 940, 1250, 34, 8); boya(ctx, '#6a6580', KONTUR, 6);
  // kapı boşluğu (kemerli)
  const yol = () => { ctx.beginPath(); ctx.moveTo(x0, alt); ctx.lineTo(x0, ust + w / 2); ctx.arc(x0 + w / 2, ust + w / 2, w / 2, Math.PI, 0); ctx.lineTo(x1, alt); ctx.closePath(); };
  ctx.beginPath(); ctx.moveTo(x0 - 26, alt); ctx.lineTo(x0 - 26, ust + w / 2); ctx.arc(x0 + w / 2, ust + w / 2, w / 2 + 26, Math.PI, 0); ctx.lineTo(x1 + 26, alt); ctx.closePath(); boya(ctx, '#77718e', KONTUR, 6);
  yol(); boya(ctx, '#1d1830', KONTUR, 6);
  ctx.save(); yol(); ctx.clip();
  const ic = ctx.createRadialGradient(x0 + w / 2, alt - 150, 10, x0 + w / 2, alt - 150, 300);       // içerideki boğuk mor sis
  ic.addColorStop(0, rgba('#6a4a8a', 0.55 * parilti)); ic.addColorStop(1, rgba('#6a4a8a', 0));
  ctx.fillStyle = ic; ctx.fillRect(x0, ust, w, alt - ust);
  // kanat: menteşe solda; kapandıkça genişler
  const k = kar(1, 0.22, sinirla(acik)), kx = x0 + w * k;
  ctx.beginPath(); ctx.moveTo(x0, alt); ctx.lineTo(x0, ust - 10); ctx.lineTo(kx, ust - 10); ctx.lineTo(kx, alt); ctx.closePath();
  ctx.fillStyle = '#7a5236'; ctx.fill();
  ctx.strokeStyle = rgba('#000000', 0.22); ctx.lineWidth = 5;
  for (let j = 1; j < 5; j++) { const x = x0 + (kx - x0) * j / 5; ctx.beginPath(); ctx.moveTo(x, ust); ctx.lineTo(x, alt); ctx.stroke(); }
  ctx.fillStyle = '#3e3640'; for (const y of [ust + 170, alt - 120]) ctx.fillRect(x0, y, kx - x0, 18);
  ctx.beginPath(); ctx.moveTo(kx, ust - 10); ctx.lineTo(kx, alt); boya(ctx, null, KONTUR, 6);
  ctx.restore();
  yol(); boya(ctx, null, KONTUR, 7);
  // kilit + anahtar (kanadın açık kenarında)
  if (acik < 0.05) {
    const lx = x1 - 40, ly = alt - 300;
    ctx.beginPath(); ctx.roundRect(lx - 22, ly - 34, 44, 68, 8); boya(ctx, '#c9a24a', KONTUR, 5);
    ctx.fillStyle = KONTUR; ctx.beginPath(); ctx.arc(lx, ly - 4, 6, 0, Math.PI * 2); ctx.fill(); ctx.fillRect(lx - 3, ly - 2, 6, 16);
    if (kilit > 0) {
      ctx.save(); ctx.translate(lx, ly); ctx.rotate(kilit * Math.PI / 2);
      ctx.beginPath(); ctx.rect(-4, -4, 46, 8); boya(ctx, '#e0c46a', KONTUR, 4);
      ctx.beginPath(); ctx.arc(52, 0, 14, 0, Math.PI * 2); boya(ctx, '#e0c46a', KONTUR, 4);
      ctx.fillStyle = KONTUR; ctx.beginPath(); ctx.arc(52, 0, 5, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  }
  // kapı aralığından sızan mor ışık (kapanınca söner)
  if (parilti > 0.01 && acik < 0.05) { ctx.strokeStyle = rgba('#a77ad0', 0.5 * parilti); ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x0 + 3, alt - 4); ctx.lineTo(x1 - 3, alt - 4); ctx.stroke(); }
}

// ---------------------------------------------------------------- şafakta oda: iki kemerli pencere, ışık huzmesi, seccade
const ODA = { zemin: 1330 };
function safakOdasi(ctx, t, safak) {
  ctx.fillStyle = renkKar('#c9b6a4', '#efdcc4', safak); ctx.fillRect(-700, -700, W + 1400, ODA.zemin + 700);
  ctx.fillStyle = rgba('#ffffff', 0.06); for (let x = -600; x < W + 600; x += 120) ctx.fillRect(x, -700, 60, ODA.zemin + 700);
  for (const px of [250, 830]) {
    const x0 = px - 130, x1 = px + 130, ust = 360, alt = 900;
    const yol = () => { ctx.beginPath(); ctx.moveTo(x0, alt); ctx.lineTo(x0, ust + 130); ctx.arc(px, ust + 130, 130, Math.PI, 0); ctx.lineTo(x1, alt); ctx.closePath(); };
    ctx.beginPath(); ctx.moveTo(x0 - 24, alt + 24); ctx.lineTo(x0 - 24, ust + 130); ctx.arc(px, ust + 130, 154, Math.PI, 0); ctx.lineTo(x1 + 24, alt + 24); ctx.closePath(); boya(ctx, '#f5ebdc', KONTUR, 6);
    yol(); ctx.save(); ctx.clip();
    gokyuzu(ctx, alt, safak, t, 7);
    ctx.fillStyle = renkKar('#2b3160', '#c99aa6', safak);
    ctx.beginPath(); ctx.moveTo(x0 - 10, alt); ctx.quadraticCurveTo(px, alt - 90, x1 + 10, alt - 30); ctx.lineTo(x1 + 10, alt + 10); ctx.lineTo(x0 - 10, alt + 10); ctx.closePath(); ctx.fill();
    ctx.restore();
    yol(); boya(ctx, null, KONTUR, 7);
    ctx.beginPath(); ctx.moveTo(px, ust); ctx.lineTo(px, alt); ctx.moveTo(x0, ust + 300); ctx.lineTo(x1, ust + 300); boya(ctx, null, '#f5ebdc', 14); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(px, ust); ctx.lineTo(px, alt); ctx.moveTo(x0, ust + 300); ctx.lineTo(x1, ust + 300); boya(ctx, null, KONTUR, 4);
    ctx.beginPath(); ctx.roundRect(x0 - 40, alt + 16, 340, 30, 8); boya(ctx, '#f5ebdc', KONTUR, 6);
    // pencereden yere süzülen ışık
    ctx.fillStyle = `rgba(255,228,170,${0.18 * safak})`;
    ctx.beginPath(); ctx.moveTo(x0, alt + 40); ctx.lineTo(x1, alt + 40); ctx.lineTo(px < 540 ? x1 + 260 : x1 + 40, 1900); ctx.lineTo(px < 540 ? x0 + 120 : x0 - 220, 1900); ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = renkKar('#8d735e', '#b48f6c', safak); ctx.fillRect(-700, ODA.zemin, W + 1400, 1200);
  ctx.beginPath(); ctx.moveTo(-700, ODA.zemin); ctx.lineTo(W + 700, ODA.zemin); boya(ctx, null, KONTUR, 6);
  ctx.strokeStyle = rgba('#000000', 0.1); ctx.lineWidth = 4;
  for (let k = 1; k < 9; k++) { const y = ODA.zemin + 18 * k + 5 * k * k; ctx.beginPath(); ctx.moveTo(-700, y); ctx.lineTo(W + 700, y); ctx.stroke(); }
}
// seccade (perspektifte, mihrap kemeri arkaya bakar)
function seccade(ctx, x, yUst, yAlt, wUst, wAlt) {
  const p = [[x - wUst / 2, yUst], [x + wUst / 2, yUst], [x + wAlt / 2, yAlt], [x - wAlt / 2, yAlt]];
  ctx.beginPath(); duzYol(ctx, p); boya(ctx, '#a8423d', KONTUR, 6);
  const ic = (u, v) => [kar(kar(p[0][0], p[1][0], u), kar(p[3][0], p[2][0], u), v), kar(yUst, yAlt, v)];
  ctx.beginPath(); duzYol(ctx, [ic(0.08, 0.08), ic(0.92, 0.08), ic(0.92, 0.94), ic(0.08, 0.94)]); boya(ctx, '#c45a4e', '#e8c27a', 5);
  // mihrap kemeri
  const a = ic(0.25, 0.62), b = ic(0.75, 0.62), tepe = ic(0.5, 0.16);
  ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(a[0], kar(a[1], tepe[1], 0.45)); ctx.quadraticCurveTo(a[0], tepe[1] + 10, tepe[0], tepe[1]);
  ctx.quadraticCurveTo(b[0], tepe[1] + 10, b[0], kar(b[1], tepe[1], 0.45)); ctx.lineTo(b[0], b[1]); ctx.closePath();
  boya(ctx, '#2f6e66', '#e8c27a', 5);
  ctx.fillStyle = '#e8c27a'; for (let k = 0; k < 7; k++) { const q = ic(0.14 + k * 0.12, 0.8); ctx.beginPath(); ctx.arc(q[0], q[1], 6, 0, Math.PI * 2); ctx.fill(); }
  ctx.strokeStyle = '#e8c27a'; ctx.lineWidth = 4;                                 // püsküller
  for (let k = 0; k <= 8; k++) { const q = ic(k / 8, 1); ctx.beginPath(); ctx.moveTo(q[0], q[1]); ctx.lineTo(q[0], q[1] + 18); ctx.stroke(); }
}

// ---------------------------------------------------------------- tepe: oturma taşı, çıplak ağaç (çiçek açar)
const TEPE = { ufuk: 1120, tas: 1400, agacX: 790, agacY: 1350 };
function tepe(ctx, t, safak, yesil) {
  gokyuzu(ctx, TEPE.ufuk, safak, t, 31);
  hilal(ctx, 230, 330, 50, 1 - safak * 0.75);
  if (safak > 0.01) {          // ufuktan doğan güneş (yarım, yumuşak)
    ctx.beginPath(); ctx.arc(600, TEPE.ufuk + 30 - 70 * safak, 90, Math.PI, 0); ctx.fillStyle = rgba('#ffe9b0', safak); ctx.fill();
  }
  ctx.fillStyle = renkKar('#283060', '#a98bb0', safak);
  ctx.beginPath(); ctx.moveTo(-700, TEPE.ufuk); ctx.quadraticCurveTo(0, TEPE.ufuk - 120, 500, TEPE.ufuk - 20); ctx.quadraticCurveTo(900, TEPE.ufuk - 110, 1800, TEPE.ufuk); ctx.lineTo(1800, 1700); ctx.lineTo(-700, 1700); ctx.closePath(); ctx.fill();
  // ön tepe (çimen: kuru kahveden yeşile)
  ctx.beginPath(); ctx.moveTo(-700, 1460); ctx.quadraticCurveTo(200, 1230, 640, 1300); ctx.quadraticCurveTo(1000, 1350, 1800, 1290); ctx.lineTo(1800, 2400); ctx.lineTo(-700, 2400); ctx.closePath();
  boya(ctx, renkKar(hexKar('#4b4a5e', '#7d7468', safak), '#6fae5e', yesil), KONTUR, 6);
  ctx.strokeStyle = renkKar('#615c6c', '#8cc477', yesil); ctx.lineWidth = 6; ctx.lineCap = 'round';
  const r = rastgele(9);
  for (let k = 0; k < 22; k++) {
    const x = r() * 1200 - 60, y = 1380 + r() * 500;
    for (let j = -1; j <= 1; j++) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + j * 9, y - 22 - yesil * 8); ctx.stroke(); }
  }
  // oturma taşı
  ctx.beginPath(); ctx.moveTo(200, 1560); ctx.quadraticCurveTo(190, TEPE.tas - 30, 300, TEPE.tas - 8); ctx.lineTo(450, TEPE.tas - 8); ctx.quadraticCurveTo(540, TEPE.tas, 530, 1560); ctx.closePath();
  boya(ctx, renkKar('#6a6a80', '#a49a92', safak), KONTUR, 6);
  ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.beginPath(); ctx.roundRect(260, TEPE.tas - 4, 200, 14, 7); ctx.fill();
}
// ağaç: gövde + dallar; yaprak 0..1 → yeşil tomurcuklar ve pembe-beyaz çiçekler
const AGAC_DALLAR = [[[0, 0], [0, -230]], [[0, -230], [-150, -360], [-230, -420]], [[0, -230], [40, -400], [10, -520]], [[0, -230], [160, -330], [250, -410]],
  [[-150, -360], [-120, -470]], [[40, -400], [140, -470]], [[160, -330], [210, -250]], [[-90, -300], [-220, -290]]];
function agac(ctx, x, y, s, yaprak, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  AGAC_DALLAR.forEach((d, i) => {
    const kal = i === 0 ? 46 : i < 4 ? 24 : 14;
    ctx.beginPath(); egriYol(ctx, d); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.strokeStyle = KONTUR; ctx.lineWidth = kal + 12; ctx.stroke(); ctx.strokeStyle = '#6a4a3a'; ctx.lineWidth = kal; ctx.stroke();
  });
  if (yaprak > 0.01) {
    const uclar = AGAC_DALLAR.slice(1).map(d => d[d.length - 1]).concat([[-60, -330], [90, -300], [0, -420]]);
    uclar.forEach(([ux, uy], i) => {
      const u = yumusakGeriAt(sinirla(yaprak * 1.6 - i * 0.06));
      if (u <= 0.01) return;
      yaprakKumesi(ctx, ux, uy, 62 * u, '#6fb35e', '#8fd07a', 40 + i);
      const r = rastgele(70 + i);
      for (let k = 0; k < 4; k++) {
        const v = sinirla(yaprak * 1.6 - i * 0.06 - 0.25 - k * 0.05); if (v <= 0) continue;
        const cx = ux + (r() - 0.5) * 90 * u, cy = uy + (r() - 0.5) * 60 * u, cs = 15 * yumusakGeriAt(v);
        cicek(ctx, cx, cy + Math.sin(t * 1.4 + k + i) * 2, cs, k % 2 ? '#fbd6e3' : '#ffffff');
      }
    });
  }
  ctx.restore();
}
function cicek(ctx, x, y, s, renk) {
  if (s < 1) return;
  for (let k = 0; k < 5; k++) { const a = k * Math.PI * 2 / 5 - Math.PI / 2; daire(ctx, x + Math.cos(a) * s * 0.62, y + Math.sin(a) * s * 0.62, s * 0.5, renk, 3); }
  daire(ctx, x, y, s * 0.35, '#f6c64a', 3);
}
