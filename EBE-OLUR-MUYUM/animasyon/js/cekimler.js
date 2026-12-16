// EBE OLUR MUYUM — çekim listesi: her çekim {a, b, kam, dunya(), arayuz()}
// Göz yormasın: kamera yalnızca yavaşça yaklaşır/kayar; sarsıntı, ani zoom, flaş yok. Geçişler yumuşak (ana.js).
// Not: çekim nesnesinde durum saklarken this.a / this.b KULLANILMAZ (çekimin başlangıç/bitişidir) → this.poz, this.k…
const ANL = { x: 540, y: 1100, R: 200 };                 // selfie: anlatıcı (kapüşonlu)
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
const KD = (hx, hy, sy, z, zoom = 0.03) => u => ({ hx, hy, sx: 540, sy, z: z * (1 + zoom * yumusak(u)) });
// hız profili: %25 hızlanma, sabit hız, %25 yavaşlama (yumusak'a göre daha düşük tepe hızı)
function trapez(x, r = 0.25) {
  x = sinirla(x); const v = 1 / (1 - r);
  if (x < r) return v * x * x / (2 * r);
  if (x > 1 - r) return 1 - v * (1 - x) * (1 - x) / (2 * r);
  return v * (x - r / 2);
}
function olcekli(ctx, x, y, s, ciz) { if (s <= 0.01) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ciz(); ctx.restore(); }

function kisi(x, zemin, R, t, faz = 0, c = 1) {
  return {
    x, y: zemin - 5.89 * R * c, R, cocuk: c, basEgim: Math.sin(t * 0.9 + faz) * 2.5, basY: 0, don: 0,
    goz: { tip: 'acik', bak: [0, 0] }, kas: { yuk: 0.2, kiz: 0 }, agiz: { acik: 0, gulum: 0.35 },
    kirp: ((t + faz * 1.37) % 3.6) < 0.11, elA: [-1.0, 3.3], elB: [1.0, 3.3],
    bacak: { A: [-0.5, 5.55], B: [0.5, 5.55] },
  };
}
function otur(x, oturak, R, t, faz = 0, c = 1) {
  const p = kisi(x, 0, R, t, faz, c);
  p.y = oturak + 12 - 3.15 * R * c; p.bacak = { oturma: true };
  p.elA = [-0.62, 3.72]; p.elB = [0.62, 3.72];
  return p;
}
function yuru(p, t, hiz = 1, faz = 0, guc = 1) {
  if (guc <= 0.001) return;
  const a = t * 7 * hiz + faz, s = Math.sin(a), c = Math.cos(a);
  p.bacak = { A: [-0.5 + 0.42 * s * guc, 5.55 - Math.max(0, c) * 0.28 * guc], B: [0.5 - 0.42 * s * guc, 5.55 - Math.max(0, -c) * 0.28 * guc] };
  p.y -= (1 - Math.abs(s)) * 0.04 * p.R * guc;
  p.elA = [p.elA[0] - 0.12 * s * guc, p.elA[1]]; p.elB = [p.elB[0] - 0.12 * s * guc, p.elB[1]];
}
// yalnızca kollar (sıranın üstüne konan eller için: kişi → sıra → kollar)
function kollariCiz(ctx, K, p, t) {
  const Rb = p.R * (K.cocuk || 1);
  ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(derece(p.egim || 0));
  kolCiz(ctx, K, Rb, -1, p.elA, p.elTipA || 'yumruk', t, p.elAciA, p.esyaA);
  kolCiz(ctx, K, Rb, 1, p.elB, p.elTipB || 'yumruk', t, p.elAciB, p.esyaB);
  ctx.restore();
}

// ---------------------------------------------------------------- anlatıcı (selfie)
// orijinal videodan: baş eğimi/iniş-kalkış/dönüş, göz kapağı (telefona bakarken hep yarı kapalı), kaş; ağız ses zarfından
const KIRPMA = [1.25, 4.75, 6.8, 15.7, 17.35, 18.75];
const kirpiyor = t => KIRPMA.some(k => t >= k && t < k + 0.12);
function anlaticiPoz(t) {
  const i = kareNo(t), ag = sesAgiz(t);
  ag.gulum = 0.05 + YUZ.gul[i] * 0.45;
  return {
    x: ANL.x, y: ANL.y, R: ANL.R,
    basEgim: YUZ.egim[i] * 0.8, basY: YUZ.egik[i] + ag.acik * 0.02, don: YUZ.don[i], basX: YUZ.don[i] * 0.04,
    goz: { tip: 'acik', bak: [YUZ.don[i] * 0.25, 0.15], kapak: YUZ.kapak[i] },
    kas: { yuk: 0.1 + YUZ.kas[i] * 0.8, kiz: YUZ.kiz[i] * 0.6 },
    agiz: ag, kirp: kirpiyor(t),
    elA: [-1.05, 3.5], elB: [1.05, 3.5],
    bacak: { A: [-0.55, 5.55], B: [0.55, 5.55] },
  };
}
function anlaticiCekimi(a, b, z, sy, zoom, poz, ek, kam) {
  return {
    a, b, kam: kam || (u => ({ hx: ANL_KAFA[0], hy: ANL_KAFA[1], sx: 540, sy, z: z * (1 + zoom * yumusak(u)) })),
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k); odaSelfie(ctx, t);
      const p = anlaticiPoz(t); if (poz) poz(p, t); insanCiz(ctx, KARAKTER.anlatici, p, t);
      ctx.restore(); this.k = k; this.poz = p;
    },
    arayuz: ek || (() => { }),
  };
}

// hayal/fotoğraftaki küçük "ebe": pembe forma, kucakta bebek (merkez: boyun dibi)
function minikEbe(ctx, x, y, R, t, mutlu = 1) {
  const m = kisi(x, 0, R, t, 1); m.y = y;
  m.goz = { tip: 'mutlu' }; m.agiz = { acik: 0, gulum: 0.6 + 0.3 * mutlu }; m.kizar = true; m.basEgim = -5;
  m.elA = [-0.5, 2.15]; m.elB = [0.6, 2.05]; m.onKol = kucakBebek('uyku');
  insanCiz(ctx, KARAKTER.soranEbe, m, t);
}

// ---------------------------------------------------------------- çekimler
const SORU = "34 puan aldım KPSS'den ebe olur muyum? Olmak istiyorum.";
const CEKIMLER = [
  // S1 — selfie: anlatıcı gelen soruyu okur (telefona bakar); üstte genel tasarımlı soru kartı
  anlaticiCekimi(0, 2.4, 1.0, 920, 0.03,
    p => { p.goz.bak = [p.goz.bak[0], 0.55]; },
    (ctx, t) => soruKarti(ctx, 540, 330, 900, SORU, belir(t, 0.12), -1.5)),

  // S2 — soruyu soran genç, yatağında telefonla: "…ebe olur muyum? Olmak istiyorum." → hayal bulutu: pembe formalı ebe
  {
    a: 2.4, b: 4.45, kam: KD(560, 930, 1000, 1.05, 0.03),
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k);
      yatakOdasi(ctx, t); yatakOn(ctx);
      const p = otur(650, YATAK.oturak, 110, t, 0.4), hayal = t > 3.36;
      p.elA = [-0.32, 2.2]; p.elB = [0.32, 2.2];
      p.onKol = (c, Rb) => telefonArka(c, 0, 1.92 * Rb, 0.95 * Rb, 0.04);
      p.goz = hayal ? { tip: 'mutlu' } : { tip: 'acik', bak: [0.05, 0.75] };
      p.kas = { yuk: hayal ? 0.8 : 0.45, kiz: 0 };
      p.agiz = Object.assign(sesAgiz(t), { gulum: hayal ? 0.75 : 0.35 });
      p.kizar = hayal; p.basEgim += -6 * yumusak(aralik(t, 3.36, 3.9));
      insanCiz(ctx, KARAKTER.soran, p, t);
      ctx.restore(); this.k = k; this.poz = p;
    },
    arayuz(ctx, t) {
      const [hx, hy] = ekrana(this.k, kafaDunya(this.poz, -0.7, -1.1));
      dusunceBulutu(ctx, 330, 360, 540, 430, [hx, hy], belir(t, 2.6, 0.5), c => {
        c.save(); c.beginPath(); c.ellipse(0, 0, 240, 175, 0, 0, Math.PI * 2); c.clip();
        minikEbe(c, 10, 62, 60, t, belir(t, 3.36));
        c.restore();
        kalp(c, -175, -60, 42, belir(t, 3.4), -15);
        kalp(c, 180, -25, 34, belir(t, 3.6), 12);
        kalp(c, 150, 95, 24, belir(t, 3.8), 8, '#f6a6c1');
      });
    },
  },

  // S3 — selfie: "Sen bu puanla gebe bile olamazsın." → harf kartı EBE → GEBE, "OLAMAZ" damgası; tek kaş kalkar
  anlaticiCekimi(4.45, 7.05, 1.08, 980, 0.03,
    (p, t) => { p.goz.bak = [p.goz.bak[0], 0.05]; p.kas.tekSag = 0.9 * zarfAc(t, 5.35, 6.75, 0.25, 0.3); },
    (ctx, t) => {
      harfKarti(ctx, 540, 330, belir(t, 4.6), aralik(t, 5.38, 5.8), -2);
      kart(ctx, 760, 470, 300, 100, '#e5383b', 'OLAMAZ', null, belir(t, 5.95), -8);
    }),

  // S4 — sınav salonu: "Sınava girdin, kalem senden daha zekidir. 34 puan nasıl aldın?"
  // gözlüklü kepli kalem kendi kendine işaretler; zekâ grafiği; sonra puan kâğıdı (34, kırmızı daire)
  {
    a: 7.05, b: 10.12, kam: KD(540, 1000, 900, 1.06, 0.03),
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k);
      sinif(ctx, t);
      const p = otur(540, 1303, 100, t, 0.8);
      p.elA = [-0.85, 2.2]; p.elB = [0.2, 2.28]; p.elTipA = p.elTipB = 'yumruk';
      if (t < 7.94) { p.goz = { tip: 'acik', bak: [0.6, 0.75] }; p.kas = { yuk: 0.2, kiz: 0.55 }; p.agiz = { acik: 0.08, sekil: 'U', gulum: -0.2 }; }
      else if (t < 9.0) { p.goz = { tip: 'genis', bak: [0.9, 0.25] }; p.kas = { yuk: 1, kiz: 0 }; p.agiz = { acik: 0.25, sekil: 'O', gulum: 0 }; p.don = 0.3; }
      else { p.goz = { tip: 'acik', bak: [0, 0] }; p.kas = { yuk: 1, kiz: 0 }; p.agiz = { acik: 0, gulum: 0.25 }; p.kizar = true; p.basEgim = -4; }
      const kollar = { elA: p.elA, elB: p.elB }; p.elA = p.elB = null;
      insanCiz(ctx, KARAKTER.soran, p, t);
      sira(ctx); cevapKagidi(ctx, t, Math.floor(sinirla((t - 7.1) / 0.8) * 20));
      Object.assign(p, kollar); kollariCiz(ctx, KARAKTER.soran, p, t);
      // kalem: önce karalar, sonra dikilir, kameraya döner, gözlüğü parlar
      const dik = yumusak(aralik(t, 7.9, 8.25)), yaz = 1 - dik;
      const kx = kar(700, 720, dik) + yaz * 55 * Math.sin(t * 5.2), aci = yaz * (-0.18 + 0.1 * Math.sin(t * 5.2 + 1));
      const bak = t < 7.94 ? [-0.4, 0.8] : t < 9.0 ? [0, 0] : [-0.9, 0.2];
      const kol = t > 8.0 && t < 9.0 ? [73 * 0.9, -330 * 0.86] : undefined;
      kalemKarakter(ctx, kx, 1212, 330, t, { aci, bak, parilti: zarfAc(t, 8.05, 8.75, 0.2, 0.25), gulum: t < 9.0 ? 0.9 : 0.2, kol });
      ctx.restore(); this.k = k; this.poz = p;
    },
    arayuz(ctx, t) {
      const [hx, hy] = ekrana(this.k, kafaDunya(this.poz, -0.95, -1.35));
      sfxYazi(ctx, '?', hx, hy, 120, -8, belir(t, 7.3, 0.4) * (1 - aralik(t, 7.85, 8.05)), '#ffffff');
      zekaKarti(ctx, 300, 300, belir(t, 8.0) * (1 - aralik(t, 8.85, 9.0)), aralik(t, 8.15, 8.65), -4);
      puanKarti(ctx, 760, 320, belir(t, 9.0), aralik(t, 9.06, 9.5), 4);
      if (t > 9.3) { const [dx, dy] = ekrana(this.k, kafaDunya(this.poz, 0.92, -0.35)); damla(ctx, dx, dy + aralik(t, 9.3, 10.1) * 30, 22, '#8fd3f4', belir(t, 9.3)); }
    },
  },

  // S5 — doğumhane: "Bir de sen erkeksin, ebelikle ne işin var senin? Ya sana bir de çırak lazım. Allah'ım yarabbim…"
  // pembe formalı genç kucağında bebekle; emektar hemşire süzer, eller belde; tulumlu çırak alet çantasıyla girer; hemşire alnına vurur
  {
    a: 10.12, b: 14.26,
    kam(u) {
      const t = this.a + u * (this.b - this.a), v = trapez(aralik(t, 12.0, 13.6));
      return { hx: kar(500, 600, v), hy: kar(1015, 1040, v), sx: 540, sy: 930, z: kar(1.08, 0.98, v) };
    },
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k);
      dogumhane(ctx, t);
      const Z = DOGUM.zemin;
      // hemşire
      const h = kisi(320, Z, 90, t, 0.3);
      h.don = 0.35; h.goz = { tip: 'acik', bak: [0.7, 0] }; h.kas = { yuk: 0.2, kiz: 0 }; h.agiz = { acik: 0, gulum: 0.1, duz: true };
      if (t > 10.5) { h.goz.bak = [0.75, 0.55 * Math.sin((t - 10.5) * 4.2)]; h.kas = { yuk: 0.1, kiz: 0.2, tekSag: 0.9 }; }
      if (t > 11.3) { h.elA = [-1.0, 2.3]; h.elB = [1.0, 2.3]; h.basEgim = 5; h.goz.bak = [0.8, 0.1]; }
      if (t > 12.5) { h.goz = { tip: 'genis', bak: [1, 0.1] }; h.kas = { yuk: 1, kiz: 0 }; }
      if (t > 13.4) {
        const f = yumusak(aralik(t, 13.4, 13.75));
        h.elB = [kar(1.0, 0.1, f), kar(2.3, -1.6, f)]; h.elTipB = 'acik'; h.elAciB = derece(-160);
        h.goz = { tip: 'kapali' }; h.kas = { yuk: 1, kiz: 0 }; h.basEgim = kar(5, -8, f); h.agiz = { acik: 0.1, sekil: 'O', gulum: -0.3 };
      }
      insanCiz(ctx, KARAKTER.hemsire, h, t);
      // genç (ebe kılığında), kucakta bebek
      const s = kisi(620, Z, 90, t, 1.2);
      s.elA = [-0.5, 2.15]; s.elB = [0.6, 2.05]; s.onKol = kucakBebek('uyku');
      if (t < 10.5) { s.goz = { tip: 'mutlu' }; s.agiz = { acik: 0, gulum: 0.85 }; }
      else if (t < 12.45) { s.goz = { tip: 'acik', bak: [-0.7, 0] }; s.kas = { yuk: 1, kiz: 0 }; s.agiz = { acik: 0, gulum: 0.15 }; s.don = -0.25; }
      else if (t < 13.3) { s.goz = { tip: 'genis', bak: [0.9, 0.1] }; s.kas = { yuk: 0.8, kiz: 0 }; s.agiz = { acik: 0.15, sekil: 'O', gulum: 0 }; s.don = 0.3; }
      else { s.goz = { tip: 'mutlu' }; s.agiz = { acik: 0, gulum: 0.7 }; s.don = 0.2; }
      insanCiz(ctx, KARAKTER.soranEbe, s, t);
      // çırak: sağdan yürüyerek girer
      let c = null;
      if (t > 12.35) {
        const v = aralik(t, 12.42, 13.15);
        c = kisi(kar(1260, 880, v), Z, 84, t, 2, KARAKTER.cirak.cocuk);
        c.elA = [-1.05, 2.9]; c.esyaA = cantaEl; c.elB = [1.25, 0.3]; c.esyaB = anahtarEl;
        c.goz = { tip: v >= 1 ? 'mutlu' : 'acik', bak: [-0.6, 0] }; c.agiz = { acik: 0, gulum: 0.9 }; c.don = -0.2;
        yuru(c, t, 1.3, 0, 1 - aralik(t, 13.05, 13.2));
        insanCiz(ctx, KARAKTER.cirak, c, t);
      }
      ctx.restore(); this.k = k; this.h = h; this.s = s; this.c = c;
    },
    arayuz(ctx, t) {
      const [hx, hy] = ekrana(this.k, kafaDunya(this.h, 0.2, -1.75));
      sfxYazi(ctx, '?', hx - 40, hy, 110, -10, belir(t, 10.62) * (1 - aralik(t, 12.3, 12.5)), STIL.sari);
      sfxYazi(ctx, '?', hx + 50, hy - 30, 140, 8, belir(t, 11.4) * (1 - aralik(t, 12.3, 12.5)), STIL.sari);
      if (t > 11.4 && t < 12.6) { const [dx, dy] = ekrana(this.k, kafaDunya(this.s, -0.95, -0.3)); damla(ctx, dx, dy + aralik(t, 11.4, 12.4) * 25, 20, '#8fd3f4', belir(t, 11.45) * (1 - aralik(t, 12.3, 12.6))); }
      if (this.c) { const [cx, cy] = ekrana(this.k, kafaDunya(this.c, 0, -2.2)); kart(ctx, cx, cy, 230, 90, '#e8c15a', 'ÇIRAK', null, belir(t, 13.0), 4); }
    },
  },

  // S6 — selfie: "Ebe olacakmış." (göz devirir, köşede "müstakbel ebe" fotoğrafı) → "Sonra yanlış şeyleri çıkarıyorsunuz,
  // biz uğraşıyoruz." → soru kartları birer birer düşer, anlatıcı yorgun; kamera yavaşça geri çekilir
  anlaticiCekimi(14.26, 19.2, 1.1, 1000, 0,
    (p, t) => {
      const devir = zarfAc(t, 14.35, 15.45, 0.3, 0.35);
      p.goz.bak = [kar(p.goz.bak[0], 0.3, devir), kar(0.08, -0.85, devir)];
      p.goz.kapak = kar(p.goz.kapak, 0.22, devir);
      if (t > 16.4) { const y = yumusak(aralik(t, 16.4, 17.0)); p.kas.yuk = kar(p.kas.yuk, 0.75, y); p.goz.kapak = kar(p.goz.kapak, 0.5, y); }
    },
    function (ctx, t) {
      // "müstakbel ebe" fotoğrafı
      olcekli(ctx, 270, 400, belir(t, 14.4) * (1 - aralik(t, 16.15, 16.45)), () => {
        ctx.rotate(derece(-7));
        ctx.fillStyle = 'rgba(58,42,34,0.22)'; ctx.fillRect(-142, -162, 300, 350);
        ctx.beginPath(); ctx.rect(-150, -175, 300, 350); boya(ctx, '#ffffff', KONTUR, 6);
        ctx.save(); ctx.beginPath(); ctx.rect(-128, -152, 256, 250); boya(ctx, '#d6ede4', KONTUR, 4); ctx.clip();
        minikEbe(ctx, 0, 10, 56, t, 1);
        ctx.restore();
        ctx.font = `700 40px ${YAZI_TIPI}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#2f3a4a'; ctx.fillText('müstakbel ebe', 0, 138);
      });
      // ekrana düşen soru kartları
      for (const [t0, x, y, w, m, aci] of [[16.55, 300, 210, 420, 'Ebe olur muyum?', -6], [17.15, 790, 300, 380, 'Gebe olur muyum?', 5],
        [17.75, 300, 470, 380, '34 yeter mi?', 4], [18.35, 790, 560, 380, 'Çırak lazım mı?', -5]]) {
        const d = 1 - yumusak(aralik(t, t0, t0 + 0.45));
        soruKarti(ctx, x, y - d * 70, w, m, belir(t, t0), aci, 40);
      }
      if (t > 18.4) { const [dx, dy] = ekrana(this.k, kafaDunya(this.poz, 0.95, -0.45)); damla(ctx, dx, dy + aralik(t, 18.4, 19.2) * 30, 30, '#8fd3f4', belir(t, 18.45)); }
    },
    u => {
      const t = 14.26 + u * (19.2 - 14.26), v = yumusak(aralik(t, 14.3, 19.2));
      return { hx: ANL_KAFA[0], hy: ANL_KAFA[1], sx: 540, sy: kar(1000, 1010, v), z: kar(1.1, 0.98, v) };
    }),
];
