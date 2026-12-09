export type Permission =
  | 'alis_fiyati_gor'
  | 'toptan_fiyat_gor'
  | 'fiyat_degistir'
  | 'urun_duzenle'
  | 'stok_hareket'
  | 'sayim'
  | 'rapor'
  | 'excel'
  | 'yonetim';

export interface User {
  id: number;
  kullaniciAdi: string;
  adSoyad: string;
  rol: string;
  rolAdi: string;
  yetkiler: Permission[];
  aktif: boolean;
  sonGiris: string | null;
  olusturma: string;
}

export interface Tier {
  min: number;
  fiyat: number;
}

export interface Product {
  id: number;
  kod: string;
  ad: string;
  birim: string;
  kategori: string;
  raf: string;
  notlar: string;
  kdv: number;
  kritik: number;
  perakende: number | null;
  toptan?: number | null;
  alis?: number | null;
  kademeler?: Tier[];
  barkodlar: string[];
  stok: Record<string, number>;
  toplamStok: number;
  kaynak: 'eta' | 'yerel';
  aktif: boolean;
  fiyatEta: boolean;
  stokEta: boolean;
  rev: number;
  guncelleme: string;
}

export interface Warehouse {
  id: number;
  kod: string;
  ad: string;
  kaynak: string;
  aktif: boolean;
}

export interface CatalogSettings {
  firmaAdi: string;
  kdvDahil: boolean;
  negatifStok: boolean;
  dusukKarEsigi: number;
  varsayilanDepoId: number | null;
  etaEtkin: boolean;
  fiyatlarEtadan: boolean;
  stoklarEtadan: boolean;
}

export interface Movement {
  id: number;
  urunId: number;
  urunKod: string;
  urunAd: string;
  birim: string;
  depoId: number;
  depoAd: string;
  tur: string;
  turAdi: string;
  miktar: number;
  birimFiyat: number | null;
  not: string;
  kullanici: string | null;
  tarih: string;
}

export type OutboxKind = 'hareket' | 'sayim';

export interface OutboxItem {
  uid: string;
  kind: OutboxKind;
  userId: number;
  payload: Record<string, unknown>;
  label: string;
  createdAt: string;
  status: 'bekliyor' | 'hata';
  error?: string;
}
