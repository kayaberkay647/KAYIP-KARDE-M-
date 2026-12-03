// Çekim listesi — 2. yarı: mutfak (fincan yıkama), gece odası, sabah.

// ---------- kuzgun ----------
function karga(c, x, y, t, mod, s = 1) {                          // x,y = ayak hizası; mod: 'uc' (u: 0..1) | 'kon'
  c.save(); c.translate(x, y); c.scale(s, s);
  const col = '#16161c';
  if (mod.durum === 'uc') {
    const f = Math.sin(t * 22) * .6; c.rotate(-.2); c.fillStyle = col;
    c.beginPath(); c.ellipse(0, -30, 46, 20, .12, 0, 7); c.fill(); c.beginPath(); c.arc(44, -40, 15, 0, 7); c.fill(); c.beginPath(); c.moveTo(56, -44); c.lineTo(82, -38); c.lineTo(56, -35); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(-40, -30); c.lineTo(-92, -20); c.lineTo(-86, -34); c.lineTo(-92, -46); c.closePath(); c.fill();
    for (const sd of [-1, 1]) { c.save(); c.translate(-4, -38); c.rotate(-1.0 + f * sd * .9); c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-18, -46, -70, -86, -126, -76); c.bezierCurveTo(-92, -48, -58, -18, -32, 6); c.closePath(); c.fill(); c.restore(); }
  } else {
    const bas = mod.basEgim || 0, vur = mod.vur || 0;
    c.fillStyle = col; c.strokeStyle = col;
    c.beginPath(); c.moveTo(-8, -20); c.lineTo(-10, 0); c.moveTo(12, -20); c.lineTo(14, 0); c.lineWidth = 6; c.stroke();
    c.beginPath(); c.moveTo(-14, 2); c.lineTo(-26, 2); c.moveTo(10, 2); c.lineTo(24, 2); c.lineWidth = 4; c.stroke();
    c.beginPath(); c.moveTo(-42, -36); c.lineTo(-86, -12); c.lineTo(-76, -32); c.lineTo(-84, -52); c.closePath(); c.fill();
    c.beginPath(); c.ellipse(0, -48, 44, 32, -.35, 0, 7); c.fill();
    c.save(); c.translate(30, -76); c.rotate(bas + vur * .5); c.beginPath(); c.arc(0, 0, 21, 0, 7); c.fill(); c.beginPath(); c.moveTo(14, -5); c.lineTo(60 + vur * 6, 4); c.lineTo(14, 10); c.closePath(); c.fill();
    ell(c, 7, -4, 4.2, 4.2); c.fillStyle = '#f3efe2'; c.fill(); ell(c, 8, -4, 2, 2); c.fillStyle = '#000'; c.fill(); c.restore();
    c.beginPath(); c.moveTo(-4, -64); c.bezierCurveTo(-20, -40, -40, -20, -66, -14); c.lineWidth = 3; c.strokeStyle = 'rgba(255,255,255,.14)'; c.stroke();
  }
  c.restore();
}

// ================= SAHNE 3: mutfak =================
const KUT = { BABA: [200, 1095, .8], DEFNE: [330, 1095, .8], ANNE: [655, 1095, .8] };
const HK = (kim, X, Y) => YH(kim, X, Y, KUT[kim]);
const mutfakO = (t, e = {}) => Object.assign({ zaman: 'aksam', su: (t > T('L15', -.5) && t < T('L19.end', .5)) ? 1 : 0 }, e);
function anneLavabo(t, e = {}, titrek = 0, kapali) {
  const a = t * 2.7, jy = Math.sin(a) * 5, tr = titrek ? Math.sin(t * 41) * 3.2 * titrek : 0, rot = -.95 + Math.sin(a) * .12;
  const ch = K('ANNE', t, Object.assign({ el: { L: HK('ANNE', 706 + Math.cos(a) * 8, 1352), R: HK('ANNE', 764 + tr, 1342 + jy) } }, e), KUT.ANNE);
  ch.arac = (c) => fincanElde(c, 756 + tr, 1346 + jy, rot, .82, 'telve', t);
  return ch;
}
const defneIzler = (t, e = {}) => K('DEFNE', t, Object.assign({ konus: false, el: { L: HK('DEFNE', 262, 1306), R: HK('DEFNE', 394, 1306) }, kes: 1290 }, e), KUT.DEFNE);
const cinsKut = (kim, z, dy = 0, dx = 0) => { const [hx, hy] = kafaMerkez(kim, KUT[kim]); return [hx + dx, hy + dy, z]; };
// 23) "Annem fincanı kaynar suyla yıkadı."
sh(T('L15', -.1), T('L15.p1', -.03), 'mutfak', 'mutfak', (t, u) => ({
  cam: [530, 1060, 1.45], o: mutfakO(t), kes: 1290, dof: 0,
  ch: [defneIzler(t, Object.assign({ gulus: -.1, kasEgim: .6, kasL: 2, kasR: 2 }, bak('DEFNE', 700, 1340, .8, KUT.DEFNE))), anneLavabo(t, Object.assign({ konus: false, gulus: -.1, kasEgim: .5, kasL: 2, kasR: 2 }, bak('ANNE', 760, 1350, .9, KUT.ANNE)))]
}), { fi: .4, itme: .06 });
// 24) "Bir kere."
sh(T('L15.p1', -.03), T('L15.p2', -.03), 'mutfak', 'mutfak', (t, u) => ({
  cam: [730, 1290, 3.5], o: mutfakO(t), kes: 1290, dof: 0, ch: [anneLavabo(t, { konus: false })]
}), { itme: .05, titre: .4 });
// 25) "İki kere."
sh(T('L15.p2', -.03), T('L16', -.12), 'mutfak', 'mutfak', (t, u) => ({
  cam: [775, 1275, 4.1], o: mutfakO(t), kes: 1290, dof: 0, ch: [anneLavabo(t, { konus: false })]
}), { itme: .05, titre: .4 });
// 26) Nermin: "Yıkanınca fal bozulur. Eskiler öyle derdi."
sh(T('L16', -.12), T('L16.end', .4), 'mutfak', 'mutfak', (t, u) => ({
  cam: cinsKut('ANNE', 3.0, 120, -36), o: mutfakO(t), kes: 1290, dof: 3,
  ch: [anneLavabo(t, Object.assign({ gulus: -.1, kasEgim: .5, kasL: 2, kasR: 2 }, bak('ANNE', 760, 1350, .85, KUT.ANNE)))]
}), { itme: .05 });
// 27) Defne iç ses: "Annem eskilere hiç inanmazdı."
sh(T('L16.end', .4), T('L18', -.1), 'mutfak', 'mutfak', (t, u) => ({
  cam: cinsKut('DEFNE', 3.4, 60, 10), o: mutfakO(t), kes: 1290, dof: 3,
  ch: [defneIzler(t, Object.assign({ gulus: -.05 }, bak('DEFNE', 690, 1050, .85, KUT.DEFNE), IF(t, [T('L17'), 'dusun'], [T('L17.end'), 'endise'])))]
}), { itme: .06 });
// 28) "Üçüncüde elleri titremeye başladı." — eller ve fincan titrer
sh(T('L18', -.1), T('L19', -.1), 'mutfak', 'mutfak', (t, u) => ({
  cam: [760, 1290, 4.2], o: mutfakO(t), kes: 1290, dof: 0, ch: [anneLavabo(t, { konus: false }, smooth((t - T('L18.k2', -.2)) / .6) * 1.4)]
}), { itme: .05, titre: 0 });
// 29) Defne: "Anne, ne gördün gerçekten?"
sh(T('L19', -.1), T('L19.end', .45), 'mutfak', 'mutfak', (t, u) => ({
  cam: cinsKut('DEFNE', 3.4, 60, 10), o: mutfakO(t), kes: 1290, dof: 3,
  ch: [defneIzler(t, Object.assign({ konus: true, kasEgim: 1, kasL: 4, kasR: 4, gulus: -.2 }, bak('DEFNE', 690, 1050, .95, KUT.DEFNE)))]
}), { itme: .05 });
// 30) Nermin: "Babana bir şey söyleme. Sabah olur, geçer."
sh(T('L19.end', .45), T('L20.end', .5), 'mutfak', 'mutfak', (t, u) => ({
  cam: cinsKut('ANNE', 3.5, 110, -26), o: mutfakO(t), kes: 1290, dof: 3,
  ch: [anneLavabo(t, Object.assign({ gulus: -.3, kasEgim: 1, kasL: 3, kasR: 3 }, bak('ANNE', 330, 1020, .85, KUT.ANNE)))]
}), { itme: .06, fo: .5 });

// ================= SAHNE 4: Defne'nin odası, gece =================
const YER_DEFNE = [330, 1238, .95];
const odaGeceO = (t, e = {}) => Object.assign({ zaman: 'gece', kapi: .22, lambaAcik: false, saat: '03:00' }, e);
const DEFNE_YATAK = (t, e = {}) => K('DEFNE', t, Object.assign({ kiyafet: 'gece', gulus: -.05, konus: false }, e), YER_DEFNE);
// 30b) gece geçişi — karanlık odanın geniş planı, yatakta Defne, açık kapıdan sızan ince ışık
sh(T('L20.end', .5), T('L21', -.1), 'oda', 'odaGece', (t, u) => ({
  cam: [540, 1010, 1.55 + u * .12], o: odaGeceO(t), dof: 0, titre: .15,
  ch: [DEFNE_YATAK(t, Object.assign({ gozAcik: 1 }, bak('DEFNE', 700, 700, .4, YER_DEFNE), { kasEgim: .6, kasL: 2, kasR: 2 }))]
}), { fi: .45 });
// 31) "O gece uyuyamadım."
sh(T('L21', -.1), T('L21.p1', -.03), 'oda', 'odaGece', (t, u) => ({
  cam: [335, 1100, 3.3], o: odaGeceO(t), dof: 3,
  ch: [DEFNE_YATAK(t, Object.assign({ gozAcik: 1 }, bak('DEFNE', 700, 700, .5, YER_DEFNE), { kasEgim: .7, kasL: 3, kasR: 3 }))]
}), { itme: .05 });
// 32) "Saat üçte mutfaktan" — dijital saat 03:00
sh(T('L21.p1', -.03), T('L21.p2', -.03), 'oda', 'odaGece', (t, u) => ({ cam: [1010, 1085, 5.4], o: odaGeceO(t), dof: 0, ch: [], titre: .3 }), { itme: .03 });
// 33) "çekmece sesi geldi." + Nermin'in fısıltısı — aralık kapıdan koridor ışığı ve gölge
sh(T('L21.p2', -.03), T('L22.p2', -.1), 'oda', 'odaGece', (t, u) => ({
  cam: [945, 760, 2.2], o: odaGeceO(t, { kapi: lerp(.4, .66, smooth(u)) }), dof: 0, ch: [],
  sonra: (c) => {
    const g = (t - T('L22.p0', .25)) / 1.3, kw = lerp(250, 60, lerp(.4, .66, smooth(u))), x0 = 800 + kw; if (g <= 0 || g >= 1) return;
    c.save(); c.beginPath(); c.rect(x0, 322, 1080 - x0, 876); c.clip(); const x = lerp(1150, x0 - 40, easeIO(g));
    const gr = c.createLinearGradient(x - 55, 0, x + 55, 0); gr.addColorStop(0, 'rgba(12,7,14,0)'); gr.addColorStop(.3, 'rgba(12,7,14,.9)'); gr.addColorStop(.7, 'rgba(12,7,14,.9)'); gr.addColorStop(1, 'rgba(12,7,14,0)');
    c.fillStyle = gr; c.fillRect(x - 55, 322, 110, 876); ell(c, x, 600, 46, 58); c.fillStyle = 'rgba(12,7,14,.88)'; c.fill(); c.restore();
  }
}), { itme: .07 });
// 34) Defne dinler, sonra iç ses: "Annem fincanı yanıltmaya çalışıyordu…"
sh(T('L22.p2', -.1), T('L23.end', .55), 'oda', 'odaGece', (t, u) => ({
  cam: [335, 1100, 3.7], o: odaGeceO(t), dof: 3,
  ch: [DEFNE_YATAK(t, Object.assign({}, bak('DEFNE', 900, 900, .9, YER_DEFNE), IF(t, [T('L22.p2', -.2), 'korku'], [T('L23.p1'), 'endise'], [T('L23.p2'), 'uzgunE'])))]
}), { itme: .07 });

// ================= SAHNE 5: sabah =================
const sabahO = (t, e = {}) => Object.assign({ zaman: 'sabah', su: 0, arabaAnahtar: false, fincanRaf: true }, e);
const sabahK = (kim, t, e = {}) => K(kim, t, Object.assign({ kes: 1290, kiyafet: 'gunduz', el: { L: HK(kim, KUT[kim][0] - 70, 1306), R: HK(kim, KUT[kim][0] + 70, 1306) } }, e), KUT[kim]);
// 35) "Sabah babam arabanın anahtarını aradı."
sh(T('L24', -.1), T('L24.p2', -.1), 'mutfak', 'mutfakSabah', (t, u) => {
  const a = t * 3.3;
  return {
    cam: [430, 1050, 1.55], o: sabahO(t), kes: 1290, dof: 0,
    ch: [sabahK('BABA', t, Object.assign({ konus: false, el: { L: HK('BABA', 252 + Math.sin(a) * 26, 1290 - Math.abs(Math.sin(a * .7)) * 40), R: HK('BABA', 150, 1280) } }, bak('BABA', 622, 640, .9, KUT.BABA), { gulus: -.1, kasEgim: .5, kasL: 2, kasR: 2 })),
      sabahK('ANNE', t, Object.assign({ konus: false, el: { L: HK('ANNE', 585, 1300), R: HK('ANNE', 722, 1262) } }, bak('ANNE', 560, 1100, .5, KUT.ANNE), { gulus: -.05 }))]
  };
}, { fi: .7, itme: .06 });
// 36) "Bulamadı." — anahtar panosu, boş çengel
sh(T('L24.p2', -.1), T('L25', -.1), 'mutfak', 'mutfakSabah', (t, u) => ({ cam: [628, 645, 4.4], o: sabahO(t), kes: 1290, ch: [], titre: .3 }), { itme: .04 });
// 37) Cemal: "Nermin, anahtarı gördün mü? Buraya asmıştım."
sh(T('L25', -.1), T('L25.end', .35), 'mutfak', 'mutfakSabah', (t, u) => ({
  cam: cinsKut('BABA', 3.3, 90, 30), o: sabahO(t), kes: 1290, dof: 3,
  ch: [sabahK('BABA', t, Object.assign({}, IF(t, [T('L25', -.1), { bakis: [.6, -.6], yaw: .5, pitch: -.3, gulus: -.1 }], [T('L25.p1'), { bakis: [.9, .1], yaw: .8, pitch: 0, gulus: -.05, kasEgim: .6, kasL: 3, kasR: 3 }])))]
}), { itme: .05 });
// 38) Nermin: "Görmedim."
sh(T('L25.end', .35), T('L26.end', .35), 'mutfak', 'mutfakSabah', (t, u) => ({
  cam: cinsKut('ANNE', 3.5, 100, -20), o: sabahO(t), kes: 1290, dof: 3,
  ch: [sabahK('ANNE', t, Object.assign({ el: { L: HK('ANNE', 585, 1300), R: HK('ANNE', 722, 1262) } }, bak('ANNE', 200, 1020, .7, KUT.ANNE), { gulus: -.02, gozAcik: .93 }))]
}), { itme: .05 });
// 39) "Elini hırkasının cebinden çıkarmadı." — cep, çıkan anahtar zinciri
sh(T('L26.end', .35), T('L28', -.1), 'mutfak', 'mutfakSabah', (t, u) => ({
  cam: [716, 1236, 4.6], o: sabahO(t), kes: 1290, dof: 0,
  ch: [Object.assign(sabahK('ANNE', t, { konus: false, el: { L: HK('ANNE', 585, 1300), R: HK('ANNE', 724, 1268) }, torsoEk: 0 }, bak('ANNE', 200, 1020, .7, KUT.ANNE)), {
    arac: (c) => { const kx = 704, ky = 1236; c.beginPath(); c.arc(kx + 6, ky - 4, 10, 0, 7); c.lineWidth = 3.2; c.strokeStyle = '#c9ccd2'; c.stroke(); rr(c, kx - 8, ky - 40, 24, 38, 8); fillStroke(c, '#1d1e23', EW() * .8); ell(c, kx + 4, ky - 26, 4, 4); c.fillStyle = '#c0392b'; c.fill(); const sw = Math.sin(t * 2.6) * 1.5; c.beginPath(); c.moveTo(kx + 6, ky + 4); c.lineTo(kx + 6 + sw, ky + 10); c.lineWidth = 2.6; c.strokeStyle = '#b9bcc4'; c.stroke(); } })]
}), { itme: .04, titre: .4 });
// 40) Defne: "Baba, bugün evden çıkma."
sh(T('L28', -.1), T('L28.end', .3), 'mutfak', 'mutfakSabah', (t, u) => ({
  cam: cinsKut('DEFNE', 3.4, 60, 10), o: sabahO(t), kes: 1290, dof: 3,
  ch: [sabahK('DEFNE', t, Object.assign({}, bak('DEFNE', 200, 1020, .95, KUT.DEFNE), { kasEgim: 1.1, kasL: 5, kasR: 5, gulus: -.1 }))]
}), { itme: .05 });
// 41) Cemal: "Çıkmayıp ne yapacağım, kuş mu sayacağım?"
sh(T('L28.end', .3), T('L30', -.1), 'mutfak', 'mutfakSabah', (t, u) => ({
  cam: cinsKut('BABA', 3.4, 90, 30), o: sabahO(t), kes: 1290, dof: 3,
  ch: [sabahK('BABA', t, Object.assign({}, bak('BABA', 430, 1030, .8, KUT.BABA), { gulus: .8, kasL: 2, kasR: 2, kasEgim: .3 }))]
}), { itme: .05 });
// 42) "O sırada pencereye kara bir kuş kondu."
const KARGA_KON = () => T('L30.k6', -.05);
sh(T('L30', -.1), T('L31', -.1), 'mutfak', 'mutfakSabah', (t, u) => {
  const uc = clamp((t - (KARGA_KON() - 1.0)) / 1.0), kon = t >= KARGA_KON();
  const px = lerp(1180, 612, easeOut(uc)), py = lerp(210, 590, easeIn(uc) * .5 + easeOut(uc) * .5) - Math.sin(uc * Math.PI) * 60;
  const dt = t - KARGA_KON(), bas = kon ? Math.sin(dt * 2.3) * .22 : 0, vur = kon && dt > 1.1 && dt < 1.9 ? Math.max(0, Math.sin((dt - 1.1) * 16)) : 0;
  return {
    cam: [610, 450, 2.5], o: sabahO(t), kes: 1290, dof: 0, ch: [],
    on: (c) => { if (uc > 0) karga(c, px, kon ? 590 : py, t, kon ? { durum: 'kon', basEgim: bas, vur } : { durum: 'uc' }, 1.0); }
  };
}, { itme: .04, titre: .4 });
// 43) Cemal: "Bu da mı fincanda vardı?"
sh(T('L31', -.1), T('L32', -.1), 'mutfak', 'mutfakSabah', (t, u) => ({
  cam: cinsKut('BABA', 3.5, 90, 30), o: sabahO(t), kes: 1290, dof: 3,
  ch: [sabahK('BABA', t, Object.assign({}, bak('BABA', 612, 590, .9, KUT.BABA), IF(t, [T('L31', -.1), 'sasir'], [T('L31.end'), 'korku'])))]
}), { itme: .06 });
// 44) "Ben o sırada rafta ters" — Defne rafa bakar
sh(T('L32', -.1), T('L32.p1', -.05), 'mutfak', 'mutfakSabah', (t, u) => ({
  cam: [380, 1120, 2.3], o: sabahO(t), kes: 1290, dof: 0,
  ch: [sabahK('DEFNE', t, Object.assign({ konus: false }, bak('DEFNE', 432, 1270, .95, KUT.DEFNE), { gulus: -.05, kasEgim: .5, kasL: 2, kasR: 2 }))]
}), { itme: .06 });
// 45) "duran fincanı kaldırdım." — fincan raftan kalkar ve dönüp doğrulur
const LIFT = () => T('L32.p1', .25);
sh(T('L32.p1', -.05), T('L33', -.1), 'mutfak', 'mutfakSabah', (t, u) => {
  const g = easeIO(clamp((t - LIFT()) / 1.0)), hx = lerp(440, 436, g), hy = lerp(1292, 1190, g);
  const ch = sabahK('DEFNE', t, Object.assign({ konus: false, el: { L: HK('DEFNE', 262, 1306), R: HK('DEFNE', hx, hy) } }, bak('DEFNE', 432, 1250, .7, KUT.DEFNE), { gulus: -.05 }));
  ch.arac = (c) => { if (g > 0) fincanElde(c, hx, hy + 10, lerp(Math.PI, 0, g), .84, 'telve', t); };
  return { cam: [432, 1235, 3.6], o: sabahO(t, { fincanRaf: g <= 0 }), kes: 1290, dof: 0, ch: [ch] };
}, { itme: .05 });
// 46) "Üç kere yıkanmıştı." — fincan Defne'nin elinde
sh(T('L33', -.1), T('L33.p1', -.05), 'mutfak', 'mutfakSabah', (t, u) => {
  const ch = sabahK('DEFNE', t, Object.assign({ konus: false, el: { L: HK('DEFNE', 385, 1250), R: HK('DEFNE', 436, 1190) } }, bak('DEFNE', 432, 1215, 1, KUT.DEFNE), { gulus: -.1, kasEgim: .6, kasL: 2, kasR: 2 }));
  ch.arac = (c) => fincanElde(c, 436, 1200, .1 + Math.sin(t * 1.4) * .05, .84, 'telve', t);
  return { cam: cinsKut('DEFNE', 3.1, 150, 10), o: sabahO(t, { fincanRaf: false }), kes: 1290, dof: 2, ch: [ch] };
}, { itme: .05 });
// 47) "Ama içinde yine telve vardı." → "Bir yol. Bir anahtar. Bir kuş. Ve elinde kürek tutan bir kız."
sh(T('L33.p1', -.05), T('L35', -.35), 'mutfak', 'mutfakSabah', (t, u) => {
  const z = clamp((t - T('L34.p3', -.1)) / 2.6);
  return {
    cam: [540, 960, 1], ch: [], titre: 0, tam: (c, tt) => fincanIci(c, tt, {
      yol: clamp((tt - T('L34.p0', .05)) / .7), anahtar: clamp((tt - T('L34.p1', .0)) / .8), kus: clamp((tt - T('L34.p2', .0)) / .6),
      kiz: clamp((tt - T('L34.p3', .25)) / 1.9), zoom: lerp(1, 1.0, 0) + smooth(z) * .55, cx: smooth(z) * -40, cy: smooth(z) * 60, kapat: smooth(z)
    })
  };
}, { itme: 0 });
// 48) Nermin'in sesi: "Defne." — Defne donar
sh(T('L35', -.35), T('L35.p1', .15), 'mutfak', 'mutfakSabah', (t, u) => {
  const ch = sabahK('DEFNE', t, Object.assign({ konus: false, el: { L: HK('DEFNE', 385, 1250), R: HK('DEFNE', 436, 1190) } }, bak('DEFNE', 650, 1030, 1, KUT.DEFNE), EX.korku, { gozAcik: 1.15 }));
  ch.arac = (c) => fincanElde(c, 436, 1200, .1, .84, 'telve', t);
  return { cam: cinsKut('DEFNE', 3.3, 120, 10), o: sabahO(t, { fincanRaf: false }), kes: 1290, dof: 3, ch: [ch] };
}, { itme: .07 });
// 49) iki kişilik plan: arkasında Nermin duruyor
sh(T('L35.p1', .15), T('L35.p2', -.05), 'mutfak', 'mutfakSabah', (t, u) => {
  const ch = sabahK('DEFNE', t, Object.assign({ konus: false, el: { L: HK('DEFNE', 385, 1250), R: HK('DEFNE', 436, 1190) } }, bak('DEFNE', 650, 1030, 1, KUT.DEFNE), EX.korku));
  ch.arac = (c) => fincanElde(c, 436, 1200, .1, .84, 'telve', t);
  return { cam: [500, 1050, 1.55], o: sabahO(t, { fincanRaf: false }), kes: 1290, dof: 0, ch: [ch, sabahK('ANNE', t, Object.assign({ el: { L: HK('ANNE', 585, 1300), R: HK('ANNE', 722, 1262) } }, bak('ANNE', 330, 1030, .9, KUT.ANNE), { gulus: .06 }))] };
}, { itme: .06 });
// 50) Nermin: "Bu sefer seninkine bakacağım." — sakin, ürkütücü
sh(T('L35.p2', -.05), Z.hikaye_son, 'mutfak', 'mutfakSabah', (t, u) => ({
  cam: cinsKut('ANNE', 3.2, 100, -22), o: sabahO(t, { fincanRaf: false }), kes: 1290, dof: 3,
  ch: [sabahK('ANNE', t, Object.assign({ el: { L: HK('ANNE', 585, 1300), R: HK('ANNE', 722, 1262) } }, bak('ANNE', 330, 1030, 1, KUT.ANNE), { gulus: .22, kasL: 0, kasR: 0, gozAcik: .96 }))]
}), { itme: .08, titre: .3 });

// ---------- çekim bulucu ----------
// planlar bitişik olsun: boşluk kalırsa önceki plan sonrakinin başına kadar uzar (sert kesme)
SH.sort((x, y) => x.a - y.a); for (let i = 0; i < SH.length - 1; i++) if (SH[i + 1].a > SH[i].b) SH[i].b = SH[i + 1].a;
function cekimBul(t) { for (const s of SH) if (t >= s.a && t < s.b) return s; return SH[SH.length - 1]; }
