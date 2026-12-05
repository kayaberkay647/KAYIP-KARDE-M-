// KAPICI DAİRESİ 2. Bölüm — Çekim 31–38: Emine'nin torbası, gece kaydı
const C = require('../cekirdek');
const O = require('../ortak');
const Kr = require('../karakter');
const B = require('../b01/ortak1');
const Y = require('../b01/yardim');
const D = require('./ortak2');
const { W, H, egri, elips, cokgen, sekil, uzuv, cizgi, karis, koyu, rgba, radyalGrad, dogrusalGrad, yuvarlakDik, tohum, isik, kis, lerp, cikis, ioCubic, yumusak } = C;

const S = {};
const K = B.KAPI;
const ARALIK = 0.42, kwAc = (ac) => K.w * (1 - ac * 0.82);
const TEN = Kr.K.DEFNE.ten, TEN_GECE = karis(TEN, '#3a4a78', 0.3);
const HX = 470, SC = 0.7;

// ---------- yardımcılar ----------
function aralikZinciri(c, ac, t, sal = 1.5) {
  const x0 = K.x + kwAc(ac) - 6, x1 = K.x + K.w + 14, y0 = K.y + 400, n = 7;
  for (let i = 0; i <= n; i++) {
    const f = i / n, x = lerp(x0, x1, f), y = y0 + Math.sin(f * Math.PI) * 22 + Math.sin(t * 3 + f * 2) * sal * Math.sin(f * Math.PI);
    c.save(); c.translate(x, y); c.rotate(i % 2 ? Math.PI / 2 : 0); c.strokeStyle = C.KONTUR; c.lineWidth = 9; c.beginPath(); c.ellipse(0, 0, 12, 7, 0, 0, 7); c.stroke(); c.strokeStyle = '#d9b25a'; c.lineWidth = 5; c.stroke(); c.restore();
  }
}
const emineGece = (s, o = {}) => (c) => {
  c.fillStyle = '#1c1714'; c.fillRect(K.x, K.y, K.w, K.h);
  isik(c, K.x + K.w - 50, K.y + 260, 240, '#ffcf8a', 0.22);
  Y.ayakta(c, 'EMINE', K.x + kwAc(ARALIK) + 58, K.y + K.h + 8, 0.84, { t: s.t, goz: s.goz('EMINE'), agiz: s.agiz('EMINE', 1.1),
    bakis: o.bakis || [0.6, 0.25], don: 0.18, egim: -0.05, ifade: o.ifade || { gulus: 0.25, kasKalk: 0.3 }, kolL: 'kapi', kolR: 'yan' });
  c.fillStyle = 'rgba(10,12,30,0.35)'; c.fillRect(K.x, K.y, K.w, K.h);
};
const tp = (m, x, y) => [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f];
let _oc = null;
// karakteri tamamen koyu bir siluet olarak çizer (gece görüşünde)
function siluet(c, ad, x, basY, sc, o, renk = 'rgba(6,8,8,0.94)') {
  if (!_oc) _oc = C.createCanvas(W, H);
  const oc = _oc.getContext('2d'), m = c.getTransform();
  oc.setTransform(1, 0, 0, 1, 0, 0); oc.globalCompositeOperation = 'source-over'; oc.clearRect(0, 0, W, H);
  oc.setTransform(m.a, m.b, m.c, m.d, m.e, m.f);
  const r = O.kisi(oc, ad, x, basY, sc, o);
  oc.setTransform(1, 0, 0, 1, 0, 0); oc.globalCompositeOperation = 'source-atop'; oc.fillStyle = renk; oc.fillRect(0, 0, W, H);
  oc.globalCompositeOperation = 'source-over';
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(_oc, 0, 0); c.restore();
  return r;
}
function gozParilti(c, ad, x, basY, sc, g = 1, renk = '#eafff0') {
  const k = Kr.K[ad], b = Kr.TIP[k.tip], ss = sc * (k.olcek || 1);
  for (const tr of [-1, 1]) {
    const ex = x + tr * b.bw * 0.205 * ss, ey = basY + b.bh * 0.06 * ss;
    isik(c, ex, ey, 34 * ss, renk, 0.9 * g);
    c.fillStyle = rgba('#ffffff', g); c.beginPath(); c.arc(ex, ey, 6 * ss, 0, 7); c.fill();
  }
}
// yatakta yatan / doğrulan Defne (gözler kapalı); sit 0..1
function yatan(s, sit, ad = 'DEFNE_GECE') {
  const hy = lerp(1152, 1212, sit), a = lerp(-Math.PI / 2, 0, sit);
  return {
    yatan: (c) => D.yataktaKisi(c, ad, HX, hy, SC, a, { t: s.t, goz: 0, bakis: [0, 0.3], ifade: {}, nefes: false, kolL: [7, 3], kolR: [7, 3], elRenk: '#3a3436' }),
    battaniye: { sol: lerp(250, 420, sit), ust: lerp(1066, 1190, sit), kabarik: lerp(1.6, 0.8, sit) },
  };
}

// 31 — Gece, 4 numara: Defne torbayı kapının önüne koyar; Emine zincir aralığından izler
S[31] = (ctx, s) => {
  O.kamera(ctx, s, { x: 640, y: 1240, z: 1.05 }, { x: 680, y: 1280, z: 1.14 }, { ease: yumusak });
  const u = s.u, birak = kis((u - 0.55) / 0.2), dus = birak * birak;
  const x = 930, zy = 1650, sc = 0.82, elY = 1330, torbaY = lerp(elY + 218, 1700, dus);
  const T = Y.yerel('DEFNE_GECE', x, zy, sc, 795, elY - 4), ik = Y.kolIK('kadin', -1, T);
  B.sahanlik(ctx, { t: s.t, kapiNo: 4, kapiAc: ARALIK, kapiIci: emineGece(s, { bakis: [0.7, 0.5] }), onPlan: (c) => {
    aralikZinciri(c, ARALIK, s.t);
    B.torba(c, 790, torbaY, 0.75, { yazi: '4' });
    Y.ayakta(c, 'DEFNE_GECE', x, zy, sc, { t: s.t, goz: s.goz('DEFNE'), bakis: birak > 0.5 ? [-0.7, 0.1] : [-0.5, 0.75], don: -0.2, egim: birak > 0.5 ? 0 : -0.08,
      ifade: { gulus: birak > 0.5 ? 0.3 : 0 }, kolL: birak > 0.05 ? 'yan' : ik, kolR: 'yan', elRenk: '#5a5052' });
  } });
  O.gece(ctx, 0.6, '#2a3a6e'); O.karartma(ctx, 0.12);
  isik(ctx, 560, 300, 700, '#ffd27a', 0.12);
};

// 32 — Emine yakın, gülümser ama gözleri merdivenin dibinde: "Sağ ol kızım. Sen de kapını iyi kilitle."
S[32] = (ctx, s) => {
  O.kamera(ctx, s, { x: 590, y: 900, z: 2.1 }, { x: 590, y: 890, z: 2.3 }, { ease: yumusak, el: 0.5 });
  const kac = kis((s.u - 1.7) / 0.3);
  B.sahanlik(ctx, { t: s.t, kapiNo: 4, kapiAc: ARALIK, kapiIci: emineGece(s, { bakis: [lerp(0.55, -0.4, kac), lerp(0.1, 0.8, kac)], ifade: { gulus: 0.45 * (1 - kac), korku: 0.4 * kac, kasKalk: 0.3 + 0.4 * kac } }),
    onPlan: (c) => aralikZinciri(c, ARALIK, s.t, s.u < 0.6 ? 4 : 1.5) });
  O.gece(ctx, 0.55, '#2a3a6e'); O.karartma(ctx, 0.1);
  isik(ctx, 620, 700, 300, '#ffd27a', 0.1);
};

// 33 — Yatak odası, gece: koliler üstüne yaslanmış telefon; ekranda yeşil yatak. Parmak "kayıt"a basar. "Sonra telefonu kayda alıp yattım."
const odaGeceB = () => O.onbellek('b02_odaGeceB', (c) => { D.yatakOdasi(c, { t: 0, gece: true, onluk: 'aski', kurek: true, battaniye: { sol: 250, ust: 1066, kabarik: 1.6 },
  yatan: (cc) => D.yataktaKisi(cc, 'DEFNE_GECE', HX, 1152, SC, -Math.PI / 2, { t: 0, goz: 0, bakis: [0, 0.3], nefes: false, kolL: [7, 3], kolR: [7, 3] }) }); }, W, H, 0);
S[33] = (ctx, s) => {
  const u = s.u, bas = kis((u - 1.25) / 0.15), ayr = kis((u - 1.55) / 0.4);
  O.kamera(ctx, s, { x: 540, y: 1100, z: 1.0 }, { x: 560, y: 1120, z: 1.06 }, { ease: yumusak, el: 0.4 });
  ctx.save(); ctx.filter = 'blur(6px)'; ctx.drawImage(odaGeceB(), 0, 0); ctx.restore();
  // koliler (ön plan)
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  B.koli(ctx, 500, 1960, 560, 330, 'MUTFAK', { derin: 120 });
  B.koli(ctx, 560, 1630, 420, 240, '', { derin: 100 });
  // koli üstünde kitap yığını; telefon kitaplara yaslı, ekranı bize dönük
  for (const [i, k] of [[0, '#7a3a3a'], [1, '#3f5f7f'], [2, '#c9a14a']]) sekil(ctx, yuvarlakDik(600 + i * 8, 1350 - i * 44, 330 - i * 20, 44, 6), k, { lw: 4 });
  const px = 770, py = 960, pw = 320, ph = 580;
  ctx.save(); ctx.translate(px, py); ctx.rotate(0.05);
  sekil(ctx, yuvarlakDik(-pw / 2, -ph / 2, pw, ph, 40), '#16181c', { lw: 6 });
  ctx.save(); ctx.beginPath(); ctx.roundRect(-pw / 2 + 14, -ph / 2 + 16, pw - 28, ph - 32, 28); ctx.clip();
  ctx.fillStyle = '#000'; ctx.fillRect(-pw / 2, -ph / 2, pw, ph);
  ctx.save(); ctx.translate(-pw / 2 + 14, -ph / 2 + 16); ctx.scale((pw - 28) / 760, (pw - 28) / 760); ctx.translate(-60, -700);
  ctx.filter = 'grayscale(1) brightness(1.5) contrast(1.3)'; ctx.drawImage(odaGeceB(), 0, 0); ctx.filter = 'none';
  ctx.restore();
  ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = '#7dffa0'; ctx.fillRect(-pw / 2, -ph / 2, pw, ph);
  ctx.globalCompositeOperation = 'source-over';
  // kayıt düğmesi
  const by = ph / 2 - 80;
  ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, by, 36, 0, 7); ctx.stroke();
  ctx.fillStyle = '#ff3a2a';
  if (bas < 1) { ctx.beginPath(); ctx.arc(0, by, 27, 0, 7); ctx.fill(); }
  else { ctx.fillRect(-15, by - 15, 30, 30); ctx.font = 'bold 26px Sans2'; ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.fillText(`00:00:0${Math.min(9, Math.floor(u - 1.4))}`, 0, -ph / 2 + 60); if (Math.floor(s.t * 2) % 2 === 0) { ctx.fillStyle = '#ff3a2a'; ctx.beginPath(); ctx.arc(-80, -ph / 2 + 52, 8, 0, 7); ctx.fill(); } }
  if (bas > 0 && bas < 1) { ctx.strokeStyle = `rgba(255,255,255,${1 - bas})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, by, 36 + bas * 40, 0, 7); ctx.stroke(); }
  ctx.restore();
  sekil(ctx, yuvarlakDik(-pw / 2 + 120, -ph / 2 + 4, 90, 8, 4), '#2a2d33', { lw: 0, kontur: false });
  ctx.restore();
  // parmak: aşağıdan gelir, düğmeye dokunur, çekilir
  const gel = cikis(kis((u - 0.6) / 0.6)) * (1 - ayr);
  if (gel > 0.01) {
    const fx = px + 30, fy = py + ph / 2 - 80 + 10, bx = lerp(fx + 260, fx + 10, gel), byy = lerp(fy + 900, fy + 30, gel);
    uzuv(ctx, [[bx + 120, byy + 600], [bx + 20, byy + 160]], 150, '#3c4c78', 6); // pijama kolu
    sekil(ctx, egri([[bx - 60, byy + 260], [bx - 70, byy + 120], [bx - 14, byy + 60], [bx + 80, byy + 90], [bx + 96, byy + 240], [bx + 60, byy + 300]], true, 0.4), TEN_GECE, { lw: 5 });
    uzuv(ctx, [[bx - 6, byy + 110], [bx - 2, byy - 30]], 40, TEN_GECE, 5);
    sekil(ctx, elips(bx - 2, byy - 20, 13, 16), '#5a5052', { lw: 2 }); // kömür karası tırnak
  }
  ctx.restore();
  O.karartma(ctx, 0.05);
};

// 34 — GECE KAYDI: Defne yatakta. Ses: "Kalk kızım. Kazan acıktı." — Defne gözleri kapalı, dimdik doğrulur
S[34] = (ctx, s) => {
  const u = s.u, sit = kis((u - 1.55) / 1.0);
  D.geceKaydi(ctx, s, (c) => {
    O.kamera(c, s, { x: 520, y: 1140, z: 1.18 }, { x: 470, y: 1110, z: 1.32 }, { ease: yumusak, el: 0.2 });
    const y = yatan(s, Math.round(sit * 6) / 6);
    D.yatakOdasi(c, { t: s.t, kayit: true, onluk: 'aski', kurek: true, yatan: y.yatan, battaniye: y.battaniye });
  }, { saat: 2 * 60 + 47 + u, bozul: u < 0.25 ? 0.5 : (sit > 0 && sit < 1 ? 0.12 : 0), parlak: 1.25 });
};

// 35 — GECE KAYDI, atlamalı: Defne kapının arkasındaki önlüğü alır — kesik — önlüklü, elinde kürek, gözleri kapalı. "Gözlerim kapalıydı..."
S[35] = (ctx, s) => {
  const u = s.u, kes = u > 1.25;
  D.geceKaydi(ctx, s, (c) => {
    O.kamera(c, s, { x: 640, y: 1100, z: 1.15 }, { x: 640, y: 1100, z: 1.15 }, { el: 0.2 });
    D.yatakOdasi(c, { t: s.t, kayit: true, onluk: kes ? false : 'aski', kurek: !kes, battaniye: { sol: 420, ust: 1180, kabarik: 0.6 }, onPlan: (cc) => {
      if (!kes) {
        const T = Y.yerel('DEFNE_GECE', 760, 1640, 0.85, D.ODA_KAPI.x + D.ODA_KAPI.w * 0.56, D.ODA_KAPI.y + 190 - 20 * kis((u - 0.6) / 0.4));
        Y.ayakta(cc, 'DEFNE_GECE', 760, 1640, 0.85, { t: s.t, goz: 0, yon: 'arka', kolL: 'yan', kolR: Y.kolIK('kadin', 1, T) });
      } else {
        Y.ayakta(cc, 'DEFNE_ONLUK', 600, 1660, 0.88, { t: s.t, goz: 0, bakis: [0, 0], ifade: {}, nefes: false, kolL: 'yan', kolR: [10, -60], elRenk: '#3a3436',
          onEl: (c3, eL, eR) => B.kurek(c3, eR[0] + 4, eR[1] - 200, 0.62, 0.05, { komur: true }) });
      }
    } });
  }, { saat: 2 * 60 + 49 + u + (kes ? 14 : 0), bozul: Math.abs(u - 1.25) < 0.12 ? 0.9 : 0, parlak: 1.25 });
};

// 36 — GECE KAYDI, 2x: dış kapının zinciri kendiliğinden sallanır, çözülür; kapı aydınlık merdivene açılır. "...ama zinciri ben açmamıştım."
S[36] = (ctx, s) => {
  const u = s.u, coz = u > 0.75, ac = ioCubic(kis((u - 1.0) / 0.9)), isikY = u > 1.5 ? 1 : 0.15;
  D.geceKaydi(ctx, s, (c) => {
    O.kamera(c, s, { x: 760, y: 1000, z: 1.7 }, { x: 740, y: 1040, z: 1.5 }, { ease: yumusak, el: 0.3 });
    B.kapiIc(c, { t: s.t, zincir: coz ? 'acik' : 'takili', zincirSal: coz ? 1.5 : 5, onPlan: (cc) => {
      if (ac <= 0) return;
      const x = 520, y = 560, w = 380, h = 940;
      cc.fillStyle = dogrusalGrad(cc, x, y, x, y + h, [[0, karis('#3a3530', '#fff3d0', isikY)], [1, karis('#2a2622', '#d9cbb0', isikY)]]); cc.fillRect(x, y, w, h);
      // dışarıda merdiven küpeştesi
      cc.save(); cc.beginPath(); cc.rect(x, y, w, h); cc.clip();
      uzuv(cc, [[x + 60, y + h * 0.55], [x + w + 80, y + h * 0.2]], 20, '#6b4a32', 4);
      for (let i = 0; i < 6; i++) cizgi(cc, [[x + 80 + i * 70, y + h * 0.53 - i * 24], [x + 80 + i * 70, y + h]], 6, '#2a2a30');
      cc.restore();
      isik(cc, x + w / 2, y + h * 0.4, 600, '#fff0c0', 0.5 * isikY * ac);
      const kw = w * (1 - ac * 0.78);
      sekil(cc, cokgen([[x, y], [x + kw, y - ac * 30], [x + kw, y + h + ac * 26], [x, y + h]]), '#8a5a3a', { lw: 5 });
    } });
  }, { saat: 3 * 60 + 2 + u, zoom: '2x', parlak: 1.1 });
};

// 37 — GECE KAYDI: boş yatak, açık kapı. Kapı boşluğunda karanlık bir adam belirir; gözleri parlar
S[37] = (ctx, s) => {
  const u = s.u, gor = kis((u - 0.78) / 0.12);
  D.geceKaydi(ctx, s, (c) => {
    O.kamera(c, s, { x: 640, y: 1080, z: 1.15 }, { x: 760, y: 1000, z: 1.4 }, { ease: ioCubic, bas: 0.7, son: 1.6 });
    D.yatakOdasi(c, { t: s.t, kayit: true, onluk: false, battaniye: { sol: 520, ust: 1200, kabarik: 0.5 }, kirliCarsaf: true, kapiAc: 1, izler: 1,
      kapiIci: (cc, k) => {
        cc.fillStyle = '#1a1816'; cc.fillRect(k.x, k.y, k.w, k.h);
        if (gor > 0) { const x = k.x + k.w / 2, zy = k.y + k.h + 30, sc = 0.86, bY = Y.basYeri('RIZA', zy, sc);
          cc.save(); cc.globalAlpha = gor; siluet(cc, 'RIZA', x, bY, sc, { t: s.t, goz: 1, kolL: 'yan', kolR: 'yan' }); cc.restore();
          gozParilti(cc, 'RIZA', x, bY, sc, gor); }
      } });
  }, { saat: 3 * 60 + 41 + u, bozul: Math.abs(u - 0.8) < 0.08 ? 0.6 : 0, parlak: 1.25 });
};

// 38 — GECE KAYDI: adam kameraya yürür, kocaman eli objektifi kapatır. "Kayıt alınmaz kızım." — parazit, siyah
S[38] = (ctx, s) => {
  const u = s.u, yak = ioCubic(kis((u - 0.2) / 1.4)), el = kis((u - 1.55) / 0.35);
  if (u > 2.15) { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); if (u < 2.35) D.geceKaydi(ctx, s, (c) => { c.fillStyle = '#000'; c.fillRect(0, 0, W, H); }, { saat: 3 * 60 + 44, bozul: 1, kayitYok: true }); return; }
  D.geceKaydi(ctx, s, (c) => {
    O.kamera(c, s, { x: 760, y: 1000, z: 1.4 }, { x: 900, y: 860, z: 1.4 + yak * 1.4 }, { el: 0.3 });
    D.yatakOdasi(c, { t: s.t, kayit: true, onluk: false, battaniye: { sol: 520, ust: 1200, kabarik: 0.5 }, kirliCarsaf: true, kapiAc: 1, izler: 1,
      kapiIci: (cc, k) => { cc.fillStyle = '#1a1816'; cc.fillRect(k.x, k.y, k.w, k.h); } });
    const x = lerp(958, 900, yak), zy = lerp(1530, 1760, yak), sc = lerp(0.86, 1.15, yak), bY = Y.basYeri('RIZA', zy, sc);
    siluet(c, 'RIZA', x, bY, sc, { t: s.t, goz: 1, yuru: yak < 1 ? s.t * 5 : null, kolL: 'yan', kolR: [lerp(7, -30, el), lerp(3, -90, el)] });
    gozParilti(c, 'RIZA', x, bY, sc, 1);
    // objektifi kapatan el (ekran koordinatı, sağ alttan)
    if (el > 0) {
      c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
      const ex = lerp(1500, 560, el), ey = lerp(2400, 980, el), es = lerp(1.2, 4.8, el);
      c.translate(ex, ey); c.scale(es, es); c.rotate(-0.25);
      c.fillStyle = '#060807';
      c.beginPath(); c.ellipse(0, 40, 120, 150, 0, 0, 7); c.fill();
      for (const [fx, fl] of [[-80, 150], [-28, 190], [26, 196], [78, 160]]) { c.beginPath(); c.roundRect(fx - 24, -fl, 48, fl + 40, 24); c.fill(); }
      c.beginPath(); c.roundRect(110, -20, 46, 150, 23); c.fill();
      c.fillRect(-90, 120, 190, 900);
      c.restore();
    }
  }, { saat: 3 * 60 + 44 + u, bozul: el > 0.2 ? 0.25 + el * 0.75 : (Math.floor(s.t * 8) % 7 === 0 ? 0.15 : 0), parlak: 1.25 });
};

module.exports = S;
