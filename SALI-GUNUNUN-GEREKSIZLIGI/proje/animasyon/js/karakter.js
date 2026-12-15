// SALI GÜNÜNÜN GEREKSİZLİĞİ — karakter: siyah polar fermuarlı ceketli, kahküllü genç
// Baş, videodan çıkarılan hareketle (konum, eğim, sağa-sola/yukarı-aşağı dönüş) sürülür.
const RENK = {
  cizgi: '#2a1712',
  deri: '#f2c6a2', deriGolge: '#dba17f', deriKoyu: '#c3866a', deriIsik: '#fde0c9', yanak: '#f0a08b', deriCizgi: '#6b3424',
  sac: '#2d2320', sacOrta: '#3f312c', sacIsik: '#6a5247', sacCizgi: '#120c0b',
  ceket: '#22242a', ceketGolge: '#16171b', ceketIsik: '#3b3e47', ceketCizgi: '#08080a', fermuar: '#a9aeb8',
  gozBeyaz: '#ffffff', iris: '#4b2a19', irisIsik: '#7a4a2c', bebek: '#140a06',
  agizIc: '#5b1c22', dil: '#e07479', dis: '#fffaf1', dudak: '#8a3f31',
};

// ---------------------------------------------------------------- ifade (yüz verisi + sahneye göre abartı)
function ifadeHesapla(t, f) {
  const b = f.bas;
  const ac = k => 1 - sinirla((k - 0.40) / 0.30);
  const e = {
    gozS: ac(b.kirpS), gozG: ac(b.kirpG), kasYuk: sinirla(b.kasYuk * 1.3), kasKiz: sinirla(b.kasAsa * 1.6),
    gulum: sinirla((b.gulum - 0.08) / 0.55), sikiKapali: 0, ter: 0, bagir: 0,
  };
  // açılış: esniyor, sıkılmış
  const esne = 1 - aralik(t, 0.55, 0.8);
  e.gozS = Math.min(e.gozS, kar(1, 0.42, esne)); e.gozG = Math.min(e.gozG, kar(1, 0.42, esne));
  e.kasYuk = kar(e.kasYuk, 0.55, esne);
  // "Yok! Yok! YOK!" — bağırma
  const bg = zarfAc(t, 3.74, 4.56, 0.08, 0.12) + 0.5 * zarfAc(t, 2.62, 3.45, 0.1, 0.1);
  e.bagir = sinirla(zarfAc(t, 3.74, 4.56, 0.08, 0.12));
  e.kasKiz = Math.max(e.kasKiz, 0.9 * sinirla(bg));
  if (e.bagir > 0) { e.gozS = kar(e.gozS, 1.12, e.bagir); e.gozG = kar(e.gozG, 1.12, e.bagir); e.gulum *= 1 - e.bagir; }
  // "Nesi bir gün ya bu?" — eller havada, kaşlar yukarı
  const isyan = zarfAc(t, 8.62, 10.2, 0.15, 0.2);
  e.kasYuk = Math.max(e.kasYuk, 0.85 * isyan); e.kasKiz *= 1 - isyan;
  // son: kafayı tutup kayıyor — gözler sımsıkı
  const cokus = aralik(t, 11.86, 12.05);
  e.sikiKapali = cokus; e.kasYuk = kar(e.kasYuk, 1, cokus); e.kasKiz *= 1 - cokus;
  e.ter = zarfAc(t, 11.9, 13.2, 0.1, 0.3);
  // gülerken gözler kısılır
  e.gozS = Math.min(e.gozS, 1.12 - e.gulum * 0.35); e.gozG = Math.min(e.gozG, 1.12 - e.gulum * 0.35);
  return e;
}

// ---------------------------------------------------------------- baş dönüşümü
function basKur(b) {
  const U = b.boy * 1.08;
  const yaw = derece(sinirla(b.yaw, -32, 32));
  const pOff = -Math.sin(derece(b.pitch + 9)) * 0.36;
  const R = 0.44;
  const pr = (x, y, d = 1) => {
    const a = Math.asin(sinirla(x / R, -0.999, 0.999)) + yaw * d * 0.9;
    return [R * Math.sin(a) * (d === 1 ? 1 : 1) + (1 - d) * 0 , y + pOff * d];
  };
  // yerel → tuval
  const rr = derece(b.roll), c = Math.cos(rr), s = Math.sin(rr);
  const tuval = (x, y) => [b.x + (x * c - y * s) * U, b.y + (x * s + y * c) * U];
  return { U, yaw, pOff, pr, tuval, rr };
}

// ---------------------------------------------------------------- boyun + ceket
function boyunCiz(ctx, f, K) {
  const { U, pr } = K;
  ctx.save(); ctx.translate(f.bas.x, f.bas.y); ctx.rotate(K.rr); ctx.scale(U, U);
  const lw = 6 / U;
  const sx = Math.sin(K.yaw) * 0.08;
  ctx.beginPath();
  egriYol(ctx, [[-0.17 + sx, 0.25], [-0.175 + sx, 0.55], [-0.20, 0.95], [0.20, 0.95], [0.175 + sx, 0.55], [0.17 + sx, 0.25]], false, 0.6);
  ctx.closePath();
  boya(ctx, RENK.deriGolge, RENK.cizgi, lw);
  ctx.save(); ctx.clip();
  ctx.fillStyle = rgba(RENK.deri, 0.85);
  ctx.beginPath(); ctx.ellipse(-0.06 + sx, 0.62, 0.07, 0.3, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = rgba(RENK.deriKoyu, 0.7);           // çene altı gölgesi
  ctx.beginPath(); ctx.ellipse(sx, 0.40, 0.26, 0.13, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.restore();
}

function yakaNoktasi(f, K) {
  const A = f.kollar.A.omuz, B = f.kollar.B.omuz;
  const n = K.tuval(0, 0.60);
  return [kar(n[0], (A[0] + B[0]) / 2, 0.25), n[1]];
}

function yakaArkaCiz(ctx, f, K) {
  const N = yakaNoktasi(f, K), U = K.U;
  ctx.beginPath();
  egriYol(ctx, [[N[0] - 0.36 * U, N[1] - 0.16 * U], [N[0] - 0.2 * U, N[1] - 0.33 * U], [N[0] + 0.2 * U, N[1] - 0.33 * U], [N[0] + 0.36 * U, N[1] - 0.16 * U]], false);
  ctx.lineTo(N[0], N[1] + 0.05 * U); ctx.closePath();
  boya(ctx, RENK.ceketGolge, RENK.ceketCizgi, 6);
}

let CEKET_DESEN = null;
function ceketDeseni(ctx) {
  if (!CEKET_DESEN) {
    const d = desenOlustur(96, (c, s) => {
      const r = rastgele(5);
      for (let i = 0; i < 260; i++) { c.fillStyle = r() < 0.5 ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.18)'; c.beginPath(); c.arc(r() * s, r() * s, 0.8 + r() * 1.8, 0, 7); c.fill(); }
    });
    CEKET_DESEN = ctx.createPattern(d, 'repeat');
  }
  return CEKET_DESEN;
}

function govdeCiz(ctx, f, K, t) {
  const A = f.kollar.A.omuz, B = f.kollar.B.omuz, U = K.U;
  const S = Math.max(380, uzaklik(A, B));
  const dx = (B[0] - A[0]) / S, dy = (B[1] - A[1]) / S;
  const N = yakaNoktasi(f, K);
  const AO = [A[0] - dx * 0.48 * S, A[1] - dy * 0.48 * S + 0.10 * S], BO = [B[0] + dx * 0.48 * S, B[1] + dy * 0.48 * S + 0.10 * S];
  const AT = [A[0] - dx * 0.06 * S, A[1] - 0.10 * S], BT = [B[0] + dx * 0.06 * S, B[1] - 0.10 * S];
  const KL = [N[0] - 0.36 * U, N[1] - 0.16 * U], KR = [N[0] + 0.36 * U, N[1] - 0.16 * U];
  const sekil = () => {
    ctx.moveTo(AO[0] - 0.35 * S, H + 400);
    egriYol(ctx, [[AO[0] - 0.35 * S, H + 400], [AO[0] - 0.05 * S, AO[1] + 0.25 * S], AO, AT, [KL[0] - 0.08 * U, KL[1] + 0.12 * U], KL,
      [N[0] - 0.24 * U, N[1] - 0.02 * U], [N[0], N[1] + 0.05 * U], [N[0] + 0.24 * U, N[1] - 0.02 * U], KR,
      [KR[0] + 0.08 * U, KR[1] + 0.12 * U], BT, BO, [BO[0] + 0.05 * S, BO[1] + 0.25 * S], [BO[0] + 0.35 * S, H + 400]], false, 0.85);
    ctx.closePath();
  };
  ctx.beginPath(); sekil(); boya(ctx, RENK.ceket, null, 0);
  ctx.save(); ctx.beginPath(); sekil(); ctx.clip();
  ctx.fillStyle = ceketDeseni(ctx); ctx.fillRect(0, 0, W, H);
  // ışık soldaki pencereden: sol omuz parlak, sağ taraf gölgede
  ctx.strokeStyle = rgba(RENK.ceketIsik, 0.9); ctx.lineWidth = 0.09 * S; ctx.lineCap = 'round';
  ctx.beginPath(); egriYol(ctx, [[AO[0] - 0.02 * S, AO[1] + 0.06 * S], [AT[0], AT[1] + 0.035 * S], [KL[0] - 0.05 * U, KL[1] + 0.2 * U]], false); ctx.stroke();
  ctx.lineWidth = 0.04 * S; ctx.strokeStyle = rgba(RENK.ceketIsik, 0.6);
  ctx.beginPath(); egriYol(ctx, [[BT[0] - 0.1 * S, BT[1] + 0.06 * S], [BT[0] + 0.08 * S, BT[1] + 0.04 * S]], false); ctx.stroke();
  const gg = ctx.createLinearGradient(N[0], 0, BO[0] + 0.2 * S, 0);
  gg.addColorStop(0, 'rgba(0,0,0,0)'); gg.addColorStop(1, 'rgba(0,0,0,0.45)');
  ctx.fillStyle = gg; ctx.fillRect(N[0], 0, W, H);
  // yaka bandı dikişi
  ctx.strokeStyle = RENK.ceketGolge; ctx.lineWidth = 7;
  ctx.beginPath(); egriYol(ctx, [[KL[0] + 0.0 * U, KL[1] + 0.17 * U], [N[0] - 0.22 * U, N[1] + 0.13 * U], [N[0], N[1] + 0.2 * U], [N[0] + 0.22 * U, N[1] + 0.13 * U], [KR[0], KR[1] + 0.17 * U]], false); ctx.stroke();
  // kol dikişleri
  ctx.strokeStyle = rgba(RENK.ceketGolge, 0.9); ctx.lineWidth = 6;
  for (const [o, s] of [[A, -1], [B, 1]]) {
    ctx.beginPath(); egriYol(ctx, [[o[0] + s * 0.08 * S, o[1] - 0.12 * S], [o[0] + s * 0.02 * S, o[1] + 0.12 * S], [o[0] + s * 0.06 * S, o[1] + 0.42 * S]], false); ctx.stroke();
  }
  // fermuar
  const alt = [kar(N[0], (A[0] + B[0]) / 2, 0.6) + 0.05 * S, H + 60];
  const ust = [N[0], N[1] + 0.05 * U];
  ctx.strokeStyle = RENK.ceketCizgi; ctx.lineWidth = 16;
  ctx.beginPath(); egriYol(ctx, [ust, [kar(ust[0], alt[0], 0.5) - 6, kar(ust[1], alt[1], 0.5)], alt], false); ctx.stroke();
  ctx.strokeStyle = RENK.fermuar; ctx.lineWidth = 5; ctx.setLineDash([5, 6]);
  ctx.beginPath(); egriYol(ctx, [ust, [kar(ust[0], alt[0], 0.5) - 6, kar(ust[1], alt[1], 0.5)], alt], false); ctx.stroke(); ctx.setLineDash([]);
  ctx.restore();
  ctx.beginPath(); sekil(); boya(ctx, null, RENK.ceketCizgi, 7);
  // fermuar çekeceği
  ctx.save(); ctx.translate(N[0] + 2, N[1] + 0.09 * U); ctx.rotate(0.12 + 0.05 * Math.sin(t * 7));
  ctx.beginPath(); ctx.roundRect(-0.025 * U, 0, 0.05 * U, 0.13 * U, 0.015 * U); boya(ctx, RENK.fermuar, RENK.ceketCizgi, 4);
  ctx.fillStyle = '#e8ebf0'; ctx.fillRect(-0.012 * U, 0.02 * U, 0.008 * U, 0.08 * U);
  ctx.restore();
}

// ---------------------------------------------------------------- baş
function basCiz(ctx, f, K, e, t) {
  const b = f.bas, { U, pr } = K, yaw = K.yaw;
  ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(K.rr); ctx.scale(U, U);
  const L = px => px / U;
  const syaw = Math.sin(yaw);

  // --- arka saç (yüzün arkası)
  const sacKay = -syaw * 0.05;
  ctx.beginPath();
  egriYol(ctx, [[-0.47 + sacKay, 0.10], [-0.53 + sacKay, -0.16], [-0.555 + sacKay, -0.45], [-0.46 + sacKay, -0.74], [-0.25, -0.93], [0.02, -0.99],
    [0.28, -0.93], [0.48 + sacKay, -0.74], [0.565 + sacKay, -0.44], [0.535 + sacKay, -0.14], [0.47 + sacKay, 0.10], [0.30, -0.05], [-0.30, -0.05]], true, 0.9);
  boya(ctx, RENK.sac, RENK.sacCizgi, L(7));

  // --- kulaklar
  for (const s of [-1, 1]) {
    const kx = s * 0.405 - syaw * 0.06;
    const gorun = s * syaw > 0.25 ? 0.4 : 1;
    ctx.save(); ctx.globalAlpha = gorun;
    ctx.beginPath(); ctx.ellipse(kx + s * 0.035, -0.02, 0.075, 0.115, s * 0.15, 0, Math.PI * 2);
    boya(ctx, RENK.deriGolge, RENK.cizgi, L(6));
    ctx.beginPath(); ctx.ellipse(kx + s * 0.04, -0.01, 0.035, 0.065, s * 0.15, -1.2, 1.9);
    boya(ctx, null, RENK.deriCizgi, L(4));
    ctx.restore();
  }

  // --- yüz
  const ceneKay = syaw * 0.10;
  const yuzN = [[0, -0.62], [0.31, -0.57], [0.405, -0.36], [0.425, -0.12], [0.41, 0.07], [0.37, 0.24], [0.28 + ceneKay * 0.4, 0.39],
    [0.13 + ceneKay * 0.8, 0.495], [ceneKay, 0.525], [-0.13 + ceneKay * 0.8, 0.495], [-0.28 + ceneKay * 0.4, 0.39], [-0.37, 0.24],
    [-0.41, 0.07], [-0.425, -0.12], [-0.405, -0.36], [-0.31, -0.57]];
  const yuzYol = () => egriYol(ctx, yuzN, true, 1);
  ctx.beginPath(); yuzYol(); boya(ctx, RENK.deri, null, 0);
  ctx.save(); ctx.beginPath(); yuzYol(); ctx.clip();
  // gölge: sağ yan (ışık soldan)
  ctx.fillStyle = RENK.deriGolge;
  ctx.beginPath(); ctx.ellipse(0.66 + syaw * 0.25, 0.05, 0.36, 0.78, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(0.05 + ceneKay, 0.66, 0.42, 0.16, 0, 0, Math.PI * 2); ctx.fill();
  // ışık: sol yanak
  ctx.fillStyle = rgba(RENK.deriIsik, 0.8);
  ctx.beginPath(); ctx.ellipse(-0.26 + syaw * 0.1, 0.02, 0.09, 0.15, -0.2, 0, Math.PI * 2); ctx.fill();
  // kahkül gölgesi
  ctx.fillStyle = RENK.deriGolge;
  ctx.save(); ctx.translate(0.015, 0.06); ctx.beginPath(); kahkulYol(ctx, syaw); ctx.fill(); ctx.restore();
  ctx.restore();
  ctx.beginPath(); yuzYol(); boya(ctx, null, RENK.cizgi, L(7));

  // --- yanaklar
  ctx.fillStyle = rgba(RENK.yanak, 0.35 + e.gulum * 0.2 + e.bagir * 0.25);
  for (const s of [-1, 1]) { const p = pr(s * 0.25, 0.15); ctx.beginPath(); ctx.ellipse(p[0], p[1], 0.075, 0.045, 0, 0, Math.PI * 2); ctx.fill(); }

  // --- gözler
  gozCiz(ctx, pr(-0.168, -0.075), -1, e.gozS, e, L, t, syaw);
  gozCiz(ctx, pr(0.168, -0.075), 1, e.gozG, e, L, t, syaw);

  // --- burun
  const bu = pr(0.0, 0.10);
  ctx.save(); ctx.translate(bu[0], bu[1]);
  ctx.fillStyle = rgba(RENK.deriGolge, 0.9);
  ctx.beginPath(); ctx.ellipse(0.03, 0.055, 0.06, 0.03, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); egriYol(ctx, [[0.015 + syaw * 0.02, -0.12], [0.045, 0.0], [0.07, 0.05], [0.035, 0.075]], false);
  boya(ctx, null, RENK.deriCizgi, L(5));
  ctx.beginPath(); egriYol(ctx, [[-0.055, 0.045], [-0.035, 0.07], [-0.01, 0.068]], false); boya(ctx, null, RENK.deriCizgi, L(4.5));
  ctx.fillStyle = RENK.deriCizgi;
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(s * 0.027 + 0.008, 0.063, 0.013, 0.008, s * 0.4, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = rgba(RENK.deriIsik, 0.9); ctx.beginPath(); ctx.ellipse(-0.012, 0.025, 0.018, 0.012, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  // --- ağız
  const ag = pr(0, 0.29);
  agizCiz(ctx, ag[0], ag[1], f._agiz, e, L);

  // --- ön saç (kahkül) + kaşlar
  ctx.beginPath(); kahkulYol(ctx, syaw); boya(ctx, RENK.sac, RENK.sacCizgi, L(7));
  ctx.save(); ctx.beginPath(); kahkulYol(ctx, syaw); ctx.clip();
  ctx.strokeStyle = rgba(RENK.sacIsik, 0.85); ctx.lineWidth = 0.045; ctx.lineCap = 'round';
  ctx.beginPath(); egriYol(ctx, [[-0.33 + syaw * 0.1, -0.66], [-0.08 + syaw * 0.12, -0.79], [0.2 + syaw * 0.12, -0.77]], false); ctx.stroke();
  ctx.lineWidth = 0.02; ctx.strokeStyle = rgba(RENK.sacIsik, 0.6);
  ctx.beginPath(); egriYol(ctx, [[-0.28 + syaw * 0.1, -0.6], [-0.06 + syaw * 0.12, -0.71], [0.16 + syaw * 0.12, -0.70]], false); ctx.stroke();
  ctx.strokeStyle = rgba(RENK.sacCizgi, 0.8); ctx.lineWidth = L(4);
  for (const [x0, x1] of [[-0.22, -0.27], [-0.05, -0.1], [0.12, 0.08], [0.27, 0.27], [-0.36, -0.42]]) {
    ctx.beginPath(); egriYol(ctx, [[x0 * 0.6 + syaw * 0.1, -0.62], [kar(x0, x1, 0.5) + syaw * 0.12, -0.45], [x1 + syaw * 0.15, -0.32]], false); ctx.stroke();
  }
  ctx.restore();
  // tepe perçemi
  ctx.beginPath(); egriYol(ctx, [[-0.06, -0.93], [0.0, -1.05], [0.07, -1.09], [0.04, -1.0], [0.1, -0.95]], false, 0.8);
  boya(ctx, null, RENK.sacCizgi, L(9));
  ctx.beginPath(); egriYol(ctx, [[-0.06, -0.93], [0.0, -1.05], [0.07, -1.09], [0.04, -1.0], [0.1, -0.95]], false, 0.8);
  boya(ctx, null, RENK.sac, L(4));

  kasCiz(ctx, pr(-0.17, -0.205), -1, e, L, syaw);
  kasCiz(ctx, pr(0.17, -0.205), 1, e, L, syaw);

  // --- ter damlası / bağırma çizgileri
  if (e.ter > 0.01) {
    ctx.save(); ctx.globalAlpha = e.ter;
    const dy = ((t - 11.9) * 0.25) % 0.25;
    terDamlasi(ctx, 0.47, -0.38 + dy, 0.07, L);
    terDamlasi(ctx, -0.5, -0.2 + dy * 0.7, 0.05, L);
    ctx.restore();
  }
  if (e.bagir > 0.01) {
    ctx.save(); ctx.globalAlpha = e.bagir; ctx.strokeStyle = '#2a1712'; ctx.lineWidth = L(9); ctx.lineCap = 'round';
    const tit = Math.sin(t * 60) * 0.015;
    for (const s of [-1, 1]) for (const [a, r0, r1] of [[-40, 0.74, 0.95], [-12, 0.70, 0.96], [16, 0.66, 0.86]]) {
      const ang = derece(s > 0 ? a : 180 - a);
      ctx.beginPath();
      ctx.moveTo(Math.cos(ang) * (r0 + tit), Math.sin(ang) * (r0 + tit) - 0.25);
      ctx.lineTo(Math.cos(ang) * (r1 + tit), Math.sin(ang) * (r1 + tit) - 0.25); ctx.stroke();
    }
    ctx.restore();
  }
  ctx.restore();
}

function kahkulYol(ctx, syaw) {
  const k = syaw * 0.12;
  // tepe + yanlar
  ctx.moveTo(-0.50 + k, -0.30);
  ctx.bezierCurveTo(-0.56 + k, -0.60, -0.36 + k, -0.90, 0.0 + k, -0.94);
  ctx.bezierCurveTo(0.36 + k, -0.92, 0.57 + k, -0.62, 0.52 + k, -0.30);
  // sağ favori
  ctx.quadraticCurveTo(0.50 + k, -0.14, 0.455 + k, -0.02);
  ctx.quadraticCurveTo(0.43 + k, -0.16, 0.39 + k, -0.22);
  // kahkül uçları (sağdan sola)
  const uc = [[0.34, -0.245], [0.27, -0.33], [0.205, -0.235], [0.13, -0.335], [0.06, -0.25], [-0.01, -0.345], [-0.085, -0.245],
    [-0.16, -0.335], [-0.235, -0.24], [-0.30, -0.33], [-0.365, -0.23]];
  let onceki = [0.39 + k, -0.22];
  for (let i = 0; i < uc.length; i++) {
    const [x, y] = uc[i]; const X = x + k * (1 - Math.abs(x));
    const ux = (onceki[0] + X) / 2 + 0.012, uy = (onceki[1] + y) / 2 + (i % 2 === 0 ? 0.03 : -0.03);
    ctx.quadraticCurveTo(ux, uy, X, y); onceki = [X, y];
  }
  // sol favori
  ctx.quadraticCurveTo(-0.41 + k, -0.18, -0.455 + k, -0.02);
  ctx.quadraticCurveTo(-0.50 + k, -0.14, -0.50 + k, -0.30);
  ctx.closePath();
}

function gozCiz(ctx, c, s, acik, e, L, t, syaw) {
  const [x, y] = c;
  const gen = 0.15 * (1 - s * syaw * 0.5), yuk = 0.094;
  ctx.save(); ctx.translate(x, y);
  if (e.sikiKapali > 0.5) {
    // >  < sımsıkı kapalı
    ctx.strokeStyle = RENK.cizgi; ctx.lineWidth = L(8); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(-s * gen * 0.55, -0.045); ctx.lineTo(s * gen * 0.4, 0.0); ctx.lineTo(-s * gen * 0.55, 0.045); ctx.stroke();
    ctx.restore(); return;
  }
  const a = sinirla(acik, 0, 1.15);
  if (a < 0.12) {
    ctx.strokeStyle = RENK.cizgi; ctx.lineWidth = L(8); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-gen * 0.55, 0.0); ctx.quadraticCurveTo(0, e.gulum > 0.3 ? -0.05 : 0.04, gen * 0.55, 0.0); ctx.stroke();
    ctx.restore(); return;
  }
  const ust = -yuk * a, alt = yuk * kar(0.72, 0.42, e.gulum) * Math.min(1, a + 0.2);
  const ic = -s * gen * 0.52, dis = s * gen * 0.55;
  const yol = () => {
    ctx.moveTo(ic, 0.01);
    ctx.bezierCurveTo(ic + s * gen * 0.2, ust * 1.25, dis - s * gen * 0.3, ust * 1.3, dis, -0.012);
    ctx.bezierCurveTo(dis - s * gen * 0.2, alt * 1.2, ic + s * gen * 0.3, alt * 1.25, ic, 0.01);
    ctx.closePath();
  };
  ctx.beginPath(); yol(); boya(ctx, RENK.gozBeyaz, null, 0);
  ctx.save(); ctx.beginPath(); yol(); ctx.clip();
  const bx = syaw * 0.035 + gurultu1(t * 0.7, s) * 0.006, by = 0.004;
  const r = 0.06 * (e.bagir > 0.5 ? 0.8 : 1);
  ctx.fillStyle = RENK.iris; ctx.beginPath(); ctx.arc(bx, by, r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = RENK.irisIsik; ctx.beginPath(); ctx.arc(bx + 0.008, by + 0.014, r * 0.6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = RENK.bebek; ctx.beginPath(); ctx.arc(bx, by, r * 0.52, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(bx - 0.018, by - 0.02, r * 0.3, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(bx + 0.02, by + 0.018, r * 0.13, 0, Math.PI * 2); ctx.fill();
  // üst kapak gölgesi
  ctx.fillStyle = 'rgba(120,70,60,0.25)'; ctx.fillRect(-0.2, ust * 1.4, 0.4, 0.025);
  ctx.restore();
  // üst kirpik çizgisi
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(ic - s * 0.005, 0.012);
  ctx.bezierCurveTo(ic + s * gen * 0.2, ust * 1.25, dis - s * gen * 0.3, ust * 1.3, dis + s * 0.01, -0.014);
  ctx.lineTo(dis + s * 0.035, -0.03);
  boya(ctx, null, RENK.cizgi, L(10));
  ctx.beginPath(); ctx.moveTo(dis - s * 0.01, -0.01); ctx.bezierCurveTo(dis - s * gen * 0.2, alt * 1.2, ic + s * gen * 0.3, alt * 1.25, ic + s * 0.01, 0.014);
  boya(ctx, null, rgba(RENK.cizgi, 0.65), L(4));
  ctx.restore();
}

function kasCiz(ctx, c, s, e, L, syaw) {
  const [x, y0] = c;
  const y = y0 - e.kasYuk * 0.055 + e.kasKiz * 0.015;
  const icY = e.kasKiz * 0.045 - e.kasYuk * 0.04;    // iç uç: kızgınken aşağı, endişeliyken yukarı
  const disY = -e.kasKiz * 0.02 + e.kasYuk * 0.01;
  const g = 1 - s * syaw * 0.4;
  ctx.save(); ctx.translate(x, y);
  const ic = [-s * 0.10 * g, icY], orta = [s * 0.0, -0.032 + (icY + disY) * 0.3], dis = [s * 0.115 * g, 0.012 + disY];
  ctx.beginPath();
  ctx.moveTo(ic[0], ic[1] - 0.026);
  ctx.quadraticCurveTo(orta[0], orta[1] - 0.03, dis[0], dis[1] - 0.006);
  ctx.quadraticCurveTo(dis[0] + s * 0.012, dis[1] + 0.006, dis[0] - s * 0.01, dis[1] + 0.01);
  ctx.quadraticCurveTo(orta[0], orta[1] + 0.012, ic[0], ic[1] + 0.022);
  ctx.quadraticCurveTo(ic[0] - s * 0.012, ic[1], ic[0], ic[1] - 0.026);
  ctx.closePath();
  boya(ctx, RENK.sac, RENK.sacCizgi, L(3));
  ctx.restore();
}

function terDamlasi(ctx, x, y, r, L) {
  ctx.beginPath(); ctx.moveTo(x, y - r * 1.6);
  ctx.bezierCurveTo(x + r * 0.9, y - r * 0.2, x + r, y + r, x, y + r);
  ctx.bezierCurveTo(x - r, y + r, x - r * 0.9, y - r * 0.2, x, y - r * 1.6);
  boya(ctx, '#aee3ff', '#2f6f99', L(5));
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(x - r * 0.35, y + r * 0.1, r * 0.18, r * 0.3, 0.3, 0, Math.PI * 2); ctx.fill();
}

// ağız: a = {acik, gen, yuk, yuv, dis, gulum}
function agizCiz(ctx, cx, cy, a, e, L) {
  const gulum = sinirla(e.gulum * 0.9 - e.bagir * 0.5 - e.sikiKapali * 0.3, -0.4, 1);
  const w = a.gen * (1 + gulum * 0.15 + e.bagir * 0.15);
  const h = a.acik * 0.25 * a.yuk * (1 + e.bagir * 0.35);
  ctx.save(); ctx.translate(cx, cy);
  if (h < 0.018) {
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-w / 2, -gulum * 0.045);
    ctx.bezierCurveTo(-w / 4, 0.012 + gulum * 0.035, w / 4, 0.012 + gulum * 0.035, w / 2, -gulum * 0.045);
    boya(ctx, null, RENK.dudak, L(7));
    ctx.beginPath(); ctx.moveTo(-w / 2 - 0.012, -gulum * 0.045 - 0.012); ctx.lineTo(-w / 2 + 0.006, -gulum * 0.045 + 0.01);
    ctx.moveTo(w / 2 + 0.012, -gulum * 0.045 - 0.012); ctx.lineTo(w / 2 - 0.006, -gulum * 0.045 + 0.01);
    boya(ctx, null, rgba(RENK.dudak, 0.6), L(4));
    ctx.fillStyle = rgba(RENK.deriGolge, 0.8); ctx.beginPath(); ctx.ellipse(0, 0.07, 0.06, 0.018, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore(); return;
  }
  const yuv = a.yuv;
  const ustH = h * 0.28 + 0.008, altH = h * 0.92 + 0.01;
  const us = 0.55 + 0.6 * yuv;
  const nokta = th => {
    const c = Math.cos(th), s = Math.sin(th);
    const x = (w / 2) * Math.sign(c) * Math.pow(Math.abs(c), us);
    const yy = s < 0 ? s * ustH : s * altH;
    return [x * (1 - 0.12 * yuv * Math.abs(s)), yy - gulum * 0.055 * c * c + (s > 0 ? gulum * 0.02 * s : 0)];
  };
  const yol = () => { for (let i = 0; i <= 40; i++) { const p = nokta(i / 40 * Math.PI * 2); i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); } ctx.closePath(); };
  ctx.beginPath(); yol(); boya(ctx, RENK.agizIc, null, 0);
  ctx.save(); ctx.beginPath(); yol(); ctx.clip();
  ctx.fillStyle = RENK.dil;
  ctx.beginPath(); ctx.ellipse(0.01, altH * 0.95, w * 0.33, Math.max(0.03, altH * 0.5), 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = rgba('#b4485a', 0.6); ctx.fillRect(-0.002, altH * 0.55, 0.004, altH * 0.4);
  if (a.dis > 0.05) {
    ctx.fillStyle = RENK.dis;
    ctx.beginPath(); ctx.rect(-w / 2, -ustH - 0.02, w, ustH + 0.02 + 0.035 * a.dis); ctx.fill();
    ctx.strokeStyle = 'rgba(160,140,130,0.5)'; ctx.lineWidth = L(2);
    ctx.beginPath(); for (const xx of [-0.05, 0, 0.05]) { ctx.moveTo(xx, -ustH); ctx.lineTo(xx, -ustH + 0.02 + 0.03 * a.dis); } ctx.stroke();
  }
  ctx.restore();
  ctx.beginPath(); yol(); boya(ctx, null, RENK.cizgi, L(7));
  // alt dudak ışığı + çene gölgesi
  ctx.strokeStyle = rgba(RENK.deriIsik, 0.9); ctx.lineWidth = L(5); ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-w * 0.18, altH + 0.03); ctx.quadraticCurveTo(0, altH + 0.045, w * 0.18, altH + 0.03); ctx.stroke();
  ctx.restore();
}

// ---------------------------------------------------------------- kollar ve eller
const PARMAKLAR = [[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12], [13, 14, 15, 16], [17, 18, 19, 20]];
const PARMAK_GEN = [1.12, 0.98, 1.0, 0.94, 0.8];

function kolCiz(ctx, kol, onceki, yon, t) {
  const p = kol.el;
  let ust = Infinity; for (const q of p) ust = Math.min(ust, q[1]);
  if (ust > H + 40) return;
  const Lh = Math.max(40, uzaklik(p[0], p[9]));
  const avuc = Math.max(uzaklik(p[5], p[17]), Lh * 0.85);
  const kg = Math.max(avuc * 0.95, Lh * 0.9);
  const ex = (p[9][0] - p[0][0]) / Lh, ey = (p[9][1] - p[0][1]) / Lh;
  const yen = [p[0][0] - ex * Lh * 0.02, p[0][1] - ey * Lh * 0.02];
  // ön kol elin doğrultusunda (biraz yukarı eğilimli) devam eder, kol kadrajın altından gelir
  let fx = 0.75 * ex, fy = 0.75 * ey - 0.25; const fl = Math.hypot(fx, fy) || 1; fx /= fl; fy /= fl;
  const Lf = Math.max(300, Lh * 2.3);
  const onKol = [yen[0] - fx * Lh * 0.6, yen[1] - fy * Lh * 0.6];
  const dirsek = [yen[0] - fx * Lf, yen[1] - fy * Lf];
  const dip = [dirsek[0] - fx * 120 + yon * 60, Math.max(H + 260, dirsek[1] + 520)];
  const kolNoktalari = [dip, dirsek, onKol, yen];
  const genler = [kg * 1.4, kg * 1.25, kg * 1.1, kg * 1.0];

  // hız: hareket bulanıklığı
  let hiz = 0;
  if (onceki) hiz = uzaklik(onceki.el[9], p[9]);
  if (hiz > 28 && onceki) {
    ctx.save();
    for (const [u, al] of [[0.66, 0.16], [0.33, 0.28]]) {
      ctx.globalAlpha = al;
      const ara = p.map((q, i) => [kar(onceki.el[i][0], q[0], u), kar(onceki.el[i][1], q[1], u)]);
      elCiz(ctx, ara, Lh, true);
    }
    ctx.restore();
    // hız çizgileri
    ctx.save(); ctx.strokeStyle = 'rgba(40,30,30,0.55)'; ctx.lineCap = 'round';
    const dxv = p[9][0] - onceki.el[9][0], dyv = p[9][1] - onceki.el[9][1], dv = Math.hypot(dxv, dyv);
    for (const i of [4, 8, 12, 16, 20]) {
      const q = p[i]; const boy = Math.min(260, dv * 2.2);
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(q[0] - dxv / dv * 30, q[1] - dyv / dv * 30); ctx.lineTo(q[0] - dxv / dv * (30 + boy), q[1] - dyv / dv * (30 + boy)); ctx.stroke();
    }
    ctx.restore();
  }

  // yen
  ctx.beginPath(); kalinYol(ctx, kolNoktalari, genler.map(g => g + 14), true); ctx.fillStyle = RENK.ceketCizgi; ctx.fill();
  ctx.beginPath(); kalinYol(ctx, kolNoktalari, genler, true); ctx.fillStyle = RENK.ceket; ctx.fill();
  ctx.save(); ctx.beginPath(); kalinYol(ctx, kolNoktalari, genler, true); ctx.clip();
  ctx.fillStyle = ceketDeseni(ctx); ctx.fillRect(0, 0, W, H);
  // yen ağzı (lastikli manşet)
  const m0 = [yen[0] - ex * Lh * 0.32, yen[1] - ey * Lh * 0.32];
  ctx.strokeStyle = '#2f3138'; ctx.lineWidth = Lh * 0.3; ctx.lineCap = 'butt';
  ctx.beginPath(); ctx.moveTo(m0[0] - ey * kg, m0[1] + ex * kg); ctx.lineTo(m0[0] + ey * kg, m0[1] - ex * kg); ctx.stroke();
  ctx.strokeStyle = rgba(RENK.ceketGolge, 0.9); ctx.lineWidth = 3;
  for (let k = -4; k <= 4; k++) {
    const o = k * kg * 0.11;
    ctx.beginPath(); ctx.moveTo(m0[0] - ey * o - ex * Lh * 0.14, m0[1] + ex * o - ey * Lh * 0.14); ctx.lineTo(m0[0] - ey * o + ex * Lh * 0.14, m0[1] + ex * o + ey * Lh * 0.14); ctx.stroke();
  }
  ctx.strokeStyle = rgba(RENK.ceketIsik, 0.6); ctx.lineWidth = kg * 0.18; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(dirsek[0] - ey * kg * 0.3, dirsek[1] + ex * kg * 0.3); ctx.lineTo(m0[0] - ey * kg * 0.3, m0[1] + ex * kg * 0.3); ctx.stroke();
  ctx.restore();

  elCiz(ctx, p, Lh, false);
}

function elCiz(ctx, p, Lh, hayalet) {
  const fw = Lh * 0.36;
  const o = sinirla(Lh / 26, 4, 8);
  const merk = [(p[0][0] + p[5][0] + p[9][0] + p[13][0] + p[17][0]) / 5, (p[0][1] + p[5][1] + p[9][1] + p[13][1] + p[17][1]) / 5];
  const sis = (q, k) => [q[0] + (q[0] - merk[0]) * k, q[1] + (q[1] - merk[1]) * k];
  const avucN = [sis(p[0], 0.15), sis(p[1], 0.18), sis(p[5], 0.12), sis(p[9], 0.1), sis(p[13], 0.1), sis(p[17], 0.16)];
  const parmak = (i) => {
    const z = PARMAKLAR[i]; const g = fw * PARMAK_GEN[i];
    const n = z.map(j => p[j]);
    return { n, gen: [g * 1.05, g, g * 0.94, g * 0.86] };
  };
  // 1. dış çizgi (birleşik siluet)
  ctx.fillStyle = RENK.cizgi; ctx.strokeStyle = RENK.cizgi; ctx.lineJoin = 'round';
  ctx.beginPath(); egriYol(ctx, avucN, true, 0.9); ctx.lineWidth = o * 2; ctx.stroke(); ctx.fill();
  for (let i = 0; i < 5; i++) { const { n, gen } = parmak(i); ctx.beginPath(); kalinYol(ctx, n, gen.map(g => g + o * 2)); ctx.fill(); }
  // 2. deri
  ctx.fillStyle = RENK.deri;
  ctx.beginPath(); egriYol(ctx, avucN, true, 0.9); ctx.fill();
  for (let i = 0; i < 5; i++) { const { n, gen } = parmak(i); ctx.beginPath(); kalinYol(ctx, n, gen); ctx.fill(); }
  if (hayalet) return;
  // 3. gölge ve ayrıntı
  ctx.save(); ctx.beginPath(); egriYol(ctx, avucN, true, 0.9); ctx.clip();
  ctx.fillStyle = rgba(RENK.deriGolge, 0.75);
  ctx.beginPath(); ctx.ellipse(merk[0] + (p[17][0] - p[5][0]) * 0.35, merk[1] + (p[17][1] - p[5][1]) * 0.35, Lh * 0.5, Lh * 0.32, Math.atan2(p[9][1] - p[0][1], p[9][0] - p[0][0]), 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = rgba(RENK.deriCizgi, 0.6); ctx.lineWidth = Math.max(2, o * 0.45); ctx.lineCap = 'round';
  for (let i = 0; i < 5; i++) {
    const { n, gen } = parmak(i);
    // parmak kenarı (ayrım çizgisi)
    const a0 = [kar(n[0][0], n[1][0], 0.45), kar(n[0][1], n[1][1], 0.45)];
    const cok = kalinCokgen([a0, n[1], n[2], n[3]], gen.slice(0, 4).map(g => g * 0.98));
    ctx.beginPath(); ctx.moveTo(cok.sol[0][0], cok.sol[0][1]); for (const q of cok.sol.slice(1)) ctx.lineTo(q[0], q[1]); ctx.stroke();
    // eklem kırışığı
    const j = n[2], d = [n[3][0] - n[1][0], n[3][1] - n[1][1]]; const dl = Math.hypot(...d) || 1;
    ctx.beginPath(); ctx.moveTo(j[0] - d[1] / dl * gen[2] * 0.22, j[1] + d[0] / dl * gen[2] * 0.22); ctx.lineTo(j[0] + d[1] / dl * gen[2] * 0.22, j[1] - d[0] / dl * gen[2] * 0.22); ctx.stroke();
  }
}
