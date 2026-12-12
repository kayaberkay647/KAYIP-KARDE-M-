// KEDİ İNSANI — çekimler, son işlem, altyazı, kare çizimi (cizgi.js'ten sonra yüklenir)
/* global ZAMAN, LOGO */
const CK = {};
const KY = 1640, SB = 0.95;
const KOL = {
  bel: [{ h: [-205, -410] }, { h: [205, -410] }],
  gogus: [{ h: [-60, -520] }, { h: [60, -520] }],
  dua: [{ h: [-24, -600] }, { h: [24, -600] }],
  capraz: [{ h: [70, -470] }, { h: [-70, -450] }],
  yan: [[0.12, 0.08], [0.12, 0.08]],
  acik: [[0.8, -0.6], [0.8, -0.6]],
  sarilma: [{ h: [70, -420] }, { h: [-60, -455] }],
};
const ben = (o = {}) => kisi('BEN', { s: SB, agiz: ag('BEN'), ...o });
const kiz = (o = {}) => kisi('KIZ', { s: SB, agiz: ag('KIZ'), ...o });
const anne = (o = {}) => kisi('ANNE', { s: SB, agiz: 0, ...o });
const baba = (o = {}) => kisi('BABA', { s: SB, agiz: 0, ...o });
const amca = (o = {}) => kisi('AMCA', { s: SB, agiz: 0, ...o });
const hedef = (px, py, s, wx, wy, otur = 0) => ({ h: [(wx - px) / s, (wy - py) / s - otur * 140] });
const anlat = (k = 1) => [0.55 + Math.sin(T * 5.3) * 0.18 * k, 1.25 + Math.sin(T * 3.1) * 0.15 * k];   // konuşurken el hareketi
const sallan = (k = 1) => [[0.12 + Math.sin(T * 9) * 0.25 * k, 0.15], [0.12 - Math.sin(T * 9) * 0.25 * k, 0.15]];
const kucakKedi = (renk = 'beyaz') => (om) => kedi(0, om + 290, 0.95, { renk, golge: 0, goz: 'mutlu', egim: Math.sin(T * 2) * 0.05 });
function kep(x, y, s) { q.save(); q.translate(x, y); q.scale(s, s); sekil(() => { q.moveTo(-90, 0); q.lineTo(0, -40); q.lineTo(90, 0); q.lineTo(0, 40); q.closePath(); }, '#2a2a34', 7); sekil(rr(-50, 10, 100, 44, 10), '#2a2a34', 7); cizgi([0, 0, 70, 30, 74, 80], 6, '#f0c040'); sekil(el(74, 86, 10, 14), '#f0c040', 4); q.restore(); }
function sepyaDede(x, y) {
  q.save(); q.translate(x, y);
  q.fillStyle = '#d8bc8a'; q.fillRect(-300, -400, 600, 800);
  sekil(rr(-150, 60, 300, 340, 90), '#3a3028');
  sekil(() => { q.moveTo(-40, 60); q.lineTo(0, 140); q.lineTo(40, 60); q.closePath(); }, '#f4ead6', 5);
  sekil(rr(-26, -30, 52, 80, 10), '#e0b890');
  sekil(el(0, -100, 96, 104), '#e8c49a');
  for (const sx of [-1, 1]) { q.beginPath(); q.arc(sx * 36, -100, 22, 0, TAU); q.lineWidth = 6; q.strokeStyle = CIZ; q.stroke(); q.fillStyle = CIZ; q.beginPath(); q.arc(sx * 36, -100, 6, 0, TAU); q.fill(); }
  cizgi([-14, -100, 14, -100], 5);
  for (const sx of [-1, 1]) sekil(el(sx * 22, -54, 28, 10, sx * 0.3), '#5a4a40', 5);
  q.beginPath(); q.arc(0, -40, 18, 0.2 * PI, 0.8 * PI); q.lineWidth = 5; q.strokeStyle = CIZ; q.stroke();
  q.save(); q.translate(0, -200); q.scale(1.35, 1.35); kep(0, 0, 1); q.restore();
  // diploma
  q.save(); q.translate(110, 220); q.rotate(-0.5); sekil(rr(-20, -90, 40, 180, 16), '#f6eedc', 6); cizgi([-22, 0, 22, 0], 10, '#c8343a'); q.restore();
  sekil(el(80, 220, 38, 38), '#e0b890', 6);
  q.restore();
}
function damga(m, x, y, t0, o = {}) {
  const u = T - t0; if (u < 0) return;
  const k = u < 0.12 ? lerp(1.8, 1, u / 0.12) : 1;
  q.save(); q.translate(x, y); q.rotate(o.rot ?? -0.16); q.scale(k, k); q.globalAlpha = u < 0.12 ? u / 0.12 : 0.92;
  q.font = `900 ${o.px || 70}px Nunito`; const w = q.measureText(m).width + 50;
  q.lineWidth = 10; q.strokeStyle = o.renk || '#d8262e'; q.strokeRect(-w / 2, -(o.px || 70) * 0.7, w, (o.px || 70) * 1.4);
  q.fillStyle = o.renk || '#d8262e'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(m, 0, 4);
  q.restore();
}
function yasak(x, y, r, g = 1) { if (g <= 0) return; q.save(); q.translate(x, y); q.scale(g, g); q.beginPath(); q.arc(0, 0, r, 0, TAU); q.moveTo(-r * 0.7, -r * 0.7); q.lineTo(r * 0.7, r * 0.7); q.lineWidth = r * 0.16; q.strokeStyle = '#e8282e'; q.stroke(); q.restore(); }
function tabelaDunya(m, x, y, s = 1, renk = '#2f6e48', rot = 0) { q.save(); q.translate(x, y); q.rotate(rot); q.scale(s, s); sekil(rr(-215, -46, 430, 92, 14), renk, 8); yazi(m, 0, 4, { px: 42, renk: '#ffd86a', cizgi: 0 }); q.restore(); }
function bayrakSirasi(y) { cizgi([-200, y, 1280, y + 40], 5); for (let i = 0; i < 16; i++) { const x = -160 + i * 92, yy = y + (i * 92 + 40) * 40 / 1480; sekil(() => { q.moveTo(x, yy); q.lineTo(x + 70, yy + 2); q.lineTo(x + 35, yy + 80 + Math.sin(T * 4 + i) * 6); q.closePath(); }, i % 2 ? '#fff' : '#e8384a', 5); } }

// 1 — "Çünkü mesela kız arkadaşım hep şey diyordu bana,"
CK.giris = (s) => {
  park(); kam([540, 1060, 0.84], [540, 1080, 0.9], s.p);
  ben({ x: 330, otur: 1, kolR: anlat(), kolL: KOL.yan[1], bak: [0.4, 0] });
  kiz({ x: 760, otur: 1, ifade: 'mutlu', bak: [-1, 0], kolR: KOL.yan[0], kolL: { h: [40, -470] } });
};
// 2 — "Ya aşkım, sizin köye gidip rakı içelim."
CK.raki = (s) => {
  park(); kam([560, 1020, 0.9], [600, 1000, 0.95], s.p);
  const tr = kz('rakı');
  ben({ x: 330, otur: 1, ifade: T > tr ? 'sasir' : 'normal', bak: [1, 0], kolR: KOL.yan[0], kolL: KOL.yan[1], ikon: T > tr ? [['!', tr]] : null });
  kiz({ x: 760, otur: 1, ifade: 'mutlu', bak: [-1, -0.3], kolR: KOL.dua[0], kolL: KOL.dua[1], basEgim: Math.sin(T * 2.5) * 0.06 });
  dusunce(700, 560, 560, 380, 760, 830, () => {
    const g = q.createLinearGradient(0, 360, 0, 760); g.addColorStop(0, '#ffb36a'); g.addColorStop(1, '#ffe2b0'); q.fillStyle = g; q.fillRect(380, 340, 640, 460);
    q.fillStyle = '#9cc87a'; q.beginPath(); q.moveTo(380, 640); q.quadraticCurveTo(600, 560, 1020, 640); q.lineTo(1020, 800); q.lineTo(380, 800); q.fill();
    q.fillStyle = '#f4ead6'; q.fillRect(820, 520, 110, 90); q.fillStyle = '#c8553a'; q.beginPath(); q.moveTo(810, 525); q.lineTo(875, 480); q.lineTo(940, 525); q.fill();
    rakiSofra(640, 700, 0.62);
  }, geri((T - s.c.a - 0.1) / 0.35));
};
// 3 — (gülme) yutkunma
CK.sok = (s) => {
  park(); kam([330, 1180, 1.55], [330, 1180, 1.7], s.p);
  ben({ x: 330, otur: 1, ifade: 'korku', ter: 1, titre: 0.25, bak: [0.3, -0.2], kolR: KOL.gogus[0], kolL: KOL.yan[1] });
  dusunce(480, 760, 190, 170, 400, 900, () => { minyon(480, 770, 1.05, 'koyBaba'); }, geri((T - s.c.a - 0.4) / 0.3));
  sesYazi('GLUP!', 140, 900, { t0: s.c.a + 0.9, px: 64, renk: '#fff' });
};
// 4 — "Bizimkiler günah diye kola içmiyorlar."
CK.kola = (s) => {
  koyAvlu(); kam([540, 1080, 0.86], [540, 1070, 0.9], s.p);
  masa(560, 1700); tabure(230, 1700);
  const tg = kz('günah'), tk = kz('kola'), it = yum((T - tg - 0.1) / 0.4);
  caybardak(420, 1370, 0.9); caybardak(720, 1370, 0.9);
  const bx = 540 + 110 * it;
  ustte(() => { kolaSise(bx, 1372, 0.9, { rot: Math.sin(it * PI) * 0.15 }); yasak(bx, 1280, 110, geri((T - tk) / 0.3)); });
  const bs = SB * 0.98;
  baba({ x: 230, y: 1700, otur: 1, ifade: T > tg ? 'kizgin' : 'normal', basEgim: T > tg && T < tg + 1 ? Math.sin((T - tg) * 18) * 0.06 : 0, bak: [1, 0.4], kolR: KOL.yan[0], kolL: T > tg ? hedef(230, 1700, bs, Math.min(bx - 40, 520), 1290, 1) : KOL.yan[1] });
  anne({ x: 880, y: 1680, ifade: T > tk ? 'supheli' : 'normal', bak: [-1, 0.4], kolR: KOL.capraz[0], kolL: KOL.capraz[1] });
};
// 5 — "Öyle bir terslik var yani."
CK.terslik = (s) => {
  q.fillStyle = '#f8d4de'; q.fillRect(-1200, -800, 1740, 3600); q.fillStyle = '#d4ecd0'; q.fillRect(540, -800, 1740, 3600);
  q.beginPath(); q.moveTo(540, -800); for (let y = -800; y < 2800; y += 120) { q.lineTo(500, y + 60); q.lineTo(580, y + 120); } q.lineTo(2300, 2800); q.lineTo(2300, -800); q.closePath(); q.fillStyle = '#d4ecd0'; q.fill(); q.lineWidth = 10; q.strokeStyle = CIZ; q.stroke();
  zeminSerit('#e8c0cc'); q.fillStyle = '#b8d8b0'; q.fillRect(560, 1644, 1740, 1400);
  kam([540, 1080, 0.92], [540, 1070, 0.96], s.p);
  kiz({ x: 270, s: 0.82, ifade: 'keyif', agiz: 0, kolL: [2.6, 0.3], elL: rakiBardak, kolR: KOL.bel[0] });
  baba({ x: 820, s: 0.82, ifade: 'kizgin', kolR: [1.1, 1.5], elR: ayranBardak, kolL: KOL.bel[1] });
  etiket('RAKI', 270, 520, { t0: s.c.a + 0.1, zemin: '#fff' }); etiket('AYRAN', 820, 520, { t0: s.c.a + 0.25, zemin: '#fff' });
};
// 6 — "Bir de ciddi bir ilişki, insan ister istemez aileleri karşılaştırmaya başlıyor..."
CK.terazi = (s) => {
  duz('#fbe6c4', '#f6d9ae'); zeminSerit('#e6c48e', 1700);
  kam([540, 1080, 0.86], [540, 1060, 0.9], s.p);
  const tk = kz('karşılaştırmaya'), u = T - tk, a = u > 0 ? Math.sin(u * 4.2) * 0.2 * Math.exp(-u * 0.25) : 0;
  sekil(() => { q.moveTo(380, 1700); q.lineTo(700, 1700); q.lineTo(600, 1620); q.lineTo(480, 1620); q.closePath(); }, '#c8963a');
  sekil(rr(522, 640, 36, 990, 10), '#d8a848');
  ustte(() => {
    q.save(); q.translate(540, 640); q.rotate(a);
    sekil(rr(-370, -18, 740, 36, 14), '#d8a848');
    q.restore();
    for (const sx of [-1, 1]) {
      const ux = 540 + sx * 340 * Math.cos(a), uy = 640 + sx * 340 * Math.sin(a), py = uy + 300;
      cizgi([ux, uy, ux - 120, py - 10], 5); cizgi([ux, uy, ux + 120, py - 10], 5);
      sekil(() => { q.moveTo(ux - 150, py - 10); q.lineTo(ux + 150, py - 10); q.quadraticCurveTo(ux, py + 60, ux - 150, py - 10); }, '#e8c060', 7);
      if (sx < 0) cerceve(ux, py - 120, 230, 170, '#e0b040', () => { minyon(ux - 50, py - 120, 0.9, 'baba'); minyon(ux + 55, py - 112, 0.85, 'hanim'); }, { zemin: '#e8f0f8' });
      else cerceve(ux, py - 120, 230, 170, '#8a5a32', () => { minyon(ux - 50, py - 112, 0.9, 'koyBaba'); minyon(ux + 55, py - 110, 0.85, 'koyAnne'); }, { zemin: '#f4ead6' });
    }
    sekil(el(540, 640, 30, 30), '#c8963a', 7);
  });
  ben({ x: 540, y: 1800, s: 0.62, kolR: anlat(), kolL: hedef(540, 1800, 0.62, 590, 1290), bak: [0, -1], ifade: T > tk ? 'supheli' : 'normal' });
};
// 7 — "Onun büyük dedesi 1940'lı yıllarda üniversiteden mezun olmuş."
CK.dede = (s) => {
  daire({ cerceve: 0, kediAgaci: 0 }); kam([600, 1050, 0.86], [560, 920, 1.0], s.p);
  cerceve(430, 700, 380, 470, '#c89a3a', () => { sepyaDede(430, 700); q.fillStyle = 'rgba(120,80,30,0.18)'; q.fillRect(200, 440, 460, 540); }, { zemin: '#d8bc8a' });
  const t19 = kz('1940'), tm = kz('mezun');
  etiket('1940', 430, 1010, { t0: t19, zemin: '#e8c060', px: 58 });
  if (T > tm) { etiket('MEZUN', 430, 395, { t0: tm, zemin: '#2f6e48', renk: '#fff', px: 56, rot: 0.04 }); parilti(240, 470, 34, tm); parilti(630, 560, 26, tm + 0.15); parilti(260, 900, 22, tm + 0.3); }
  kiz({ x: 850, y: 1660, ifade: 'gurur', agiz: 0, bak: [-1, -0.5], kolR: hedef(850, 1660, SB * 0.93, 640, 860), kolL: KOL.bel[1] });
};
// 8 — "Biz ilk defa amcamı üniversiteye gönderdik 2005 yılında."
CK.amca = (s) => {
  koyAvlu({ evX: -260 }); kam([540, 1080, 0.82], [540, 1060, 0.86], s.p);
  bayrakSirasi(330);
  const t5 = kz('2005');
  baba({ x: 270, s: 0.86, ifade: 'gurur', kolR: KOL.gogus[0], kolL: [2.5 + Math.sin(T * 8) * 0.25, 0.3] });
  anne({ x: 520, y: 1650, s: 0.86, ifade: 'mutlu', gozyasi: 1, kolR: [2.6 + Math.sin(T * 9) * 0.25, 0.3], kolL: KOL.gogus[1] });
  amca({ x: 800, s: 0.86, ifade: 'mutlu', kolR: [2.7 + Math.sin(T * 10) * 0.3, 0.2], kolL: [0.15, 0.05], elL: bavul });
  if (T > t5) { sesYazi('2005', 540, 560, { t0: t5, px: 180, renk: '#ffd23a', rot: -0.06 }); parilti(300, 470, 30, t5); parilti(790, 620, 26, t5 + 0.12); }
};
// 9 — "Yani..." (gülme)
CK.yani = (s) => {
  park(); kam([330, 1180, 1.55], [330, 1170, 1.62], s.p);
  ben({ x: 330, otur: 1, ifade: 'mahcup', ter: 0.7, bak: [0.7, 0.2], basEgim: Math.sin(T * 2) * 0.04, kolR: KOL.gogus[0], kolL: KOL.gogus[1] });
};
// 10 — "Aramızda bir cumhuriyet fark var ya."
CK.fark = (s) => {
  duz('#d8e8f8', '#c8dcf0'); zeminSerit('#b8cce4');
  kam([540, 1060, 0.92], [540, 1050, 0.95], s.p);
  const tc = kz('cumhuriyet'), g = yum((T - tc + 0.2) / 0.6);
  ustte(() => {
    cizgi([150, 820, 930, 820], 18); cizgi([150, 820, 930, 820], 8, '#fff');
    for (const x of [150, 930]) sekil(el(x, 820, 30, 30), '#ffd23a', 8);
    yazi('1940', 150, 900, { px: 64, renk: '#fff' }); yazi('2005', 930, 900, { px: 64, renk: '#fff' });
    kep(150, 720, 0.9);
    q.save(); q.translate(930, 690); q.scale(0.6, 0.6); bavul(false); q.restore();
    if (g > 0) { const x2 = lerp(170, 910, g); cizgi([170, 620, x2, 620], 12, '#e8384a'); cizgi([170, 590, 170, 650], 12, '#e8384a'); if (g > 0.98) cizgi([910, 590, 910, 650], 12, '#e8384a'); }
  });
  etiket('1 CUMHURİYET!', 540, 520, { t0: tc + 0.3, zemin: '#e8384a', renk: '#fff', px: 62 });
  kiz({ x: 230, s: 0.78, ifade: 'mutlu', agiz: 0, kolR: [2.6 + Math.sin(T * 8) * 0.2, 0.3], kolL: KOL.bel[1] });
  ben({ x: 850, s: 0.78, ifade: 'mahcup', kolR: KOL.acik[0], kolL: KOL.acik[1] });
};
// 11 — "Kızın yanında böyle tekke ve zaviyeler gibi dolaşıyorum yani."
const yuruKay = (t) => Math.max(0, Math.min(t, 30.86) - 26.30) * 150;
CK.tekke = (s) => {
  sokak({ kay: yuruKay(T) }); kam([540, 1060, 0.86], [540, 1060, 0.9], s.p);
  const tt = kz('tekke'), tz = kz('zaviyeler');
  kiz({ x: 360, yuru: T * 9, ifade: 'mutlu', agiz: 0, kolR: sallan()[0], kolL: sallan()[1], bak: [0.6, 0] });
  ben({ x: 720, yuru: T * 9 + 1.5, ifade: 'mahcup', kolR: KOL.gogus[0], kolL: KOL.gogus[1], bak: [-0.6, 0],
    ust: T > tt ? (om) => { const g = geri((T - tt) / 0.3); q.save(); q.translate(0, om - 470); q.scale(g, g); q.translate(0, -(om - 470)); tabela(T > tz ? 'TEKKE · ZAVİYE' : 'TEKKE')(om); q.restore(); } : null });
};
// 12 — "Her an kapatılabilirim yani."
CK.kapat = (s) => {
  sokak({ kay: yuruKay(T) }); kam([560, 1000, 0.98], [560, 990, 1.02], s.p);
  const tk = kz('kapatılabilirim') + 0.15;
  kiz({ x: 360, ifade: 'mutlu', agiz: 0, bak: [0.8, 0], kolR: KOL.yan[0], kolL: KOL.yan[1] });
  ben({ x: 720, ifade: T > tk ? 'korku' : 'mahcup', ter: T > tk ? 1 : 0, bak: [0, -1], kolR: KOL.gogus[0], kolL: KOL.gogus[1], ust: tabela('TEKKE · ZAVİYE') });
  ustte(() => damga('KAPATILDI', 720, 1640 - 1104 * SB, tk, { px: 64 }));
  POST.sars = T > tk && T < tk + 0.18 ? 0.5 : 0;
};
// 13 — (gülme) tabelayı arkasına saklar, ıslık
CK.saklan = (s) => {
  sokak({ kay: yuruKay(T) }); kam([560, 990, 1.02], [560, 1000, 0.98], s.p);
  const g = yum((T - s.c.a) / 0.5), ty = lerp(1640 - 1104 * SB, 1095, g);
  if (g < 1) ustte(() => { tabelaDunya('TEKKE · ZAVİYE', 720, ty, SB); damga('KAPATILDI', 720, ty, -9, { px: 64 }); });
  else { tabelaDunya('TEKKE · ZAVİYE', 870, 1060, 1.1, '#2f6e48', 0.4); q.save(); q.translate(870, 1060); q.rotate(0.4); damga('KAPATILDI', 0, 0, -9, { px: 60, rot: -0.1 }); q.restore(); }
  ben({ x: 720, ifade: T > s.c.a + 0.6 ? 'keyif' : 'mahcup', agiz: 0, kolR: g < 1 ? hedef(720, KY, SB, 620, ty) : [0.35, -0.1], kolL: g < 1 ? hedef(720, KY, SB, 820, ty) : [0.35, -0.1], ikon: T > s.c.a + 0.7 ? [['nota', s.c.a + 0.7]] : null });
  kiz({ x: 360, ifade: T > s.c.a + 1.1 ? 'supheli' : 'mutlu', agiz: 0, bak: [1, 0], kolR: KOL.yan[0], kolL: KOL.bel[1], ikon: T > s.c.a + 1.1 ? [['?', s.c.a + 1.1]] : null });
};
// 14 — "Ama kendisi tam bir cat person."
CK.kedici = (s) => {
  daire({ kediAgaci: 960 }); kam([540, 1040, 0.88], [540, 1020, 0.93], s.p);
  kedi(960, 990, 0.55, { renk: 'turuncu', faz: 1 });
  const tc = kz('cat');
  kiz({ x: 520, y: 1660, ifade: 'keyif', agiz: 0, kolR: KOL.sarilma[0], kolL: KOL.sarilma[1], gogus: kucakKedi(), basEgim: Math.sin(T * 2) * 0.05, ikon: [['kalp', s.c.a + 0.3]] });
  ustte(() => kedi(210, 1720, 0.6, { renk: 'siyah', faz: 2.2, bak: 1 }));
  etiket('CAT PERSON', 540, 400, { t0: tc, zemin: '#ff8aa8', renk: '#fff', px: 66 });
  if (T > tc) ustte(() => { q.globalAlpha = kis((T - tc) / 0.3); pati(220, 400, 34, '#ff8aa8'); pati(860, 400, 34, '#ff8aa8'); q.globalAlpha = 1; });
};
// 15 — "Benim annem de öyle ha, kedileri dışarıda seviyor, dışarıda besliyor."
CK.annekedi = (s) => {
  const td = kz('dışarıda', 1);
  koyAvlu({ kediYasak: td }); kam([560, 1120, 0.95], [580, 1110, 1.0], s.p);
  mama(430, 1760, 1.2);
  const ts = kz('kedileri');
  anne({ x: 720, y: 1660, ifade: 'mutlu', egim: -0.08, kolR: hedef(720, 1660, SB * 0.9, 500, 1580), elR: kap, kolL: KOL.bel[1], bak: [-1, 0.8], ikon: T > ts ? [['kalp', ts]] : null });
  ustte(() => {
    kediYiyor(290, 1780, 0.8, { renk: 'tekir', faz: 0 });
    kediYiyor(580, 1820, 0.78, { renk: 'siyah', cevir: -1, faz: 1.3 });
    kedi(170, 1700, 0.62, { renk: 'beyaz', faz: 0.6, bak: 1 });
    kedi(960, 1740, 0.62, { renk: 'turuncu', faz: 1.9, bak: -1 });
  });
};
// 16 — "O da bunu duyunca şey dedi, 'Ya aşkım çok iyi. Annen tam bir cat person.'"
CK.duyunca = (s) => {
  park(); kam([540, 1070, 0.9], [650, 1000, 1.02], (T - 45.0) / 1.2);
  const tk = 43.86;
  ben({ x: 330, otur: 1, kolR: T < tk ? anlat() : KOL.yan[0], kolL: KOL.yan[1], bak: [1, 0], ifade: T > 46.3 ? 'supheli' : 'normal' });
  kiz({ x: 760, otur: 1, ifade: T > tk ? 'mutlu' : 'normal', bak: [-1, 0], kolR: T > tk ? KOL.dua[0] : KOL.yan[0], kolL: T > tk ? KOL.dua[1] : { h: [40, -470] }, zipla: T > tk && T < tk + 0.5 ? Math.sin((T - tk) * 2 * PI) * 30 : 0, ikon: T > tk ? [['kalp', tk]] : null });
};
// 17 — (gülme) boş bakış
CK.bakis = (s) => {
  park(); kam([330, 1180, 1.6], [330, 1175, 1.68], s.p);
  ben({ x: 330, otur: 1, ifade: 'duz', agiz: 0, bak: [0, 0], kolR: KOL.yan[0], kolL: KOL.yan[1] });
};
// 18 — "Dedim, 'Hayır aşkım, annem Şafii.'"
CK.safii = (s) => {
  park(); kam([540, 1060, 0.9], [540, 1050, 0.93], s.p);
  const ts = kz('şafii'), tg = 50.6;
  ben({ x: 330, otur: 1, ifade: 'duz', bak: [1, 0], kolR: T > tg ? KOL.acik[0] : KOL.yan[0], kolL: T > tg ? KOL.acik[1] : KOL.yan[1] });
  kiz({ x: 760, otur: 1, ifade: T > ts ? 'sasir' : 'mutlu', bak: [-1, 0], kolR: KOL.yan[0], kolL: { h: [40, -470] }, ikon: T > ts + 0.3 ? [['?', ts + 0.3]] : null });
  if (T > ts) ustte(() => {
    const g = geri((T - ts) / 0.35); q.save(); q.translate(540, 560); q.scale(g, g); q.translate(-540, -560);
    cerceve(540, 520, 230, 250, '#3a7a4a', () => minyon(540, 540, 1.6, 'koyAnne'), { zemin: '#f4ead6' });
    q.restore();
  });
  etiket('ŞAFİİ', 540, 735, { t0: ts + 0.1, zemin: '#2f7a4a', renk: '#fff', px: 62 });
};
// 19 — "Ya senin cat person olman bir tercih ama yani,"
CK.tercih = (s) => {
  duz('#fde2ea', '#f8d2de'); zeminSerit('#f0c0d0');
  kam([540, 1060, 0.92], [540, 1050, 0.95], s.p);
  const tt = kz('tercih');
  kiz({ x: 760, s: 0.9, ifade: 'keyif', agiz: 0, kolR: KOL.sarilma[0], kolL: KOL.sarilma[1], gogus: kucakKedi() });
  ustte(() => {
    q.save(); q.translate(300, 720); q.rotate(-0.04);
    sekil(rr(-210, -260, 420, 520, 26), '#fffaf0', 10);
    yazi('TERCİH', 0, -185, { px: 64, renk: '#e8384a', cizgi: 0 });
    cizgi([-160, -135, 160, -135], 6, '#f0c0d0');
    for (const [i, m] of [[0, 'KEDİ'], [1, 'KÖPEK']]) {
      const y = -40 + i * 150;
      sekil(rr(-160, y - 40, 80, 80, 14), '#fff', 7);
      yazi(m, 40, y + 2, { px: 56, renk: CIZ, cizgi: 0 });
      if (i === 0 && T > tt) { const g = kis((T - tt) / 0.25); q.save(); q.beginPath(); q.rect(-180, y - 80, 140 * g, 140); q.clip(); cizgi([-145, y, -120, y + 26, -70, y - 46], 16, '#3aa84a'); q.restore(); }
    }
    q.restore();
  });
};
// 20 — "anneminki tercih değil, yönelim yani."
CK.yonelim = (s) => {
  duz('#dff0e0', '#cfe6d0'); zeminSerit('#b8d8b8');
  kam([540, 1060, 0.92], [540, 1050, 0.95], s.p);
  const ty = kz('yönelim'), u = T - s.c.a;
  const hedefA = PI, ac = T < ty - 0.3 ? Math.sin(u * 7) * 1.4 : lerp(Math.sin((ty - 0.3 - s.c.a) * 7) * 1.4, hedefA, cik((T - ty + 0.3) / 0.4)) + (T > ty + 0.1 ? Math.sin((T - ty) * 18) * 0.08 * Math.exp(-(T - ty) * 3) : 0);
  ustte(() => {
    q.save(); q.translate(540, 520); q.scale(1.3, 1.3);
    sekil(el(0, 0, 160, 160), '#fffaf0', 12); sekil(el(0, 0, 130, 130), '#f4ecd8', 5);
    yazi('KEDİ', -235, 0, { px: 40, renk: '#e8384a', cizgi: 8, cizRenk: '#fff' }); yazi('KÖPEK', 250, 0, { px: 40, renk: '#6a6a6a', cizgi: 8, cizRenk: '#fff' });
    q.rotate(ac);
    sekil(() => { q.moveTo(118, 0); q.lineTo(0, -20); q.lineTo(-30, 0); q.lineTo(0, 20); q.closePath(); }, '#e8384a', 6);
    sekil(() => { q.moveTo(-30, 0); q.lineTo(0, -20); q.lineTo(-118, 0); q.lineTo(0, 20); q.closePath(); }, '#8a8a94', 6);
    q.restore(); sekil(el(540, 520, 18, 18), CIZ, 0);
  });
  etiket('YÖNELİM', 540, 800, { t0: ty, zemin: '#2f7a4a', renk: '#fff', px: 62 });
  anne({ x: 560, y: 1680, ifade: T > ty ? 'keyif' : 'mutlu', egim: T > ty ? -0.08 * yum((T - ty) / 0.4) : 0, bak: [-1, 0.3], kolR: KOL.gogus[0], kolL: KOL.gogus[1] });
  ustte(() => { kedi(170, 1730, 0.7, { renk: 'tekir', faz: 0.4, bak: 1 }); kedi(330, 1810, 0.6, { renk: 'beyaz', faz: 1.4, bak: 1 }); });
  ustte(() => kopek(900, 1790, 0.62, { cevir: -1, dil: 1 }));
};
// 21 — "Kadın köpeğe dokununca abdesti bozuluyor yani."
CK.abdest = (s) => {
  koyAvlu(); kam([560, 1080, 0.88], [560, 1070, 0.9], s.p);
  const td = kz('dokununca') + 0.1, tb = kz('bozuluyor');
  const dx = lerp(1400, 650, yum((T - s.c.a) / (td - s.c.a)));
  anne({ x: 420, y: 1650, ifade: T > td ? 'sasir' : 'mutlu', zipla: T > td && T < td + 0.45 ? Math.sin((T - td) / 0.45 * PI) * 70 : 0, kolR: T > td ? [2.4, 0.6] : KOL.bel[0], kolL: T > td ? [2.4, 0.6] : KOL.bel[1], bak: [1, 0.4], ikon: T > td ? [['!', td]] : null });
  ustte(() => kopek(dx, 1870, 0.82, { cevir: -1, yuru: T < td }));
  // abdest göstergesi
  ustte(() => {
    const dol = T < tb ? 1 : 1 - yum((T - tb) / 0.35);
    q.save(); q.translate(560, 500); q.scale(1.45, 1.45);
    yazi('ABDEST', 0, -80, { px: 52, renk: '#fff' });
    sekil(rr(-150, -40, 300, 80, 16), '#fff', 9); sekil(rr(150, -16, 18, 32, 6), CIZ, 0);
    q.fillStyle = dol > 0.3 ? '#4ac0f0' : '#e8384a'; q.fillRect(-138, -28, 276 * dol, 56);
    if (T > tb + 0.35) damla(0, 90 + ((T - tb) * 120) % 60, 18);
    q.restore();
  });
};
// 22 — ABONE OL
CK.abone = (s) => {
  koyAvlu(); kam([540, 1100, 0.86], [540, 1110, 0.88], s.p);
  ben({ x: 230, s: 0.8, ifade: 'mutlu', agiz: 0, kolR: [2.6 + Math.sin(T * 9) * 0.3, 0.3], kolL: KOL.yan[1] });
  kiz({ x: 530, s: 0.8, ifade: 'keyif', agiz: 0, kolR: KOL.sarilma[0], kolL: KOL.sarilma[1], gogus: kucakKedi() });
  anne({ x: 830, s: 0.8, ifade: 'mutlu', kolR: KOL.bel[0], kolL: [2.6 + Math.sin(T * 8 + 1) * 0.3, 0.3] });
  ustte(() => { kedi(390, 1790, 0.42, { renk: 'tekir', faz: 0.3 }); kedi(690, 1800, 0.42, { renk: 'siyah', faz: 1.1 }); });
  POST.abone = kis((T - s.c.a - 0.1) / 0.3); POST.logo = kis((T - s.c.a) / 0.4); POST.siyah = kis((T - (s.c.b - 0.3)) / 0.3);
};

// ---------- son işlem ----------
let DOKU = null;
function dokuKur() {
  const c = document.createElement('canvas'); c.width = 540; c.height = 960; const d = c.getContext('2d'); const im = d.createImageData(540, 960);
  for (let i = 0; i < im.data.length; i += 4) { const v = Math.random() * 255; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = Math.random() < 0.5 ? 14 : 0; }
  d.putImageData(im, 0, 0); DOKU = c;
}
function sonIslem() {
  q.setTransform(1, 0, 0, 1, 0, 0);
  const g = q.createLinearGradient(0, 0, 900, 1200); g.addColorStop(0, 'rgba(255,248,220,0.14)'); g.addColorStop(1, 'rgba(255,248,220,0)');
  q.fillStyle = g; q.beginPath(); q.moveTo(80, -20); q.lineTo(520, -20); q.lineTo(1100, 1500); q.lineTo(560, 1600); q.closePath(); q.fill();
  q.globalCompositeOperation = 'soft-light'; q.fillStyle = 'rgba(255,190,120,0.2)'; q.fillRect(0, 0, W, H); q.globalCompositeOperation = 'source-over';
  const vg = q.createRadialGradient(W / 2, H / 2, H * 0.32, W / 2, H / 2, H * 0.78); vg.addColorStop(0, 'rgba(30,15,5,0)'); vg.addColorStop(1, 'rgba(30,15,5,0.34)'); q.fillStyle = vg; q.fillRect(0, 0, W, H);
  q.globalAlpha = 0.6; q.drawImage(DOKU, 0, 0, W, H); q.globalAlpha = 1;
}
function baslik(t) {
  if (t > 2.6) return;
  const g = geri((t - 0.1) / 0.35), a = 1 - kis((t - 2.2) / 0.4);
  if (g <= 0 || a <= 0) return;
  q.save(); q.setTransform(1, 0, 0, 1, 0, 0); q.globalAlpha = a; q.translate(540, 330); q.scale(g, g); q.rotate(-0.03);
  sekil(rr(-400, -95, 800, 190, 46), '#e8576a', 10);
  yazi('KEDİ İNSANI', 50, 4, { px: 90, renk: '#fff', cizgi: 14 });
  pati(-320, 8, 50, '#fff');
  q.restore();
}
function imza() {
  q.save(); q.setTransform(1, 0, 0, 1, 0, 0); q.globalAlpha = 0.9;
  q.save(); q.beginPath(); q.arc(78, 120, 44, 0, TAU); q.clip(); q.drawImage(LOGO, 34, 76, 88, 88); q.restore();
  q.beginPath(); q.arc(78, 120, 45, 0, TAU); q.lineWidth = 5; q.strokeStyle = '#fff'; q.stroke();
  yazi('@çizgicihala', 136, 120, { px: 36, renk: '#fff', cizgi: 8, hiza: 'left' });
  q.restore();
}
function logoKart(a) {
  if (a <= 0) return;
  const g = geri(a);
  q.save(); q.setTransform(1, 0, 0, 1, 0, 0); q.translate(540, 420); q.scale(g, g);
  q.save(); q.beginPath(); q.arc(0, 0, 160, 0, TAU); q.clip(); q.drawImage(LOGO, -160, -160, 320, 320); q.restore();
  q.beginPath(); q.arc(0, 0, 162, 0, TAU); q.lineWidth = 12; q.strokeStyle = '#fff'; q.stroke(); q.lineWidth = 5; q.strokeStyle = CIZ; q.beginPath(); q.arc(0, 0, 170, 0, TAU); q.stroke();
  yazi('ÇİZGİCİ HALA', 0, 226, { px: 80, renk: '#ffd23a', cizgi: 16 });
  q.restore();
}
function satirla(m) {
  if (m.length <= 15) return [m];
  const w = m.split(' '); if (w.length === 1) return [m];
  let best = 1, bd = 1e9;
  for (let i = 1; i < w.length; i++) { const d = Math.abs(w.slice(0, i).join(' ').length - w.slice(i).join(' ').length); if (d < bd) { bd = d; best = i; } }
  return [w.slice(0, best), w.slice(best)].map((x) => x.join(' '));
}
function altyazi(t) {
  const g = ZAMAN.grup.find((x) => t >= x.a - 0.03 && t < x.son); if (!g) return;
  const kelimeler = g.m.map((k, i) => ({ k, s: g.sari[i] }));
  const sl = satirla(g.m.join(' ')); let i0 = 0;
  const pop = 1 + 0.1 * (1 - cik((t - g.a) / 0.14));
  q.save(); q.setTransform(1, 0, 0, 1, 0, 0); q.translate(W / 2, 1440); q.scale(pop, pop);
  q.font = '900 70px Nunito'; q.textBaseline = 'middle'; q.lineJoin = 'round';
  const lh = 84, y0 = -(sl.length - 1) * lh / 2;
  sl.forEach((sat, li) => {
    const ks = kelimeler.slice(i0, i0 + sat.split(' ').length); i0 += ks.length;
    const bosluk = q.measureText(' ').width, gen = ks.reduce((a, k) => a + q.measureText(k.k).width, 0) + bosluk * (ks.length - 1);
    let x = -gen / 2; const y = y0 + li * lh;
    for (const k of ks) { q.textAlign = 'left'; q.lineWidth = 15; q.strokeStyle = '#1a100a'; q.strokeText(k.k, x, y); q.fillStyle = k.s ? '#ffd23a' : '#ffffff'; q.fillText(k.k, x, y); x += q.measureText(k.k).width + bosluk; }
  });
  q.restore();
}
function aboneCiz(a) {
  if (a <= 0) return;
  const s = 0.6 + 0.4 * cik(a) + Math.sin(Math.min(1, a) * PI) * 0.08;
  q.save(); q.setTransform(1, 0, 0, 1, 0, 0); q.translate(W / 2, 1640); q.scale(s, s); q.globalAlpha = Math.min(1, a * 2);
  sekil(rr(-290, -72, 580, 144, 36), '#e0242a', 10);
  yazi('ABONE OL', -34, 4, { px: 76, renk: '#fff', cizgi: 0 });
  q.translate(212, 0); q.fillStyle = '#fff'; q.beginPath(); q.moveTo(-26, 22); q.quadraticCurveTo(-24, -30, 0, -32); q.quadraticCurveTo(24, -30, 26, 22); q.closePath(); q.fill(); q.beginPath(); q.arc(0, 30, 8, 0, TAU); q.fill();
  q.restore();
}
function ciz(t) {
  if (!DOKU) dokuKur();
  T = t; POST = {}; KISILER.length = 0;
  const c = ZAMAN.cekim.find((x) => t >= x.a && t < x.b) || ZAMAN.cekim[ZAMAN.cekim.length - 1];
  S = { t, u: t - c.a, d: c.b - c.a, c }; S.p = kis(S.u / S.d);
  q.setTransform(1, 0, 0, 1, 0, 0); q.fillStyle = '#000'; q.fillRect(0, 0, W, H);
  const asil = CK[c.ad];
  KAM = [540, 960, 1];
  kamOnce(asil, S);
  kamUygula();
  asil(S);
  kamUygula(); kisileriCiz();
  for (const f of UST) { kamUygula(); q.save(); f(); q.restore(); } UST.length = 0;
  sonIslem();
  baslik(t);
  if (!POST.logo) imza();
  logoKart(POST.logo || 0);
  altyazi(t);
  aboneCiz(POST.abone || 0);
  // çekim geçişi: kısa beyaz parlama yerine hafif kararma
  const u = S.u; if (u < 0.08 && c.a > 0) { q.setTransform(1, 0, 0, 1, 0, 0); q.fillStyle = `rgba(0,0,0,${0.35 * (1 - u / 0.08)})`; q.fillRect(0, 0, W, H); }
  if (POST.siyah) { q.setTransform(1, 0, 0, 1, 0, 0); q.fillStyle = `rgba(0,0,0,${POST.siyah})`; q.fillRect(0, 0, W, H); }
  return cv.toDataURL('image/jpeg', 0.92);
}
function kamOnce(f, s) {
  const gercek = q; const sahte = new Proxy({}, { get: (o, k) => (k in gercek && typeof gercek[k] === 'function') ? () => (k === 'measureText' ? { width: 10 } : k.startsWith('create') ? { addColorStop() {} } : undefined) : undefined, set: () => true });
  const yedekQ = q; q = sahte; const yedekPost = { ...POST };
  try { f(s); } finally { q = yedekQ; KISILER.length = 0; UST.length = 0; POST = yedekPost; }
}
window.ciz = ciz;
