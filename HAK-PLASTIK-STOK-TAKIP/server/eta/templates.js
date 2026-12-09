// ETA:SQL'den veri çekmek için sorgu şablonları.
//
// ÖNEMLİ: ETA:SQL'in tablo ve sütun adları sürüme göre değişebilir ve burada
// tahmini olarak yazılmıştır. Kurulumda "Yönetim > ETA Bağlantısı > Tabloları incele"
// ekranından gerçek adlar kontrol edilip sorgular düzeltilmelidir (ETA bayinizden de
// doğrulatabilirsiniz). Sorgular yalnızca OKUMA yapar (SELECT).

/** Her sorgunun döndürmesi gereken sütun adları (AS ile verilir). */
export const QUERY_COLUMNS = {
  urunler: {
    zorunlu: ['kod', 'ad'],
    istege: ['barkod', 'birim', 'kategori', 'alis_fiyati', 'perakende_fiyati', 'toptan_fiyati', 'kdv_orani', 'aktif'],
    aciklama:
      'Her satır bir ürün (stok kartı). Bir ürünün birden fazla barkodu varsa aynı kod ile birden fazla satır dönebilir.',
  },
  stoklar: {
    zorunlu: ['kod', 'miktar'],
    istege: ['depo_kod', 'depo_ad'],
    aciklama: 'Her satır bir ürünün bir depodaki miktarı. depo_kod yoksa tüm miktar "MERKEZ" depoya yazılır.',
  },
  satislar: {
    zorunlu: ['kod', 'tarih', 'miktar'],
    istege: ['tutar'],
    aciklama:
      'İsteğe bağlı. "En çok satanlar" raporu için ürün bazında günlük satış miktarları. @baslangic parametresi son N günün başlangıç tarihidir.',
  },
};

export const DEFAULT_QUERIES = {
  urunler: `-- ÖRNEK SORGU: Tablo/sütun adlarını ETA veritabanınıza göre kontrol edin.
SELECT
  RTRIM(STKKOD)        AS kod,
  RTRIM(STKCINSI)      AS ad,
  RTRIM(STKBIRIM)      AS birim,
  RTRIM(STKGRUP)       AS kategori,
  STKALISFIYAT         AS alis_fiyati,
  STKSATISFIYAT1       AS perakende_fiyati,
  STKSATISFIYAT2       AS toptan_fiyati,
  STKKDVORAN           AS kdv_orani
FROM STKKART`,
  stoklar: `-- ÖRNEK SORGU: Depo bazında kalan miktar (giriş - çıkış).
SELECT
  RTRIM(STKHARSTKKOD)  AS kod,
  RTRIM(STKHARDEPOKOD) AS depo_kod,
  SUM(STKHARGIRMIK) - SUM(STKHARCIKMIK) AS miktar
FROM STKHAR
GROUP BY STKHARSTKKOD, STKHARDEPOKOD`,
  satislar: '',
};
