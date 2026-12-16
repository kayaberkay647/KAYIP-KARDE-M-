// PROTOKOL — çekim listesi: her çekim {a, b, kam, dunya(), arayuz()}
// Göz yormasın: kamera yalnızca yavaşça yaklaşır; sarsıntı, ani zoom, flaş yok. Geçişler yumuşak (ana.js).
// Not: çekim nesnesinde durum saklarken this.a / this.b KULLANILMAZ (çekimin başlangıç/bitişidir) → this.poz, this.k…
const VAIZ = { x: 540, R: 125 };
VAIZ.y = KURSU.oturak + 12 - 3.15 * VAIZ.R;
const VAIZ_KAFA = [VAIZ.x, VAIZ.y - 1.3 * VAIZ.R];

// ---------------------------------------------------------------- yardımcılar
const kareNo = t => Math.min(SES.acik.length - 1, Math.max(0, Math.round(t * SES.fps)));
function sesAgiz(t, carp = 1) { const i = kareNo(t); return { acik: sinirla(SES.acik[i] * carp), sekil: SES.sekil[i] }; }
function kamera(ctx, k) { ctx.translate(k.sx, k.sy); ctx.scale(k.z, k.z); ctx.translate(-k.hx, -k.hy); }
const ekrana = (k, [x, y]) => [k.sx + (x - k.hx) * k.z, k.sy + (y - k.hy) * k.z];
const kafaDunya = (p, dx, dy) => { const [x, y] = kafaMerkezi(p); return [x + dx * p.R, y + dy * p.R]; };
const KD = (hx, hy, sy, z, zoom = 0.03) => u => ({ hx, hy, sx: 540, sy, z: z * (1 + zoom * yumusak(u)) });
const gecis = (t, a, b) => yumusak(aralik(t, a, b));
const karN = (a, b, u) => a.map((v, i) => kar(v, b[i], u));

function kisi(x, zemin, R, t, faz = 0) {
  return {
    x, y: zemin - 5.89 * R, R, basEgim: Math.sin(t * 0.9 + faz) * 2, basY: 0, don: 0,
    goz: { tip: 'acik', bak: [0, 0] }, kas: { yuk: 0.2, kiz: 0 }, agiz: { acik: 0, gulum: 0.2 },
    kirp: ((t + faz * 1.37) % 3.6) < 0.11, elA: [-1.05, 3.3], elB: [1.05, 3.3],
    bacak: { A: [-0.5, 5.55], B: [0.5, 5.55] },
  };
}
function yuru(p, t, hiz, genlik) {
  const f = t * Math.PI * 2 * hiz, s = Math.sin(f);
  p.bacak = { A: [-0.5, 5.55 - 0.22 * Math.max(0, s) * genlik], B: [0.5, 5.55 - 0.22 * Math.max(0, -s) * genlik] };
  p.egim = (p.egim || 0) + 2 * s * genlik; p.y -= 0.05 * p.R * Math.abs(s) * genlik;
  p.elA = karN(p.elA, [-1.05 - 0.15 * s, 3.25], genlik); p.elB = karN(p.elB, [1.05 - 0.15 * s, 3.25], genlik);
}
// anahtar karelerle kol: [[t, [x, y], tip, açı(derece)|null], ...] → {el, tip, aci}
function kolKare(t, k) {
  if (t <= k[0][0]) return { el: k[0][1], tip: k[0][2], aci: k[0][3] == null ? undefined : derece(k[0][3]) };
  for (let i = 1; i < k.length; i++) if (t < k[i][0]) {
    const u = yumusak((t - k[i - 1][0]) / (k[i][0] - k[i - 1][0])), a = k[i - 1], b = k[i];
    const s = u < 0.5 ? a : b;
    return { el: karN(a[1], b[1], u), tip: s[2], aci: s[3] == null ? undefined : derece(s[3]) };
  }
  const s = k[k.length - 1]; return { el: s[1], tip: s[2], aci: s[3] == null ? undefined : derece(s[3]) };
}
const DIZ_A = [-0.62, 3.55], DIZ_B = [0.62, 3.55];        // vaizin elleri dizinde
const ACIK_EL = [-1.6, 0.4], ISARET_EL = [-1.6, 0.15];      // anlatırken kalkan el / işaret parmağı
const AVUC_A = [-1.95, 1.0], AVUC_B = [1.95, 1.0];          // iki avuç yana açık ("hiç mi…?")

// ---------------------------------------------------------------- vaiz (cami içinde, kürsüde): orijinal videodan baş
// eğimi, iniş-kalkış, dönüş ve kaş (güçlü yumuşatılmış); ağız ses zarfından; kollar konuşmaya göre anahtar karelerle
function vaizPoz(t) {
  const i = kareNo(t), ag = sesAgiz(t);
  ag.gulum = 0.18 + YUZ.gul[i] * 0.25;
  return {
    x: VAIZ.x, y: VAIZ.y, R: VAIZ.R,
    basEgim: YUZ.egim[i] * 0.8, basY: YUZ.egik[i] + ag.acik * 0.02, don: YUZ.don[i] * 0.7, basX: YUZ.don[i] * 0.03,
    goz: { tip: 'acik', bak: [YUZ.don[i] * 0.3, 0], kapak: 0.18 }, kas: { yuk: 0.3 + Math.max(0, YUZ.kas[i]) * 0.6, kiz: 0 },
    agiz: ag, kirp: ((t + 1.6) % 3.7) < 0.1 || ((t + 1.3) % 5.3) < 0.09,
    elA: DIZ_A, elB: DIZ_B, bacak: { oturma: true },
  };
}
function vaizCekimi(a, b, z, sy, kolA, kolB, ayar, ek) {
  return {
    a, b, kam: u => ({ hx: VAIZ_KAFA[0], hy: VAIZ_KAFA[1], sx: 540, sy, z: z * (1 + 0.03 * yumusak(u)) }),
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k);
      camiIc(ctx, t); kursuArka(ctx); kursuOturak(ctx);
      const p = vaizPoz(t);
      if (kolA) { const r = kolA(t); p.elA = r.el; p.elTipA = r.tip; p.elAciA = r.aci; }
      if (kolB) { const r = kolB(t); p.elB = r.el; p.elTipB = r.tip; p.elAciB = r.aci; }
      if (ayar) ayar(p, t);
      insanCiz(ctx, KARAKTER.vaiz, p, t);
      kursuKol(ctx);
      ctx.restore(); this.k = k; this.poz = p;
    },
    arayuz: ek || (() => { }),
  };
}

// ---------------------------------------------------------------- cenaze namazı (avlu): saflar, imam, tabut
const SAFLAR = [
  { zemin: 1120, R: 46, xs: [110, 290, 470, 650, 830, 1010] },     // arka saf
  { zemin: 1215, R: 52, xs: [200, 385, 570, 755, 940] },
  { zemin: 1320, R: 60, xs: [100, 270, 440, 610, 780, 950] },      // ön saf
];
const CEMAAT_KISI = [];
{
  const r = rastgele(29);
  SAFLAR.forEach((s, si) => s.xs.forEach((x, i) => CEMAAT_KISI.push({
    x0: x, zemin: s.zemin, R: s.R, saf: si, K: CEMAAT[(si * 3 + i * 5) % CEMAAT.length], faz: r() * 6,
    yon: x < 540 ? -1 : 1, gecikme: si * 0.18 + r() * 0.35,
  })));
}
const IMAM = { x: 250, zemin: 1660, R: 68 };
const ON_SAF_YERI = 525;
const zeminR = z => 42 + (z - 1060) * (18 / 260);

// protokol adamının yolu (tüm cenaze çekimlerinde aynı zaman çizelgesi): [t, x, zemin]
const ADAM_YOL = [
  [4.5, 1640, 1060], [6.85, 1170, 1060], [7.4, 740, 1095], [7.95, 600, 1168], [8.5, 535, 1268], [8.85, 535, 1268], [9.85, 525, 1320],
  [24.9, 525, 1320], [25.6, 600, 1250], [26.4, 850, 1170], [27.1, 1100, 1120],
  [34.1, 1100, 1120], [34.75, 800, 1170], [35.3, 580, 1250], [35.95, 525, 1320],
];
const SAF_YERI = { 0: 1100, 2: ON_SAF_YERI };                // adamın girdiği saf yerleri (arka safın ucu / ön saf)
// "yarma": adam saflar arasından geçerken insanlar yana itilir (yalnız bu aralıklarda; yumuşak açılıp kapanır)
const YARMA = [[6.75, 9.75], [24.8, 27.0], [34.0, 35.85]];
const yarma = t => YARMA.reduce((m, [a, b]) => Math.max(m, gecis(t, a, a + 0.35) * (1 - gecis(t, b - 0.35, b))), 0);
function adamYeri(t) {
  const k = ADAM_YOL;
  if (t <= k[0][0]) return { x: k[0][1], zemin: k[0][2], hiz: 0, yon: 0 };
  for (let i = 1; i < k.length; i++) if (t < k[i][0]) {
    const a = k[i - 1], b = k[i], u = (t - a[0]) / (b[0] - a[0]), hareket = a[1] !== b[1] || a[2] !== b[2];
    const v = hareket ? u : 0;
    return { x: kar(a[1], b[1], v), zemin: kar(a[2], b[2], v), hiz: hareket ? 1 : 0, yon: Math.sign(b[2] - a[2]) };
  }
  const s = k[k.length - 1]; return { x: s[1], zemin: s[2], hiz: 0, yon: 0 };
}
const kiyamA = [-0.32, 2.3], kiyamB = [0.3, 2.38];

// cenaze sahnesini çiz. o: { dizilme(t)→0..1, kiyam(t)→0..1, adam(p,t) (pozu ayarla), imam(p,t), kisi(p,c,t,yakin) , tabutIsik }
function cenazeCiz(ctx, t, o = {}) {
  cenazeAvlu(ctx, t);
  const ay = adamYeri(t), gorunur = t >= 4.6;
  const kiyam = o.kiyam ? o.kiyam(t) : 1;
  const yr = gorunur ? yarma(t) : 0;
  const ciz = [];
  for (const c of CEMAAT_KISI) {
    let x = c.x0;
    let itil = 0;
    // safa sıkışma: adam bir safa girince komşular yana kayar
    if (gorunur && SAF_YERI[c.saf] !== undefined) {
      const sy = SAF_YERI[c.saf], sik = sinirla(1 - Math.abs(ay.zemin - c.zemin) / 55) * sinirla(1 - Math.abs(ay.x - sy) / 90);
      const d = c.x0 - sy, f = Math.abs(d) < 120 ? 1 : Math.abs(d) < 300 ? 0.45 : 0.2; x += Math.sign(d) * 48 * sik * f;
    }
    // "adamı yararak": önündeki saflar yol açar (yana itilir, o geçince yerine döner)
    if (yr > 0) {
      const dz = (c.zemin - ay.zemin) * (ay.yon || 1), onde = dz > -10 ? sinirla(1 - dz / 300) : sinirla(1 + (dz + 10) / 90);
      const dxm = c.x0 - ay.x; itil = yr * onde * Math.exp(-Math.pow(dxm / 170, 2));
      x += Math.sign(dxm || 1) * 140 * itil;
    }
    const p = kisi(x, c.zemin, c.R, t, c.faz);
    // dizilme: yandan yürüyerek yerine gelir
    const dz = o.dizilme ? o.dizilme(t, c) : 1;
    if (dz < 1) { p.x = c.x0 + c.yon * 260 * (1 - yumusak(dz)); yuru(p, t + c.faz, 1.1, 1 - aralik(dz, 0.85, 1)); }
    p.elA = karN([-1.05, 3.3], kiyamA, kiyam); p.elB = karN([1.05, 3.3], kiyamB, kiyam);
    p.goz = kiyam > 0.5 ? { tip: 'acik', bak: [0, 0.6], kapak: 0.42 } : { tip: 'acik', bak: [0, 0.2] };
    p.agiz = { acik: 0, gulum: 0.1 };
    // itilen: yana eğilir, şaşkın bakar; yakındakiler dönüp bakar
    const dx = p.x - ay.x, dzm = Math.abs(c.zemin - ay.zemin);
    const yakin = Math.max(itil, gorunur && ay.hiz > 0 ? sinirla(1 - Math.abs(dx) / 160) * sinirla(1 - dzm / 75) : 0);
    if (itil > 0.12 || yakin > 0.3) {
      p.egim = (p.egim || 0) + Math.sign(dx || 1) * 11 * yakin;
      p.goz = { tip: 'genis', bak: [-Math.sign(dx) * 0.8, 0] }; p.kas = { yuk: 0.6, kiz: 0 }; p.agiz = { acik: 0.25, sekil: 'O', gulum: 0 };
    } else if (gorunur && ay.hiz > 0 && dzm < 260) {
      p.goz = { tip: 'acik', bak: [Math.sign(ay.x - p.x) * 0.8, 0] }; p.kas = { yuk: 0.1, kiz: 0.4 };
    }
    if (o.kisi) o.kisi(p, c, t, yakin, ay);
    ciz.push([c.zemin, () => insanCiz(ctx, c.K, p, t)]);
  }
  // imam (vaiz): tabutun arkasında, eller bağlı, başı önde
  const im = kisi(IMAM.x, IMAM.zemin, IMAM.R, t, 0.3);
  im.elA = kiyamA; im.elB = kiyamB; im.goz = { tip: 'acik', bak: [0, 0.7], kapak: 0.45 }; im.agiz = { acik: 0, gulum: 0.1 };
  if (o.imam) o.imam(im, t);
  ciz.push([IMAM.zemin, () => insanCiz(ctx, KARAKTER.vaiz, im, t)]);
  // protokol adamı
  let adam = null;
  if (gorunur) {
    adam = kisi(ay.x, ay.zemin, zeminR(ay.zemin) * 1.1, t, 1.7);   // kelli felli: biraz iri
    adam.goz = { tip: 'yari', bak: [0, 0] }; adam.basY = -0.06; adam.kas = { yuk: 0.15, kiz: 0 }; adam.agiz = { acik: 0, gulum: 0.35, smirk: 0.6 };
    adam.elA = [-1.02, 3.25]; adam.elB = [1.02, 3.25];
    if (ay.hiz > 0) yuru(adam, t, t < 6.85 ? 0.85 : 1.2, 1);
    if (o.adam) o.adam(adam, t, ay);
    const a_ = adam;
    ciz.push([ay.zemin + 0.5, () => { insanCiz(ctx, KARAKTER.protokol, a_, t); if (a_.cep) cepCiz(ctx, a_); }]);
  }
  ciz.sort((a, b) => a[0] - b[0]).forEach(([, f]) => f());
  musallaTabut(ctx, o.tabutIsik ? o.tabutIsik(t) : 0);
  return { adam, imam: im };
}
// eli cebinde: elin üstüne ceket cebi
function cepCiz(ctx, p) {
  const R = p.R, [x, y] = [p.x + 1.02 * R, p.y + 2.74 * R];
  ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(derece(p.egim || 0)); ctx.translate(-p.x, -p.y);
  ctx.beginPath(); ctx.roundRect(x - 0.38 * R, y - 0.1 * R, 0.76 * R, 0.5 * R, 0.08 * R); boya(ctx, KARAKTER.protokol.ust.renk, KONTUR, LW * 0.9);
  ctx.beginPath(); ctx.moveTo(x - 0.38 * R, y + 0.02 * R); ctx.lineTo(x + 0.38 * R, y + 0.02 * R); boya(ctx, null, KONTUR, LW * 0.7);
  ctx.restore();
}
// cenaze çekimi kurucusu
function cenazeCekimi(a, b, kam, o, ek) {
  return {
    a, b, kam,
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k);
      const r = cenazeCiz(ctx, t, o);
      ctx.restore(); this.k = k; this.adam = r.adam; this.imam = r.imam;
    },
    arayuz: ek || (() => { }),
  };
}
// adamın ifade/duruş anahtarları (genel zaman çizelgesi)
function adamAyar(p, t, ay) {
  // ön safta kendini beğenmiş: kravat düzeltme, ceket çekiştirme
  if (t > 8.55 && t < 8.85) p.basY = -0.06 + 0.06 * Math.sin((t - 8.55) / 0.3 * Math.PI);                 // "hee": kafa sallar
  if (t > 10.9 && t < 12.0) { const f = gecis(t, 10.9, 11.2) * (1 - gecis(t, 11.7, 12.0)); p.elB = karN(p.elB, [0.18, 0.5], f); }
  if (t > 15.7 && t < 16.8) { const f = gecis(t, 15.7, 16.0) * (1 - gecis(t, 16.4, 16.8)); p.elA = karN(p.elA, [-0.5, 1.05], f); p.elB = karN(p.elB, [0.5, 1.05], f); }
  // geri gönderilir: mahcup
  if (t > 24.75 && t < 33.9) {
    p.goz = { tip: 'bezgin', bak: [0, 0.4] }; p.kas = { yuk: 0.8, kiz: 0 }; p.agiz = { acik: 0, gulum: -0.2 }; p.basY = 0.07;
    if (t > 28.4) { const f = gecis(t, 28.4, 28.8); p.elA = karN(p.elA, kiyamA, f); p.elB = karN(p.elB, kiyamB, f); }
  }
  // tekrar öne: "ehehe vekil, ehehe başkan" → başını sallayıp selam verir gibi
  if (t > 35.95 && t < 38.6) { p.basY = -0.06 + 0.04 * Math.sin(t * 7); p.agiz = { acik: 0, gulum: 0.6, smirk: 0.4 }; }
  // eli cebinde (44 → 54.2)
  if (t > 38.6) { p.elA = kiyamA; p.elB = [1.02, 2.7]; p.cep = true; }
  if (t > 50.1 && t < 50.9) p.goz = { tip: 'yari', bak: [-0.6, 0] };
  if (t > 52.8) { p.goz = { tip: 'acik', bak: [0.2, 0.9] }; p.basY = 0.0; p.kas = { yuk: 0.4, kiz: 0 }; p.agiz = { acik: 0, gulum: 0 }; }
  if (t > 53.7) { p.goz = { tip: 'genis', bak: [0.2, 0.9] }; p.kas = { yuk: 0.9, kiz: 0 }; p.agiz = { acik: 0.25, sekil: 'O', gulum: 0 }; }
  if (t > 54.2) {
    const f = gecis(t, 54.2, 54.7); p.cep = f < 0.3; p.elB = karN([1.02, 2.7], kiyamB, f);
    if (t > 54.9) { p.goz = { tip: 'kapali' }; p.basY = 0.1; p.kas = { yuk: 0.7, kiz: 0 }; p.agiz = { acik: 0, gulum: -0.1 }; }
  }
}
const GENIS_KAM = (zoom = 0.03, hx = 540) => KD(hx, 1180, 1100, 1.1, zoom);

// ---------------------------------------------------------------- çekimler
const CEKIMLER = [
  // S1 — vaaz: "Ulan, cenaze oluyor," → başlık kartı
  vaizCekimi(0, 2.0, 1.15, 760,
    t => kolKare(t, [[0, DIZ_A, 'yumruk'], [0.35, ACIK_EL, 'acik', -20], [1.5, [-1.65, 0.5], 'acik', -22], [1.95, DIZ_A, 'yumruk']]), null, null,
    (ctx, t) => kart(ctx, 540, 230, 760, 150, '#4f9a8c', 'ÖLÜDEN DERS AL', null, belir(t, 0.1), -2)),

  // S2 — avlu: "diziliyoruz, namaz kılacağız." → cemaat saf saf dizilir, eller bağlanır
  cenazeCekimi(2.0, 4.5, GENIS_KAM(), {
    dizilme: (t, c) => aralik(t, 2.0 + c.gecikme, 3.0 + c.gecikme),
    kiyam: t => gecis(t, 3.75, 4.1),
  }),

  // S3 — avlunun sağından: "Oradan kelli felli bir herif geliyor," → takım elbiseli adam çalım satarak yürür (kamera yavaşça izler)
  cenazeCekimi(4.5, 6.85, u => ({ hx: kar(1500, 1270, u), hy: 800, sx: 540, sy: 806, z: 1.9 }), {
    adam: (p, t, ay) => {
      p.basY = -0.09; p.agiz = { acik: 0, gulum: 0.4, smirk: 0.7 };
      p.don = -0.25 + 0.2 * Math.sin((t - 4.5) * 1.6); p.goz = { tip: 'yari', bak: [p.don * 1.5 - 0.3, 0] };
      const f = gecis(t, 5.3, 5.6) * (1 - gecis(t, 6.2, 6.5)); p.elB = karN(p.elB, [0.2, 0.55], f); p.elTipB = f > 0.5 ? 'yumruk' : undefined;
    },
  }),

  // S4 — avlu (geniş): "o kadar adamı yararak, hee, en ön safa geçiyor." → saflar yarılır, adam en öne geçer
  cenazeCekimi(6.85, 10.4, GENIS_KAM(0.06, 560), {
    adam: adamAyar,
    imam: (p, t) => { if (t > 9.2) { p.goz = { tip: 'acik', bak: [0.9, -0.2] }; p.kas = { yuk: 0.1, kiz: 0.45 }; p.don = 0.3; } },
  }),

  // S4 — ön safta adam (yakın): "Ne ya? Vekilmiş efendim, yok başkanmış, yok bakanmış, valiymiş." → unvan rozetleri
  cenazeCekimi(10.4, 16.6, KD(ON_SAF_YERI, 900, 800, 2.0, 0.03), { adam: adamAyar }, function (ctx, t) {
    if (!this.adam) return;
    const [hx, hy] = ekrana(this.k, kafaDunya(this.adam, 0, 0));
    rozet(ctx, hx - 250, hy - 330, 'VEKİL?', '#c4383b', belir(t, 11.05), -6);
    rozet(ctx, hx + 250, hy - 270, 'BAŞKAN?', '#3e6fb0', belir(t, 13.1), 5);
    rozet(ctx, hx - 300, hy - 120, 'BAKAN?', '#7a4fb0', belir(t, 14.2), 4);
    rozet(ctx, hx + 290, hy - 60, 'VALİ?', '#2f8a6a', belir(t, 15.8), -5);
  }),

  // S5 — vaaz: "Kardeşim, burası protokol yeri değil," → parmak sallar; "PROTOKOL YERİ DEĞİL"
  vaizCekimi(16.6, 19.4, 1.18, 760,
    t => { const r = kolKare(t, [[16.6, DIZ_A, 'yumruk'], [16.95, ACIK_EL, 'acik', -20], [17.8, [-1.65, 0.45], 'acik', -20], [18.1, ISARET_EL, 'isaret', -8]]);
      if (t > 18.1) { const w = Math.sin((t - 18.1) * Math.PI * 2 * 1.6); r.el = [r.el[0] + 0.1 * w, r.el[1]]; r.aci = derece(-8 + 7 * w); } return r; }, null,
    (p, t) => { if (t > 17.9) p.kas = { yuk: 0.15, kiz: 0.35 }; },
    (ctx, t) => kart(ctx, 540, 250, 900, 130, '#e5574a', 'PROTOKOL YERİ DEĞİL!', null, belir(t, 18.05), -2)),

  // S6 — tabut (yakın): "burada ölü yatıyor, protokol o." → tabutun üstünde yumuşak ışık; "PROTOKOL" oku tabutu gösterir
  cenazeCekimi(19.4, 22.5, KD(560, 1500, 960, 1.4, 0.04), { adam: adamAyar, tabutIsik: t => gecis(t, 20.6, 21.5) }, function (ctx, t) {
    const [, ty] = ekrana(this.k, [540, TABUT.ust]);
    okluKart(ctx, 540, 470, 'PROTOKOL', '#2f7a52', belir(t, 21.65), ty - 470 - 70);
  }),

  // S7 — vaaz: "Hiç mi ders almadın ölüden?" → iki avuç açık, kaşlar havada
  vaizCekimi(22.5, 24.6, 1.22, 760,
    t => kolKare(t, [[22.5, DIZ_A, 'yumruk'], [22.85, AVUC_A, 'acik', -45], [24.3, [-1.95, 1.05], 'acik', -45], [24.6, DIZ_A, 'yumruk']]),
    t => kolKare(t, [[22.5, DIZ_B, 'yumruk'], [22.85, AVUC_B, 'acik', 45], [24.3, [1.95, 1.05], 'acik', 45], [24.6, DIZ_B, 'yumruk']]),
    (p, t) => { p.kas = { yuk: 0.85, kiz: 0 }; }),

  // S8 — avlu: imam adama döner: "Git arkada dur efendice, safına dur, namazını kıl." → adam mahcup, en arkaya gider;
  // kamera sonda yavaşça arka saftaki adama yaklaşır
  cenazeCekimi(24.6, 29.6, u => { const f = yumusak(aralik(u, 0.28, 1)); return { hx: kar(540, 860, f), hy: kar(1180, 970, f), sx: 540, sy: kar(1100, 1000, f), z: kar(1.1, 1.5, f) }; }, {
    adam: adamAyar,
    imam: (p, t) => {
      if (t < 29.2) {
        p.agiz = Object.assign(sesAgiz(t), { gulum: 0 }); p.goz = { tip: 'acik', bak: [0.9, -0.3] }; p.don = 0.35; p.kas = { yuk: 0.2, kiz: 0.4 };
        const r = kolKare(t, [[24.6, kiyamB, 'yumruk'], [24.85, [1.6, 0.15], 'isaret', 12], [26.6, [1.6, 0.15], 'isaret', 12], [26.9, [1.95, 1.0], 'acik', 45], [28.6, [1.95, 1.0], 'acik', 45], [29.0, kiyamB, 'yumruk']]);
        p.elB = r.el; p.elTipB = r.tip; p.elAciB = r.aci;
      }
    },
    kisi: (p, c, t) => { if (t > 25.3 && t < 28.0 && c.saf === 2) { p.goz = { tip: 'acik', bak: [0.5, 0.3] }; p.agiz = { acik: 0, gulum: 0.45 }; } },
  }, function (ctx, t) {
    if (this.adam && t > 25.2 && t < 27.6) { const [x, y] = ekrana(this.k, kafaDunya(this.adam, 0.95, -0.35)); damla(ctx, x, y + aralik(t, 25.3, 26.4) * 18, 18, '#8fd3f4', belir(t, 25.3) * (1 - gecis(t, 27.2, 27.6))); }
  }),

  // S9 — vaaz: "Yeter şu protokol işini, bırak şu, ölüden hiç mi ders almıyorsun?" → elini savurur; PROTOKOL yasak
  vaizCekimi(29.6, 33.9, 1.15, 760,
    t => { const r = kolKare(t, [[29.6, DIZ_A, 'yumruk'], [30.0, ACIK_EL, 'acik', -20], [31.45, ACIK_EL, 'acik', -20], [31.75, AVUC_A, 'acik', -45], [33.5, [-1.95, 1.05], 'acik', -45], [33.9, DIZ_A, 'yumruk']]);
      if (t > 30.0 && t < 31.45) { const w = Math.sin((t - 30.0) * Math.PI * 2 * 0.9); r.el = [r.el[0] - 0.2 * w, r.el[1] + 0.05 * w]; r.aci = derece(-20 - 18 * w); } return r; },
    t => kolKare(t, [[29.6, DIZ_B, 'yumruk'], [31.45, DIZ_B, 'yumruk'], [31.75, AVUC_B, 'acik', 45], [33.5, [1.95, 1.05], 'acik', 45], [33.9, DIZ_B, 'yumruk']]),
    (p, t) => { p.kas = t < 31.5 ? { yuk: 0.15, kiz: 0.4 } : { yuk: 0.85, kiz: 0 }; },
    (ctx, t) => { kart(ctx, 540, 250, 520, 140, '#5b6b8a', 'PROTOKOL', null, belir(t, 30.6), -3); yasakIsareti(ctx, 540, 250, 120, belir(t, 30.9), 0.9); }),

  // S10 — avlu: "Geliyor, o kadar adamı yarıyor, ehehe vekil, ehehe başkan." → yine öne geçer; yanındakiler yaltaklanır
  cenazeCekimi(33.9, 38.9, GENIS_KAM(0.06, 600), {
    adam: adamAyar,
    kisi: (p, c, t, yakin, ay) => {
      if (t > 35.95 && c.saf >= 1 && Math.abs(c.x0 - ON_SAF_YERI) < 200) {
        p.goz = { tip: 'mutlu' }; p.basY = 0.05 + 0.03 * Math.sin(t * 7 + c.faz); p.egim = Math.sign(ON_SAF_YERI - c.x0) * 5;
        const ehe = (t > 35.96 && t < 36.46) || (t > 37.0 && t < 38.04);
        p.agiz = ehe ? Object.assign(sesAgiz(t), { gulum: 0.8 }) : { acik: 0, gulum: 0.8 };
      }
    },
  }, function (ctx, t) {
    if (!this.adam) return;
    const [hx, hy] = ekrana(this.k, kafaDunya(this.adam, 0, -2.2));
    rozet(ctx, hx - 150, hy - 20, 'VEKİL', '#c4383b', belir(t, 36.45), -6, 0.72);
    rozet(ctx, hx + 160, hy - 60, 'BAŞKAN', '#3e6fb0', belir(t, 38.05), 5, 0.72);
  }),

  // S11 — vaaz: "Bura torpil yeri, makam yeri mi bura? Şu ölüden ders almadın mı?"
  vaizCekimi(38.9, 44.0, 1.15, 760,
    t => kolKare(t, [[38.9, DIZ_A, 'yumruk'], [39.25, AVUC_A, 'acik', -45], [41.35, [-1.95, 1.05], 'acik', -45], [41.65, ISARET_EL, 'isaret', -8], [43.5, ISARET_EL, 'isaret', -8], [43.95, DIZ_A, 'yumruk']]),
    t => kolKare(t, [[38.9, DIZ_B, 'yumruk'], [39.25, AVUC_B, 'acik', 45], [41.35, [1.95, 1.05], 'acik', 45], [41.65, DIZ_B, 'yumruk']]),
    (p, t) => { p.kas = { yuk: 0.8, kiz: 0 }; },
    (ctx, t) => { rozet(ctx, 300, 250, 'TORPİL?', '#c98a2e', belir(t, 39.75), -5); rozet(ctx, 790, 350, 'MAKAM?', '#7a4fb0', belir(t, 40.65), 5); }),

  // S12 — ön safta adam (yakın): "Bir de eli cebinde!" → cebindeki ele kırmızı halka
  cenazeCekimi(44.0, 45.8, KD(550, 1020, 860, 1.6, 0.03), { adam: adamAyar }, function (ctx, t) {
    if (!this.adam) return;
    const p = this.adam, [x, y] = ekrana(this.k, [p.x + 1.02 * p.R, p.y + 2.84 * p.R]);
    vurguHalkasi(ctx, x, y, 95, 70, aralik(t, 44.4, 44.85));
  }),

  // S13 — vaaz: "Çok rastlıyorum böyle, oradan patlayacağım, tutuyorum kendimi." → kızarır, kulaklarından buhar; derin nefes
  vaizCekimi(45.8, 50.0, 1.18, 760,
    t => kolKare(t, [[45.8, DIZ_A, 'yumruk'], [46.15, ACIK_EL, 'acik', -20], [47.15, [-1.65, 0.45], 'acik', -20], [47.45, [-1.75, 0.75], 'yumruk'], [48.5, [-1.75, 0.75], 'yumruk'], [48.95, DIZ_A, 'yumruk']]),
    t => kolKare(t, [[45.8, DIZ_B, 'yumruk'], [47.15, DIZ_B, 'yumruk'], [47.45, [1.75, 0.75], 'yumruk'], [48.5, [1.75, 0.75], 'yumruk'], [48.95, DIZ_B, 'yumruk']]),
    (p, t) => {
      if (t > 47.3 && t < 48.6) { p.kizar = true; p.kas = { yuk: 0, kiz: 0.8 }; p.goz = { tip: 'acik', bak: [0, 0] }; }
      if (t > 48.6) { p.goz = { tip: 'kapali' }; p.kas = { yuk: 0.4, kiz: 0 }; p.basY += -0.04 * Math.sin(aralik(t, 48.6, 49.6) * Math.PI); }
    },
    function (ctx, t) {
      const a = gecis(t, 47.55, 47.8) * (1 - gecis(t, 48.5, 48.9));
      for (const sg of [-1, 1]) { const [x, y] = ekrana(this.k, kafaDunya(this.poz, sg * 1.05, -0.05)); buhar(ctx, x, y, sg, t, 47.55, a); }
      if (t > 47.3 && t < 48.8) { const [x, y] = ekrana(this.k, kafaDunya(this.poz, 0, 0)); ctx.save(); ctx.globalAlpha = 0.18 * gecis(t, 47.3, 47.7) * (1 - gecis(t, 48.5, 48.8)); ctx.fillStyle = '#e2504f'; ctx.beginPath(); ctx.ellipse(x, y + 20, 160, 150, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
    }),

  // S14 — avlu: "Aa, bu ölüden ders almadın mı ha? Biraz sonra seni de uzatacaklar ha oraya." → tabuta bakar, yutkunur,
  // elini cebinden çıkarıp bağlar, başını eğer
  cenazeCekimi(50.0, 55.9, KD(525, 1060, 820, 1.3, 0.2), { adam: adamAyar, tabutIsik: t => 0.6 * gecis(t, 54.6, 55.4) }, function (ctx, t) {
    if (this.adam && t > 53.75) { const [x, y] = ekrana(this.k, kafaDunya(this.adam, 0.95, -0.35)); damla(ctx, x, y + aralik(t, 53.8, 54.8) * 20, 20, '#8fd3f4', belir(t, 53.75)); }
  }),
];
