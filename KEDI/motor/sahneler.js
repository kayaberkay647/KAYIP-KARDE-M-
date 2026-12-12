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

// SADE ANLATIM: az yazı, az ikon, sabit mekânlar (park bankı, kızın evi, köy avlusu, sokak)
const bankKam = (p, a = [540, 1070, 0.9], b = [540, 1050, 0.95]) => kam(a, b, p);
const ikili = (o = {}) => {   // bankta ikisi
  ben({ x: 330, otur: 1, kolR: o.benKol ? o.benKol[0] : (ag('BEN') > 0.05 ? anlat() : KOL.yan[0]), kolL: o.benKol ? o.benKol[1] : KOL.yan[1], bak: o.benBak || [0.6, 0], ifade: o.benIfade || 'normal', ikon: o.benIkon || null, ter: o.ter || 0 });
  kiz({ x: 760, otur: 1, ifade: o.kizIfade || 'mutlu', bak: o.kizBak || [-1, 0], kolR: o.kizKol ? o.kizKol[0] : KOL.yan[0], kolL: o.kizKol ? o.kizKol[1] : { h: [40, -470] }, ikon: o.kizIkon || null, zipla: o.zipla || 0 });
};
const benYakin = (o = {}) => {   // bankta anlatıcı yakın plan (kız kadraj dışında)
  park(); kam([330, 1180, 1.5], [330, 1175, 1.58], S.p);
  ben({ x: 330, otur: 1, kolR: KOL.yan[0], kolL: KOL.yan[1], ...o });
};
// 1 — "Çünkü mesela kız arkadaşım hep şey diyordu bana,"
CK.giris = (s) => { park(); bankKam(s.p, [540, 1060, 0.86], [540, 1070, 0.9]); ikili({ benBak: [0.4, 0] }); };
// 2 — "Ya aşkım, sizin köye gidip rakı içelim."
CK.raki = (s) => {
  park(); bankKam(s.p, [580, 1030, 0.92], [600, 1010, 0.95]);
  const tr = kz('rakı');
  ikili({ benBak: [1, 0], benIfade: T > tr ? 'sasir' : 'normal', benIkon: T > tr ? [['!', tr]] : null, kizKol: [KOL.dua[0], KOL.dua[1]] });
  dusunce(720, 560, 480, 330, 770, 830, () => {
    const g = q.createLinearGradient(0, 380, 0, 740); g.addColorStop(0, '#ffc07a'); g.addColorStop(1, '#ffe8bc'); q.fillStyle = g; q.fillRect(440, 360, 560, 420);
    q.fillStyle = '#9cc87a'; q.beginPath(); q.moveTo(440, 640); q.quadraticCurveTo(640, 580, 1000, 640); q.lineTo(1000, 780); q.lineTo(440, 780); q.fill();
    rakiSofra(700, 690, 0.55);
  }, kis((T - s.c.a - 0.1) / 0.3));
};
// 3 — (gülme) yutkunur
CK.sok = () => benYakin({ ifade: 'korku', ter: 1, bak: [0.4, -0.1], kolR: KOL.gogus[0] });
// 4 — "Bizimkiler günah diye kola içmiyorlar."
CK.kola = (s) => {
  koyAvlu(); kam([540, 1090, 0.88], [540, 1080, 0.9], s.p);
  masa(560, 1700); tabure(230, 1700);
  const tg = kz('günah'), it = yum((T - tg - 0.1) / 0.4), bx = 540 + 110 * it;
  caybardak(420, 1370, 0.9); caybardak(720, 1370, 0.9);
  ustte(() => kolaSise(bx, 1372, 0.9, { rot: Math.sin(it * PI) * 0.12 }));
  baba({ x: 230, y: 1700, otur: 1, ifade: T > tg ? 'kizgin' : 'normal', bak: [1, 0.4], kolR: KOL.yan[0], kolL: T > tg && T < tg + 1.2 ? hedef(230, 1700, SB * 0.98, Math.min(bx - 40, 520), 1290, 1) : KOL.yan[1] });
  anne({ x: 880, y: 1680, ifade: T > tg + 0.4 ? 'supheli' : 'normal', bak: [-1, 0.4], kolR: KOL.capraz[0], kolL: KOL.capraz[1] });
};
// 5 — "Öyle bir terslik var yani."
CK.terslik = (s) => { park(); bankKam(s.p); ikili({ benKol: KOL.acik, benIfade: 'mahcup' }); };
// 6 — "Bir de ciddi bir ilişki, insan ister istemez aileleri karşılaştırmaya başlıyor..."
CK.terazi = (s) => { park(); bankKam(s.p, [540, 1080, 0.86], [560, 1040, 0.96]); ikili({ kizIfade: 'normal', kizBak: [-1, 0] }); };
// 7 — "Onun büyük dedesi 1940'lı yıllarda üniversiteden mezun olmuş."
CK.dede = (s) => {
  daire({ cerceve: 0, kediAgaci: 0 }); kam([600, 1050, 0.88], [560, 960, 0.98], s.p);
  cerceve(430, 700, 380, 470, '#c89a3a', () => { sepyaDede(430, 700); q.fillStyle = 'rgba(120,80,30,0.18)'; q.fillRect(200, 440, 460, 540); }, { zemin: '#d8bc8a' });
  sekil(rr(360, 960, 140, 54, 10), '#e8c060', 6); yazi('1940', 430, 988, { px: 40, renk: CIZ, cizgi: 0 });
  kiz({ x: 850, y: 1660, ifade: 'gurur', agiz: 0, bak: [-1, -0.5], kolR: hedef(850, 1660, SB * 0.93, 640, 860), kolL: KOL.bel[1] });
};
// 8 — "Biz ilk defa amcamı üniversiteye gönderdik 2005 yılında."
CK.amca = (s) => {
  koyAvlu({ evX: -260 }); kam([540, 1080, 0.84], [540, 1060, 0.87], s.p);
  baba({ x: 270, s: 0.86, ifade: 'gurur', kolR: KOL.gogus[0], kolL: [2.5 + Math.sin(T * 6) * 0.2, 0.3] });
  anne({ x: 520, y: 1650, s: 0.86, ifade: 'mutlu', gozyasi: 1, kolR: KOL.gogus[0], kolL: KOL.gogus[1] });
  amca({ x: 800, s: 0.86, ifade: 'mutlu', kolR: [2.6 + Math.sin(T * 7) * 0.25, 0.2], kolL: [0.15, 0.05], elL: bavul });
};
// 9 — "Yani..." (gülme)
CK.yani = () => benYakin({ ifade: 'mahcup', ter: 0.6, bak: [0.7, 0.2], basEgim: Math.sin(T * 2) * 0.04, kolR: KOL.gogus[0], kolL: KOL.gogus[1] });
// 10 — "Aramızda bir cumhuriyet fark var ya."
CK.fark = (s) => { park(); bankKam(s.p, [600, 1020, 0.98], [600, 1010, 1.0]); ikili({ benIfade: 'mahcup', benKol: T > kz('cumhuriyet') ? KOL.acik : null }); };
// 11 — "Kızın yanında böyle tekke ve zaviyeler gibi dolaşıyorum yani."
CK.tekke = (s) => {
  sokak({ kay: 0 }); kam([560, 1060, 0.88], [560, 1050, 0.9], s.p);
  const tt = kz('tekke'), g = yum((T - s.c.a) / 2.2), yur = T < s.c.a + 2.2;
  kiz({ x: lerp(200, 360, g), yuru: yur ? T * 9 : null, ifade: 'mutlu', agiz: 0, kolR: yur ? sallan()[0] : KOL.yan[0], kolL: yur ? sallan()[1] : KOL.yan[1], bak: [0.6, 0] });
  ben({ x: lerp(560, 720, g), yuru: yur ? T * 9 + 1.5 : null, ifade: 'mahcup', kolR: KOL.gogus[0], kolL: KOL.gogus[1], bak: [-0.6, 0], ust: T > tt ? tabela('TEKKE · ZAVİYE') : null });
};
// 12 — "Her an kapatılabilirim yani."
CK.kapat = (s) => {
  sokak({ kay: 0 }); kam([560, 1030, 0.92], [560, 1010, 0.96], s.p);
  const tk = kz('kapatılabilirim') + 0.15;
  kiz({ x: 360, ifade: 'mutlu', agiz: 0, bak: [0.8, 0], kolR: KOL.yan[0], kolL: KOL.yan[1] });
  ben({ x: 720, ifade: T > tk ? 'korku' : 'mahcup', ter: T > tk ? 1 : 0, bak: [0, -1], kolR: KOL.gogus[0], kolL: KOL.gogus[1], ust: tabela('TEKKE · ZAVİYE') });
  ustte(() => damga('KAPATILDI', 720, 1640 - 1104 * SB, tk, { px: 60 }));
};
// 13 — (gülme) gergin yakın plan
CK.gergin = (s) => {
  sokak({ kay: 0 }); kam([720, 1000, 1.25], [720, 1000, 1.3], s.p);
  ben({ x: 720, ifade: 'mahcup', ter: 0.8, bak: [-0.7, -0.4], kolR: KOL.gogus[0], kolL: KOL.gogus[1], ust: tabela('TEKKE · ZAVİYE') });
  ustte(() => damga('KAPATILDI', 720, 1640 - 1104 * SB, -9, { px: 60 }));
};
// 14 — "Ama kendisi tam bir cat person."
CK.kedici = (s) => {
  daire({ kediAgaci: 960 }); kam([540, 1050, 0.88], [540, 1030, 0.92], s.p);
  kedi(960, 990, 0.55, { renk: 'turuncu', faz: 1 });
  kiz({ x: 520, y: 1660, ifade: 'keyif', agiz: 0, kolR: KOL.sarilma[0], kolL: KOL.sarilma[1], gogus: kucakKedi(), basEgim: Math.sin(T * 2) * 0.04, ikon: [['kalp', s.c.a + 0.6]] });
  ustte(() => kedi(210, 1720, 0.6, { renk: 'siyah', faz: 2.2, bak: 1 }));
};
// 15 — "Benim annem de öyle ha, kedileri dışarıda seviyor, dışarıda besliyor."
CK.annekedi = (s) => {
  koyAvlu(); kam([560, 1120, 0.95], [580, 1110, 0.99], s.p);
  mama(430, 1760, 1.2);
  anne({ x: 720, y: 1660, ifade: 'mutlu', egim: -0.08, kolR: hedef(720, 1660, SB * 0.9, 500, 1580), elR: kap, kolL: KOL.bel[1], bak: [-1, 0.8] });
  ustte(() => {
    kediYiyor(290, 1780, 0.8, { renk: 'tekir', faz: 0 });
    kediYiyor(580, 1820, 0.78, { renk: 'siyah', cevir: -1, faz: 1.3 });
    kedi(170, 1700, 0.62, { renk: 'beyaz', faz: 0.6, bak: 1 });
    kedi(960, 1740, 0.62, { renk: 'turuncu', faz: 1.9, bak: -1 });
  });
};
// 16 — "O da bunu duyunca şey dedi, 'Ya aşkım çok iyi. Annen tam bir cat person.'"
CK.duyunca = (s) => {
  park(); kam([540, 1070, 0.9], [640, 1010, 1.0], (T - 45.0) / 1.2);
  const tk = 43.86;
  ikili({ benBak: [1, 0], benKol: T < tk ? null : KOL.yan, kizIfade: T > tk ? 'mutlu' : 'normal', kizKol: T > tk ? KOL.dua : null, kizIkon: T > tk ? [['kalp', tk]] : null });
};
// 17 — (gülme) boş bakış
CK.bakis = () => benYakin({ ifade: 'duz', agiz: 0, bak: [0, 0] });
// 18 — "Dedim, 'Hayır aşkım, annem Şafii.'"
CK.safii = (s) => {
  park(); bankKam(s.p);
  const ts = kz('şafii');
  ikili({ benIfade: 'duz', benBak: [1, 0], benKol: T > 50.8 ? KOL.acik : KOL.yan, kizIfade: T > ts ? 'sasir' : 'mutlu', kizIkon: T > ts + 0.3 ? [['?', ts + 0.3]] : null });
};
// 19 — "Ya senin cat person olman bir tercih ama yani,"
CK.tercih = (s) => { park(); bankKam(s.p, [560, 1040, 0.94], [560, 1030, 0.97]); ikili({ benBak: [1, 0], kizIfade: 'supheli', kizKol: KOL.capraz }); };
// 20 — "anneminki tercih değil, yönelim yani."
CK.yonelim = (s) => {
  koyAvlu(); kam([560, 1110, 0.95], [560, 1100, 0.98], s.p);
  anne({ x: 560, y: 1680, ifade: 'keyif', bak: [-1, 0.5], kolR: KOL.gogus[0], kolL: KOL.gogus[1], ikon: [['kalp', s.c.a + 0.5]] });
  ustte(() => { kedi(250, 1760, 0.66, { renk: 'tekir', faz: 0.4, bak: 1 }); kedi(860, 1760, 0.66, { renk: 'beyaz', faz: 1.4, bak: -1 }); kedi(400, 1840, 0.55, { renk: 'turuncu', faz: 2.4, bak: 1 }); });
};
// 21 — "Kadın köpeğe dokununca abdesti bozuluyor yani."
CK.abdest = (s) => {
  koyAvlu(); kam([560, 1100, 0.9], [560, 1090, 0.92], s.p);
  const td = kz('dokununca') + 0.1;
  const dx = lerp(1400, 650, yum((T - s.c.a) / (td - s.c.a)));
  anne({ x: 420, y: 1650, ifade: T > td ? 'sasir' : 'mutlu', zipla: T > td && T < td + 0.45 ? Math.sin((T - td) / 0.45 * PI) * 60 : 0, kolR: T > td ? [2.3, 0.6] : KOL.bel[0], kolL: T > td ? [2.3, 0.6] : KOL.bel[1], bak: [1, 0.4], ikon: T > td ? [['!', td]] : null });
  ustte(() => kopek(dx, 1870, 0.82, { cevir: -1, yuru: T < td }));
};
// 22 — ABONE OL
CK.abone = (s) => {
  koyAvlu(); kam([540, 1100, 0.86], [540, 1110, 0.88], s.p);
  ben({ x: 230, s: 0.8, ifade: 'mutlu', agiz: 0, kolR: [2.5 + Math.sin(T * 6) * 0.2, 0.3], kolL: KOL.yan[1] });
  kiz({ x: 530, s: 0.8, ifade: 'keyif', agiz: 0, kolR: KOL.sarilma[0], kolL: KOL.sarilma[1], gogus: kucakKedi() });
  anne({ x: 830, s: 0.8, ifade: 'mutlu', kolR: KOL.bel[0], kolL: KOL.bel[1] });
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
  if (!POST.logo) imza();
  logoKart(POST.logo || 0);
  altyazi(t);
  aboneCiz(POST.abone || 0);
  // çekim geçişi: kısa beyaz parlama yerine hafif kararma
  if (POST.siyah) { q.setTransform(1, 0, 0, 1, 0, 0); q.fillStyle = `rgba(0,0,0,${POST.siyah})`; q.fillRect(0, 0, W, H); }
  return cv.toDataURL('image/jpeg', 0.92);
}
function kamOnce(f, s) {
  const gercek = q; const sahte = new Proxy({}, { get: (o, k) => (k in gercek && typeof gercek[k] === 'function') ? () => (k === 'measureText' ? { width: 10 } : k.startsWith('create') ? { addColorStop() {} } : undefined) : undefined, set: () => true });
  const yedekQ = q; q = sahte; const yedekPost = { ...POST };
  try { f(s); } finally { q = yedekQ; KISILER.length = 0; UST.length = 0; POST = yedekPost; }
}
window.ciz = ciz;
