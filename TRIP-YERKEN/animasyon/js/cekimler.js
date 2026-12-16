// TRİP YERKEN — çekim listesi: her çekim {a, b, kam, dunya(), arayuz()}
// Göz yormasın: çekimler sakin, kamera yalnızca yavaşça yaklaşır; sarsıntı, ani zoom, flaş yok. Geçişler yumuşak (ana.js).
// Not: çekim nesnesinde durum saklarken this.a / this.b KULLANILMAZ (çekimin başlangıç/bitişidir) → this.poz, this.p, this.e…
const ANL = { x: 540, y: 1060, R: 112 };                 // sahnedeki komedyen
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
function kamera(ctx, k) { ctx.translate(k.sx, k.sy); ctx.scale(k.z, k.z); ctx.translate(-k.hx, -k.hy); }
const ekrana = (k, [x, y]) => [k.sx + (x - k.hx) * k.z, k.sy + (y - k.hy) * k.z];
const kafaDunya = (p, dx, dy) => { const [x, y] = kafaMerkezi(p); return [x + dx * p.R, y + dy * p.R]; };
const icinde = (t, a, b) => t >= a && t < b;
const KS = (u, z, sy, zoom = 0.03) => ({ hx: ANL_KAFA[0], hy: ANL_KAFA[1], sx: 540, sy, z: z * (1 + zoom * yumusak(u)) });
const KD = (hx, hy, sy, z, zoom = 0.03) => u => ({ hx, hy, sx: 540, sy, z: z * (1 + zoom * yumusak(u)) });
const elDunya = (p, wx, wy) => [(wx - p.x) / p.R, (wy - p.y) / p.R];
function olcekli(ctx, x, y, s, ciz) { if (s <= 0.01) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ciz(); ctx.restore(); }

function kisi(x, zemin, R, t, faz = 0) {
  return {
    x, y: zemin - 5.89 * R, R, basEgim: Math.sin(t * 0.9 + faz) * 2.5, basY: 0, don: 0,
    goz: { tip: 'acik', bak: [0, 0] }, kas: { yuk: 0.2, kiz: 0 }, agiz: { acik: 0, gulum: 0.35 },
    kirp: ((t + faz * 1.37) % 3.6) < 0.11, elA: [-1.0, 3.3], elB: [1.0, 3.3],
    bacak: { A: [-0.5, 5.55], B: [0.5, 5.55] },
  };
}
function oturan(x, R, t, faz = 0) {
  const p = kisi(x, 0, R, t, faz);
  p.y = KANEPE_OTURAK + 12 - 3.15 * R; p.bacak = { oturma: true };
  p.elA = [-0.62, 3.72]; p.elB = [0.62, 3.72];
  return p;
}
const elleBelde = p => { p.elA = [-1.0, 2.3]; p.elB = [1.0, 2.3]; p.elTipA = p.elTipB = 'yumruk'; };
const kollarCapraz = p => { p.elA = [0.55, 1.95]; p.elB = [-0.55, 1.95]; p.elTipA = p.elTipB = 'yumruk'; };
function damla(ctx, x, y, s, renk = '#8fd3f4', alfa = 1) {        // ter damlası
  if (alfa <= 0.01 || s < 1) return;
  ctx.save(); ctx.globalAlpha = alfa; ctx.translate(x, y);
  ctx.beginPath(); ctx.moveTo(0, -s); ctx.bezierCurveTo(s * 0.5, -s * 0.2, s * 0.75, s * 0.35, 0, s * 0.75); ctx.bezierCurveTo(-s * 0.75, s * 0.35, -s * 0.5, -s * 0.2, 0, -s); ctx.closePath();
  boya(ctx, renk, KONTUR, Math.max(2.5, s * 0.16));
  ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.beginPath(); ctx.ellipse(-s * 0.18, s * 0.22, s * 0.1, s * 0.17, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
// azar balonu: içinde karalama + "!" (söz yok, sadece hararet)
function azarBalonu(ctx, x, y, w, h, kx, ky, olcek, t, yazi = 'BLA BLA!') {
  konusmaBalonu(ctx, x, y, w, h, kx, ky, olcek, c => {
    yaziKonturlu(c, yazi, 0, 0, Math.min(h * 0.32, w * 1.45 / yazi.length), STIL.kirmizi, h * 0.03);
  });
}
// eşin azar ağzı (sese bağlı değil: arka planda hararetle konuşur)
const azarAgiz = (t, guc = 1) => ({ acik: (0.2 + 0.28 * Math.abs(Math.sin(t * 8.5)) * Math.abs(Math.sin(t * 3.1 + 1))) * guc, sekil: 'AEOAI'[Math.floor(t * 7) % 5], gulum: -0.4 });

// sahnedeki komedyen: orijinal videodan baş eğimi, başı indirme/kaldırma, göz kırpma, kaş, gülümseme + ses zarfından ağız
function sahnePoz(t) {
  const i = kareNo(t), ag = sesAgiz(t);
  ag.gulum = 0.15 + YUZ.gul[i] * 0.85;
  return {
    x: ANL.x, y: ANL.y, R: ANL.R,
    basEgim: YUZ.egim[i] * 0.8, basY: YUZ.egik[i] + ag.acik * 0.02, don: YUZ.don[i], basX: YUZ.don[i] * 0.04,
    goz: { tip: 'acik', bak: [YUZ.don[i] * 0.25, 0] }, kas: { yuk: 0.2 + YUZ.kas[i] * 0.8, kiz: 0 },
    agiz: ag, kirp: YUZ.kirp[i] === '1' || ((t % 3.9) < 0.1),
    elA: [-1.0, 3.3], elB: [1.0, 3.3], elTipA: 'yumruk', elTipB: 'yumruk',
    bacak: { A: [-0.55, 5.55], B: [0.55, 5.55] },
  };
}
// telefonlu sahne duruşu: bir el belde, öbür elde telefon (videodaki gibi göbek hizasında), gözler telefonda
function telefonDurusu(p, t, durum = 'kilit') {
  p.elB = [1.0, 2.3]; p.elTipB = 'yumruk';
  p.elA = [-0.15, 2.05]; p.elTipA = 'yumruk'; p.esyaA = telefonOnEl(durum, t);
  p.goz.bak = [0.1, 0.65];
}

// salon: kanepede anlatıcı (620), önünde ayakta eşi (290); kapının üstünde duvar saati
const SAL = { anl: 620, es: 290, esZemin: 1360 };
function salonCiz(ctx, t, saatSn = null) {
  salon(ctx, t, 'erkek');
  const sn = saatSn === null ? (t * 6) % 60 : saatSn;
  duvarSaati(ctx, 155, 340, 80, 47 + sn / 60, sn);
  kanepeArka(ctx, 250, 830, KANEPE_R.erkek);
}
function salonKisiler(t) {
  const a = oturan(SAL.anl, 84, t, 1);
  a.basY = 0.08; a.goz = { tip: 'yari', bak: [-0.3, 0.6] }; a.kas = { yuk: 0.6, kiz: 0 }; a.agiz = { acik: 0, gulum: -0.15 };
  const e = kisi(SAL.es, SAL.esZemin, 82, t, 3);
  e.don = 0.45; e.goz = { tip: 'acik', bak: [0.85, 0.1] }; e.kas = { yuk: 0, kiz: 0.65 }; e.agiz = azarAgiz(t);
  elleBelde(e);
  return { a, e };
}

// ---------------------------------------------------------------- çekimler
const CEKIMLER = [
  // S1 — sahne: "Çamaşır makinesinin…" → başlık kartı, eliyle dönen tamburu çizer
  {
    a: 0, b: 1.1, kam: u => KS(u, 1.42, 740),
    dunya(ctx, t, L, u) {
      ctx.save(); kamera(ctx, this.kam(u)); perdeSahne(ctx, t);
      const p = sahnePoz(t);
      p.elA = [-1.35 + 0.25 * Math.cos(t * 5), 0.25 + 0.25 * Math.sin(t * 5)]; p.elTipA = 'acik'; p.elAciA = derece(-20);
      insanCiz(ctx, KARAKTER.komedyen, p, t);
      ctx.restore();
    },
    arayuz(ctx, t) { kart(ctx, 540, 230, 640, 190, '#ffd23f', 'TRİP YERKEN', 'GEÇEN SÜRE', belir(t, 0.05), -2, '#ffffff'); },
  },
  // S2 — çamaşır odası: "…son 1 dakikası 10 dakika sürüyor ya" → gösterge 0:01'de takılı, duvar saati 10 dakika ilerler
  {
    a: 1.1, b: 4.84, kam: KD(560, 1300, 1050, 1.0, 0.03),
    dunya(ctx, t, L, u) {
      ctx.save(); kamera(ctx, this.kam(u)); camasirOdasi(ctx, t);
      const dk = anahtar(t, [[2.05, 0], [2.95, 10]]);
      duvarSaati(ctx, 870, 790, 88, 30 + dk, (dk * 60 + t * 6) % 60);
      camasirMakinesi(ctx, 330, 1600, 360, t, t * 1.6, '0:01', 0);
      const m = kisi(800, 1730, 95, t, 1);
      kollarCapraz(m); m.don = -0.4; m.goz.bak = [-0.8, 0.25]; m.agiz = { acik: 0, gulum: -0.2 }; m.kas = { yuk: 0.1, kiz: 0.3 };
      m.bacak.B = [0.5, 5.55 - 0.12 * Math.max(0, Math.sin(t * 7))];                       // ayağını sabırsızca vurur
      if (icinde(t, 2.15, 3.2)) { m.don = 0.2; m.goz = { tip: 'genis', bak: [0.4, -0.85] }; m.kas = { yuk: 0.9, kiz: 0 }; }   // saate bakar
      if (t > 3.2) { m.goz = { tip: 'bezgin', bak: [-0.8, 0.25] }; }
      insanCiz(ctx, KARAKTER.komedyenEv, m, t);
      ctx.restore();
    },
    arayuz(ctx, t) {
      kart(ctx, 540, 170, 520, 120, '#ffffff', 'SON 1 DAKİKA', null, belir(t, 1.25), -2, '#8fd3f4');
      kart(ctx, 540, 320, 560, 130, '#e5574a', '= 10 DAKİKA', null, belir(t, 2.1), 2);
    },
  },
  // S3 — çamaşır odası (yakın): "Sıkmaya geçtiğinde. Sıkılırken öyle olur." → tambur hızlanır; adam esner
  {
    a: 4.84, b: 7.7, kam: KD(580, 1260, 1000, 1.12, 0.03),
    dunya(ctx, t, L, u) {
      ctx.save(); kamera(ctx, this.kam(u)); camasirOdasi(ctx, t);
      duvarSaati(ctx, 870, 790, 88, 40 + (t - 4.84) * 0.5, (t * 6) % 60);
      const hiz = kar(1.6, 9, yumusak(aralik(t, 4.9, 5.6)));
      camasirMakinesi(ctx, 330, 1600, 360, t, 1.6 * 4.84 + (t - 4.84) * hiz, 'SIKMA', yumusak(aralik(t, 5.0, 5.6)));
      const m = kisi(800, 1730, 95, t, 1);
      kollarCapraz(m); m.don = -0.35; m.goz = { tip: 'bezgin', bak: [-0.7, 0.3] }; m.agiz = { acik: 0, gulum: -0.2 };
      if (icinde(t, 6.1, 7.2)) {                      // esner
        m.elA = [-0.15, -0.55]; m.elTipA = 'acik'; m.elAciA = derece(-95); m.elB = [0.9, 3.3];
        m.agiz = { acik: 0.6 * Math.sin(Math.PI * aralik(t, 6.1, 7.2)), sekil: 'O', gulum: 0 }; m.goz.tip = 'kapali'; m.basEgim = -5;
      }
      insanCiz(ctx, KARAKTER.komedyenEv, m, t);
      ctx.restore(); this.m = m;
    },
    arayuz(ctx, t, L, u) {
      kart(ctx, 540, 190, 400, 130, '#8fd3f4', 'SIKMA', null, belir(t, 5.0) * (1 - aralik(t, 6.0, 6.25)), -2);
      kart(ctx, 540, 190, 440, 130, '#b9bec6', 'SIKILMA', null, belir(t, 6.2), 2);
      const k = this.kam(u), [x, y] = ekrana(k, kafaDunya(this.m, 1.2, -1.3));
      sfxYazi(ctx, 'zzZ', x + 30, y - 20 * aralik(t, 6.9, 7.7), 70, -8, belir(t, 6.9, 0.4), '#ffffff', 1);
    },
  },
  // S4 — sahne: (kahkaha) → kolunu kaldırıp indirir
  {
    a: 7.7, b: 9.58, kam: u => KS(u, 1.3, 760, 0.03),
    dunya(ctx, t, L, u) {
      ctx.save(); kamera(ctx, this.kam(u)); perdeSahne(ctx, t);
      const p = sahnePoz(t);
      p.elA = anahtar(t, [[7.7, [-1.3, -1.3]], [8.6, [-1.35, -1.45]], [9.3, [-1.0, 2.3]]]); p.elTipA = 'acik'; p.elAciA = derece(-10);
      p.elB = [1.0, 2.3];
      insanCiz(ctx, KARAKTER.komedyen, p, t);
      ctx.restore();
    },
    arayuz() { },
  },
  // S5 — salon: "Bazen eşim de haklı olduğu bi konuda beni azarlarken zaman hiç geçmiyor yani."
  {
    a: 9.58, b: 14.2, kam: KD(500, 1000, 900, 1.05, 0.03),
    dunya(ctx, t, L, u) {
      ctx.save(); kamera(ctx, this.kam(u));
      const sn = t < 12.3 ? (t * 6) % 60 : (12.3 * 6) % 60 + (t - 12.3) * 0.6;           // "zaman geçmiyor": saniye ibresi neredeyse durur
      salonCiz(ctx, t, sn);
      const { a, e } = salonKisiler(t);
      if (icinde(t, 11.3, 12.4)) { e.elB = [1.5, 0.7 + 0.1 * Math.sin(t * 10)]; e.elTipB = 'isaret'; e.elAciB = derece(30); }
      if (t > 12.3) { a.goz = { tip: 'bezgin', bak: [0, 0.1] }; a.basY = 0.03; }
      insanCiz(ctx, KARAKTER.es, e, t); insanCiz(ctx, KARAKTER.komedyenEv, a, t);
      ctx.restore(); this.e = e;
    },
    arayuz(ctx, t, L, u) {
      const k = this.kam(u), [x, y] = ekrana(k, kafaDunya(this.e, 0, -1.6));
      kart(ctx, x + 30, y - 60, 300, 110, '#5fb84a', 'HAKLI', null, belir(t, 10.6) * (1 - aralik(t, 11.6, 11.85)), -4);
      azarBalonu(ctx, x + 140, y - 90, 320, 150, x + 40, y + 40, belir(t, 11.5, 0.3) * (1 - aralik(t, 12.3, 12.5)), t);
      const g = belir(t, 12.4);
      if (g > 0.01) {
        const sn = (12.3 * 6) % 60 + (t - 12.3) * 0.6;
        duvarSaati(ctx, 790, 330, 125, 47, sn, g);
        kart(ctx, 790, 520, 360, 100, '#e5574a', 'GEÇMİYOR', null, g, -2);
      }
    },
  },
  // S6 — kanepe (yakın): "Diyorum ki: sussa da Reels izlemeye devam etsem." → elinde telefon, düşüncede Reels
  {
    a: 14.2, b: 17.4, kam: KD(660, 900, 760, 1.55, 0.03),
    dunya(ctx, t, L, u) {
      ctx.save(); kamera(ctx, this.kam(u));
      salonCiz(ctx, t);
      const { a } = salonKisiler(t);                  // eşi kadrajın dışında (solda) — sadece azarı duyulur
      a.elB = [0.15, 2.35]; a.esyaB = telefonOnEl('kilit', t); a.elA = [-0.5, 3.0];
      a.goz = { tip: 'yari', bak: [0.05, 0.75] }; a.agiz.gulum = 0.15;
      insanCiz(ctx, KARAKTER.komedyenEv, a, t);
      ctx.restore();
    },
    arayuz(ctx, t) {
      azarBalonu(ctx, 170, 560, 280, 120, -60, 640, belir(t, 14.4, 0.3), t);
      dusunceBulutu(ctx, 790, 330, 400, 380, [640, 610], belir(t, 15.6, 0.5), c => { telefon(c, 0, 0, 300, 'reels', t, 0.06); });
    },
  },
  // S7 — sahne: (kahkaha) → elinde telefon, ekrana bakar
  {
    a: 17.4, b: 19.7, kam: u => KS(u, 1.4, 740, 0.03),
    dunya(ctx, t, L, u) {
      ctx.save(); kamera(ctx, this.kam(u)); perdeSahne(ctx, t);
      const p = sahnePoz(t); telefonDurusu(p, t, 'kilit');
      insanCiz(ctx, KARAKTER.komedyen, p, t);
      ctx.restore();
    },
    arayuz() { },
  },
  // S8 — salon: "Açamıyorum da." → başparmak ekranın üstünde kalır; yasak işareti; ter
  {
    a: 19.7, b: 22.1, kam: KD(520, 980, 880, 1.15, 0.03),
    dunya(ctx, t, L, u) {
      ctx.save(); kamera(ctx, this.kam(u));
      salonCiz(ctx, t);
      const { a, e } = salonKisiler(t);
      a.elB = [0.15, 2.35]; a.esyaB = telefonOnEl('kilit', t); a.elA = [-0.05, 2.5]; a.elTipA = 'isaret'; a.elAciA = derece(60);
      a.goz = { tip: 'genis', bak: [-0.85, 0] }; a.kas.yuk = 0.9; a.agiz = { acik: 0, gulum: 0.3 };
      insanCiz(ctx, KARAKTER.es, e, t); insanCiz(ctx, KARAKTER.komedyenEv, a, t);
      ctx.restore(); this.poz = a;
    },
    arayuz(ctx, t, L, u) {
      const k = this.kam(u), [x, y] = ekrana(k, [this.poz.x + 0.15 * this.poz.R, this.poz.y + 1.85 * this.poz.R]);
      yasakIsareti(ctx, x, y, 95, belir(t, 20.0, 0.35), 0.85);
      const [dx, dy] = ekrana(k, kafaDunya(this.poz, 1.0, -0.7));
      damla(ctx, dx, dy + 20 * aralik(t, 20.4, 21.4), 24, '#8fd3f4', belir(t, 20.4, 0.3));
    },
  },
  // S9 — telefon yakın plan: "Çünkü son izlediğim videonun sesi geliyor." → ekranda ses %100
  {
    a: 22.1, b: 26.2, kam: KD(620, 1000, 960, 1.6, 0.0),
    dunya(ctx, t, L, u) {
      ctx.save(); kamera(ctx, this.kam(u)); salonCiz(ctx, t); ctx.restore();
      ctx.fillStyle = 'rgba(40,30,40,0.45)'; ctx.fillRect(0, 0, W, H);                  // arka plan kısılır, telefon öne çıkar
    },
    arayuz(ctx, t) {
      const s = 1 + 0.03 * yumusak(aralik(t, 22.1, 26.2));
      olcekli(ctx, 540, 780, s, () => {
        telefon(ctx, 0, 0, 980, 'kilit', t, 0);
        const g = yumusak(aralik(t, 23.0, 23.4));
        if (g > 0.01) { ctx.save(); ctx.globalAlpha = g; telefon(ctx, 0, 0, 980, 'sesli', t, 0); ctx.restore(); }
        // başparmak (sağ alttan)
        tup(ctx, [[330, 520], [250, 300]], 95, KARAKTER.komedyenEv.deri);
      });
      kart(ctx, 540, 170, 560, 130, '#e5574a', 'SES AÇIK!', null, belir(t, 25.15), -3);
    },
  },
  // S10 — sahne: "Neyi izlediğimi de bilmiyorum." → düşüncede üç karışık video, soru işaretleri
  {
    a: 26.2, b: 30.2, kam: u => KS(u, 1.34, 760, 0.03),
    dunya(ctx, t, L, u) {
      ctx.save(); kamera(ctx, this.kam(u)); perdeSahne(ctx, t);
      const p = sahnePoz(t); telefonDurusu(p, t, 'kilit');
      if (t > 27.6) { p.kas.yuk = Math.max(p.kas.yuk, 0.7); }
      insanCiz(ctx, KARAKTER.komedyen, p, t);
      ctx.restore();
    },
    arayuz(ctx, t) {
      dusunceBulutu(ctx, 760, 330, 470, 330, [620, 600], belir(t, 27.6, 0.5), c => {
        telefon(c, -120, 10, 190, 'reels', t, -0.15); telefon(c, 0, -5, 200, 'kilit', t, 0.02); telefon(c, 120, 10, 190, 'reels', t + 0.7, 0.15);
      });
      for (const [x, y, a, t0] of [[560, 160, -10, 28.2], [990, 210, 12, 28.5], [930, 520, -6, 28.8]]) sfxYazi(ctx, '?', x, y, 90, a, belir(t, t0, 0.35), '#ffffff', 1);
    },
  },
  // S11 — salon: "Şimdi kadın hararetle kızarken bi açarım: 'iiiyyyeh!'" → buhar; telefon açılır, ses patlar
  {
    a: 30.2, b: 33.0, kam: KD(500, 1000, 900, 1.05, 0.03),
    dunya(ctx, t, L, u) {
      ctx.save(); kamera(ctx, this.kam(u));
      salonCiz(ctx, t);
      const { a, e } = salonKisiler(t);
      e.kizar = true; e.kas.kiz = 0.95; e.agiz = azarAgiz(t, 1.2);
      e.elB = [1.5, 0.6 + 0.12 * Math.sin(t * 11)]; e.elTipB = 'isaret'; e.elAciB = derece(30);
      const acti = t > 32.38;
      a.elB = [0.15, 2.35]; a.esyaB = telefonOnEl(acti ? 'reels' : 'kilit', t); a.elA = anahtar(t, [[31.6, [-0.5, 3.0]], [31.95, [-0.05, 2.5]]]); a.elTipA = 'isaret'; a.elAciA = derece(60);
      if (acti) {                                     // ses patlar: ikisi de donar
        a.goz = { tip: 'genis', bak: [0, 0.7] }; a.kas.yuk = 1; a.agiz = { acik: 0.15, sekil: 'O', gulum: 0 };
        e.agiz = { acik: 0.12, sekil: 'O', gulum: 0 }; e.goz = { tip: 'genis', bak: [0.85, 0.4] }; e.kas = { yuk: 0.9, kiz: 0 }; e.elB = [1.5, 0.6];
      }
      insanCiz(ctx, KARAKTER.es, e, t); insanCiz(ctx, KARAKTER.komedyenEv, a, t);
      ctx.restore(); this.e = e; this.poz = a;
    },
    arayuz(ctx, t, L, u) {
      const k = this.kam(u), [x, y] = ekrana(k, kafaDunya(this.e, 0, -1.3));
      for (let i = 0; i < 3; i++) {                   // buhar: sakin yükselir
        const tt = ((t - 30.3) * 0.7 + i / 3) % 1;
        buhar(ctx, x + (i - 1) * 70, y - 40 - tt * 140, 34, t < 32.4 ? Math.sin(tt * Math.PI) * 0.9 : 0);
      }
      azarBalonu(ctx, x + 250, y - 240, 360, 160, x + 70, y - 30, belir(t, 30.4, 0.3) * (1 - aralik(t, 32.3, 32.45)), t, 'BLA BLA BLA!');
      const [px, py] = ekrana(k, [this.poz.x + 0.15 * this.poz.R, this.poz.y + 1.85 * this.poz.R]);
      bagirmaBalonu(ctx, px + 60, py - 330, 520, 230, px, py - 70, belir(t, 32.4, 0.3), 'İİİYYYEH!', '#fff3a6');
      for (const [dx, dy, t0] of [[-230, -380, 32.5], [270, -420, 32.6], [-160, -560, 32.7]]) sfxYazi(ctx, '♪', px + dx, py + dy, 80, 0, belir(t, t0, 0.3), '#ffffff', 1);
    },
  },
  // S12 — salon (yakın): "…diye bi ses gelir." → eşinin öldürücü bakışı, adam donmuş gülümseme, ter
  {
    a: 33.0, b: 34.4, kam: KD(470, 920, 840, 1.32, 0.03),
    dunya(ctx, t, L, u) {
      ctx.save(); kamera(ctx, this.kam(u));
      salonCiz(ctx, t);
      const { a, e } = salonKisiler(t);
      e.goz = { tip: 'yari', bak: [0.85, 0.1] }; e.kas = { yuk: 0, kiz: 1 }; e.agiz = { acik: 0, gulum: -0.5, duz: true }; e.basEgim = 5;
      a.elB = [0.15, 2.35]; a.esyaB = telefonOnEl('reels', t); a.elA = [-0.5, 3.0];
      a.goz = { tip: 'genis', bak: [-0.85, 0] }; a.kas = { yuk: 1, kiz: 0 }; a.agiz = { acik: 0, gulum: 0.7 }; a.basY = 0;
      insanCiz(ctx, KARAKTER.es, e, t); insanCiz(ctx, KARAKTER.komedyenEv, a, t);
      ctx.restore(); this.poz = a;
    },
    arayuz(ctx, t, L, u) {
      const k = this.kam(u), [x, y] = ekrana(k, kafaDunya(this.poz, 1.0, -0.6));
      damla(ctx, x, y + 26 * aralik(t, 33.2, 34.3), 30, '#8fd3f4', belir(t, 33.2, 0.3));
    },
  },
  // S13 — sahne: (kahkaha) → komedyen gülümser, telefon elinde
  {
    a: 34.4, b: 35.6, kam: u => KS(u, 1.4, 740, 0.02),
    dunya(ctx, t, L, u) {
      ctx.save(); kamera(ctx, this.kam(u)); perdeSahne(ctx, t);
      const p = sahnePoz(t); telefonDurusu(p, t, 'reels');
      p.agiz.gulum = Math.max(p.agiz.gulum, 0.7); p.goz.tip = 'mutlu';
      insanCiz(ctx, KARAKTER.komedyen, p, t);
      ctx.restore();
    },
    arayuz() { },
  },
];
