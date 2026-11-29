/* İLK EVİM — kadro: her sahne/yaş için karakter tasarımları */
'use strict';
const ZEYNEP_TEN = { ten: '#f3cdb3', tenG: '#dba68c', yanak: '#ee8c88', iris: '#5d3b28', kas: '#4a2e22', kirpik: 1, dudak: '#d77b7c', kasK: 0.7, agizW: 0.3 };
const MURAT_TEN = { ten: '#e7b894', tenG: '#c58f6e', yanak: '#e28b77', yanakA: 0.12, iris: '#4a2e1c', kas: '#2b1d17', kasK: 1.05, agizW: 0.32 };
const ELIF_TEN = { ten: '#f7d6c2', tenG: '#e3ae95', yanak: '#f08f8f', yanakA: 0.28, iris: '#5f3b26', kas: '#4e3122', kirpik: 1, dudak: '#e08385', kasK: 0.62, agizW: 0.28 };
const SAC_ELIF = { renk: '#5a3a29', renkG: '#3f271b', parlak: '#8a5f45' };

const KADRO = {
  // ---------------- ZEYNEP ----------------
  Z_GEBE: tasarim('kadin', { ...ZEYNEP_TEN, karin: 1,
    basortu: { renk: '#d8b49a', renkG: '#b8927a', bone: '#f2e3d3' },
    kiyafet: { ust: '#e7a1a1', ustG: '#c98083', alt: '#e39b9c', altG: '#c47c80', ayakkabi: '#f5bcc2', ayakkabiG: '#dc98a1', tavsan: 1, kapusonlu: 0, yaka: 'yuvarlak', ipler: 1 } }),
  Z_HASTANE: tasarim('kadin', { ...ZEYNEP_TEN, karin: 0.9,
    basortu: { renk: '#d8b49a', renkG: '#b8927a', bone: '#f2e3d3' },
    kiyafet: { ust: '#acd6c3', ustG: '#86b6a2', ustDesen: 'cicek', ustDesenRenk: '#ffffff', alt: '#acd6c3', altG: '#86b6a2', yaka: 'yuvarlak', dugme: '#ffffff' } }),
  Z_GECE: tasarim('kadin', { ...ZEYNEP_TEN,
    basortu: { renk: '#cf9f6c', renkG: '#a97b4d', bone: '#efdcc4' },
    kiyafet: { ust: '#c6935f', ustG: '#a37344', etek: '#bf8b57', etekG: '#9c6c3f', ayakkabi: '#5b3a2a', yaka: 'yuvarlak', manset: '#d7aa78' } }),
  Z_MUTFAK: tasarim('kadin', { ...ZEYNEP_TEN,
    basortu: { renk: '#f0b0bb', renkG: '#d48996', bone: '#fbe6ea', desen: 'nokta', desenRenk: '#ffffff' },
    kiyafet: { ust: '#d98a93', ustG: '#b96a75', alt: '#c9737e', altG: '#a85a66', ayakkabi: '#e8a7b0', yaka: 'yuvarlak', ipler: 1 } }),
  Z_OKUL: tasarim('kadin', { ...ZEYNEP_TEN,
    basortu: { renk: '#efe1c6', renkG: '#d3c09e', bone: '#faf3e6', desen: 'cicek', desenRenk: '#c9a77a' },
    kiyafet: { ust: '#f1e7d4', ustG: '#d8c9ad', hirka: '#e6d3b4', hirkaG: '#c9b28d', kol: '#e6d3b4', kolG: '#c9b28d', etek: '#ece0c8', etekG: '#d0bf9f', ayakkabi: '#e9d7bf', ayakkabiG: '#cdb796', uzunUst: 6 } }),
  Z_KAPI: tasarim('kadin', { ...ZEYNEP_TEN, yas: 0.15,
    basortu: { renk: '#e7cbb2', renkG: '#c9a88b', bone: '#f6eadd', desen: 'cicek', desenRenk: '#b98d6a' },
    kiyafet: { ust: '#e9d4c2', ustG: '#cdb39d', alt: '#dcc7b4', altG: '#bfa892', altDesen: 'nokta', altDesenRenk: '#b99c84', ayakkabi: '#e2a98f', ayakkabiG: '#c48a70', yaka: 'yuvarlak' } }),
  Z_OTOGAR: tasarim('kadin', { ...ZEYNEP_TEN, yas: 0.35,
    basortu: { renk: '#dcbc98', renkG: '#bd9a74', bone: '#f3e6d6', desen: 'cicek', desenRenk: '#a77f5a' },
    kiyafet: { ust: '#e4cba7', ustG: '#c5a983', etek: '#d9bd94', etekG: '#ba9d73', ayakkabi: '#7a5a46', yaka: 'yuvarlak', uzunUst: 10 } }),
  Z_NINE: tasarim('kadin', { ...ZEYNEP_TEN, yas: 0.75, gozluk: 1, tenG: '#d79f86',
    basortu: { renk: '#eaa0b1', renkG: '#c97b8e', bone: '#f8e1e7' },
    kiyafet: { ust: '#9a79ae', ustG: '#7c5c91', etek: '#8e6da3', etekG: '#715288', ayakkabi: '#e6cdb9', yaka: 'yuvarlak', uzunUst: 8 } }),
  Z_NINE_GECE: tasarim('kadin', { ...ZEYNEP_TEN, yas: 0.75, gozluk: 1, tenG: '#d79f86',
    basortu: { renk: '#d6c1e0', renkG: '#b49dc2', bone: '#f2eaf6' },
    kiyafet: { ust: '#efe5f0', ustG: '#d2c3d6', etek: '#e9dfeb', etekG: '#cbbccf', ayakkabi: '#cdb9d6', yaka: 'yuvarlak', manset: '#e0d3e6' } }),
  // ---------------- MURAT ----------------
  M_GENC: tasarim('erkek', { ...MURAT_TEN, sac: { stil: 'erkek', renk: '#2c1e18', renkG: '#1a110d', parlak: '#4d3a30' }, sakal: '#2c1e18',
    kiyafet: { ust: '#2f3a57', ustG: '#222a42', alt: '#383c4f', altG: '#272a39', altDesen: 'nokta', altDesenRenk: '#5a6077', ayakkabi: '#2a2a33', yaka: 'yuvarlak' } }),
  M_OTOGAR: tasarim('erkek', { ...MURAT_TEN, yas: 0.35, gri: 0.55, sac: { stil: 'erkek', renk: '#6f6560', renkG: '#4c4440', parlak: '#a39a94' }, sakal: '#3a2c25',
    kiyafet: { ust: '#2e2b2c', ustG: '#1d1b1c', alt: '#3b3b43', altG: '#2a2a31', ayakkabi: '#1f1c1b', yaka: 'v', cep: 1 } }),
  // ---------------- HEMŞİRE ----------------
  HEMSIRE: tasarim('kadin', { ten: '#f0c7a8', tenG: '#d6a284', yanak: '#ec8f84', iris: '#6a4a2e', kas: '#5a3a26', kirpik: 1, dudak: '#d8797a', kasK: 0.68,
    sac: { stil: 'hemsire', renk: '#6b4631', renkG: '#4b2f20', parlak: '#9a6d52' },
    kiyafet: { ust: '#6d9fd8', ustG: '#4f80bb', alt: '#6d9fd8', altG: '#4f80bb', yaka: 'v', kisaKol: 1, isimlik: 1, cep: 1, ayakkabi: '#f2f2f2' } }),
  // ---------------- ELİF ----------------
  E_BEBEK: tasarim('bebek', { ...ELIF_TEN, sac: { stil: 'bebek', renk: '#4f3324', renkG: '#38231a', kurdele: '#f37ea1' },
    kiyafet: { ust: '#f5b2c1', ustG: '#dc8ea0', ustDesen: 'kalp', ustDesenRenk: '#ffffff', alt: '#f5b2c1', altG: '#dc8ea0', ayakkabi: '#ffffff', ayakkabiG: '#e5dede', yaka: 'yuvarlak' } }),
  E_COCUK: tasarim('cocuk', { ...ELIF_TEN, sac: { stil: 'kurdele', ...SAC_ELIF, kurdele: '#f37ea1' },
    kiyafet: { ust: '#fbf7f2', ustG: '#ddd5ca', alt: '#ffffff', altG: '#e2dcd6', kisaEtek: '#33416a', kisaEtekG: '#232f52', ayakkabi: '#e98aa5', ayakkabiG: '#c96a86', yaka: 'yuvarlak', manset: '#ffffff' } }),
  E_GENC: tasarim('genc', { ...ELIF_TEN, sac: { stil: 'atkuyrugu', ...SAC_ELIF, toka: '#2b2b33' },
    kiyafet: { ust: '#a3a8b0', ustG: '#7f858e', alt: '#2c2c35', altG: '#1d1d24', ayakkabi: '#f5f5f5', ayakkabiG: '#d2d2d2', kapusonlu: 1, yaka: 'yok' } }),
  E_UNI: tasarim('genc', { ...ELIF_TEN, sac: { stil: 'atkuyrugu', ...SAC_ELIF, toka: '#d06d82' },
    kiyafet: { ust: '#e6d4ba', ustG: '#c9b391', alt: '#2c2c35', altG: '#1d1d24', ayakkabi: '#f5f5f5', ayakkabiG: '#d2d2d2', kapusonlu: 1, yaka: 'yok' } }),
  E_ANNE: tasarim('kadin', { ...ELIF_TEN, gogusW: 14.2, belW: 11.8, kalcaW: 14, sac: { stil: 'topuz', ...SAC_ELIF },
    kiyafet: { ust: '#f7d6df', ustG: '#ddb1be', ustDesen: 'kalp', ustDesenRenk: '#ec8fa6', alt: '#f7d6df', altG: '#ddb1be', altDesen: 'kalp', altDesenRenk: '#ec8fa6', ayakkabi: '#f3e3e7', yaka: 'yuvarlak', dugme: '#ffffff' } }),
};
