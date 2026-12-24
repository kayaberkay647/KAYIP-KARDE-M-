// KIZ EVLAT — kare çizimi: çekimler, renk dünyası, sinema geçişleri (odak, açılan gül, şemsiye, ışık halkası, pencere, ağaç gövdesi, göğe yükseliş, anahtar deliği), altyazı
const FPS = 30, SURE = 24.7;
const KAPANIS = 0, TOPLAM_SURE = SURE + KAPANIS;   // kapanış kartı yok
let ANA, CTX, TA, TAC, TB, TBC, ALTYAZI_ACIK = true;

const tuval = (w = W, h = H) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
async function hazirla() {
  ANA = document.getElementById('c'); CTX = ANA.getContext('2d');
  [TA, TAC] = tuval(); [TB, TBC] = tuval();
  await Promise.all(['800 72px "Nunito"', '900 72px "Nunito"', '800 72px "Baloo 2"'].map(f => document.fonts.load(f, 'Aa ğüşıöçİĞÜŞÖÇ')));
  await document.fonts.ready;
  dokulariHazirla();
}

// ---- altyazı: sakin, yumuşakça belirip kaybolan krem yazı; [köşeli] sözler hikâyenin ışık renginde
const duzMetin = m => m.replace(/[\[\]]/g, '');
function satirBol(ctx, metin, enGen) {        // iki satıra bölünecekse satırlar dengeli olsun
  const g = m => ctx.measureText(duzMetin(m)).width, K = metin.split(' '); if (g(metin) <= enGen) return [metin]; let en = null; for (let i = 1; i < K.length; i++) { const a = K.slice(0, i).join(' '), b = K.slice(i).join(' '), w = Math.max(g(a), g(b)); if (!en || w < en[0]) en = [w, a, b]; } return [en[1], en[2]];
}
function altyaziCiz(ctx, t, ogeler, boyut = 72, y0 = 1500) {
  for (const o of ogeler) {
    if (t < o.a || t >= o.b) continue; const g = yumusak(aralik(t, o.a, o.a + 0.18)), alfa = g * (1 - yumusak(aralik(t, o.b - 0.1, o.b)));
    ctx.save(); ctx.font = `800 ${boyut}px ${YAZI_TIPI}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.globalAlpha = alfa; ctx.translate(W / 2, y0 + 10 * (1 - g)); const sat = satirBol(ctx, o.m, 860); let vur = false;
    sat.forEach((m, i) => { const y = (i - (sat.length - 1) / 2) * boyut * 1.14, L = m.split(/([\[\]])/), P = []; let x = -ctx.measureText(duzMetin(m)).width / 2; for (const q of L) { if (q === '[') { vur = true; continue; } if (q === ']') { vur = false; continue; } if (!q) continue; P.push([q, x, vur]); x += ctx.measureText(q).width; }
      ctx.save(); ctx.shadowColor = 'rgba(80,30,50,0.5)'; ctx.shadowBlur = 20; ctx.shadowOffsetY = 5; ctx.strokeStyle = '#6b2f48'; ctx.lineWidth = boyut * 0.2; for (const [q, X] of P) ctx.strokeText(q, X, y); ctx.restore(); for (const [q, X, v] of P) { ctx.fillStyle = v ? '#ffd27a' : '#fffaf0'; ctx.fillText(q, X, y); } });
    ctx.restore();
  }
}

// ---- tek çekimi çiz: dünya → renk tonu → tondan etkilenmeyen katman → ekran efektleri
function cekimCiz(ctx, c, t, dy = 0) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none';
  ctx.fillStyle = '#f3d9c8'; ctx.fillRect(0, 0, W, H);
  const L = t - c.a, u = sinirla(L / (c.b - c.a), -0.5, 1.5), k = c.kam(u, t); if (dy) k.sy += dy;
  ctx.save(); kamera(ctx, k); c.k = k; c.ciz(ctx, t, u); ctx.restore();
  tonla(ctx, c.ton === undefined ? tonDegeri(t) : c.ton);
  if (c.ust) { ctx.save(); kamera(ctx, k); c.ust(ctx, t, u); ctx.restore(); }
  if (c.on) { ctx.save(); c.on(ctx, t, u); ctx.restore(); }
}

// ---- geçişler: A (TA) → B (TB), u 0..1
let BL = null, BLC, BM, BMC;                     // odak: görüntüyü px kadar bulanık, a saydamlıkta, (px, py) çevresinde z kat çizer
function odak(ctx, im, px, a = 1, z = 1, mx = 540, my = 960) {
  if (!BL) { [BL, BLC] = tuval(W / 2, H / 2); [BM, BMC] = tuval(); } ctx.save(); ctx.globalAlpha = a; ctx.setTransform(z, 0, 0, z, mx * (1 - z), my * (1 - z)); ctx.imageSmoothingQuality = 'high';
  if (px < 0.4) ctx.drawImage(im, 0, 0); else { BMC.setTransform(1, 0, 0, 1, 0, 0); BMC.filter = 'none'; BMC.drawImage(im, 0, 0); if (px < 5) { BMC.filter = `blur(${px}px)`; BMC.drawImage(im, 0, 0); BMC.filter = 'none'; } else { BLC.filter = 'none'; BLC.drawImage(im, 0, 0, W / 2, H / 2); BLC.filter = `blur(${px / 2}px)`; BLC.drawImage(im, 0, 0, W / 2, H / 2); BMC.drawImage(BL, 0, 0, W, H); } ctx.drawImage(BM, 0, 0); }
  ctx.restore();
}
function lobYol(ctx, x, y, r, a) { const N = 7; for (let i = 0; i <= N * 12; i++) { const A = a + i * 6.2832 / (N * 12), q = r * (0.93 + 0.09 * Math.abs(Math.cos((A - a) * N / 2))); i ? ctx.lineTo(x + Math.cos(A) * q, y + Math.sin(A) * q) : ctx.moveTo(x + Math.cos(A) * q, y + Math.sin(A) * q); } ctx.closePath(); }
const GECISLER = {
  gul(ctx, u, o) {                              // tomurcuk büyür, açılır; yeni sahne gülün kalbinden doğar
    const [px, py] = o.p, e = Math.pow(u, 0.9), S = 26 * Math.exp(kar(0, 6.35, e)), cx = kar(px, 540, yumusak(u * 1.3)), cy = kar(py, 960, yumusak(u * 1.3)), ac = yumusak(aralik(u, 0.42, 0.9)), hr = S * 0.34 * ac; odak(ctx, TA, 14 * yumusak(aralik(u, 0.05, 0.45)), 1); if (hr > 1500) { ctx.drawImage(TB, 0, 0); return; }
    const K = [[1.0, 7, '#f9cdd3', '#e79aaa'], [0.8, 7, '#f4b3be', '#dc8397'], [0.61, 6, '#ee9dad', '#cf6f86'], [0.45, 6, '#e6869a', '#c05a74'], [0.32, 5, '#dc7089', '#ad4863']]; ctx.save(); ctx.globalAlpha = Math.min(1, u * 9); ctx.lineJoin = 'round';
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H); if (hr > 1) lobYol(ctx, cx, cy, hr, 0.3 * e + 0.2); ctx.clip('evenodd');
    K.forEach(([q, n, a, b], i) => { const d = q * (1 + 0.55 * ac * (1 - i * 0.1)) * S; if (d * 0.4 > 2300) return; const don = 0.5 * i + (i % 2 ? 0.28 : -0.28) * (e * 1.4); ctx.beginPath(); ctx.arc(cx, cy, d * 0.66, 0, 7); ctx.fillStyle = b; ctx.fill(); for (let k = 0; k <= n; k++) { const A = don + (k % n) * 6.2832 / n; ctx.save(); ctx.translate(cx, cy); ctx.rotate(A); if (k === n) { ctx.beginPath(); ctx.rect(0, -d * 1.4, d * 1.4, d * 1.4); ctx.clip(); } const w = d * 0.62; ctx.beginPath(); ctx.moveTo(d * 0.1, 0); ctx.bezierCurveTo(d * 0.24, -w, d * 0.9, -w * 1.06, d * 0.99, -w * 0.12); ctx.bezierCurveTo(d * 1.02, w * 0.9, d * 0.3, w * 0.98, d * 0.1, 0); ctx.closePath(); const g = ctx.createRadialGradient(0, 0, d * 0.2, 0, 0, d); g.addColorStop(0, b); g.addColorStop(0.62, a); g.addColorStop(1, hexKar(a, '#ffffff', 0.42)); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = 'rgba(150,56,82,0.42)'; ctx.lineWidth = Math.min(9, 1.4 + d * 0.006); ctx.stroke(); ctx.restore(); } });
    if (ac < 0.6) { const r = S * 0.24; ctx.globalAlpha *= 1 - yumusak(aralik(ac, 0.2, 0.6)); ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fillStyle = '#c4566f'; ctx.fill(); ctx.strokeStyle = 'rgba(122,34,62,0.6)'; ctx.lineWidth = Math.max(1.2, r * 0.07); ctx.lineCap = 'round'; ctx.beginPath(); for (let i = 0; i < 52; i++) { const A = i * 0.3 + e, q = r * (0.08 + i * 0.0176); ctx.lineTo(cx + Math.cos(A) * q, cy + Math.sin(A) * q); } ctx.stroke(); } ctx.restore();
    if (hr > 1) { ctx.save(); ctx.beginPath(); lobYol(ctx, cx, cy, hr, 0.3 * e + 0.2); ctx.clip(); odak(ctx, TB, 18 * yumusak(aralik(u, 0.95, 0.55)), 1, 1 + 0.16 * (1 - yumusak(aralik(u, 0.42, 1))), cx, cy); ctx.restore(); ctx.save(); ctx.beginPath(); lobYol(ctx, cx, cy, hr, 0.3 * e + 0.2); ctx.strokeStyle = 'rgba(255,240,236,0.85)'; ctx.lineWidth = 5 + 10 * ac; ctx.stroke(); ctx.restore(); }
    ctx.restore();
  },
  semsiye(ctx, u, o) {                          // pembe şemsiye üstümüze açılır; küçülüp kızın elindeki yerine iner
    const k = o.k, ey = k ? k.sy + (SEM[1] + 80 - k.hy) * k.z : 780, ex = k ? k.sx + (SEM[0] - 14 - k.hx) * k.z : 770, [px, py] = o.p, a = yumusak(aralik(u, 0, 0.5)), b = yumusak(aralik(u, 0.5, 0.97)), S = u < 0.5 ? kar(10, 1420, Math.pow(a, 1.5)) : Math.exp(kar(Math.log(1420), Math.log(262), b)), cx = u < 0.5 ? kar(px, 540, a) : kar(540, ex, b), cy = u < 0.5 ? kar(py, 900, a) : kar(900, ey, b), sol = 1 - yumusak(aralik(u, 0.84, 1)), yas = kar(1, 0.56, yumusak(aralik(u, 0.62, 0.95)));
    if (u < 0.5) odak(ctx, TA, 14 * a, 1); else odak(ctx, TB, 14 * (1 - yumusak(aralik(u, 0.5, 0.86))), 1); ctx.save(); ctx.globalAlpha = sol * Math.min(1, u * 10); ctx.translate(cx, cy); ctx.rotate(0.5 * yumusak(aralik(u, 0.6, 0.95))); ctx.scale(1, yas); ctx.rotate(1.1 * u - 0.55); ctx.scale(S / 500, S / 500); ctx.shadowColor = 'rgba(90,30,60,0.35)'; ctx.shadowBlur = 40; ctx.lineJoin = 'round';
    const N = 10, X = i => [Math.cos(i * 6.2832 / N) * 500, Math.sin(i * 6.2832 / N) * 500], M = i => [Math.cos((i + 0.5) * 6.2832 / N) * 448, Math.sin((i + 0.5) * 6.2832 / N) * 448]; ctx.beginPath(); ctx.moveTo(...X(0)); for (let i = 0; i < N; i++) ctx.quadraticCurveTo(...M(i), ...X(i + 1)); ctx.closePath(); ctx.fillStyle = '#ee8398'; ctx.fill(); ctx.shadowColor = 'transparent';
    for (let i = 0; i < N; i++) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(...X(i)); ctx.quadraticCurveTo(...M(i), ...X(i + 1)); ctx.closePath(); if (i % 2) { ctx.fillStyle = '#f8b4bf'; ctx.fill(); } ctx.strokeStyle = 'rgba(122,44,76,0.5)'; ctx.lineWidth = 3.4; ctx.stroke(); } ctx.fillStyle = 'rgba(255,255,255,0.88)'; for (let q = 1; q <= 4; q++) for (let i = 0; i < 5 * q; i++) { const A = (i + (q % 2) * 0.5) * 6.2832 / (5 * q), R = q * 102 - 10; ctx.beginPath(); ctx.arc(Math.cos(A) * R, Math.sin(A) * R, 13, 0, 7); ctx.fill(); }
    const g = ctx.createRadialGradient(-130, -150, 30, 0, 0, 510); g.addColorStop(0, 'rgba(255,255,255,0.34)'); g.addColorStop(0.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(120,30,70,0.2)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(...X(0)); for (let i = 0; i < N; i++) ctx.quadraticCurveTo(...M(i), ...X(i + 1)); ctx.fill(); ctx.beginPath(); ctx.arc(0, 0, 17, 0, 7); ctx.fillStyle = '#fbeee0'; ctx.fill(); ctx.strokeStyle = 'rgba(122,44,76,0.8)'; ctx.lineWidth = 4; ctx.stroke(); ctx.restore();
  },
  pencere(ctx, u, o) {                          // kış bahçesi küçülür: meğer pencereden bakıyormuşuz
    const k = o.k, [x, y, w, h] = o.r, X = k.sx + (x - k.hx) * k.z, Y = k.sy + (y - k.hy) * k.z, ww = w * k.z, hh = h * k.z, mx = X + ww / 2, my = Y + hh / 2, e = Math.pow(yumusak(u), 0.92), z0 = Math.max(W / ww, H / hh) * 1.16, z = Math.exp(kar(Math.log(z0), 0, e)), cx = kar(540, mx, yumusak(Math.min(1, e * 1.12))), cy = kar(960, my, yumusak(Math.min(1, e * 1.12)));
    odak(ctx, TB, Math.min(16, 5 * (z - 1)), 1, 1, 0, 0); ctx.save(); ctx.setTransform(z, 0, 0, z, cx - mx * z, cy - my * z); ctx.drawImage(TB, 0, 0); ctx.restore(); const RW = ww * z, RH = hh * z, L = cx - RW / 2, T = cy - RH / 2, q = Math.max(RW / W, RH / H) * kar(1 / 1.16, 1, yumusak(aralik(u, 0, 0.3))), al = 1 - yumusak(aralik(u, 0.62, 0.95));
    if (al > 0) { ctx.save(); ctx.globalAlpha = al; ctx.beginPath(); ctx.rect(L, T, RW, RH); ctx.clip(); ctx.drawImage(TA, cx - W * q / 2, cy - H * q / 2, W * q, H * q); ctx.restore(); const c = yumusak(aralik(u, 0.06, 0.3)) * al; ctx.save(); ctx.globalAlpha = c; ctx.strokeStyle = '#fff2e0'; const s = z * k.z; ctx.lineWidth = 16 * s; ctx.beginPath(); ctx.moveTo(cx, T); ctx.lineTo(cx, T + RH); ctx.moveTo(L, T + RH * 0.469); ctx.lineTo(L + RW, T + RH * 0.469); ctx.stroke(); ctx.lineWidth = 30 * s; ctx.strokeRect(L, T, RW, RH); ctx.restore(); }
  },
  delik(ctx, u, o) {                            // altın anahtar parlar; anahtar deliği biçiminde açılan ışıktan kapı görünür
    const [px, py] = o.p, v = yumusak(aralik(u, 0.16, 1)), S = 1 + 62 * Math.pow(v, 2.4) + 34 * v, cy = kar(py, 900, v); odak(ctx, TA, 10 * yumusak(aralik(u, 0.2, 0.7)), 1); const p = Math.sin(Math.PI * Math.min(1, u * 1.1)); ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, px, py, 520 + 700 * v, '#ffdf9a', 0.75 * p); ctx.restore(); if (v <= 0) return;
    const yol = (s, c = ctx) => { c.moveTo(px + 30 * s * 0.62, cy + 4 * s); c.arc(px, cy - 14 * s, 26 * s, 0.82, Math.PI - 0.82, true); c.lineTo(px - 27 * s, cy + 58 * s); c.quadraticCurveTo(px, cy + 64 * s, px + 27 * s, cy + 58 * s); c.closePath(); };
    ctx.save(); ctx.globalAlpha = Math.min(1, v * 9); ctx.beginPath(); yol(S * 1.0); ctx.save(); ctx.shadowColor = 'rgba(255,214,130,0.95)'; ctx.shadowBlur = 60; ctx.fillStyle = '#fff3cf'; ctx.fill(); ctx.restore(); ctx.clip(); const b = yumusak(aralik(u, 0.26, 0.6)); if (b > 0) odak(ctx, TB, 16 * yumusak(aralik(u, 0.95, 0.5)), b, 1 + 0.2 * (1 - v), 540, 900); ctx.restore(); ctx.save(); ctx.globalAlpha = Math.min(1, v * 9) * (1 - yumusak(aralik(u, 0.8, 1))); ctx.lineJoin = 'round'; for (const [w, r] of [[24, '#c98f35'], [15, '#f6cf6c'], [5, '#fff6d2']]) { ctx.strokeStyle = r; ctx.lineWidth = w * (0.6 + 1.5 * v); ctx.beginPath(); yol(S); ctx.stroke(); } ctx.restore();
  },
  govde(ctx, u) {                               // önden geçen ulu ağaç gövdesi (takip çekiminde doğal perde)
    const e = u < 0.5 ? 2 * u * u * 0.6 + u * 0.4 : 1 - (2 * (1 - u) * (1 - u) * 0.6 + (1 - u) * 0.4), x = kar(W + 480, -480, e);
    ctx.drawImage(TA, 0, 0); ctx.save(); ctx.beginPath(); ctx.rect(x, 0, W * 2, H); ctx.clip(); ctx.drawImage(TB, 0, 0); ctx.restore();
    const g = onbellek('gecis_govde', 960, H, g => { g.filter = 'blur(9px)'; const r = rastgele(90), gr = g.createLinearGradient(120, 0, 840, 0); gr.addColorStop(0, '#5a3d38'); gr.addColorStop(0.45, '#8a6458'); gr.addColorStop(0.75, '#a87e6a'); gr.addColorStop(1, '#6a4a44'); g.fillStyle = gr; g.beginPath(); g.moveTo(130, -40); g.quadraticCurveTo(190, 900, 90, H + 40); g.lineTo(870, H + 40); g.quadraticCurveTo(780, 900, 840, -40); g.fill(); for (let i = 0; i < 46; i++) { g.fillStyle = ['rgba(224,184,160,0.32)', 'rgba(74,44,44,0.32)'][i % 2]; g.beginPath(); g.ellipse(210 + r() * 540, r() * H, 22 + r() * 40, 40 + r() * 80, (r() - 0.5) * 0.6, 0, 7); g.fill(); } });
    ctx.drawImage(g, x - 480, 0);
  },
  goge(ctx, u) {                                // kamera göğe kalkar, gökte vakit değişir, yeni sahneye iner (kaydırma çekimlerin kendisinde)
    ctx.drawImage(TA, 0, 0); ctx.globalAlpha = yumusak(aralik(u, 0.4, 0.6)); ctx.drawImage(TB, 0, 0);
  },
  sis(ctx, u) {                                 // odak kaydırarak erime: A bulanıklaşır, B bulanıktan netleşir (çift görüntü oluşmaz)
    const e = yumusak(aralik(u, 0.3, 0.7)); odak(ctx, TA, 34 * yumusak(aralik(u, 0, 0.5)), 1); if (e > 0) odak(ctx, TB, 34 * yumusak(aralik(u, 1, 0.5)), e); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = `rgba(255,226,200,${0.08 * Math.sin(u * Math.PI)})`; ctx.fillRect(0, 0, W, H);
  },
  iceri(ctx, u, o) {                            // kameranın içeri süzülmesi: A büyüyüp yumuşarken B netleşerek yerine oturur
    const [px, py] = o.p || [540, 900], e = yumusak(u), z = 1 + (o.g || 0.55) * e * e; odak(ctx, TA, 30 * yumusak(aralik(u, 0.1, 0.55)), 1, z, px, py); const a = yumusak(aralik(u, 0.34, 0.74)); if (a > 0) odak(ctx, TB, 30 * yumusak(aralik(u, 0.98, 0.5)), a);
  },
  daire(ctx, u, o) {                            // ışık halkası: saatten güneşe, göğüsteki ışıktan gün doğumuna
    const [x, y] = o.p, v = yumusak(aralik(u, 0.24, 1)), r = (o.r0 || 120) * yumusak(aralik(u, 0, 0.3)) + 2250 * Math.pow(v, 2.1); ctx.drawImage(TA, 0, 0); ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, x, y, (o.r0 || 120) * (2.4 + 3 * u), '#ffcf7a', 0.75 * Math.sin(Math.PI * Math.min(1, u * 1.15))); ctx.restore();
    TBC.save(); TBC.setTransform(1, 0, 0, 1, 0, 0); TBC.globalCompositeOperation = 'destination-in'; const y0 = 10 + 190 * v, g = TBC.createRadialGradient(x, y, Math.max(0, r - y0), x, y, Math.max(1, r)); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)'); TBC.fillStyle = g; TBC.fillRect(0, 0, W, H); TBC.restore(); ctx.drawImage(TB, 0, 0); if (r > y0) { ctx.save(); ctx.globalAlpha = 0.96 * Math.pow(1 - v, 5); const q = ctx.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, '#fff8df'); q.addColorStop(0.75, '#ffe3a0'); q.addColorStop(1, 'rgba(255,214,130,0)'); ctx.fillStyle = q; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.restore(); }
    const a = Math.pow(1 - v, 1.4) * Math.min(1, u * 5); ctx.save(); ctx.globalCompositeOperation = 'screen'; for (const [k, w, c, q] of [[1, 34, '#ffb95a', 0.5], [0.985, 12, '#fff2cf', 0.9], [1.1, 8, '#ffd88f', 0.4]]) { ctx.strokeStyle = rgba(c, q * a); ctx.lineWidth = w * (1 + 1.4 * v); ctx.beginPath(); ctx.arc(x, y, Math.max(1, (r - y0 * 0.5) * k), 0, 7); ctx.stroke(); } ctx.restore();
  },
};

function kare(t) {
  const ctx = CTX; t = sinirla(t, 0, TOPLAM_SURE - 1e-4);
  let i = CEKIMLER.findIndex(c => t >= c.a && t < c.b); if (i < 0) i = CEKIMLER.length - 1;
  let g = null, A, B;                          // geçiş penceresi: kesme anının iki yanı
  for (const j of [i, i + 1]) { const c = CEKIMLER[j]; if (!c || !c.gec || j === 0) continue; const s = c.gec.s, a = c.a - s * (c.gec.o === undefined ? 0.5 : c.gec.o); if (t >= a && t < a + s) { g = c.gec; g.u = (t - a) / s; A = CEKIMLER[j - 1]; B = c; } }
  if (g) { const D = g.tip === 'goge' ? 2120 : 0; cekimCiz(TAC, A, t, D * yumusak(aralik(g.u, 0, 0.62))); cekimCiz(TBC, B, t, (D && D + 133) * (1 - yumusak(aralik(g.u, 0.38, 1)))); g.k = B.k; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.save(); GECISLER[g.tip](ctx, g.u, g); ctx.restore(); }
  else cekimCiz(ctx, CEKIMLER[i], t);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none';
  sonKat(ctx, t);
  if (ALTYAZI_ACIK) altyaziCiz(ctx, t, ALTYAZI);
}
