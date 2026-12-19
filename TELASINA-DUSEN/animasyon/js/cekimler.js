// TELAŞINA DÜŞEN — çekim listesi: her çekim {a, b, kam, dunya(), arayuz()}
// Göz yormasın: kamera yalnızca yavaşça yaklaşır; sarsıntı, ani zoom, flaş yok. Geçişler yumuşak (ana.js).
// Not: çekim nesnesinde durum saklarken this.a / this.b KULLANILMAZ (çekimin başlangıç/bitişidir) → this.poz, this.k…

// ---------------------------------------------------------------- yardımcılar
const kareNo = t => Math.min(SES.acik.length - 1, Math.max(0, Math.round(t * SES.fps)));
function sesAgiz(t, carp = 1) { const i = kareNo(t); return { acik: sinirla(SES.acik[i] * carp), sekil: SES.sekil[i] }; }
// alıntılanan söz (ör. kadının "Allah'a emanet ol"u): amcanın sesinden ağız, yalnız o aralıkta
function alintiAgiz(t, a, b) { if (t < a || t > b) return { acik: 0 }; const i = kareNo(t); return { acik: sinirla(SES.acik[i] * 1.1), sekil: SES.sekil[i] }; }
function kamera(ctx, k) { ctx.translate(k.sx, k.sy); ctx.scale(k.z, k.z); ctx.translate(-k.hx, -k.hy); }
const ekrana = (k, [x, y]) => [k.sx + (x - k.hx) * k.z, k.sy + (y - k.hy) * k.z];
const kafaDunya = (p, dx, dy) => { const [x, y] = kafaMerkezi(p); return [x + dx * p.R, y + dy * p.R]; };
const KD = (hx, hy, sy, z, zoom = 0.03) => u => ({ hx, hy, sx: 540, sy, z: z * (1 + zoom * yumusak(u)) });
const gecis = (t, a, b) => yumusak(aralik(t, a, b));
const karN = (a, b, u) => a.map((v, i) => kar(v, b[i], u));

function kisi(x, zemin, R, t, faz = 0, cocuk = 1) {
  return {
    x, y: zemin - (1 + 4.89 * cocuk) * R, R, basEgim: Math.sin(t * 0.9 + faz) * 2, basY: 0, don: 0, cocuk,
    goz: { tip: 'acik', bak: [0, 0] }, kas: { yuk: 0.2, kiz: 0 }, agiz: { acik: 0, gulum: 0.3 },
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
const kalpler = (ctx, x, y, t, t0, alfa = 1) => {          // yavaşça yükselen kalpler
  if (t < t0) return;
  for (let k = 0; k < 4; k++) { const u = ((t - t0) * 0.45 + k / 4) % 1; kalp(ctx, x + Math.sin(u * 5 + k) * 40 + (k - 1.5) * 50, y - u * 260, 46 - k * 4, alfa * Math.sin(u * Math.PI), (k - 1.5) * 8); }
};

const gul = (p, t, g = 1, faz = 0) => { p.goz = { tip: 'mutlu' }; p.agiz = { acik: (0.22 + 0.1 * Math.sin(t * 11 + faz)) * g, sekil: 'A', gulum: 0.9 }; p.basY = (p.basY || 0) + 0.025 * g * Math.sin(t * 9 + faz); p.kas = { yuk: 0.5, kiz: 0 }; };
function oturan(x, oturak, R, t, faz) { const p = kisi(x, 0, R, t, faz); p.y = oturak - 3.3 * R; p.bacak = { oturma: true }; p.elA = [-0.75, 3.05]; p.elB = [0.75, 3.05]; return p; }
// zaman aralıklı kol pozu: [a, b, hedefA|null, hedefB|null, aciA, aciB, tipA, tipB]
function kolProgrami(p, t, liste) {
  for (const [a, b, hA, hB, aA, aB, tA, tB] of liste) {
    const g = gecis(t, a, a + 0.3) * (1 - gecis(t, b - 0.3, b)); if (g <= 0) continue;
    if (hA) { p.elA = karN(p.elA, hA, g); if (g > 0.4) { p.elTipA = tA || 'acik'; if (aA !== undefined && aA !== null) p.elAciA = derece(aA); } }
    if (hB) { p.elB = karN(p.elB, hB, g); if (g > 0.4) { p.elTipB = tB || 'acik'; if (aB !== undefined && aB !== null) p.elAciB = derece(aB); } }
  }
}

function oturanC(x, oturak, R, t, faz, cocuk = 1) { const p = kisi(x, 0, R, t, faz, cocuk); p.y = oturak - 3.3 * R * cocuk; p.bacak = { oturma: true }; p.elA = [-0.75, 3.05]; p.elB = [0.75, 3.05]; return p; }
const korku = (p, t, bak = [0.8, 0]) => { p.goz = { tip: 'genis', bak }; p.kas = { yuk: 0.9, kiz: 0 }; p.agiz = { acik: 0.08, sekil: 'O', gulum: -0.35 }; p.basY = (p.basY || 0) - 0.03; };

// @@ÖZEL
// Tek ses: anlatıcı (erkek). "Şimdi" çekimlerinde (berjer) anlatırken ağzı oynar. Anıda (çay masası) yalnız kendi
// sözlerinde ("Bir şey yok" dedim / "Senin yapabileceğin bir şey yok" dedim) konuşur. Arkadaşın sözlerini de anlatıcı
// aktarır: arkadaşın ağzı hep kapalı kalır, sözleri balonda görünür. Anne, aile ve çocuk hiç konuşmaz.
const ANLATICI_SATIR = [[4.2, 4.74], [6.22, 7.86]];
const satirAgiz = (t, L, kapali) => L.some(([a, b]) => t >= a && t <= b) ? sesAgiz(t, 1.1) : Object.assign({}, kapali);
function balon(ctx, k, kaynak, dx, dy, olcek, icerik, w = 300, h = 170) {
  if (olcek <= 0.01) return;
  const [x, y] = ekrana(k, kaynak);
  konusmaBalonu(ctx, x + dx, y + dy, w, h, x + dx * 0.3, y + dy * 0.3, olcek, icerik);
}
const yazi = (metin, renk = '#2e2420', boy = 50) => c => yaziKonturlu(c, metin, 0, 4, boy, renk, 0);
const yazi2 = (s1, s2, renk = '#2e2420', boy = 46) => c => { yaziKonturlu(c, s1, 0, 4 - boy * 0.56, boy, renk, 0); yaziKonturlu(c, s2, 0, 4 + boy * 0.56, boy, renk, 0); };
const yuzHareket = (p, t, k = 1) => { const i = kareNo(t); p.basEgim = YUZ.egim[i] * k; p.basY = YUZ.egik[i] * k; p.kirp = YUZ.kirp[i] === '1'; };

// ---------------------------------------------------------------- şimdi: anlatıcı berjerde
function anlaticiPoz(t) {
  const p = oturan(540, KSE.oturak, 110, t, 0.5);
  Object.assign(p, { agiz: sesAgiz(t, 1.1), goz: { tip: 'acik', bak: [0, 0.05] }, kas: { yuk: 0.3, kiz: 0 } });
  yuzHareket(p, t, 1.1);
  return p;
}
function koseCekim(a, b, kam, ayar, ek) {
  return {
    a, b, kam,
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k); anlaticiKose(ctx, t);
      const p = anlaticiPoz(t); if (ayar) ayar(p, t);
      insanCiz(ctx, KARAKTER.anlatici, p, t); berjerOn(ctx);
      ctx.restore(); this.k = k; this.p = p;
    },
    arayuz: ek || (() => { }),
  };
}
// ---------------------------------------------------------------- anı: çay masasında arkadaşıyla
function anlaticiAni(t) {
  const p = oturan(DRT.adamX, DRT.oturak, 96, t, 0.3);
  Object.assign(p, { agiz: satirAgiz(t, ANLATICI_SATIR, { acik: 0, gulum: -0.35 }), goz: { tip: 'yari', bak: [0.2, 0.35] }, kas: { yuk: 0, kiz: 0.65 }, don: 0.2 });
  p.elB = [1.15, 2.35]; p.elTipB = 'yumruk'; p.elA = [0.35, 2.5]; p.elTipA = 'yumruk';
  return p;
}
function arkadasPoz(t) {
  const n = oturan(DRT.nesX, DRT.oturak, 94, t, 1.1);
  Object.assign(n, { agiz: { acik: 0, gulum: 0.1 }, goz: { tip: 'acik', bak: [-0.75, 0.1] }, kas: { yuk: 0.55, kiz: 0 }, don: -0.3 });
  n.elA = [-1.15, 2.35]; n.elTipA = 'yumruk';
  return n;
}
// bulut: anlatıcının başının üstünde gri öfke bulutu (alfa 0..1)
function masaCekim(a, b, kam, ayar, ek, bulut = () => 1) {
  return {
    a, b, kam,
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k); masaOdasi(ctx, t); sarkanLamba(ctx, t);
      const m = anlaticiAni(t), n = arkadasPoz(t); if (ayar) ayar(m, n, t);
      insanCiz(ctx, KARAKTER.anlatici, m, t); insanCiz(ctx, KARAKTER.arkadas, n, t); cayMasasi(ctx, t);
      const [bx, by] = kafaDunya(m, 0.05, -2.1); dertBulutu(ctx, bx, by, 0.62, t, bulut(t));
      ctx.restore(); this.k = k; this.m = m; this.n = n;
    },
    arayuz: ek || (() => { }),
  };
}
// ---------------------------------------------------------------- köy: telefonu kulağında anne
function annePoz(t) {
  const n = oturan(340, KYB.oturak, 94, t, 1.1);
  const rahat = yumusak(aralik(t, 19.7, 20.4));
  Object.assign(n, { agiz: { acik: 0, gulum: kar(-0.25, 0.45, rahat) }, goz: { tip: 'acik', bak: [-0.4, -0.1] }, kas: { yuk: kar(0.85, 0.45, rahat), kiz: 0 }, don: 0.15 });
  n.elB = [0.9, -0.55]; n.elTipB = 'yumruk'; n.esyaB = cepTel;
  n.elA = [-0.2, 1.3]; n.elTipA = 'acik'; n.elAciA = derece(-60);       // eli göğsünde
  n.basEgim = 4 + Math.sin(t * 0.8) * 2;
  return n;
}
function koyCekim(a, b, kam) {
  return {
    a, b, kam,
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k); koyBahce(ctx, t, 0.45);
      const n = annePoz(t); insanCiz(ctx, KARAKTER.anne, n, t); sedirOn(ctx);
      ctx.restore(); this.k = k; this.n = n;
    },
    arayuz(ctx, t) {
      const [x, y] = ekrana(this.k, [this.n.x + 0.9 * this.n.R, this.n.y - 0.9 * this.n.R]);
      sesDalgasi(ctx, x + 20, y - 10, x + 330, y - 240, t, belir(t, 18.9, 0.5));
      const [hx, hy] = ekrana(this.k, kafaDunya(this.n, 0, 0));
      dusunceBulutu(ctx, hx + 330, hy - 330, 300, 230, [hx + 90, hy - 120], belir(t, 19.0, 0.5), c => {
        c.save(); c.scale(1.25, 1.25); miniInsan(c, 0, 62, 0, 0.9, { ust: KARAKTER.anlatici.ust.renk, sac: KARAKTER.anlatici.sac.renk, ten: KARAKTER.anlatici.deri, faz: 1, alt: '#4a4a56' }, t); c.restore();
        kalp(c, 92, -40, 40, belir(t, 19.6, 0.5), 10, '#e8607a');
      });
    },
  };
}
// ---------------------------------------------------------------- akşam tepesi: anlatıcı ve onun telaşına düşenler
const AILE = [
  { K: 'baba', x: 110, R: 80, faz: 0.4, t0: 20.75, n: 1, bak: [0.6, 0] },
  { K: 'anne', x: 300, R: 78, faz: 1.3, t0: 21.05, n: 2, bak: [0.6, 0.05] },
  { K: 'es', x: 790, R: 78, faz: 2.1, t0: 21.35, n: 3, bak: [-0.6, 0.05] },
  { K: 'arkadas', x: 990, R: 82, faz: 0.9, t0: 21.65, n: 4, bak: [-0.6, 0] },
  { K: 'cocuk', x: 660, R: 80, faz: 1.7, t0: 21.95, n: 5, bak: [-0.5, -0.4], cocuk: 0.62 },
];
function tepeCekim(a, b, kam, ek) {
  return {
    a, b, kam,
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k); tepeAksam(ctx, t);
      const L2 = [];
      for (const q of AILE) {
        const al = Math.min(1, belir(t, q.t0, 0.45)); if (al <= 0.01) continue;
        const p = kisi(q.x, TPE.zemin, q.R, t, q.faz, q.cocuk || 1);
        p.y += 30 * (1 - yumusak(al));
        Object.assign(p, { agiz: { acik: 0, gulum: 0.6 }, goz: { tip: 'acik', bak: q.bak }, kas: { yuk: 0.4, kiz: 0 } });
        if (q.K === 'cocuk') { p.elA = [-1.0, 1.4]; p.elTipA = 'acik'; p.elAciA = derece(-40); }
        if (q.K === 'es') { p.elA = [-0.2, 1.3]; p.elTipA = 'acik'; p.elAciA = derece(60); }
        L2.push([q, p, al]);
      }
      // anlatıcı ortada: etrafına bakar, gülümser (ağız kapalı: dış ses)
      const m = kisi(540, TPE.zemin, 84, t, 0.2);
      const bak = t < 21.2 ? [-0.6, 0] : t < 21.9 ? [0.6, 0] : [0, 0.05];
      Object.assign(m, { agiz: { acik: 0, gulum: 0.5 + 0.3 * yumusak(aralik(t, 21.0, 22.0)) }, goz: { tip: 'acik', bak }, kas: { yuk: 0.45, kiz: 0 } });
      m.elB = [1.0, 2.5]; m.elTipB = 'acik';
      for (const [q, p, al] of L2) if (q.K !== 'cocuk') { ctx.save(); ctx.globalAlpha = al; insanCiz(ctx, KARAKTER[q.K], p, t); ctx.restore(); }
      insanCiz(ctx, KARAKTER.anlatici, m, t);
      for (const [q, p, al] of L2) if (q.K === 'cocuk') { ctx.save(); ctx.globalAlpha = al; insanCiz(ctx, KARAKTER[q.K], p, t); ctx.restore(); }
      ctx.restore(); this.k = k; this.L2 = L2; this.m = m;
    },
    arayuz(ctx, t) {
      for (const [q, p] of this.L2) { const [x, y] = ekrana(this.k, kafaDunya(p, 0, -2.0)); sayiKalp(ctx, x, y, 58, q.n, belir(t, q.t0 + 0.25, 0.4), t); }
      if (ek) ek.call(this, ctx, t);
    },
  };
}
// ---------------------------------------------------------------- defter: "Telaşınıza düşen var mı?" yazılır
function defterCekim(a, b) {
  return {
    a, b, kam: KD(540, 900, 900, 1.0, 0.05),
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k); masaUstu(ctx, t);
      const yz = yumusak(aralik(t, 14.15, 15.75)), alt = aralik(t, 15.8, 16.05);
      const uc = defterYazi(ctx, yz, alt);
      const kalk = aralik(t, 16.0, 16.3);
      const ucS = [uc[0], uc[1] + (t > 14.15 && t < 16.05 ? 4 * Math.sin(t * 22) : 0)];
      yazanEl(ctx, ucS, KARAKTER.anlatici, t, kalk);
      ctx.restore(); this.k = k;
    },
    arayuz() { },
  };
}

// ---------------------------------------------------------------- çekimler
// kesmeler: 2.15 3.55 5.45 7.9 9.2 11.0 13.75 16.15 18.7 20.45 23.0 · süre 26.4
const elAc = (a, b) => [a, b, null, [1.55, 0.75], null, 25, null, 'acik'];
const CEKIMLER = [
  // S1 — anı: çay masası; anlatıcı asık suratlı, başının üstünde gri bulut: "Bir şeye öfkelendiğim bir gündü zannediyorum."
  masaCekim(0, 2.15, KD(540, 1230, 1000, 1.0, 0.04), (m, n, t) => { n.goz = { tip: 'acik', bak: [0.3, -0.5] }; n.kas = { yuk: 0.2, kiz: 0 }; n.agiz = { acik: 0, gulum: 0.35 }; },
    (ctx, t) => kart(ctx, 540, 250, 640, 160, '#2f7a72', 'TELAŞINA DÜŞEN', null, belir(t, 0.15), -2), t => belir(t, 0.3, 0.8)),
  // S2 — arkadaş fark eder: başını çevirir, kaşları kalkar: "Yani arkadaşlarımdan biri de fark etti."
  masaCekim(2.15, 3.55, KD(700, 1160, 980, 1.3, 0.04), (m, n, t) => {
    const u = yumusak(aralik(t, 2.4, 2.9));
    n.goz = { tip: 'acik', bak: [kar(0.3, -0.8, u), kar(-0.5, 0.15, u)] }; n.kas = { yuk: kar(0.2, 0.8, u), kiz: 0 }; n.don = kar(0, -0.35, u);
  }, function (ctx, t) {
    const [x, y] = ekrana(this.k, kafaDunya(this.n, -0.9, -1.25));
    sfxYazi(ctx, '!', x, y, 110, -8, Math.min(1, belir(t, 2.9, 0.35)), '#f6d04a');
  }),
  // S3 — "Neyin var?" (arkadaş, balon) · "Bir şey yok." (anlatıcı başını çevirir, kendi sözü: ağzı oynar)
  masaCekim(3.55, 5.45, KD(540, 1210, 1000, 1.1, 0.03), (m, n, t) => {
    if (t > 4.1) { m.goz = { tip: 'yari', bak: [-0.8, 0.25] }; m.don = -0.25; m.basEgim = -5; }
  }, function (ctx, t) {
    balon(ctx, this.k, kafaDunya(this.n, -0.3, -1.0), 60, -340, belir(t, 3.6, 0.3), yazi('Neyin var?', '#2e2420', 66), 400, 190);
    balon(ctx, this.k, kafaDunya(this.m, 0.2, -1.0), -30, -340, belir(t, 4.2, 0.3), yazi('Bir şey yok.', '#2e2420', 66), 420, 190);
  }),
  // S4 — "Var." (arkadaş eğilir, avucunu uzatır) · "Senin yapabileceğin bir şey yok." (anlatıcı iki elini açar)
  masaCekim(5.45, 7.9, KD(470, 1190, 990, 1.2, 0.03), (m, n, t) => {
    n.kas = { yuk: 0.7, kiz: 0 }; n.don = -0.45;
    kolProgrami(n, t, [[5.5, 7.9, [-1.45, 1.7], null, -70, null, 'acik', null]]);
    m.goz = { tip: 'yari', bak: [0.75, 0.1] }; m.don = 0.3;
    kolProgrami(m, t, [[6.25, 7.9, [-1.5, 0.85], [1.5, 0.85], -25, 25, 'acik', 'acik']]);
  }, function (ctx, t) {
    balon(ctx, this.k, kafaDunya(this.n, -0.3, -1.0), -40, -310, belir(t, 5.6, 0.3) * (1 - aralik(t, 6.3, 6.6)), yazi('Var.', '#2e2420', 80), 260, 180);
    balon(ctx, this.k, kafaDunya(this.m, 0.2, -1.0), 170, -380, belir(t, 6.4, 0.3), yazi2('Senin yapabileceğin', 'bir şey yok.', '#2e2420', 56), 640, 260);
  }),
  // S5 — şimdi: berjerde anlatıcı, buruk gülümseme; küçük bulut hâlâ orada: "Hâlâ o konuya da öfkeliyim."
  koseCekim(7.9, 9.2, KD(540, 1250, 1010, 1.15, 0.03), (p, t) => { p.kas = { yuk: 0.05, kiz: 0.45 }; p.goz = { tip: 'yari', bak: [0.3, 0.1] }; p.elB = [0.42, -0.05]; p.elTipB = 'yumruk'; },
    function (ctx, t) { const [x, y] = ekrana(this.k, kafaDunya(this.p, 0.9, -1.6)); dertBulutu(ctx, x, y, 0.42, t, belir(t, 8.2, 0.5) * 0.85); }),
  // S6 — işaret parmağı havada, gözler parlar: "Çok enteresan bir cümle kullandı."
  koseCekim(9.2, 11.0, KD(540, 1180, 980, 1.4, 0.03), (p, t) => {
    p.kas = { yuk: 0.75, kiz: 0 }; p.goz = { tip: 'acik', bak: [0.25, -0.3] };
    kolProgrami(p, t, [[9.35, 11.0, null, [1.05, -0.2], null, 0, null, 'isaret']]);
  }, function (ctx, t) {
    const [x, y] = ekrana(this.k, [this.p.x + 1.05 * this.p.R, this.p.y - 0.95 * this.p.R]);
    isilti(ctx, x + 40, y - 30, 0.9, belir(t, 9.8, 0.4) * (0.75 + 0.25 * Math.sin(t * 2)));
  }),
  // S7 — anı: arkadaş elini göğsüne koyar: "Bir şey yapamazsam da telaşına düşerim." — anlatıcının bulutu dağılır
  masaCekim(11.0, 13.75, KD(540, 1230, 1000, 1.02, 0.05), (m, n, t) => {
    n.kas = { yuk: 0.6, kiz: 0 }; n.agiz = { acik: 0, gulum: 0.55 }; n.goz = { tip: 'acik', bak: [-0.8, 0.05] }; n.don = -0.35;
    kolProgrami(n, t, [[11.1, 13.75, null, [0.2, 1.25], null, -60, null, 'acik']]);
    const yum = yumusak(aralik(t, 12.6, 13.6));
    m.goz = { tip: 'acik', bak: [0.8, 0.05] }; m.kas = { yuk: kar(0, 0.45, yum), kiz: kar(0.65, 0, yum) }; m.agiz = { acik: 0, gulum: kar(-0.35, 0.3, yum) };
    if (yum > 0.3) { m.elTipB = 'acik'; m.elTipA = 'acik'; }
  }, function (ctx, t) {
    balon(ctx, this.k, kafaDunya(this.n, -0.3, -1.0), -190, -440, belir(t, 11.15, 0.35), yazi2('Bir şey yapamazsam da', 'telaşına düşerim.', '#2e2420', 54), 680, 260);
  }, t => 1 - aralik(t, 12.5, 13.6)),
  // S8 — masa üstü: defter, kalem: "Ben bunu 'Telaşınıza düşen var mı' diye yazmıştım."
  defterCekim(13.75, 16.15),
  // S9 — şimdi: önce eli göğsünde, sonra avucu bize: "Yani biz kendi hayatımıza bir bakalım gerçekten."
  koseCekim(16.15, 18.7, KD(540, 1200, 990, 1.3, 0.06), (p, t) => {
    p.kas = { yuk: 0.45, kiz: 0 };
    kolProgrami(p, t, [[16.3, 17.3, null, [0.25, 1.2], null, -60, null, 'acik'], elAc(17.35, 18.7)]);
  }),
  // S10 — köy: annenin telefonu kulağında, eli göğsünde; aklında anlatıcı: "Bir şey yapsın ya da yapamasın,"
  koyCekim(18.7, 20.45, KD(420, 1210, 1010, 1.2, 0.04)),
  // S11 — akşam tepesi: anlatıcının etrafında birer birer beliren insanlar, başlarının üstünde sayılı kalpler
  tepeCekim(20.45, 23.0, KD(540, 1240, 1020, 0.9, 0.05)),
  // S12 — kapanış: kamera yavaşça geri çekilir; soru kartı
  tepeCekim(23.0, 26.4, KD(540, 1240, 1020, 0.95, -0.08), function (ctx, t) {
    kart(ctx, 540, 280, 780, 200, '#2f7a72', 'TELAŞINIZA DÜŞEN', 'VAR MI?', belir(t, 23.4), -2);
  }),
];
