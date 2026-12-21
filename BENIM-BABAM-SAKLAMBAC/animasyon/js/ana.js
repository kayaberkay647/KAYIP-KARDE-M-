// BENİM BABAM (SAKLAMBAÇ) — kare çizimi: çekim seçimi, yumuşak geçiş (çapraz geçiş), ışık/vinyet, altyazı, doku
const FPS = 30, SURE = 64.0;
const KAPANIS = 0, TOPLAM_SURE = SURE + KAPANIS;   // kapanış kartı yok (istek üzerine)
const GECIS = 0.2;               // çekimler arası çapraz geçiş süresi (sn): sert kesme yok
let ANA, CTX, ARA, ARA_CTX, ALTYAZI_ACIK = true;

async function hazirla() {
  ANA = document.getElementById('c'); CTX = ANA.getContext('2d');
  ARA = document.createElement('canvas'); ARA.width = W; ARA.height = H; ARA_CTX = ARA.getContext('2d');
  await Promise.all(['800 72px "Baloo 2"', '700 72px "Baloo 2"', '700 40px "Tiny5"', '400 40px "Tiny5"'].map(f => document.fonts.load(f, 'Aa ğüşıöçİĞÜŞÖÇ')));
  await document.fonts.ready;
  dokulariHazirla();
}

// "[sarı] beyaz" biçimli metni satırlara böl
function altyaziParcala(ctx, metin, boyut, enGen) {
  const kelimeler = [];
  // [sarı] kısmın hemen önüne/arkasına yapışık noktalama (tırnak vb.) aynı kelimeye eklenir
  for (const m of metin.matchAll(/(\S*?)\[([^\]]+)\](\S*)|(\S+)/g)) {
    if (m[2] !== undefined) {
      const ks = m[2].split(' '); ks[0] = m[1] + ks[0]; ks[ks.length - 1] += m[3];
      ks.forEach(k => kelimeler.push({ k, sari: true }));
    } else kelimeler.push({ k: m[4], sari: false });
  }
  ctx.font = `800 ${boyut}px ${YAZI_TIPI}`;
  const bosluk = boyut * 0.26, satirlar = [[]];
  let gen = 0;
  for (const w of kelimeler) {
    w.g = ctx.measureText(w.k).width;
    if (satirlar[satirlar.length - 1].length && gen + bosluk + w.g > enGen) { satirlar.push([]); gen = 0; }
    gen += (satirlar[satirlar.length - 1].length ? bosluk : 0) + w.g;
    satirlar[satirlar.length - 1].push(w);
  }
  return { satirlar, bosluk };
}

// altyazı: sert "pat" yerine hafif büyüyerek ve solarak gelir
function altyaziCiz(ctx, t, ogeler, boyut = 54, y0 = H * 0.75) {
  // referans gibi: yarı saydam koyu kutu içinde net beyaz yazı (en çok iki satır)
  for (const o of ogeler) {
    if (t < o.a || t >= o.b) continue;
    const alfa = aralik(t, o.a, o.a + 0.08) * (1 - aralik(t, o.b - 0.06, o.b));
    const metin = o.m.replace(/[\[\]]/g, '');
    ctx.save(); ctx.font = `700 ${boyut}px ${YAZI_TIPI}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const kel = metin.split(' '), sat = [''];
    for (const k of kel) { const den = sat[sat.length - 1] ? sat[sat.length - 1] + ' ' + k : k; if (ctx.measureText(den).width > 800 && sat[sat.length - 1]) sat.push(k); else sat[sat.length - 1] = den; }
    const sy = boyut * 1.12, gen = Math.max(...sat.map(s => ctx.measureText(s).width)) + 56, yuk = sat.length * sy + 30;
    ctx.globalAlpha = alfa; ctx.fillStyle = 'rgba(22,22,34,0.74)'; ctx.beginPath(); ctx.roundRect(W / 2 - gen / 2, y0 - yuk / 2, gen, yuk, 18); ctx.fill();
    ctx.fillStyle = '#ffffff'; sat.forEach((s, i) => ctx.fillText(s, W / 2, y0 + (i - (sat.length - 1) / 2) * sy + 3));
    ctx.restore();
  }
}

function cekimCiz(ctx, c, t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = '#8fb9e3'; ctx.fillRect(0, 0, W, H);
  const L = t - c.a, u = L / (c.b - c.a);
  ctx.save(); c.dunya(ctx, t, L, u); ctx.restore();
  ctx.save(); isikSeritleri(ctx, t); vinyet(ctx); ctx.restore();
  ctx.save(); c.arayuz(ctx, t, L, u); ctx.restore();
}

function kare(t) {
  const ctx = CTX;
  t = sinirla(t, 0, TOPLAM_SURE - 1e-4);
  let i = CEKIMLER.findIndex(c => t >= c.a && t < c.b); if (i < 0) i = CEKIMLER.length - 1;
  const c = CEKIMLER[i], y = GECIS / 2;
  // geçiş: kesme anının ±0.2 sn'sinde iki çekim üst üste solar
  let diger = null, alfa = 0;
  if (i > 0 && t < c.a + y) { diger = CEKIMLER[i - 1]; alfa = 1 - yumusak((t - (c.a - y)) / GECIS); }
  else if (i < CEKIMLER.length - 1 && t > c.b - y) { diger = CEKIMLER[i + 1]; alfa = yumusak((t - (c.b - y)) / GECIS); }
  if (diger) cekimCiz(ARA_CTX, diger, t);
  cekimCiz(ctx, c, t);
  if (diger) { ctx.save(); ctx.globalAlpha = alfa; ctx.drawImage(ARA, 0, 0); ctx.restore(); }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (ALTYAZI_ACIK) altyaziCiz(ctx, t, ALTYAZI);
  kapanisCiz(ctx, t);
  grein(ctx);
}

// kapanış kartı: hikâye bitince ekran yumuşakça kararır, gülen yüz + "Bulmuşken kaybetme!" kartı belirir (flaş/sarsıntı yok)
function kapanisCiz(ctx, t) {
  if (KAPANIS <= 0) return;
  const a = yumusak(aralik(t, SURE - 0.4, SURE + 0.4)); if (a <= 0) return;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = `rgba(24,22,48,${0.62 * a})`; ctx.fillRect(0, 0, W, H);
  const s = 0.9 + 0.1 * yumusakGeriAt(aralik(t, SURE - 0.3, SURE + 0.5));
  ctx.globalAlpha = a; ctx.translate(540, 930); ctx.scale(s, s);
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.roundRect(-430, -190, 880, 470, 60); ctx.fill();
  ctx.beginPath(); ctx.roundRect(-440, -200, 880, 470, 60); boya(ctx, '#d9534f', STIL.kontur, 9);
  ctx.beginPath(); ctx.roundRect(-424, -184, 848, 438, 48); ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 5; ctx.stroke();
  // gülen yüz (kartın üst kenarında, hafifçe sallanır)
  ctx.save(); ctx.translate(0, -215); ctx.rotate(0.06 * Math.sin(t * 3));
  ctx.beginPath(); ctx.arc(0, 0, 112, 0, Math.PI * 2); boya(ctx, STIL.sari, STIL.kontur, 9);
  ctx.strokeStyle = STIL.kontur; ctx.lineWidth = 11; ctx.lineCap = 'round';
  for (const sg of [-1, 1]) { ctx.beginPath(); ctx.arc(sg * 40, -18, 20, Math.PI + 0.35, -0.35); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(-58, 18); ctx.quadraticCurveTo(0, 22, 58, 18); ctx.quadraticCurveTo(52, 86, 0, 88); ctx.quadraticCurveTo(-52, 86, -58, 18); ctx.closePath(); boya(ctx, '#7a2a2a', STIL.kontur, 8);
  ctx.beginPath(); ctx.ellipse(0, 66, 28, 14, 0, 0, Math.PI * 2); ctx.fillStyle = '#e88a8a'; ctx.fill();
  for (const sg of [-1, 1]) { ctx.save(); ctx.translate(sg * 98, -6 + 10 * ((t * 0.8) % 1)); ctx.globalAlpha *= 1 - ((t * 0.8) % 1) * 0.6; ctx.beginPath(); ctx.moveTo(0, -18); ctx.bezierCurveTo(12, -4, 16, 8, 0, 16); ctx.bezierCurveTo(-16, 8, -12, -4, 0, -18); boya(ctx, '#8fd3f4', STIL.kontur, 4); ctx.restore(); }
  ctx.restore();
  yaziKonturlu(ctx, 'Bulmuşken kaybetme!', 0, -10, 72, STIL.sari, 13);
  yaziKonturlu(ctx, 'Takip et, sen de', 0, 95, 64, '#ffffff', 12);
  yaziKonturlu(ctx, 'kahkahaya boğul!', 0, 178, 64, '#ffffff', 12);
  ctx.restore();
}
