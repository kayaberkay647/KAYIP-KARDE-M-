// BENİM BABAM — mekânlar: anlatıcının sahnesi (koyu fon, yumuşak ışık sütunları, deri koltuk) ve anıdaki eski ev
// (duvar kâğıdı, sedir, kapı, takvim). Renkler düz ve sakin (göz yormasın); logo/yazı yok.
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

// ---------------------------------------------------------------- sahne (anlatıcı)
const SAHNE = { zemin: 1600, oturak: 1385, x: 540 };
function sahne(ctx, t) {
  ctx.fillStyle = '#1e2240'; ctx.fillRect(-700, -700, W + 1400, 2400);
  // yumuşak ışık sütunları (kırmızı / mavi, sabit; yanıp sönme yok)
  for (let k = -6; k <= 12; k++) {
    const x = k * 130, renk = k % 2 ? 'rgba(200,70,80,0.35)' : 'rgba(80,120,220,0.3)';
    const g = ctx.createLinearGradient(x, 0, x + 60, 0); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.5, renk); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(x, -700, 60, 2300);
  }
  // ahşap lambri
  ctx.beginPath(); ctx.rect(-700, 1060, W + 1400, SAHNE.zemin - 1060); boya(ctx, '#7a4a2e', KONTUR, 7);
  ctx.strokeStyle = rgba(KONTUR, 0.4); ctx.lineWidth = 5; for (let x = -660; x < W + 700; x += 120) { ctx.beginPath(); ctx.moveTo(x, 1080); ctx.lineTo(x, SAHNE.zemin); ctx.stroke(); }
  ctx.beginPath(); ctx.rect(-700, 1040, W + 1400, 30); boya(ctx, '#9a6a44', KONTUR, 6);
  const sp = ctx.createRadialGradient(540, 900, 60, 540, 900, 760); sp.addColorStop(0, 'rgba(255,230,180,0.28)'); sp.addColorStop(1, 'rgba(255,230,180,0)');
  ctx.fillStyle = sp; ctx.fillRect(-400, 0, 1900, 1900);
  // sahne zemini
  ctx.fillStyle = '#4a3a3a'; ctx.fillRect(-700, SAHNE.zemin, W + 1400, 1200);
  ctx.beginPath(); ctx.moveTo(-700, SAHNE.zemin); ctx.lineTo(W + 700, SAHNE.zemin); boya(ctx, null, KONTUR, 6);
  ctx.beginPath(); ctx.ellipse(540, SAHNE.zemin + 120, 520, 80, 0, 0, Math.PI * 2); ctx.fillStyle = 'rgba(255,230,180,0.12)'; ctx.fill();
}
function derKoltukArka(ctx, x) {
  const o = SAHNE.oturak;
  ctx.beginPath(); ctx.roundRect(x - 230, o - 420, 460, 450, [70, 70, 20, 20]); boya(ctx, '#c9b89a', KONTUR, 7);
  ctx.beginPath(); ctx.roundRect(x - 250, o - 20, 500, 150, 34); boya(ctx, '#d6c6a8', KONTUR, 7);
  for (const dx of [-170, 170]) tup(ctx, [[x + dx, o + 130], [x + dx, SAHNE.zemin]], 22, '#4a3424');
}
function derKoltukKol(ctx, x) { const o = SAHNE.oturak; for (const sg of [-1, 1]) { ctx.beginPath(); ctx.roundRect(x + sg * 230 - 50, o - 150, 100, 280, 36); boya(ctx, '#bfae90', KONTUR, 7); } }

// ---------------------------------------------------------------- eski ev (anı): duvar kâğıdı, sedir, pencere, takvim, kapı
const EV = { zemin: 1560, kapi: { x: 900, ust: 760, w: 240 } };
function eskiEv(ctx, t, kapiAcik = 0) {
  ctx.fillStyle = '#ead6b0'; ctx.fillRect(-700, -700, W + 1400, EV.zemin + 700);
  ctx.fillStyle = rgba('#d9bf92', 0.7);
  for (let y = -680; y < EV.zemin; y += 90) for (let x = -680 + ((y / 90) % 2 ? 45 : 0); x < W + 700; x += 90) { ctx.beginPath(); ctx.moveTo(x, y - 14); ctx.lineTo(x + 10, y); ctx.lineTo(x, y + 14); ctx.lineTo(x - 10, y); ctx.closePath(); ctx.fill(); }
  // pencere (sol üst) + perde
  ctx.beginPath(); ctx.roundRect(110, 360, 300, 360, 10); boya(ctx, '#bfe0f0', KONTUR, 7);
  ctx.beginPath(); ctx.moveTo(260, 360); ctx.lineTo(260, 720); ctx.moveTo(110, 540); ctx.lineTo(410, 540); boya(ctx, null, KONTUR, 6);
  for (const [x0, sg] of [[90, 1], [430, -1]]) { ctx.beginPath(); ctx.moveTo(x0, 330); ctx.lineTo(x0 + sg * 70, 330); ctx.quadraticCurveTo(x0 + sg * 40, 540, x0 + sg * 80, 760); ctx.lineTo(x0, 760); ctx.closePath(); boya(ctx, '#d98a7a', KONTUR, 6); }
  // süpürgelik + halı zemin
  ctx.fillStyle = '#a0523e'; ctx.fillRect(-700, EV.zemin, W + 1400, 1200);
  ctx.strokeStyle = rgba('#e8c27a', 0.5); ctx.lineWidth = 8; ctx.strokeRect(-100, EV.zemin + 60, 1280, 500);
  ctx.beginPath(); ctx.rect(-700, EV.zemin - 30, W + 1400, 30); boya(ctx, '#8a5a3c', KONTUR, 6);
  // kapı
  const k = EV.kapi, x0 = k.x - k.w / 2;
  const ic = ctx.createLinearGradient(0, k.ust, 0, EV.zemin); ic.addColorStop(0, '#3a2a22'); ic.addColorStop(1, '#5a4434');
  ctx.beginPath(); ctx.rect(x0, k.ust, k.w, EV.zemin - k.ust); boya(ctx, ic, KONTUR, 7);
  ctx.beginPath(); ctx.rect(x0 - 26, k.ust - 26, k.w + 52, 26); boya(ctx, '#8a5a3c', KONTUR, 6);
  for (const x of [x0 - 26, x0 + k.w]) { ctx.beginPath(); ctx.rect(x, k.ust, 26, EV.zemin - k.ust); boya(ctx, '#8a5a3c', KONTUR, 6); }
  this_kapiKanat = { x0, w: k.w * (1 - 0.82 * kapiAcik) };
}
let this_kapiKanat = null;
// kapı kanadı: menteşe sağda; kişiler kapı boşluğundan sonra, kanattan önce/sonra çizilebilir
function kapiKanadi(ctx) {
  const k = EV.kapi, kn = this_kapiKanat; if (!kn) return;
  const x1 = k.x + k.w / 2, x0 = x1 - kn.w;
  ctx.beginPath(); ctx.rect(x0, k.ust, kn.w, EV.zemin - k.ust); boya(ctx, '#a0683e', KONTUR, 7);
  if (kn.w > 60) {
    ctx.strokeStyle = rgba(KONTUR, 0.45); ctx.lineWidth = 5;
    ctx.strokeRect(x0 + kn.w * 0.15, k.ust + 60, kn.w * 0.7, 300); ctx.strokeRect(x0 + kn.w * 0.15, k.ust + 420, kn.w * 0.7, 300);
    daire(ctx, x0 + kn.w * 0.12, k.ust + 420, 12, '#d8b04a', 4);
  }
}
// sedir (sol): minderli uzun divan
function sedir(ctx, x0, x1, oturak) {
  ctx.beginPath(); ctx.roundRect(x0, oturak - 260, x1 - x0, 290, 26); boya(ctx, '#7a3a46', KONTUR, 7);
  for (let x = x0 + 20; x < x1 - 60; x += 160) { ctx.beginPath(); ctx.roundRect(x, oturak - 230, 140, 140, 30); boya(ctx, '#c9a23a', KONTUR, 6); daire(ctx, x + 70, oturak - 160, 14, '#7a3a46', 4); }
  ctx.beginPath(); ctx.roundRect(x0 - 10, oturak - 20, x1 - x0 + 20, 120, 24); boya(ctx, '#8a4a56', KONTUR, 7);
  ctx.beginPath(); ctx.rect(x0 + 10, oturak + 100, x1 - x0 - 20, EV.zemin - oturak - 100); boya(ctx, '#6a3440', KONTUR, 7);
}
// duvar takvimi: yaprak üstünde ay adı (yumuşak geçişle değişir)
function takvim(ctx, x, y, aylar, u) {
  ctx.beginPath(); ctx.rect(x - 110, y - 20, 220, 300); boya(ctx, '#fbf7ef', KONTUR, 7);
  ctx.beginPath(); ctx.rect(x - 110, y - 20, 220, 70); boya(ctx, '#d9534f', KONTUR, 7);
  daire(ctx, x, y - 34, 12, '#3a2a22', 3);
  const i = Math.min(aylar.length - 1, Math.floor(u)), f = u - Math.floor(u);
  const yaz = (m, a) => { ctx.save(); ctx.globalAlpha = a; ctx.font = `800 40px ${YAZI_TIPI}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#ffffff'; ctx.fillText(m, x, y + 16); ctx.fillStyle = KONTUR; ctx.font = `800 120px ${YAZI_TIPI}`; ctx.fillText('1', x, y + 170); ctx.restore(); };
  if (i + 1 < aylar.length && f > 0.75) { const g = yumusak((f - 0.75) / 0.25); yaz(aylar[i], 1 - g); yaz(aylar[i + 1], g); } else yaz(aylar[i], 1);
}
// anı süzgeci: hafif sıcak ton (geçmiş)
function aniTonu(ctx) { ctx.fillStyle = 'rgba(214,160,96,0.14)'; ctx.fillRect(-700, -700, W + 1400, 3200); }
