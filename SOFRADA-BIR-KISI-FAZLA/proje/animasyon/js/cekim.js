// Çekim listesi + kamera + sahne bileşimi. Durumsuz: her şey t'den hesaplanır.

// ---------- oturma düzeni ----------
const KOLT = { ALPER: [190, 1150, .66], ELA: [430, 1185, .63], SEVIL: [670, 1150, .66] };
const KAMERA_BAS = 1352;                                          // masa üstü tabak hizası

function YH(kim, X, Y, yer) { const [x, y, s] = yer || KOLT[kim]; return [(X - x) / s, (Y - y) / s]; }   // dünya → karakter yerel
function kafaMerkez(kim, yer) { const [x, y, s] = yer || KOLT[kim], P = KP[kim]; return [x, y - (P.neck + P.hh / 2) * s]; }
function bak(kim, X, Y, ag = 1, yer) {
  const [hx, hy] = kafaMerkez(kim, yer), gx = clamp((X - hx) / 240, -1, 1), gy = clamp((Y - hy) / 240, -1, 1);
  return { bakis: [gx * ag, gy * .8 * ag], yaw: gx * .9 * ag, pitch: gy * .5 * ag };
}
function elDunya(kim, el, yer) { const [x, y, s] = yer || KOLT[kim]; return [x + el[0] * s, y + el[1] * s]; }

// ---------- ifadeler ----------
const EX = {
  n: { gulus: .15 }, hafif: { gulus: .38, kasL: 1, kasR: 1 }, g: { gulus: .7, kasL: 2, kasR: 2 },
  endise: { kasEgim: 1.1, kasL: 5, kasR: 5, gulus: -.25 }, korku: { kasEgim: 1.5, kasL: 9, kasR: 9, gozAcik: 1.3, gulus: -.6 },
  uzgunE: { kasEgim: 1, kasL: 3, kasR: 3, gulus: -.5 }, sert: { kasEgim: -1.1, kasL: -3, kasR: -3, gulus: -.5 }, uzgun: { kasEgim: 1, kasL: 3, kasR: 3, gulus: -.55, yas: .3 },
  sahte: { gulus: .85, kasL: 1, kasR: 1, gozAcik: .93 }, kusku: { kasL: -2, kasR: 8, gulus: -.1 }, soguk: { gulus: -.15, gozAcik: .92 },
  bos: { gulus: -.05, gozAcik: .85 }
};
function ifadeKar(a, b, u) { const o = {}; u = smooth(u); for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) { const x = a[k] === undefined ? (k === 'gozAcik' ? 1 : 0) : a[k], y = b[k] === undefined ? (k === 'gozAcik' ? 1 : 0) : b[k]; o[k] = lerp(x, y, u); } return o; }
const IF = (t, ...anah) => { const keys = anah.map(a => a[0]); let i = 0; while (i < keys.length - 1 && t > keys[i + 1]) i++; if (i >= keys.length - 1) return EX[anah[anah.length - 1][1]] || anah[anah.length - 1][1]; const A = EX[anah[i][1]] || anah[i][1], B = EX[anah[i + 1][1]] || anah[i + 1][1]; return ifadeKar(A, B, (t - keys[i]) / (keys[i + 1] - keys[i])); };

// ---------- yemek durumu (tabaklardaki miktar zamanla azalır) ----------
function yemekMiktar(t) {
  const u = clamp((t - 19.5) / 54);                                // 19.5 → 73.5
  const k = t < T('L17.k4') ? 1 : lerp(1, .12, smooth((t - T('L17.k4')) / (T('L17.end') - T('L17.k4'))));
  return [lerp(1, .32, u), lerp(1, .78, u * u), lerp(1, .5, u), k];
}
const sandalye4 = t => t < T('L18.k0', .2) ? 0 : t < T('L18.k0', 1.4) ? easeIO((t - T('L18.k0', .2)) / 1.2) * .55 : .55 + .0 * t;

function yemekO(t, e = {}) {
  const m = yemekMiktar(t);
  const tb = [m[0], m[1], m[2], t < T('L01.k7') ? null : m[3]];
  return Object.assign({ zaman: 'aksam', lamba: true, tabak: tb, buhar: [1, 1, 1, 1].map((v, i) => 1 - clamp((t - 24) / 50) * .65), sandalye4: sandalye4(t), saat: [7, 15], bardak: true }, e);
}

// ---------- karakter yardımcıları ----------
function K(kim, t, e = {}, yer) { const y = yer || KOLT[kim]; return { k: kim, x: y[0], y: y[1], s: y[2], st: kisiDurum(kim, t, e), kes: e.kes, yer: y }; }
const elDinlen = (kim, dx = 105, dy = KAMERA_BAS + 24) => { const x = KOLT[kim][0]; return { L: YH(kim, x - dx, dy), R: YH(kim, x + dx, dy) }; };
function yemeEl(kim, t, ph = 0, per = 3.1, aktif = 1) {                // sağ el kaşıkla tabaktan ağza
  const [x] = KOLT[kim], u = (t / per + ph) % 1, g = u < .15 ? 0 : u < .5 ? easeIO((u - .15) / .35) : u < .66 ? 1 : 1 - easeIO((u - .66) / .3);
  const [hx, hy] = kafaMerkez(kim), tab = [x + 24, KAMERA_BAS - 6], ag = [x + 10, hy + 86];
  const X = lerp(tab[0], ag[0], g * aktif), Y = lerp(tab[1], ag[1], g * aktif);
  return { R: YH(kim, X, Y), dunya: [X, Y], rot: lerp(-.25, -.95, g * aktif) };
}
function masa3(t, ek = {}) {
  const out = [];
  for (const kim of ['ALPER', 'ELA', 'SEVIL']) {
    const e = Object.assign({ el: elDinlen(kim) }, ek[kim] || {});
    if (e.ye) { const y = yemeEl(kim, t, e.ye[0], e.ye[1] || 3.1); e.el = { L: e.el.L, R: y.R }; e.kasik = y; }
    out.push(Object.assign(K(kim, t, e), { kasik: e.kasik }));
  }
  return out;
}

// ---------- çizim ögeleri ----------
function kasik(c, X, Y, rot, s = 1) {
  c.save(); c.translate(X, Y); c.rotate(rot); c.scale(s, s);
  c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 78); c.lineWidth = 9; c.strokeStyle = OUT; c.lineCap = 'round'; c.stroke(); c.lineWidth = 5; c.strokeStyle = '#d3d7dc'; c.stroke();
  ell(c, 0, -10, 15, 21); fillStroke(c, '#dfe3e8', EW() * .9); ell(c, 0, -4, 8, 11); c.fillStyle = '#9f4426'; c.fill();
  c.restore();
}
function kepce(c, X, Y, rot, s = 1) {
  c.save(); c.translate(X, Y); c.rotate(rot); c.scale(s, s);
  c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 120); c.lineWidth = 11; c.strokeStyle = OUT; c.lineCap = 'round'; c.stroke(); c.lineWidth = 6; c.strokeStyle = '#d3d7dc'; c.stroke();
  c.beginPath(); c.arc(0, -4, 24, 0, Math.PI); c.closePath(); fillStroke(c, '#dfe3e8', EW() * .9);
  c.restore();
}
function tabakEl(c, x, y, rot = 0, n = 1) {                        // elde taşınan / üst üste tabak
  c.save(); c.translate(x, y); c.rotate(rot);
  for (let i = 0; i < n; i++) { const yy = -i * 9; ell(c, 0, yy + 5, 100, 24); c.fillStyle = 'rgba(0,0,0,.18)'; c.fill(); ell(c, 0, yy, 100, 26); fillStroke(c, '#f8f3e8', EW() * 1.1); ell(c, 0, yy + 1, 70, 17); fillStroke(c, '#ebe4d3', EW() * .6); }
  c.restore();
}
function kameraCihaz(c, x, y, t, led = true) {
  c.save(); c.translate(x, y);
  rr(c, -26, -4, 52, 22, 5); fillStroke(c, '#d9dbe0', EW() * .9); rr(c, -22, -26, 44, 30, 9); fillStroke(c, '#eceef2', EW() * .9);
  ell(c, 0, -10, 11, 11); fillStroke(c, '#202228', EW() * .7); ell(c, -3, -13, 3, 3); c.fillStyle = 'rgba(255,255,255,.8)'; c.fill();
  if (led) { const a = .5 + .5 * Math.sin(t * 5); ell(c, 15, -20, 3.4, 3.4); c.fillStyle = `rgba(255,${60 + a * 40|0},60,${.55 + a * .45})`; c.fill(); const g = c.createRadialGradient(15, -20, 1, 15, -20, 30); g.addColorStop(0, `rgba(255,70,50,${.55 * a})`); g.addColorStop(1, 'rgba(255,70,50,0)'); c.fillStyle = g; c.fillRect(-20, -55, 80, 70); }
  c.restore();
}
function sandalyeSilueti(c, kim, t, a) {                          // dördüncü sandalyedeki karanlık gölge
  if (a <= 0) return; const [cx, cy] = [908, 1225 - .55 * 70 + 6]; c.save(); c.globalAlpha = a * .8; c.filter = 'brightness(0)';
  const st = kisiDurum('ELA', t, { konus: false, el: { L: [-60, 190], R: [60, 190] }, gozAcik: 1 }); karakterCiz(c, 'ELA', cx - 6, cy + 3, .52, st, 1290); c.filter = 'none'; c.restore();
}
function digitalSaat(c, x, y, w, h, txt, t) {
  rr(c, x, y, w, h, 14); fillStroke(c, '#1d1e23', EW() * 1.2); rr(c, x + 14, y + 14, w - 28, h - 28, 8); c.fillStyle = '#0d0405'; c.fill();
  c.font = `700 ${h * .5}px "JetBrains Mono", monospace`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#ff4a3b'; c.shadowColor = '#ff4a3b'; c.shadowBlur = 22; c.fillText(txt, x + w / 2, y + h / 2 + 3); c.shadowBlur = 0;
  c.textAlign = 'left';
}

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

// ======= SAHNE 1: açılış — ilk 3 saniyede kanca: "Üç kişiydik. Ama annem hep dört tabak koyardı." =======
// 1) "Üç kişiydik." — masada üç kişi (siyahtan çok kısa açılır, doğrudan sahneye düşer)
sh(0, T('L01.k2', -.05), 'yemek', 'aksam', (t, u) => ({
  cam: [540, 1010, 1.0], o: yemekO(t, { tabak: [1, 1, 1, null] }),
  ch: masa3(t, { ALPER: Object.assign({ gulus: .3 }, bak('ALPER', 300, 1340, .8)), ELA: Object.assign({ gulus: .15 }, bak('ELA', 430, 1330, .9)), SEVIL: Object.assign({ gulus: .3 }, bak('SEVIL', 560, 1340, .8)) })
}), { itme: .1 });
// 2) "Ama annem hep" — yalnız gövdesi, başı kadrajda olmayan anne
sh(T('L01.k2', -.05), T('L01.k5', -.1), 'yemek', 'aksam', (t, u) => ({
  cam: [650, 1470, 3.0], o: yemekO(t), dof: 0,
  ch: [K('SEVIL', t, { konus: false, el: { L: YH('SEVIL', 560, 1385), R: YH('SEVIL', 668 + Math.sin(t * 1.6) * 16, 1300 - 24 * Math.max(0, Math.sin(t * 1.6))) } })],
  on: (c) => { const [hx, hy] = elDunya('SEVIL', YH('SEVIL', 668 + Math.sin(t * 1.6) * 16, 1300 - 24 * Math.max(0, Math.sin(t * 1.6)))); kepce(c, hx, hy - 6, 3.0, 1); }
}), { itme: .06 });
// 3) "dört tabak koyardı" — dördüncü tabak yerine oturur (vurgu)
sh(T('L01.k5', -.1), T('L03', -.15), 'yemek', 'aksam', (t, u) => {
  const g = easeIO(clamp((t - T('L01.k5', .05)) / (T('L01.k7', -.1) - T('L01.k5', .05))));
  const X = lerp(760, 910, g), Y = lerp(1290, KAMERA_BAS, g) - Math.sin(g * Math.PI) * 38;
  return {
    cam: [820, 1440, 3.1], o: yemekO(t), dof: 0, ch: [K('SEVIL', t, { konus: false, el: { L: YH('SEVIL', 560, 1385), R: YH('SEVIL', X - 30, Y - 28) } })],
    on: (c) => { if (g < 1) tabakEl(c, X, Y + 4, 0, 1); }
  };
}, { itme: .08 });
// 4) "Annem, babam, bir de ben" — fotoğrafta sırayla (anne, baba, Ela'nın çizimi) kayar
sh(T('L03', -.15), T('L05.k0', -.05), 'yemek', 'aksam', (t, u) => {
  const x = trk(t, [[T('L03.k0', -.3), 190], [T('L03.k1', -.35), 190], [T('L03.k1', .05), 136], [T('L03.k2', -.35), 136], [T('L03.k2', .05), 236]]);
  const y = trk(t, [[T('L03.k0', -.3), 300], [T('L03.k2', -.35), 292], [T('L03.k2', .05), 322]]);
  return { cam: [x, y, 5.0], o: yemekO(t), ch: [], itme: .0 };
}, { itme: .0, titre: .3 });
// 5) "Dördüncüsünü hep en sona, boş sandalyenin önüne" — boş sandalye
sh(T('L05.k0', -.05), T('L06', -.3), 'yemek', 'aksam', (t, u) => ({
  cam: [930, 1235, 3.0], o: yemekO(t), dof: 2.5, keskinOrta: true,
  ch: [K('SEVIL', t, { konus: false, el: { L: YH('SEVIL', 560, 1385), R: YH('SEVIL', 700, 1400) } })]
}), { itme: .06 });
// 6) Sevil: "Hadi gelin bakalım, yemek hazır!"
sh(T('L06', -.3), T('L06.end', .55), 'yemek', 'aksam', (t, u) => ({
  cam: CU('SEVIL', 3.4, 28, 8), dof: 3,
  o: yemekO(t), ch: [K('SEVIL', t, Object.assign({ el: elDinlen('SEVIL') }, bak('SEVIL', 560, 1050, .9), EX.g, { gulus: .8, kes: 1290 }))]
}), { itme: .05 });

// ======= SAHNE 2: sofra =======
// 7) geniş: üçü masada
sh(T('L06.end', .55), T('L07.end', .3), 'yemek', 'aksam', (t, u) => ({
  cam: [540, 1000, 1.0], o: yemekO(t),
  ch: masa3(t, { ALPER: Object.assign({ gulus: .6, kasL: 3, kasR: 3 }, bak('ALPER', 300, 1340, .8)), ELA: Object.assign({ gulus: .4 }, bak('ELA', 430, 1340, .8)), SEVIL: Object.assign({ gulus: .55 }, bak('SEVIL', 430, 1050, .8)) })
}), { itme: .1 });
// 8) Sevil "Senin sevdiğin kuru fasulye var"
sh(T('L07.end', .3), T('L08.end', .15), 'yemek', 'aksam', (t, u) => {
  const g = Math.sin((t - T('L08')) * 2.2) * .5 + .5, X = 620 + g * 40, Y = 1290 - g * 60;
  return {
    cam: MS('SEVIL', 2.5, 60, -30), dof: 2.5, o: yemekO(t),
    ch: [K('SEVIL', t, Object.assign({ el: { L: YH('SEVIL', 560, 1385), R: YH('SEVIL', X, Y) } }, bak('SEVIL', 190, 1100, .85), { gulus: .75 }, { kes: 1290 })),
    K('ALPER', t, Object.assign({ el: elDinlen('ALPER') }, bak('ALPER', 670, 1100, .9), { gulus: .6 }))]
      .map(ch => { if (ch.k === 'SEVIL') { const [hx, hy] = elDunya('SEVIL', YH('SEVIL', X, Y)); ch.arac = (c) => kepce(c, hx, hy - 4, DEG(70), 1); } return ch; })
  };
}, { itme: .05 });
// 9) Alper "Sağ ol hayatım"
sh(T('L08.end', .15), T('L09.end', .35), 'yemek', 'aksam', (t, u) => ({
  cam: CU('ALPER', 3.3, 36, 12), dof: 3, o: yemekO(t),
  ch: [K('ALPER', t, Object.assign({ el: elDinlen('ALPER') }, bak('ALPER', 670, 1090, .8), EX.g, { gulus: .7 }))]
}), { itme: .05 });
// 10) Alper "Sevil... bu dördüncü tabak kimin için?" — önce Alper, sonra tabağa
sh(T('L09.end', .35), T('L10.k2', -.1), 'yemek', 'aksam', (t, u) => ({
  cam: MS('ALPER', 3.0, 40, 6), dof: 3, o: yemekO(t),
  ch: [K('ALPER', t, Object.assign({ el: elDinlen('ALPER') }, bak('ALPER', 670, 1100, .85), IF(t, [T('L10', -.2), 'hafif'], [T('L10.k1'), { kasEgim: .5, kasL: 3, kasR: 3, gulus: -.1 }])))]
}), { itme: .05 });
sh(T('L10.k2', -.1), T('L10.end', .25), 'yemek', 'aksam', (t, u) => ({
  cam: [945, 1260, 2.8], o: yemekO(t), dof: 2, keskinOrta: true,
  ch: [K('SEVIL', t, Object.assign({ el: elDinlen('SEVIL') }, { gulus: .1 }))]
}), { itme: .05 });
// 11) Sevil "Yanlışlıkla koymuşum. Kalsın, ne olacak?"
sh(T('L10.end', .25), T('L11.end', .45), 'yemek', 'aksam', (t, u) => ({
  cam: CU('SEVIL', 3.4, 30, 0), dof: 3, o: yemekO(t),
  ch: [K('SEVIL', t, Object.assign({ el: elDinlen('SEVIL'), kes: 1290 }, bak('SEVIL', 190, 1090, .6), IF(t, [T('L10.end'), 'soguk'], [T('L11', .1), 'sahte'], [T('L11.end'), 'sahte'])))]
}), { itme: .05 });
// 12) Alper iç ses "Bu hafta üçüncü kez"
sh(T('L11.end', .45), T('L13', -.1), 'yemek', 'aksam', (t, u) => ({
  cam: CU('ALPER', 3.7, 28, 6), dof: 3, o: yemekO(t),
  ch: [K('ALPER', t, Object.assign({ el: elDinlen('ALPER'), konus: false }, bak('ALPER', 670, 1100, 1), IF(t, [T('L12', -.3), 'n'], [T('L12.k2'), 'endise'])))]
}), { itme: .05 });
// 13) Sevil: tamamen sakin, dalgın değil
sh(T('L13', -.1), T('L13.k4', -.2), 'yemek', 'aksam', (t, u) => ({
  cam: MS('SEVIL', 2.6, 60, -20), o: yemekO(t), dof: 2,
  ch: [K('SEVIL', t, Object.assign({ konus: false, ye: [.1, 3.3], kes: 1290 }, { gulus: .12 }, bak('SEVIL', 600, 1380, .8)))]
}), { itme: .05 });
sh(T('L13.k4', -.2), T('L14', -.1), 'yemek', 'aksam', (t, u) => ({
  cam: CU('ALPER', 3.9, 22, 8), dof: 3.5, o: yemekO(t),
  ch: [K('ALPER', t, Object.assign({ el: elDinlen('ALPER'), konus: false }, bak('ALPER', 670, 1100, 1), { kasEgim: .6, kasL: 4, kasR: 4, gulus: -.25 }))]
}), { itme: .06 });
// 14) Alper Ela'ya: "Ela, kuzum, ..."
sh(T('L14', -.1), T('L14.k4', -.1), 'yemek', 'aksam', (t, u) => ({
  cam: [310, 1090, 2.0], o: yemekO(t), dof: 2,
  ch: masa3(t, { ALPER: Object.assign({ gulus: .45 }, bak('ALPER', 430, 1110, .9)), ELA: Object.assign({}, bak('ELA', 190, 1070, .6), { gulus: .1 }) }).filter(ch => ch.k !== 'SEVIL')
}), { itme: .05 });
sh(T('L14.k4', -.1), T('L15', -.05), 'yemek', 'aksam', (t, u) => ({
  cam: CU('ELA', 3.5, 28), dof: 3, o: yemekO(t),
  ch: [K('ELA', t, Object.assign({ el: elDinlen('ELA'), konus: false }, bak('ELA', 905, 1250, .85), IF(t, [T('L14.k4'), 'n'], [T('L14.end'), 'endise'])))]
}), { itme: .05 });
// 15) Ela iç ses "Bilmiyordum. Ama biliyordum."
sh(T('L15', -.05), T('L15.k2', -.1), 'yemek', 'aksam', (t, u) => ({
  cam: CU('ELA', 3.9, 22), dof: 3, o: yemekO(t),
  ch: [K('ELA', t, Object.assign({ el: elDinlen('ELA'), konus: false }, bak('ELA', 905, 1250, .5), EX.endise))]
}), { itme: .06 });
sh(T('L15.k2', -.1), T('L16', -.2), 'yemek', 'aksam', (t, u) => ({
  cam: [940, 1255, 3.0], o: yemekO(t), dof: 2.5, keskinOrta: true, ch: []
}), { itme: .06 });
// 16) Sevil "Çocuğu karıştırma, Alper."
sh(T('L16', -.2), T('L16.end', .45), 'yemek', 'aksam', (t, u) => ({
  cam: CU('SEVIL', 3.5, 28, 0), dof: 3, o: yemekO(t),
  ch: [K('SEVIL', t, Object.assign({ el: elDinlen('SEVIL'), kes: 1290 }, bak('SEVIL', 190, 1090, .55), IF(t, [T('L16'), 'soguk'], [T('L16.end'), 'sert'])))]
}), { itme: .06 });
// 17) Ela iç ses: yemek azalıyor
sh(T('L16.end', .45), T('L17.k4', -.15), 'yemek', 'aksam', (t, u) => ({
  cam: MS('SEVIL', 2.5, 56, -30), o: yemekO(t), dof: 2,
  ch: [K('SEVIL', t, Object.assign({ konus: false, ye: [.3, 2.9], kes: 1290 }, { gulus: .1 }, bak('SEVIL', 640, 1370, .8)))]
}), { itme: .05 });
sh(T('L17.k4', -.15), T('L18', -.05), 'yemek', 'aksam', (t, u) => ({
  cam: [930, 1330, 3.2], o: yemekO(t), dof: 2, keskinOrta: true, ch: []
}), { itme: .05 });
// 18) Çatal kendiliğinden kalkar
const catalHal = t => { const k = T('L18.k2', -.4), j = T('L18.k4', .5); return clamp(easeOut((t - k) / .9)) * (1 - clamp(easeIn((t - j) / .6))); };
sh(T('L18', -.05), T('L18.k4', -.2), 'yemek', 'aksam', (t, u) => {
  const g = catalHal(t); const o = yemekO(t, { cat: { x: 1010 - g * 2, y: 1345 - g * 120, rot: lerp(-1.1, -.25, g) + Math.sin(t * 22) * .01 * g } });
  return { cam: [945, 1300, 3.0], o, dof: 2, keskinOrta: true, ch: [] };
}, { itme: .04 });
sh(T('L18.k4', -.2), T('L19', -.05), 'yemek', 'aksam', (t, u) => {
  const g = catalHal(t); const o = yemekO(t, { cat: { x: 1010, y: 1345 - g * 120 - 10, rot: lerp(-1.1, -.25, g) } });
  return {
    cam: [690, 1215, 1.65], o, dof: 0,
    ch: masa3(t, { ALPER: Object.assign({ ye: [.5, 3.4], gulus: .1 }, bak('ALPER', 300, 1350, .8)), ELA: Object.assign({ gulus: -.05 }, bak('ELA', 430, 1340, .8)), SEVIL: Object.assign({ ye: [.2, 3.0], gulus: .05 }, bak('SEVIL', 640, 1360, .8)) })
  };
}, { itme: .05 });
// 19) Ela "Sormak istedim. Ama annem bana bakmadan konuştu."
sh(T('L19', -.05), T('L19.k2', .05), 'yemek', 'aksam', (t, u) => ({
  cam: CU('ELA', 3.6, 24), dof: 3, o: yemekO(t),
  ch: [K('ELA', t, Object.assign({ el: elDinlen('ELA'), konus: false }, bak('ELA', 670, 1100, .8), IF(t, [T('L19'), 'endise'], [T('L19.k2'), 'uzgunE'])))]
}), { itme: .05 });
sh(T('L19.k2', .05), T('L20.end', .15), 'yemek', 'aksam', (t, u) => ({
  cam: [550, 1130, 2.1], o: yemekO(t), dof: 0,
  ch: masa3(t, { ALPER: { ye: [.5, 3.4], gulus: .1 }, ELA: Object.assign({ gulus: -.2, kasEgim: .8, kasL: 3, kasR: 3 }, bak('ELA', 670, 1100, .9)), SEVIL: Object.assign({ gulus: -.1 }, bak('SEVIL', 670, 1340, .7), { kes: 1290 }) }).filter(ch => ch.k !== 'ALPER')
}), { itme: .05 });
// 20) Sevil iç ses
sh(T('L20.end', .15), T('L22.k0', 1.3), 'yemek', 'aksam', (t, u) => ({
  cam: CU('SEVIL', 3.9, 24, 0), dof: 3.5, o: yemekO(t),
  ch: [K('SEVIL', t, Object.assign({ el: elDinlen('SEVIL'), konus: false, kes: 1290 }, bak('SEVIL', 670, 1360, .7), IF(t, [T('L21', -.2), 'bos'], [T('L21.end'), 'uzgun'], [T('L22.k3'), { kasEgim: 1.1, kasL: 4, kasR: 4, gulus: -.5, yas: .7 }])))]
}), { itme: .06 });
// 21) boş sandalye
sh(T('L22.k0', 1.3), T('L22.end', .95), 'yemek', 'aksam', (t, u) => ({
  cam: [930, 1230, 2.8], o: yemekO(t), dof: 2.5, keskinOrta: true, ch: []
}), { itme: .06, fo: .5 });
