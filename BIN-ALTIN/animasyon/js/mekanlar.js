// BİN ALTIN — mekânlar: mum ışıklı oda, Kâbe avlusu, taş sokak, çeyiz odası, rızık yolu, kapılar
// Renkler düz ve sakin (göz yormasın).
// Dünya ölçüsü: 1080 genişlik.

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

// @@ÖZEL
// ---------------------------------------------------------------- anlatıcının odası: mum ışığı, açık kitap, çaydanlık
const ODA = { zemin: 1600, masa: 1300, oturak: 1340 };
function mumOdasi(ctx, t) {
  ctx.fillStyle = '#4a3a34'; ctx.fillRect(-700, -700, W + 1400, 3200);
  ctx.fillStyle = 'rgba(255,255,255,0.03)'; for (let x = -660; x < W + 700; x += 120) ctx.fillRect(x, -700, 50, 2400);
  // duvarda çerçeveler (soyut desenli)
  for (const [x, y, w, h] of [[120, 300, 220, 280], [420, 260, 260, 320], [760, 330, 200, 240]]) {
    ctx.beginPath(); ctx.rect(x, y, w, h); boya(ctx, '#8a6a3a', KONTUR, 6);
    ctx.beginPath(); ctx.rect(x + 18, y + 18, w - 36, h - 36); boya(ctx, '#2e3a3a', KONTUR, 4);
    ctx.strokeStyle = '#c9a23a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(x + w / 2, y + h / 2, w * 0.25, h * 0.28, 0, 0, Math.PI * 2); ctx.stroke();
    daire(ctx, x + w / 2, y + h / 2, 10, '#c9a23a', 0);
  }
  // pencere (gece)
  ctx.beginPath(); ctx.rect(-300, 520, 300, 420); boya(ctx, '#1e2448', KONTUR, 6); daire(ctx, -160, 640, 30, '#f4eec8', 0);
  ctx.fillStyle = '#3a2c26'; ctx.fillRect(-700, ODA.zemin, W + 1400, 1200);
}
function mumMasa(ctx, t) {
  // masa + dantel örtü
  ctx.beginPath(); ctx.rect(-700, ODA.masa, W + 1400, 40); boya(ctx, '#5a3a28', KONTUR, 7);
  ctx.beginPath(); ctx.rect(-700, ODA.masa + 40, W + 1400, 500); boya(ctx, '#4a2e20', KONTUR, 7);
  ctx.fillStyle = '#efe6d2'; ctx.beginPath(); ctx.moveTo(140, ODA.masa); ctx.lineTo(940, ODA.masa);
  for (let x = 940; x >= 140; x -= 40) ctx.arc(x - 20, ODA.masa + 60, 20, 0, Math.PI);
  ctx.closePath(); ctx.fill();
  // açık kitap
  ctx.beginPath(); ctx.moveTo(300, ODA.masa - 10); ctx.quadraticCurveTo(410, ODA.masa - 60, 540, ODA.masa - 20); ctx.quadraticCurveTo(670, ODA.masa - 60, 780, ODA.masa - 10); ctx.lineTo(540, ODA.masa + 10); ctx.closePath(); boya(ctx, '#f8f2e2', KONTUR, 5);
  ctx.strokeStyle = 'rgba(90,70,50,0.35)'; ctx.lineWidth = 3; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(340 + k * 10, ODA.masa - 18 - k * 6); ctx.lineTo(500, ODA.masa - 20 - k * 6); ctx.moveTo(580, ODA.masa - 20 - k * 6); ctx.lineTo(740 - k * 10, ODA.masa - 18 - k * 6); ctx.stroke(); }
  // mumlar + çaydanlık
  for (const [x, h] of [[200, 120], [880, 90], [960, 140]]) mum(ctx, x, ODA.masa, h, t);
  ctx.beginPath(); ctx.ellipse(110, ODA.masa - 50, 50, 46, 0, 0, Math.PI * 2); boya(ctx, '#c0644e', KONTUR, 5);
  tup(ctx, [[150, ODA.masa - 60], [190, ODA.masa - 90]], 10, '#c0644e');
}
function mum(ctx, x, y, h, t) {
  ctx.beginPath(); ctx.rect(x - 16, y - h, 32, h); boya(ctx, '#f4ead2', KONTUR, 4);
  const f = 1 + 0.06 * Math.sin(t * 5 + x);
  ctx.beginPath(); ctx.ellipse(x, y - h - 22 * f, 9, 20 * f, 0, 0, Math.PI * 2); boya(ctx, '#f6c04a', null, 0);
  ctx.beginPath(); ctx.ellipse(x, y - h - 18, 4, 10, 0, 0, Math.PI * 2); boya(ctx, '#fff2c0', null, 0);
  const g = ctx.createRadialGradient(x, y - h - 20, 4, x, y - h - 20, 240); g.addColorStop(0, 'rgba(255,200,110,0.28)'); g.addColorStop(1, 'rgba(255,200,110,0)');
  ctx.fillStyle = g; ctx.fillRect(x - 240, y - h - 260, 480, 480);
}
// ---------------------------------------------------------------- Kâbe avlusu (akşamüstü): mermer zemin, uzak revaklar, Kâbe
const HRM = { zemin: 1560 };
function kabeAvlu(ctx, t, kx = 250) {
  const g = ctx.createLinearGradient(0, -400, 0, 1200); g.addColorStop(0, '#e8a878'); g.addColorStop(1, '#f6dcb0');
  ctx.fillStyle = g; ctx.fillRect(-700, -700, W + 1400, 2600);
  // uzak revaklar + minareler
  ctx.fillStyle = '#e2d2b4'; ctx.fillRect(-700, 820, W + 1400, 220);
  for (let x = -660; x < W + 700; x += 110) { ctx.beginPath(); ctx.moveTo(x, 1040); ctx.lineTo(x, 900); ctx.arc(x + 40, 900, 40, Math.PI, 0); ctx.lineTo(x + 80, 1040); ctx.closePath(); boya(ctx, '#c4b090', KONTUR, 4); }
  for (const x of [-300, 1100]) { ctx.beginPath(); ctx.rect(x, 360, 60, 480); boya(ctx, '#e8dcc4', KONTUR, 5); ctx.beginPath(); ctx.moveTo(x, 360); ctx.lineTo(x + 30, 240); ctx.lineTo(x + 60, 360); ctx.closePath(); boya(ctx, '#c9a23a', KONTUR, 5); }
  // mermer zemin
  ctx.fillStyle = '#efe8da'; ctx.fillRect(-700, 1040, W + 1400, 1600);
  ctx.strokeStyle = 'rgba(180,170,150,0.22)'; ctx.lineWidth = 3; for (let y = 1100; y < 2400; y += 90) { ctx.beginPath(); ctx.moveTo(-700, y); ctx.lineTo(W + 700, y); ctx.stroke(); }
  // Kâbe
  ctx.beginPath(); ctx.rect(kx - 200, 760, 400, 420); boya(ctx, '#1e1c20', KONTUR, 7);
  ctx.beginPath(); ctx.rect(kx - 200, 840, 400, 46); boya(ctx, '#c9a23a', KONTUR, 4);
  ctx.strokeStyle = '#8a6a1a'; ctx.lineWidth = 3; for (let x = kx - 180; x < kx + 200; x += 30) { ctx.beginPath(); ctx.moveTo(x, 850); ctx.lineTo(x + 14, 876); ctx.stroke(); }
  ctx.beginPath(); ctx.rect(kx + 60, 960, 90, 150); boya(ctx, '#c9a23a', KONTUR, 4);
}
// ---------------------------------------------------------------- yıllar önce: Kâbe yakınında taş sokak (sıcak anı rengi)
const SKK = { zemin: 1560 };
function tasSokak(ctx, t) {
  const g = ctx.createLinearGradient(0, -400, 0, 1200); g.addColorStop(0, '#f0b884'); g.addColorStop(1, '#f8e0b8');
  ctx.fillStyle = g; ctx.fillRect(-700, -700, W + 1400, 2600);
  for (const [x, w, h, r] of [[-500, 420, 820, '#d8c4a0'], [-60, 360, 640, '#cdb690'], [320, 460, 900, '#dccaa6'], [800, 420, 720, '#cbb58e']]) {
    ctx.beginPath(); ctx.rect(x, SKK.zemin - h, w, h); boya(ctx, r, KONTUR, 6);
    for (let k = 0; k < 2; k++) { ctx.beginPath(); ctx.moveTo(x + 60 + k * 180, SKK.zemin - h + 260); ctx.lineTo(x + 60 + k * 180, SKK.zemin - h + 140); ctx.arc(x + 100 + k * 180, SKK.zemin - h + 140, 40, Math.PI, 0); ctx.lineTo(x + 140 + k * 180, SKK.zemin - h + 260); ctx.closePath(); boya(ctx, '#7a6a52', KONTUR, 4); }
  }
  ctx.fillStyle = '#d6c6a6'; ctx.fillRect(-700, SKK.zemin, W + 1400, 1200);
  ctx.strokeStyle = 'rgba(150,130,100,0.45)'; ctx.lineWidth = 3; for (let x = -660; x < W + 700; x += 90) { ctx.beginPath(); ctx.moveTo(x, SKK.zemin); ctx.lineTo(x - 80, SKK.zemin + 600); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(-700, SKK.zemin); ctx.lineTo(W + 700, SKK.zemin); boya(ctx, null, KONTUR, 6);
}
function ani(ctx) { ctx.fillStyle = 'rgba(255,196,120,0.13)'; ctx.fillRect(-700, -700, W + 1400, 3200); }
// ---------------------------------------------------------------- düğün yolu: süs bayrakları
function dugunYolu(ctx, t) {
  tasSokak(ctx, t);
  ctx.strokeStyle = KONTUR; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-700, 520); ctx.quadraticCurveTo(540, 640, W + 700, 520); ctx.stroke();
  for (let k = 0; k < 22; k++) { const u = k / 21, x = -700 + u * (W + 1400), y = 520 + 4 * 120 * u * (1 - u); ctx.beginPath(); ctx.moveTo(x - 24, y); ctx.lineTo(x + 24, y); ctx.lineTo(x, y + 50); ctx.closePath(); boya(ctx, ['#d9534f', '#f6d04a', '#5a9a4a', '#3e6fb0'][k % 4], KONTUR, 3); }
}
// ---------------------------------------------------------------- yeni evin odası: çeyiz sandıkları, halı, bohçalar
const CYZ = { zemin: 1560 };
function ceyizOdasi(ctx, t) {
  ctx.fillStyle = '#efe2c8'; ctx.fillRect(-700, -700, W + 1400, 3200);
  ctx.beginPath(); ctx.rect(560, 320, 360, 440); boya(ctx, '#bfe0f0', KONTUR, 7);
  ctx.strokeStyle = KONTUR; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(740, 320); ctx.lineTo(740, 760); ctx.stroke();
  ctx.fillStyle = '#c86a5a'; ctx.fillRect(530, 300, 50, 480); ctx.fillRect(900, 300, 50, 480);
  ctx.fillStyle = '#a8784e'; ctx.fillRect(-700, CYZ.zemin, W + 1400, 1200);
  ctx.beginPath(); ctx.moveTo(-700, CYZ.zemin); ctx.lineTo(W + 700, CYZ.zemin); boya(ctx, null, KONTUR, 6);
  // rulo halılar + sandıklar + bohçalar (arka sıra)
  for (const [x, r] of [[-260, '#b4504a'], [-170, '#3e6fb0']]) { ctx.beginPath(); ctx.roundRect(x, 1060, 80, 500, 30); boya(ctx, r, KONTUR, 5); }
  sandik(ctx, 60, CYZ.zemin, 1.0, '#8a5a34'); sandik(ctx, 330, CYZ.zemin, 0.85, '#6a4a7a');
  for (const [x, r] of [[980, '#f2c14e'], [1120, '#e88aa0']]) { ctx.beginPath(); ctx.ellipse(x, CYZ.zemin - 70, 90, 70, 0, 0, Math.PI * 2); boya(ctx, r, KONTUR, 5); ctx.beginPath(); ctx.moveTo(x - 20, CYZ.zemin - 140); ctx.lineTo(x, CYZ.zemin - 170); ctx.lineTo(x + 20, CYZ.zemin - 140); ctx.closePath(); boya(ctx, r, KONTUR, 4); }
}
function sandik(ctx, x, zemin, s, renk) {
  ctx.save(); ctx.translate(x, zemin); ctx.scale(s, s);
  ctx.beginPath(); ctx.rect(-120, -170, 240, 170); boya(ctx, renk, KONTUR, 6);
  ctx.beginPath(); ctx.moveTo(-126, -170); ctx.quadraticCurveTo(0, -240, 126, -170); ctx.closePath(); boya(ctx, renk, KONTUR, 6);
  ctx.strokeStyle = '#c9a23a'; ctx.lineWidth = 10; for (const dx of [-80, 80]) { ctx.beginPath(); ctx.moveTo(dx, -205); ctx.lineTo(dx, 0); ctx.stroke(); }
  daire(ctx, 0, -130, 16, '#c9a23a', 4);
  ctx.restore();
}
// ---------------------------------------------------------------- ders sahneleri
// kıvrılan yol: uzaktan yaklaşan altın sikke (rızık yolunu bulur)
function rizikYolu(ctx, t, u) {
  const g = ctx.createLinearGradient(0, -400, 0, 1200); g.addColorStop(0, '#9cc8e6'); g.addColorStop(1, '#f4ead0');
  ctx.fillStyle = g; ctx.fillRect(-700, -700, W + 1400, 2600);
  ctx.fillStyle = '#b4cc96'; ctx.beginPath(); ctx.moveTo(-700, 720); ctx.quadraticCurveTo(0, 520, 540, 700); ctx.quadraticCurveTo(1000, 560, W + 700, 720); ctx.closePath(); boya(ctx, '#b4cc96', KONTUR, 5);
  ctx.fillStyle = '#9cc07a'; ctx.fillRect(-700, 700, W + 1400, 2400);
  for (const [x, y, s] of [[-120, 820, 0.7], [120, 1000, 0.9], [930, 900, 0.8], [1080, 1250, 1.1], [-40, 1380, 1.2], [860, 1550, 1.0]]) agac(ctx, x, y, s);
  ctx.beginPath(); ctx.moveTo(-700, 700); ctx.lineTo(W + 700, 700); boya(ctx, null, KONTUR, 5);
  const yol = u2 => { const y = kar(720, 1700, u2), x = 540 + Math.sin(u2 * 6.5) * kar(40, 380, u2); return [x, y]; };
  ctx.lineCap = 'round';
  for (const [w, c] of [[kar(20, 240, 1) + 14, KONTUR], [kar(20, 240, 1), '#e6d2a6']]) {
    for (let i = 0; i < 60; i++) { const a = yol(i / 60), b = yol((i + 1) / 60); ctx.strokeStyle = c; ctx.lineWidth = kar(16, w, i / 60) + (c === KONTUR ? 10 : 0); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
  }
  // yolun sonunda ev
  ctx.beginPath(); ctx.rect(380, 1640, 320, 260); boya(ctx, '#f2e6cc', KONTUR, 6);
  ctx.beginPath(); ctx.moveTo(350, 1650); ctx.lineTo(540, 1520); ctx.lineTo(730, 1650); ctx.closePath(); boya(ctx, '#c0644e', KONTUR, 6);
  const [cx, cy] = yol(u); sikke(ctx, cx, cy - kar(10, 50, u), kar(20, 72, u), t);
}
function agac(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.rect(-14, -80, 28, 80); boya(ctx, '#8a5a3a', KONTUR, 5);
  daireKumesi(ctx, [[0, -150, 70], [-50, -110, 50], [50, -110, 50]], '#6aa056', 5);
  ctx.restore();
}
function sikke(ctx, x, y, r, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(Math.abs(Math.cos(t * 2)) * 0.6 + 0.4, 1);
  daire(ctx, 0, 0, r, '#f2c14e', Math.max(3, r * 0.12)); daire(ctx, 0, 0, r * 0.62, '#e0a830', 0);
  ctx.restore();
}
// kapılar: biri açılır, içinden sıcak ışık ve torba
function kapilarSahnesi(ctx, t, acik) {
  ctx.fillStyle = '#e8dcc4'; ctx.fillRect(-700, -700, W + 1400, 3200);
  ctx.fillStyle = '#cdb690'; ctx.fillRect(-700, 1500, W + 1400, 1200);
  ctx.beginPath(); ctx.moveTo(-700, 1500); ctx.lineTo(W + 700, 1500); boya(ctx, null, KONTUR, 6);
  [[-120, '#5a7a9a'], [200, '#8a5a3a'], [540, '#4e7a52'], [880, '#7a4a6a'], [1200, '#5a6a8a']].forEach(([x, r], i) => {
    const a = i === 2 ? acik : 0, w = 220, h = 400, y = 1500 - h;
    ctx.beginPath(); ctx.moveTo(x - w / 2 - 20, 1500); ctx.lineTo(x - w / 2 - 20, y); ctx.arc(x, y, w / 2 + 20, Math.PI, 0); ctx.lineTo(x + w / 2 + 20, 1500); ctx.closePath(); boya(ctx, '#d6c4a0', KONTUR, 6);
    ctx.beginPath(); ctx.moveTo(x - w / 2, 1500); ctx.lineTo(x - w / 2, y); ctx.arc(x, y, w / 2, Math.PI, 0); ctx.lineTo(x + w / 2, 1500); ctx.closePath(); boya(ctx, a > 0.01 ? '#fff0c0' : r, KONTUR, 6);
    if (a > 0.01) {
      const kw = w * (1 - 0.85 * a); ctx.beginPath(); ctx.rect(x - w / 2, y, kw, h); boya(ctx, r, KONTUR, 6);
      const g = ctx.createRadialGradient(x, 1350, 20, x, 1350, 520); g.addColorStop(0, `rgba(255,224,150,${0.45 * a})`); g.addColorStop(1, 'rgba(255,224,150,0)'); ctx.fillStyle = g; ctx.fillRect(x - 520, 830, 1040, 1040);
      torba(ctx, x + 30, 1440, 0.8 * a, false, a);
    }
  });
}
