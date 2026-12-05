// KAPICI DAİRESİ 2. Bölüm — bitiş kartı: Arda'nın mum boya resmi.
// "4" numaralı kapı (kolunda ekmek yok), yanında elinde "4" yazılı torbayla Necdet,
// aşağı inen merdiven ve bodrumda ateş, merdiven başında elinde kürekle gözlüklü abla; kapı kırmızı halkalı.
const C = require('../cekirdek');
const { mum, tara } = require('../mumboya');
const D = require('./ortak2');
const { W, H, kis, lerp, cikis } = C;

function ciz(ctx, S) {
  const u = S.u;
  ctx.fillStyle = '#f3ecdd'; ctx.fillRect(0, 0, W, H);
  ctx.drawImage(C.kagitDoku(), 0, 0);
  ctx.fillStyle = C.radyalGrad(ctx, W / 2, H * 0.42, H * 0.3, H * 0.8, [[0, 'rgba(120,90,60,0)'], [1, 'rgba(120,90,60,0.22)']]); ctx.fillRect(0, 0, W, H);
  const a = (t0, sure) => kis((u - t0) / sure);

  // --- sahanlık: duvar bandı ve zemin ---
  const ZEM = 800;
  mum(ctx, [[80, ZEM], [1000, ZEM]], a(0.1, 0.45), '#6a5a3a', 7, 1);
  tara(ctx, [[80, 560], [1000, 560], [1000, ZEM - 6], [80, ZEM - 6]], a(0.15, 0.4), '#9fc2b0', 12, 2, 0.35);

  // --- kapı 4 (kolunda ekmek yok) ---
  D.cizimKapi(ctx, 360, 300, 260, ZEM - 300, '4', a(0.2, 0.5), 10);
  const bos = a(0.75, 0.3); // kolda boş askı
  if (bos > 0) { mum(ctx, [[574, 560], [590, 580], [600, 610]], bos, '#8a7a6a', 4, 14); ctx.save(); ctx.globalAlpha = bos * 0.7; ctx.font = 'bold 44px ElYazisi'; ctx.fillStyle = '#8a7a6a'; ctx.textAlign = 'center'; ctx.fillText('?', 640, 640); ctx.restore(); }
  // paspas
  tara(ctx, [[340, ZEM + 4], [640, ZEM + 4], [660, ZEM + 30], [320, ZEM + 30]], a(0.6, 0.3), '#9a3a34', 7, 15, 0.7);

  // --- aşağı inen merdiven ve bodrum ---
  const mer = []; for (let i = 0; i <= 8; i++) mer.push([i % 2 ? 300 : 150, lerp(ZEM + 40, 1240, i / 8)]);
  mum(ctx, mer, a(0.55, 0.6), '#8a7a6a', 6, 20);
  const BOD = 1320;
  tara(ctx, [[80, 1150], [1000, 1150], [1000, BOD], [80, BOD]], a(0.9, 0.4), '#3a2e2a', 12, 21, 0.75);
  mum(ctx, [[80, 1150], [1000, 1150]], a(0.9, 0.3), '#2a201c', 6, 22);
  // kazan + ateş
  const kz = [[420, BOD - 14], [420, 1180], [620, 1180], [620, BOD - 14]];
  tara(ctx, kz, a(1.05, 0.3), '#2b2b30', 8, 23, 0.85); mum(ctx, [...kz, kz[0]], a(1.0, 0.25), '#111114', 6, 24);
  const ates = a(1.2, 0.35), tit = Math.sin(u * 9) * 5;
  if (ates > 0) {
    tara(ctx, [[445, BOD - 40], [445, 1225], [595, 1225], [595, BOD - 40]], ates, '#ff8a2a', 7, 25, 0.95);
    mum(ctx, [[450, BOD - 44], [475, 1220 + tit], [500, 1250], [520, 1205 - tit], [545, 1245], [575, 1215 + tit], [590, BOD - 44]], ates, '#e0331f', 7, 26);
    C.isik(ctx, 520, 1260, 200 * ates, '#ff9a3a', 0.3, 'source-over');
  }
  // bodrumdaki torbalar
  for (let i = 0; i < 4; i++) D.cizimTorba(ctx, 700 + i * 70, BOD - 14, a(1.3 + i * 0.07, 0.2), 30 + i * 3, 1.1, String(9 - i));

  // --- Necdet, elinde "4" yazılı torba ---
  D.cizimNecdet(ctx, 790, ZEM - 296, 1.5, a(1.25, 0.5), 40, '4');
  // --- merdiven başında, elinde kürek gözlüklü abla ---
  D.cizimKiz(ctx, 190, ZEM - 254, 1.45, a(1.55, 0.5), 60, { onluk: true });

  // --- kırmızı halka: kapı 4 ---
  const hl = a(2.0, 0.4);
  if (hl > 0) mum(ctx, D.daire(490, 548, 220, 24, 300), hl, '#c0392b', 7, 80);

  // --- yazılar ---
  const t1 = a(2.4, 0.9);
  if (t1 > 0) {
    const metin = 'Emine Teyze sabahı görecek mi?';
    const n = Math.floor(metin.length * t1);
    ctx.save(); ctx.font = '62px ElYazisi'; ctx.fillStyle = '#3a3040'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    const gen = ctx.measureText(metin).width;
    ctx.fillText(metin.slice(0, n), W / 2 - gen / 2, 1450);
    ctx.restore();
  }
  const t2 = a(3.25, 0.45);
  if (t2 > 0) {
    ctx.save(); ctx.globalAlpha = t2; ctx.font = 'bold 84px Sans2'; ctx.fillStyle = '#c0392b'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const sc = lerp(1.12, 1, cikis(t2)); ctx.translate(W / 2, 1590); ctx.scale(sc, sc);
    ctx.letterSpacing = '6px'; ctx.fillText('3. BÖLÜM YAKINDA', 0, 0);
    ctx.restore();
  }
  const t3 = a(3.65, 0.5);
  if (t3 > 0) {
    ctx.save(); ctx.globalAlpha = t3 * 0.85; ctx.font = '54px Serif2'; ctx.fillStyle = '#5a5560'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.letterSpacing = '16px'; ctx.fillText('KAPICI DAİRESİ', W / 2 + 8, 1710);
    ctx.restore();
    ctx.save(); ctx.globalAlpha = t3 * 0.5; ctx.strokeStyle = '#5a5560'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(W / 2 - 240, 1760); ctx.lineTo(W / 2 + 240, 1760); ctx.stroke(); ctx.restore();
  }
  const g = 1 - kis(u / 0.35); if (g > 0) { ctx.fillStyle = `rgba(0,0,0,${g})`; ctx.fillRect(0, 0, W, H); }
  const c2 = kis((u - (S.d - 0.5)) / 0.45); if (c2 > 0) { ctx.fillStyle = `rgba(0,0,0,${c2})`; ctx.fillRect(0, 0, W, H); }
}

module.exports = { ciz };
