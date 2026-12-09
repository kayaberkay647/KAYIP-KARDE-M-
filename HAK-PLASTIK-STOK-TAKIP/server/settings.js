// Uygulama ayarlarının varsayılanları ve okunması.
import { DEFAULT_QUERIES } from './eta/templates.js';

export const DEFAULT_GENERAL = {
  firmaAdi: 'HAK PLASTİK',
  kdvDahil: true, // Kayıtlı satış fiyatları KDV dahil mi?
  dusukKarEsigi: 10, // Alışa göre kâr % bunun altındaysa uyarı
  negatifStok: true, // Stok eksiye düşebilir mi?
  varsayilanDepoId: null,
};

export const DEFAULT_ETA = {
  etkin: false,
  sunucu: '',
  ornekAdi: '',
  port: null,
  veritabani: '',
  kullanici: '',
  sifre: '',
  sifreleme: false,
  sertifikayaGuven: true,
  araliDakika: 5,
  fiyatlarEtadan: true,
  stoklarEtadan: true,
  satisGunu: 365,
  sorgular: { ...DEFAULT_QUERIES },
};

export function getGeneral(db) {
  return { ...DEFAULT_GENERAL, ...db.getSetting('genel', {}) };
}

export function getEta(db) {
  const saved = db.getSetting('eta', {});
  return { ...DEFAULT_ETA, ...saved, sorgular: { ...DEFAULT_ETA.sorgular, ...(saved.sorgular ?? {}) } };
}

/** Şifre istemciye hiçbir zaman gönderilmez. */
export function publicEta(eta) {
  const { sifre, ...rest } = eta;
  return { ...rest, sifreKayitli: !!sifre };
}

/** Ürünün fiyatı/stoğu ETA'dan mı yönetiliyor? */
export function etaFlags(db) {
  const eta = getEta(db);
  return {
    fiyatlarEtadan: eta.etkin && eta.fiyatlarEtadan,
    stoklarEtadan: eta.etkin && eta.stoklarEtadan,
  };
}

export const pricesManagedByEta = (product, flags) => product.source === 'eta' && flags.fiyatlarEtadan;
export const stockManagedByEta = (product, flags) => product.source === 'eta' && flags.stoklarEtadan;
