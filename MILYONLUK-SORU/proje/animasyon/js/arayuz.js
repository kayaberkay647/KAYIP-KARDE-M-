/* MİLYONLUK SORU — ekran grafikleri: logo, soru paneli, para merdiveni, jokerler, isim bandı, bitiş kartı
   Dizinin kendi görsel dili: lacivert + altın, yuvarlak köşeli tek sütun şıklar, elmas soru amblemi. */
'use strict';
const FONT = '"Montserrat", sans-serif';
const SORULAR = [
  { no: 1, odul: '1.000 TL', soru: 'Hangisi bir meyve değildir?', s: ['Elma', 'Armut', 'Patates', 'Kiraz'], d: 2 },
  { no: 2, odul: '2.000 TL', soru: '"Damlaya damlaya ... olur."', s: ['göl', 'deniz', 'nehir', 'çay'], d: 0 },
  { no: 3, odul: '3.000 TL', soru: 'Hangi gezegen "Kızıl Gezegen" olarak bilinir?', s: ['Venüs', 'Mars', 'Jüpiter', 'Satürn'], d: 1 },
  { no: 4, odul: '5.000 TL', soru: 'İstanbul hangi yıl fethedildi?', s: ['1071', '1299', '1453', '1923'], d: 2 },
  { no: 5, odul: '10.000 TL', soru: 'Bir ahtapotun kaç kalbi vardır?', s: ['1', '2', '3', '4'], d: 2, baraj: true },
];
const MERDIVEN = ['1.000', '2.000', '3.000', '5.000', '10.000', '20.000', '30.000', '50.000', '75.000', '150.000', '250.000', '400.000', '600.000', '800.000', '1.000.000'];
const HARF = ['A', 'B', 'C', 'D'];

function altinDegrade(ctx, x0, y0, x1, y1) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  g.addColorStop(0, '#9a6a1a'); g.addColorStop(0.3, '#ffe08a'); g.addColorStop(0.55, '#e9b949'); g.addColorStop(1, '#9a6a1a');
  return g;
}
function metinSigdir(ctx, metin, maks, px, agirlik = 800) {
  let p = px; ctx.font = `${agirlik} ${p}px ${FONT}`;
  while (ctx.measureText(metin).width > maks && p > 18) { p -= 2; ctx.font = `${agirlik} ${p}px ${FONT}`; }
  return p;
}
function satirBol(ctx, metin, maks) {
  const k = metin.split(' '), out = []; let s = '';
  for (const w of k) { const d = s ? s + ' ' + w : w; if (ctx.measureText(d).width > maks && s) { out.push(s); s = w; } else s = d; }
  if (s) out.push(s); return out;
}

/* ---------- LOGO ---------- */
// k: 0→1 açılış animasyonu; parla: parıltı süpürmesi 0→1
function logo(ctx, x, y, olc, k, t, parla = -1) {
  if (k <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(olc, olc);
  const a = clamp(k * 1.6);
  ctx.globalAlpha *= a;
  // arka ışık
  isikTopu(ctx, 0, -10, 520, '#ffcf6a', 0.35 * a, 'lighter');
  // amblem (elmas) — üstte, dönerek gelir
  const ak = eo(clamp(k * 1.4));
  ctx.save(); ctx.translate(0, -150); ctx.scale(ak, ak); ctx.rotate((1 - ak) * -1.2);
  amblem(ctx, 0, 0, 92, t, 0, 1);
  ctx.restore();
  // MİLYONLUK
  const tk = eo(clamp((k - 0.15) * 1.6));
  ctx.save(); ctx.translate(0, 18); ctx.scale(lerp(1.4, 1, tk), lerp(1.4, 1, tk)); ctx.globalAlpha *= tk;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = `900 118px ${FONT}`;
  ctx.lineJoin = 'round'; ctx.strokeStyle = '#0a1433'; ctx.lineWidth = 16; ctx.strokeText('MİLYONLUK', 0, 0);
  ctx.fillStyle = altinDegrade(ctx, 0, -60, 0, 60); ctx.fillText('MİLYONLUK', 0, 0);
  ctx.strokeStyle = 'rgba(255,240,190,0.7)'; ctx.lineWidth = 2; ctx.strokeText('MİLYONLUK', 0, 0);
  ctx.restore();
  // SORU — ayraç çizgileriyle
  const sk = eo(clamp((k - 0.35) * 1.8));
  ctx.save(); ctx.globalAlpha *= sk; ctx.translate(0, 118);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = `800 70px ${FONT}`;
  const genis = ctx.measureText('S O R U').width;
  ctx.strokeStyle = altinDegrade(ctx, -330, 0, 330, 0); ctx.lineWidth = 5;
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * (genis / 2 + 26), 0); ctx.lineTo(s * (genis / 2 + 26 + 150 * sk), 0); ctx.stroke(); ctx.save(); ctx.translate(s * (genis / 2 + 26 + 150 * sk + 12), 0); ctx.rotate(Math.PI / 4); ctx.fillStyle = '#ffe08a'; ctx.fillRect(-7, -7, 14, 14); ctx.restore(); }
  ctx.lineWidth = 12; ctx.strokeStyle = '#0a1433'; ctx.strokeText('S O R U', 0, 0);
  ctx.fillStyle = '#ffffff'; ctx.fillText('S O R U', 0, 0);
  ctx.restore();
  // parıltı süpürmesi
  if (parla >= 0 && parla <= 1) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const sx = lerp(-700, 700, parla);
    const g = ctx.createLinearGradient(sx - 120, 0, sx + 120, 0);
    g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,250,220,0.55)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = `900 118px ${FONT}`; ctx.fillText('MİLYONLUK', 0, 18);
    ctx.restore();
  }
  ctx.restore();
}

/* ---------- SORU PANELİ ----------
   P: { q (SORULAR öğesi), giris 0..1, siklar 0..1, kilit: idx|-1, kilitK, dogru: idx|-1, dogruK,
        silinen: [idx...], silK, etiket (üst hap metni), belirsiz 0..1 (final: B/C arasında gidip gelen ışık), y0 } */
function soruPaneli(ctx, t, P) {
  if (P.giris <= 0) return;
  const y0 = P.y0 ?? 1210, x0 = 50, w = 980;
  const gk = eo(clamp(P.giris));
  ctx.save();
  ctx.translate(0, (1 - gk) * 260); ctx.globalAlpha *= clamp(P.giris * 2);
  // panel arka zemini (okunabilirlik için koyu degrade)
  const zg = ctx.createLinearGradient(0, y0 - 80, 0, 1920);
  zg.addColorStop(0, 'rgba(3,6,18,0)'); zg.addColorStop(0.18, 'rgba(3,6,18,0.72)'); zg.addColorStop(1, 'rgba(3,6,18,0.92)');
  ctx.fillStyle = zg; ctx.fillRect(0, y0 - 80, W, 1920 - y0 + 80);
  // etiket hapı
  if (P.etiket) {
    ctx.font = `800 30px ${FONT}`; const ew = ctx.measureText(P.etiket).width + 56;
    const ex = W / 2 - ew / 2, ey = y0 - 26;
    ctx.beginPath(); ctx.roundRect(ex, ey, ew, 50, 25);
    ctx.fillStyle = P.q.baraj ? '#e9b949' : '#13265c'; ctx.fill();
    ctx.strokeStyle = altinDegrade(ctx, ex, 0, ex + ew, 0); ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = P.q.baraj ? '#0a1433' : '#ffe08a'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(P.etiket, W / 2, ey + 26);
  }
  // soru kutusu
  const qy = y0 + 36, qh = 190;
  kutu(ctx, x0, qy, w, qh, 34, '#1a3274', '#081230', 1);
  ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  let qpx = 50; ctx.font = `700 ${qpx}px ${FONT}`;
  let sat = satirBol(ctx, P.q.soru, w - 90);
  if (sat.length > 2) { qpx = 42; ctx.font = `700 ${qpx}px ${FONT}`; sat = satirBol(ctx, P.q.soru, w - 80); }
  const lh = qpx * 1.22;
  sat.forEach((s, i) => ctx.fillText(s, W / 2, qy + qh / 2 + (i - (sat.length - 1) / 2) * lh));
  // şıklar
  const ay0 = qy + qh + 26, ah = 96, ag = 14;
  for (let i = 0; i < 4; i++) {
    const sk = eo(clamp(P.siklar * 4 - i * 0.6));
    if (sk <= 0) continue;
    const ay = ay0 + i * (ah + ag);
    const silK = (P.silinen || []).includes(i) ? clamp(P.silK ?? 1) : 0;
    ctx.save();
    ctx.translate((1 - sk) * (i % 2 ? 220 : -220), 0); ctx.globalAlpha *= sk;
    let ust = '#16306e', alt = '#0a1636', kenar = 1, yazi = '#ffffff', rozet = null;
    if (P.kilit === i) { const k = clamp(P.kilitK ?? 1); ust = karis(ust, '#9a5cff', k); alt = karis(alt, '#4b1aa6', k); rozet = k; }
    if (P.dogru === i) { const k = clamp(P.dogruK ?? 1); const nab = 0.5 + 0.5 * Math.sin(t * 14); ust = karis(ust, karis('#34d16e', '#7cf0a4', nab * 0.5), k); alt = karis(alt, '#127a38', k); }
    kutu(ctx, x0, ay, w, ah, ah / 2, ust, alt, kenar);
    // belirsiz ışık (final): B ve C sırayla parlar
    if (P.belirsiz > 0 && (i === 1 || i === 2)) {
      const faz = Math.sin(t * lerp(3, 9, P.belirsiz) + (i === 1 ? 0 : Math.PI));
      const a = P.belirsiz * (0.25 + 0.35 * Math.max(0, faz));
      ctx.save(); ctx.beginPath(); ctx.roundRect(x0, ay, w, ah, ah / 2); ctx.clip();
      ctx.fillStyle = `rgba(255,255,255,${a})`; ctx.fillRect(x0, ay, w, ah); ctx.restore();
    }
    if (silK < 1) {
      ctx.save(); ctx.globalAlpha *= 1 - silK;
      // harf rozeti (elmas)
      ctx.save(); ctx.translate(x0 + 62, ay + ah / 2); ctx.rotate(Math.PI / 4);
      ctx.fillStyle = altinDegrade(ctx, -30, -30, 30, 30); ctx.fillRect(-27, -27, 54, 54);
      ctx.restore();
      ctx.fillStyle = '#0a1433'; ctx.font = `900 36px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(HARF[i], x0 + 62, ay + ah / 2 + 1);
      ctx.fillStyle = yazi; ctx.textAlign = 'left';
      metinSigdir(ctx, P.q.s[i], w - 170, 48, 700); ctx.fillText(P.q.s[i], x0 + 124, ay + ah / 2 + 2);
      ctx.restore();
      if (silK > 0 && silK < 1) { // silinme parıltısı
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.sin(silK * Math.PI) * 0.8;
        const sx = lerp(x0, x0 + w, silK); const g = ctx.createLinearGradient(sx - 80, 0, sx + 80, 0);
        g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(200,220,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = g; ctx.fillRect(x0, ay, w, ah); ctx.restore();
      }
    }
    if (rozet) { // "SON KARAR" kilidi
      ctx.save(); ctx.globalAlpha *= rozet; ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.font = `800 24px ${FONT}`; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
      ctx.fillText('KİLİTLENDİ', x0 + w - 36, ay + ah / 2); ctx.restore();
    }
    if (P.dogru === i && (P.dogruK ?? 1) > 0) isikTopu(ctx, x0 + w / 2, ay + ah / 2, 420, '#5cff9a', 0.25 * clamp(P.dogruK ?? 1), 'lighter');
    ctx.restore();
  }
  ctx.restore();
}
// yuvarlak köşeli, altın kenarlı kutu
function kutu(ctx, x, y, w, h, r, ust, alt, kenarA) {
  const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, ust); g.addColorStop(1, alt);
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fillStyle = g; ctx.fill();
  // üst parlama
  ctx.save(); ctx.clip();
  const p = ctx.createLinearGradient(0, y, 0, y + h * 0.5); p.addColorStop(0, 'rgba(255,255,255,0.16)'); p.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = p; ctx.fillRect(x, y, w, h * 0.5); ctx.restore();
  ctx.lineWidth = 4; ctx.strokeStyle = altinDegrade(ctx, x, y, x + w, y + h); ctx.globalAlpha *= kenarA; ctx.stroke(); ctx.globalAlpha /= kenarA || 1;
}

/* ---------- PARA MERDİVENİ ----------
   M: { giris 0..1, seviye (kazanılan basamak sayısı, kesirli olabilir), aktif (sıradaki soru idx), yanip (idx yanıp söner), x } */
function merdiven(ctx, t, M) {
  if (M.giris <= 0) return;
  const gk = eo(clamp(M.giris));
  const x0 = (M.x ?? 650) + (1 - gk) * 460, y0 = M.y ?? 150, w = 390, sh = 52;
  ctx.save(); ctx.globalAlpha *= clamp(M.giris * 2);
  ctx.beginPath(); ctx.roundRect(x0, y0, w, sh * 15 + 40, 26);
  ctx.fillStyle = 'rgba(6,12,34,0.88)'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = altinDegrade(ctx, x0, y0, x0 + w, y0 + 800); ctx.stroke();
  for (let i = 14; i >= 0; i--) {
    const y = y0 + 20 + (14 - i) * sh;
    const kazanildi = i < M.seviye, baraj = i === 4 || i === 9, aktif = i === M.aktif;
    if (aktif) {
      ctx.beginPath(); ctx.roundRect(x0 + 10, y + 3, w - 20, sh - 6, 16);
      ctx.fillStyle = altinDegrade(ctx, x0, y, x0 + w, y + sh); ctx.fill();
    }
    if (M.yanip === i) {
      const a = 0.5 + 0.5 * Math.sin(t * 16);
      ctx.beginPath(); ctx.roundRect(x0 + 10, y + 3, w - 20, sh - 6, 16);
      ctx.fillStyle = `rgba(255,255,255,${0.15 + 0.45 * a})`; ctx.fill();
      ctx.strokeStyle = `rgba(255,226,140,${0.6 + 0.4 * a})`; ctx.lineWidth = 4; ctx.stroke();
    }
    ctx.textBaseline = 'middle';
    ctx.font = `700 26px ${FONT}`; ctx.textAlign = 'left';
    ctx.fillStyle = aktif ? '#0a1433' : kazanildi ? '#ffe08a' : 'rgba(200,210,235,0.75)';
    ctx.fillText(String(i + 1), x0 + 30, y + sh / 2 + 1);
    if (kazanildi && !aktif) { ctx.fillStyle = '#ffe08a'; ctx.beginPath(); ctx.save(); ctx.translate(x0 + 92, y + sh / 2); ctx.rotate(Math.PI / 4); ctx.fillRect(-6, -6, 12, 12); ctx.restore(); }
    ctx.font = `${baraj || i === 14 ? 900 : 700} ${i === 14 ? 31 : 28}px ${FONT}`; ctx.textAlign = 'right';
    ctx.fillStyle = aktif ? '#0a1433' : baraj || i === 14 ? '#ffffff' : kazanildi ? '#ffe08a' : 'rgba(225,232,250,0.9)';
    ctx.fillText(MERDIVEN[i] + ' TL', x0 + w - 28, y + sh / 2 + 1);
  }
  ctx.restore();
}

/* ---------- JOKERLER ----------
   J: { giris 0..1, parla 0..1, yari: 0..1 (kullanıldı çarpısı), x, y } */
function jokerler(ctx, t, J) {
  if (J.giris <= 0) return;
  const x0 = J.x ?? 70, y0 = J.y ?? 150;
  ctx.save(); ctx.globalAlpha *= clamp(J.giris * 1.5);
  for (let i = 0; i < 3; i++) {
    const k = eo(clamp(J.giris * 3 - i * 0.5));
    const x = x0 + i * 150 + 64, y = y0 + 44;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    const parla = (J.parla || 0) * (0.5 + 0.5 * Math.sin(t * 8 - i * 1.2));
    if (parla > 0) isikTopu(ctx, 0, 0, 120, '#ffd27a', 0.5 * parla, 'lighter');
    ctx.beginPath(); ctx.ellipse(0, 0, 64, 42, 0, 0, TAU);
    const g = ctx.createLinearGradient(0, -42, 0, 42); g.addColorStop(0, '#1d3a85'); g.addColorStop(1, '#0a1433');
    ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = altinDegrade(ctx, -64, -42, 64, 42); ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    if (i === 0) { ctx.font = `900 38px ${FONT}`; ctx.fillText('½', 0, 2); }
    else if (i === 1) { for (let b = 0; b < 4; b++) { const h = [14, 26, 36, 20][b]; ctx.fillRect(-26 + b * 14, 18 - h, 10, h); } }
    else { // telefon ahizesi
      ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(0, 8, 22, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
      ctx.fillRect(-28, 0, 14, 12); ctx.fillRect(14, 0, 14, 12);
    }
    if (i === 0 && (J.yari || 0) > 0) { // kullanıldı: kırmızı çarpı
      const c = clamp(J.yari);
      ctx.strokeStyle = '#ff3b4e'; ctx.lineWidth = 9; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-40, -28); ctx.lineTo(lerp(-40, 40, clamp(c * 2)), lerp(-28, 28, clamp(c * 2))); ctx.stroke();
      if (c > 0.5) { ctx.beginPath(); ctx.moveTo(40, -28); ctx.lineTo(lerp(40, -40, clamp(c * 2 - 1)), lerp(-28, 28, clamp(c * 2 - 1))); ctx.stroke(); }
    }
    ctx.restore();
  }
  ctx.restore();
}

/* ---------- İSİM BANDI ---------- */
function isimBandi(ctx, t, k, ad, unvan, y = 1440) {
  if (k <= 0) return;
  const gk = eo(clamp(k)), w = 720, x = 40 - (1 - gk) * 800;
  ctx.save(); ctx.globalAlpha *= clamp(k * 2);
  ctx.beginPath(); ctx.roundRect(x, y, w, 96, [14, 48, 48, 14]);
  const g = ctx.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, '#0a1433'); g.addColorStop(1, '#1d3a85');
  ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = altinDegrade(ctx, x, y, x + w, y); ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = altinDegrade(ctx, x, y, x + 14, y + 96); ctx.fillRect(x, y, 14, 96);
  ctx.fillStyle = '#ffffff'; ctx.font = `900 50px ${FONT}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(ad, x + 40, y + 50);
  ctx.beginPath(); ctx.roundRect(x + 40, y + 102, 470, 54, 12); ctx.fillStyle = 'rgba(233,185,73,0.95)'; ctx.fill();
  ctx.fillStyle = '#0a1433'; ctx.font = `800 30px ${FONT}`; ctx.fillText(unvan, x + 60, y + 130);
  ctx.restore();
}

/* ---------- BİTİŞ KARTI ---------- */
function bitisKarti(ctx, t, k) {
  const g = ctx.createRadialGradient(540, 820, 50, 540, 960, 1200); g.addColorStop(0, '#0f1f52'); g.addColorStop(1, '#02040c');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // ışınlar
  ctx.save(); ctx.translate(540, 760); ctx.rotate(t * 0.05);
  for (let i = 0; i < 24; i++) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 1400, i / 24 * TAU, (i + 0.5) / 24 * TAU); ctx.closePath(); ctx.fillStyle = 'rgba(233,185,73,0.05)'; ctx.fill(); }
  ctx.restore();
  const a1 = eo(clamp(k * 2.2));
  ctx.save(); ctx.globalAlpha = a1; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = `900 96px ${FONT}`; ctx.lineJoin = 'round'; ctx.strokeStyle = '#0a1433'; ctx.lineWidth = 14;
  ctx.translate(0, (1 - a1) * 40);
  ctx.strokeText('DEVAMI', 540, 560); ctx.fillStyle = '#ffffff'; ctx.fillText('DEVAMI', 540, 560);
  ctx.strokeText('2. BÖLÜMDE', 540, 680); ctx.fillStyle = altinDegrade(ctx, 0, 620, 0, 740); ctx.fillText('2. BÖLÜMDE', 540, 680);
  ctx.restore();
  // soru
  const a2 = eo(clamp(k * 2.2 - 0.6));
  ctx.save(); ctx.globalAlpha = a2; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#e8ecf8'; ctx.font = `700 50px ${FONT}`; ctx.fillText('Sen olsan', 540, 880);
  ctx.restore();
  for (let i = 0; i < 2; i++) {
    const kk = eo(clamp(k * 2.2 - 0.9 - i * 0.25));
    if (kk <= 0) continue;
    ctx.save(); ctx.globalAlpha = kk; ctx.translate(0, (1 - kk) * 60);
    const x = i ? 570 : 130, y = 950;
    const nab = 0.5 + 0.5 * Math.sin(t * 5 + i * Math.PI);
    kutu(ctx, x, y, 380, 110, 55, karis('#16306e', '#2a4cb0', nab * 0.6), '#0a1636', 1);
    ctx.save(); ctx.translate(x + 64, y + 55); ctx.rotate(Math.PI / 4); ctx.fillStyle = altinDegrade(ctx, -30, -30, 30, 30); ctx.fillRect(-28, -28, 56, 56); ctx.restore();
    ctx.fillStyle = '#0a1433'; ctx.font = `900 38px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(i ? 'C' : 'B', x + 64, y + 56);
    ctx.fillStyle = '#ffffff'; ctx.font = `800 48px ${FONT}`; ctx.textAlign = 'left'; ctx.fillText(i ? '3 kalp' : '2 kalp', x + 130, y + 57);
    ctx.restore();
  }
  const a3 = eo(clamp(k * 2.2 - 1.5));
  ctx.save(); ctx.globalAlpha = a3; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#e8ecf8'; ctx.font = `700 50px ${FONT}`; ctx.fillText('mi derdin?', 540, 1135);
  ctx.fillStyle = '#ffe08a'; ctx.font = `800 54px ${FONT}`; ctx.fillText('Yorumlara yaz!', 540, 1270);
  ctx.restore();
  logo(ctx, 540, 1600, 0.62, clamp(k * 1.5 - 0.3), t);
}
