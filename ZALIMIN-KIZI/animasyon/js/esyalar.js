// ZALIMIN KIZI — eşyalar: açık mavi scooter (önden), lens, şırınga, rüzgâr çizgileri, kart, bağırma balonu, dönen etiket

// scooter önden görünüm — sürücünün yerel koordinatında çizilir (boyun dibi 0,0; birim R). insanCiz'de onKol olarak verilir:
// dizler ve ayaklar bacak kalkanının iki yanından görünür; gidon kapağında yanan far, iki yanda ayna
const SCOOTER = { ana: '#86c9ea', isik: '#a6d9f1', koyu: '#69afd2', krom: '#c9ccd2' };
function scooterOn(ctx, R, t, K, far = 1) {
  const S = SCOOTER, L = v => v * R;
  // dizler + ayaklar (kalkanın arkasında)
  for (const sg of [-1, 1]) {
    tup(ctx, [[sg * L(0.55), L(3.2)], [sg * L(1.3), L(4.0)], [sg * L(1.15), L(5.3)]], L(0.62), K.alt);
    ctx.beginPath(); ctx.ellipse(sg * L(1.2), L(5.42), L(0.36), L(0.2), 0, 0, Math.PI * 2); boya(ctx, K.ayakkabi, KONTUR, LW);
  }
  // ön tekerlek + çamurluk
  ctx.beginPath(); ctx.roundRect(L(-0.26), L(5.5), L(0.52), L(1.45), L(0.2)); boya(ctx, '#2c2d33', KONTUR, LW);
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.ellipse(0, L(6.98), L(1.1), L(0.16), 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(L(-0.5), L(6.0)); ctx.quadraticCurveTo(L(-0.5), L(5.15), 0, L(5.1)); ctx.quadraticCurveTo(L(0.5), L(5.15), L(0.5), L(6.0)); ctx.lineTo(L(0.34), L(6.05)); ctx.quadraticCurveTo(L(0.3), L(5.45), 0, L(5.42)); ctx.quadraticCurveTo(L(-0.3), L(5.45), L(-0.34), L(6.05)); ctx.closePath();
  boya(ctx, S.ana, KONTUR, LW);
  // bacak kalkanı
  ctx.beginPath(); ctx.moveTo(L(-0.95), L(2.55)); ctx.quadraticCurveTo(0, L(2.35), L(0.95), L(2.55));
  ctx.bezierCurveTo(L(1.15), L(3.6), L(0.95), L(4.8), L(0.62), L(5.35)); ctx.quadraticCurveTo(0, L(5.55), L(-0.62), L(5.35));
  ctx.bezierCurveTo(L(-0.95), L(4.8), L(-1.15), L(3.6), L(-0.95), L(2.55)); ctx.closePath();
  boya(ctx, S.ana, KONTUR, LW);
  ctx.fillStyle = S.isik; ctx.beginPath(); ctx.ellipse(L(-0.45), L(3.4), L(0.16), L(0.7), -0.1, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(L(-0.08), L(2.7)); ctx.lineTo(L(-0.08), L(4.9)); ctx.moveTo(L(0.08), L(2.7)); ctx.lineTo(L(0.08), L(4.9)); boya(ctx, null, S.koyu, LW * 0.6);
  // aynalar
  for (const sg of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(sg * L(1.2), L(2.05)); ctx.lineTo(sg * L(1.7), L(0.75)); boya(ctx, null, KONTUR, L(0.09) + LW); ctx.beginPath(); ctx.moveTo(sg * L(1.2), L(2.05)); ctx.lineTo(sg * L(1.7), L(0.75)); boya(ctx, null, S.krom, L(0.09));
    ctx.beginPath(); ctx.ellipse(sg * L(1.75), L(0.55), L(0.3), L(0.24), sg * 0.3, 0, Math.PI * 2); boya(ctx, S.krom, KONTUR, LW);
    ctx.beginPath(); ctx.ellipse(sg * L(1.75), L(0.55), L(0.2), L(0.15), sg * 0.3, 0, Math.PI * 2); boya(ctx, '#d9ecf5', null, 0);
  }
  // gidon borusu + elcikler
  ctx.beginPath(); ctx.moveTo(L(-1.95), L(2.1)); ctx.lineTo(L(1.95), L(2.1)); boya(ctx, null, KONTUR, L(0.16) + LW); ctx.beginPath(); ctx.moveTo(L(-1.95), L(2.1)); ctx.lineTo(L(1.95), L(2.1)); boya(ctx, null, '#5f636b', L(0.16));
  // gidon kapağı + far
  ctx.beginPath(); ctx.moveTo(L(-1.05), L(2.45)); ctx.quadraticCurveTo(L(-1.0), L(1.65), 0, L(1.55)); ctx.quadraticCurveTo(L(1.0), L(1.65), L(1.05), L(2.45)); ctx.quadraticCurveTo(0, L(2.75), L(-1.05), L(2.45)); ctx.closePath();
  boya(ctx, S.ana, KONTUR, LW);
  ctx.fillStyle = S.isik; ctx.beginPath(); ctx.ellipse(L(-0.45), L(1.85), L(0.3), L(0.09), -0.15, 0, Math.PI * 2); ctx.fill();
  if (far > 0) {
    const gl = ctx.createRadialGradient(0, L(2.12), 0, 0, L(2.12), L(1.4));
    gl.addColorStop(0, `rgba(255,236,170,${0.55 * far})`); gl.addColorStop(1, 'rgba(255,236,170,0)');
    ctx.fillStyle = gl; ctx.fillRect(L(-1.4), L(0.7), L(2.8), L(2.8));
  }
  ctx.beginPath(); ctx.arc(0, L(2.12), L(0.36), 0, Math.PI * 2); boya(ctx, S.krom, KONTUR, LW);
  ctx.beginPath(); ctx.arc(0, L(2.12), L(0.26), 0, Math.PI * 2); boya(ctx, far > 0 ? '#fff4c8' : '#e8eef2', KONTUR, LW * 0.6);
  ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.beginPath(); ctx.arc(L(-0.08), L(2.04), L(0.07), 0, Math.PI * 2); ctx.fill();
}

// rüzgâr çizgileri (sürücünün iki yanında, yavaş akar)
function ruzgar(ctx, x, y, R, t, alfa = 1) {
  if (alfa <= 0.01) return;
  ctx.save(); ctx.globalAlpha = alfa * 0.6; ctx.strokeStyle = '#ffffff'; ctx.lineCap = 'round'; ctx.lineWidth = 6;
  for (let i = 0; i < 6; i++) {
    const sg = i % 2 ? 1 : -1, u = ((t * 0.9 + i * 0.37) % 1), yy = y + (-1.5 + i * 0.7) * R;
    const x0 = x + sg * (2.2 + u * 1.6) * R;
    ctx.globalAlpha = alfa * 0.55 * Math.sin(u * Math.PI);
    ctx.beginPath(); ctx.moveTo(x0, yy); ctx.lineTo(x0 + sg * 0.9 * R, yy + 0.15 * R); ctx.stroke();
  }
  ctx.restore();
}

// kontak lens: yarı saydam mavi disk
function lens(ctx, x, y, r, alfa = 1) {
  if (alfa <= 0.01) return;
  ctx.save(); ctx.globalAlpha = alfa;
  ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.9, 0, 0, Math.PI * 2); ctx.fillStyle = 'rgba(79,195,247,0.55)'; ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = KONTUR; ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.beginPath(); ctx.ellipse(x - r * 0.35, y - r * 0.35, r * 0.22, r * 0.12, -0.6, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// şırınga (dolgu): (x, y) iğne ucu, aci yönü, s boy, bas 0..1 piston
function siringa(ctx, x, y, s, aci, bas = 0, olcek = 1) {
  if (olcek <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(aci); ctx.scale(olcek, olcek);
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(s * 0.28, 0); boya(ctx, null, KONTUR, 7); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(s * 0.28, 0); boya(ctx, null, '#c9ccd2', 3);
  ctx.beginPath(); ctx.roundRect(s * 0.28, -s * 0.11, s * 0.62, s * 0.22, s * 0.04); boya(ctx, 'rgba(235,248,255,0.9)', KONTUR, 6);
  ctx.fillStyle = 'rgba(242,122,155,0.75)'; ctx.fillRect(s * 0.3, -s * 0.09, s * 0.58 * (1 - 0.8 * bas), s * 0.18);
  for (let k = 1; k < 5; k++) { ctx.beginPath(); ctx.moveTo(s * (0.3 + k * 0.11), -s * 0.11); ctx.lineTo(s * (0.3 + k * 0.11), -s * 0.03); boya(ctx, null, KONTUR, 3); }
  const px = s * (0.9 - 0.45 * bas);
  ctx.beginPath(); ctx.rect(px, -s * 0.04, s * 0.5, s * 0.08); boya(ctx, '#e8eef2', KONTUR, 5);
  ctx.beginPath(); ctx.roundRect(px + s * 0.48, -s * 0.15, s * 0.07, s * 0.3, s * 0.02); boya(ctx, '#e8eef2', KONTUR, 5);
  ctx.beginPath(); ctx.roundRect(s * 0.86, -s * 0.2, s * 0.06, s * 0.4, s * 0.02); boya(ctx, '#e8eef2', KONTUR, 5);
  ctx.restore();
}

// dönen etiket: önce "on" yüzü, u>0.5'ten sonra "arka" yüzü (kart gibi çevrilir)
function donenEtiket(ctx, x, y, w, h, u, on, arka, olcek = 1) {
  if (olcek <= 0.01) return;
  const c = Math.cos(Math.PI * sinirla(u)), yuz = u < 0.5 ? on : arka;
  ctx.save(); ctx.translate(x, y); ctx.scale(olcek * Math.max(0.03, Math.abs(c)), olcek * (1 + 0.06 * Math.sin(Math.PI * sinirla(u))));
  ctx.fillStyle = 'rgba(58,42,34,0.25)'; ctx.beginPath(); ctx.roundRect(-w / 2 + 6, -h / 2 + 8, w, h, 22); ctx.fill();
  ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 22); boya(ctx, yuz.renk, KONTUR, 6);
  if (yuz.ust) { ctx.font = `800 ${h * 0.2}px ${YAZI_TIPI}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = yuz.ustRenk || KONTUR; ctx.fillText(yuz.ust, 0, -h * 0.25); }
  yaziKonturlu(ctx, yuz.yazi, 0, yuz.ust ? h * 0.1 : 2, h * (yuz.ust ? 0.34 : 0.42), yuz.yaziRenk || '#ffffff', 5);
  ctx.restore();
}

// yuvarlak köşeli kart: üstte büyük yazı, altta küçük
function kart(ctx, x, y, w, h, renk, buyuk, kucuk, olcek, aci = 0, yaziRenk = '#ffffff') {
  if (olcek <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(olcek, olcek); ctx.rotate(derece(aci));
  ctx.fillStyle = 'rgba(58,42,34,0.25)'; ctx.beginPath(); ctx.roundRect(-w / 2 + 8, -h / 2 + 10, w, h, 26); ctx.fill();
  ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 26); boya(ctx, renk, KONTUR, 7);
  if (kucuk) {
    yaziKonturlu(ctx, buyuk, 0, -h * 0.12, h * 0.42, yaziRenk, 6);
    ctx.font = `800 ${h * 0.2}px ${YAZI_TIPI}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = KONTUR; ctx.fillText(kucuk, 0, h * 0.28);
  } else yaziKonturlu(ctx, buyuk, 0, 2, h * 0.5, yaziRenk, 6);
  ctx.restore();
}

// köşeli bağırma balonu (içinde kısa yazı)
function bagirmaBalonu(ctx, x, y, w, h, kx, ky, olcek, metin, renk = '#ffffff') {
  if (olcek <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(olcek, olcek);
  const n = 16, ux = (kx - x) / olcek, uy = (ky - y) / olcek, ka = Math.atan2(uy, ux);
  ctx.beginPath();
  for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI * 2, r = i % 2 ? 0.82 : 1.0;
    const px = Math.cos(a) * w / 2 * r, py = Math.sin(a) * h / 2 * r;
    let d = Math.abs(((a - ka + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
    if (d < 0.2) { ctx.lineTo(ux, uy); continue; }
    i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
  }
  ctx.closePath(); boya(ctx, renk, KONTUR, 7);
  if (metin) yaziKonturlu(ctx, metin, 0, 4, Math.min(h * 0.34, w * 0.9 / Math.max(3, metin.length) * 1.7), STIL.kirmizi, h * 0.03);
  ctx.restore();
}
