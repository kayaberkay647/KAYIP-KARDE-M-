// SALI GÜNÜNÜN GEREKSİZLİĞİ (hikâye tarzı) — çekim listesi: her çekim {a, b, dunya(), arayuz()}
// dunya: kamera uygulanmış sahne + ön plan (ışık/vinyet altında kalır); arayuz: kartlar, efekt yazıları
const COCUK = { x: 540, y: 1005, R: 95 };
const KAFA = [COCUK.x, COCUK.y - 1.3 * COCUK.R];

// ---------------------------------------------------------------- yardımcılar
function sesAgiz(t, carp = 1) {
  const i = Math.min(SES.acik.length - 1, Math.max(0, Math.round(t * SES.fps)));
  return { acik: sinirla(SES.acik[i] * carp), sekil: SES.sekil[i] };
}
const KIRPMA = [1.3, 2.25, 4.42, 5.95, 8.95, 9.85, 12.95];
function kirpiyor(t) { return KIRPMA.some(k => t >= k && t < k + 0.11); }

// anahtar kareler: [[t, değer], ...] — değer sayı ya da dizi; aralar yumuşak geçiş
function anahtar(t, k) {
  if (t <= k[0][0]) return k[0][1];
  for (let i = 1; i < k.length; i++) if (t < k[i][0]) {
    const u = yumusak((t - k[i - 1][0]) / (k[i][0] - k[i - 1][0])), a = k[i - 1][1], b = k[i][1];
    return Array.isArray(a) ? a.map((v, j) => kar(v, b[j], u)) : kar(a, b, u);
  }
  return k[k.length - 1][1];
}
const pop = (t, t0, sure = 0.28) => t < t0 ? 0 : geriAt((t - t0) / sure);
function darbe(t, zamanlar, sonum = 10) { let s = 0; for (const z of zamanlar) if (t >= z) s += Math.exp(-(t - z) * sonum); return s; }
function sarsinti(t, zamanlar, guc) {
  let x = 0, y = 0;
  for (const z of zamanlar) if (t >= z) { const e = Math.exp(-(t - z) * 12) * guc; x += Math.sin((t - z) * 71) * e; y += Math.cos((t - z) * 57) * e * 0.7; }
  return [x, y];
}
// dünya noktası (hx,hy) ekranda (sx,sy)'ye gelsin, z yakınlaştırma
function kamera(ctx, hx, hy, sx, sy, z) { ctx.translate(sx, sy); ctx.scale(z, z); ctx.translate(-hx, -hy); }
const ekranY = (wy, hy, sy, z) => sy + (wy - hy) * z;
const dunyaY = (ey, hy, sy, z) => hy + (ey - sy) / z;
const dunyaX = (ex, hx, sx, z) => hx + (ex - sx) / z;

function temelCocuk(t) {
  const ag = sesAgiz(t);
  return {
    x: COCUK.x, y: COCUK.y, R: COCUK.R, egim: 0,
    basEgim: Math.sin(t * 1.7) * 1.5 + ag.acik * 2 * Math.sin(t * 7), basX: 0, basY: Math.sin(t * 2.6) * 0.012 + ag.acik * 0.025,
    goz: { tip: 'acik', bak: [0, 0] }, kas: { yuk: 0, kiz: 0 }, agiz: ag, kirp: kirpiyor(t),
    elA: [-1.22, 2.6], elB: [1.22, 2.6], elTipA: 'yumruk', elTipB: 'yumruk',
    bacak: { A: [-0.5, 5.55], B: [0.5, 5.55], bukum: 0 },
  };
}
const kafaDunya = (p, dx, dy) => { const [x, y] = kafaMerkezi(p); return [x + dx * p.R, y + dy * p.R]; };

// ---------------------------------------------------------------- çekimler
const CEKIMLER = [
  // S1 — geniş plan: esneyen, uykulu çocuk + başlık
  {
    a: 0, b: 0.72,
    dunya(ctx, t, L, u) {
      const z = 1.0 + 0.045 * yumusak(u);
      ctx.save(); kamera(ctx, 540, 1010, 540, 1010, z);
      balkonCiz(ctx, t);
      const p = temelCocuk(t);
      p.goz = { tip: 'kapali' }; p.kas = { yuk: 0.5, kiz: -0.4 }; p.basEgim = -7 + Math.sin(t * 3) * 2;
      p.agiz = { acik: 0.75, sekil: 'O' };
      p.elA = [-0.08 + Math.sin(t * 5) * 0.03, -0.6]; p.elTipA = 'acik'; p.elAciA = derece(70);
      cocukCiz(ctx, p, t);
      const [zx, zy] = kafaDunya(p, 0.95, -1.15);
      zzz(ctx, zx, zy, 150, t);
      ctx.restore();
    },
    arayuz() { },
  },
  // S2 — araya giren çekim: duvardaki bezgin SALI takvimi + vızıldayan sinek
  {
    a: 0.72, b: 1.74,
    dunya(ctx, t, L, u) {
      const z = 1.0 + 0.13 * yumusak(u);
      ctx.save(); kamera(ctx, 540, 900, 540, 900, z);
      duvarTakvimi(ctx, t);
      const yer = l => [540 + 300 * Math.sin(l * 3.3 + 0.6), 900 + 170 * Math.sin(l * 6.6 + 0.8)];
      ctx.fillStyle = STIL.kontur;
      for (let k = 2; k < 18; k += 1.5) { const [x, y] = yer(L - k * 0.025); ctx.beginPath(); ctx.arc(x, y, 5, 0, Math.PI * 2); ctx.fill(); }
      const [sx, sy] = yer(L); sinek(ctx, sx, sy, 56, t);
      ctx.restore();
    },
    arayuz() { },
  },
  // S3 — orta plan: avuç yukarı "gereksiz bir gün", GEREKSİZLİK ÖLÇER kırmızıya
  {
    a: 1.74, b: 3.0,
    dunya(ctx, t, L, u) {
      const z = 2.15 * (1 + 0.05 * yumusak(u)) + 0.12 * darbe(t, [2.6], 9);
      const sx = 540, sy = 770;
      ctx.save(); kamera(ctx, KAFA[0], KAFA[1], sx, sy, z);
      balkonCiz(ctx, t, false);
      const p = temelCocuk(t);
      const yok = aralik(t, 2.56, 2.66);
      p.goz = { tip: yok > 0.5 ? 'genis' : 'bezgin', bak: [0, 0] };
      p.kas = { yuk: kar(-0.35, 0.1, yok), kiz: kar(0.35, 1, yok) };
      p.basEgim += kar(5, -2, yok); p.basY += yok * 0.04;
      p.agiz.genis = yok * 0.25;
      const bob = Math.sin(t * 9) * 0.06 * sesAgiz(t).acik;
      p.elB = anahtar(t, [[1.74, [1.25, 2.7]], [1.92, [1.95, 1.2]], [2.5, [2.0, 1.1]], [2.62, [1.7, 0.7]]]).map((v, i) => v + (i ? bob : 0));
      p.elTipB = 'acik'; p.elAciB = derece(anahtar(t, [[1.74, 0], [1.92, 35], [2.6, 20]]));
      cocukCiz(ctx, p, t);
      if (t > 2.6) { const [ux, uy] = kafaDunya(p, -1.15, -0.95); unlem(ctx, ux, uy, 80, -12, pop(t, 2.6, 0.2)); }
      ctx.restore();
      korkulukCiz(ctx, 1555, 1.15);
    },
    arayuz(ctx, t) {
      const s = pop(t, 1.8, 0.3);
      const adim = sinirla(Math.floor((t - 1.86) / 0.07) + 1, 0, 11);
      let d = 0.08 + 0.92 * adim / 11;
      if (t > 1.86 && adim < 11) d += 0.03 * Math.exp(-((t - 1.86) % 0.07) * 40);
      if (t > 2.62) d = 1 + 0.02 * Math.sin(t * 60);
      const sars = t > 2.6 ? Math.sin(t * 50) * 3 * Math.exp(-(t - 2.6) * 3) : 0;
      olcerKart(ctx, 820, 330, 118, d, 'GEREKSİZLİK ÖLÇER', s, sars);
    },
  },
  // S4 — yakın plan: "Yok! Yok! YOK!" — yumruklar korkuluğa, YOK! yazıları, sarsıntı
  {
    a: 3.0, b: 4.56,
    dunya(ctx, t, L, u) {
      const vur = [3.0, 3.82, 4.18];
      const z = 2.85 * (1 + 0.04 * yumusak(u)) + 0.22 * darbe(t, vur, 10);
      const [shx, shy] = sarsinti(t, vur, 22);
      const sx = 540 + shx, sy = 800 + shy, yUst = 1610;
      ctx.save(); kamera(ctx, KAFA[0], KAFA[1], sx, sy, z);
      balkonCiz(ctx, t, false);
      const pAlfa = Math.max(0, 1 - (t - 4.18) * 2.2) * (t >= 4.18 ? 1 : 0);
      if (pAlfa > 0) patlama(ctx, KAFA[0], KAFA[1], 900, 18, t * 0.4, '#ffd23f', '#ffb347', pAlfa * 0.75);
      const p = temelCocuk(t);
      p.goz = { tip: 'genis', bak: [0, 0] }; p.kas = { yuk: -0.2, kiz: 1 }; p.kizar = true;
      p.agiz = sesAgiz(t, 1.3); p.agiz.genis = 0.3;
      p.basEgim = Math.sin(L * 23) * 5 * sesAgiz(t).acik + Math.sin(t * 2) * 2;
      // yumruklar: her vuruşta korkuluğa iner
      const dinlen = (dunyaY(yUst, KAFA[1], sy, z) - COCUK.y) / COCUK.R - 0.22;
      let kalk = 0;
      for (const [b0, b1] of [[3.5, 3.82], [3.9, 4.18]]) {
        if (t >= b0 && t < b1 - 0.06) kalk = yumusak((t - b0) / (b1 - 0.06 - b0));
        else if (t >= b1 - 0.06 && t < b1) kalk = 1 - (t - (b1 - 0.06)) / 0.06;
      }
      const yy = dinlen - 0.85 * kalk;
      p.elA = [-1.25, yy]; p.elB = [1.25, yy];
      cocukCiz(ctx, p, t);
      // titreme çizgileri
      ctx.strokeStyle = STIL.kontur; ctx.lineCap = 'round'; ctx.lineWidth = 7;
      const e = 0.5 + 0.5 * Math.sin(t * 40);
      for (const sg of [-1, 1]) for (let k = 0; k < 3; k++) {
        const [x, y] = kafaDunya(p, sg * (1.35 + 0.08 * e), -0.55 + k * 0.32);
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + sg * 0.3 * COCUK.R, y - (1 - k) * 0.12 * COCUK.R); ctx.stroke();
      }
      ctx.restore();
      korkulukCiz(ctx, yUst + shy, 1.5);
    },
    arayuz(ctx, t) {
      sfxYazi(ctx, 'YOK!', 235, 430, 140, -14, pop(t, 3.0, 0.22));
      sfxYazi(ctx, 'YOK!', 850, 410, 150, 12, pop(t, 3.82, 0.22));
      sfxYazi(ctx, 'YOK!', 540, 195, 230, -4, pop(t, 4.18, 0.22));
    },
  },
  // S5 — orta plan: işaret parmağı, fikir ampulü
  {
    a: 4.56, b: 5.45,
    dunya(ctx, t, L, u) {
      const z = 2.15 * (1 + 0.05 * yumusak(u)) + 0.08 * darbe(t, [4.93], 8);
      const sx = 540, sy = 790;
      ctx.save(); kamera(ctx, KAFA[0], KAFA[1], sx, sy, z);
      balkonCiz(ctx, t, false);
      const p = temelCocuk(t);
      const fikir = aralik(t, 4.88, 5.0);
      p.goz = { tip: fikir > 0.5 ? 'genis' : 'acik', bak: [kar(0.4, 0, fikir), kar(-0.5, 0, fikir)] };
      p.kas = { yuk: kar(0.2, 1, fikir), kiz: 0 };
      p.agiz.gulum = 0.6;
      p.basEgim += kar(-6, 4, fikir);
      p.elB = anahtar(t, [[4.56, [1.25, 2.7]], [4.82, [1.6, -0.7]]]);
      p.elB[0] += Math.sin(t * 16) * 0.05 * fikir;
      p.elTipB = 'isaret'; p.elAciB = derece(Math.sin(t * 16) * 6 * fikir);
      cocukCiz(ctx, p, t);
      const [ax, ay] = kafaDunya(p, -1.05, -1.75);
      ampul(ctx, ax, ay, 52, pop(t, 4.93, 0.3), t);
      ctx.restore();
      korkulukCiz(ctx, 1560, 1.15);
    },
    arayuz() { },
  },
  // S6 — araya giren çekim: PZT bloğundan ÇAR bloğuna zıplama, SALI devrilir
  {
    a: 5.45, b: 8.2,
    dunya(ctx, t, L, u) {
      const z = 1.1 + 0.05 * yumusak(u);
      ctx.save(); kamera(ctx, 540, 1000, 540, 830, z);
      blokArkaplan(ctx, t);
      const [PZT, SALI, CAR] = BLOKLAR;
      // planlanan sıçrama yolu (sarı noktalı yay)
      const ust = b => BLOK_ZEMIN - b.h;
      const yol = v => [kar(PZT.x, CAR.x, v), kar(ust(PZT), ust(CAR), v) - 4 * 330 * v * (1 - v)];
      const yolA = aralik(t, 5.95, 6.4) * (1 - aralik(t, 7.25, 7.5));
      if (yolA > 0) {
        const n = Math.floor(24 * aralik(t, 5.95, 6.35));
        for (let i = 1; i <= n; i++) {
          const [x, y] = yol(i / 25); ctx.globalAlpha = yolA;
          ctx.beginPath(); ctx.arc(x, y - 30, 11, 0, Math.PI * 2); boya(ctx, STIL.sari, STIL.kontur, 5);
        }
        if (n >= 24) { const [x, y] = yol(0.985); ctx.save(); ctx.translate(x, y - 40); ctx.rotate(derece(60)); ctx.beginPath(); ctx.moveTo(-26, -18); ctx.lineTo(16, 0); ctx.lineTo(-26, 18); ctx.closePath(); boya(ctx, STIL.sari, STIL.kontur, 5); ctx.restore(); }
        ctx.globalAlpha = 1;
      }
      // bloklar
      const dev = Math.pow(aralik(t, 7.45, 7.7), 2);
      const salIfade = t > 6.6 ? 'saskin' : 'bezgin';
      blokCiz(ctx, SALI, t, dev, 0, salIfade);
      blokCiz(ctx, PZT, t, 0, 0, t > 6.5 ? 'saskin' : 'notr');
      const ez = t >= 7.22 ? Math.exp(-(t - 7.22) * 9) * Math.cos((t - 7.22) * 30) : 0;
      blokCiz(ctx, CAR, t, 0, ez, 'mutlu');
      tozBulutu(ctx, SALI.x, BLOK_ZEMIN, 260, aralik(t, 7.7, 8.3), 3);
      // çocuk (küçük boy)
      const R = 40;
      const p = temelCocuk(t);
      p.R = R; p.bacak = { A: [-0.5, 5.55], B: [0.5, 5.55], bukum: 0 };
      p.goz = { tip: 'acik', bak: [0.8, -0.1] }; p.kas = { yuk: 0.4, kiz: 0 };
      let fx, fy, donus = 0, ezik = 0;
      const comel = aralik(t, 6.02, 6.36) * (1 - aralik(t, 6.36, 6.44));
      if (t < 6.42) {
        fx = PZT.x; fy = ust(PZT);
        p.elB = anahtar(t, [[5.45, [1.25, 2.6]], [5.65, [2.2, 0.4]], [6.0, [2.2, 0.4]], [6.3, [1.7, 1.9]]]);
        p.elTipB = t < 6.0 ? 'isaret' : 'yumruk'; p.elAciB = derece(90);
        p.elA = anahtar(t, [[6.0, [-1.22, 2.6]], [6.3, [-1.7, 1.9]]]);
        ezik = comel;
      } else if (t < 7.22) {
        const v = (t - 6.42) / 0.8;
        fx = kar(PZT.x, CAR.x, v); fy = kar(ust(PZT), ust(CAR), v) - 4 * 330 * v * (1 - v);
        donus = 360 * yumusak(aralik(v, 0.15, 0.85));
        p.elA = [-1.6, -1.1]; p.elB = [1.6, -1.1]; p.elTipA = p.elTipB = 'acik';
        p.bacak = { A: [-0.6, 4.6], B: [0.6, 4.6], bukum: 1.6 };
        p.goz = { tip: 'genis', bak: [0.6, 0] };
        p.agiz = { acik: 0.5, sekil: 'O' };
      } else {
        fx = CAR.x; fy = ust(CAR) + ez * 8;
        ezik = Math.max(0, Math.exp(-(t - 7.22) * 10));
        p.elA = anahtar(t, [[7.25, [-1.6, 1.6]], [7.45, [-1.8, -1.0]]]); p.elB = anahtar(t, [[7.25, [1.6, 1.6]], [7.45, [1.8, -1.0]]]);
        p.elTipA = p.elTipB = 'acik';
        p.goz = { tip: t > 7.4 ? 'mutlu' : 'genis' }; p.agiz.gulum = 0.8;
        p.basEgim = Math.sin(t * 9) * 5 * aralik(t, 7.3, 7.5);
      }
      // çömelme / ezilme: ayaklar yerde kalır
      const cm = Math.max(comel, ezik);
      p.bacak.A[1] -= 0.75 * cm; p.bacak.B[1] -= 0.75 * cm; p.bacak.bukum += 1.8 * cm;
      const ayakAlti = p.bacak.A[1] + 0.34;
      p.x = fx; p.y = fy - ayakAlti * R;
      ctx.save();
      const mx = p.x, my = p.y + 2.2 * R;
      ctx.translate(mx, my); ctx.rotate(derece(donus)); ctx.translate(-mx, -my);
      cocukCiz(ctx, p, t);
      ctx.restore();
      tozBulutu(ctx, CAR.x, ust(CAR), 130, aralik(t, 7.22, 7.7), 7);
      ctx.restore();
    },
    arayuz() { },
  },
  // S7 — orta-geniş plan: iki kol havada "Nesi bir gün ya bu? Bu ne ya bu böyle?!" + ?! + ter
  {
    a: 8.2, b: 10.15,
    dunya(ctx, t, L, u) {
      const z = 1.75 * (1 + 0.04 * yumusak(u)) + 0.22 * yumusak(aralik(t, 9.42, 9.62));
      const sx = 540, sy = 800;
      ctx.save(); kamera(ctx, KAFA[0], KAFA[1], sx, sy, z);
      balkonCiz(ctx, t, false);
      const p = temelCocuk(t);
      p.goz = { tip: 'genis', bak: [0, 0] }; p.kas = { yuk: 0.8, kiz: 0.25 };
      const ag = sesAgiz(t).acik;
      const sal = Math.sin(t * 13) * 0.09 * ag;
      p.elA = anahtar(t, [[8.2, [-1.4, 2.2]], [8.38, [-2.05, -0.75]]]).map((v, i) => v + (i ? sal : 0));
      p.elB = anahtar(t, [[8.2, [1.4, 2.2]], [8.38, [2.05, -0.75]]]).map((v, i) => v + (i ? -sal : 0));
      p.elTipA = p.elTipB = 'acik'; p.elAciA = derece(-35); p.elAciB = derece(35);
      p.basEgim += Math.sin(t * 4.5) * 5;
      cocukCiz(ctx, p, t);
      const [qx, qy] = kafaDunya(p, 0.05, -2.05);
      soruUnlem(ctx, qx, qy + Math.sin(t * 6) * 8, 95, Math.sin(t * 4) * 6, pop(t, 8.48, 0.25));
      if (t > 8.85) { const [tx, ty] = kafaDunya(p, 1.02, -0.62 + 0.25 * aralik(t, 8.95, 10.1)); terDamlasi(ctx, tx, ty, 30 * pop(t, 8.85, 0.25), 15); }
      ctx.restore();
      korkulukCiz(ctx, 1600, 1.0);
    },
    arayuz() { },
  },
  // S8 — yakın plan: sırıtma → donuk bakış; SABIR ölçer üzgün trombonla kırmızıya
  {
    a: 10.15, b: 11.85,
    dunya(ctx, t, L, u) {
      const z = 2.85 * (1 + 0.05 * yumusak(u));
      const sx = 540, sy = 860;
      ctx.save(); kamera(ctx, KAFA[0], KAFA[1], sx, sy, z);
      balkonCiz(ctx, t, false);
      const p = temelCocuk(t);
      const donuk = aralik(t, 10.9, 11.0);
      if (donuk < 0.5) {
        p.goz = { tip: 'mutlu' }; p.kas = { yuk: 0.6, kiz: -0.2 }; p.kizar = true;
        const ag = sesAgiz(t); p.agiz = { acik: Math.max(ag.acik, 0.35), sekil: 'E', gulum: 1 };
        p.basY += Math.abs(Math.sin(t * 16)) * 0.03; p.basEgim += 4;
      } else {
        const bak = anahtar(t, [[11.0, [0, 0]], [11.12, [0.7, -0.55]], [11.62, [0.7, -0.55]], [11.72, [0, 0]]]);
        p.goz = { tip: 'bezgin', bak }; p.kas = { yuk: -0.1, kiz: 0 };
        p.agiz = { acik: 0, duz: true };
        p.basEgim = 0; p.basY = 0; p.kirp = t > 11.3 && t < 11.42;
      }
      cocukCiz(ctx, p, t);
      ctx.restore();
      korkulukCiz(ctx, 1640, 1.5);
    },
    arayuz(ctx, t) {
      let d = 0.3;
      for (const [z, v] of [[10.98, 0.52], [11.18, 0.7], [11.38, 0.86], [11.58, 1.0]]) if (t >= z) d = v - 0.05 * Math.exp(-(t - z) * 12) * Math.cos((t - z) * 40);
      olcerKart(ctx, 830, 300, 112, d, 'SABIR', pop(t, 10.95, 0.3), t > 11.58 ? Math.sin(t * 45) * 2.5 * Math.exp(-(t - 11.58) * 3) : 0);
    },
  },
  // S9 — orta plan: başını tutar "Lan oğlum..." — >_< gözler, öfke damarı
  {
    a: 11.85, b: 13.1,
    dunya(ctx, t, L, u) {
      const z = 2.2 * (1 + 0.05 * yumusak(u)) + 0.1 * darbe(t, [12.02], 9);
      const batma = 0.45 * yumusak(aralik(t, 12.6, 13.1));
      const sx = 540, sy = 770;
      ctx.save(); kamera(ctx, KAFA[0], KAFA[1], sx, sy, z);
      balkonCiz(ctx, t, false);
      const p = temelCocuk(t);
      p.y += batma * COCUK.R;
      p.goz = { tip: t > 11.98 ? 'sikik' : 'genis' }; p.kas = { yuk: -0.2, kiz: 1 }; p.kizar = true;
      p.agiz = sesAgiz(t, 1.25); p.agiz.genis = 0.3;
      p.basEgim = Math.sin(t * 15) * 7 * aralik(t, 11.98, 12.1) * (1 - aralik(t, 12.4, 12.5)) + 4 * aralik(t, 12.4, 12.6);
      const tut = [[11.85, [-1.3, 2.4]], [12.0, [-1.0, -1.45]]];
      p.elA = anahtar(t, tut); p.elB = anahtar(t, tut.map(([a, v]) => [a, [-v[0], v[1]]]));
      p.elTipA = p.elTipB = 'acik'; p.elAciA = derece(-20); p.elAciB = derece(20);
      cocukCiz(ctx, p, t);
      const [vx, vy] = kafaDunya(p, 0.55, -0.95);
      ofkeDamari(ctx, vx, vy, 30, pop(t, 12.05, 0.22) * (1 + 0.1 * Math.sin(t * 20)));
      ctx.restore();
      korkulukCiz(ctx, 1555, 1.15);
    },
    arayuz() { },
  },
  // S10 — orta plan: "Uuuuuuh!" korkuluğun arkasına kayıp gider, ABONE OL
  {
    a: 13.1, b: 15.1,
    dunya(ctx, t, L, u) {
      const z = 2.0, sx = 540, sy = 800, yUst = 1500;
      ctx.save(); kamera(ctx, KAFA[0], KAFA[1], sx, sy, z);
      balkonCiz(ctx, t, false);
      const kay = 0.45 + 5.2 * Math.pow(yumusak(aralik(t, 13.25, 14.25)), 1.4);
      const p = temelCocuk(t);
      p.y += kay * COCUK.R;
      p.goz = { tip: t < 13.5 ? 'sikik' : 'yari', bak: [0, -0.4] }; p.kas = { yuk: 0.4, kiz: -0.9 };
      p.agiz = sesAgiz(t, 1.0); p.agiz.sekil = 'U';
      p.basEgim = Math.sin(t * 3) * 4;
      const tut = [[13.1, [-1.0, -1.45]], [13.45, [-1.1, -1.3]], [13.8, [-1.35, 1.6]]];
      p.elA = anahtar(t, tut); p.elB = anahtar(t, tut.map(([a, v]) => [a, [-v[0], v[1]]]));
      p.elTipA = p.elTipB = 'acik'; p.elAciA = derece(-20); p.elAciB = derece(20);
      if (kay < 5.4) cocukCiz(ctx, p, t);
      // hız çizgileri (aşağı kayarken)
      const hiz = aralik(t, 13.3, 13.45) * (1 - aralik(t, 13.75, 13.9));
      if (hiz > 0) {
        const [kx, ky] = kafaMerkezi(p);
        ctx.strokeStyle = rgba(STIL.kontur, 0.8 * hiz); ctx.lineCap = 'round'; ctx.lineWidth = 6;
        for (let i = -3; i <= 3; i++) { const x = kx + i * 0.38 * COCUK.R, y0 = ky - 1.7 * COCUK.R - Math.abs(i) * 12; ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x, y0 - (0.7 + 0.2 * Math.cos(i)) * COCUK.R); ctx.stroke(); }
      }
      // korkuluğun ardından sallanan bitkin el
      const elG = yumusak(aralik(t, 14.45, 14.75));
      if (elG > 0) {
        const kor = dunyaY(yUst, KAFA[1], sy, z);
        const ex = dunyaX(215, KAFA[0], sx, z), ey = kor - (0.55 * elG - 0.1) * COCUK.R;
        const sal = Math.sin(t * 7) * 18;
        tup(ctx, [[ex + 10, kor + 2 * COCUK.R], [ex, ey]], 0.52 * COCUK.R, RK.ceket);
        elCiz(ctx, COCUK.R, [ex, ey], -1, 'acik', t, derece(sal));
      }
      ctx.restore();
      korkulukCiz(ctx, yUst, 1.1);
    },
    arayuz(ctx, t) {
      aboneDugmesi(ctx, 560, 1090, 140, pop(t, 14.15, 0.35), t - 14.15);
    },
  },
];
