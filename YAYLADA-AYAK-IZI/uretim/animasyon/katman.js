// YAYLADA AYAK İZİ — üst katmanlar: altyazı, filigran (buzlu levha + çıplak ayak izi), geçişler, renk tonu, vinyet, gren
const C = require('./cekirdek');
const { W, H, rgba, radyalGrad, kis, tohum } = C;

const FILIGRAN_AD = 'YAYLADA AYAK İZİ';
const RENK = { konusma: '#FCF8F0', ELA: '#DCEBFA' };

// ---------- altyazı ----------
function altyazi(ctx, kart, tur, kim, t) {
  const a = kis((t - kart.a) / 0.08) * kis((kart.b - t) / 0.1);
  if (a <= 0) return;
  let boy = 56;
  const stil = tur === 'ic' ? 'italic bold' : 'bold';
  ctx.save();
  ctx.font = `${stil} ${boy}px AltyaziSerif`;
  let gen = ctx.measureText(kart.metin).width;
  if (gen > 960) { boy = Math.floor(boy * 960 / gen); ctx.font = `${stil} ${boy}px AltyaziSerif`; }
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const x = W / 2, y = Math.round(H * 0.69);
  ctx.globalAlpha = a;
  ctx.lineJoin = 'round'; ctx.miterLimit = 2;
  ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 4;
  ctx.strokeStyle = '#1f150f'; ctx.lineWidth = 10; ctx.strokeText(kart.metin, x, y);
  ctx.shadowColor = 'transparent';
  ctx.fillStyle = tur === 'ic' ? (RENK[kim] || RENK.konusma) : RENK.konusma;
  ctx.fillText(kart.metin, x, y);
  ctx.restore();
}

// ---------- filigran: buzlu gece levhası "YAYLADA AYAK İZİ" ----------
// Gaz lambası gibi titreyerek belirir, ~17 sn durur, söner; bir solda bir sağda.
let LEVHA_W = 340; const LEVHA_H = 72;
let _levha = null;
function levha() {
  if (_levha) return _levha;
  { const o = C.createCanvas(10, 10).getContext('2d'); o.font = 'bold 30px Serif2'; o.letterSpacing = '2px'; LEVHA_W = Math.ceil(70 + o.measureText(FILIGRAN_AD).width + 34); }
  const c = C.createCanvas(LEVHA_W + 24, LEVHA_H + 24), x = c.getContext('2d');
  x.translate(12, 12);
  // gölge + emaye gövde
  x.fillStyle = 'rgba(0,0,0,0.35)'; x.fill(C.yuvarlakDik(3, 5, LEVHA_W, LEVHA_H, 14));
  x.fillStyle = C.dogrusalGrad(x, 0, 0, 0, LEVHA_H, [[0, '#1c2c44'], [1, '#0a1322']]); x.fill(C.yuvarlakDik(0, 0, LEVHA_W, LEVHA_H, 14));
  x.strokeStyle = '#cfe6ff'; x.lineWidth = 3; x.stroke(C.yuvarlakDik(6, 6, LEVHA_W - 12, LEVHA_H - 12, 10));
  // emaye parlaklığı + iki vida
  x.fillStyle = C.dogrusalGrad(x, 0, 6, 0, LEVHA_H * 0.5, [[0, 'rgba(255,255,255,0.13)'], [1, 'rgba(255,255,255,0)']]); x.fill(C.yuvarlakDik(8, 8, LEVHA_W - 16, LEVHA_H * 0.5, 8));
  for (const vx of [18, LEVHA_W - 18]) { x.fillStyle = '#c9c3b4'; x.beginPath(); x.arc(vx, LEVHA_H / 2, 4.5, 0, 7); x.fill(); x.strokeStyle = '#6b6658'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(vx - 3, LEVHA_H / 2); x.lineTo(vx + 3, LEVHA_H / 2); x.stroke(); }
  // çıplak ayak izi simgesi (buz mavisi daire içinde)
  x.save(); x.translate(44, LEVHA_H / 2 + 1); x.fillStyle = '#7fb6e6'; x.beginPath(); x.arc(0, 0, 18, 0, 7); x.fill();
  x.strokeStyle = 'rgba(255,255,255,0.7)'; x.lineWidth = 1.5; x.beginPath(); x.arc(0, 0, 18, 0, 7); x.stroke();
  x.rotate(0.18); x.fillStyle = '#f4f8fc';
  x.beginPath(); x.ellipse(1, 4, 6, 9.5, 0, 0, 7); x.fill();          // taban
  x.beginPath(); x.ellipse(0, -4, 6.4, 5, 0, 0, 7); x.fill();         // ön ayak
  [[-5.5, -11.5, 2.6], [-1.2, -13, 2.2], [2.6, -12.4, 1.9], [5.6, -10.6, 1.6], [7.8, -8, 1.4]].forEach(([px, py, r]) => { x.beginPath(); x.arc(px, py, r, 0, 7); x.fill(); });
  x.restore();
  // yazı
  x.font = 'bold 30px Serif2'; x.fillStyle = '#f4efe2'; x.textBaseline = 'middle'; x.textAlign = 'left';
  x.letterSpacing = '2px'; x.fillText(FILIGRAN_AD, 70, LEVHA_H / 2 + 2);
  _levha = c; return c;
}
// yanış titreşimi: 0..1 (u = yanmadan bu yana sn)
function titreme(u) {
  if (u < 0) return 0;
  const adim = [[0, 0.9], [0.05, 0.15], [0.11, 1], [0.16, 0.35], [0.22, 1]];
  let v = 0; for (const [a, d] of adim) if (u >= a) v = d;
  return v;
}
function filigran(ctx, t, gizle) {
  if (gizle) return;
  const PER = 18, n = Math.floor(t / PER), u = t - n * PER;
  const sol = n % 2 === 0;
  const bas = n === 0 ? 0.15 : 0.55;           // ilk yanış hemen, sonrakiler kısa karanlıktan sonra
  const son = PER - 0.35;                        // söner
  let a = titreme(u - bas);
  if (u > son) a *= 1 - kis((u - son) / 0.22);
  if (a <= 0) return;
  const lv = levha();
  const x = sol ? 36 : W - 36 - LEVHA_W, y = 118;
  ctx.save();
  // ampul ışığı gibi sıcak hale (yanarken parlak, sonra sakinleşir)
  const parla = kis(1 - (u - bas - 0.22) / 0.8) * a;
  if (parla > 0) C.isik(ctx, x + LEVHA_W / 2, y + LEVHA_H / 2, 230, '#bfe0ff', 0.26 * parla, 'screen');
  ctx.globalAlpha = 0.82 * a;
  ctx.drawImage(lv, x - 12, y - 12);
  ctx.restore();
}

// ---------- geçişler ----------
function gecis(ctx, tur, u) {
  if (tur === 'acilis') { const a = 1 - kis(u / 0.35); if (a > 0) { ctx.fillStyle = `rgba(0,0,0,${a})`; ctx.fillRect(0, 0, W, H); } }
  else if (tur === 'siyah') { const a = 1 - C.yumusak(u / 0.5); if (a > 0) { ctx.fillStyle = `rgba(0,0,0,${a})`; ctx.fillRect(0, 0, W, H); } }
  else if (tur === 'flas') {
    const a = u < 0.035 ? 0.92 : 0.92 * (1 - kis((u - 0.035) / 0.17));
    if (a > 0) { ctx.fillStyle = `rgba(255,253,248,${a})`; ctx.fillRect(0, 0, W, H); }
    const b = 0.35 * (1 - kis(u / 0.45)); if (b > 0) { ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = `rgba(255,250,240,${b})`; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  }
}

// ---------- renk tonları ----------
function anıTonu(ctx, guc = 1, tur = 'ani') {
  ctx.save();
  ctx.globalCompositeOperation = 'saturation'; ctx.fillStyle = `rgba(128,128,128,${0.62 * guc})`; ctx.fillRect(0, 0, W, H);
  ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = tur === 'ani' ? `rgba(170,190,215,${0.55 * guc})` : `rgba(200,195,210,${0.4 * guc})`; ctx.fillRect(0, 0, W, H);
  ctx.globalCompositeOperation = 'screen';
  ctx.fillStyle = radyalGrad(ctx, W / 2, H / 2, H * 0.3, H * 0.72, [[0, 'rgba(200,215,235,0)'], [1, `rgba(200,215,235,${0.55 * guc})`]]); ctx.fillRect(0, 0, W, H);
  ctx.restore();
}
function vinyet(ctx, guc = 0.35) {
  ctx.save(); ctx.fillStyle = radyalGrad(ctx, W / 2, H * 0.48, H * 0.28, H * 0.78, [[0, 'rgba(10,6,4,0)'], [1, `rgba(10,6,4,${guc})`]]); ctx.fillRect(0, 0, W, H); ctx.restore();
}
function gren(ctx, kare, guc = 0.045) {
  const g = C.gren(); const r = tohum(kare * 13 + 1);
  ctx.save(); ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = guc;
  const ox = Math.floor(r() * 512), oy = Math.floor(r() * 512);
  for (let y = -oy; y < H; y += 512) for (let x = -ox; x < W; x += 512) ctx.drawImage(g, x, y);
  ctx.restore();
}

module.exports = { altyazi, filigran, gecis, anıTonu, vinyet, gren, FILIGRAN_AD };
