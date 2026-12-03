// Çekim listesi — 2. yarı: mutfak, Ela'nın odası, sabah ve telefon kaydı.

// ================= SAHNE 3: mutfak =================
const KUT = { ALPER: [300, 1095, .8], SEVIL: [655, 1095, .8] };
const mutfakO = (t, e = {}) => Object.assign({ zaman: 'aksam', su: t < T('L26.k1') ? 1 : 0 }, e);
const HK = (kim, X, Y) => YH(kim, X, Y, KUT[kim]);
const kutDinlen = (kim, L, R) => ({ L: HK(kim, L[0], L[1]), R: HK(kim, R[0], R[1]) });
const yikama = t => { const a = t * 2.4; return [Math.cos(a) * 22, Math.sin(a) * 9]; };
function sevilLavabo(t, e = {}) {                                  // musluk açıkken bulaşık yıkıyor; 'Bırak, Alper'de musluğu kapatır
  const kapa = clamp((t - T('L26.k1', -.5)) / .6), yk = yikama(t);
  const L = lerp2([610 + yk[0], 1345 + yk[1]], [620, 1340], kapa), R = lerp2([715 - yk[0], 1346 - yk[1]], [692, 1282], easeIO(kapa));
  const o = Object.assign({ el: { L: HK('SEVIL', L[0], L[1]), R: HK('SEVIL', R[0], R[1]) } }, e);
  return K('SEVIL', t, o, KUT.SEVIL);
}
function alperTabak(t, e = {}) {                                   // sağ eliyle bir tabağı kaldırıp gösterir
  const g = easeIO(clamp((t - T('L23', -.4)) / .8)) * (1 - easeIO(clamp((t - T('L25.end', .5)) / .7)));
  const P = lerp2([430, 1332], [405, 1160], g), ch = K('ALPER', t, Object.assign({ el: { L: HK('ALPER', 360, 1335), R: HK('ALPER', P[0] - 30, P[1] + 8) } }, e), KUT.ALPER);
  ch.arac = (c) => tabakEl(c, P[0], P[1] - 6, -.05 * g, 1);
  return ch;
}
const tabakYigini = (c) => { tabakEl(c, 470, 1348, 0, 3); };
// 23) iki kişilik plan: "Sevil, dört tabağın dördü de bomboş."
sh(T('L22.end', .95), T('L23.k3', -.1), 'mutfak', 'mutfak', (t, u) => ({
  cam: [470, 1040, 1.5], o: mutfakO(t), kes: 1290, on: tabakYigini, dof: 0,
  ch: [alperTabak(t, Object.assign(bak('ALPER', 655, 1000, .85, KUT.ALPER), { gulus: -.1, kasEgim: .5, kasL: 3, kasR: 3 })), sevilLavabo(t, Object.assign({ gulus: .1 }, bak('SEVIL', 660, 1340, .8, KUT.SEVIL)))]
}), { fi: .6, itme: .06 });
sh(T('L23.k3', -.1), T('L24', -.15), 'mutfak', 'mutfak', (t, u) => ({
  cam: [300, 1020, 2.6], o: mutfakO(t), kes: 1290, on: tabakYigini, dof: 2,
  ch: [alperTabak(t, Object.assign(bak('ALPER', 655, 1000, .85, KUT.ALPER), { gulus: -.2, kasEgim: .6, kasL: 3, kasR: 3 }))]
}), { itme: .05 });
// 24) Sevil: "Ela yemiştir, ne bileyim."
sh(T('L24', -.15), T('L24.end', .3), 'mutfak', 'mutfak', (t, u) => ({
  cam: [640, 1000, 3.2], o: mutfakO(t), kes: 1290, dof: 3,
  ch: [sevilLavabo(t, Object.assign({ gulus: .35, kasL: 1, kasR: 1 }, bak('SEVIL', 640, 1330, .9, KUT.SEVIL), { yaw: -.2 }))]
}), { itme: .05 });
// 25) Alper: "Ela kendi tabağını bile bitiremiyor."
sh(T('L24.end', .3), T('L25.end', .45), 'mutfak', 'mutfak', (t, u) => ({
  cam: [310, 1005, 3.3], o: mutfakO(t), kes: 1290, on: tabakYigini, dof: 3,
  ch: [alperTabak(t, Object.assign(bak('ALPER', 655, 1000, .9, KUT.ALPER), { gulus: -.25, kasEgim: .8, kasL: 4, kasR: 4 }))]
}), { itme: .05 });
// 26) Sevil: "Bırak, Alper. Yarın yine dört koyacağım." (musluğu kapatır)
sh(T('L25.end', .45), T('L26.end', .55), 'mutfak', 'mutfak', (t, u) => ({
  cam: [690, 1030, 2.7], o: mutfakO(t), kes: 1290, dof: 2.5,
  ch: [sevilLavabo(t, Object.assign({ kes: 1290 }, bak('SEVIL', 300, 1020, .5, KUT.SEVIL), IF(t, [T('L26', -.1), 'soguk'], [T('L26.k2'), 'sert'])))]
}), { itme: .05 });
// 27) Alper iç ses: "Sevil'in annesi öleli üç ay oldu." + buzdolabındaki fotoğraf
sh(T('L26.end', .55), T('L27.k1', -.1), 'mutfak', 'mutfak', (t, u) => ({
  cam: [310, 1010, 3.5], o: mutfakO(t), kes: 1290, on: tabakYigini, dof: 3,
  ch: [alperTabak(t, Object.assign({ konus: false }, bak('ALPER', 655, 1000, .6, KUT.ALPER), { gulus: -.1, kasEgim: .6, kasL: 3, kasR: 3 }))]
}), { itme: .05 });
sh(T('L27.k1', -.1), T('L27.k5', -.15), 'mutfak', 'mutfak', (t, u) => ({
  cam: [958, 340, 3.3], o: mutfakO(t), ch: [], dof: 0
}), { itme: .06 });
sh(T('L27.k5', -.15), T('L28', -.1), 'mutfak', 'mutfak', (t, u) => ({
  cam: [310, 1010, 3.6], o: mutfakO(t), kes: 1290, on: tabakYigini, dof: 3,
  ch: [alperTabak(t, Object.assign({ konus: false }, bak('ALPER', 655, 1000, .5, KUT.ALPER), { gulus: -.35, kasEgim: .9, kasL: 4, kasR: 4 }))]
}), { itme: .05 });
// 28) "Ama karım bana bakmıyor bile."
sh(T('L28', -.1), T('L28.k4', -.1), 'mutfak', 'mutfak', (t, u) => ({
  cam: [560, 1040, 2.0], o: mutfakO(t), kes: 1290, on: tabakYigini, dof: 1.5,
  ch: [alperTabak(t, Object.assign({ konus: false }, bak('ALPER', 655, 1000, .8, KUT.ALPER), { gulus: -.3, kasEgim: .7, kasL: 3, kasR: 3 })), sevilLavabo(t, Object.assign({ gulus: -.05 }, bak('SEVIL', 660, 1345, .9, KUT.SEVIL), { yaw: -.35 }))]
}), { itme: .05 });
// "Yüzünden okuyorum: Korkuyor."
sh(T('L28.k4', -.1), T('L29', -.15), 'mutfak', 'mutfak', (t, u) => ({
  cam: [662, 990, 3.9], o: mutfakO(t), kes: 1290, dof: 3.5,
  ch: [sevilLavabo(t, Object.assign({ kes: 1290 }, bak('SEVIL', 640, 1345, .6, KUT.SEVIL), IF(t, [T('L28.k4'), 'bos'], [T('L28.k6'), 'korku'], [T('L28.end'), { kasEgim: 1.5, kasL: 8, kasR: 8, gozAcik: 1.25, gulus: -.6, yas: .4 }])))]
}), { itme: .07 });
// 29) "Bu gece bunu çözeceğim."
sh(T('L29', -.15), T('L29.end', .45), 'mutfak', 'mutfak', (t, u) => ({
  cam: [310, 1005, 3.7], o: mutfakO(t), kes: 1290, on: tabakYigini, dof: 3,
  ch: [alperTabak(t, Object.assign({ konus: false }, bak('ALPER', 120, 1100, .9, KUT.ALPER), IF(t, [T('L29', -.1), 'endise'], [T('L29.k2'), 'sert'])))]
}), { itme: .06 });
// geceleyin boş yemek odası — kamera cihazı
sh(T('L29.end', .45), T('L30', -.3), 'yemek', 'yemekGece', (t, u) => ({
  cam: [190, 905, 3.4], o: yemekO(t, { zaman: 'gece', lamba: false, tabak: [null, null, null, null], buhar: [0, 0, 0, 0], sandalye4: .55 }), ch: [], dof: 0,
  on: (c) => kameraCihaz(c, 135, 786, t, true), titre: 0
}), { itme: .05, fi: .3, fo: .55 });

// ================= SAHNE 4: Ela'nın odası =================
const YER_ELA = [330, 1238, .95], YER_ALP = [780, 1010, .9];
const odaAkAkd = (t, e = {}) => Object.assign({ zaman: 'gece', kapi: 1, lambaAcik: true, saat: '21:30' }, e);
const ELA_YATAK = (t, e = {}) => K('ELA', t, Object.assign({ kiyafet: 'gece', gulus: .25 }, e), YER_ELA);
const ALP_YAN = (t, e = {}) => { const ch = K('ALPER', t, Object.assign({ torsoEk: 60, el: { L: YH('ALPER', 700, 1300, YER_ALP), R: YH('ALPER', 560 + Math.sin(t * 1.5) * 12, 1250, YER_ALP) } }, e), YER_ALP); ch.kes = undefined; return ch; };
sh(T('L30', -.3), T('L30.k3', .2), 'oda', 'odaAkşam', (t, u) => ({
  cam: [560, 1080, 1.5], o: odaAkAkd(t), ch: [ELA_YATAK(t, Object.assign({ gulus: .25 }, bak('ELA', 780, 930, .8, YER_ELA))), ALP_YAN(t, Object.assign({ gulus: .55 }, bak('ALPER', 330, 1150, .85, YER_ALP)))]
}), { fi: .6, itme: .06 });
sh(T('L30.k3', .2), T('L31', -.15), 'oda', 'odaAkşam', (t, u) => ({
  cam: [330, 1090, 3.0], o: odaAkAkd(t), dof: 3, ch: [ELA_YATAK(t, Object.assign({ gulus: .3 }, bak('ELA', 780, 930, .9, YER_ELA)))]
}), { itme: .05 });
// 25) Alper: "Annen sadece yorgun, o kadar."
sh(T('L31', -.15), T('L31.end', .45), 'oda', 'odaAkşam', (t, u) => ({
  cam: [775, 905, 3.1], o: odaAkAkd(t), dof: 3, ch: [ALP_YAN(t, Object.assign({ gulus: .55, kasL: 2, kasR: 2 }, bak('ALPER', 330, 1150, .8, YER_ALP)))]
}), { itme: .05 });
// 26) Ela iç ses "Babam yalan söylerken hep sol kaşı kalkardı." (Ela'nın gözünden Alper)
sh(T('L31.end', .45), T('L33', -.1), 'oda', 'odaAkşam', (t, u) => ({
  cam: [772, 890, 3.9], o: odaAkAkd(t), dof: 3, ch: [ALP_YAN(t, Object.assign({ konus: false, gulus: .3 }, { bakis: [0, .1], yaw: 0, pitch: 0 }))]
}), { itme: .07 });
// 27) "O gece de kalktı." — sol kaşı (ekranda sağ kaş) yükselir
sh(T('L33', -.1), T('L33.end', .9), 'oda', 'odaAkşam', (t, u) => ({
  cam: [775, 880, 5.0], o: odaAkAkd(t), dof: 3,
  ch: [ALP_YAN(t, Object.assign({ konus: false, gulus: .22 }, { bakis: [0, .1], yaw: 0, pitch: 0 }, { kasR: lerp(0, 9, smooth((t - T('L33.k3', -.35)) / .35)), kasL: lerp(0, -1, smooth((t - T('L33.k3', -.35)) / .35)) }))]
}), { itme: .06, fo: .6 });
// 28) 03:12 — Ela uyanır (karanlık oda)
const odaGeceO = (t, e = {}) => Object.assign({ zaman: 'gece', kapi: .22, lambaAcik: false, saat: '03:12' }, e);
sh(T('L33.end', .9), T('L34.k2', .2), 'oda', 'odaGece', (t, u) => ({
  cam: [330, 1100, 3.4], o: odaGeceO(t), dof: 3,
  ch: [ELA_YATAK(t, Object.assign({ konus: false, gulus: -.1, gozAcik: lerp(.04, 1, smooth((t - T('L34', -.2)) / .45)) }, bak('ELA', 780, 950, .7, YER_ELA), { kasEgim: .7, kasL: 3, kasR: 3 }))]
}), { fi: .55, itme: .05 });
sh(T('L34.k2', .2), T('L34.k3', .12), 'oda', 'odaGece', (t, u) => ({
  cam: [1020, 1070, 5.0], o: odaGeceO(t), dof: 0, ch: [], titre: .3
}), { itme: .03 });
sh(T('L34.k3', .12), T('L35', -.2), 'oda', 'odaGece', (t, u) => ({
  cam: [335, 1100, 3.7], o: odaGeceO(t), dof: 3,
  ch: [ELA_YATAK(t, Object.assign({ konus: false, gulus: -.2 }, bak('ELA', 900, 900, 1, YER_ELA), EX.korku, { gozAcik: 1.1, kasL: 6, kasR: 6 }))]
}), { itme: .07 });
// 29) Kapı aralığı: koridordan ses
sh(T('L35', -.2), T('L35.end', 1.1), 'oda', 'odaGece', (t, u) => ({
  cam: [945, 760, 2.2], o: odaGeceO(t, { kapi: lerp(.5, .66, smooth(u)) }), dof: 0, ch: [],
  sonra: (c) => {                                                // koridor ışığında geçen gölge
    const g = (t - T('L35', 1.15)) / .75; if (g <= 0 || g >= 1) return; const kw = lerp(250, 60, lerp(.5, .66, smooth(u))), x0 = 800 + kw;
    c.save(); c.beginPath(); c.rect(x0, 322, 1080 - x0, 876); c.clip(); const x = lerp(1150, x0 - 40, easeIO(g));
    const gr = c.createLinearGradient(x - 55, 0, x + 55, 0); gr.addColorStop(0, 'rgba(12,7,14,0)'); gr.addColorStop(.3, 'rgba(12,7,14,.9)'); gr.addColorStop(.7, 'rgba(12,7,14,.9)'); gr.addColorStop(1, 'rgba(12,7,14,0)');
    c.fillStyle = gr; c.fillRect(x - 55, 322, 110, 876); ell(c, x, 600, 46, 58); c.fillStyle = 'rgba(12,7,14,.88)'; c.fill(); c.restore();
  }
}), { itme: .09, fo: .6 });

// ================= SAHNE 5: sabah + kayıt =================
const sabahO = (t, e = {}) => Object.assign({ zaman: 'sabah', lamba: false, tabak: [null, null, null, 0], buhar: [0, 0, 0, 0], sandalye4: .8, saat: [7, 42], bardak: true }, e);
const telefonEl = (kim, t) => ({ L: YH(kim, 150, 1245), R: YH(kim, 235, 1230) });
function alperTelefon(t, e = {}) {
  const ch = K('ALPER', t, Object.assign({ el: telefonEl('ALPER', t), kiyafet: 'gunduz' }, e));
  ch.arac = (c) => {
    const [px, py] = [192, 1240]; c.save(); c.translate(px, py); c.rotate(-.04);
    rr(c, -34, -64, 68, 128, 12); fillStroke(c, '#202228', EW() * 1); rr(c, -26, -56, 22, 22, 6); c.fillStyle = '#2f323a'; c.fill(); ell(c, -15, -45, 6, 6); c.fillStyle = '#0c0d10'; c.fill(); c.restore();
  };
  return ch;
}
const ekranIsik = (kim, t) => (c) => { const [hx, hy] = kafaMerkez(kim); parilti(c, hx, hy + 30, 190, '#a8c0ff', .30 + Math.sin(t * 9) * .02); };
sh(T('L35.end', 1.1), T('L36', -.35), 'yemek', 'sabah', (t, u) => ({
  cam: [450, 1060, 1.35], o: sabahO(t), ch: [alperTelefon(t, Object.assign({ gulus: -.2, konus: false }, bak('ALPER', 192, 1245, .9), { kasL: 2, kasR: 2 }))], titre: 1
}), { fi: 1.1, itme: .07 });
sh(T('L36', -.35), T('L36.end', .45), 'yemek', 'sabah', (t, u) => ({
  cam: CU('ALPER', 3.5, 30, 10), dof: 3, o: sabahO(t),
  ch: [alperTelefon(t, Object.assign({}, bak('ALPER', 192, 1245, .95), IF(t, [T('L36'), 'endise'], [T('L36.end'), 'sert'])))],
  on: ekranIsik('ALPER', t)
}), { itme: .06 });

// ---- telefon: güvenlik kaydı ----
function videoIc(v, w, h, t, mod) {
  const z = w / 1080, eski = CAM_Z; CAM_Z = z;
  v.save(); v.fillStyle = '#000'; v.fillRect(0, 0, w, h); v.translate(w / 2, h / 2); v.scale(z, z); v.translate(-540, -1020);
  const canli = mod === 'canli', tb = canli ? [null, null, 0, .55] : [.9, .85, .5, null];
  const cat = canli ? { x: 1010, y: 1345 - catalHalVideo(t) * 120 - 10, rot: lerp(-1.1, -.25, catalHalVideo(t)) } : null;
  const o = yemekO(t, { zaman: 'gece', lamba: false, tabak: tb, buhar: [0, 0, 0, 0], sandalye4: canli ? .85 : 0, cat, bardak: false, saat: [3, 12] });
  MEKAN.yemek.far(v, t, o); MEKAN.yemek.mid(v, t, o);
  if (canli) {
    const ch = K('SEVIL', t, Object.assign({ kiyafet: 'gece', el: { L: YH('SEVIL', 600, KAMERA_BAS + 40), R: YH('SEVIL', 700, KAMERA_BAS + 40) }, kes: 1290 }, bak('SEVIL', 905, 1250, .95), IF(t, [T('L37', -2), 'bos'], [T('L37'), { gulus: .35, kasEgim: .7, kasL: 3, kasR: 3 }])));
    karakterCiz(v, 'SEVIL', ch.x, ch.y, ch.s, ch.st, 1290);
  } else for (const ch of masa3(t, {})) karakterCiz(v, ch.k, ch.x, ch.y, ch.s, ch.st, 1290);
  MEKAN.yemek.near(v, t, o);
  v.restore(); CAM_Z = eski;
}
const catalHalVideo = t => clamp(easeOut((t - T('L37', -1.5)) / 1.2));
function videoCiz(c, w, h, t, kare, tp0, tp1) {
  const mod = t < tp0 ? 'aksam' : t < tp1 ? 'aksam' : 'canli';
  geceKamera(c, w, h, t, kare, (v) => videoIc(v, w, h, mod === 'aksam' ? 22 : t, mod));
  c.save(); c.font = '600 26px "JetBrains Mono", monospace'; c.fillStyle = 'rgba(190,255,200,.92)'; c.fillText('KAM 1  SALON', 28, 54); const a = (kare % 30) < 18 ? 1 : .2; c.globalAlpha = a; ell(c, w - 120, 46, 8, 8); c.fillStyle = '#ff4a3b'; c.fill(); c.globalAlpha = 1; c.fillStyle = 'rgba(190,255,200,.92)'; c.fillText('REC', w - 100, 54); c.restore();
  if (t >= tp0 && t < tp1) {                                          // ileri sarma bozulması
    c.save(); const r = rng(kare * 17 + 3); for (let i = 0; i < 6; i++) { c.fillStyle = `rgba(210,255,225,${.12 + r() * .18})`; c.fillRect(0, r() * h, w, 3 + r() * 16); } c.restore();
  }
}
sh(T('L36.end', .45), T('L38', -.1), 'yemek', 'sabah', (t, u) => ({
  cam: [540, 960, 1], o: sabahO(t), ch: [], tam: (c, tt) => telefonEkrani(c, tt, Math.round(tt * FPS), videoCiz), titre: 0
}), { itme: 0, fo: .08 });
// 33) "Sevil... sen kiminle konuşuyorsun?"
sh(T('L38', -.1), T('L38.k3', .35), 'yemek', 'sabah', (t, u) => ({
  cam: CU('ALPER', 3.6, 30, 10), dof: 3, o: sabahO(t),
  ch: [alperTelefon(t, Object.assign({}, bak('ALPER', 192, 1245, .7), IF(t, [T('L38'), 'endise'], [T('L38.k1'), 'korku'])))],
  on: ekranIsik('ALPER', t)
}), { itme: .06 });
// 34) Geri çekilme: dördüncü sandalyede gölge
sh(T('L38.k3', .35), Z.hikaye_son, 'yemek', 'sabah', (t, u) => ({
  cam: [540, 1020, 1.06], o: sabahO(t, { sandalye4: .8 }),
  ch: [alperTelefon(t, Object.assign({ konus: false }, bak('ALPER', 905, 1230, .7), EX.korku))],
  on: (c) => sandalyeSilueti(c, 'ELA', t, smooth((t - T('L38.k3', .75)) / .5)), titre: .6
}), { itme: .03 });

// ---------- çekim bulucu ----------
function cekimBul(t) { for (const s of SH) if (t >= s.a && t < s.b) return s; return SH[SH.length - 1]; }
