// SARILMAK — mekânlar: sonbahar şehir sokağı (röportaj), sıcak oturma odası, yan yana iki ev (sabah).
// Renkler düz ve sakin (göz yormasın); tabelalarda yazı yok.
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

// ---------------------------------------------------------------- sokak (röportaj): bulutlu sonbahar günü
function sokak(ctx, t) {
  const g = ctx.createLinearGradient(0, -300, 0, 900); g.addColorStop(0, '#b9c9d8'); g.addColorStop(1, '#e4e8ea');
  ctx.fillStyle = g; ctx.fillRect(-700, -700, W + 1400, 2000);
  bulutSeritleri(ctx, t, [[150, 90, 300], [700, 40, 260], [1000, 170, 220]], 'rgba(255,255,255,0.6)');
  // arka binalar: düz cepheler, pencere ızgarası, yazısız dükkân tabelaları
  const binalar = [[-420, 220, '#d8cbb6'], [-120, 120, '#c9b8a6'], [200, 260, '#d9d2c4'], [520, 160, '#bfb3a6'], [840, 210, '#d4c3ad'], [1160, 120, '#c8bba8']];
  for (const [x, ust, renk] of binalar) {
    ctx.beginPath(); ctx.rect(x, ust, 300, 1300 - ust); boya(ctx, renk, KONTUR, 6);
    ctx.fillStyle = rgba('#5b6b7a', 0.55);
    for (let yy = ust + 50; yy < 1000; yy += 120) for (let xx = x + 34; xx < x + 280; xx += 82) { ctx.beginPath(); ctx.roundRect(xx, yy, 48, 70, 4); ctx.fill(); }
    ctx.beginPath(); ctx.roundRect(x + 20, 1030, 260, 60, 8); boya(ctx, ['#c0644e', '#4f8a8b', '#d8a23a'][Math.abs(Math.round(x / 300)) % 3], KONTUR, 5);
    ctx.beginPath(); ctx.rect(x + 30, 1110, 240, 190); boya(ctx, '#8a9aa6', KONTUR, 5);
  }
  // çıplak ağaçlar, birkaç sarı yaprak
  for (const [x, s] of [[60, 1], [980, 1.1]]) {
    ctx.save(); ctx.translate(x, 1300); ctx.scale(s, s);
    tup(ctx, [[0, 0], [5, -380], [-10, -700]], 34, '#6a5444');
    tup(ctx, [[5, -380], [120, -560], [190, -720]], 18, '#6a5444');
    tup(ctx, [[-4, -500], [-130, -660], [-180, -800]], 16, '#6a5444');
    tup(ctx, [[-10, -700], [30, -900]], 12, '#6a5444');
    const r = rastgele(Math.round(x));
    for (let k = 0; k < 14; k++) { ctx.fillStyle = k % 2 ? '#e2b24a' : '#d48a3a'; ctx.beginPath(); ctx.ellipse((r() - 0.5) * 420, -560 - r() * 380, 12, 7, r() * 3, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
  }
  // kaldırım + yol
  ctx.fillStyle = '#c2bdb4'; ctx.fillRect(-700, 1300, W + 1400, 1500);
  ctx.beginPath(); ctx.moveTo(-700, 1300); ctx.lineTo(W + 700, 1300); boya(ctx, null, KONTUR, 6);
  ctx.strokeStyle = rgba('#7a6a58', 0.25); ctx.lineWidth = 4;
  for (let x = -600; x < W + 700; x += 160) { ctx.beginPath(); ctx.moveTo(x, 1300); ctx.lineTo(x - 120, 2200); ctx.stroke(); }
  // hafif sis (arka planı yumuşatır, karakter öne çıkar)
  ctx.fillStyle = 'rgba(238,240,242,0.28)'; ctx.fillRect(-700, -700, W + 1400, 2000);
}

// mikrofon: siyah sap + gri sünger (yazısız), elle tutulur; (x,y) süngerin merkezi
function mikrofon(ctx, x, y, s, aci = -0.35) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(aci); ctx.scale(s, s);
  ctx.beginPath(); ctx.roundRect(-26, 40, 52, 330, 20); boya(ctx, '#2a2a2e', KONTUR, 7);
  ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(-14, 60, 8, 290);
  ctx.beginPath(); ctx.roundRect(-34, 30, 68, 40, 10); boya(ctx, '#3a3a40', KONTUR, 7);
  ctx.beginPath(); ctx.arc(0, 0, 62, 0, Math.PI * 2); boya(ctx, '#55555c', KONTUR, 7);
  ctx.fillStyle = 'rgba(255,255,255,0.12)'; for (let k = 0; k < 18; k++) { const a = k * 2.4, r = 14 + (k % 4) * 11; ctx.beginPath(); ctx.arc(Math.cos(a) * r, Math.sin(a) * r, 4, 0, Math.PI * 2); ctx.fill(); }
  // tutan el (muhabir; kadraj dışından)
  ctx.beginPath(); ctx.roundRect(-46, 190, 92, 110, 40); boya(ctx, '#e8b892', KONTUR, 7);
  ctx.beginPath(); ctx.roundRect(-40, 300, 80, 200, 20); boya(ctx, '#4a5a7a', KONTUR, 7);
  ctx.restore();
}

// ---------------------------------------------------------------- oturma odası (sıcak)
function salon(ctx, t) {
  ctx.fillStyle = '#f2dfc2'; ctx.fillRect(-700, -700, W + 1400, 2200);
  ctx.fillStyle = rgba('#e2c9a6', 0.55); for (let x = -660; x < W + 700; x += 70) ctx.fillRect(x, -700, 26, 2200);
  // pencere + perde
  ctx.beginPath(); ctx.roundRect(70, 300, 330, 440, 10); boya(ctx, '#cfe6f2', KONTUR, 7);
  ctx.beginPath(); ctx.moveTo(235, 300); ctx.lineTo(235, 740); ctx.moveTo(70, 520); ctx.lineTo(400, 520); boya(ctx, null, KONTUR, 6);
  for (const [x0, sg] of [[40, 1], [430, -1]]) { ctx.beginPath(); ctx.moveTo(x0, 260); ctx.lineTo(x0 + sg * 90, 260); ctx.quadraticCurveTo(x0 + sg * 60, 520, x0 + sg * 110, 800); ctx.lineTo(x0, 800); ctx.closePath(); boya(ctx, '#c97a5a', KONTUR, 6); }
  ctx.beginPath(); ctx.roundRect(20, 240, 440, 26, 10); boya(ctx, '#8a5a3c', KONTUR, 6);
  // duvarda çerçeveli manzara
  ctx.beginPath(); ctx.rect(640, 380, 260, 190); boya(ctx, '#b0743c', KONTUR, 7);
  ctx.fillStyle = '#9cc6ea'; ctx.fillRect(660, 400, 220, 150); ctx.fillStyle = '#6aa06a'; ctx.beginPath(); ctx.moveTo(660, 550); ctx.lineTo(740, 470); ctx.lineTo(800, 520); ctx.lineTo(850, 480); ctx.lineTo(880, 550); ctx.closePath(); ctx.fill();
  // lamba
  tup(ctx, [[990, 1440], [990, 760]], 14, '#6a5444');
  ctx.beginPath(); ctx.moveTo(920, 760); ctx.lineTo(1060, 760); ctx.lineTo(1030, 640); ctx.lineTo(950, 640); ctx.closePath(); boya(ctx, '#f2d27a', KONTUR, 7);
  const ls = ctx.createRadialGradient(990, 720, 20, 990, 720, 300); ls.addColorStop(0, 'rgba(255,230,160,0.35)'); ls.addColorStop(1, 'rgba(255,230,160,0)'); ctx.fillStyle = ls; ctx.fillRect(690, 420, 600, 600);
  // koltuk (arkada)
  ctx.beginPath(); ctx.roundRect(130, 1000, 820, 300, 60); boya(ctx, '#7a9a8a', KONTUR, 7);
  ctx.beginPath(); ctx.roundRect(100, 1180, 880, 220, 40); boya(ctx, '#86a898', KONTUR, 7);
  for (const x of [70, 930]) { ctx.beginPath(); ctx.roundRect(x, 1090, 90, 320, 40); boya(ctx, '#6c8c7c', KONTUR, 7); }
  // ahşap zemin + halı
  ctx.fillStyle = '#c99a6a'; ctx.fillRect(-700, 1400, W + 1400, 900);
  ctx.beginPath(); ctx.moveTo(-700, 1400); ctx.lineTo(W + 700, 1400); boya(ctx, null, KONTUR, 6);
  ctx.strokeStyle = rgba('#7a5a3a', 0.3); ctx.lineWidth = 4; for (let y = 1460; y < 2200; y += 70) { ctx.beginPath(); ctx.moveTo(-700, y); ctx.lineTo(W + 700, y); ctx.stroke(); }
  ctx.beginPath(); ctx.ellipse(540, 1720, 620, 190, 0, 0, Math.PI * 2); boya(ctx, '#b5534c', KONTUR, 7);
  ctx.beginPath(); ctx.ellipse(540, 1720, 520, 140, 0, 0, Math.PI * 2); boya(ctx, null, '#e2b24a', 8);
}

// ---------------------------------------------------------------- yan yana iki ev (sabah): solda komşu, sağda amca
const EV = { zemin: 1440, komsuKapi: { x: 270, ust: 960 }, amcaKapi: { x: 760, ust: 960 }, amcaPencere: { x: 960, y: 640, w: 200, h: 230 } };
function ikiEv(ctx, t) {
  const g = ctx.createLinearGradient(0, -300, 0, 900); g.addColorStop(0, '#8fc3ea'); g.addColorStop(1, '#fbe8c8');
  ctx.fillStyle = g; ctx.fillRect(-700, -700, W + 1400, 2000);
  const gs = ctx.createRadialGradient(-80, 300, 20, -80, 300, 420); gs.addColorStop(0, 'rgba(255,236,170,0.9)'); gs.addColorStop(1, 'rgba(255,236,170,0)');
  ctx.fillStyle = gs; ctx.fillRect(-600, -200, 1100, 1000);
  bulutSeritleri(ctx, t, [[300, 150, 240], [880, 90, 200]], 'rgba(255,255,255,0.85)');
  const ev = (x0, x1, renk, cati) => {
    ctx.beginPath(); ctx.moveTo(x0 - 30, 420); ctx.lineTo((x0 + x1) / 2, 200); ctx.lineTo(x1 + 30, 420); ctx.closePath(); boya(ctx, cati, KONTUR, 7);
    ctx.beginPath(); ctx.rect(x0, 420, x1 - x0, EV.zemin - 420); boya(ctx, renk, KONTUR, 7);
    ctx.fillStyle = 'rgba(0,0,0,0.05)'; for (let y = 470; y < EV.zemin; y += 60) ctx.fillRect(x0, y, x1 - x0, 4);
  };
  ev(20, 500, '#cfe0ea', '#b5534c');
  ev(560, 1060, '#f2dca2', '#9a5a3a');
  // kapılar (içi karanlık; kanat açılabilir)
  for (const k of [EV.komsuKapi, EV.amcaKapi]) {
    ctx.beginPath(); ctx.roundRect(k.x - 105, k.ust - 20, 210, EV.zemin - k.ust + 20, [100, 100, 0, 0]); boya(ctx, '#e8e2d6', KONTUR, 7);
    ctx.beginPath(); ctx.roundRect(k.x - 85, k.ust, 170, EV.zemin - k.ust, [85, 85, 0, 0]); boya(ctx, '#4a3a32', KONTUR, 7);
    ctx.beginPath(); ctx.roundRect(k.x - 140, EV.zemin - 10, 280, 30, 6); boya(ctx, '#bdb4a6', KONTUR, 6);
  }
  // pencereler
  for (const [x, y] of [[110, 620], [420, 620], [EV.amcaPencere.x, EV.amcaPencere.y], [640, 620]]) {
    const w = 170, h = 210;
    ctx.beginPath(); ctx.rect(x - w / 2, y - h / 2, w, h); boya(ctx, '#7aa6c6', KONTUR, 7);
    ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.beginPath(); ctx.moveTo(x - w / 2 + 10, y + h / 2 - 20); ctx.lineTo(x - w / 2 + 50, y - h / 2 + 10); ctx.lineTo(x - w / 2 + 80, y - h / 2 + 10); ctx.lineTo(x - w / 2 + 40, y + h / 2 - 20); ctx.fill();
    ctx.beginPath(); ctx.rect(x - w / 2 - 14, y + h / 2, w + 28, 22); boya(ctx, '#e8e2d6', KONTUR, 6);
  }
  // saksılar
  for (const x of [80, 470, 600]) { ctx.beginPath(); ctx.moveTo(x - 40, EV.zemin - 70); ctx.lineTo(x + 40, EV.zemin - 70); ctx.lineTo(x + 30, EV.zemin); ctx.lineTo(x - 30, EV.zemin); ctx.closePath(); boya(ctx, '#c0644e', KONTUR, 6);
    daireKumesi(ctx, [[x - 22, EV.zemin - 100, 30], [x + 20, EV.zemin - 105, 30], [x, EV.zemin - 130, 32]], '#5f9a5a', 6); }
  // kaldırım + yol
  ctx.fillStyle = '#cfc6b6'; ctx.fillRect(-700, EV.zemin, W + 1400, 260);
  ctx.beginPath(); ctx.moveTo(-700, EV.zemin); ctx.lineTo(W + 700, EV.zemin); boya(ctx, null, KONTUR, 6);
  ctx.fillStyle = '#8a8a90'; ctx.fillRect(-700, EV.zemin + 260, W + 1400, 900);
  ctx.beginPath(); ctx.moveTo(-700, EV.zemin + 260); ctx.lineTo(W + 700, EV.zemin + 260); boya(ctx, null, KONTUR, 6);
  ctx.fillStyle = '#f2efe8'; for (let x = -640; x < W + 700; x += 260) ctx.fillRect(x, EV.zemin + 420, 140, 18);
}
// evin pencere çerçevesinin önü (içindeki kişiyi kırpmak için): önce kırp → kişiyi çiz → çerçeve
function pencereKirp(ctx) { const p = EV.amcaPencere; ctx.beginPath(); ctx.rect(p.x - 85, p.y - 105, 170, 210); ctx.clip(); }
function pencereCerceve(ctx) {
  const p = EV.amcaPencere;
  ctx.beginPath(); ctx.rect(p.x - 85, p.y - 105, 170, 210); boya(ctx, null, KONTUR, 7);
  ctx.beginPath(); ctx.rect(p.x - 99, p.y + 105, 198, 22); boya(ctx, '#e8e2d6', KONTUR, 6);
}
