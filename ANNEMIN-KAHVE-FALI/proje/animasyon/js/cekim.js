// ANNEMİN KAHVE FALI — çekim listesi + kamera + sahne bileşimi. Durumsuz: her şey t'den hesaplanır.

// ---------- oturma düzeni (salon) ----------
const KOLT = { BABA: [190, 1150, .66], DEFNE: [430, 1165, .64], ANNE: [670, 1150, .66] };
const KAMERA_BAS = 1352;                                          // masa üstü hizası

function YH(kim, X, Y, yer) { const [x, y, s] = yer || KOLT[kim]; return [(X - x) / s, (Y - y) / s]; }   // dünya → karakter yerel
function kafaMerkez(kim, yer) { const [x, y, s] = yer || KOLT[kim], P = KP[kim]; return [x, y - (P.neck + P.hh / 2) * s]; }
function bak(kim, X, Y, ag = 1, yer) {
  const [hx, hy] = kafaMerkez(kim, yer), gx = clamp((X - hx) / 240, -1, 1), gy = clamp((Y - hy) / 240, -1, 1);
  return { bakis: [gx * ag, gy * .8 * ag], yaw: gx * .9 * ag, pitch: gy * .5 * ag };
}
function elDunya(kim, el, yer) { const [x, y, s] = yer || KOLT[kim]; return [x + el[0] * s, y + el[1] * s]; }

// ---------- ifadeler ----------
const EX = {
  n: { gulus: .12 }, hafif: { gulus: .38, kasL: 1, kasR: 1 }, g: { gulus: .7, kasL: 2, kasR: 2 }, kah: { gulus: .95, kasL: 3, kasR: 3, gozAcik: .9 },
  endise: { kasEgim: 1.1, kasL: 5, kasR: 5, gulus: -.25 }, korku: { kasEgim: 1.5, kasL: 9, kasR: 9, gozAcik: 1.3, gulus: -.6 },
  uzgunE: { kasEgim: 1, kasL: 3, kasR: 3, gulus: -.5 }, sert: { kasEgim: -1.1, kasL: -3, kasR: -3, gulus: -.5 }, uzgun: { kasEgim: 1, kasL: 3, kasR: 3, gulus: -.55, yas: .3 },
  sahte: { gulus: .85, kasL: 1, kasR: 1, gozAcik: .93 }, kusku: { kasL: -2, kasR: 8, gulus: -.1 }, soguk: { gulus: -.15, gozAcik: .92 },
  bos: { gulus: -.05, gozAcik: .85 }, dusun: { kasEgim: .5, kasL: 2, kasR: 2, gulus: -.05, gozAcik: .92 }, sasir: { kasL: 7, kasR: 7, gozAcik: 1.15, gulus: .0 }
};
function ifadeKar(a, b, u) { const o = {}; u = smooth(u); for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) { const d = k === 'gozAcik' ? 1 : 0, x = a[k] === undefined ? (Array.isArray(b[k]) ? b[k] : d) : a[k], y = b[k] === undefined ? (Array.isArray(a[k]) ? a[k] : d) : b[k]; o[k] = Array.isArray(x) || Array.isArray(y) ? [0, 1].map(i => lerp(Array.isArray(x) ? x[i] : x, Array.isArray(y) ? y[i] : y, u)) : lerp(x, y, u); } return o; }
const IF = (t, ...anah) => { const keys = anah.map(a => a[0]); let i = 0; while (i < keys.length - 1 && t > keys[i + 1]) i++; if (i >= keys.length - 1) return EX[anah[anah.length - 1][1]] || anah[anah.length - 1][1]; const A = EX[anah[i][1]] || anah[i][1], B = EX[anah[i + 1][1]] || anah[i + 1][1]; return ifadeKar(A, B, (t - keys[i]) / (keys[i + 1] - keys[i])); };

// ---------- karakter yardımcıları ----------
function K(kim, t, e = {}, yer) { const y = yer || KOLT[kim]; return { k: kim, x: y[0], y: y[1], s: y[2], st: kisiDurum(kim, t, e), kes: e.kes, yer: y }; }
const elDinlen = (kim, dx = 105, dy = KAMERA_BAS + 24) => { const x = KOLT[kim][0]; return { L: YH(kim, x - dx, dy), R: YH(kim, x + dx, dy) }; };
function fincanElde(c, x, y, rot = 0, s = .85, d = 'telve', t = 0) { fincan(c, x, y, s, d, t, 0, true, rot); }
// Nermin, Cemal'in fincanını iki eliyle göğüs hizasında tutar
function anneFincanli(t, e = {}, rot = -.32, cx = 660, cy = 1240) {
  const ch = K('ANNE', t, Object.assign({ el: { L: YH('ANNE', cx - 36, cy - 4), R: YH('ANNE', cx + 38, cy - 12) } }, e));
  ch.arac = (c) => fincanElde(c, cx, cy, rot, .85, 'telve', t);
  return ch;
}

// ---------- fincan içi (kuşbakışı) : telve + semboller ----------
const _tvNok = (() => { const r = rng(77), n = []; for (let i = 0; i < 70; i++) n.push({ a: r() * Math.PI * 2, d: 170 + r() * 220, w: 8 + r() * 24, l: 90 + r() * 160, o: .10 + r() * .22, k: r() - .5 }); return n; })();
function _poliIlerle(c, pts, p, lw, renk) {                        // çok noktalı çizgiyi p oranında çiz
  if (p <= 0) return; let tot = 0; const seg = []; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); tot += d; }
  const lim = tot * clamp(p); c.beginPath(); let acc = 0;
  for (let i = 0; i < pts.length; i++) { let [x, y] = pts[i]; if (i === 0) { c.moveTo(x, y); continue; } if (acc + seg[i - 1] > lim) { const u = (lim - acc) / seg[i - 1]; c.lineTo(pts[i - 1][0] + (x - pts[i - 1][0]) * u, pts[i - 1][1] + (y - pts[i - 1][1]) * u); break; } acc += seg[i - 1]; c.lineTo(x, y); }
  c.lineWidth = lw; c.strokeStyle = renk; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke();
}
function _paralel(pts, d) { return pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; return [p[0] - dy / L * d, p[1] + dx / L * d]; }); }
function fincanIci(c, t, P) {
  P = Object.assign({ yol: 0, anahtar: 0, kus: 0, kiz: 0, zoom: 1, cx: 0, cy: 0, kapat: 0 }, P);
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
  const bg = c.createRadialGradient(540, 900, 80, 540, 900, 1250); bg.addColorStop(0, '#5a3a26'); bg.addColorStop(1, '#120a06'); c.fillStyle = bg; c.fillRect(0, 0, W, H);
  c.globalAlpha = .18; c.strokeStyle = '#000'; c.lineWidth = 3; for (let x = -200; x < W + 300; x += 180) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 40, H); c.stroke(); } c.globalAlpha = 1;
  c.translate(540, 900); c.rotate(Math.sin(t * .45) * .01); c.scale(P.zoom, P.zoom); c.translate(-P.cx, -P.cy);
  c.save(); c.translate(500, 40); c.rotate(.12); rr(c, 0, -52, 190, 104, 52); c.fillStyle = '#e9e1d0'; c.fill(); c.lineWidth = 8; c.strokeStyle = OUT; c.stroke(); rr(c, 30, -22, 120, 44, 22); c.fillStyle = '#d3c8b2'; c.fill(); c.restore();      // kulp
  ell(c, 18, 26, 520, 520); c.fillStyle = 'rgba(0,0,0,.4)'; c.fill();
  ell(c, 0, 0, 510, 510); fillStroke(c, '#f6f0e3', 8); ell(c, 0, 0, 470, 470); c.lineWidth = 6; c.strokeStyle = '#c9a24a'; c.stroke();
  const kg = c.createRadialGradient(0, 0, 60, 0, 0, 430); kg.addColorStop(0, '#9b7a5a'); kg.addColorStop(.35, '#d9c4a2'); kg.addColorStop(1, '#f1e7d3'); ell(c, 0, 0, 430, 430); c.fillStyle = kg; c.fill(); c.lineWidth = 5; c.strokeStyle = rgba('#7a5a3a', .6); c.stroke();
  c.save(); ell(c, 0, 0, 428, 428); c.clip();
  for (const n of _tvNok) {                                     // telve akıntıları (merkezden kenara doğru)
    const x0 = Math.cos(n.a) * n.d, y0 = Math.sin(n.a) * n.d, x1 = Math.cos(n.a + n.k * .5) * (n.d + n.l), y1 = Math.sin(n.a + n.k * .5) * (n.d + n.l);
    c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x1) / 2 + n.k * 60, (y0 + y1) / 2 - n.k * 40, x1, y1); c.lineWidth = n.w; c.lineCap = 'round'; c.strokeStyle = `rgba(66,40,24,${n.o})`; c.stroke();
  }
  const pr = 1 - .62 * clamp(P.kiz * 3);                         // kız belirirken koyu leke küçülür, silüet açık zeminde okunur
  ell(c, 0, 12, 150 * pr, 142 * pr); const pg = c.createRadialGradient(0, 12, 20 * pr, 0, 12, 150 * pr); pg.addColorStop(0, '#1c0e07'); pg.addColorStop(.75, '#2c1a0f'); pg.addColorStop(1, 'rgba(44,26,15,0)'); c.fillStyle = pg; c.fill();
  c.shadowColor = 'rgba(30,14,6,.55)'; c.shadowBlur = 7; const kahve = '#26140a';
  const yol = [[-290, 262], [-222, 196], [-256, 98], [-158, 42], [-214, -42], [-124, -108], [-162, -198], [-72, -262]];       // yol
  _poliIlerle(c, _paralel(yol, 15), P.yol, 9, kahve); _poliIlerle(c, _paralel(yol, -15), P.yol, 9, kahve);
  if (P.yol > .05) for (let i = 1; i < yol.length - 1; i++) if (P.yol > i / yol.length) { c.beginPath(); c.moveTo(yol[i][0] - 5, yol[i][1] - 5); c.lineTo(yol[i][0] + 5, yol[i][1] + 5); c.lineWidth = 5; c.strokeStyle = kahve; c.stroke(); }
  c.save(); c.translate(150, 205); c.rotate(-.5);                                                                              // anahtar
  { const p = P.anahtar; if (p > 0) { c.globalAlpha = 1; _poliIlerle(c, Array.from({ length: 31 }, (_, i) => [Math.cos(i / 30 * Math.PI * 2) * 36, Math.sin(i / 30 * Math.PI * 2) * 36]), clamp(p * 2.2), 13, kahve);
    _poliIlerle(c, [[36, 0], [250, 0]], clamp(p * 2 - .5), 13, kahve); _poliIlerle(c, [[214, 0], [214, 40], [244, 40]], clamp(p * 3 - 1.7), 12, kahve); _poliIlerle(c, [[176, 0], [176, 28]], clamp(p * 3 - 1.9), 12, kahve); ell(c, 0, 0, 12, 12); c.globalAlpha = clamp(p * 2); c.fillStyle = kahve; c.fill(); c.globalAlpha = 1; } }
  c.restore();
  c.save(); c.translate(50, -214); const kp = P.kus;                                                                           // kara kuş
  if (kp > 0) { c.globalAlpha = clamp(kp * 1.6); c.scale(.85 + .15 * kp, .85 + .15 * kp); c.fillStyle = kahve;
    c.beginPath(); c.ellipse(0, 0, 64, 31, -.18, 0, 7); c.fill(); c.beginPath(); c.arc(58, -22, 24, 0, 7); c.fill(); c.beginPath(); c.moveTo(78, -26); c.lineTo(112, -17); c.lineTo(78, -9); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(-54, 6); c.lineTo(-136, 22); c.lineTo(-128, -4); c.lineTo(-136, -30); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(-6, -10); c.bezierCurveTo(-26, -90, -76, -118, -124, -112); c.bezierCurveTo(-96, -76, -64, -34, -34, 10); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(14, 26); c.lineTo(8, 56); c.moveTo(34, 24); c.lineTo(36, 54); c.lineWidth = 7; c.strokeStyle = kahve; c.stroke(); c.globalAlpha = 1; }
  c.restore();
  { const zp = P.kiz; if (zp > 0) { c.save(); c.translate(-60, 62); c.scale(1.12, 1.12);                                           // elinde kürek tutan kız
    ell(c, 0, -118, 27, 29); c.globalAlpha = clamp(zp * 4); c.fillStyle = kahve; c.fill();
    _poliIlerle(c, [[-27, -118], [-34, -70], [-30, -44]], clamp(zp * 4 - .6), 9, kahve); _poliIlerle(c, [[27, -118], [34, -70], [30, -44]], clamp(zp * 4 - .7), 9, kahve);
    c.globalAlpha = clamp(zp * 3 - .6); c.beginPath(); c.moveTo(0, -88); c.lineTo(-48, 34); c.lineTo(48, 34); c.closePath(); c.fill(); c.globalAlpha = 1;
    _poliIlerle(c, [[-18, 34], [-20, 112]], clamp(zp * 3 - 1.2), 11, kahve); _poliIlerle(c, [[18, 34], [20, 112]], clamp(zp * 3 - 1.3), 11, kahve);
    _poliIlerle(c, [[-30, -66], [-58, -8], [-30, 40]], clamp(zp * 3 - 1.4), 11, kahve);
    _poliIlerle(c, [[30, -66], [72, -34]], clamp(zp * 3 - 1.5), 11, kahve);
    _poliIlerle(c, [[72, -34], [112, 176]], clamp(zp * 2.4 - 1.3), 12, kahve);
    if (zp > .75) { c.globalAlpha = clamp((zp - .75) * 4); c.save(); c.translate(114, 190); c.rotate(.11); rr(c, -34, -4, 68, 80, 10); c.fillStyle = kahve; c.fill(); c.restore(); c.globalAlpha = 1; }
    c.restore(); } }
  c.restore(); c.restore();
  const hl = c.createLinearGradient(100, 200, 900, 1500); hl.addColorStop(0, 'rgba(255,225,170,.12)'); hl.addColorStop(.5, 'rgba(255,225,170,0)'); c.fillStyle = hl; c.fillRect(0, 0, W, H);      // lamba yansıması
  const vg = c.createRadialGradient(540, 900, 380, 540, 960, 1150); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, `rgba(0,0,0,${.72 + P.kapat * .25})`); c.fillStyle = vg; c.fillRect(0, 0, W, H);
  gren(c, Math.round(t * FPS), .05);
  c.restore();
}

// ---------- kamera/bileşim (değişmedi) ----------
// ---------- kamera / bileşim ----------
const KES = { yemek: 1290, mutfak: 1290, oda: undefined };
let _bg = null, _sm = null;
function sahneCiz(c, t, S, a, b) {
  const dur = b - a, u = clamp((t - a) / dur);
  let [cx, cy, z] = S.cam; const dz = S.itme === undefined ? .05 : S.itme; z *= 1 + dz * u; cx += (S.kay ? S.kay[0] : 0) * (u - .5); cy += (S.kay ? S.kay[1] : 0) * (u - .5);
  const sway = S.titre === undefined ? 1 : S.titre; cx += Math.sin(t * .62) * 2.2 * sway; cy += Math.cos(t * .83) * 1.8 * sway;
  cx = clamp(cx, 540 / z - 12, 1092 - 540 / z); cy = clamp(cy, 960 / z, 1920 - 960 / z);
  if (S.tam) { S.tam(c, t); return; }
  CAM_Z = z; const M = MEKAN[S.mk], o = S.o || {}, rot = Math.sin(t * .35) * .0016 * sway, KESV = S.kes !== undefined ? S.kes : KES[S.mk];
  const cam = (g) => { g.setTransform(1, 0, 0, 1, 0, 0); g.translate(540, 960); g.rotate(rot); g.scale(z, z); g.translate(-cx, -cy); };
  c.save(); c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
  if (S.dof) {                                                      // arka plan bulanık
    if (!_bg) { _bg = tuval(W, H); _sm = tuval(W / 6 | 0, H / 6 | 0); }
    const g = _bg.getContext('2d'); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); cam(g); M.far(g, t, o); if (!S.keskinOrta) M.mid(g, t, o); g.restore();
    const s2 = _sm.getContext('2d'); s2.setTransform(1, 0, 0, 1, 0, 0); s2.clearRect(0, 0, _sm.width, _sm.height); s2.filter = `blur(${S.dof * .9}px)`; s2.drawImage(_bg, 0, 0, _sm.width, _sm.height); s2.filter = 'none';
    c.setTransform(1, 0, 0, 1, 0, 0); c.imageSmoothingQuality = 'high'; c.drawImage(_sm, -W * .035, -H * .035, W * 1.07, H * 1.07);
    if (S.keskinOrta) { cam(c); M.mid(c, t, o); }
  } else { cam(c); M.far(c, t, o); M.mid(c, t, o); }
  cam(c);
  if (S.arka) S.arka(c, t);
  for (const ch of S.ch || []) {
    if (ch.ciz) { ch.ciz(c, t); continue; }
    karakterCiz(c, ch.k, ch.x, ch.y, ch.s, ch.st, ch.kes === undefined ? KESV : ch.kes);
    if (ch.kasik) kasik(c, ch.kasik.dunya[0], ch.kasik.dunya[1], ch.kasik.rot);
    if (ch.arac) ch.arac(c, t);
  }
  M.near(c, t, o);
  if (S.on) S.on(c, t);
  isikDunya(c, S.isik || S.grade, t, o);
  if (S.ekran) S.ekran(c, t);
  c.setTransform(1, 0, 0, 1, 0, 0);
  renkDerece(c, S.grade);
  if (S.grade === 'odaGece' && o.kapi > .05) { cam(c); kapiIsigi(c, o.kapi); if (S.sonra) S.sonra(c, t); }
  c.restore();
}
function kapiIsigi(c, ka) {                                        // koridor lambası: karartmadan sonra eklenir, parlak kalsın (komodin/saatin üstünü örtmez)
  const kw = lerp(250, 60, ka), x0 = 800 + kw, yA = 322, yB = 1030;
  c.save(); c.beginPath(); c.rect(x0, yA, 1080 - x0, yB - yA); c.clip();
  const g = c.createLinearGradient(x0, 0, 1080, 0); g.addColorStop(0, 'rgba(255,214,150,.97)'); g.addColorStop(1, 'rgba(255,238,200,1)'); c.fillStyle = g; c.fillRect(x0, yA, 1080 - x0, yB - yA);
  const tg = c.createLinearGradient(0, yA, 0, yB); tg.addColorStop(0, 'rgba(150,90,40,.5)'); tg.addColorStop(.45, 'rgba(150,90,40,0)'); tg.addColorStop(.85, 'rgba(150,90,40,0)'); tg.addColorStop(1, 'rgba(110,70,40,.55)'); c.fillStyle = tg; c.fillRect(x0, yA, 1080 - x0, yB - yA); c.restore();
  c.save(); c.globalCompositeOperation = 'screen';
  const r = c.createRadialGradient(990, 760, 20, 990, 760, 600); r.addColorStop(0, 'rgba(255,196,120,.34)'); r.addColorStop(1, 'rgba(255,196,120,0)'); c.fillStyle = r; c.fillRect(300, 200, 1000, 1500);
  c.beginPath(); c.moveTo(x0 - 120, 1198); c.lineTo(955, 1198); c.lineTo(955, 1700); c.lineTo(300, 1700); c.closePath(); const f = c.createLinearGradient(0, 1198, 0, 1700); f.addColorStop(0, 'rgba(255,196,120,.30)'); f.addColorStop(1, 'rgba(255,196,120,0)'); c.fillStyle = f; c.fill();
  c.restore();
}


// ---------- çekim listesi ----------
const SH = [];
function sh(a, b, mk, grade, f, opt = {}) { SH.push(Object.assign({ a, b, mk, grade, f }, opt)); }
const DEG = (a) => a * Math.PI / 180;
const MS = (kim, z = 2.9, dy = 36, dx = 0) => { const [hx, hy] = kafaMerkez(kim); return [hx + dx, hy + dy, z]; };
const CU = (kim, z = 3.5, dy = 30, dx = 0) => MS(kim, z, dy, dx);

// duvar saati: saniye ibresi "saat bile susardı" anında durur
const SAAT_DUR = () => T('L05.k7', .05);
function salonO(t, e = {}) {
  const tt = Math.min(t, SAAT_DUR()), fr = tt - Math.floor(tt), sn = Math.floor(tt) + smooth(fr / .09);
  return Object.assign({ zaman: 'aksam', lamba: true, fincan: [null, 'ters', 'ters'], buharGuc: 0, saat: [9, 40], saniye: sn, catlak: 0 }, e);
}
// üç kişilik masa; anne varsayılan olarak fincanı tutuyor
function salon3(t, ek = {}) {
  const A = ek.ANNE || {}, B = ek.BABA || {}, D = ek.DEFNE || {};
  const anne = anneFincanli(t, Object.assign({ kes: 1290 }, A), A.rot === undefined ? -.3 : A.rot, A.cx, A.cy);
  return [K('BABA', t, Object.assign({ el: elDinlen('BABA'), kes: 1290 }, B)), K('DEFNE', t, Object.assign({ el: elDinlen('DEFNE'), kes: 1290 }, D)), anne];
}
const BAK_CUP_A = (ag = 1) => Object.assign(bak('ANNE', 650, 1236, ag), { bakis: [0, 1], pitch: .55 });
const BAK_ANNE = (kim, ag = .9) => bak(kim, 670, 1090, ag), BAK_BABA = (kim, ag = .9) => bak(kim, 190, 1070, ag), BAK_DEFNE = (kim, ag = .9) => bak(kim, 430, 1090, ag), BAK_CUP = (kim, ag = .95) => bak(kim, 650, 1236, ag);

// ======= SAHNE 1: salon — kahve falı. İlk saniyeden konuşma: "Cemal... bu fincanda senin cenazeni gördüm." =======
// 1) Nermin fincana bakıyor, fısıldıyor
sh(0, T('L01.k3', -.05), 'yemek', 'aksam', (t, u) => ({
  cam: CU('ANNE', 3.3, 112, -4), o: salonO(t), ch: [anneFincanli(t, Object.assign({ kes: 1290 }, BAK_CUP_A(1), IF(t, [0, { kasEgim: .9, kasL: 4, kasR: 4, gulus: -.45, gozAcik: .95 }], [T('L01.k2'), { kasEgim: 1.1, kasL: 5, kasR: 5, gulus: -.55, gozAcik: 1 }])), -.3 - u * .06)]
}), { itme: .06, titre: .5 });
// 2) Cemal duyar — gülümsemesi yavaş yavaş silinir
sh(T('L01.k3', -.05), T('L02', -.05), 'yemek', 'aksam', (t, u) => ({
  cam: CU('BABA', 3.4, 40, 14), o: salonO(t), dof: 3,
  ch: [K('BABA', t, Object.assign({ el: elDinlen('BABA'), kes: 1290 }, BAK_ANNE('BABA'), IF(t, [T('L01.k3', -.2), 'kah'], [T('L01.k5'), 'hafif'], [T('L02', -.1), 'sasir'])))]
}), { itme: .06 });
// 3) geniş: üçü masada, Cemal gülüyor
sh(T('L02', -.05), T('L02.p1', -.03), 'yemek', 'aksam', (t, u) => ({
  cam: [540, 1010, 1.0], o: salonO(t),
  ch: salon3(t, { BABA: Object.assign({ gulus: .9, kasL: 3, kasR: 3 }, BAK_ANNE('BABA')), DEFNE: Object.assign({ gulus: -.1, kasEgim: .9, kasL: 3, kasR: 3 }, BAK_ANNE('DEFNE', .8)), ANNE: Object.assign({}, BAK_CUP('ANNE'), { gulus: -.05 }) })
}), { itme: .08 });
// 4) Cemal: "kahve içtim, zehir içmedim."
sh(T('L02.p1', -.03), T('L02.end', .3), 'yemek', 'aksam', (t, u) => ({
  cam: CU('BABA', 3.5, 36, 12), o: salonO(t), dof: 3,
  ch: [K('BABA', t, Object.assign({ el: elDinlen('BABA'), kes: 1290 }, BAK_ANNE('BABA', .8), EX.kah))]
}), { itme: .05 });
// 5) Defne iç ses: "Annem yirmi yıldır kahve falına bakardı."
sh(T('L02.end', .3), T('L03.p2', -.05), 'yemek', 'aksam', (t, u) => ({
  cam: CU('DEFNE', 3.5, 34, 8), o: salonO(t), dof: 3,
  ch: [K('DEFNE', t, Object.assign({ el: elDinlen('DEFNE'), kes: 1290 }, BAK_ANNE('DEFNE', .8), IF(t, [T('L02.end'), 'endise'], [T('L03.k3'), 'dusun'])))]
}), { itme: .06 });
// 6) "Bir kere bile yanılmamıştı." — Nermin sakin, emin
sh(T('L03.p2', -.05), T('L03.end', .5), 'yemek', 'aksam', (t, u) => ({
  cam: MS('ANNE', 2.9, 72, -22), o: salonO(t), dof: 2,
  ch: [anneFincanli(t, Object.assign({ kes: 1290, konus: false }, BAK_CUP('ANNE', .9), { gulus: .05, kasL: 1, kasR: 1 }), -.28)]
}), { itme: .05 });
// 7) "Dayımın ölümünü bilmişti." — duvardaki portre
sh(T('L04', -.05), T('L04.p1', -.03), 'yemek', 'aksam', (t, u) => ({ cam: [190, 658, 4.2], o: salonO(t), ch: [] }), { itme: .05, titre: .3 });
// 8) "Selma teyzenin boşanmasını da." — çiftin fotoğrafı çatlıyor
sh(T('L04.p1', -.03), T('L04.p2', -.03), 'yemek', 'aksam', (t, u) => ({ cam: [187, 783, 7.4], o: salonO(t, { catlak: clamp((t - T('L04.p1', .25)) / 1.3) }), ch: [] }), { itme: .03, titre: .2 });
// 9) "Benim sınav sonucumu bile." — Defne
sh(T('L04.p2', -.03), T('L05', -.05), 'yemek', 'aksam', (t, u) => ({
  cam: CU('DEFNE', 3.6, 30, 6), o: salonO(t), dof: 3,
  ch: [K('DEFNE', t, Object.assign({ el: elDinlen('DEFNE'), kes: 1290 }, BAK_ANNE('DEFNE', .7), IF(t, [T('L04.p2'), 'g'], [T('L04.end'), 'endise'])))]
}), { itme: .06 });
// 10) "Annem fincana bakmaya başlayınca" — Nermin fincana dalıyor
sh(T('L05', -.05), T('L05.p1', -.05), 'yemek', 'aksam', (t, u) => ({
  cam: CU('ANNE', 3.7, 108, -8), o: salonO(t), dof: 0,
  ch: [anneFincanli(t, Object.assign({ kes: 1290, konus: false }, BAK_CUP('ANNE', 1), { gulus: -.05, kasL: 2, kasR: 2, gozAcik: .9 }), -.34 - u * .04)]
}), { itme: .07 });
// 11) "evde saat bile susardı." — duvar saati, saniye ibresi durur
sh(T('L05.p1', -.05), T('L06', -.15), 'yemek', 'aksam', (t, u) => ({ cam: [420, 640, 5.2], o: salonO(t), ch: [] }), { itme: .02, titre: 0 });
// 12) Cemal: "Peki, bakalım. Başka ne görmüşsün?"
sh(T('L06', -.15), T('L06.end', .5), 'yemek', 'aksam', (t, u) => ({
  cam: CU('BABA', 3.4, 38, 8), o: salonO(t), dof: 3,
  ch: [K('BABA', t, Object.assign({ el: elDinlen('BABA'), kes: 1290 }, BAK_ANNE('BABA', .9), { gulus: .55, kasL: 2, kasR: 2 }))]
}), { itme: .05 });
// 13) Nermin: "Bir yol. Bir anahtar. Bir de kara kuş." — fincanın içi
sh(T('L07', -.12), T('L07.end', .55), 'yemek', 'aksam', (t, u) => ({
  cam: [540, 960, 1], tam: (c, tt) => fincanIci(c, tt, { yol: clamp((tt - T('L07.p0', .08)) / .85), anahtar: clamp((tt - T('L07.p1', .05)) / .9), kus: clamp((tt - T('L07.p2', .05)) / .7), zoom: 1 + .06 * clamp((tt - T('L07', -.12)) / 3.5) }), ch: [], titre: 0
}), { itme: 0 });
// 14) Cemal güler: "Yol, anahtar, kuş."
sh(T('L07.end', .55), T('L08.p1', -.05), 'yemek', 'aksam', (t, u) => ({
  cam: CU('BABA', 3.5, 36, 10), o: salonO(t), dof: 3,
  ch: [K('BABA', t, Object.assign({ el: elDinlen('BABA'), kes: 1290 }, BAK_ANNE('BABA', .85), { gulus: .85, kasL: 3, kasR: 3 }))]
}), { itme: .05 });
// 15) "Tam bir felaket tablosu." + Defne'nin tedirginliği
sh(T('L08.p1', -.05), T('L09', -.1), 'yemek', 'aksam', (t, u) => ({
  cam: [550, 1120, 2.1], o: salonO(t), dof: 0,
  ch: salon3(t, { DEFNE: Object.assign({ gulus: -.2 }, BAK_ANNE('DEFNE', .9), IF(t, [T('L08.p1'), 'endise'], [T('L08.end'), 'korku'])), ANNE: Object.assign({ konus: false }, BAK_CUP('ANNE'), { gulus: -.1 }) }).filter(ch => ch.k !== 'BABA')
}), { itme: .06 });
// 16) Nermin: "Pazar sabahına kadar, Cemal."
sh(T('L09', -.1), T('L09.p1', -.05), 'yemek', 'aksam', (t, u) => ({
  cam: CU('ANNE', 3.5, 70, -6), o: salonO(t), dof: 3,
  ch: [anneFincanli(t, Object.assign({ kes: 1290 }, BAK_BABA('ANNE', .9), { gulus: -.15, kasEgim: .6, kasL: 2, kasR: 2 }), -.2)]
}), { itme: .05 });
// 17) "Fincan daha fazlasını göstermiyor."
sh(T('L09.p1', -.05), T('L10', -.1), 'yemek', 'aksam', (t, u) => ({
  cam: MS('ANNE', 2.7, 90, -18), o: salonO(t), dof: 2,
  ch: [anneFincanli(t, Object.assign({ kes: 1290 }, BAK_CUP('ANNE', .95), { gulus: -.2, kasEgim: .8, kasL: 3, kasR: 3 }), -.3)]
}), { itme: .05 });
// 18) Defne: "Anne, şaka yapıyorsun, değil mi?"
sh(T('L10', -.1), T('L10.end', .35), 'yemek', 'aksam', (t, u) => ({
  cam: CU('DEFNE', 3.5, 32, 8), o: salonO(t), dof: 3,
  ch: [K('DEFNE', t, Object.assign({ el: elDinlen('DEFNE'), kes: 1290 }, BAK_ANNE('DEFNE', .95), { kasEgim: 1.1, kasL: 5, kasR: 5, gulus: .1 }))]
}), { itme: .05 });
// 19) Nermin: "Yirmi yıldır şaka yaptığımı gördün mü?"
sh(T('L10.end', .35), T('L11.end', .3), 'yemek', 'aksam', (t, u) => ({
  cam: CU('ANNE', 3.6, 66, -4), o: salonO(t), dof: 3,
  ch: [anneFincanli(t, Object.assign({ kes: 1290 }, BAK_DEFNE('ANNE', .95), { gulus: -.2, kasEgim: -.4, kasL: 0, kasR: 0 }), -.15)]
}), { itme: .06 });
// 20) Defne iç ses: "Görmemiştim."
sh(T('L11.end', .3), T('L13', -.1), 'yemek', 'aksam', (t, u) => ({
  cam: CU('DEFNE', 3.9, 26, 6), o: salonO(t), dof: 3.5,
  ch: [K('DEFNE', t, Object.assign({ el: elDinlen('DEFNE'), kes: 1290, konus: false }, bak('DEFNE', 430, 1300, .6), IF(t, [T('L12', -.2), 'endise'], [T('L12.end'), 'uzgunE'])))]
}), { itme: .06 });
// 21) Defne uzanıp fincana dokunmaya çalışır
sh(T('L13', -.1), T('L14', -.05), 'yemek', 'aksam', (t, u) => {
  const g = smooth((t - T('L13.k0', .15)) / .95), X = lerp(535, 606, g), Y = lerp(1376, 1238, g);
  return {
    cam: [560, 1165, 2.2], o: salonO(t), dof: 0,
    ch: [K('DEFNE', t, Object.assign({ el: { L: YH('DEFNE', 325, KAMERA_BAS + 24), R: YH('DEFNE', X, Y) }, kes: 1290 }, BAK_CUP('DEFNE', .9), { gulus: -.1, kasEgim: .7, kasL: 3, kasR: 3 })),
      anneFincanli(t, Object.assign({ kes: 1290, konus: false }, bak('ANNE', 500, 1200, .9), { gulus: -.1, kasEgim: .6, kasL: 2, kasR: 2 }), -.25)]
  };
}, { itme: .07 });
// 22) Nermin: "Dokunma!" — fincanı göğsüne çeker
sh(T('L14', -.05), T('L14.end', .4), 'yemek', 'aksam', (t, u) => ({
  cam: CU('ANNE', 3.4, 70, -4), o: salonO(t), dof: 3,
  ch: [anneFincanli(t, Object.assign({ kes: 1290 }, BAK_DEFNE('ANNE', 1), EX.sert, { yaw: -.2 }), -.05, lerp(660, 690, smooth(u * 4)), lerp(1240, 1262, smooth(u * 4)))]
}), { itme: .03 });
