// SU İZİ — çekim listesi: her çekim {a, b, kam, dunya(), arayuz()}
// Göz yormasın: çekimler sakin, kamera yalnızca yavaşça yaklaşır; sarsıntı, ani zoom, flaş yok. Geçişler yumuşak (ana.js).
const ANL = { x: 540, y: 1060, R: 112 };                 // sahnedeki anlatıcı
const ANL_KAFA = [ANL.x, ANL.y - 1.3 * ANL.R];

// ---------------------------------------------------------------- yardımcılar
const kareNo = t => Math.min(SES.acik.length - 1, Math.max(0, Math.round(t * SES.fps)));
function sesAgiz(t, carp = 1) { const i = kareNo(t); return { acik: sinirla(SES.acik[i] * carp), sekil: SES.sekil[i] }; }
function anahtar(t, k) {
  if (t <= k[0][0]) return k[0][1].slice ? k[0][1].slice() : k[0][1];
  for (let i = 1; i < k.length; i++) if (t < k[i][0]) {
    const u = yumusak((t - k[i - 1][0]) / (k[i][0] - k[i - 1][0])), a = k[i - 1][1], b = k[i][1];
    return Array.isArray(a) ? a.map((v, j) => kar(v, b[j], u)) : kar(a, b, u);
  }
  const s = k[k.length - 1][1]; return s.slice ? s.slice() : s;
}
// kamera: dünya noktası (hx, hy) ekranda (sx, sy)'de, z kat büyük
function kamera(ctx, k) { ctx.translate(k.sx, k.sy); ctx.scale(k.z, k.z); ctx.translate(-k.hx, -k.hy); }
const ekrana = (k, [x, y]) => [k.sx + (x - k.hx) * k.z, k.sy + (y - k.hy) * k.z];
const kafaDunya = (p, dx, dy) => { const [x, y] = kafaMerkezi(p); return [x + dx * p.R, y + dy * p.R]; };
const icinde = (t, a, b) => t >= a && t < b;
const KS = (u, z, sy, zoom = 0.03) => ({ hx: ANL_KAFA[0], hy: ANL_KAFA[1], sx: 540, sy, z: z * (1 + zoom * yumusak(u)) });
const KD = (hx, hy, sy, z, zoom = 0.03) => u => ({ hx, hy, sx: 540, sy, z: z * (1 + zoom * yumusak(u)) });

// hikâyede ağzı oynayan: yalnız genç anlatıcı (kendi sözleri). Annenin sözleri de erkek anlatıcının sesiyle söylendiği için
// annenin ağzı oynamaz; sözleri konuşma balonunda verilir (anneBalon).
const KONUSMA = [[14.74, 15.0, 'anlatici'], [16.14, 17.12, 'anlatici']];
function anneBalon(ctx, k, m, x, y, w, h, alfa, s1, s2, boy = 48) {
  if (!m || alfa <= 0.01) return;
  const [hx, hy] = ekrana(k, kafaDunya(m, 0.3, -1.1));
  konusmaBalonu(ctx, x, y, w, h, hx, hy, alfa, c => {
    if (s2) { yaziKonturlu(c, s1, 0, -boy * 0.6, boy, KONTUR, 0); yaziKonturlu(c, s2, 0, boy * 0.6, boy, KONTUR, 0); }
    else yaziKonturlu(c, s1, 0, 0, boy, KONTUR, 0);
  });
}
const konusuyor = (kim, t) => KONUSMA.some(([a, b, k]) => k === kim && t >= a && t < b);

// ayakta duran kişi: zemin = ayak hizası
function kisi(x, zemin, R, t, faz = 0) {
  return {
    x, y: zemin - 5.89 * R, R, basEgim: Math.sin(t * 0.9 + faz) * 2.5, basY: 0, don: 0,
    goz: { tip: 'acik', bak: [0, 0] }, kas: { yuk: 0.2, kiz: 0 }, agiz: { acik: 0, gulum: 0.35 },
    kirp: ((t + faz * 1.37) % 3.6) < 0.11, elA: [-1.0, 3.3], elB: [1.0, 3.3],
    bacak: { A: [-0.5, 5.55], B: [0.5, 5.55] },
  };
}
// kanepede oturan kişi
function oturan(x, R, t, faz = 0) {
  const p = kisi(x, 0, R, t, faz);
  p.y = KANEPE_OTURAK + 12 - 3.15 * R; p.bacak = { oturma: true };
  p.elA = [-0.62, 3.72]; p.elB = [0.62, 3.72];
  return p;
}
function konus(p, kim, t, gulum = 0.15) {
  if (!konusuyor(kim, t)) return;
  const a = sesAgiz(t); a.gulum = gulum; p.agiz = a; p.basY += a.acik * 0.02;
}
function yuru(p, t, hiz = 1, faz = 0, guc = 1) {
  if (guc <= 0.001) return;
  const a = t * 7 * hiz + faz, s = Math.sin(a), c = Math.cos(a);
  p.bacak = { A: [-0.5 + 0.42 * s * guc, 5.55 - Math.max(0, c) * 0.28 * guc], B: [0.5 - 0.42 * s * guc, 5.55 - Math.max(0, -c) * 0.28 * guc] };
  p.y -= (1 - Math.abs(s)) * 0.04 * p.R * guc;
  p.elA = [p.elA[0] - 0.18 * s * guc, p.elA[1]]; p.elB = [p.elB[0] - 0.18 * s * guc, p.elB[1]];
}
const elleBelde = p => { p.elA = [-1.0, 2.3]; p.elB = [1.0, 2.3]; p.elTipA = p.elTipB = 'yumruk'; };   // dirsekler dışa
const kahkaha = (t, faz = 0, guc = 1) => ({ acik: (0.42 + 0.14 * Math.abs(Math.sin(t * 7.5 + faz))) * guc, sekil: 'A', gulum: 1 });
function olcekli(ctx, x, y, s, ciz) { if (s <= 0.01) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ciz(); ctx.restore(); }
function damla(ctx, x, y, s, renk = '#8fd3f4', alfa = 1) {        // ter damlası
  if (alfa <= 0.01 || s < 1) return;
  ctx.save(); ctx.globalAlpha = alfa; ctx.translate(x, y);
  ctx.beginPath(); ctx.moveTo(0, -s); ctx.bezierCurveTo(s * 0.5, -s * 0.2, s * 0.75, s * 0.35, 0, s * 0.75); ctx.bezierCurveTo(-s * 0.75, s * 0.35, -s * 0.5, -s * 0.2, 0, -s); ctx.closePath();
  boya(ctx, renk, KONTUR, Math.max(2.5, s * 0.16));
  ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.beginPath(); ctx.ellipse(-s * 0.18, s * 0.22, s * 0.1, s * 0.17, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
// büyütecin içinde göz (S1)
const gozIci = (c, r) => {
  c.beginPath(); c.moveTo(-r * 0.75, 0); c.quadraticCurveTo(0, -r * 0.62, r * 0.75, 0); c.quadraticCurveTo(0, r * 0.62, -r * 0.75, 0); c.closePath(); boya(c, '#ffffff', KONTUR, 6);
  daire(c, 0, 0, r * 0.3, '#7a5236', 5); daire(c, 0, 0, r * 0.13, KONTUR, 0); daire(c, -r * 0.08, -r * 0.1, r * 0.06, '#ffffff', 0);
};
// yakın planda ekrana uzanan kol (ocağı silen el): omuz ekran dışında, el (x, y)
function uzananKol(ctx, omuz, el, R, K, esya) {
  const dirsek = [kar(omuz[0], el[0], 0.55) + 0.5 * R, kar(omuz[1], el[1], 0.55) + 0.4 * R];
  tup(ctx, [omuz, dirsek, [kar(dirsek[0], el[0], 0.82), kar(dirsek[1], el[1], 0.82)]], 0.8 * R, K.ust.renk);
  ctx.lineCap = 'butt'; ctx.strokeStyle = K.ust.bant; ctx.lineWidth = 0.8 * R;
  const ux = el[0] - dirsek[0], uy = el[1] - dirsek[1], ul = Math.hypot(ux, uy);
  ctx.beginPath(); ctx.moveTo(el[0] - ux / ul * 0.42 * R, el[1] - uy / ul * 0.42 * R); ctx.lineTo(el[0] - ux / ul * 0.28 * R, el[1] - uy / ul * 0.28 * R); ctx.stroke();
  if (esya) esya(ctx, el, R);
  daire(ctx, el[0], el[1], 0.42 * R, K.deri, LW);
  for (let k = -1; k <= 1; k++) { ctx.beginPath(); ctx.moveTo(el[0] + k * 0.13 * R, el[1] - 0.05 * R); ctx.lineTo(el[0] + k * 0.13 * R, el[1] + 0.22 * R); ctx.strokeStyle = K.deriKoyu; ctx.lineWidth = 4; ctx.stroke(); }
}

// sahnedeki anlatıcı: orijinal videodan baş eğimi, başı indirme/kaldırma, göz kırpma, kaş, gülümseme + ses zarfından ağız
// mikrofon izleyicinin sağındaki elde (videodaki gibi), jestler soldaki elle
function sahnePoz(t) {
  const i = kareNo(t), ag = sesAgiz(t);
  ag.gulum = 0.25 + YUZ.gul[i] * 0.75;
  return {
    x: ANL.x, y: ANL.y, R: ANL.R,
    basEgim: YUZ.egim[i] * 0.8, basY: YUZ.egik[i] + ag.acik * 0.02, don: YUZ.don[i], basX: YUZ.don[i] * 0.04,
    goz: { tip: 'acik', bak: [YUZ.don[i] * 0.25, 0] }, kas: { yuk: 0.2 + YUZ.kas[i] * 0.8, kiz: 0 },
    agiz: ag, kirp: YUZ.kirp[i] === '1' || ((t % 3.9) < 0.1),
    elB: [0.72, 0.5], elTipB: 'yumruk', esyaB: (c, el, R) => mikrofon(c, el, R, -0.24),
    elA: [-1.0, 3.3], elTipA: 'acik', elAciA: derece(-30),
    bacak: { A: [-0.55, 5.55], B: [0.55, 5.55] },
  };
}

// ---------------------------------------------------------------- çekimler
const CEKIMLER = [
  // S1 — sahne: "Kadınların detay görmesine hayranım." → gözünü gösterir; büyüteçte göz
  {
    a: 0, b: 1.79, kam: u => KS(u, 1.3, 760),
    dunya(ctx, t, L, u) {
      ctx.save(); kamera(ctx, this.kam(u)); sahne(ctx, t);
      const p = sahnePoz(t);
      p.elA = anahtar(t, [[0.05, [-1.0, 3.3]], [0.4, [-0.95, -0.55]], [1.05, [-0.95, -0.55]], [1.35, [-0.3, 1.25]], [1.79, [-0.3, 1.3]]]);
      p.elTipA = t < 1.15 ? 'isaret' : 'acik'; p.elAciA = t < 1.15 ? derece(25) : derece(-80);
      if (t > 1.3) { p.goz.tip = 'mutlu'; p.kas.yuk = 0.5; }
      insanCiz(ctx, KARAKTER.anlatici, p, t);
      ctx.restore();
    },
    arayuz(ctx, t) { buyutec(ctx, 800, 400, 105, 0.8, belir(t, 0.45), gozIci); },
  },
  // S2 — sokak: "Bundan 10 sene önce bizimkiler Sivas'a köye gitti." → araba bavullarla yola çıkar, anlatıcı el sallar
  {
    a: 1.79, b: 4.15, kam: KD(560, 1300, 1000, 1.0),
    dunya(ctx, t, L, u) {
      ctx.save(); kamera(ctx, this.kam(u)); sokak(ctx, t);
      tabela(ctx, 960, 1392, 0.85, 'SİVAS', 'KÖY YOLU');
      const a = kisi(280, 1312, 58, t, 1);
      a.agiz.gulum = 0.9; a.goz.bak = [0.6, 0.2];
      if (t > 2.75) { a.elB = [1.45 + 0.25 * Math.sin(t * 9), 0.2]; a.elTipB = 'acik'; a.elAciB = derece(10 + 14 * Math.sin(t * 9)); a.goz.tip = t > 3.4 ? 'mutlu' : 'acik'; }
      insanCiz(ctx, KARAKTER.anlatici, a, t);
      const x = 600 + 780 * Math.pow(aralik(t, 3.0, 4.15), 1.6);
      araba(ctx, x, 1575, 1.05, 1, t);
      ctx.restore();
    },
    arayuz(ctx, t) { kart(ctx, 540, 300, 470, 120, '#f6b04a', '10 YIL ÖNCE', null, belir(t, 1.9), -2); },
  },
  // S3 — salon: "Ben de ev boş diye kız arkadaşımı çağırdım." → telefon, "EV BOŞ!", kapıda kız arkadaş
  {
    a: 4.15, b: 5.91, kam: KD(540, 1330, 1290, 1.0),
    dunya(ctx, t, L, u) {
      ctx.save(); kamera(ctx, this.kam(u));
      salon(ctx, t, yumusak(aralik(t, 5.0, 5.35)), 0);
      kanepeArka(ctx, 600, 1010);
      if (t > 5.05) {                                // kapı aralığında beliren kız arkadaş
        ctx.save(); ctx.beginPath(); ctx.rect(105, 460, 195, 780); ctx.clip();
        const k = kisi(kar(-40, 190, yumusak(aralik(t, 5.1, 5.6))), 1192, 66, t, 2);
        yuru(k, t, 1, 0, 1 - aralik(t, 5.5, 5.65));
        k.goz.bak = [0.7, 0]; k.agiz.gulum = 0.9;
        k.elA = [-1.45, 0.1 + 0.15 * Math.sin(t * 9)]; k.elTipA = 'acik'; k.elAciA = derece(-15);
        insanCiz(ctx, KARAKTER.kiz, k, t);
        ctx.restore();
      }
      const a = kisi(620, 1330, 84, t, 1);
      a.elB = [0.55, -0.35]; a.elTipB = 'yumruk'; a.esyaB = telefonEl;
      a.agiz = t < 5.0 ? { acik: 0.25 + 0.15 * Math.abs(Math.sin(t * 6)), sekil: 'E', gulum: 0.8 } : { acik: 0, gulum: 1 };
      a.goz.tip = t > 4.5 && t < 4.98 ? 'mutlu' : 'acik'; a.kas.yuk = 0.6;
      a.goz.bak = t > 5.05 ? [-0.85, 0] : [0, 0]; a.don = t > 5.05 ? -0.45 * yumusak(aralik(t, 5.05, 5.3)) : 0;
      insanCiz(ctx, KARAKTER.anlatici, a, t);
      ctx.restore();
    },
    arayuz(ctx, t, L, u) {
      kart(ctx, 760, 420, 330, 120, '#ffd23f', 'EV BOŞ!', null, belir(t, 4.5) * (1 - aralik(t, 5.0, 5.2)), 4, '#ffffff');
      const k = this.kam(u), [x, y] = ekrana(k, [200, 620]);
      for (let i = 0; i < 3; i++) {
        const tt = t - 5.35 - i * 0.16; if (tt <= 0) continue;
        kalp(ctx, x + (i - 1) * 70, y - tt * 90, 34 - i * 4, Math.max(0, 1 - tt / 1.2));
      }
      sfxYazi(ctx, 'DİNG DONG', x + 90, y - 170, 54, -6, belir(t, 4.98, 0.3), '#ffe58a', 1 - aralik(t, 5.5, 5.75));
    },
  },
  // S4 — kanepe: "Bir hafta yedik, içtik, takıldık." → pizza, kahkaha, takvimde günler çizilir
  {
    a: 5.91, b: 7.17, kam: KD(780, 1050, 960, 1.12),
    dunya(ctx, t, L, u) {
      ctx.save(); kamera(ctx, this.kam(u));
      salon(ctx, t, 0, 7 * aralik(t, 6.02, 7.12));
      kanepeArka(ctx, 600, 1010);
      const a = oturan(705, 80, t, 1), k = oturan(905, 72, t, 2);
      a.elA = [-0.45, 1.25 + 0.15 * Math.sin(t * 5)]; a.elTipA = 'yumruk'; a.esyaA = pizzaEl;
      a.agiz = { acik: 0.2 + 0.15 * Math.abs(Math.sin(t * 8)), sekil: 'O', gulum: 0.8 }; a.goz.bak = [0.3, 0];
      k.agiz = kahkaha(t, 1, 0.8); k.goz.tip = 'mutlu'; k.elB = [0.35, 1.6]; k.elTipB = 'acik'; k.elAciB = derece(-160);
      k.basY = 0.03 * Math.abs(Math.sin(t * 7.5));
      insanCiz(ctx, KARAKTER.kiz, k, t); insanCiz(ctx, KARAKTER.anlatici, a, t);
      pizzaKutusu(ctx, 800, 1380, 120);
      ctx.restore();
    },
    arayuz(ctx, t) { kart(ctx, 760, 260, 330, 110, '#ffffff', '7 GÜN', null, belir(t, 6.2), 3, STIL.sari); },
  },
  // S5 — ocak yakın plan: "Kızcağız sağ olsun, son gün evi de temizledi." → bez döner, cam pırıl pırıl
  {
    a: 7.17, b: 9.09, kam: KD(540, 920, 820, 1.0, 0.04),
    dunya(ctx, t, L, u) {
      ctx.save(); kamera(ctx, this.kam(u));
      ocakYakin(ctx, t, 0.9 * (1 - yumusak(aralik(t, 7.3, 8.6))), yumusak(aralik(t, 8.3, 8.8)));
      const a = (t - 7.17) * 5.2, el = [560 + Math.cos(a) * 190, 900 + Math.sin(a) * 260 + (t - 7.17) * 60];
      const buyukBez = (c, e, R) => bezEl(c, [e[0], e[1] + 0.25 * R], R * 1.9);
      if (t < 8.75) uzananKol(ctx, [1180, 1800], el, 150, KARAKTER.kiz, buyukBez);
      else uzananKol(ctx, [1180, 1800], [kar(el[0], 1350, aralik(t, 8.75, 9.09)), kar(el[1], 1850, aralik(t, 8.75, 9.09))], 150, KARAKTER.kiz, buyukBez);
      ctx.restore();
    },
    arayuz(ctx, t) {
      const g = belir(t, 8.62, 0.35);
      isilti(ctx, 300, 500, 60, g); isilti(ctx, 800, 760, 44, belir(t, 8.7, 0.35)); isilti(ctx, 420, 1100, 50, belir(t, 8.78, 0.35));
    },
  },
  // S6 — salon: "Ertesi gün bizimkiler geldi." → kapı açılır, anne baba bavullarla girer, anlatıcı masum el sallar
  {
    a: 9.09, b: 10.4, kam: KD(540, 1330, 1290, 1.0),
    dunya(ctx, t, L, u) {
      ctx.save(); kamera(ctx, this.kam(u));
      salon(ctx, t, yumusak(aralik(t, 9.25, 9.6)), 0);
      kanepeArka(ctx, 600, 1010);
      if (t > 9.3) {
        ctx.save(); ctx.beginPath(); ctx.rect(105, 460, 195, 780); ctx.clip();
        const b = kisi(kar(-60, 250, yumusak(aralik(t, 9.55, 10.3))), 1196, 66, t, 3);
        yuru(b, t, 1, 1, 1 - aralik(t, 10.2, 10.35)); b.elB = [1.0, 3.0]; b.esyaB = bavulEl('#3f7cc0'); b.goz.bak = [0.7, 0];
        insanCiz(ctx, KARAKTER.baba, b, t);
        const m = kisi(kar(-60, 160, yumusak(aralik(t, 9.35, 10.0))), 1192, 62, t, 4);
        yuru(m, t, 1, 0, 1 - aralik(t, 9.9, 10.05)); m.elB = [1.0, 3.0]; m.esyaB = bavulEl('#e0a33c', 1.4, 1.1); m.goz.bak = [0.8, 0.1]; m.agiz.gulum = 0.5;
        insanCiz(ctx, KARAKTER.anne, m, t);
        ctx.restore();
      }
      const a = kisi(620, 1330, 84, t, 1);
      const don = yumusak(aralik(t, 9.4, 9.7));
      a.don = -0.5 * don; a.goz.bak = [-0.85 * don, 0]; a.agiz = { acik: 0, gulum: 1 }; a.kas.yuk = 0.7;
      if (t > 9.6) { a.elA = [-1.5 - 0.2 * Math.sin(t * 9), 0.0]; a.elTipA = 'acik'; a.elAciA = derece(-10 + 14 * Math.sin(t * 9)); }
      insanCiz(ctx, KARAKTER.anlatici, a, t);
      ctx.restore(); this.poz = a;
    },
    arayuz(ctx, t, L, u) {
      const k = this.kam(u), [x, y] = ekrana(k, kafaDunya(this.poz, 1.0, -0.55));
      damla(ctx, x, y + 20 * aralik(t, 9.8, 10.4), 20, '#8fd3f4', belir(t, 9.8, 0.3));
    },
  },
  // S7 — mutfak: anne girer, ocağa bakar; "5 DK SONRA"; "OĞLUM!"; anlatıcı gelir; "Sen bu eve bir kız mı getirdin?"
  {
    a: 10.4, b: 14.69, kam: KD(600, 1450, 1030, 1.15),
    dunya(ctx, t, L, u) {
      ctx.save(); kamera(ctx, this.kam(u)); mutfak(ctx, t);
      const m = kisi(kar(-120, 420, yumusak(aralik(t, 10.45, 11.35))), 1745, 74, t, 4);
      yuru(m, t, 1, 0, 1 - aralik(t, 11.2, 11.4));
      m.goz.bak = [0.8, 0.75]; m.basY = 0.06; m.don = 0.4; m.agiz.gulum = 0;
      if (t > 11.5) { m.goz.tip = 'yari'; m.kas = { yuk: 0, kiz: 0.6 }; m.parilti = belir(t, 11.6, 0.3) * (1 - aralik(t, 12.2, 12.5)); }
      if (icinde(t, 12.4, 12.95)) {                   // "OĞLUM!" diye seslenir
        m.don = 0.6; m.goz.bak = [0.9, 0]; m.goz.tip = 'acik'; m.basY = 0;
        m.agiz = { acik: 0, gulum: 0 }; m.elB = [1.6, 0.15]; m.elTipB = 'isaret'; m.elAciB = derece(8);   // el işaretiyle çağırır (ağız kapalı)
      }
      if (t > 12.95) {                               // sorgu: eller belde, kısık göz
        elleBelde(m); m.don = 0.5; m.goz = { tip: 'yari', bak: [0.9, 0] }; m.kas = { yuk: 0.1, kiz: 0.7 }; m.basY = 0; m.agiz = { acik: 0, gulum: -0.2 };
        konus(m, 'anne', t, -0.1);
      }
      insanCiz(ctx, KARAKTER.anne, m, t);
      if (t > 12.75) {
        const a = kisi(kar(1250, 870, yumusak(aralik(t, 12.8, 13.5))), 1755, 84, t, 1);
        yuru(a, t, 1, 2, 1 - aralik(t, 13.35, 13.55));
        a.don = -0.5; a.goz.bak = [-0.85, 0]; a.agiz = { acik: 0, gulum: 0.7 }; a.kas.yuk = 0.6;
        if (t > 13.6) { a.agiz = { acik: 0.15, sekil: 'O', gulum: 0 }; a.goz.tip = 'genis'; a.kas.yuk = 0.9; }
        insanCiz(ctx, KARAKTER.anlatici, a, t);
      }
      ctx.restore(); this.m = m;
    },
    arayuz(ctx, t, L, u) {
      kart(ctx, 540, 300, 440, 120, '#8fd3f4', '5 DK SONRA', null, belir(t, 11.7) * (1 - aralik(t, 12.3, 12.55)), -2);
      const k = this.kam(u), [x, y] = ekrana(k, kafaDunya(this.m, 1.4, -1.6));
      bagirmaBalonu(ctx, x + 120, y - 60, 330, 170, x, y + 30, belir(t, 12.45, 0.3) * (1 - aralik(t, 12.9, 13.1)), 'OĞLUM!');
      anneBalon(ctx, k, this.m, 560, 420, 620, 230, belir(t, 13.0), 'Sen bu eve', 'bir kız mı getirdin?', 50);
    },
  },
  // S8 — mutfak ikili: "Hayır." — "Doğru söyle." — "Valla billa getirmedim." (ter) — "Evladım, boşuna yemin etme."
  {
    a: 14.69, b: 19.0, kam: KD(645, 1450, 1000, 1.4),
    dunya(ctx, t, L, u) {
      ctx.save(); kamera(ctx, this.kam(u)); mutfak(ctx, t);
      const m = kisi(440, 1745, 74, t, 4);
      elleBelde(m); m.don = 0.5; m.goz = { tip: 'yari', bak: [0.9, 0] }; m.kas = { yuk: 0.1, kiz: 0.7 }; m.agiz = { acik: 0, gulum: -0.15 };
      if (t > 15.25 && t < 16.1) {                   // "Doğru söyle": öne eğilip parmak sallar
        m.elB = [1.45, 1.0 + 0.1 * Math.sin(t * 10)]; m.elTipB = 'isaret'; m.elAciB = derece(20); m.egim = 4;
      }
      if (t > 17.4) {                                // "Evladım, boşuna yemin etme": yavaşça parmak sallar, bilmiş gülümseme
        m.elB = [1.25 + 0.18 * Math.sin(t * 6), 0.55]; m.elTipB = 'isaret'; m.elAciB = derece(10);
        m.goz.tip = 'yari'; m.kas = { yuk: 0.55, kiz: 0 }; m.agiz.gulum = 0.5; m.parilti = belir(t, 17.6, 0.3) * (1 - aralik(t, 18.4, 18.7));
      }
      konus(m, 'anne', t, t > 17.4 ? 0.4 : -0.1);
      const a = kisi(850, 1755, 84, t, 1);
      a.don = -0.5; a.goz.bak = [-0.85, 0]; a.kas.yuk = 0.75; a.agiz = { acik: 0, gulum: 0.55 };
      if (icinde(t, 14.7, 15.25)) { a.basX = 0.08 * Math.sin((t - 14.7) * 16); }            // "hayır" (baş sallar)
      if (t > 16.05) {                                // "valla billa": el kalpte, öbür el yemin için kalkık
        a.elA = anahtar(t, [[16.05, [-1.0, 3.3]], [16.3, [-0.35, 1.35]]]); a.elTipA = 'acik'; a.elAciA = derece(-100);
        a.elB = anahtar(t, [[16.05, [1.0, 3.3]], [16.35, [1.8, -0.55]]]); a.elTipB = 'acik'; a.elAciB = derece(5);
        a.goz.tip = t < 17.3 ? 'acik' : 'genis'; a.kas.yuk = 1;
      }
      if (t > 17.5) { a.elB = anahtar(t, [[17.5, [1.8, -0.55]], [17.9, [1.0, 3.3]]]); a.agiz = { acik: 0.1, sekil: 'O', gulum: -0.2 }; }
      konus(a, 'anlatici', t, 0.4);
      insanCiz(ctx, KARAKTER.anne, m, t); insanCiz(ctx, KARAKTER.anlatici, a, t);
      ctx.restore(); this.poz = a; this.m = m;
    },
    arayuz(ctx, t, L, u) {
      const k = this.kam(u), [x, y] = ekrana(k, kafaDunya(this.poz, -0.95, -0.6));
      damla(ctx, x, y + 24 * aralik(t, 16.3, 17.2), 24, '#8fd3f4', belir(t, 16.3, 0.3) * (1 - aralik(t, 17.3, 17.6)));
      const [x2, y2] = ekrana(k, kafaDunya(this.poz, 1.0, -0.8));
      damla(ctx, x2, y2 + 24 * aralik(t, 16.6, 17.5), 20, '#8fd3f4', belir(t, 16.6, 0.3) * (1 - aralik(t, 17.4, 17.7)));
      anneBalon(ctx, k, this.m, 380, 430, 460, 170, belir(t, 15.3) * solar(t, 16.2), 'Doğru söyle!', null, 56);
      anneBalon(ctx, k, this.m, 440, 420, 620, 230, belir(t, 17.45), 'Evladım, boşuna', 'yemin etme.', 50);
    },
  },
  // S9 — annenin yakın planı: "Benim mal oğlum…" → bilmiş gülümseme, gözlük parlar
  {
    a: 19.0, b: 20.15, kam: KD(560, 1110, 720, 1.55),
    dunya(ctx, t, L, u) {
      ctx.save(); kamera(ctx, this.kam(u)); mutfak(ctx, t);
      const m = kisi(560, 1745, 90, t, 4);
      m.don = 0.25; m.goz = { tip: 'yari', bak: [0.5, 0] }; m.kas = { yuk: 0.6, kiz: 0 }; m.agiz = { acik: 0, gulum: 0.6 };
      m.elB = [1.35 + 0.12 * Math.sin(t * 5), 0.5]; m.elTipB = 'isaret'; m.elAciB = derece(15);
      m.elA = [-0.9, 2.6]; m.elTipA = 'yumruk';
      m.parilti = belir(t, 19.25, 0.3) * (1 - aralik(t, 19.8, 20.1));
      insanCiz(ctx, KARAKTER.anne, m, t);
      ctx.restore(); this.m = m;
    },
    arayuz(ctx, t, L, u) { anneBalon(ctx, this.kam(u), this.m, 600, 330, 600, 190, belir(t, 19.1), 'Benim mal oğlum…', null, 56); },
  },
  // S10 — ocak yakın plan: "…bu gri set üstü ocağa su izi bırakmadan silemez." → büyüteç tarar: iz yok; "OĞLUM SİLSE" ekinde izler; "SU İZİ: 0"
  {
    a: 20.15, b: 23.6, kam: KD(540, 920, 820, 1.0, 0.04),
    dunya(ctx, t, L, u) {
      ctx.save(); kamera(ctx, this.kam(u)); ocakYakin(ctx, t, 0, 1); ctx.restore();
    },
    arayuz(ctx, t, L, u) {
      kart(ctx, 540, 175, 560, 100, '#c9ccd2', 'GRİ SET ÜSTÜ OCAK', null, belir(t, 20.35), -1, '#ffffff');
      // büyüteç camın üstünde yavaşça gezinir: içi tertemiz
      const bx = anahtar(t, [[20.4, 300], [21.2, 760], [22.0, 380]]), by = anahtar(t, [[20.4, 1160], [21.2, 640], [22.0, 560]]);
      buyutec(ctx, bx, by, 120, 0.8, belir(t, 20.35) * (1 - aralik(t, 21.95, 22.25)), (c, r) => {
        c.fillStyle = 'rgba(125,129,136,0.5)'; c.fillRect(-r, -r, 2 * r, 2 * r); isilti(c, r * 0.2, -r * 0.1, r * 0.35, 0.8);
      });
      // ek: "OĞLUM SİLSE" — su izli ocak
      const e = belir(t, 21.55) * (1 - aralik(t, 23.0, 23.35));
      if (e > 0.01) {
        ctx.save(); ctx.translate(800, 1040); ctx.scale(e, e); ctx.rotate(derece(4));
        ctx.fillStyle = 'rgba(58,42,34,0.25)'; ctx.beginPath(); ctx.roundRect(-182, -182, 380, 420, 26); ctx.fill();
        ctx.beginPath(); ctx.roundRect(-190, -190, 380, 420, 26); boya(ctx, '#fffaf0', KONTUR, 7);
        ctx.font = `800 36px ${YAZI_TIPI}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = KONTUR; ctx.fillText('OĞLUM SİLSE:', 0, -150);
        ctx.save(); ctx.beginPath(); ctx.roundRect(-160, -120, 320, 330, 18); ctx.clip();
        ctx.translate(-160, -120); ctx.scale(320 / 1080, 330 / 1300); ctx.translate(0, -300); ocakYakin(ctx, t, 1, 0);
        ctx.restore();
        ctx.restore();
      }
      // damga: "SU İZİ: 0"
      const d = belir(t, 22.25, 0.35);
      if (d > 0.01) {
        ctx.save(); ctx.translate(430, 700); ctx.rotate(derece(-9)); ctx.scale(d, d);
        ctx.beginPath(); ctx.roundRect(-210, -62, 420, 124, 22); boya(ctx, 'rgba(255,255,255,0.92)', '#3f9a54', 10);
        yaziKonturlu(ctx, 'SU İZİ: 0', 0, 4, 64, '#5fb84a', 6);
        ctx.restore();
      }
    },
  },
  // S11 — sahne: "Ya, ha ha…" → kahkaha; argo kelimede eli ağzında (#?! balonu, ses bıp); sonra kollarını açar
  {
    a: 23.6, b: 27.4, kam: u => KS(u, 1.22, 780, 0.025),
    dunya(ctx, t, L, u) {
      ctx.save(); kamera(ctx, this.kam(u)); sahne(ctx, t);
      const p = sahnePoz(t);
      p.goz.tip = 'mutlu'; p.kas.yuk = 0.6;
      if (t < 24.42) p.agiz = kahkaha(t, 0, 0.9);
      else if (t < 25.45) {                          // sansür: eli ağzında
        p.agiz = { acik: 0, gulum: 1 };
        p.elA = anahtar(t, [[24.3, [-1.0, 3.3]], [24.5, [-0.15, -0.72]]]); p.elTipA = 'acik'; p.elAciA = derece(-95);
      } else {
        p.agiz = kahkaha(t, 0, 0.55);
        p.elA = anahtar(t, [[25.45, [-0.15, -0.72]], [25.85, [-1.75, 1.6]]]); p.elTipA = 'acik'; p.elAciA = derece(-40);
        p.basEgim += 4 * Math.sin(t * 2);
      }
      insanCiz(ctx, KARAKTER.anlatici, p, t);
      ctx.restore(); this.p = p;
    },
    arayuz(ctx, t, L, u) {
      const k = this.kam(u), [x, y] = ekrana(k, kafaDunya(this.p, 1.3, -1.25));
      const e = belir(t, 24.45, 0.3) * (1 - aralik(t, 25.3, 25.55));
      if (e > 0.01) { konusmaBalonu(ctx, x + 130, y - 70, 260, 160, x - 10, y + 40, e, c => hamLaf(c, 120)); }
    },
  },
];
