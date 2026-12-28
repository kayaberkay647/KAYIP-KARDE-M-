// İSTEDİĞİN OLMADIYSA İKİ KEZ SEVİN — karakterler (referans tarzı: düz renk, her yerde aynı kalın kahverengi kontur)
// Tüm ölçüler R (kafa yarıçapı) cinsinden; (x, y) = boyun dibi (yaka ortası).
// Çocuk: kafa R, gövde/kol/bacak R·cocuk (daha büyük kafa, kısa beden).
const KONTUR = "#4b3142";
const LW = 3.6;

const KARAKTER = {
  // büyük âlim: yalnız arkadan görünür, yüzü hiç gösterilmez
  imam: {modern: true, deri: '#dcb08a', deriKoyu: '#b98a62', burun: '#cc9c74', yanak: '#d98a70', kas: '#e8e2d6', iris: '#4a3222', sac: {tip: 'sarik', renk: '#fbf6ea', isik: '#ffffff', golge: '#cfc3a8', kavuk: '#4f7a62'}, ust: {tip: 'kaftan', renk: '#4f7a6c', isik: '#86ae9c', ic: '#fffaf0', cizgi: '#355a4e', kusak: '#e6d8b4', kusakKoyu: '#c0ae84', sirma: '#d8b868'}, salvar: true, alt: '#a9b890', altKoyu: '#6e6257', corap: '#e9dcc0', ayakkabi: '#6b4830', omuz: 1.14, entari: true},
  // talebeler
  tal1: {modern: true, deri: '#e2ae86', deriKoyu: '#c08a62', burun: '#d29c72', yanak: '#d98a70', kas: '#3a2820', iris: '#4a3222', sac: {tip: 'takke', renk: '#4e3428', takke: '#e6d9ba', golge: '#b8a47c'}, ust: {tip: 'cepken', renk: '#f4ead0', isik: '#fdf7e8', cizgi: '#c7ab7a', yelek: '#7a5a8a', yelekIsik: '#a284b0', sirma: '#e0bc66', kusak: '#cf7a48', kusakKoyu: '#9c5630'}, salvar: true, alt: '#6a5a48', altKoyu: '#574a43', corap: '#e9dcc0', ayakkabi: '#6b4830', omuz: 1.1, biyik: '#4e3428'},
  tal2: {modern: true, deri: '#cf9a70', deriKoyu: '#ac7450', burun: '#be875e', yanak: '#c8705a', kas: '#3a2a20', iris: '#4a3222', sac: {tip: 'takke', renk: '#46342a', takke: '#e6d9ba', golge: '#b8a47c'}, ust: {tip: 'cepken', renk: '#f6ecd4', isik: '#fdf7e8', cizgi: '#c7ab7a', yelek: '#a8623c', yelekIsik: '#cc8a62', sirma: '#e0bc66', kusak: '#a8482f', kusakKoyu: '#7c3222'}, salvar: true, alt: '#5e5548', altKoyu: '#4f4643', corap: '#e9dcc0', ayakkabi: '#6b4830', omuz: 1.1, biyik: '#3e2c22'},
  tal3: {modern: true, deri: '#e0ae88', deriKoyu: '#bc865e', burun: '#d09c74', yanak: '#d98a70', kas: '#e8e2da', iris: '#4a3222', sac: {tip: 'takke', renk: '#e4ddd4', takke: '#efe4c8', golge: '#bcab88', yanSac: 1}, ust: {tip: 'cepken', renk: '#efe2c4', isik: '#fdf7e8', cizgi: '#c7ab7a', yelek: '#7a6a4e', yelekIsik: '#9c8a6a', sirma: '#e0bc66', kusak: '#a8583c', kusakKoyu: '#7c3c28'}, salvar: true, alt: '#6a5a4a', altKoyu: '#574a45', corap: '#e9dcc0', ayakkabi: '#6b4830', omuz: 1.1, yasli: true, sakal: {tip: 'tam', renk: '#f2ece2', golge: '#cfc4b8', gri: '#cfc4b8'}, biyik: '#f2ece2'},
  tal4: {modern: true, deri: '#e8b78e', deriKoyu: '#ca9068', burun: '#d9a37a', yanak: '#e28872', kas: '#2a1e1c', iris: '#4a3222', sac: {tip: 'takke', renk: '#33261e', takke: '#f2ead6', golge: '#c8b890'}, ust: {tip: 'cepken', renk: '#8a4a40', isik: '#fdf7e8', cizgi: '#c7ab7a', yelek: '#3f7a80', yelekIsik: '#6aa4a8', sirma: '#e0bc66', kusak: '#c98f48', kusakKoyu: '#8e5e2a'}, salvar: true, alt: '#3e3a48', altKoyu: '#393343', corap: '#e9dcc0', ayakkabi: '#6b4830', omuz: 1.24, sakal: {tip: 'tam', renk: '#3a2a26', golge: '#281c1a', gri: '#54423c'}, biyik: '#3a2a26'},
  // gönlü bin bir şey isteyen delikanlı
  gencT: {modern: true, deri: '#efc4a0', deriKoyu: '#d2a07a', burun: '#e2b08c', yanak: '#ea917e', kas: '#33261e', iris: '#4a3222', sac: {tip: 'dagin', renk: '#3c2c24', isik: '#64503f'}, ust: {tip: 'cepken', renk: '#cdbb96', isik: '#fdf7e8', cizgi: '#c7ab7a', yelek: '#b0563c', yelekIsik: '#d8805e', sirma: '#e0bc66', kusak: '#3f6a80', kusakKoyu: '#2c4c60'}, salvar: true, alt: '#5c5446', altKoyu: '#4e4642', corap: '#e9dcc0', ayakkabi: '#6b4830', omuz: 1.1, biyik: '#3c2c24'},
  // yavrusunu kordan sakınan ana
  ana: {kadin: true, modern: true, deri: '#ecbf9a', deriKoyu: '#cc9870', burun: '#dcaa84', yanak: '#e08c78', kas: '#4a342a', iris: '#3a4a34', sac: {tip: 'basortu', renk: '#f2d9b4', koyu: '#cba676'}, ust: {tip: 'kaftan', renk: '#3a6f9a', isik: '#6c9cc2', ic: '#f8ecd6', cizgi: '#28506e', kusak: '#d8884a', kusakKoyu: '#a4602c', sirma: '#ecca7c'}, entari: true, alt: '#3a6f9a', corap: '#f3e4c6', ayakkabi: '#7a3f32', omuz: 0.96},
  yavru: {modern: true, cocuk: 0.56, deri: '#f5cfae', deriKoyu: '#dba886', burun: '#ebb998', yanak: '#f39886', kas: '#5a3a24', iris: '#5b4422', sac: {tip: 'dagin', renk: '#6a4428', isik: '#956a44'}, ust: {tip: 'kaftan', renk: '#a08a62', isik: '#b9a47c', ic: '#e9dcc0', cizgi: '#c9b68e', kusak: '#7a6244', kusakKoyu: '#5c4830', sirma: '#a58c56'}, entari: true, alt: '#a08a62', corap: '#eebf98', ayakkabi: '#6b4a32', omuz: 0.92},
  // günümüz: bahçedeki dede ve torunu
  dedeM: {modern: true, yasli: true, deri: '#e2b088', deriKoyu: '#c48c64', burun: '#d49e76', yanak: '#de8a70', kas: '#ddd4ca', kasKontur: true, iris: '#5a4a2c', biyik: '#e6ded4', sac: {tip: 'kisa', renk: '#ded7ce', isik: '#fbf7f0'}, ust: {tip: 'hirkaE', renk: '#5f7f9c', isik: '#8fadc6', bant: '#45627c', gomlek: '#f4ecda'}, alt: '#6a5e58', altKoyu: '#564c48', corap: '#6a5e58', ayakkabi: '#5a4238', omuz: 1.06},
  torun: {modern: true, cocuk: 0.52, deri: '#f3cba8', deriKoyu: '#d8a47e', burun: '#e8b691', yanak: '#f0947f', kas: '#4a3024', iris: '#4a3a22', sac: {tip: 'kisa', renk: '#52382a', isik: '#80604c'}, ust: {tip: 'kazak', renk: '#e88a4a', isik: '#f6b280', bant: '#c46a30'}, alt: '#5c6480', altKoyu: '#4a516a', corap: '#fffaf3', ayakkabi: '#d8703e', omuz: 0.94},
  // günümüz: hiçbir şeyle yetinmeyen adam
  adam: {modern: true, kas: '#3c2a24', iris: '#4e5a34', sac: {tip: 'dagin', renk: '#4a3630', isik: '#7c6258'}, ust: {tip: 'kazak', renk: '#a85a5a', isik: '#cc8884', bant: '#864040'}, alt: '#4a5268', altKoyu: '#383f52', corap: '#fffaf3', ayakkabi: '#7a4a34', omuz: 1.06, deri: '#e8b78e', deriKoyu: '#ca9068', burun: '#d9a37a', yanak: '#e28872'},
  // günümüz: yan komşu ve ailesi
  komsuM: {modern: true, biyik: '#5a4034', kas: '#4a342a', iris: '#4a3a22', sac: {tip: 'kisa', renk: '#6e5a4e', isik: '#a08a7c'}, ust: {tip: 'hirkaE', renk: '#5f9a7a', isik: '#8cc0a0', bant: '#46785e', gomlek: '#f6efe0'}, alt: '#5c5448', altKoyu: '#484136', corap: '#d9cdb8', ayakkabi: '#5a3c2c', omuz: 1.1, deri: '#efc4a0', deriKoyu: '#d2a07a', burun: '#e2b08c', yanak: '#ea917e'},
  esM: {kadin: true, modern: true, uzun: true, deri: '#f4cdae', deriKoyu: '#d8a684', burun: '#eab896', yanak: '#f09a8a', kas: '#4a3028', iris: '#4a3a2a', sac: {tip: 'basortu', renk: '#f4dcb8', koyu: '#cfae80'}, ust: {tip: 'hirka', renk: '#7e8fc0', isik: '#a8b6dc', bant: '#6272a4', bluz: '#fffaf0'}, etek: '#6a5a78', alt: '#6a5a78', altKoyu: '#564864', corap: '#e6d8c6', ayakkabi: '#8a5f68', omuz: 0.98},
  kizM: {kadin: true, modern: true, cocuk: 0.5, yaka: '#fffaf3', deri: '#f5cfae', deriKoyu: '#dba886', burun: '#ebb998', yanak: '#f39886', kas: '#5a3c2c', iris: '#5b6a34', sac: {tip: 'ikili', renk: '#6a4632', isik: '#98705a', kurdele: '#ff9aa8'}, ust: {tip: 'duz', renk: '#ee8a8a', isik: '#f8b2ac', bant: '#cc6868'}, etek: '#ee8a8a', alt: '#ee8a8a', altKoyu: '#cc6868', corap: '#fffaf3', ayakkabi: '#7a5aa0', omuz: 0.94},
  // caddede yakınanlar
  yol1: {modern: true, kas: '#2c2024', iris: '#3a2a1c', sac: {tip: 'dagin', renk: '#33282c', isik: '#5e4e54'}, ust: {tip: 'kapson', renk: '#5a7ab0', isik: '#8aa4d0', bant: '#40608e'}, alt: '#46506e', altKoyu: '#363f58', corap: '#fffaf3', ayakkabi: '#e8e4dc', omuz: 0.94, deri: '#e4b086', deriKoyu: '#c68c62', burun: '#d59c74', yanak: '#de846c'},
  yol2: {kadin: true, modern: true, uzun: true, yasli: true, kas: '#c9bdb2', kasKontur: true, iris: '#5b6a34', sac: {tip: 'basortu', renk: '#f0e4cc', koyu: '#c9b48e'}, ust: {tip: 'hirka', renk: '#a8708a', isik: '#cc9cb2', bant: '#88546e', bluz: '#f7eee0'}, etek: '#6a5a78', alt: '#6a5a78', altKoyu: '#54465f', corap: '#d9c7b4', ayakkabi: '#5a4038', deri: '#e8bd9a', deriKoyu: '#c99774', burun: '#d8a682', yanak: '#dc8c76'},
  yol3: {modern: true, kas: '#5a3c2c', iris: '#5b6a34', sac: {tip: 'kisa', renk: '#6a4632', isik: '#98705a'}, ust: {tip: 'takim', renk: '#3f5578', isik: '#6a82a6', bant: '#2f4160', gomlek: '#fbf7ee', kravat: '#a8443c'}, alt: '#3a4a68', altKoyu: '#2d3b54', corap: '#3a4a68', ayakkabi: '#4a342c', omuz: 1.1, deri: '#f5cfae', deriKoyu: '#dba886', burun: '#ebb998', yanak: '#f39886'},
  yol4: {kadin: true, modern: true, uzun: true, kas: '#5a3a2e', iris: '#4a3a2a', sac: {tip: 'basortu', renk: '#a8c4b4', koyu: '#7a9a88'}, ust: {tip: 'hirka', renk: '#6a8fb4', isik: '#9ab8d4', bant: '#4e7092', bluz: '#fffaf0'}, etek: '#4e5878', alt: '#4e5878', altKoyu: '#3e4660', corap: '#d9c7b4', ayakkabi: '#7a4a44', deri: '#f5cfae', deriKoyu: '#dba886', burun: '#ebb998', yanak: '#f39886'},
};

// kabarık "pos" saç (peruk gibi): arkada başı saran yumak, önde düzensiz perçem, birkaç kır tutam
function posArka(ctx, K, R) {
  daireKumesi(ctx, [[-0.95 * R, -0.15 * R, 0.5 * R], [0.95 * R, -0.15 * R, 0.5 * R], [-0.6 * R, -0.78 * R, 0.56 * R], [0.6 * R, -0.78 * R, 0.56 * R],
    [0, -0.98 * R, 0.6 * R], [-1.08 * R, 0.32 * R, 0.36 * R], [1.08 * R, 0.32 * R, 0.36 * R]], K.sac.renk, LW);
}
function posOn(ctx, K, R) {
  const s = K.sac;
  ctx.beginPath(); ctx.moveTo(-1.02 * R, 0.0);
  ctx.bezierCurveTo(-1.1 * R, -0.95 * R, -0.5 * R, -1.32 * R, 0.05 * R, -1.3 * R);
  ctx.bezierCurveTo(0.65 * R, -1.3 * R, 1.12 * R, -0.95 * R, 1.02 * R, 0.0);
  const dis = [[0.9, -0.3], [0.72, -0.5], [0.55, -0.32], [0.36, -0.55], [0.15, -0.36], [-0.05, -0.58], [-0.25, -0.38], [-0.45, -0.6], [-0.62, -0.38], [-0.8, -0.55], [-0.92, -0.2]];
  for (const [x, y] of dis) ctx.lineTo(x * R, y * R);
  ctx.closePath(); boya(ctx, s.renk, KONTUR, LW);
  ctx.strokeStyle = s.isik; ctx.lineCap = 'round'; ctx.lineWidth = 0.07 * R;
  ctx.beginPath(); ctx.arc(-0.1 * R, -0.3 * R, 0.85 * R, derece(-150), derece(-115)); ctx.stroke();
  if (s.gri) {
    ctx.strokeStyle = s.gri; ctx.lineWidth = 0.06 * R;
    for (const [x0, y0, x1, y1] of [[-0.75, -0.95, -0.55, -0.6], [0.45, -1.15, 0.3, -0.7], [0.85, -0.7, 0.7, -0.4]]) { ctx.beginPath(); ctx.moveTo(x0 * R, y0 * R); ctx.quadraticCurveTo((x0 + x1) / 2 * R + 0.06 * R, (y0 + y1) / 2 * R, x1 * R, y1 * R); ctx.stroke(); }
  }
}

// steteskop: boynun iki yanından inen hortum + göğüste kulaklık ucu (gövde koordinatı, Rb)
function steteskop(ctx, R) {
  tup(ctx, [[-0.42 * R, -0.02 * R], [-0.5 * R, 0.6 * R], [-0.3 * R, 1.25 * R], [0.05 * R, 1.55 * R]], 0.09 * R, '#4a4e58');
  tup(ctx, [[0.42 * R, -0.02 * R], [0.5 * R, 0.6 * R], [0.35 * R, 1.1 * R]], 0.09 * R, '#4a4e58');
  daire(ctx, 0.35 * R, 1.16 * R, 0.08 * R, '#c9ced6', LW * 0.6);
  daire(ctx, 0.08 * R, 1.62 * R, 0.2 * R, '#c9ced6', LW * 0.8);
  daire(ctx, 0.08 * R, 1.62 * R, 0.1 * R, '#9aa1ab', LW * 0.5);
}
// hemşire bonesi (topuzun önünde, alnın üstünde)
function boneCiz(ctx, K, R) {
  ctx.beginPath(); ctx.moveTo(-0.62 * R, -0.78 * R); ctx.lineTo(-0.5 * R, -1.28 * R); ctx.quadraticCurveTo(0, -1.4 * R, 0.5 * R, -1.28 * R); ctx.lineTo(0.62 * R, -0.78 * R);
  ctx.quadraticCurveTo(0, -0.9 * R, -0.62 * R, -0.78 * R); ctx.closePath(); boya(ctx, K.bone, KONTUR, LW);
  ctx.strokeStyle = '#3f8f8a'; ctx.lineWidth = 0.09 * R; ctx.beginPath(); ctx.moveTo(-0.58 * R, -0.95 * R); ctx.quadraticCurveTo(0, -1.06 * R, 0.58 * R, -0.95 * R); ctx.stroke();
}

function tup(ctx, noktalar, kalinlik, renk, kontur = true) {
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(...noktalar[0]); for (const n of noktalar.slice(1)) ctx.lineTo(...n);
  if (kontur) { ctx.strokeStyle = KONTUR; ctx.lineWidth = kalinlik + LW * 2; ctx.stroke(); }
  ctx.strokeStyle = renk; ctx.lineWidth = kalinlik; ctx.stroke();
}
function daire(ctx, x, y, r, dolgu, lw = LW) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); boya(ctx, dolgu, KONTUR, lw); }

// birleşik daire kümesi: dış hatta kontur, içte tek renk (kıvırcık saç, bulut)
function daireKumesi(ctx, daireler, dolgu, kal = LW) {
  ctx.fillStyle = KONTUR;
  for (const [x, y, r] of daireler) { ctx.beginPath(); ctx.arc(x, y, r + kal, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = dolgu;
  for (const [x, y, r] of daireler) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); }
}

// ---------------------------------------------------------------- kollar ve eller
function dirsekHesap(omuz, el, Lu, Lf, yon) {
  const dx = el[0] - omuz[0], dy = el[1] - omuz[1];
  let d = Math.hypot(dx, dy) || 1;
  const ux = dx / d, uy = dy / d;
  if (d > Lu + Lf - 1) { d = Lu + Lf - 1; el = [omuz[0] + ux * d, omuz[1] + uy * d]; }
  const a = (Lu * Lu - Lf * Lf + d * d) / (2 * d), h = Math.sqrt(Math.max(0, Lu * Lu - a * a));
  const mx = omuz[0] + ux * a, my = omuz[1] + uy * a;
  const c1 = [mx - uy * h, my + ux * h], c2 = [mx + uy * h, my - ux * h];
  const p = c => yon * c[0] * 0.5 + c[1];
  return { dirsek: p(c1) > p(c2) ? c1 : c2, el };
}

function elCiz(ctx, K, R, el, yon, tip, t, aci = 0) {
  const [x, y] = el, r = 0.3 * R, lw = Math.min(LW, r * 0.2), s = yon < 0 ? 1 : -1;
  ctx.save(); ctx.translate(x, y); ctx.rotate(aci); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const P = [], cizgi = [], on = [];
  const kap = (ax, ay, bx, by, w) => P.push([1, ax * r, ay * r, bx * r, by * r, w * r]);
  const elp = (cx, cy, rx, ry) => P.push([0, cx * r, cy * r, rx * r, ry * r]);
  if (tip === 'acik') {                       // açık el: avuç + dört parmak + başparmak
    elp(0, 0, 0.74, 0.7);
    const d = Math.sin(t * 2.1) * 0.03;
    const F = [[-0.46, 0.86, -0.14], [-0.155, 1.02, -0.045], [0.155, 0.98, 0.045], [0.46, 0.8, 0.14]];
    F.forEach(([fx, L, q]) => { const a_ = q + d * (fx > 0 ? 1 : -1); kap(fx, -0.42, fx + Math.sin(a_) * L, -0.42 - Math.cos(a_) * L, 0.33); });
    for (let i = 0; i < 3; i++) { const m = (F[i][0] + F[i + 1][0]) / 2; cizgi.push([m, -0.5, m + (F[i][2] + F[i + 1][2]) * 0.35, -1.05]); }
    kap(s * 0.5, 0.18, s * 1.02, -0.34, 0.34);
  } else if (tip === 'isaret') {              // işaret: kenardaki işaret parmağı uzun, öbür üç parmak kıvrık (boğumlar), başparmak önde
    elp(0, 0, 0.8, 0.74);
    kap(-s * 0.46, -0.3, -s * 0.46, -1.7, 0.36);
    elp(-s * 0.04, -0.6, 0.2, 0.17); elp(s * 0.3, -0.57, 0.2, 0.17); elp(s * 0.6, -0.45, 0.17, 0.15);
    on.push([1, s * 0.66 * r, 0.22 * r, -s * 0.12 * r, -0.12 * r, 0.32 * r]);
  } else if (tip === 'bas') {                 // başparmak yukarı
    elp(0.05, 0.05, 0.86, 0.8);
    kap(-0.25, -0.3, -0.3, -1.45, 0.42);
    for (let k = 0; k < 3; k++) cizgi.push([0.2, -0.35 + k * 0.33, 0.8, -0.35 + k * 0.33]);
  } else {                                    // yumruk: üstte dört boğum, önde başparmak
    elp(0, 0, 0.86, 0.78);
    for (const k of [-0.5, -0.17, 0.17, 0.5]) elp(k, -0.62 + Math.abs(k) * 0.16, 0.2, 0.17);
    on.push([1, s * 0.66 * r, 0.24 * r, -s * 0.08 * r, -0.14 * r, 0.32 * r]);
  }
  const yol = (q, ek) => {
    ctx.beginPath();
    if (q[0]) { ctx.moveTo(q[1], q[2]); ctx.lineTo(q[3], q[4]); ctx.lineWidth = q[5] + 2 * ek; ctx.stroke(); }
    else { ctx.ellipse(q[1], q[2], q[3] + ek, q[4] + ek, 0, 0, Math.PI * 2); ctx.fill(); }
  };
  ctx.strokeStyle = ctx.fillStyle = KONTUR; for (const q of P) yol(q, lw);
  ctx.strokeStyle = ctx.fillStyle = K.deri; for (const q of P) yol(q, 0);
  for (const q of on) { ctx.strokeStyle = KONTUR; yol(q, lw * 0.8); ctx.strokeStyle = K.deri; yol(q, 0); }
  ctx.strokeStyle = rgba(KONTUR, 0.55); ctx.lineWidth = lw * 0.6;
  for (const [x1, y1, x2, y2] of cizgi) { ctx.beginPath(); ctx.moveTo(x1 * r, y1 * r); ctx.lineTo(x2 * r, y2 * r); ctx.stroke(); }
  ctx.restore();
}

function kolCiz(ctx, K, R, yon, hedef, tip, t, aci, esya, dir) {
  if (!hedef) return;
  const om = K.omuz || 1;
  const omuz = [yon * 0.98 * om * R, 0.32 * R];
  const { dirsek, el } = dir ? { dirsek: [dir[0] * R, dir[1] * R], el: [hedef[0] * R, hedef[1] * R] } : dirsekHesap(omuz, [hedef[0] * R, hedef[1] * R], 1.25 * R, 1.15 * R, yon);
  const kal = (K.kadin ? 0.46 : 0.52) * R;
  const vx = el[0] - dirsek[0], vy = el[1] - dirsek[1], vl = Math.hypot(vx, vy) || 1;
  if (K.ust.kisaKol) {         // kısa kol: önkol çıplak, yen dirseğin üstünde biter
    tup(ctx, [dirsek, el], kal * 0.86, K.deri);
    tup(ctx, [omuz, [kar(omuz[0], dirsek[0], 0.72), kar(omuz[1], dirsek[1], 0.72)]], kal * 1.12, K.ust.renk);
  } else {
    tup(ctx, [omuz, dirsek, el], kal, K.ust.renk);
    ctx.lineCap = 'butt'; ctx.strokeStyle = K.ust.bant || K.ust.isik; ctx.lineWidth = kal;
    ctx.beginPath(); ctx.moveTo(el[0] - vx / vl * 0.34 * R, el[1] - vy / vl * 0.34 * R); ctx.lineTo(el[0] - vx / vl * 0.2 * R, el[1] - vy / vl * 0.2 * R); ctx.stroke();
  }
  if (esya) esya(ctx, el, R);
  elCiz(ctx, K, R, el, yon, tip, t, aci === undefined ? Math.atan2(vy, vx) + Math.PI / 2 : aci);
}

// ---------------------------------------------------------------- gövde, bacaklar
function bacakCiz(ctx, K, R, bacak) {
  if (!bacak || bacak.bagdas || bacak.cok) return;
  if (K.salvar && !bacak.diz && !bacak.oturma) { salvarCiz(ctx, K, R, bacak); return; }
  if (K.entari && !bacak.oturma) { entariCiz(ctx, K, R, bacak); return; }
  if (bacak.diz && K.etek) { dizEtek(ctx, K, R); return; }
  if (bacak.diz) {
    // yerde diz çökmüş oturuş (önden): uyluklar öne-yana, dizler yerde, ayaklar altta gizli
    const renk = K.alt;
    ctx.beginPath(); ctx.ellipse(0, 3.95 * R, 1.35 * R, 0.34 * R, 0, 0, Math.PI * 2); boya(ctx, renk, KONTUR, LW);
    for (const s of [-1, 1]) {
      const kalca = [s * 0.5 * R, 3.25 * R], diz = [s * 0.92 * R, 3.82 * R];
      tup(ctx, [kalca, diz], 0.82 * R, renk);
      ctx.beginPath(); ctx.ellipse(diz[0], diz[1], 0.47 * R, 0.33 * R, 0, 0, Math.PI * 2); boya(ctx, renk, KONTUR, LW);
      ctx.fillStyle = 'rgba(255,255,255,0.14)'; ctx.beginPath(); ctx.ellipse(diz[0] - s * 0.06 * R, diz[1] - 0.12 * R, 0.26 * R, 0.12 * R, 0, 0, Math.PI * 2); ctx.fill();
    }
    return;
  }
  if (bacak.oturma && (K.etek || K.entari)) { oturEtek(ctx, K, R, bacak); return; }
  if (bacak.oturma) {
    // önden oturuş: uyluk kısalmış (bize doğru), diz kapağı öne çıkık, baldır aşağı
    const renk = K.alt || K.etek || K.corap;
    for (const s of [-1, 1]) {
      const kalca = [s * 0.5 * R, 3.2 * R], diz = [s * 0.6 * R, 3.72 * R], ayak = [s * (0.64 + (bacak.ayakAcik || 0)) * R, 4.95 * R];
      tup(ctx, [diz, ayak], 0.5 * R, K.alt || K.corap);
      ctx.beginPath(); ctx.ellipse(ayak[0] + s * 0.04 * R, ayak[1] + 0.1 * R, 0.36 * R, 0.24 * R, 0, 0, Math.PI * 2); boya(ctx, K.ayakkabi, KONTUR, LW);
      tup(ctx, [kalca, diz], 0.74 * R, renk);
      ctx.beginPath(); ctx.ellipse(diz[0], diz[1] - 0.02 * R, 0.37 * R, 0.3 * R, 0, 0, Math.PI * 2); boya(ctx, renk, KONTUR, LW);
      ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.beginPath(); ctx.ellipse(diz[0] - s * 0.04 * R, diz[1] - 0.1 * R, 0.22 * R, 0.13 * R, 0, 0, Math.PI * 2); ctx.fill();
    }
    return;
  }
  const etek = !!K.etek;
  for (const s of [-1, 1]) {
    const ayak = bacak[s < 0 ? 'A' : 'B'];
    const kalca = [s * 0.45 * R, (etek ? 4.2 : 3.15) * R], f = [ayak[0] * R, ayak[1] * R];
    const diz = [kar(kalca[0], f[0], 0.5) + s * 0.12 * R * (bacak.bukum || 0), kar(kalca[1], f[1], 0.5)];
    tup(ctx, [kalca, diz, f], (etek ? 0.36 : 0.6) * R, etek ? K.corap : K.alt);
    ctx.beginPath(); ctx.ellipse(f[0] + s * 0.1 * R, f[1] + 0.12 * R, 0.4 * R, 0.21 * R, 0, 0, Math.PI * 2); boya(ctx, K.ayakkabi, KONTUR, LW);
  }
  if (etek) {
    ctx.beginPath(); ctx.moveTo(-1.08 * R, 3.1 * R); ctx.lineTo(1.08 * R, 3.1 * R); const eB = K.uzun ? 5.36 : 4.75; ctx.lineTo(1.3 * R, eB * R);
    ctx.quadraticCurveTo(0, (eB + 0.15) * R, -1.3 * R, eB * R); ctx.closePath(); boya(ctx, K.etek, KONTUR, LW);
    ctx.strokeStyle = rgba('#000000', 0.15); ctx.lineWidth = 0.05 * R;
    for (const x of [-0.6, 0, 0.6]) { ctx.beginPath(); ctx.moveTo(x * R, 3.5 * R); ctx.lineTo(x * 1.18 * R, eB * R); ctx.stroke(); }
  }
}

function govdeCiz(ctx, K, R) {
  const o = K.omuz || 1, u = K.ust;
  const g = [[-0.45, -0.04], [-1.0 * o, 0.08], [-1.22 * o, 0.5], [-1.14 * o, 2.2], [-1.1 * o, 3.45], [1.1 * o, 3.45], [1.14 * o, 2.2], [1.22 * o, 0.5], [1.0 * o, 0.08], [0.45, -0.04]].map(([x, y]) => [x * R, y * R]);
  ctx.beginPath(); egriYol(ctx, g, true, 0.55); boya(ctx, u.renk, KONTUR, LW);
  ctx.save(); ctx.beginPath(); egriYol(ctx, g, true, 0.55); ctx.clip();
  ctx.fillStyle = u.isik; ctx.beginPath(); ctx.ellipse(-0.95 * o * R, 0.35 * R, 0.42 * R, 0.24 * R, -0.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.15)'; ctx.fillRect(0.55 * R, -0.2 * R, R, 4 * R);
  if (u.tip === 'kazak') {
    ctx.fillStyle = u.bant; ctx.fillRect(-1.5 * R, 3.18 * R, 3 * R, 0.3 * R);
    ctx.strokeStyle = rgba('#000000', 0.12); ctx.lineWidth = 0.03 * R;
    for (let x = -1.4; x < 1.4; x += 0.12) { ctx.beginPath(); ctx.moveTo(x * R, 3.2 * R); ctx.lineTo(x * R, 3.48 * R); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(-1.5 * R, 3.18 * R); ctx.lineTo(1.5 * R, 3.18 * R); boya(ctx, null, KONTUR, LW * 0.7);
  }
  if (u.tip === 'kapson') {
    ctx.fillStyle = u.bant; ctx.fillRect(-1.5 * R, 3.15 * R, 3 * R, 0.33 * R);
    ctx.beginPath(); ctx.moveTo(-1.5 * R, 3.15 * R); ctx.lineTo(1.5 * R, 3.15 * R); boya(ctx, null, KONTUR, LW * 0.7);
    ctx.beginPath(); ctx.moveTo(-0.8 * R, 3.15 * R); ctx.lineTo(-0.62 * R, 2.3 * R); ctx.lineTo(0.62 * R, 2.3 * R); ctx.lineTo(0.8 * R, 3.15 * R);
    boya(ctx, null, KONTUR, LW * 0.7);
    ctx.fillStyle = rgba('#000000', 0.07); ctx.beginPath(); ctx.moveTo(-0.8 * R, 3.15 * R); ctx.lineTo(-0.62 * R, 2.3 * R); ctx.lineTo(0.62 * R, 2.3 * R); ctx.lineTo(0.8 * R, 3.15 * R); ctx.closePath(); ctx.fill();
  }
  if (K.tulum) {               // iş tulumu: göğüslük + askılar + bel
    ctx.fillStyle = K.tulum;
    ctx.beginPath(); ctx.roundRect(-0.72 * R, 1.15 * R, 1.44 * R, 2.6 * R, 0.12 * R); ctx.fill();
    ctx.fillRect(-1.6 * R, 2.55 * R, 3.2 * R, 1.2 * R);
    ctx.beginPath(); ctx.roundRect(-0.72 * R, 1.15 * R, 1.44 * R, 1.5 * R, 0.12 * R); boya(ctx, null, KONTUR, LW * 0.8);
    ctx.beginPath(); ctx.moveTo(-1.6 * R, 2.55 * R); ctx.lineTo(-0.72 * R, 2.55 * R); ctx.moveTo(0.72 * R, 2.55 * R); ctx.lineTo(1.6 * R, 2.55 * R); boya(ctx, null, KONTUR, LW * 0.8);
    for (const sg of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(sg * 0.55 * R, 1.2 * R); ctx.lineTo(sg * 0.78 * R, 0.0); ctx.lineCap = 'butt';
      ctx.strokeStyle = KONTUR; ctx.lineWidth = 0.2 * R + LW * 1.6; ctx.stroke(); ctx.strokeStyle = K.tulum; ctx.lineWidth = 0.2 * R; ctx.stroke();
      daire(ctx, sg * 0.52 * R, 1.32 * R, 0.07 * R, '#f2c14e', LW * 0.5);
    }
    ctx.beginPath(); ctx.roundRect(-0.36 * R, 1.55 * R, 0.72 * R, 0.55 * R, 0.06 * R); boya(ctx, K.tulumIsik, KONTUR, LW * 0.6);
  }
  if (u.tip === 'cubbe') {     // cübbe: önde gömlek (kareli olabilir), iki yaka kenarı, dikiş
    ctx.beginPath(); ctx.moveTo(-0.46 * R, -0.1 * R); ctx.lineTo(-0.1 * R, 1.75 * R); ctx.lineTo(0.1 * R, 1.75 * R); ctx.lineTo(0.46 * R, -0.1 * R); ctx.closePath(); boya(ctx, u.gomlek, KONTUR, LW);
    if (u.kareli) {
      ctx.save(); ctx.beginPath(); ctx.moveTo(-0.46 * R, -0.1 * R); ctx.lineTo(-0.1 * R, 1.75 * R); ctx.lineTo(0.1 * R, 1.75 * R); ctx.lineTo(0.46 * R, -0.1 * R); ctx.closePath(); ctx.clip();
      ctx.strokeStyle = rgba(u.kareli, 0.75); ctx.lineWidth = 0.07 * R;
      for (let k = -4; k <= 4; k++) { ctx.beginPath(); ctx.moveTo(k * 0.16 * R, -0.2 * R); ctx.lineTo(k * 0.16 * R, 1.8 * R); ctx.stroke(); }
      for (let k = 0; k < 12; k++) { ctx.beginPath(); ctx.moveTo(-0.5 * R, (k * 0.16 - 0.1) * R); ctx.lineTo(0.5 * R, (k * 0.16 - 0.1) * R); ctx.stroke(); }
      ctx.restore(); ctx.beginPath(); ctx.moveTo(-0.46 * R, -0.1 * R); ctx.lineTo(-0.1 * R, 1.75 * R); ctx.lineTo(0.1 * R, 1.75 * R); ctx.lineTo(0.46 * R, -0.1 * R); ctx.closePath(); boya(ctx, null, KONTUR, LW);
    }
    ctx.strokeStyle = rgba('#000000', 0.1); ctx.lineWidth = 0.04 * R; ctx.beginPath(); ctx.moveTo(0, 0.3 * R); ctx.lineTo(0, 1.7 * R); ctx.stroke();
    for (const sg of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(sg * 0.5 * R, -0.12 * R); ctx.lineTo(sg * 0.12 * R, 1.8 * R); ctx.lineTo(sg * 0.12 * R, 3.6 * R);
      ctx.strokeStyle = KONTUR; ctx.lineWidth = LW * 0.9; ctx.stroke();
      ctx.strokeStyle = u.isik; ctx.lineWidth = 0.05 * R; ctx.beginPath(); ctx.moveTo(sg * 0.62 * R, 0.0); ctx.lineTo(sg * 0.24 * R, 1.8 * R); ctx.stroke();
    }
    ctx.strokeStyle = rgba('#ffffff', 0.06); ctx.lineWidth = 0.03 * R;
    for (let x = -1.0; x < 1.05; x += 0.16) { if (Math.abs(x) < 0.4) continue; ctx.beginPath(); ctx.moveTo(x * R, 0.7 * R); ctx.lineTo(x * 1.03 * R, 3.4 * R); ctx.stroke(); }
  }
  if (u.tip === 'takim') {     // takım elbise: beyaz gömlek, kırmızı kravat, açık renk yakalar, düğmeler, cep mendili
    ctx.beginPath(); ctx.moveTo(-0.44 * R, -0.1 * R); ctx.lineTo(0, 1.6 * R); ctx.lineTo(0.44 * R, -0.1 * R); ctx.closePath(); boya(ctx, u.gomlek, KONTUR, LW);
    if (u.kravat) {
      ctx.beginPath(); ctx.moveTo(-0.1 * R, 0.2 * R); ctx.lineTo(0.1 * R, 0.2 * R); ctx.lineTo(0.17 * R, 1.22 * R); ctx.lineTo(0, 1.48 * R); ctx.lineTo(-0.17 * R, 1.22 * R); ctx.closePath(); boya(ctx, u.kravat, KONTUR, LW * 0.8);
      ctx.strokeStyle = rgba('#000000', 0.18); ctx.lineWidth = 0.05 * R; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(-0.12 * R, (0.45 + k * 0.24) * R); ctx.lineTo(0.12 * R, (0.33 + k * 0.24) * R); ctx.stroke(); }
    } else for (const y of [0.55, 1.0]) daire(ctx, 0, y * R, 0.045 * R, '#c9c4b8', LW * 0.4);
    for (const sg of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sg * 0.5 * R, -0.12 * R); ctx.lineTo(sg * 0.04 * R, 1.68 * R); ctx.lineTo(sg * 0.68 * R, 0.85 * R); ctx.lineTo(sg * 0.6 * R, 0.4 * R); ctx.closePath(); boya(ctx, u.isik, KONTUR, LW * 0.8); }
    ctx.beginPath(); ctx.moveTo(0, 1.68 * R); ctx.lineTo(0, 3.5 * R); boya(ctx, null, KONTUR, LW * 0.8);
    for (const y of [2.05, 2.7]) daire(ctx, 0.13 * R, y * R, 0.07 * R, '#1e2438', LW * 0.5);
    ctx.beginPath(); ctx.moveTo(0.62 * R, 1.2 * R); ctx.lineTo(0.95 * R, 1.2 * R); ctx.lineTo(0.88 * R, 1.38 * R); ctx.lineTo(0.68 * R, 1.38 * R); ctx.closePath(); boya(ctx, '#f6f6f2', KONTUR, LW * 0.5);
    ctx.beginPath(); ctx.moveTo(0.6 * R, 1.38 * R); ctx.lineTo(1.0 * R, 1.38 * R); boya(ctx, null, KONTUR, LW * 0.6);
  }
  if (u.tip === 'hirkaE') {
    ctx.beginPath(); ctx.moveTo(-0.46 * R, -0.1 * R); ctx.lineTo(-0.08 * R, 2.0 * R); ctx.lineTo(0.08 * R, 2.0 * R); ctx.lineTo(0.46 * R, -0.1 * R); ctx.closePath(); boya(ctx, u.gomlek, KONTUR, LW);
    ctx.beginPath(); ctx.moveTo(0, 2.0 * R); ctx.lineTo(0, 3.6 * R); boya(ctx, null, KONTUR, LW * 0.8);
    for (let k = 0; k < 3; k++) daire(ctx, 0.16 * R, (2.3 + k * 0.42) * R, 0.065 * R, '#2f3038', LW * 0.5);
    ctx.strokeStyle = rgba('#000000', 0.12); ctx.lineWidth = 0.03 * R;
    for (let x = -1.1; x < 1.1; x += 0.14) { if (Math.abs(x) < 0.5) continue; ctx.beginPath(); ctx.moveTo(x * R, 0.6 * R); ctx.lineTo(x * R, 3.4 * R); ctx.stroke(); }
  }
  if (u.tip === 'hirka') {
    ctx.beginPath(); ctx.moveTo(-0.42 * R, -0.1 * R); ctx.lineTo(0, 1.75 * R); ctx.lineTo(0.42 * R, -0.1 * R); ctx.closePath(); boya(ctx, u.bluz, KONTUR, LW);
    ctx.beginPath(); ctx.moveTo(0, 1.75 * R); ctx.lineTo(0, 3.6 * R); boya(ctx, null, KONTUR, LW * 0.8);
    for (let k = 0; k < 3; k++) daire(ctx, 0.16 * R, (2.1 + k * 0.45) * R, 0.07 * R, '#f3e3c3', LW * 0.6);
    ctx.fillStyle = rgba('#000000', 0.12); ctx.beginPath(); ctx.roundRect(-0.95 * R, 2.15 * R, 0.55 * R, 0.5 * R, 0.08 * R); ctx.fill();
    ctx.beginPath(); ctx.roundRect(-0.95 * R, 2.15 * R, 0.55 * R, 0.5 * R, 0.08 * R); boya(ctx, null, KONTUR, LW * 0.6);
  }
  if (u.tip === 'cepken') cepkenCiz(ctx, K, R);
  if (u.tip === 'kaftan') kaftanCiz(ctx, K, R);
  ctx.restore();
}

function boyunCiz(ctx, K, R) {
  const bw = K.kadin ? 0.19 : 0.23, u = K.ust;
  if (u.tip === 'kapson') {             // kapüşon: boynun arkasında kalın, yumuşak bir yığın
    ctx.beginPath(); ctx.moveTo(-0.98 * R, 0.12 * R);
    ctx.bezierCurveTo(-1.0 * R, -0.42 * R, -0.62 * R, -0.62 * R, 0, -0.62 * R);
    ctx.bezierCurveTo(0.62 * R, -0.62 * R, 1.0 * R, -0.42 * R, 0.98 * R, 0.12 * R); ctx.closePath();
    boya(ctx, u.bant, KONTUR, LW);
    ctx.fillStyle = rgba('#000000', 0.1); ctx.beginPath(); ctx.ellipse(0, -0.18 * R, 0.62 * R, 0.3 * R, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.beginPath(); ctx.rect(-bw * R, -0.55 * R, 2 * bw * R, 0.6 * R); boya(ctx, K.deriKoyu, KONTUR, LW);
  if (u.tip === 'kapson') {
    for (const sg of [-1, 1]) {          // kapüşon ağzının kenarları: boynu saran, önde kesişen iki bant
      ctx.beginPath(); ctx.moveTo(sg * 0.62 * R, -0.12 * R); ctx.quadraticCurveTo(sg * 0.42 * R, 0.42 * R, -sg * 0.12 * R, 0.62 * R);
      ctx.lineCap = 'round'; ctx.strokeStyle = KONTUR; ctx.lineWidth = 0.26 * R + LW * 2; ctx.stroke(); ctx.strokeStyle = u.renk; ctx.lineWidth = 0.26 * R; ctx.stroke();
    }
    ctx.strokeStyle = rgba('#000000', 0.12); ctx.lineWidth = 0.04 * R;
    ctx.beginPath(); ctx.moveTo(0.62 * R, -0.12 * R); ctx.quadraticCurveTo(0.42 * R, 0.42 * R, -0.12 * R, 0.62 * R); ctx.stroke();
    for (const sg of [-1, 1]) {          // ipler
      const x0 = sg * 0.2 * R, y0 = 0.5 * R;
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(x0 + sg * 0.05 * R, 1.0 * R, x0 + sg * 0.02 * R, 1.45 * R);
      ctx.lineCap = 'round'; ctx.strokeStyle = KONTUR; ctx.lineWidth = 0.06 * R + LW * 1.2; ctx.stroke(); ctx.strokeStyle = u.ip; ctx.lineWidth = 0.06 * R; ctx.stroke();
      ctx.beginPath(); ctx.roundRect(x0 + sg * 0.02 * R - 0.045 * R, 1.42 * R, 0.09 * R, 0.16 * R, 0.03 * R); boya(ctx, '#c9c4ba', KONTUR, LW * 0.5);
    }
  }
  if (u.tip === 'tisort') {             // oval yaka: göğüs açık
    ctx.beginPath(); ctx.moveTo(-0.5 * R, -0.02 * R); ctx.quadraticCurveTo(0, 0.62 * R, 0.5 * R, -0.02 * R); ctx.closePath();
    boya(ctx, K.deri, KONTUR, LW);
    ctx.fillStyle = K.deriKoyu; ctx.beginPath(); ctx.moveTo(-0.3 * R, -0.02 * R); ctx.quadraticCurveTo(0, 0.12 * R, 0.3 * R, -0.02 * R); ctx.closePath(); ctx.fill();
  } else if (u.tip === 'kazak' || u.tip === 'tisortE') {
    ctx.beginPath(); ctx.moveTo(-0.5 * R, -0.04 * R); ctx.quadraticCurveTo(0, 0.42 * R, 0.5 * R, -0.04 * R);
    ctx.lineCap = 'round'; ctx.strokeStyle = KONTUR; ctx.lineWidth = 0.2 * R + LW * 2; ctx.stroke(); ctx.strokeStyle = u.bant; ctx.lineWidth = 0.2 * R; ctx.stroke();
  } else if (u.tip === 'bluz') {        // lacivert yaka + fiyonk
    ctx.beginPath(); ctx.moveTo(-0.46 * R, -0.04 * R); ctx.quadraticCurveTo(0, 0.36 * R, 0.46 * R, -0.04 * R);
    ctx.lineCap = 'round'; ctx.strokeStyle = KONTUR; ctx.lineWidth = 0.15 * R + LW * 2; ctx.stroke(); ctx.strokeStyle = u.fiyonk; ctx.lineWidth = 0.15 * R; ctx.stroke();
    const fy = 0.2 * R;
    for (const sg of [-1, 1]) {              // kuyruklar
      ctx.beginPath(); ctx.moveTo(sg * 0.04 * R, fy); ctx.lineTo(sg * 0.2 * R, fy + 0.62 * R); ctx.lineTo(sg * 0.08 * R, fy + 0.55 * R); ctx.lineTo(sg * 0.0, fy + 0.05 * R); ctx.closePath();
      boya(ctx, u.fiyonk, KONTUR, LW * 0.8);
    }
    for (const sg of [-1, 1]) {              // ilmekler
      ctx.beginPath(); ctx.moveTo(0, fy);
      ctx.bezierCurveTo(sg * 0.22 * R, fy - 0.3 * R, sg * 0.5 * R, fy - 0.2 * R, sg * 0.46 * R, fy + 0.06 * R);
      ctx.bezierCurveTo(sg * 0.42 * R, fy + 0.26 * R, sg * 0.2 * R, fy + 0.2 * R, 0, fy); ctx.closePath();
      boya(ctx, u.fiyonk, KONTUR, LW * 0.8);
      ctx.strokeStyle = u.fiyonkIsik; ctx.lineWidth = 0.05 * R; ctx.beginPath(); ctx.moveTo(sg * 0.12 * R, fy - 0.08 * R); ctx.quadraticCurveTo(sg * 0.3 * R, fy - 0.18 * R, sg * 0.38 * R, fy - 0.04 * R); ctx.stroke();
    }
    ctx.beginPath(); ctx.roundRect(-0.09 * R, fy - 0.08 * R, 0.18 * R, 0.17 * R, 0.05 * R); boya(ctx, u.fiyonkIsik, KONTUR, LW * 0.8);
  } else if (u.tip === 'hirkaE') {      // açık gömlek yakası + yaka mikrofonu
    for (const sg of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sg * 0.06 * R, 0.16 * R); ctx.lineTo(sg * 0.4 * R, -0.12 * R); ctx.lineTo(sg * 0.36 * R, 0.3 * R); ctx.closePath(); boya(ctx, u.gomlek, KONTUR, LW * 0.8); }
    daire(ctx, -0.22 * R, 0.55 * R, 0.07 * R, '#26262b', LW * 0.4);
  } else if (u.tip === 'takim') {      // gömlek yakası + kravat düğümü
    for (const sg of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sg * 0.04 * R, 0.24 * R); ctx.lineTo(sg * 0.36 * R, -0.12 * R); ctx.lineTo(sg * 0.34 * R, 0.3 * R); ctx.closePath(); boya(ctx, u.gomlek, KONTUR, LW * 0.8); }
    if (u.kravat) { ctx.beginPath(); ctx.moveTo(-0.12 * R, 0.05 * R); ctx.lineTo(0.12 * R, 0.05 * R); ctx.lineTo(0.08 * R, 0.26 * R); ctx.lineTo(-0.08 * R, 0.26 * R); ctx.closePath(); boya(ctx, u.kravat, KONTUR, LW * 0.8); }
  } else if (u.tip === 'cubbe') {      // beyaz gömlek yakası (sakalın iki yanından görünür)
    for (const sg of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sg * 0.06 * R, 0.22 * R); ctx.lineTo(sg * 0.44 * R, -0.14 * R); ctx.lineTo(sg * 0.42 * R, 0.34 * R); ctx.closePath(); boya(ctx, u.gomlek, KONTUR, LW * 0.8); }
  } else if (u.tip === 'hirka' && K.kadin) {       // inci kolye (yalnız kadınlarda)
    for (let i = 0; i <= 10; i++) { const a = Math.PI * (0.15 + 0.7 * i / 10); daire(ctx, Math.cos(a) * 0.42 * R, -0.12 * R + Math.sin(a) * 0.42 * R, 0.055 * R, '#fbf7ef', LW * 0.45); }
  }
  if (K.steteskop) steteskop(ctx, R);
}

// ---------------------------------------------------------------- saç
const KIVIRCIK_HAT = [[-1.3, 1.85], [-1.55, 1.35], [-1.62, 0.8], [-1.6, 0.25], [-1.52, -0.3], [-1.38, -0.78], [-1.08, -1.12], [-0.6, -1.33],
  [0, -1.4], [0.6, -1.33], [1.08, -1.12], [1.38, -0.78], [1.52, -0.3], [1.6, 0.25], [1.62, 0.8], [1.55, 1.35], [1.3, 1.85], [0.7, 2.0], [0, 1.9], [-0.7, 2.0]];
function kivircikArka(ctx, K, R, t) {
  const s = K.sac, r = rastgele(17), d = [];
  const hat = KIVIRCIK_HAT.map(([x, y]) => [x * R, y * R]);
  const n = hat.length;
  for (let i = 0; i < n; i++) {
    const [x0, y0] = hat[i], [x1, y1] = hat[(i + 1) % n];
    for (let k = 0; k < 2; k++) {
      const u = k / 2, x = kar(x0, x1, u), y = kar(y0, y1, u);
      const nx = x / (Math.hypot(x, y) || 1), ny = y / (Math.hypot(x, y) || 1);
      d.push([x - nx * 0.22 * R + (r() - 0.5) * 0.08 * R, y - ny * 0.22 * R + (r() - 0.5) * 0.08 * R + Math.sin(t * 2 + i) * 0.008 * R, (0.25 + r() * 0.1) * R]);
    }
  }
  ctx.fillStyle = KONTUR;
  for (const [x, y, rr] of d) { ctx.beginPath(); ctx.arc(x, y, rr + LW, 0, Math.PI * 2); ctx.fill(); }
  ctx.beginPath(); egriYol(ctx, hat.map(([x, y]) => [x * 0.86, y * 0.86]), true, 0.8); ctx.fillStyle = s.renk; ctx.fill();
  ctx.fillStyle = s.renk;
  for (const [x, y, rr] of d) { ctx.beginPath(); ctx.arc(x, y, rr, 0, Math.PI * 2); ctx.fill(); }
  // bukle çizgileri (yüzün arkasında kalmayanlar)
  ctx.lineCap = 'round'; ctx.lineWidth = 0.05 * R;
  const r2 = rastgele(5);
  for (let i = 0; i < 40; i++) {
    const x = (r2() - 0.5) * 3.0 * R, y = (-1.25 + r2() * 3.0) * R;
    if (Math.abs(x) < 1.08 * R && y > -0.95 * R && y < 1.2 * R) continue;
    const ic = Math.abs(x) / 1.45 / R, dy = y / R;
    if (ic * ic + Math.pow((dy - 0.25) / 1.55, 2) > 0.95) continue;
    ctx.strokeStyle = i % 3 ? s.isik : s.koyu;
    const a = r2() * Math.PI * 2;
    ctx.beginPath(); ctx.arc(x, y, (0.07 + r2() * 0.05) * R, a, a + 3.4); ctx.stroke();
  }
}

function kivircikOn(ctx, K, R) {
  const s = K.sac, d = [];
  for (let i = 0; i <= 9; i++) {
    const a = Math.PI * (1.1 + 0.8 * i / 9);
    d.push([Math.cos(a) * 0.9 * R, -0.2 * R + Math.sin(a) * 0.9 * R, (0.2 + 0.05 * Math.sin(i * 2.3)) * R]);
  }
  for (const sg of [-1, 1]) for (let k = 0; k < 5; k++) d.push([sg * (1.0 + 0.05 * (k % 2)) * R, (-0.35 + k * 0.32) * R, (0.19 + 0.04 * (k % 2)) * R]);
  daireKumesi(ctx, d, s.renk);
  ctx.lineCap = 'round'; ctx.lineWidth = 0.045 * R;
  d.forEach(([x, y, r], i) => { ctx.strokeStyle = i % 2 ? s.isik : s.koyu; ctx.beginPath(); ctx.arc(x, y, r * 0.45, 0.4 + i, 3.2 + i); ctx.stroke(); });
}

function atkuyruguArka(ctx, K, R, t) {
  const s = K.sac, sal = Math.sin(t * 2.4) * 0.12;
  ctx.save(); ctx.translate(0.75 * R, -0.75 * R); ctx.rotate(0.5 + sal);
  ctx.beginPath(); ctx.moveTo(-0.18 * R, 0); ctx.bezierCurveTo(0.55 * R, 0.1 * R, 0.62 * R, 1.1 * R, 0.25 * R, 1.75 * R);
  ctx.bezierCurveTo(0.28 * R, 1.0 * R, 0.0, 0.45 * R, -0.12 * R, 0.25 * R); ctx.closePath(); boya(ctx, s.renk, KONTUR, LW);
  ctx.strokeStyle = s.isik; ctx.lineWidth = 0.06 * R; ctx.beginPath(); ctx.moveTo(0.05 * R, 0.25 * R); ctx.quadraticCurveTo(0.42 * R, 0.8 * R, 0.3 * R, 1.35 * R); ctx.stroke();
  ctx.restore();
  daire(ctx, 0.72 * R, -0.78 * R, 0.13 * R, '#e2476b');
}
function kadinSacOn(ctx, K, R) {
  const s = K.sac;
  ctx.beginPath();
  ctx.moveTo(-1.02 * R, 0.25 * R);
  ctx.bezierCurveTo(-1.12 * R, -0.85 * R, -0.55 * R, -1.2 * R, 0.05 * R, -1.18 * R);
  ctx.bezierCurveTo(0.7 * R, -1.16 * R, 1.12 * R, -0.8 * R, 1.02 * R, 0.25 * R);
  ctx.lineTo(0.9 * R, 0.2 * R); ctx.quadraticCurveTo(0.9 * R, -0.45 * R, 0.25 * R, -0.62 * R);     // yana yatık perçem
  ctx.quadraticCurveTo(-0.45 * R, -0.42 * R, -0.75 * R, -0.12 * R); ctx.lineTo(-0.9 * R, 0.2 * R); ctx.closePath();
  boya(ctx, s.renk, KONTUR, LW);
  ctx.strokeStyle = s.isik; ctx.lineCap = 'round'; ctx.lineWidth = 0.08 * R;
  ctx.beginPath(); ctx.arc(0, -0.2 * R, 0.82 * R, derece(-150), derece(-108)); ctx.stroke();
}

function topuzArka(ctx, K, R) {
  daire(ctx, 0.05 * R, -1.22 * R, 0.48 * R, K.sac.renk);
  ctx.strokeStyle = K.sac.koyu; ctx.lineWidth = 0.05 * R; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(0.05 * R, -1.22 * R, 0.3 * R, 0.4, 3.6); ctx.stroke();
  ctx.beginPath(); ctx.arc(0.05 * R, -1.22 * R, 0.15 * R, 2, 5.6); ctx.stroke();
}
function topuzOn(ctx, K, R) {
  const s = K.sac;
  ctx.beginPath();
  ctx.moveTo(-1.04 * R, 0.15 * R);
  ctx.bezierCurveTo(-1.1 * R, -0.85 * R, -0.55 * R, -1.15 * R, 0, -1.12 * R);
  ctx.bezierCurveTo(0.55 * R, -1.15 * R, 1.1 * R, -0.85 * R, 1.04 * R, 0.15 * R);
  ctx.lineTo(0.92 * R, 0.1 * R); ctx.quadraticCurveTo(0.85 * R, -0.5 * R, 0.0, -0.6 * R);
  ctx.quadraticCurveTo(-0.85 * R, -0.5 * R, -0.92 * R, 0.1 * R); ctx.closePath();
  boya(ctx, s.renk, KONTUR, LW);
  ctx.strokeStyle = s.koyu; ctx.lineWidth = 0.05 * R; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, -1.1 * R); ctx.lineTo(0, -0.62 * R); ctx.stroke();
  for (const sg of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sg * 0.2 * R, -1.02 * R); ctx.quadraticCurveTo(sg * 0.7 * R, -0.85 * R, sg * 0.82 * R, -0.25 * R); ctx.stroke(); }
}

function kisaSac(ctx, K, R) {
  const s = K.sac;
  ctx.beginPath();
  ctx.moveTo(-1.0 * R, 0.05 * R);
  ctx.bezierCurveTo(-1.08 * R, -0.85 * R, -0.55 * R, -1.22 * R, 0.05 * R, -1.2 * R);
  ctx.bezierCurveTo(0.7 * R, -1.18 * R, 1.08 * R, -0.8 * R, 1.0 * R, 0.05 * R);
  ctx.lineTo(0.9 * R, 0.0); ctx.quadraticCurveTo(0.88 * R, -0.42 * R, 0.55 * R, -0.5 * R);
  ctx.quadraticCurveTo(0.0, -0.62 * R, -0.35 * R, -0.42 * R);           // yana taranmış perçem
  ctx.quadraticCurveTo(-0.62 * R, -0.3 * R, -0.9 * R, 0.0); ctx.closePath();
  boya(ctx, s.renk, KONTUR, LW);
  ctx.strokeStyle = s.isik; ctx.lineCap = 'round'; ctx.lineWidth = 0.08 * R;
  ctx.beginPath(); ctx.arc(-0.1 * R, -0.25 * R, 0.78 * R, derece(-155), derece(-112)); ctx.stroke();
  ctx.strokeStyle = KONTUR; ctx.lineWidth = LW * 0.7; ctx.beginPath(); ctx.moveTo(0.35 * R, -1.15 * R); ctx.quadraticCurveTo(0.2 * R, -0.85 * R, 0.25 * R, -0.58 * R); ctx.stroke();
}

// iş şapkası (kasket): yanlarda kısa saç, önde siper
function sapkaCiz(ctx, K, R) {
  const s = K.sac;
  for (const sg of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sg * 0.98 * R, -0.25 * R); ctx.quadraticCurveTo(sg * 1.04 * R, 0.1 * R, sg * 0.9 * R, 0.28 * R); ctx.lineTo(sg * 0.84 * R, -0.25 * R); ctx.closePath(); boya(ctx, s.renk, KONTUR, LW * 0.8); }
  ctx.beginPath(); ctx.moveTo(-1.04 * R, -0.28 * R);
  ctx.bezierCurveTo(-1.1 * R, -1.3 * R, 1.1 * R, -1.3 * R, 1.04 * R, -0.28 * R); ctx.closePath();
  boya(ctx, s.sapka, KONTUR, LW);
  ctx.strokeStyle = s.sapkaKoyu; ctx.lineWidth = 0.05 * R; ctx.beginPath(); ctx.moveTo(0, -1.02 * R); ctx.lineTo(0, -0.32 * R); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.beginPath(); ctx.ellipse(-0.45 * R, -0.78 * R, 0.25 * R, 0.12 * R, -0.5, 0, Math.PI * 2); ctx.fill();
  daire(ctx, 0.42 * R, -0.62 * R, 0.13 * R, '#ffffff', LW * 0.5);
  ctx.beginPath(); ctx.ellipse(0, -0.3 * R, 1.08 * R, 0.17 * R, 0, Math.PI, Math.PI * 2); ctx.quadraticCurveTo(0, -0.05 * R, -1.08 * R, -0.3 * R);
  boya(ctx, s.sapkaKoyu, KONTUR, LW);
}

// beyaz sarık: kafanın üstünde yüksek, yuvarlak sargı; çapraz kıvrımlar, alında kalın sargı kenarı; şakaklarda ak saç
function sarikCiz(ctx, K, R) {
  const s = K.sac;
  for (const sg of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sg * 0.99 * R, -0.3 * R); ctx.quadraticCurveTo(sg * 1.04 * R, 0.05 * R, sg * 0.92 * R, 0.22 * R); ctx.lineTo(sg * 0.85 * R, -0.3 * R); ctx.closePath(); boya(ctx, s.sac, KONTUR, LW * 0.8); }
  const kubbe = () => { ctx.beginPath(); ctx.moveTo(-1.06 * R, -0.36 * R); ctx.bezierCurveTo(-1.22 * R, -1.25 * R, -0.62 * R, -1.62 * R, 0.02 * R, -1.6 * R);
    ctx.bezierCurveTo(0.66 * R, -1.62 * R, 1.22 * R, -1.25 * R, 1.06 * R, -0.36 * R); ctx.quadraticCurveTo(0, -0.5 * R, -1.06 * R, -0.36 * R); ctx.closePath(); };
  kubbe(); boya(ctx, s.renk, KONTUR, LW);
  ctx.save(); kubbe(); ctx.clip();
  ctx.fillStyle = rgba(s.golge, 0.55); ctx.beginPath(); ctx.ellipse(0.75 * R, -0.85 * R, 0.5 * R, 0.8 * R, -0.3, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = s.golge; ctx.lineWidth = 0.06 * R; ctx.lineCap = 'round';
  for (const [x0, y0, x1, y1, cx, cy] of [[-1.0, -0.75, 0.55, -1.52, -0.3, -1.35], [-1.05, -0.5, 0.95, -1.2, 0.0, -1.1], [-0.7, -0.42, 1.08, -0.82, 0.3, -0.75], [-0.3, -1.55, 0.9, -1.35, 0.35, -1.62]]) {
    ctx.beginPath(); ctx.moveTo(x0 * R, y0 * R); ctx.quadraticCurveTo(cx * R, cy * R, x1 * R, y1 * R); ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.beginPath(); ctx.ellipse(-0.5 * R, -1.22 * R, 0.24 * R, 0.1 * R, -0.5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  // alındaki sargı kenarı (yuvarlak, kalın bant)
  ctx.beginPath(); ctx.moveTo(-1.08 * R, -0.32 * R); ctx.quadraticCurveTo(0, -0.58 * R, 1.08 * R, -0.32 * R);
  ctx.quadraticCurveTo(1.1 * R, -0.52 * R, 1.0 * R, -0.62 * R); ctx.quadraticCurveTo(0, -0.84 * R, -1.0 * R, -0.62 * R); ctx.quadraticCurveTo(-1.1 * R, -0.52 * R, -1.08 * R, -0.32 * R); ctx.closePath();
  boya(ctx, s.renk, KONTUR, LW * 0.9);
  ctx.strokeStyle = s.golge; ctx.lineWidth = 0.05 * R; ctx.beginPath(); ctx.moveTo(-0.9 * R, -0.45 * R); ctx.quadraticCurveTo(0, -0.66 * R, 0.9 * R, -0.45 * R); ctx.stroke();
}

// takke: başın üstünde yuvarlak beyaz başlık; şakaklarda saç
function takkeCiz(ctx, K, R) {
  const s = K.sac, h = s.boy || 1.32;
  for (const sg of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sg * 0.99 * R, -0.28 * R); ctx.quadraticCurveTo(sg * 1.04 * R, 0.05 * R, sg * 0.92 * R, 0.24 * R); ctx.lineTo(sg * 0.84 * R, -0.28 * R); ctx.closePath(); boya(ctx, s.renk, KONTUR, LW * 0.8); }
  const yol = () => { ctx.beginPath(); ctx.moveTo(-1.04 * R, -0.3 * R); ctx.bezierCurveTo(-1.12 * R, -0.95 * h * R, -0.6 * R, -h * R, 0, -h * R);
    ctx.bezierCurveTo(0.6 * R, -h * R, 1.12 * R, -0.95 * h * R, 1.04 * R, -0.3 * R); ctx.quadraticCurveTo(0, -0.46 * R, -1.04 * R, -0.3 * R); ctx.closePath(); };
  yol(); boya(ctx, s.takke, KONTUR, LW);
  ctx.save(); yol(); ctx.clip();
  ctx.fillStyle = rgba(s.golge, 0.6); ctx.beginPath(); ctx.ellipse(0.8 * R, -0.75 * h * R, 0.45 * R, 0.7 * h * R, -0.2, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = s.golge; ctx.lineWidth = 0.05 * R; ctx.beginPath(); ctx.moveTo(-1.04 * R, -0.5 * R); ctx.quadraticCurveTo(0, -0.68 * R, 1.04 * R, -0.5 * R); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.beginPath(); ctx.ellipse(-0.48 * R, -0.85 * h * R, 0.2 * R, 0.09 * R, -0.5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// başörtüsü: arkada omuzlara dökülen örtü, önde yüzü çevreleyen bant + küçük desen
function basortuArka(ctx, K, R) {
  const s = K.sac;
  ctx.beginPath(); ctx.moveTo(-1.2 * R, -0.1 * R); ctx.bezierCurveTo(-1.3 * R, -1.45 * R, 1.3 * R, -1.45 * R, 1.2 * R, -0.1 * R);
  ctx.quadraticCurveTo(1.3 * R, 0.9 * R, 1.62 * R, 1.75 * R); ctx.lineTo(-1.62 * R, 1.75 * R); ctx.quadraticCurveTo(-1.3 * R, 0.9 * R, -1.2 * R, -0.1 * R); ctx.closePath();
  boya(ctx, s.renk, KONTUR, LW);
}
function basortuOn(ctx, K, R) {
  const s = K.sac;
  ctx.beginPath(); ctx.ellipse(0, -0.1 * R, 1.16 * R, 1.24 * R, 0, 0, Math.PI * 2); ctx.ellipse(0, 0.07 * R, 0.86 * R, 0.97 * R, 0, 0, Math.PI * 2, true);
  ctx.fillStyle = s.renk; ctx.fill('evenodd');
  ctx.strokeStyle = KONTUR; ctx.lineWidth = LW; ctx.beginPath(); ctx.ellipse(0, 0.07 * R, 0.86 * R, 0.97 * R, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(0, -0.1 * R, 1.16 * R, 1.24 * R, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = rgba('#ffffff', 0.45);
  for (let i = 0; i < 12; i++) { const a = Math.PI * (1.08 + i * 0.075); ctx.beginPath(); ctx.arc(Math.cos(a) * 1.01 * R, -0.04 * R + Math.sin(a) * 1.1 * R, 0.045 * R, 0, Math.PI * 2); ctx.fill(); }
  ctx.strokeStyle = s.koyu; ctx.lineWidth = 0.05 * R; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(0, 0.05 * R, 0.98 * R, Math.PI * 1.25, Math.PI * 1.75); ctx.stroke();
}

// ---------------------------------------------------------------- yüz
function gozCiz(ctx, K, R, x, y, tip, bak, s, kapak = 0) {
  const r = 0.21 * R;
  ctx.save(); ctx.translate(x, y);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = KONTUR; ctx.lineWidth = 0.07 * R;
  if (K.makyaj) {          // far: gözün üstünde yumuşak gölge
    ctx.fillStyle = rgba(K.makyaj, 0.42); ctx.beginPath(); ctx.ellipse(s * 0.02 * R, -0.11 * R, r * 1.2, r * 0.74, s * 0.12, 0, Math.PI * 2); ctx.fill();
  }
  if (tip === 'mutlu') { ctx.beginPath(); ctx.arc(0, 0.06 * R, r * 0.8, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); ctx.restore(); return; }
  if (tip === 'kapali') { ctx.beginPath(); ctx.arc(0, -0.05 * R, r * 0.75, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke(); ctx.restore(); return; }
  if (tip === 'sikik') { ctx.beginPath(); ctx.moveTo(-s * r * 0.8, -r * 0.6); ctx.lineTo(s * r * 0.55, 0); ctx.lineTo(-s * r * 0.8, r * 0.6); ctx.stroke(); ctx.restore(); return; }
  const rr = tip === 'genis' ? r * 1.13 : r;
  daire(ctx, 0, 0, rr, '#ffffff', 0.055 * R);
  const pr = tip === 'genis' ? 0.065 * R : 0.08 * R;
  const kap = tip === 'yari' ? 0.5 : tip === 'bezgin' ? 0.62 : kapak;      // 0 açık … 1 kapalı
  const by = kap > 0.3 ? Math.max(bak[1], kap * 0.7) : bak[1];
  ctx.fillStyle = KONTUR; ctx.beginPath(); ctx.arc(bak[0] * rr * 0.45, by * rr * 0.45, pr, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(bak[0] * rr * 0.45 - pr * 0.35, by * rr * 0.45 - pr * 0.35, pr * 0.3, 0, Math.PI * 2); ctx.fill();
  if (kap > 0.02) {
    const ky = -rr + kap * 2 * rr;
    ctx.save(); ctx.beginPath(); ctx.arc(0, 0, rr, 0, Math.PI * 2); ctx.clip();
    ctx.fillStyle = K.deri; ctx.fillRect(-rr - 2, -rr - 2, rr * 2 + 4, ky + rr + 2); ctx.restore();
    ctx.beginPath(); ctx.moveTo(-rr * Math.sqrt(Math.max(0, 1 - (ky / rr) ** 2)), ky); ctx.lineTo(rr * Math.sqrt(Math.max(0, 1 - (ky / rr) ** 2)), ky); ctx.lineWidth = 0.055 * R; ctx.stroke();
    daire(ctx, 0, 0, rr, null, 0.055 * R);
  }
  if (K.makyaj) {          // eyeliner + kanat
    ctx.lineWidth = 0.075 * R; ctx.beginPath(); ctx.arc(0, 0, rr, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(s * rr * 0.92, -rr * 0.38); ctx.lineTo(s * rr * 1.32, -rr * 0.62); ctx.stroke();
  }
  if (K.kadin) {           // kirpikler
    ctx.lineWidth = 0.045 * R;
    for (let k = 0; k < (K.makyaj ? 3 : 2); k++) { const a = derece(s > 0 ? -30 + k * 22 : -150 - k * 22); ctx.beginPath(); ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); ctx.lineTo(Math.cos(a) * rr * 1.38, Math.sin(a) * rr * 1.38 - 0.02 * R); ctx.stroke(); }
  }
  ctx.restore();
}

function gozlukCiz(ctx, K, R, parilti) {
  const g = K.gozluk; if (!g) return;
  const w = g.w * R, h = g.h * R, kal = g.kal * R;
  for (const sg of [-1, 1]) {
    const cx = sg * 0.38 * R, cy = 0.04 * R;
    ctx.beginPath();
    if (g.yuvarlak) ctx.ellipse(cx, cy, w / 2, h / 2, 0, 0, Math.PI * 2); else ctx.roundRect(cx - w / 2, cy - h / 2, w, h, h * 0.42);
    ctx.fillStyle = 'rgba(200,230,255,0.16)'; ctx.fill();
    ctx.strokeStyle = KONTUR; ctx.lineWidth = kal + LW * 0.45; ctx.stroke();
    ctx.strokeStyle = g.renk; ctx.lineWidth = kal; ctx.stroke();
    ctx.save(); ctx.clip();
    ctx.fillStyle = 'rgba(255,255,255,0.4)';
    ctx.beginPath(); ctx.moveTo(cx - w * 0.15, cy - h); ctx.lineTo(cx + w * 0.05, cy - h); ctx.lineTo(cx - w * 0.35, cy + h); ctx.lineTo(cx - w * 0.55, cy + h); ctx.closePath(); ctx.fill();
    ctx.restore();
    // sap
    ctx.beginPath(); ctx.moveTo(cx + sg * w / 2, cy - h * 0.15); ctx.lineTo(sg * 1.0 * R, cy - h * 0.05);
    ctx.strokeStyle = g.renk; ctx.lineWidth = kal * 0.7; ctx.lineCap = 'round'; ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(-0.38 * R + w / 2, 0.0); ctx.quadraticCurveTo(0, -0.08 * R, 0.38 * R - w / 2, 0.0);
  ctx.strokeStyle = KONTUR; ctx.lineWidth = kal * 0.9 + LW * 0.6; ctx.stroke(); ctx.strokeStyle = g.renk; ctx.lineWidth = kal * 0.9; ctx.stroke();
  if (parilti > 0) {        // parlayan cam (bilmiş bakış)
    const cx = 0.38 * R - w * 0.22, cy = -h * 0.2, s = 0.32 * R * parilti;
    ctx.fillStyle = '#ffffff'; ctx.strokeStyle = KONTUR; ctx.lineWidth = LW * 0.5;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 - Math.PI / 2, rr = i % 2 ? s * 0.2 : s; ctx.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); }
    ctx.closePath(); ctx.fill(); ctx.stroke();
  }
}

function agizCiz(ctx, K, R, a) {
  const S = { A: [0.30, 1.0, 0, 0.6], E: [0.32, 0.75, 0, 0.9], I: [0.34, 0.5, 0, 1], O: [0.2, 0.9, 1, 0.3], U: [0.15, 0.7, 1, 0], M: [0.26, 0.1, 0, 0], '-': [0.28, 1, 0.2, 0.5] };
  const [gen0, yuk, yuv, dis] = S[a.sekil] || S['-'];
  const gulum = a.gulum || 0, ruj = K.ruj;
  const w = gen0 * R * (1 + (a.genis || 0)) * (K.kadin ? 0.92 : 1), h = sinirla(a.acik) * 0.34 * R * yuk;
  ctx.save(); ctx.translate((a.kay || 0) * R, 0.64 * R);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (h < 0.04 * R) {
    if (ruj) {               // kapalı dudaklar
      const ww = Math.max(w, 0.3 * R), uc = -gulum * 0.08 * R + (a.smirk || 0) * 0.05 * R;
      ctx.beginPath(); ctx.moveTo(-ww / 2, -gulum * 0.08 * R);
      ctx.quadraticCurveTo(-ww * 0.25, -0.09 * R, 0, -0.04 * R); ctx.quadraticCurveTo(ww * 0.25, -0.09 * R, ww / 2, uc - (a.smirk || 0) * 0.08 * R);
      ctx.quadraticCurveTo(0, (0.12 + gulum * 0.05) * R, -ww / 2, -gulum * 0.08 * R); ctx.closePath();
      boya(ctx, ruj, KONTUR, LW * 0.8);
      ctx.beginPath(); ctx.moveTo(-ww / 2, -gulum * 0.08 * R); ctx.quadraticCurveTo(0, (0.02 + gulum * 0.06) * R, ww / 2, uc - (a.smirk || 0) * 0.08 * R); boya(ctx, null, KONTUR, LW * 0.6);
      ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.ellipse(ww * 0.12, 0.05 * R, ww * 0.12, 0.022 * R, 0, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.beginPath();
      if (a.duz) { ctx.moveTo(-w * 0.45, 0); ctx.lineTo(w * 0.45, 0); }
      else { ctx.moveTo(-w / 2, -gulum * 0.1 * R); ctx.quadraticCurveTo(0, (0.05 + gulum * 0.16) * R, w / 2, -gulum * 0.1 * R - (a.smirk || 0) * 0.1 * R); }
      boya(ctx, null, KONTUR, 0.07 * R);
    }
    ctx.restore(); return;
  }
  const ust = h * 0.3, alt = h * 0.7 + gulum * 0.05 * R;
  const yol = () => {
    const us = 0.55 + 0.6 * yuv; ctx.beginPath();
    for (let i = 0; i <= 36; i++) {
      const th = i / 36 * Math.PI * 2, c = Math.cos(th), s = Math.sin(th);
      const x = w / 2 * Math.sign(c) * Math.pow(Math.abs(c), us);
      const y = (s < 0 ? s * ust : s * alt) - gulum * 0.08 * R * c * c;
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    ctx.closePath();
  };
  yol(); boya(ctx, '#7a2a30', null, 0);
  ctx.save(); yol(); ctx.clip();
  ctx.fillStyle = '#e3707a'; ctx.beginPath(); ctx.ellipse(0, alt * 0.95, w * 0.34, Math.max(alt * 0.5, 0.05 * R), 0, 0, Math.PI * 2); ctx.fill();
  if (dis > 0.05) { ctx.fillStyle = '#fff'; ctx.fillRect(-w, -ust - R, w * 2, R + 0.06 * R * dis); }
  ctx.restore();
  if (ruj) { yol(); ctx.strokeStyle = KONTUR; ctx.lineWidth = 0.08 * R + LW * 1.2; ctx.stroke(); ctx.strokeStyle = ruj; ctx.lineWidth = 0.08 * R; ctx.stroke(); }
  else { yol(); boya(ctx, null, KONTUR, LW); }
  ctx.restore();
}

function biyikCiz(ctx, K, R, a) {
  const renk = K.biyik || K.sakal.renk, ac = sinirla(a.acik || 0) * 0.06 * R;
  ctx.save(); ctx.translate(0, 0.53 * R - ac * 0.3);
  if (K.biyikBuyuk) {              // gür, kalın, uçları aşağı kıvrık bıyık
    ctx.beginPath(); ctx.moveTo(0, -0.1 * R);
    for (const sg of [1, -1]) ctx.bezierCurveTo(sg * 0.3 * R, -0.24 * R, sg * 0.62 * R, -0.05 * R, sg * 0.6 * R, 0.24 * R), ctx.quadraticCurveTo(sg * 0.32 * R, 0.08 * R, 0, 0.1 * R);
    ctx.closePath(); boya(ctx, renk, KONTUR, LW * 0.7);
    ctx.strokeStyle = rgba('#ffffff', 0.12); ctx.lineWidth = 0.03 * R;
    for (const sg of [1, -1]) for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(sg * (0.1 + k * 0.12) * R, -0.08 * R); ctx.lineTo(sg * (0.14 + k * 0.13) * R, 0.06 * R); ctx.stroke(); }
    ctx.restore(); return;
  }
  ctx.beginPath(); ctx.moveTo(0, -0.04 * R);
  for (const sg of [1, -1]) ctx.bezierCurveTo(sg * 0.18 * R, -0.12 * R, sg * 0.38 * R, -0.04 * R, sg * 0.4 * R, 0.1 * R), ctx.quadraticCurveTo(sg * 0.2 * R, 0.02 * R, 0, 0.04 * R);
  ctx.closePath(); boya(ctx, renk, KONTUR, LW * 0.6);
  ctx.restore();
}

function kasCiz(ctx, K, R, s, kas) {
  const tek = s > 0 ? (kas.tekSag || 0) : 0;
  const y = -0.31 * R - ((kas.yuk || 0) + tek) * 0.1 * R;
  const ic = (kas.kiz || 0) * 0.11 * R - (kas.yuk || 0) * 0.06 * R;
  ctx.lineCap = 'round'; const kal = (K.kadin ? 0.085 : K.kasKontur ? 0.13 : 0.11) * R;
  ctx.beginPath(); ctx.moveTo(s * 0.17 * R, y + ic); ctx.quadraticCurveTo(s * 0.36 * R, y - 0.06 * R - tek * 0.05 * R, s * 0.55 * R, y + 0.0 * R - ic * 0.25);
  if (K.kasKontur) { ctx.strokeStyle = KONTUR; ctx.lineWidth = kal + LW * 0.8; ctx.stroke(); }
  ctx.strokeStyle = K.kas; ctx.lineWidth = kal; ctx.stroke();
}

function kafaCiz(ctx, K, R, p, t) {
  const tip = K.sac.tip;
  const kulakVar = tip !== 'kivircik' && tip !== 'basortu';
  if (kulakVar) for (const s of [-1, 1]) {
    daire(ctx, s * 0.97 * R, 0.1 * R, 0.24 * R, K.deri);
    ctx.beginPath(); ctx.arc(s * 0.99 * R, 0.1 * R, 0.11 * R, s < 0 ? -1.2 : Math.PI - 1.9, s < 0 ? 1.9 : Math.PI + 1.2); boya(ctx, null, KONTUR, LW * 0.7);
    if (tip === 'topuz') daire(ctx, s * 0.98 * R, 0.36 * R, 0.07 * R, '#fbf7ef', LW * 0.5);
  }
  ctx.beginPath(); ctx.ellipse(0, 0, 0.98 * R, 1.03 * R, 0, 0, Math.PI * 2); boya(ctx, K.deri, KONTUR, LW);
  if (K.sakal && K.sakal.tip === 'tam') {        // dolgun sakal: çene ve yanaklar, dudak çevresi açık
    const sk = K.sakal;
    ctx.beginPath(); ctx.moveTo(-0.62 * R, 0.82 * R); ctx.quadraticCurveTo(0, 1.32 * R, 0.62 * R, 0.82 * R); ctx.closePath(); boya(ctx, sk.renk, KONTUR, LW);
    ctx.save(); ctx.beginPath(); ctx.ellipse(0, 0, 0.98 * R - LW / 2, 1.03 * R - LW / 2, 0, 0, Math.PI * 2);
    ctx.moveTo(-0.62 * R, 0.82 * R); ctx.quadraticCurveTo(0, 1.32 * R - LW / 2, 0.62 * R, 0.82 * R); ctx.closePath(); ctx.clip();
    const hat = () => { ctx.beginPath(); ctx.moveTo(-1.02 * R, 0.0); ctx.quadraticCurveTo(-0.92 * R, 0.4 * R, -0.5 * R, 0.4 * R); ctx.quadraticCurveTo(0, 0.3 * R, 0.5 * R, 0.4 * R); ctx.quadraticCurveTo(0.92 * R, 0.4 * R, 1.02 * R, 0.0); };
    hat(); ctx.lineTo(1.1 * R, 1.4 * R); ctx.lineTo(-1.1 * R, 1.4 * R); ctx.closePath(); ctx.fillStyle = sk.renk; ctx.fill();
    hat(); ctx.strokeStyle = rgba(KONTUR, 0.5); ctx.lineWidth = LW * 0.5; ctx.stroke();
    ctx.restore();
    const dx0 = (p.don || 0) * 0.08 * R;
    ctx.fillStyle = K.deriKoyu; ctx.beginPath(); ctx.ellipse(dx0, 0.68 * R, 0.3 * R, 0.17 * R, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = sk.gri; ctx.lineWidth = 0.035 * R; ctx.lineCap = 'round';
    for (const [x, y] of [[-0.12, 0.98], [0.08, 1.02], [0.22, 0.95], [-0.3, 0.9]]) { ctx.beginPath(); ctx.moveTo(x * R, y * R); ctx.lineTo((x + 0.03) * R, (y + 0.09) * R); ctx.stroke(); }
  } else if (K.sakal && K.sakal.tip === 'uzun') {   // uzun ak sakal: yanaklardan inip göğse uzanan, ucu yuvarlak
    const sk = K.sakal;
    ctx.beginPath(); ctx.moveTo(-0.97 * R, -0.08 * R);
    ctx.bezierCurveTo(-1.12 * R, 0.75 * R, -0.8 * R, 1.5 * R, -0.2 * R, 1.88 * R);
    ctx.quadraticCurveTo(0, 2.0 * R, 0.2 * R, 1.88 * R);
    ctx.bezierCurveTo(0.8 * R, 1.5 * R, 1.12 * R, 0.75 * R, 0.97 * R, -0.08 * R);
    ctx.lineTo(0.88 * R, 0.1 * R); ctx.quadraticCurveTo(0.8 * R, 0.44 * R, 0.48 * R, 0.46 * R);
    ctx.quadraticCurveTo(0, 0.38 * R, -0.48 * R, 0.46 * R); ctx.quadraticCurveTo(-0.8 * R, 0.44 * R, -0.88 * R, 0.1 * R); ctx.closePath();
    boya(ctx, sk.renk, KONTUR, LW);
    ctx.strokeStyle = sk.golge; ctx.lineWidth = 0.045 * R; ctx.lineCap = 'round';
    for (const [x0, y0, x1, y1] of [[-0.62, 0.75, -0.48, 1.25], [-0.32, 1.0, -0.2, 1.55], [0.3, 1.0, 0.22, 1.5], [0.6, 0.75, 0.46, 1.28], [-0.05, 1.25, 0.02, 1.72], [-0.82, 0.35, -0.75, 0.75], [0.82, 0.35, 0.75, 0.75]]) {
      ctx.beginPath(); ctx.moveTo(x0 * R, y0 * R); ctx.quadraticCurveTo((x0 + x1) / 2 * R + 0.05 * R, (y0 + y1) / 2 * R, x1 * R, y1 * R); ctx.stroke();
    }
    const dx0 = (p.don || 0) * 0.08 * R;
    ctx.fillStyle = '#d9a28a'; ctx.beginPath(); ctx.ellipse(dx0, 0.68 * R, 0.26 * R, 0.14 * R, 0, 0, Math.PI * 2); ctx.fill();
  } else if (K.sakal) {         // sakal gölgesi
    ctx.save(); ctx.beginPath(); ctx.ellipse(0, 0, 0.98 * R - LW / 2, 1.03 * R - LW / 2, 0, 0, Math.PI * 2); ctx.clip();
    ctx.fillStyle = rgba(K.sakal, 0.45); ctx.beginPath(); ctx.ellipse(0, 0.62 * R, 0.82 * R, 0.5 * R, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = K.deri; ctx.beginPath(); ctx.ellipse(0, 0.25 * R, 0.62 * R, 0.32 * R, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = rgba(K.yanak, p.kizar ? 0.85 : 0.5);
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(s * 0.6 * R, 0.42 * R, 0.15 * R, 0.1 * R, 0, 0, Math.PI * 2); ctx.fill(); }
  if (K.kirisik) {
    ctx.strokeStyle = rgba(KONTUR, 0.55); ctx.lineWidth = 0.035 * R; ctx.lineCap = 'round';
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(s * 0.4 * R, 0.2 * R, 0.17 * R, 0.25 * Math.PI, 0.75 * Math.PI); ctx.stroke(); }   // göz altı
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(s * 0.34 * R, 0.5 * R, 0.16 * R, s < 0 ? 2.2 : 0.2, s < 0 ? 2.9 : 0.9); ctx.stroke(); }
    for (const yy of [-0.5, -0.42]) { ctx.beginPath(); ctx.moveTo(-0.3 * R, yy * R); ctx.quadraticCurveTo(0, (yy - 0.04) * R, 0.3 * R, yy * R); ctx.stroke(); }
  }
  const dx = (p.don || 0) * 0.08 * R;          // başı hafif çevirince yüz kayar
  ctx.save(); ctx.translate(dx, 0);
  const g = p.goz || {}; const gt = g.tip || 'acik'; const bak = g.bak || [0, 0];
  const kirp = p.kirp && (gt === 'acik' || gt === 'genis' || gt === 'yari' || gt === 'bezgin');
  gozCiz(ctx, K, R, -0.38 * R, 0.04 * R, kirp ? 'kapali' : gt, bak, -1, g.kapak || 0);
  gozCiz(ctx, K, R, 0.38 * R, 0.04 * R, g.kirpSag ? 'mutlu' : kirp ? 'kapali' : gt, bak, 1, g.kapak || 0);
  const kas = p.kas || {};
  kasCiz(ctx, K, R, -1, kas); kasCiz(ctx, K, R, 1, kas);
  daire(ctx, 0, 0.36 * R, (K.kadin ? 0.1 : 0.12) * R, K.burun);
  if (!p.agizGizli) agizCiz(ctx, K, R, p.agiz || { acik: 0 });
  if (K.biyik || (K.sakal && K.sakal.tip)) biyikCiz(ctx, K, R, p.agiz || {});
  gozlukCiz(ctx, K, R, p.parilti || 0);
  ctx.restore();
  if (tip === 'kivircik') kivircikOn(ctx, K, R);
  else if (tip === 'kisa') kisaSac(ctx, K, R);
  else if (tip === 'pos') posOn(ctx, K, R);
  else if (tip === 'sapka') sapkaCiz(ctx, K, R);
  else if (tip === 'atkuyrugu' || tip === 'uzun') { kadinSacOn(ctx, K, R); if (K.orgu) orguCiz(ctx, K, R, t); }
  else if (tip === 'sarik') sarikCiz(ctx, K, R);
  else if (tip === 'fes') fesCiz(ctx, K, R, p, t);
  else if (tip === 'dagin') daginSac(ctx, K, R);
  else if (tip === 'takke') takkeCiz(ctx, K, R);
  else if (tip === 'kel') {          // kel kafa: tepede parlama
    ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.ellipse(-0.35 * R, -0.62 * R, 0.26 * R, 0.13 * R, -0.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = rgba(K.deriKoyu, 0.9); ctx.lineWidth = 0.04 * R; ctx.lineCap = 'round';
    for (const sg of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sg * 0.93 * R, -0.25 * R); ctx.quadraticCurveTo(sg * 0.98 * R, 0.0, sg * 0.92 * R, 0.2 * R); ctx.stroke(); }
  }
  if (K.kulaklik) {                   // ten rengi kafa mikrofonu: kulaktan ağız köşesine ince kol
    ctx.beginPath(); ctx.moveTo(-0.98 * R, 0.0); ctx.quadraticCurveTo(-0.9 * R, 0.55 * R, -0.42 * R, 0.6 * R);
    ctx.strokeStyle = KONTUR; ctx.lineWidth = 0.05 * R + LW * 0.6; ctx.lineCap = 'round'; ctx.stroke();
    ctx.strokeStyle = '#e9c3a0'; ctx.lineWidth = 0.05 * R; ctx.stroke();
    daire(ctx, -0.4 * R, 0.6 * R, 0.065 * R, '#2a2a2e', LW * 0.5);
  }
  else if (tip === 'topuz') topuzOn(ctx, K, R);
  else if (tip === 'ikili') ikiliOn(ctx, K, R);
  else if (tip === 'basortu') basortuOn(ctx, K, R);
  else if (tip === 'kelYan') {       // tepesi açık, kulak üstlerinde koyu saç
    ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.ellipse(-0.3 * R, -0.66 * R, 0.3 * R, 0.13 * R, -0.4, 0, Math.PI * 2); ctx.fill();
    for (const sg of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(sg * 0.7 * R, -0.62 * R); ctx.quadraticCurveTo(sg * 1.12 * R, -0.45 * R, sg * 1.06 * R, 0.05 * R);
      ctx.lineTo(sg * 0.96 * R, 0.12 * R); ctx.quadraticCurveTo(sg * 0.92 * R, -0.3 * R, sg * 0.62 * R, -0.5 * R); ctx.closePath();
      boya(ctx, K.sac.renk, KONTUR, LW * 0.8);
    }
  }
  if (K.bone) boneCiz(ctx, K, R);
}

// p: {x, y, R, egim, basEgim, basX, basY, goz{tip,bak,kapak,kirpSag}, kas, agiz, kirp, kizar, don, parilti,
//     elA, elB, elTipA, elTipB, elAciA, elAciB, esyaA, esyaB, bacak, onKol}
function insanCiz(ctx, K, p, t) {
  const R = p.R, Rb = R * (K.cocuk || 1);
  ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(derece(p.egim || 0));
  const kafaT = () => { ctx.translate((p.basX || 0) * R, -(1.0 * R + 0.3 * Rb) + (p.basY || 0) * R); ctx.rotate(derece(p.basEgim || 0)); };
  ctx.save(); kafaT();
  if (K.sac.tip === 'kivircik') kivircikArka(ctx, K, R, t);
  if (K.sac.tip === 'atkuyrugu') atkuyruguArka(ctx, K, R, t);
  if (K.sac.tip === 'topuz') topuzArka(ctx, K, R);
  if (K.sac.tip === 'uzun') uzunArka(ctx, K, R, t);
  if (K.sac.tip === 'pos') posArka(ctx, K, R);
  if (K.sac.tip === 'ikili') for (const q of [-1, 1]) { ctx.save(); ctx.translate(q * 0.98 * R, 0.06 * R); ctx.rotate(-q * (0.62 + 0.07 * Math.sin(t * 2.6 + q) + (p.sacSal || 0) * Math.sin(t * 9))); ikiliKuyruk(ctx, K.sac, R, q); ctx.restore(); }
  if (K.sac.tip === 'basortu') basortuArka(ctx, K, R);
  ctx.restore();
  bacakCiz(ctx, K, Rb, p.bacak);
  govdeCiz(ctx, K, Rb);
  boyunCiz(ctx, K, Rb);
  if (K.yaka) yakaCiz(ctx, K, Rb);
  if (K.modern && K.sac.tip === 'basortu') { ctx.save(); kafaT(); basortuGogus(ctx, K, R); ctx.restore(); }
  if (p.bacak && p.bacak.cok) comelikCiz(ctx, K, Rb);
  ctx.save(); kafaT(); kafaCiz(ctx, K, R, p, t); if (K.toka) tokaCiz(ctx, K, R); ctx.restore();
  if (p.bacak && p.bacak.bagdas) bagdasCiz(ctx, K, Rb);
  if (p.onKol) p.onKol(ctx, Rb);
  kolCiz(ctx, K, Rb, -1, p.elA, p.elTipA || 'yumruk', t, p.elAciA, p.esyaA, p.dirA);
  kolCiz(ctx, K, Rb, 1, p.elB, p.elTipB || 'yumruk', t, p.elAciB, p.esyaB, p.dirB);
  ctx.restore();
}
function kafaMerkezi(p) {
  const a = derece(p.egim || 0), x = (p.basX || 0) * p.R, y = -(1.0 + 0.3 * (p.cocuk || 1)) * p.R + (p.basY || 0) * p.R;
  return [p.x + x * Math.cos(a) - y * Math.sin(a), p.y + x * Math.sin(a) + y * Math.cos(a)];
}

// ---------------------------------------------------------------- bebek (kundakta)
function bebekCiz(ctx, x, y, s, durum, t) {
  // durum: 'uyku' | 'mutlu' | 'aglama'
  ctx.save(); ctx.translate(x, y);
  const sal = durum === "aglama" ? Math.sin(t * 10) * 0.03 : 0;
  ctx.rotate(sal);
  // kundak
  ctx.beginPath(); ctx.ellipse(0.35 * s, 0.25 * s, 1.15 * s, 0.72 * s, -0.12, 0, Math.PI * 2); boya(ctx, '#9fd0f0', KONTUR, LW);
  ctx.strokeStyle = '#7fb8e0'; ctx.lineWidth = 0.08 * s; ctx.beginPath(); ctx.moveTo(-0.1 * s, -0.2 * s); ctx.quadraticCurveTo(0.6 * s, 0.4 * s, 1.3 * s, 0.1 * s); ctx.stroke();
  // kafa
  daire(ctx, -0.35 * s, -0.05 * s, 0.55 * s, '#f6d0b2');
  ctx.beginPath(); ctx.moveTo(-0.38 * s, -0.58 * s); ctx.quadraticCurveTo(-0.2 * s, -0.85 * s, -0.08 * s, -0.62 * s); ctx.quadraticCurveTo(-0.22 * s, -0.7 * s, -0.25 * s, -0.56 * s); boya(ctx, '#8a5a3c', KONTUR, LW * 0.7);
  ctx.fillStyle = rgba('#f08c88', 0.6); for (const sg of [-1, 1]) { ctx.beginPath(); ctx.ellipse(-0.35 * s + sg * 0.3 * s, 0.1 * s, 0.09 * s, 0.06 * s, 0, 0, Math.PI * 2); ctx.fill(); }
  ctx.strokeStyle = KONTUR; ctx.lineCap = 'round'; ctx.lineWidth = 0.07 * s;
  for (const sg of [-1, 1]) {
    const ex = -0.35 * s + sg * 0.2 * s, ey = -0.08 * s;
    ctx.beginPath();
    if (durum === 'aglama') { ctx.moveTo(ex - 0.08 * s, ey - 0.05 * s); ctx.lineTo(ex + 0.08 * s, ey); ctx.lineTo(ex - 0.08 * s, ey + 0.05 * s); if (sg > 0) { ctx.moveTo(ex + 0.08 * s, ey - 0.05 * s); ctx.lineTo(ex - 0.08 * s, ey); ctx.lineTo(ex + 0.08 * s, ey + 0.05 * s); } }
    else if (durum === 'uyku') ctx.arc(ex, ey, 0.07 * s, 0.2, Math.PI - 0.2);
    else ctx.arc(ex, ey + 0.03 * s, 0.07 * s, Math.PI + 0.3, -0.3);
    ctx.stroke();
  }
  if (durum === 'aglama') {
    const ac = 0.7 + 0.3 * Math.abs(Math.sin(t * 9));
    ctx.beginPath(); ctx.ellipse(-0.35 * s, 0.22 * s, 0.14 * s, 0.16 * s * ac, 0, 0, Math.PI * 2); boya(ctx, '#7a2a30', KONTUR, LW * 0.6);
    // gözyaşı fışkırması
    ctx.fillStyle = '#8fd3f4'; ctx.strokeStyle = KONTUR; ctx.lineWidth = LW * 0.4;
    for (const sg of [-1, 1]) for (let k = 0; k < 3; k++) {
      const u = ((t * 3 + k / 3) % 1);
      const px = -0.35 * s + sg * (0.3 + u * 0.7) * s, py = -0.08 * s - Math.sin(u * Math.PI) * 0.35 * s + u * 0.2 * s;
      ctx.beginPath(); ctx.arc(px, py, 0.06 * s * (1 - u * 0.4), 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
  } else {
    // emzik
    daire(ctx, -0.35 * s, 0.2 * s, 0.11 * s, '#f6a6c1', LW * 0.6);
    daire(ctx, -0.35 * s, 0.2 * s, 0.04 * s, '#fbe3ec', LW * 0.4);
  }
  ctx.restore();
}

// ---------------------------------------------------------------- Osmanlı kıyafetleri
function fesCiz(ctx, K, R, p, t) {               // kısa saç + bordo fes + sallanan püskül
  kisaSac(ctx, K, R);
  const s = K.sac, yol = () => { ctx.beginPath(); ctx.moveTo(-0.86 * R, -0.5 * R); ctx.quadraticCurveTo(0, -0.74 * R, 0.86 * R, -0.5 * R); ctx.lineTo(0.62 * R, -1.42 * R); ctx.quadraticCurveTo(0, -1.58 * R, -0.62 * R, -1.42 * R); ctx.closePath(); };
  yol(); boya(ctx, s.fes, KONTUR, LW);
  ctx.save(); yol(); ctx.clip(); ctx.fillStyle = s.fesKoyu; ctx.beginPath(); ctx.moveTo(0.3 * R, -1.7 * R); ctx.quadraticCurveTo(0.5 * R, -1.0 * R, 0.42 * R, -0.4 * R); ctx.lineTo(1.1 * R, -0.4 * R); ctx.lineTo(1.0 * R, -1.7 * R); ctx.closePath(); ctx.fill();
  ctx.fillStyle = rgba(s.fesIsik, 0.9); ctx.beginPath(); ctx.ellipse(-0.42 * R, -1.02 * R, 0.12 * R, 0.34 * R, 0.16, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  ctx.beginPath(); ctx.ellipse(0, -1.45 * R, 0.62 * R, 0.1 * R, 0, 0, Math.PI * 2); boya(ctx, s.fesIsik, KONTUR, LW * 0.8);
  const sl = Math.sin(t * 2.3) * 0.05 - derece(p.basEgim || 0) * 0.5, ux = (0.66 + sl) * R, uy = -0.86 * R;
  ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, -1.5 * R); ctx.quadraticCurveTo(0.5 * R, -1.6 * R, ux, uy); ctx.strokeStyle = s.pus; ctx.lineWidth = 0.06 * R; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(ux - 0.05 * R, uy); ctx.lineTo(ux - 0.11 * R + sl * 0.4 * R, uy + 0.34 * R); ctx.lineTo(ux + 0.11 * R + sl * 0.4 * R, uy + 0.34 * R); ctx.lineTo(ux + 0.05 * R, uy); ctx.closePath(); boya(ctx, s.pus, KONTUR, LW * 0.4);
  daire(ctx, 0, -1.5 * R, 0.06 * R, s.pus, 0);
}
function orguCiz(ctx, K, R, t) {                 // iki yanda kurdeleli saç örgüsü
  const s = K.sac; for (const q of [-1, 1]) { const sal = 0.05 * Math.sin(t * 2 + q); for (let i = 0; i < 5; i++) { const u = i / 5; ctx.beginPath(); ctx.ellipse(q * (0.98 + 0.05 * Math.sin(u * 3) + sal * u) * R, (0.42 + 0.27 * i) * R, (0.2 - 0.018 * i) * R, 0.17 * R, q * 0.3 * (i % 2 ? 1 : -1), 0, 7); boya(ctx, s.renk, KONTUR, LW * 0.8); ctx.strokeStyle = s.isik; ctx.lineWidth = 0.035 * R; ctx.beginPath(); ctx.arc(q * (0.98 + sal * u) * R, (0.42 + 0.27 * i) * R, 0.09 * R, 3.6, 5.2); ctx.stroke(); }
    const x = q * (1.0 + sal) * R, y = 1.74 * R; ctx.beginPath(); ctx.ellipse(x, y + 0.13 * R, 0.1 * R, 0.17 * R, 0, 0, 7); boya(ctx, s.renk, KONTUR, LW * 0.7); for (const k of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + k * 0.24 * R, y - 0.13 * R); ctx.lineTo(x + k * 0.24 * R, y + 0.13 * R); ctx.closePath(); boya(ctx, K.ust.kusak, KONTUR, LW * 0.6); } daire(ctx, x, y, 0.065 * R, K.ust.kusak, LW * 0.6); }
}
function cepkenCiz(ctx, K, R) {
  const u = K.ust;
  ctx.strokeStyle = rgba(u.cizgi, 0.75); ctx.lineWidth = 0.05 * R; for (let x = -1.2; x <= 1.2; x += 0.17) { ctx.beginPath(); ctx.moveTo(x * R, -0.1 * R); ctx.lineTo(x * 0.96 * R, 2.5 * R); ctx.stroke(); }
  for (const y of [0.55, 1.05, 1.55]) daire(ctx, 0, y * R, 0.05 * R, u.sirma, LW * 0.4);
  ctx.strokeStyle = rgba('#5a3a20', 0.35); ctx.lineWidth = 0.035 * R; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 2.4 * R); ctx.stroke();
  for (const sg of [-1, 1]) {
    const yol = () => { ctx.beginPath(); ctx.moveTo(sg * 0.34 * R, -0.12 * R); ctx.bezierCurveTo(sg * 0.3 * R, 0.7 * R, sg * 0.62 * R, 1.5 * R, sg * 0.5 * R, 2.42 * R); ctx.lineTo(sg * 1.5 * R, 2.42 * R); ctx.lineTo(sg * 1.5 * R, -0.2 * R); ctx.closePath(); };
    yol(); boya(ctx, u.yelek, KONTUR, LW * 0.9); ctx.save(); yol(); ctx.clip();
    if (sg < 0) { ctx.fillStyle = rgba(u.yelekIsik, 0.8); ctx.beginPath(); ctx.ellipse(-0.95 * R, 0.5 * R, 0.34 * R, 0.6 * R, 0.2, 0, Math.PI * 2); ctx.fill(); } else { ctx.fillStyle = 'rgba(20,16,10,0.16)'; ctx.fillRect(0.7 * R, -0.2 * R, R, 3 * R); }
    ctx.strokeStyle = u.sirma; ctx.lineWidth = 0.055 * R; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(sg * 0.44 * R, -0.12 * R); ctx.bezierCurveTo(sg * 0.4 * R, 0.7 * R, sg * 0.73 * R, 1.5 * R, sg * 0.61 * R, 2.42 * R); ctx.stroke();
    ctx.lineWidth = 0.04 * R; for (const y of [0.62, 1.12, 1.62]) { ctx.beginPath(); ctx.arc(sg * (0.72 + (y > 1 ? 0.06 : 0)) * R, y * R, 0.1 * R, 0.4, 5.2); ctx.stroke(); }
    ctx.restore();
  }
  ctx.fillStyle = K.alt; ctx.fillRect(-1.6 * R, 3.0 * R, 3.2 * R, 0.6 * R);
  const kus = () => { ctx.beginPath(); ctx.moveTo(-1.4 * R, 2.3 * R); ctx.quadraticCurveTo(0, 2.42 * R, 1.4 * R, 2.3 * R); ctx.lineTo(1.4 * R, 3.05 * R); ctx.quadraticCurveTo(0, 3.18 * R, -1.4 * R, 3.05 * R); ctx.closePath(); };
  kus(); boya(ctx, u.kusak, KONTUR, LW * 0.8); ctx.strokeStyle = u.kusakKoyu; ctx.lineWidth = 0.045 * R; for (const y of [2.5, 2.68, 2.88]) { ctx.beginPath(); ctx.moveTo(-1.3 * R, y * R); ctx.quadraticCurveTo(0, (y + 0.16) * R, 1.3 * R, (y - 0.06) * R); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(-0.62 * R, 2.4 * R); ctx.lineTo(-0.38 * R, 2.42 * R); ctx.lineTo(-0.34 * R, 3.4 * R); ctx.lineTo(-0.7 * R, 3.36 * R); ctx.closePath(); boya(ctx, u.kusak, KONTUR, LW * 0.6);
}
function entariSerit(ctx, K, R, y0, y1, w0, w1) {   // önde görünen çizgili entari paneli
  const u = K.ust, yol = () => { ctx.beginPath(); ctx.moveTo(-w0 * R, y0 * R); ctx.lineTo(w0 * R, y0 * R); ctx.lineTo(w1 * R, y1 * R); ctx.lineTo(-w1 * R, y1 * R); ctx.closePath(); };
  yol(); ctx.fillStyle = u.ic; ctx.fill(); ctx.save(); yol(); ctx.clip(); ctx.strokeStyle = rgba(u.cizgi, 0.8); ctx.lineWidth = 0.055 * R; for (let k = -4; k <= 4; k++) { ctx.beginPath(); ctx.moveTo(k * 0.13 * R, y0 * R); ctx.lineTo(k * 0.16 * R, y1 * R); ctx.stroke(); } ctx.restore();
}
function kaftanCiz(ctx, K, R) {
  const u = K.ust; entariSerit(ctx, K, R, -0.2, 3.7, 0.52, 0.42);
  ctx.beginPath(); ctx.rect(-0.7 * R, 2.05 * R, 1.4 * R, 0.62 * R); boya(ctx, u.kusak, KONTUR, LW * 0.7); ctx.strokeStyle = u.kusakKoyu; ctx.lineWidth = 0.04 * R; for (const y of [2.2, 2.36, 2.52]) { ctx.beginPath(); ctx.moveTo(-0.7 * R, y * R); ctx.lineTo(0.7 * R, (y + 0.05) * R); ctx.stroke(); }
  for (const sg of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(sg * 0.42 * R, -0.14 * R); ctx.bezierCurveTo(sg * 0.5 * R, 0.9 * R, sg * 0.36 * R, 2.2 * R, sg * 0.4 * R, 3.8 * R); ctx.lineTo(sg * 1.6 * R, 3.8 * R); ctx.lineTo(sg * 1.6 * R, -0.2 * R); ctx.closePath(); boya(ctx, u.renk, KONTUR, LW * 0.9);
    ctx.strokeStyle = u.sirma; ctx.lineWidth = 0.05 * R; ctx.beginPath(); ctx.moveTo(sg * 0.54 * R, -0.14 * R); ctx.bezierCurveTo(sg * 0.62 * R, 0.9 * R, sg * 0.48 * R, 2.2 * R, sg * 0.52 * R, 3.8 * R); ctx.stroke();
    ctx.strokeStyle = 'rgba(20,20,10,0.22)'; ctx.lineWidth = 0.05 * R; ctx.beginPath(); ctx.moveTo(sg * 0.86 * R, 1.3 * R); ctx.quadraticCurveTo(sg * 0.8 * R, 2.4 * R, sg * 0.88 * R, 3.6 * R); ctx.stroke();
  }
  ctx.fillStyle = rgba(u.isik, 0.7); ctx.beginPath(); ctx.ellipse(-0.98 * R, 0.55 * R, 0.24 * R, 0.6 * R, 0.15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(20,16,10,0.15)'; ctx.fillRect(0.82 * R, -0.2 * R, R, 4.2 * R);
}
function yemeni(ctx, K, R, x, y, s) { ctx.beginPath(); ctx.moveTo(x - 0.26 * R, y - 0.16 * R); ctx.quadraticCurveTo(x - 0.36 * R, y + 0.26 * R, x, y + 0.3 * R); ctx.quadraticCurveTo(x + 0.36 * R, y + 0.26 * R, x + 0.26 * R, y - 0.16 * R); ctx.quadraticCurveTo(x, y - 0.02 * R, x - 0.26 * R, y - 0.16 * R); ctx.closePath(); boya(ctx, K.ayakkabi, KONTUR, LW * 0.9); }
function salvarCiz(ctx, K, R, bacak) {
  for (const s of [-1, 1]) { const f = bacak[s < 0 ? 'A' : 'B'], x = f[0] * R, y = f[1] * R; tup(ctx, [[x, y - 0.7 * R], [x, y - 0.02 * R]], 0.3 * R, K.corap); yemeni(ctx, K, R, x, y + 0.02 * R, s); }
  for (const s of [-1, 1]) { const f = bacak[s < 0 ? 'A' : 'B'], x = f[0] * R, y = f[1] * R - 0.42 * R;
    ctx.beginPath(); ctx.moveTo(s * -0.06 * R, 2.9 * R); ctx.lineTo(s * 1.1 * R, 2.9 * R); ctx.bezierCurveTo(s * 1.5 * R, 3.7 * R, x + s * 0.72 * R, y - 0.34 * R, x + s * 0.3 * R, y); ctx.quadraticCurveTo(x, y + 0.12 * R, x - s * 0.3 * R, y); ctx.bezierCurveTo(x - s * 0.42 * R, y - 0.42 * R, s * 0.02 * R, 4.5 * R, s * -0.06 * R, 4.3 * R); ctx.closePath(); boya(ctx, K.alt, KONTUR, LW);
    ctx.strokeStyle = K.altKoyu; ctx.lineWidth = 0.05 * R; for (const q of [0.35, 0.66, 0.92]) { ctx.beginPath(); ctx.moveTo(s * q * R, 3.2 * R); ctx.quadraticCurveTo(s * (q + 0.22) * R, 4.1 * R, x + s * (q - 0.55) * 0.5 * R, y - 0.12 * R); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(x - 0.31 * R, y); ctx.quadraticCurveTo(x, y + 0.13 * R, x + 0.31 * R, y); ctx.strokeStyle = K.ust.sirma || K.altKoyu; ctx.lineWidth = 0.07 * R; ctx.stroke(); }
}
function entariCiz(ctx, K, R, bacak) {
  if (bacak.diz) {                 // diz çökmüş: etek yere yayılır, bir diz önde
    const u = K.ust; ctx.beginPath(); ctx.moveTo(-1.06 * R, 2.9 * R); ctx.bezierCurveTo(-1.5 * R, 3.5 * R, -2.0 * R, 4.0 * R, -1.9 * R, 4.28 * R); ctx.quadraticCurveTo(0, 4.62 * R, 1.9 * R, 4.28 * R); ctx.bezierCurveTo(2.0 * R, 4.0 * R, 1.5 * R, 3.5 * R, 1.06 * R, 2.9 * R); ctx.closePath(); boya(ctx, u.renk, KONTUR, LW);
    entariSerit(ctx, K, R, 3.0, 4.42, 0.42, 0.62); ctx.strokeStyle = u.sirma; ctx.lineWidth = 0.05 * R; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * 0.5 * R, 3.0 * R); ctx.quadraticCurveTo(s * 0.6 * R, 3.8 * R, s * 0.76 * R, 4.4 * R); ctx.stroke(); }
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(s * 1.12 * R, 3.86 * R, 0.6 * R, 0.4 * R, s * 0.25, 0, Math.PI * 2); boya(ctx, u.renk, null, 0); ctx.strokeStyle = KONTUR; ctx.lineWidth = LW * 0.8; ctx.beginPath(); ctx.ellipse(s * 1.12 * R, 3.86 * R, 0.6 * R, 0.4 * R, s * 0.25, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke(); ctx.fillStyle = rgba(u.isik, 0.7); ctx.beginPath(); ctx.ellipse(s * 1.1 * R, 3.72 * R, 0.36 * R, 0.16 * R, s * 0.2, 0, Math.PI * 2); ctx.fill(); }
    return;
  }
  for (const s of [-1, 1]) { const f = (bacak[s < 0 ? 'A' : 'B']) || [s * 0.5, 5.55]; yemeni(ctx, K, R, f[0] * R, f[1] * R + 0.02 * R, s); }
  const u = K.ust, dal = bacak.A && bacak.B ? (bacak.A[1] - bacak.B[1]) * 0.25 : 0;
  ctx.beginPath(); ctx.moveTo(-1.08 * R, 3.0 * R); ctx.lineTo(1.08 * R, 3.0 * R); ctx.quadraticCurveTo(1.3 * R, 4.3 * R, (1.42 + dal) * R, 5.34 * R); ctx.quadraticCurveTo(0, 5.6 * R, (-1.42 + dal) * R, 5.34 * R); ctx.quadraticCurveTo(-1.3 * R, 4.3 * R, -1.08 * R, 3.0 * R); ctx.closePath(); boya(ctx, u.renk, KONTUR, LW);
  entariSerit(ctx, K, R, 3.0, 5.44, 0.42, 0.6);
  for (const s of [-1, 1]) { ctx.strokeStyle = KONTUR; ctx.lineWidth = LW * 0.9; ctx.beginPath(); ctx.moveTo(s * 0.4 * R, 3.0 * R); ctx.quadraticCurveTo(s * 0.42 * R, 4.4 * R, s * 0.6 * R, 5.46 * R); ctx.stroke(); ctx.strokeStyle = u.sirma; ctx.lineWidth = 0.05 * R; ctx.beginPath(); ctx.moveTo(s * 0.52 * R, 3.0 * R); ctx.quadraticCurveTo(s * 0.54 * R, 4.4 * R, s * 0.72 * R, 5.44 * R); ctx.stroke();
    ctx.strokeStyle = 'rgba(20,20,10,0.2)'; ctx.beginPath(); ctx.moveTo(s * 0.86 * R, 3.2 * R); ctx.quadraticCurveTo(s * 0.98 * R, 4.4 * R, s * 1.08 * R, 5.36 * R); ctx.stroke(); }
}

// yerde bağdaş kurmuş bacaklar (önden)
function bagdasCiz(ctx, K, R) {
  for (const s of [-1, 1]) { ctx.save(); ctx.translate(-s * 0.72 * R, 4.06 * R); ctx.rotate(s * 0.2); ctx.beginPath(); ctx.ellipse(0, 0, 0.46 * R, 0.25 * R, 0, 0, 7); boya(ctx, K.ayakkabi, KONTUR, LW); ctx.restore(); tup(ctx, [[s * 0.56 * R, 3.16 * R], [s * 1.5 * R, 3.62 * R], [-s * 0.42 * R, 3.98 * R]], 0.62 * R, s < 0 ? K.altKoyu : K.alt); ctx.strokeStyle = 'rgba(255,255,255,0.16)'; ctx.lineWidth = 0.1 * R; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(s * 0.86 * R, 3.18 * R); ctx.quadraticCurveTo(s * 1.3 * R, 3.34 * R, s * 1.58 * R, 3.5 * R); ctx.stroke(); }
}
// omuzlara dökülen uzun saç (arka kat)
function uzunArka(ctx, K, R, t) {
  const s = K.sac, h = 0.03 * Math.sin(t * 1.9); ctx.beginPath(); ctx.moveTo(-0.9 * R, -0.7 * R); ctx.bezierCurveTo(-1.4 * R, -0.1 * R, -1.16 * R, 0.6 * R, -1.34 * R, 1.1 * R); ctx.bezierCurveTo(-1.4 * R, 1.5 * R, (-1.1 + h) * R, 1.76 * R, -0.72 * R, 1.62 * R); ctx.lineTo(0.72 * R, 1.62 * R); ctx.bezierCurveTo((1.1 + h) * R, 1.76 * R, 1.4 * R, 1.5 * R, 1.34 * R, 1.1 * R); ctx.bezierCurveTo(1.16 * R, 0.6 * R, 1.4 * R, -0.1 * R, 0.9 * R, -0.7 * R); ctx.closePath(); boya(ctx, s.renk, KONTUR, LW); ctx.strokeStyle = s.isik; ctx.lineWidth = 0.06 * R; ctx.lineCap = 'round'; for (const q of [-1, 1]) { ctx.beginPath(); ctx.moveTo(q * 1.12 * R, 0.5 * R); ctx.quadraticCurveTo(q * 1.04 * R, 0.96 * R, q * 1.14 * R, 1.34 * R); ctx.stroke(); }
}
// dağınık saç: tepede ve alında tutamlar
function daginSac(ctx, K, R) {
  const s = K.sac, Q = (a, b, c, d) => ctx.quadraticCurveTo(a * R, b * R, c * R, d * R); ctx.beginPath(); ctx.moveTo(-1.0 * R, 0.12 * R); Q(-1.14, -0.3, -1.06, -0.62); Q(-1.2, -0.7, -1.24, -0.84); Q(-1.02, -0.88, -0.86, -1.02); Q(-0.88, -1.2, -0.8, -1.32); Q(-0.6, -1.22, -0.42, -1.22); Q(-0.3, -1.42, -0.06, -1.48); Q(-0.08, -1.34, 0.1, -1.27); Q(0.3, -1.42, 0.6, -1.4); Q(0.52, -1.26, 0.68, -1.12); Q(0.92, -1.12, 1.1, -0.98); Q(1.0, -0.84, 1.04, -0.62); Q(1.14, -0.3, 1.0, 0.12);
  ctx.lineTo(0.9 * R, 0.02 * R); Q(0.94, -0.3, 0.8, -0.5); Q(0.72, -0.42, 0.56, -0.38); Q(0.56, -0.5, 0.44, -0.62); Q(0.28, -0.44, 0.04, -0.38); Q(0.08, -0.52, -0.02, -0.62); Q(-0.22, -0.44, -0.5, -0.38); Q(-0.46, -0.5, -0.54, -0.6); Q(-0.88, -0.4, -0.9, 0.02); ctx.closePath(); boya(ctx, s.renk, KONTUR, LW);
  ctx.strokeStyle = s.isik; ctx.lineCap = 'round'; ctx.lineWidth = 0.075 * R; ctx.beginPath(); ctx.arc(-0.06 * R, -0.24 * R, 0.82 * R, derece(-152), derece(-116)); ctx.stroke(); ctx.beginPath(); ctx.arc(0.1 * R, -0.3 * R, 0.76 * R, derece(-72), derece(-44)); ctx.stroke();
}
// ikiye ayrılmış, perçemli küçük kız saçı (ön kat)
function ikiliOn(ctx, K, R) {
  const s = K.sac; ctx.beginPath(); ctx.moveTo(-1.02 * R, 0.2 * R); ctx.bezierCurveTo(-1.14 * R, -0.84 * R, -0.58 * R, -1.18 * R, 0, -1.18 * R); ctx.bezierCurveTo(0.58 * R, -1.18 * R, 1.14 * R, -0.84 * R, 1.02 * R, 0.2 * R); ctx.lineTo(0.9 * R, 0.1 * R); ctx.quadraticCurveTo(0.92 * R, -0.24 * R, 0.76 * R, -0.42 * R); ctx.quadraticCurveTo(0.62 * R, -0.3 * R, 0.42 * R, -0.34 * R); ctx.quadraticCurveTo(0.24 * R, -0.28 * R, 0.06 * R, -0.36 * R); ctx.quadraticCurveTo(-0.14 * R, -0.28 * R, -0.36 * R, -0.36 * R); ctx.quadraticCurveTo(-0.56 * R, -0.3 * R, -0.76 * R, -0.42 * R); ctx.quadraticCurveTo(-0.92 * R, -0.24 * R, -0.9 * R, 0.1 * R); ctx.closePath(); boya(ctx, s.renk, KONTUR, LW);
  ctx.strokeStyle = s.isik; ctx.lineCap = 'round'; ctx.lineWidth = 0.075 * R; ctx.beginPath(); ctx.arc(0, -0.2 * R, 0.8 * R, derece(-150), derece(-112)); ctx.stroke(); ctx.lineWidth = 0.05 * R; ctx.strokeStyle = 'rgba(60,30,30,0.3)'; for (const [a, b] of [[-0.36, -0.2], [0.06, 0.06], [0.42, 0.3]]) { ctx.beginPath(); ctx.moveTo(a * R, -0.4 * R); ctx.quadraticCurveTo(b * R, -0.7 * R, b * 0.7 * R, -0.96 * R); ctx.stroke(); }
}
function yakaCiz(ctx, K, R) { for (const q of [-1, 1]) { ctx.beginPath(); ctx.moveTo(0, 0.12 * R); ctx.quadraticCurveTo(q * 0.3 * R, 0.1 * R, q * 0.52 * R, -0.1 * R); ctx.bezierCurveTo(q * 0.86 * R, 0.14 * R, q * 0.72 * R, 0.62 * R, q * 0.34 * R, 0.6 * R); ctx.quadraticCurveTo(q * 0.08 * R, 0.52 * R, 0, 0.12 * R); ctx.closePath(); boya(ctx, K.yaka, KONTUR, LW * 0.8); } }
// başörtüsünün boynu ve göğsü örten ön parçası
function basortuGogus(ctx, K, R) { const s = K.sac; ctx.beginPath(); ctx.moveTo(-0.96 * R, 0.4 * R); ctx.bezierCurveTo(-1.16 * R, 1.0 * R, -1.3 * R, 1.5 * R, -1.24 * R, 1.86 * R); ctx.quadraticCurveTo(-0.3 * R, 2.5 * R, 0.1 * R, 2.52 * R); ctx.quadraticCurveTo(0.6 * R, 2.4 * R, 1.24 * R, 1.86 * R); ctx.bezierCurveTo(1.3 * R, 1.5 * R, 1.16 * R, 1.0 * R, 0.96 * R, 0.4 * R); ctx.closePath(); boya(ctx, s.renk, KONTUR, LW); ctx.strokeStyle = s.koyu; ctx.lineWidth = 0.05 * R; ctx.lineCap = 'round'; for (const [a, b, c, e, f, g] of [[-0.86, 0.9, -0.5, 1.5, 0.5, 1.86], [-0.6, 1.1, -0.2, 1.5, 0.7, 1.5], [0.86, 0.8, 0.7, 1.2, 0.2, 1.3]]) { ctx.beginPath(); ctx.moveTo(a * R, b * R); ctx.quadraticCurveTo(c * R, e * R, f * R, g * R); ctx.stroke(); } }
function tokaCiz(ctx, K, R) { const b = K.sac.tip === 'basortu', x = b ? 0.94 * R : 0.7 * R, y = b ? -0.62 * R : -0.66 * R; gulYaprak(ctx, x, y, 0.36 * R, -0.5, 0); gulYaprak(ctx, x, y, 0.36 * R, 2.4, 1); gulCiz(ctx, x, y, 0.27 * R, 3); }
// yere çömelmiş, eteği yayılmış oturuş
function comelikCiz(ctx, K, R) { for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(s * 0.62 * R, 4.02 * R, 0.44 * R, 0.24 * R, 0, 0, 7); boya(ctx, K.ayakkabi, KONTUR, LW); } ctx.beginPath(); ctx.moveTo(-1.02 * R, 2.4 * R); ctx.bezierCurveTo(-1.5 * R, 2.9 * R, -1.84 * R, 3.4 * R, -1.76 * R, 3.86 * R); ctx.quadraticCurveTo(0, 4.14 * R, 1.76 * R, 3.86 * R); ctx.bezierCurveTo(1.84 * R, 3.4 * R, 1.5 * R, 2.9 * R, 1.02 * R, 2.4 * R); ctx.quadraticCurveTo(0, 2.66 * R, -1.02 * R, 2.4 * R); ctx.closePath(); boya(ctx, K.etek, KONTUR, LW); ctx.strokeStyle = 'rgba(90,30,50,0.2)'; ctx.lineWidth = 0.07 * R; ctx.lineCap = 'round'; for (const q of [-0.8, -0.3, 0.3, 0.8]) { ctx.beginPath(); ctx.moveTo(q * R, 2.7 * R); ctx.quadraticCurveTo(q * 1.3 * R, 3.2 * R, q * 1.5 * R, 3.82 * R); ctx.stroke(); } }

// etekle koltukta oturuş: dizlerden aşağı dökülen etek, altta ayaklar
function oturEtek(ctx, K, R, bacak) {
  const c = K.etek || K.ust.renk; for (const q of [-1, 1]) { ctx.beginPath(); ctx.ellipse(q * 0.52 * R, 5.06 * R, 0.4 * R, 0.24 * R, 0, 0, 7); boya(ctx, K.ayakkabi, KONTUR, LW); }
  ctx.beginPath(); ctx.moveTo(-1.04 * R, 2.9 * R); ctx.bezierCurveTo(-1.3 * R, 3.3 * R, -1.34 * R, 3.7 * R, -1.22 * R, 4.1 * R); ctx.quadraticCurveTo(-1.26 * R, 4.6 * R, -1.18 * R, 4.94 * R); ctx.quadraticCurveTo(0, 5.14 * R, 1.18 * R, 4.94 * R); ctx.quadraticCurveTo(1.26 * R, 4.6 * R, 1.22 * R, 4.1 * R); ctx.bezierCurveTo(1.34 * R, 3.7 * R, 1.3 * R, 3.3 * R, 1.04 * R, 2.9 * R); ctx.closePath(); boya(ctx, c, KONTUR, LW);
  ctx.fillStyle = 'rgba(255,255,255,0.16)'; for (const q of [-1, 1]) { ctx.beginPath(); ctx.ellipse(q * 0.56 * R, 3.62 * R, 0.44 * R, 0.17 * R, 0, 0, 7); ctx.fill(); } ctx.strokeStyle = 'rgba(40,20,50,0.24)'; ctx.lineWidth = 0.06 * R; for (const q of [-0.72, -0.24, 0.24, 0.72]) { ctx.beginPath(); ctx.moveTo(q * R, 3.86 * R); ctx.quadraticCurveTo(q * 1.1 * R, 4.4 * R, q * 1.16 * R, 4.96 * R); ctx.stroke(); }
}
// etekle diz çökmüş oturuş
function dizEtek(ctx, K, R) {
  ctx.beginPath(); ctx.moveTo(-1.04 * R, 2.9 * R); ctx.bezierCurveTo(-1.44 * R, 3.4 * R, -1.8 * R, 3.86 * R, -1.7 * R, 4.14 * R); ctx.quadraticCurveTo(0, 4.42 * R, 1.7 * R, 4.14 * R); ctx.bezierCurveTo(1.8 * R, 3.86 * R, 1.44 * R, 3.4 * R, 1.04 * R, 2.9 * R); ctx.closePath(); boya(ctx, K.etek, KONTUR, LW);
  for (const q of [-1, 1]) { ctx.fillStyle = 'rgba(255,255,255,0.15)'; ctx.beginPath(); ctx.ellipse(q * 0.9 * R, 3.66 * R, 0.4 * R, 0.17 * R, q * 0.25, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(40,20,50,0.26)'; ctx.lineWidth = 0.06 * R; ctx.beginPath(); ctx.moveTo(q * 0.36 * R, 3.3 * R); ctx.quadraticCurveTo(q * 0.6 * R, 3.8 * R, q * 0.76 * R, 4.24 * R); ctx.stroke(); }
}
