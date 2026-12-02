/* MERDİVENDEKİ YAĞ — 1. Bölüm: çekim listesi
   Zamanlar veri/zaman.js'ten (replik başlangıç/bitişleri) gelir; çekimler repliklere göre kesilir.
   Her çekim: { t0, ciz(ctx, t, lt, sure), giris?, cikis?, kart? }  — bitişi bir sonraki çekimin başıdır. */
'use strict';
const ZM = window.ZAMAN;
const zb = (id, o = 0) => ZM[id].bas + o;
const zs = (id, o = 0) => ZM[id].son + o;
const CEKIMLER = [];
function cek(t0, ciz, ek = {}) { CEKIMLER.push({ t0, ciz, ...ek }); }

// Kamera: konum + bakılan nokta (+ odak uzaklığı)
function kam(x, y, z, hx, hy, hz, f = 1500) {
  const dx = hx - x, dz = hz - z, dy = hy - y;
  return new Kam3B({ x, y, z, yaw: Math.atan2(dx, dz), pitch: -Math.atan2(dy, Math.hypot(dx, dz)), f });
}
// İki kamera arasında yumuşak geçiş (kaydırma/yaklaşma)
function kamGec(a, b, k) { return kam(lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k), lerp(a[3], b[3], k), lerp(a[4], b[4], k), lerp(a[5], b[5], k), lerp(a[6] || 1500, b[6] || 1500, k)); }
// Yürüyüş: yol boyunca konum + adım fazı
function yuru(t, t0, t1, yol, adim = 0.62, e = sio) {
  const k = e(clamp((t - t0) / (t1 - t0)));
  let L = 0; const seg = []; for (let i = 0; i < yol.length - 1; i++) { const l = Math.hypot(yol[i + 1][0] - yol[i][0], yol[i + 1][1] - yol[i][1]); seg.push(l); L += l; }
  let d = k * L, i = 0; while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
  const a = yol[i], b = yol[i + 1], kk = seg[i] ? clamp(d / seg[i]) : 0;
  const x = lerp(a[0], b[0], kk), z = lerp(a[1], b[1], kk);
  const hareket = t > t0 && t < t1 ? 1 : 0;
  const yy = hareket * clamp(Math.min((t - t0) / 0.25, (t1 - t) / 0.25));
  return { x, z, yon: Math.atan2(b[0] - a[0], b[1] - a[1]), yuru: yy, faz: k * L / adim * Math.PI, adimX: 4 };
}
const ac = (t, keys, e) => anim(t, keys, e);
const IF = (t, keys) => { // ifade anahtarları: [[t, 'ad'], ...] → karışık ifade
  if (t <= keys[0][0]) return IFADE[keys[0][1]];
  for (let i = 0; i < keys.length - 1; i++) if (t < keys[i + 1][0]) { const k = sio(clamp((t - keys[i + 1][0] + 0.35) / 0.35)); return ifadeKaris(keys[i][1], keys[i + 1][1], k); }
  return IFADE[keys[keys.length - 1][1]];
};

/* ============================ SAHNE 1: HOL, GECE ============================ */
// Kişilerin temel konumları
const P = {
  zeyYer: { x: -2.38, z: 3.9 },                 // merdiven dibinde yerde
  sanSah: { x: 1.92, z: 3.55 }, sevSah: { x: 2.42, z: 3.7 },
};
function zeyYerde(t, o = {}) {
  return { ad: 'ZEYNEP', mekan: 'hol', x: P.zeyYer.x, z: P.zeyYer.z, y: 0, yon: Math.PI + 0.35, otur: 1, oturY: 12, egim: -0.08, govdeEgim: -0.2,
    eller: { sol: { x: -24, y: 52 }, sag: { x: 9, y: 40, on: true } }, ifade: 'aci', ...o };
}
function saniyeSah(t, o = {}) {
  return { ad: 'SANIYE', mekan: 'hol', x: P.sanSah.x, z: P.sanSah.z, y: HOL.kat, yon: -2.45, ifade: 'sert',
    eller: { sol: { x: -15, y: 35, tip: 'yumruk' }, sag: { x: 15, y: 35, tip: 'yumruk' } }, ...o };
}
function sevdaSah(t, o = {}) { return { ad: 'SEVDA', mekan: 'hol', x: P.sevSah.x, z: P.sevSah.z, y: HOL.kat, yon: -2.6, ifade: 'gulumse', ...o }; }

// S01 — siyah ekran, düşüş sesleri; iki kısa merdiven flaşı
cek(0, (ctx, t, lt) => {
  const fl = (a, b) => lt > a && lt < b;
  if (fl(0.18, 0.34) || fl(0.62, 0.78)) {
    const K = kam(-0.6, 1.5, 1.8, 0.6, 1.2, 5, 1100);
    holCek(ctx, K, t, { k2: { x: W / 2, y: H / 2, z: 1.3, r: lt < 0.5 ? 0.45 : -0.6 }, blur: 6, karakterler: [] });
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(0, 0, W, H);
  }
});

// S02 — Zeynep yerde, gözlerini açar (L01)
cek(zs('B00'), (ctx, t, lt, sure) => {
  const K = kam(-2.0, 0.72, 2.7, -2.38, 0.6, 3.9, 1500);
  const D = zeyYerde(t, { kirpZorla: 1 - sio(clamp((lt - 0.5) / 1.1)), bakY: 0.15, egim: ac(lt, [[0, -0.2], [1.6, -0.08]]), mikro: 0.6 });
  holCek(ctx, K, t, { k2: { x: W / 2, y: H * 0.5, z: lerp(1.0, 1.08, sio(clamp(lt / sure))) }, karakterler: [D] });
});

// S03 — merdivenin tepesindeki kapı yavaşça kapanır (L02)
cek(zb('L02', -0.2), (ctx, t, lt, sure) => {
  const K = kam(0.35, 3.15, 1.7, 2.05, 3.85, 5.2, 1500);
  holCek(ctx, K, t, { ustKapiAci: lerp(0.5, 0.0, sio(clamp(lt / (sure * 0.9)))), k2: { x: W / 2, y: H / 2, z: lerp(1.0, 1.06, lt / sure) }, karakterler: [] });
});

// S04 — geniş plan: Nehir koşarak gelir (L03)
cek(zb('L03', -0.25), (ctx, t, lt, sure) => {
  const K = kam(0.0, 1.5, -3.0, -0.25, 1.75, 4.5, 1450);
  const y = yuru(t, zb('L03', -0.25), zb('L03', 1.9), [[2.4, 1.85], [0.4, 3.0], [-1.6, 3.75]], 0.5);
  const N = { ad: 'NEHIR', mekan: 'hol', ...y, ifade: 'korkmus', gozyasi: 0.6, yasAkis: 0.6, kizar: 0.5 };
  const Z = zeyYerde(t, { bas: 0.6 });
  holCek(ctx, K, t, { k2: { x: W / 2, y: H * 0.5, z: lerp(1.0, 1.06, sio(lt / sure)) }, karakterler: [Z, N] });
});

// S05 — Zeynep ve Nehir yakın (L04)
cek(zb('L04', -0.15), (ctx, t, lt, sure) => {
  const K = kam(-1.85, 0.8, 2.5, -2.1, 0.52, 3.9, 1500);
  const Z = zeyYerde(t, { bas: 0.35, eller: { sol: { x: -15, y: 34 }, sag: { x: 26, y: 12, on: true } } });
  const N = { ad: 'NEHIR', mekan: 'hol', x: -1.92, z: 3.72, yon: -2.4, bas: -0.25, otur: 1, oturY: 20, ifade: 'korkmus', gozyasi: 0.7, yasAkis: 0.7, kizar: 0.55, eller: { sol: { x: -16, y: 14, on: true }, sag: { x: 8, y: 22 } } };
  holCek(ctx, K, t, { k2: { x: W / 2, y: H * 0.5, z: lerp(1.0, 1.04, lt / sure) }, karakterler: [Z, N] });
});

// S06 — merdivenin tepesinde kaynana (alt açı) (L05)
cek(zb('L05', -0.25), (ctx, t, lt, sure) => {
  const K = kam(-0.2, 1.3, 1.6, 1.92, 4.25, 3.55, 1900);
  const S = saniyeSah(t, { ifade: IF(lt, [[0, 'ofkeli']]), eller: { sol: { x: -19, y: 36, tip: 'yumruk' }, sag: { x: 19, y: 36, tip: 'yumruk' } } });
  holCek(ctx, K, t, { k2: { x: W / 2, y: H * 0.5, z: lerp(1.0, 1.1, sio(lt / sure)) }, karakterler: [S, zeyYerde(t)] });
});
// S07 — Zeynep yukarı bakar (L06)
cek(zb('L06', -0.2), (ctx, t, lt, sure) => {
  const K = kam(-2.02, 0.82, 2.75, -2.38, 0.66, 3.9, 1500);
  holCek(ctx, K, t, { k2: { x: W / 2, y: H * 0.47, z: 1.08 }, karakterler: [zeyYerde(t, { bakY: -0.75, bakX: 0.5, nod: -0.12, bas: -0.2, gozyasi: 0.35 })] });
});
// S08 — kaynana yakın (alttan) (L07)
cek(zb('L07', -0.15), (ctx, t, lt, sure) => {
  const K = kam(1.35, 3.6, 2.35, 1.92, 4.42, 3.55, 1500);
  holCek(ctx, K, t, { k2: { x: W / 2, y: H * 0.47, z: lerp(1.0, 1.05, lt / sure) }, karakterler: [saniyeSah(t, { ifade: 'igrenmis', bakY: 0.6, bakX: -0.3, nod: 0.1 })] });
});
// S09 — Sevda kapıdan çıkar, annesinin koluna dokunur (L08)
function sevdaGelir(t) {
  const y = yuru(t, zb('L08', -0.3), zb('L08', 1.1), [[2.1, 4.95], [2.42, 3.75]], 0.55);
  const k = clamp((t - zb('L08', 1.0)) / 0.5);
  return sevdaSah(t, { ...y, yon: y.yuru > 0 ? y.yon : lerp(-2.3, -2.75, k), ifade: 'gulumse', eller: k > 0 ? { sol: { x: lerp(-17, -27, sio(k)), y: lerp(60, 28, sio(k)) } } : undefined });
}
cek(zb('L08', -0.3), (ctx, t, lt, sure) => {
  const K = kam(0.3, 2.35, 0.9, 2.12, 4.25, 3.62, 1500);
  holCek(ctx, K, t, { k2: { x: W / 2, y: H * 0.5, z: 1.0 }, karakterler: [saniyeSah(t, { ifade: 'sert', yon: -2.3 }), sevdaGelir(t)] });
});
// S10 — Sevda'nın gülümsemesi, sonra Zeynep (L09)
cek(zb('L09', -0.2), (ctx, t, lt, sure) => {
  const K = kam(1.85, 4.2, 2.55, 2.42, 4.48, 3.75, 1500);
  holCek(ctx, K, t, { k2: { x: W / 2, y: H * 0.47, z: lerp(1.0, 1.08, sio(lt / sure)) }, karakterler: [sevdaSah(t, { yon: -2.75, ifade: IF(lt, [[0, 'gulumse'], [1.2, 'sinsi']]), bakY: 0.5, eller: { sol: { x: -27, y: 28 } } }), saniyeSah(t, { yon: -2.3 })] });
});
cek(zb('L09', 1.7), (ctx, t, lt, sure) => {
  const K = kam(-2.02, 0.82, 2.75, -2.38, 0.66, 3.9, 1500);
  holCek(ctx, K, t, { k2: { x: W / 2, y: H * 0.47, z: lerp(1.08, 1.14, lt / sure) }, karakterler: [zeyYerde(t, { bakY: -0.6, bakX: 0.5, nod: -0.1, bas: -0.2, ifade: 'endiseli' })] });
});
// Emre üst kattan iner, annesinin sözüyle durur
function emreMerdiven(t) {
  const y = yuru(t, zb('L10', -0.35), zb('L11', 0.5), [[2.08, 4.95], [1.45, 4.7], [0.3, 4.7]], 0.5, eo);
  return { ad: 'EMRE', mekan: 'hol', ...y, y: merdivenYumusak(y.x), yon: y.yuru > 0.05 ? y.yon : -1.9, ifade: t < zb('L11') ? 'endiseli' : 'uzgun' };
}
// S11 — geniş: Emre koşarak iner (L10)
cek(zb('L10', -0.25), (ctx, t, lt, sure) => {
  const K = kam(0.0, 1.6, -2.2, 0.4, 2.3, 4.4, 1450);
  holCek(ctx, K, t, { k2: { x: W / 2, y: H * 0.5, z: 1.0 }, karakterler: [saniyeSah(t, { yon: -2.0 }), sevdaSah(t, { yon: -2.6, eller: { sol: { x: -27, y: 28 } } }), emreMerdiven(t), zeyYerde(t, { bakY: -0.5, bakX: 0.6 })] });
});
// S12 — kaynana elini kaldırır: "Sen karışma oğlum!" (L11)
cek(zb('L11', -0.1), (ctx, t, lt, sure) => {
  const K = kam(-0.35, 2.45, 1.25, 0.95, 3.45, 4.25, 1300);
  const k = sio(clamp(lt / 0.5));
  const S = saniyeSah(t, { yon: lerp(-2.3, -1.75, k), ifade: 'ofkeli', eller: { sol: { x: -19, y: 36, tip: 'yumruk' }, sag: { x: lerp(19, 26, k), y: lerp(36, -6, k), on: true } } });
  holCek(ctx, K, t, { k2: { x: W / 2, y: H * 0.5, z: lerp(1.0, 1.05, lt / sure) }, karakterler: [S, sevdaSah(t, { yon: -2.6, ifade: 'gulumse', eller: { sol: { x: -27, y: 28 } } }), emreMerdiven(t)] });
});
// S13 — Emre susar, gözlerini kaçırır (L12)
cek(zb('L12', -0.3), (ctx, t, lt, sure) => {
  const K = kam(-0.05, 3.72, 3.45, 0.3, 3.68, 4.7, 1500);
  holCek(ctx, K, t, { k2: { x: W / 2, y: H * 0.47, z: lerp(1.0, 1.06, lt / sure) }, karakterler: [emreMerdiven(t), { ...emreMerdiven(t), ifade: 'uzgun', bakY: 0.75, nod: 0.18, yon: -2.4 }].slice(1) });
});
// S14 — ek: el yağlı basamakta (B01 + L13)
cek(zb('B01', 0.05), (ctx, t, lt, sure) => elBasamak(ctx, t, lt, sure));
// S15 — Zeynep'in gözünden merdiven: tepede iki kadın, ortada Emre (L14, B02)
cek(zb('L14', -0.25), (ctx, t, lt, sure) => {
  const K = kam(-2.35, 0.75, 4.62, 1.7, 3.75, 4.05, 1300);
  const k = sio(clamp(lt / sure));
  holCek(ctx, K, t, { k2: { x: W / 2, y: H * 0.5, z: lerp(1.0, 1.12, k), r: -0.05 }, karakterler: [saniyeSah(t, { yon: -1.75, ifade: 'sert', bakY: 0.6 }), sevdaSah(t, { yon: -1.8, ifade: lt > 1.4 ? 'ciddi' : 'gulumse', bakY: 0.6 }), { ...emreMerdiven(t), yon: -1.8, ifade: 'uzgun', bakY: 0.5 }] });
});
// S16 — portre + örtülü ayna (L15)
cek(zs('B02'), (ctx, t, lt, sure) => portreYakin(ctx, t, lt, sure), { giris: { tip: 'siyah', sure: 0.35 } });
// S17 — konağın dışı (L16)
cek(zb('L16', -0.25), (ctx, t, lt, sure) => konakDis(ctx, t, lt, sure));
// S18 — kaynana yakın (L17)
cek(zb('L17', -0.25), (ctx, t, lt, sure) => {
  const K = kam(1.3, 4.38, 2.45, 1.92, 4.42, 3.55, 1500);
  holCek(ctx, K, t, { k2: { x: W / 2, y: H * 0.47, z: lerp(1.04, 1.1, lt / sure) }, karakterler: [saniyeSah(t, { yon: -2.5, ifade: 'sert', bakX: 0.2 })] });
});
// S19 — Sevda yakın, gülümser (L18) → karar
cek(zb('L18', -0.25), (ctx, t, lt, sure) => {
  const K = kam(1.85, 4.25, 2.6, 2.42, 4.48, 3.75, 1500);
  holCek(ctx, K, t, { k2: { x: W / 2, y: H * 0.46, z: lerp(1.05, 1.16, sio(lt / sure)) }, karakterler: [sevdaSah(t, { yon: -2.75, ifade: IF(lt, [[0, 'gulumse'], [1.6, 'sinsi']]), bakX: 0, bakY: 0.1 })] });
}, { cikis: { tip: 'siyah', sure: 0.7 } });

/* ============================ SAHNE 2: YATAK ODASI, GECE ============================ */
const Y = { zey: { x: -1.05, z: 2.32 }, neh: { x: -1.62, z: 2.85 }, emre: { x: 0.62, z: 1.7 } };
function zeyYatak(t, o = {}) { return { ad: 'ZEYNEP', mekan: 'yatak', x: Y.zey.x, z: Y.zey.z, yon: Math.PI, otur: 1, oturY: 50, ifade: 'uzgun', eller: { sol: { x: -10, y: 50, on: true }, sag: { x: 12, y: 52, on: true } }, ...o }; }
function nehYatak(t, o = {}) { return { ad: 'NEHIR', mekan: 'yatak', x: Y.neh.x, z: Y.neh.z, y: 0.5, yon: Math.PI + 0.2, otur: 1, oturY: 16, ifade: 'endiseli', eller: { sol: { x: -8, y: 24, on: true }, sag: { x: 8, y: 24, on: true } }, ...o }; }
function emreAyakta(t, o = {}) { return { ad: 'EMRE', mekan: 'yatak', x: Y.emre.x, z: Y.emre.z, yon: -1.35, ifade: 'yorgun', ...o }; }
const yatakKG = () => kam(-0.3, 1.4, -0.7, -0.38, 0.95, 2.4, 1200);
// S20 — geniş: Zeynep yatağın kenarında, Emre saatini çıkarır (L19)
cek(zs('B03'), (ctx, t, lt, sure) => {
  const e = { sol: { x: -6, y: 22, on: true }, sag: { x: 4, y: 24 + 2 * Math.sin(t * 3), on: true } };
  yatakCek(ctx, yatakKG(), t, { k2: { x: W / 2, y: H * 0.5, z: lerp(1.0, 1.05, lt / sure) }, karakterler: [zeyYatak(t, { ifade: 'endiseli', bakX: 0.6 }), nehYatak(t), emreAyakta(t, { eller: e, yon: -2.1, bas: -0.25, bakY: 0.4 })] });
}, { giris: { tip: 'siyah', sure: 0.6 } });
// S21 — Emre döner, kaşlarını çatar (L20)
cek(zb('L20', -0.2), (ctx, t, lt, sure) => {
  const K = kam(-0.35, 1.62, 0.45, 0.62, 1.6, 1.7, 1500);
  yatakCek(ctx, K, t, { k2: { x: W / 2, y: H * 0.47, z: 1.0 }, karakterler: [emreAyakta(t, { yon: -1.7, ifade: IF(lt, [[0, 'ciddi'], [2.2, 'sert']]), eller: { sol: { x: -21, y: 58 }, sag: { x: 24, y: 40 } } })] });
});
// S22 — Zeynep yakın (L21)
cek(zb('L21', -0.2), (ctx, t, lt, sure) => {
  const K = kam(-0.72, 1.06, 1.25, -1.05, 1.02, 2.32, 1500);
  yatakCek(ctx, K, t, { k2: { x: W / 2, y: H * 0.47, z: 1.04 }, karakterler: [zeyYatak(t, { ifade: 'kararli', bakX: 0.7, gozyasi: 0.3 })] });
});
// S23 — Emre iç çeker, yüzünü ovuşturur (L22)
cek(zb('L22', -0.25), (ctx, t, lt, sure) => {
  const K = kam(-0.35, 1.62, 0.45, 0.62, 1.6, 1.7, 1500);
  const k = sio(clamp((lt - 0.2) / 0.6)) * (1 - sio(clamp((lt - 2.2) / 0.6)));
  yatakCek(ctx, K, t, { k2: { x: W / 2, y: H * 0.47, z: lerp(1.0, 1.06, lt / sure) }, karakterler: [emreAyakta(t, { yon: -1.55, ifade: 'yorgun', kirpZorla: k * 0.7, nod: 0.1 * k, eller: { sol: { x: -21, y: 58 }, sag: { x: lerp(20, 5, k), y: lerp(58, -12, k), on: true } } })] });
});
// S24 — Emre sırtını dönüp yatar, lamba söner (B04)
cek(zb('B04', 0.15), (ctx, t, lt, sure) => {
  const yanik = 1 - ss(clamp((lt - 0.85) / 0.12)) * 0.82;
  const E = { ad: 'EMRE', mekan: 'yatak', yatan: true, x: -1.3, y: 0.58, z: 3.45, yon: 0, nefesHiz: 4.5, derinlikEk: -0.6, yorgan: '#8f86b0', yorganG: '#6f6690' };
  yatakCek(ctx, yatakKG(), t, { lambaYanik: yanik, k2: { x: W / 2, y: H * 0.5, z: lerp(1.05, 1.1, lt / sure) }, karakterler: [E, zeyYatak(t, { bas: -0.9, ifade: 'uzgun' }), nehYatak(t, { bakX: 0.5 })] });
});
const yatakSonra = (lt) => ({ lambaYanik: 0.18 });
const EY = { ad: 'EMRE', mekan: 'yatak', yatan: true, x: -1.3, y: 0.58, z: 3.45, yon: 0, nefesHiz: 4.5, derinlikEk: -0.6, yorgan: '#8f86b0', yorganG: '#6f6690' };
// S25 — Zeynep'in gözleri dolar (L23)
cek(zb('L23', -0.1), (ctx, t, lt, sure) => {
  const K = kam(-0.78, 1.06, 1.3, -1.05, 1.03, 2.32, 1500);
  yatakCek(ctx, K, t, { ...yatakSonra(), k2: { x: W / 2, y: H * 0.46, z: lerp(1.04, 1.12, sio(lt / sure)) }, karakterler: [EY, zeyYatak(t, { ifade: 'uzgun', gozyasi: lerp(0.3, 1, clamp(lt / 1.5)), yasAkis: clamp((lt - 0.8) / 1.2), kizar: 0.4, bakY: 0.3 })] });
});
// S26 — Nehir annesinin koluna sarılır (L24)
cek(zb('L24', -0.15), (ctx, t, lt, sure) => {
  const K = kam(-1.3, 1.0, 0.95, -1.3, 0.85, 2.5, 1450);
  const k = sio(clamp(lt / 0.6));
  const N = nehYatak(t, { x: lerp(-1.62, -1.42, k), ifade: 'endiseli', bakX: 0.8, egim: 0.12 * k, eller: { sol: { x: -6, y: 18, on: true }, sag: { x: lerp(8, 20, k), y: lerp(24, 12, k), on: true } } });
  yatakCek(ctx, K, t, { ...yatakSonra(), k2: { x: W / 2, y: H * 0.5, z: 1.0 }, karakterler: [EY, zeyYatak(t, { ifade: 'uzgun', gozyasi: 1, yasAkis: 1, kizar: 0.4, bas: -0.3 }), N] });
});
// S27 — Zeynep gözyaşları içinde gülümser (B05)
cek(zb('B05', 0.05), (ctx, t, lt, sure) => {
  const K = kam(-0.8, 1.06, 1.3, -1.05, 1.03, 2.32, 1500);
  yatakCek(ctx, K, t, { ...yatakSonra(), k2: { x: W / 2, y: H * 0.46, z: 1.12 }, karakterler: [EY, zeyYatak(t, { ifade: 'rahat', gozyasi: 1, yasAkis: 1, kizar: 0.4, bas: -0.35, bakX: -0.6 })] });
});
// Nehir / Zeynep fısıltı yakın planları
const nehYakin = (t, lt, ifade, o = {}) => {
  const K = kam(-1.25, 0.95, 1.75, -1.45, 0.86, 2.85, 1500);
  yatakCek.bind(null);
  return [K, nehYatak(t, { x: -1.42, ifade, eller: { sol: { x: -6, y: 18, on: true }, sag: { x: 20, y: 12, on: true } }, ...o })];
};
cek(zb('L25', -0.1), (ctx, t, lt, sure) => { const [K, N] = nehYakin(t, lt, 'korkmus', { bakX: -0.9, bas: 0.35 }); yatakCek(ctx, K, t, { ...yatakSonra(), k2: { x: W / 2, y: H * 0.46, z: 1.02 }, karakterler: [EY, N] }); });
cek(zb('L26', -0.15), (ctx, t, lt, sure) => {
  const K = kam(-0.8, 1.06, 1.3, -1.05, 1.03, 2.32, 1500);
  yatakCek(ctx, K, t, { ...yatakSonra(), k2: { x: W / 2, y: H * 0.46, z: 1.1 }, karakterler: [EY, zeyYatak(t, { ifade: 'korkmus', gozyasi: 0.7, yasAkis: 0.8, bas: -0.4, bakX: -0.7 })] });
});
cek(zb('L27', -0.15), (ctx, t, lt, sure) => { const [K, N] = nehYakin(t, lt, 'korkmus', { bakX: 0.5, bas: -0.1 }); yatakCek(ctx, K, t, { ...yatakSonra(), k2: { x: W / 2, y: H * 0.46, z: lerp(1.02, 1.08, lt / sure) }, karakterler: [EY, N] }); });
cek(zb('L28', -0.15), (ctx, t, lt, sure) => {
  const K = kam(-0.8, 1.06, 1.3, -1.05, 1.03, 2.32, 1500);
  yatakCek(ctx, K, t, { ...yatakSonra(), k2: { x: W / 2, y: H * 0.46, z: 1.14 }, karakterler: [EY, zeyYatak(t, { ifade: 'dehset', gozyasi: 0.6, yasAkis: 0.8, bas: -0.45, bakX: -0.7, egim: -0.06 })] });
});
cek(zb('L29', -0.15), (ctx, t, lt, sure) => { const [K, N] = nehYakin(t, lt, 'endiseli', { bakX: 0.6, bakY: 0.3, bas: -0.1 }); yatakCek(ctx, K, t, { ...yatakSonra(), k2: { x: W / 2, y: H * 0.46, z: lerp(1.06, 1.14, lt / sure) }, karakterler: [EY, N] }); });
// S33 — Nehir'in anısı (B06)
cek(zb('B06'), (ctx, t, lt, sure) => aniTerlik(ctx, t, lt, sure), { giris: { tip: 'beyaz', sure: 0.3 }, cikis: { tip: 'siyah', sure: 0.5 } });

/* ============================ SAHNE 3: KAHVALTI, SABAH ============================ */
const YS = { sev: [-0.75, 2.95], san: [0, 2.95], emr: [0.75, 2.95], zey: [-0.4, 1.38], neh: [0.4, 1.38] };
const SANDALYE = [[-0.75, 2.98, 1], [0, 2.98, 1], [0.75, 2.98, 1], [-0.4, 1.35, -1, 0.4], [0.4, 1.35, -1, 0.4]];
const otur = (ad, p, yon, o = {}) => ({ ad, mekan: 'yemek', x: p[0], z: p[1], yon, otur: 1, oturY: 47, eller: { sol: { x: -12, y: 36, on: true }, sag: { x: 12, y: 36, on: true } }, ...o });
function masaKisileri(t, ek = {}) {
  return [
    otur('SEVDA', YS.sev, Math.PI, { ifade: 'gulumse', ...(ek.SEVDA || {}) }),
    otur('SANIYE', YS.san, Math.PI, { ifade: 'sert', ...(ek.SANIYE || {}) }),
    otur('EMRE', YS.emr, Math.PI, { ifade: 'yorgun', bakY: 0.6, ...(ek.EMRE || {}) }),
    ...(ek.zeyYok ? [] : [otur('ZEYNEP', YS.zey, 0, { ifade: 'yorgun', ...(ek.ZEYNEP || {}) })]),
    otur('NEHIR', YS.neh, 0, { oturY: 47, ifade: 'notr', eller: { sol: { x: -8, y: 22, on: true }, sag: { x: 8, y: 22, on: true } }, ...(ek.NEHIR || {}) }),
  ];
}
// S34 — geniş: Zeynep aksayarak gelir, oturur (L30)
cek(zs('B07') - 0.6, (ctx, t, lt, sure) => {
  const K = kam(0.0, 2.05, -1.2, 0.0, 0.95, 2.35, 1400);
  const t0 = zs('B07') - 0.6, t1 = zb('L30', 2.2);
  const y = yuru(t, t0 + 0.2, t1, [[-2.3, 0.7], [-1.2, 0.95], [-0.4, 1.12]], 0.5);
  const otK = sio(clamp((t - t1) / 0.6));
  const aksa = y.yuru * Math.max(0, Math.sin(y.faz)) * 3;
  const Z = { ad: 'ZEYNEP', mekan: 'yemek', ...y, z: lerp(y.z, YS.zey[1], otK), yon: otK > 0.5 ? 0 : y.yon, otur: otK, oturY: 47, ifade: 'aci', kafaY: aksa, govdeEgim: y.yuru * 0.15 * Math.sin(y.faz) };
  yemekCek(ctx, K, t, { sandalyeler: SANDALYE, k2: { x: W / 2, y: H * 0.5, z: lerp(1.0, 1.05, lt / sure) }, karakterler: [...masaKisileri(t, { zeyYok: true }), Z] });
}, { giris: { tip: 'siyah', sure: 0.8 } });
// S35 — kaynana kaşığı ağzına götürür, yüzünü buruşturur (L31)
cek(zb('L31', -0.25), (ctx, t, lt, sure) => {
  const K = kam(0.0, 1.28, 1.65, 0.0, 1.2, 2.95, 1500);
  const k = sio(clamp(lt / 0.5)) * (1 - sio(clamp((lt - 1.4) / 0.35)));
  const S = otur('SANIYE', YS.san, Math.PI, { ifade: IF(lt, [[0, 'sert'], [0.7, 'igrenmis']]), eller: { sol: { x: -12, y: 36, on: true }, sag: k > 0.02 ? { x: lerp(10, 3, k), y: lerp(36, -6, k), on: true, tut: 'kasik' } : { x: 12, y: 36, on: true } } });
  yemekCek(ctx, K, t, { sandalyeler: SANDALYE, dusenKasik: lt > 1.6, k2: { x: W / 2, y: H * 0.48, z: 1.0 }, karakterler: [S] });
});
// ters açı: kamera masanın karşısından Zeynep ile Nehir'e bakar (ön duvar görünür)
const tersYemek = (hx, hz, y = 1.18) => kam(hx * 0.6, y + 0.05, 2.75, hx, y, hz, 1500);
// S36 — Zeynep (L32)
cek(zb('L32', -0.2), (ctx, t, lt, sure) => {
  yemekCek(ctx, tersYemek(-0.4, 1.38), t, { onDuvar: true, sandalyeler: SANDALYE, k2: { x: W / 2, y: H * 0.47, z: 1.0 }, karakterler: [otur('ZEYNEP', YS.zey, 0, { ifade: IF(lt, [[0, 'sasirmis'], [1.0, 'endiseli']]) }), otur('NEHIR', YS.neh, 0, { ifade: 'endiseli', eller: { sol: { x: -8, y: 22, on: true }, sag: { x: 8, y: 22, on: true } } })] });
});
// S37 — Sevda çayını yudumlar, gülümser (L33)
cek(zb('L33', -0.2), (ctx, t, lt, sure) => {
  const K = kam(-0.62, 1.25, 1.4, -0.75, 1.22, 2.95, 1500);
  const k = sio(clamp((lt - 1.9) / 0.5));
  const S = otur('SEVDA', YS.sev, Math.PI, { ifade: IF(lt, [[0, 'gulumse'], [1.5, 'sinsi']]), eller: { sol: { x: -12, y: 36, on: true }, sag: { x: lerp(12, 4, k), y: lerp(30, -2, k), on: true, tut: 'bardak' } } });
  yemekCek(ctx, K, t, { sandalyeler: SANDALYE, k2: { x: W / 2, y: H * 0.48, z: lerp(1.0, 1.05, lt / sure) }, karakterler: [S, otur('SANIYE', YS.san, Math.PI, { ifade: 'sert' })] });
});
// S38 — Nehir annesini savunur (L34)
cek(zb('L34', -0.2), (ctx, t, lt, sure) => {
  yemekCek(ctx, tersYemek(0.4, 1.38, 0.98), t, { onDuvar: true, sandalyeler: SANDALYE, k2: { x: W / 2, y: H * 0.46, z: 1.02 }, karakterler: [otur('NEHIR', YS.neh, 0, { ifade: 'kararli', kizar: 0.3, eller: { sol: { x: -8, y: 22, on: true }, sag: { x: 8, y: 14, on: true, tip: 'yumruk' } } })] });
});
// S39 — kaynana masaya vurur (L35)
cek(zb('L35', -0.1), (ctx, t, lt, sure) => {
  const K = kam(0.08, 1.3, 1.55, 0.0, 1.25, 2.95, 1500);
  const k = clamp(lt / 0.18), vur = lt < 0.5 ? Math.max(0, 1 - Math.abs(lt - 0.18) / 0.25) : 0;
  const S = otur('SANIYE', YS.san, Math.PI, { ifade: 'ofkeli', nod: 0.05, eller: { sol: { x: -12, y: 36, on: true }, sag: { x: 14, y: lerp(10, 40, ei(k)), on: true, tip: 'yumruk' } } });
  yemekCek(ctx, K, t, { sandalyeler: SANDALYE, sarsinti: vur, k2: { x: W / 2 + vur * 8 * Math.sin(t * 90), y: H * 0.48, z: 1.0 + vur * 0.02 }, karakterler: [S] });
});
// S40 — Nehir'in gözleri dolar (B08 ilk yarı)
cek(zb('B08', 0.15), (ctx, t, lt, sure) => {
  yemekCek(ctx, tersYemek(0.4, 1.38, 0.98), t, { onDuvar: true, sandalyeler: SANDALYE, k2: { x: W / 2, y: H * 0.46, z: lerp(1.08, 1.14, lt / sure) }, karakterler: [otur('NEHIR', YS.neh, 0, { ifade: 'uzgun', gozyasi: lerp(0.3, 1, clamp(lt / 0.8)), yasAkis: clamp((lt - 0.5) / 0.8), kizar: 0.5, bakY: 0.4, eller: { sol: { x: -8, y: 22, on: true }, sag: { x: 8, y: 22, on: true } } })] });
});
// S41 — Emre tabağına bakar, susar (B08 ikinci yarı)
cek(zb('B08', 1.2), (ctx, t, lt, sure) => {
  const K = kam(0.62, 1.28, 1.5, 0.75, 1.25, 2.95, 1500);
  yemekCek(ctx, K, t, { sandalyeler: SANDALYE, k2: { x: W / 2, y: H * 0.48, z: lerp(1.0, 1.04, lt / sure) }, karakterler: [otur('EMRE', YS.emr, Math.PI, { ifade: 'uzgun', bakY: 0.85, nod: 0.15 })] });
});
// S42 — Zeynep kararlı (L36)
cek(zb('L36', -0.05), (ctx, t, lt, sure) => {
  yemekCek(ctx, tersYemek(-0.4, 1.38), t, { onDuvar: true, sandalyeler: SANDALYE, k2: { x: W / 2, y: H * 0.46, z: lerp(1.04, 1.16, sio(lt / sure)) }, karakterler: [otur('ZEYNEP', YS.zey, 0, { ifade: IF(lt, [[0, 'uzgun'], [1.8, 'kararli']]), gozyasi: 0.4, eller: { sol: { x: -8, y: 36, on: true }, sag: { x: 22, y: 34, on: true } } })] });
}, { cikis: { tip: 'siyah', sure: 0.5 } });

/* ============================ SAHNE 4: HOL, GÜNDÜZ ============================ */
// Kaynana 2. basamakta diz çökmüş siler; kalkar, Zeynep'in arkasında durup kulağına fısıldar, sağ kapıdan çıkar.
// Zeynep'in yüzü için kamera merdiven tarafından içeri (ön duvara) bakar.
const SNG = { x: -1.55, z: 3.95 }, ZG = { x: -0.35, z: 3.15, yon: -0.755 }, FIS = { x: -1.08, z: 2.88 }, KOVA = [-2.1, 3.7];
function zeyGunduz(t) {
  const y = yuru(t, zs('B09') - 0.2, zb('L37', 1.6), [[2.6, 1.85], [1.4, 2.45], [ZG.x, ZG.z]], 0.5);
  const aksa = y.yuru * Math.max(0, Math.sin(y.faz)) * 2.5;
  return { ad: 'ZEYNEP', mekan: 'hol', ...y, yon: y.yuru > 0.05 ? y.yon : ZG.yon, kafaY: aksa, ifade: 'supheli' };
}
// Kaynana merdivenin dibinde yerde diz çökmüş, ilk basamağı siler; konuşurken kalkıp Zeynep'e döner,
// sonra arkasına geçip kulağına fısıldar ve sağ kapıdan çıkar.
function saniyeGunduz(t) {
  const ta = zb('L39', 0.15), tw = zs('L39', -0.15), tb = zb('L40', -0.25), tc = zb('L40', 0.35), td = zb('L41', 2.8);
  const zeyYon = Math.atan2(ZG.x - SNG.x, ZG.z - SNG.z);
  if (t < ta) { // siliyor (sırtı kameraya, yüzü basamağa)
    const sil = Math.sin(t * 5.5), bakar = t > zb('L38', 0.4);
    return { ad: 'SANIYE', mekan: 'hol', x: SNG.x, z: SNG.z, y: 0, yon: bakar ? lerp(0.25, zeyYon, sio(clamp((t - zb('L38', 0.4)) / 0.5))) : 0.25, otur: 1, oturY: 18, oneEgil: 6, ifade: bakar ? 'sert' : 'ciddi', bakY: bakar ? 0.1 : 0.7,
      eller: { sol: { x: -16, y: 40, on: true }, sag: { x: 8 + 9 * sil * (bakar ? 0 : 1), y: 50, on: true, tut: 'bez' } } };
  }
  const kalk = sio(clamp((t - ta) / 0.6));
  let p, bas = 0;
  if (t < tc) {
    const y = yuru(t, tw, tb, [[SNG.x, SNG.z], [FIS.x, FIS.z]], 0.5);
    p = { ...y, y: 0 };
    if (t < tw) p.yon = zeyYon;
    if (t > tb) { p.yon = 1.25; bas = -0.3 * sio(clamp((t - tb) / 0.3)); }
  } else {
    const y = yuru(t, tc, td, [[FIS.x, FIS.z], [0.6, 2.35], [2.65, 1.85]], 0.5);
    p = { ...y, y: 0 };
  }
  return { ad: 'SANIYE', mekan: 'hol', ...p, yon: p.yuru > 0.05 ? p.yon : (p.yon ?? 1.25), bas, otur: 1 - kalk, oturY: 18, oneEgil: 6 * (1 - kalk), ifade: 'sert', bakX: 0,
    eller: { sol: { x: -18, y: 58 }, sag: { x: 16, y: 56, tut: 'bez' } }, alfa: 1 - clamp((t - td + 0.25) / 0.3) };
}
const tersHol = (x, y, z, hx, hy, hz, f = 1500) => kam(x, y, z, hx, hy, hz, f);
// S43 — geniş: kaynana merdiveni siliyor, Zeynep içeri girer (L37)
cek(zs('B09') - 0.3, (ctx, t, lt, sure) => {
  const K = kam(0.4, 1.6, -2.0, -0.5, 1.3, 4.0, 1400);
  holCek(ctx, K, t, { gunduz: true, parlak: true, sagKapiAci: 1.2, kova: KOVA, k2: { x: W / 2, y: H * 0.5, z: lerp(1.0, 1.06, lt / sure) }, karakterler: [saniyeGunduz(t), zeyGunduz(t)] });
}, { giris: { tip: 'siyah', sure: 0.6 } });
// S44 — Zeynep yakın, kuşkulu (L38) — merdiven tarafından
cek(zb('L38', -0.2), (ctx, t, lt, sure) => {
  const K = tersHol(-0.62, 1.52, 3.98, ZG.x, 1.5, ZG.z);
  holCek(ctx, K, t, { gunduz: true, onDuvar: true, sagKapiAci: 1.2, k2: { x: W / 2, y: H * 0.46, z: lerp(1.0, 1.08, sio(lt / sure)) }, karakterler: [{ ...zeyGunduz(t), ifade: 'supheli', bakX: -0.35, bas: 0.1 }] });
});
// S45 — kaynana kalkar, ters ters bakar (L39)
cek(zb('L39', -0.25), (ctx, t, lt, sure) => {
  const K = kam(-1.12, 1.38, 2.42, -1.5, 1.32, 3.95, 1450);
  holCek(ctx, K, t, { gunduz: true, parlak: true, kova: KOVA, k2: { x: W / 2, y: H * 0.5, z: lerp(1.04, 1.0, lt / sure) }, karakterler: [saniyeGunduz(t)] });
});
// S46 — kaynana Zeynep'in arkasında durur, kulağına fısıldar (B10 + L40)
cek(zs('B10') - 0.95, (ctx, t, lt, sure) => {
  const K = tersHol(-0.42, 1.47, 4.0, -0.72, 1.42, 3.0, 1400);
  holCek(ctx, K, t, { gunduz: true, onDuvar: true, sagKapiAci: 1.2, k2: { x: W / 2, y: H * 0.47, z: lerp(1.0, 1.05, lt / sure) }, karakterler: [{ ...zeyGunduz(t), ifade: t > zb('L40', 0.3) ? 'sasirmis' : 'supheli', bakX: t > zb('L40') ? -0.5 : 0 }, saniyeGunduz(t)] });
});
// S47 — Zeynep donakalır, başını çevirip kaynanasının arkasından bakar (B11 + L41 başı)
cek(zb('B11', 0.15), (ctx, t, lt, sure) => {
  const K = tersHol(-0.58, 1.55, 3.92, ZG.x, 1.52, ZG.z);
  holCek(ctx, K, t, { gunduz: true, onDuvar: true, sagKapiAci: 1.2, k2: { x: W / 2, y: H * 0.45, z: lerp(1.06, 1.16, sio(lt / sure)) }, karakterler: [{ ...zeyGunduz(t), bas: lerp(0, 1.35, sio(clamp((lt - 0.9) / 0.9))), ifade: 'sasirmis', bakX: lerp(0, 0.9, clamp((lt - 0.8) / 0.6)) }] });
});
// S48 — kaynana kapıdan çıkar (L41 sonu)
cek(zb('L41', 1.5), (ctx, t, lt, sure) => {
  const K = kam(-1.4, 1.6, 0.3, 2.0, 1.2, 1.95, 1400);
  holCek(ctx, K, t, { gunduz: true, parlak: true, sagKapiAci: 1.25, k2: { x: W / 2, y: H * 0.5, z: 1.0 }, karakterler: [saniyeGunduz(t), { ...zeyGunduz(t), yon: 1.9, ifade: 'endiseli' }] });
});
// S49 — ayakkabılıkta iki çift pembe terlik (L42)
cek(zb('L42', -0.3), (ctx, t, lt, sure) => terlikRaf(ctx, t, lt, sure));
// S50 — Zeynep çok yakın (L43)
cek(zb('L43', -0.25), (ctx, t, lt, sure) => {
  const K = tersHol(-0.45, 1.53, 3.8, ZG.x, 1.52, ZG.z);
  holCek(ctx, K, t, { gunduz: true, onDuvar: true, sagKapiAci: 1.2, k2: { x: W / 2, y: H * 0.44, z: lerp(1.25, 1.5, sio(lt / sure)) }, karakterler: [{ ...zeyGunduz(t), yon: -0.35, ifade: 'dehset', bakX: 0.1, bakY: 0.1 }] });
});
// S51 — bitiş kartı (B13)
cek(zb('B13'), (ctx, t, lt, sure) => sonKart(ctx, t, lt, sure), { kart: true });
