// EBE OLUR MUYUM — eşyalar ve kartlar: soru kartı, telefon, gözlüklü/kepli kalem, zekâ grafiği, puan kâğıdı,
// harf kartı (EBE → GEBE), alet çantası, İngiliz anahtarı, ter damlası, yıldız. Hepsi sakin: titreme/parlama yok.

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

function yildiz(ctx, x, y, s, renk = '#ffd23f', kal = 5) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? s * 0.45 : s; ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); }
  ctx.closePath(); boya(ctx, renk, KONTUR, kal);
}

function damla(ctx, x, y, s, renk = '#8fd3f4', alfa = 1) {        // ter damlası
  if (alfa <= 0.01 || s < 1) return;
  ctx.save(); ctx.globalAlpha = alfa; ctx.translate(x, y);
  ctx.beginPath(); ctx.moveTo(0, -s); ctx.bezierCurveTo(s * 0.5, -s * 0.2, s * 0.75, s * 0.35, 0, s * 0.75); ctx.bezierCurveTo(-s * 0.75, s * 0.35, -s * 0.5, -s * 0.2, 0, -s); ctx.closePath();
  boya(ctx, renk, KONTUR, Math.max(2.5, s * 0.16));
  ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.beginPath(); ctx.ellipse(-s * 0.18, s * 0.22, s * 0.1, s * 0.17, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// metni verilen genişliğe göre satırlara böl
function satirla(ctx, metin, enGen) {
  const satirlar = [[]]; let gen = 0; const bos = ctx.measureText(' ').width;
  for (const k of metin.split(' ')) {
    const g = ctx.measureText(k).width;
    if (satirlar[satirlar.length - 1].length && gen + bos + g > enGen) { satirlar.push([]); gen = 0; }
    gen += (satirlar[satirlar.length - 1].length ? bos : 0) + g; satirlar[satirlar.length - 1].push(k);
  }
  return satirlar.map(s => s.join(' '));
}

// soru kartı (genel tasarım): koyu başlık şeridi "SORU" + soru balonu simgesi, beyaz gövdede koyu yazı
function soruKarti(ctx, x, y, w, metin, olcek, aci = 0, boyut = 50) {
  if (olcek <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(derece(aci)); ctx.scale(olcek, olcek);
  ctx.font = `700 ${boyut}px ${YAZI_TIPI}`;
  const sat = satirla(ctx, metin, w - 70), bas = boyut * 1.5, h = bas + sat.length * boyut * 1.18 + boyut * 0.8;
  ctx.fillStyle = 'rgba(58,42,34,0.22)'; ctx.beginPath(); ctx.roundRect(-w / 2 + 8, -h / 2 + 12, w, h, 30); ctx.fill();
  ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 30); boya(ctx, '#ffffff', KONTUR, 7);
  ctx.save(); ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 30); ctx.clip();
  ctx.fillStyle = '#2f3a4a'; ctx.fillRect(-w / 2, -h / 2, w, bas); ctx.restore();
  ctx.beginPath(); ctx.moveTo(-w / 2, -h / 2 + bas); ctx.lineTo(w / 2, -h / 2 + bas); boya(ctx, null, KONTUR, 6);
  // başlık: soru balonu simgesi + SORU
  const by = -h / 2 + bas / 2;
  ctx.beginPath(); ctx.ellipse(-boyut * 1.25, by, boyut * 0.42, boyut * 0.34, 0, 0, Math.PI * 2); ctx.fillStyle = STIL.sari; ctx.fill();
  ctx.beginPath(); ctx.moveTo(-boyut * 1.45, by + boyut * 0.22); ctx.lineTo(-boyut * 1.6, by + boyut * 0.48); ctx.lineTo(-boyut * 1.22, by + boyut * 0.3); ctx.closePath(); ctx.fill();
  ctx.font = `800 ${boyut * 0.5}px ${YAZI_TIPI}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#2f3a4a'; ctx.fillText('?', -boyut * 1.25, by + 2);
  ctx.font = `800 ${boyut * 0.7}px ${YAZI_TIPI}`; ctx.fillStyle = '#ffffff'; ctx.textAlign = 'left'; ctx.fillText('SORU', -boyut * 0.7, by + 3);
  ctx.font = `700 ${boyut}px ${YAZI_TIPI}`; ctx.fillStyle = '#2a2a30'; ctx.textAlign = 'center';
  sat.forEach((s, i) => ctx.fillText(s, 0, -h / 2 + bas + boyut * 0.95 + i * boyut * 1.18));
  ctx.restore();
}

// telefon: (x, y) merkez, h boy; arkası bize dönük (kamera + logo yok)
function telefonArka(ctx, x, y, h, aci = 0) {
  const w = h * 0.5;
  ctx.save(); ctx.translate(x, y); ctx.rotate(aci);
  ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, w * 0.2); boya(ctx, '#3c4a63', KONTUR, LW * 0.8);
  ctx.beginPath(); ctx.roundRect(-w * 0.38, -h * 0.44, w * 0.34, w * 0.34, w * 0.1); boya(ctx, '#2a3346', KONTUR, LW * 0.5);
  daire(ctx, -w * 0.21, -h * 0.44 + w * 0.17, w * 0.09, '#5c6f92', LW * 0.4);
  ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fillRect(w * 0.12, -h * 0.4, w * 0.1, h * 0.8);
  ctx.restore();
}

// gözlüklü, kepli kalem: (x, y) kalemin ucu (kâğıda değen nokta), h boy. o: {aci, parilti, gulum, bak, kol}
function kalemKarakter(ctx, x, y, h, t, o = {}) {
  const w = h * 0.22;
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.aci || 0);
  const ucH = h * 0.2, govdeUst = -h * 0.84;
  // kollar (gövdenin arkasından): sol el belde, sağ el (kol) ayarlı
  ctx.lineCap = 'round';
  const kolY = -h * 0.5;
  const sag = o.kol || [w * 1.3, -h * 0.62];
  for (const [x0, p] of [[-w / 2, [-w * 1.05, -h * 0.4]], [w / 2, sag]]) {
    ctx.beginPath(); ctx.moveTo(x0, kolY); ctx.quadraticCurveTo((x0 + p[0]) / 2, kolY + (x0 < 0 ? 10 : -6), p[0], p[1]);
    ctx.strokeStyle = KONTUR; ctx.lineWidth = w * 0.16 + LW * 1.4; ctx.stroke(); ctx.strokeStyle = '#f2c14e'; ctx.lineWidth = w * 0.16; ctx.stroke();
    daire(ctx, p[0], p[1], w * 0.17, '#ffffff', LW * 0.6);
  }
  // uç (ahşap koni + grafit)
  ctx.beginPath(); ctx.moveTo(-w / 2, -ucH); ctx.lineTo(0, 0); ctx.lineTo(w / 2, -ucH); ctx.closePath(); boya(ctx, '#f2d3a0', KONTUR, LW * 0.8);
  ctx.beginPath(); ctx.moveTo(-w * 0.16, -ucH * 0.32); ctx.lineTo(0, 0); ctx.lineTo(w * 0.16, -ucH * 0.32); ctx.closePath(); boya(ctx, '#4a4a52', KONTUR, LW * 0.5);
  // gövde (altıgen kesitli: üç dikey şerit)
  ctx.beginPath(); ctx.moveTo(-w / 2, -ucH); for (const k of [-0.25, 0, 0.25]) ctx.lineTo(k * w, -ucH + 10 * Math.abs(k) - 6); ctx.lineTo(w / 2, -ucH);
  ctx.lineTo(w / 2, govdeUst); ctx.lineTo(-w / 2, govdeUst); ctx.closePath(); boya(ctx, '#f6c445', KONTUR, LW * 0.8);
  ctx.fillStyle = '#e8ae2e'; ctx.fillRect(w * 0.17, govdeUst + 4, w * 0.3, -ucH - govdeUst - 4);
  ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(-w * 0.36, govdeUst + 6, w * 0.1, -ucH - govdeUst - 14);
  // metal bilezik + silgi
  ctx.beginPath(); ctx.rect(-w / 2 - 2, govdeUst - h * 0.06, w + 4, h * 0.06); boya(ctx, '#c9ced6', KONTUR, LW * 0.7);
  ctx.beginPath(); ctx.roundRect(-w / 2, govdeUst - h * 0.14, w, h * 0.085, [w * 0.3, w * 0.3, 0, 0]); boya(ctx, '#f29bb5', KONTUR, LW * 0.7);
  // kep (mezuniyet): ince taban + üstte eşkenar dörtgen + püskül
  const ky = govdeUst - h * 0.14;
  ctx.beginPath(); ctx.roundRect(-w * 0.55, ky - h * 0.05, w * 1.1, h * 0.06, 4); boya(ctx, '#2c2c34', KONTUR, LW * 0.7);
  ctx.beginPath(); ctx.moveTo(-w * 1.1, ky - h * 0.07); ctx.lineTo(0, ky - h * 0.13); ctx.lineTo(w * 1.1, ky - h * 0.07); ctx.lineTo(0, ky - h * 0.01); ctx.closePath(); boya(ctx, '#2c2c34', KONTUR, LW * 0.7);
  const pus = Math.sin(t * 1.6) * 0.08;
  ctx.beginPath(); ctx.moveTo(0, ky - h * 0.07); ctx.quadraticCurveTo(w * 0.6, ky - h * 0.07, w * (0.82 + pus), ky + h * 0.02); ctx.strokeStyle = '#f2c14e'; ctx.lineWidth = 5; ctx.stroke();
  daire(ctx, w * (0.82 + pus), ky + h * 0.04, w * 0.08, '#f2c14e', LW * 0.4);
  // yüz: yuvarlak gözlük, gözler, gülümseme
  const yy = govdeUst + h * 0.16, bak = o.bak || [0, 0];
  for (const sg of [-1, 1]) {
    daire(ctx, sg * w * 0.22, yy, w * 0.13, '#ffffff', LW * 0.5);
    ctx.fillStyle = KONTUR; ctx.beginPath(); ctx.arc(sg * w * 0.22 + bak[0] * w * 0.05, yy + bak[1] * w * 0.05, w * 0.055, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(sg * w * 0.22, yy, w * 0.19, 0, Math.PI * 2); ctx.strokeStyle = KONTUR; ctx.lineWidth = w * 0.06; ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(-w * 0.03, yy); ctx.lineTo(w * 0.03, yy); ctx.stroke();
  if ((o.parilti || 0) > 0.01) isilti(ctx, w * 0.36, yy - w * 0.12, w * 0.22 * o.parilti, 1);
  const g = o.gulum === undefined ? 0.6 : o.gulum;
  ctx.beginPath(); ctx.moveTo(-w * 0.18, yy + w * 0.36); ctx.quadraticCurveTo(0, yy + w * (0.36 + 0.22 * g), w * 0.2, yy + w * (0.33 - 0.06 * g));
  ctx.strokeStyle = KONTUR; ctx.lineWidth = w * 0.06; ctx.stroke();
  ctx.restore();
}

// zekâ grafiği kartı: iki çubuk (KALEM uzun, SEN kısa); b: çubukların büyüme oranı 0..1
function zekaKarti(ctx, x, y, olcek, b, aci = 0) {
  if (olcek <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(derece(aci)); ctx.scale(olcek, olcek);
  const w = 460, h = 330;
  ctx.fillStyle = 'rgba(58,42,34,0.22)'; ctx.beginPath(); ctx.roundRect(-w / 2 + 8, -h / 2 + 10, w, h, 26); ctx.fill();
  ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 26); boya(ctx, '#fffaf0', KONTUR, 7);
  yaziKonturlu(ctx, 'ZEKÂ', 0, -h / 2 + 46, 52, STIL.sari, 6);
  const taban = h / 2 - 58;
  ctx.beginPath(); ctx.moveTo(-w / 2 + 40, taban); ctx.lineTo(w / 2 - 40, taban); boya(ctx, null, KONTUR, 6);
  for (const [cx, oran, renk, etiket] of [[-90, 0.95, '#f6c445', 'KALEM'], [90, 0.07, '#f29bb5', 'SEN']]) {
    const bh = 170 * oran * yumusak(b);
    ctx.beginPath(); ctx.roundRect(cx - 50, taban - Math.max(bh, 6), 100, Math.max(bh, 6), [10, 10, 0, 0]); boya(ctx, renk, KONTUR, 6);
    ctx.font = `800 34px ${YAZI_TIPI}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = KONTUR; ctx.fillText(etiket, cx, taban + 30);
  }
  ctx.restore();
}

// puan kâğıdı: "KPSS SONUCU" + kocaman 34 + kırmızı daire (damga 0..1 çizim oranı)
function puanKarti(ctx, x, y, olcek, damga, aci = 0) {
  if (olcek <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(derece(aci)); ctx.scale(olcek, olcek);
  const w = 420, h = 360;
  ctx.fillStyle = 'rgba(58,42,34,0.22)'; ctx.beginPath(); ctx.roundRect(-w / 2 + 8, -h / 2 + 10, w, h, 18); ctx.fill();
  ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 18); boya(ctx, '#fbf9f2', KONTUR, 7);
  ctx.strokeStyle = rgba('#5f86b8', 0.35); ctx.lineWidth = 3;
  for (let yy = -h / 2 + 110; yy < h / 2 - 20; yy += 38) { ctx.beginPath(); ctx.moveTo(-w / 2 + 24, yy); ctx.lineTo(w / 2 - 24, yy); ctx.stroke(); }
  ctx.font = `800 40px ${YAZI_TIPI}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#2f3a4a'; ctx.fillText('KPSS SONUCU', 0, -h / 2 + 50);
  ctx.font = `800 64px ${YAZI_TIPI}`; ctx.fillStyle = '#2a2a30'; ctx.textAlign = 'left'; ctx.fillText('PUAN:', -w / 2 + 36, 40);
  yaziKonturlu(ctx, '34', 100, 40, 150, '#e5383b', 8);
  if (damga > 0.01) {
    ctx.beginPath(); ctx.ellipse(100, 40, 105, 82, -0.12, -2.2, -2.2 + Math.PI * 2.1 * yumusak(damga));
    ctx.strokeStyle = '#e5383b'; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.stroke();
  }
  ctx.restore();
}

// harf kartı: "EBE" → başına kırmızı "G" iner ("GEBE"); g: G'nin inişi 0..1
function harfKarti(ctx, x, y, olcek, g, aci = 0) {
  if (olcek <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(derece(aci)); ctx.scale(olcek, olcek);
  const w = kar(440, 560, yumusak(g)), h = 200;
  ctx.fillStyle = 'rgba(58,42,34,0.22)'; ctx.beginPath(); ctx.roundRect(-w / 2 + 8, -h / 2 + 10, w, h, 30); ctx.fill();
  ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 30); boya(ctx, '#3f8f8a', KONTUR, 7);
  const kay = 43 * yumusak(g);
  yaziKonturlu(ctx, 'EBE', kay, 8, 130, '#ffffff', 8);
  if (g > 0.01) {
    const u = sinirla(g * 1.15);
    ctx.save(); ctx.globalAlpha = sinirla(u * 3);
    yaziKonturlu(ctx, 'G', -112, 8 - (1 - yumusakGeriAt(u)) * 160, 130, STIL.sari, 8);
    ctx.restore();
  }
  ctx.restore();
}

// alet çantası (kırmızı, sapı üstte): (x, y) sapın ortası; elde taşınırken
function aletCantasi(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y);
  ctx.beginPath(); ctx.moveTo(-0.45 * s, 0.35 * s); ctx.lineTo(-0.45 * s, 0.02 * s); ctx.quadraticCurveTo(0, -0.2 * s, 0.45 * s, 0.02 * s); ctx.lineTo(0.45 * s, 0.35 * s);
  ctx.strokeStyle = KONTUR; ctx.lineWidth = 0.12 * s + LW * 1.2; ctx.lineCap = 'round'; ctx.stroke(); ctx.strokeStyle = '#8a8f99'; ctx.lineWidth = 0.12 * s; ctx.stroke();
  ctx.beginPath(); ctx.roundRect(-1.0 * s, 0.3 * s, 2.0 * s, 0.95 * s, 0.12 * s); boya(ctx, '#d9534a', KONTUR, LW);
  ctx.beginPath(); ctx.moveTo(-1.0 * s, 0.62 * s); ctx.lineTo(1.0 * s, 0.62 * s); boya(ctx, null, KONTUR, LW * 0.7);
  ctx.beginPath(); ctx.roundRect(-0.16 * s, 0.55 * s, 0.32 * s, 0.16 * s, 0.04 * s); boya(ctx, '#e8c15a', KONTUR, LW * 0.5);
  ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(-0.9 * s, 0.36 * s, 0.6 * s, 0.1 * s);
  ctx.restore();
}
const cantaEl = (c, el, R) => aletCantasi(c, el[0], el[1] + 0.08 * R, 0.62 * R);

// İngiliz anahtarı (elde, yukarı doğru)
function ingilizAnahtari(ctx, x, y, s, aci = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(aci);
  tup(ctx, [[0, 0.35 * s], [0, -1.05 * s]], 0.22 * s, '#a6adb6');
  ctx.beginPath(); ctx.arc(0, -1.25 * s, 0.32 * s, derece(-60), derece(240)); ctx.lineTo(-0.08 * s, -1.42 * s); ctx.lineTo(-0.08 * s, -1.2 * s); ctx.lineTo(0.08 * s, -1.2 * s); ctx.lineTo(0.08 * s, -1.42 * s); ctx.closePath();
  boya(ctx, '#a6adb6', KONTUR, LW * 0.8);
  ctx.restore();
}
const anahtarEl = (c, el, R) => ingilizAnahtari(c, el[0], el[1], 0.55 * R, -0.25);

// bebek kucakta (kollar önünde): gövde koordinatında
const kucakBebek = (durum, s = 0.62) => (ctx, Rb, t) => bebekCiz(ctx, 0.05 * Rb, 2.0 * Rb, s * Rb, durum, t || 0);
