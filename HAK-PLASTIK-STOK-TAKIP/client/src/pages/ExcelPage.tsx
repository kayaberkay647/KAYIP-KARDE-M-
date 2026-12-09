import { Download, FileSpreadsheet, FileUp, Upload } from 'lucide-react';
import { useRef, useState } from 'react';
import { api, download, errorMessage } from '../api';
import { Badge, Button, Card, Notice, PageHeader } from '../components/ui';
import { store, useCan } from '../store';

interface ImportRow {
  satir: number;
  kod: string;
  ad: string;
  islem: 'yeni' | 'guncelle' | 'degisiklik_yok' | 'hata';
  mesaj: string;
}
interface ImportResult {
  uygulandi: boolean;
  satirlar: ImportRow[];
  ozet: { yeni: number; guncelle: number; degisiklikYok: number; hata: number };
}

const LABEL: Record<ImportRow['islem'], { text: string; tone: 'good' | 'brand' | 'neutral' | 'critical' }> = {
  yeni: { text: 'Yeni ürün', tone: 'good' },
  guncelle: { text: 'Güncellenecek', tone: 'brand' },
  degisiklik_yok: { text: 'Değişiklik yok', tone: 'neutral' },
  hata: { text: 'Hata', tone: 'critical' },
};

const dl = (path: string) => download(path).catch((e) => store.toast(errorMessage(e), 'hata'));

export function ExcelPage() {
  const can = useCan();
  const fileRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [result, setResult] = useState<ImportResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const send = async (apply: boolean) => {
    if (!file) return;
    setLoading(true);
    setError(null);
    try {
      const r = await api<ImportResult>(`/excel/ice-aktar${apply ? '?uygula=1' : ''}`, { method: 'POST', raw: await file.arrayBuffer(), timeoutMs: 180_000 });
      setResult(r);
      if (apply) {
        store.toast(`Aktarım tamamlandı: ${r.ozet.yeni} yeni, ${r.ozet.guncelle} güncellendi.`);
        await store.refreshCatalog();
        setFile(null);
        if (fileRef.current) fileRef.current.value = '';
      }
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <PageHeader title="Excel" subtitle="Ürün listesini ve raporları Excel'e aktarın, Excel'den ürün yükleyin." />
      <div className="grid-2">
        <Card title="Dışa aktar">
          <div className="stack">
            <Button icon={<Download size={18} />} onClick={() => dl('/excel/urunler')}>
              Ürün listesi (stok ve fiyatlarla)
            </Button>
            {can('rapor') && (
              <>
                <Button icon={<Download size={18} />} onClick={() => dl('/excel/rapor/stok-degeri')}>
                  Stok değeri raporu
                </Button>
                <Button icon={<Download size={18} />} onClick={() => dl('/excel/rapor/en-cok-satanlar?gun=30')}>
                  En çok satanlar (30 gün)
                </Button>
              </>
            )}
            <Button icon={<Download size={18} />} onClick={() => dl('/excel/rapor/kritik-stok')}>
              Kritik stok / sipariş listesi
            </Button>
            {can('alis_fiyati_gor') && (
              <Button icon={<Download size={18} />} onClick={() => dl('/excel/rapor/fiyat-kontrol')}>
                Fiyat uyarıları
              </Button>
            )}
          </div>
        </Card>

        {can('urun_duzenle') && (
          <Card title="Excel'den ürün yükle">
            <div className="stack">
              <p className="muted">
                Şablonu indirip doldurun ya da kendi listenizi kullanın: ilk satırda <b>Kod</b>, <b>Ürün Adı</b>, <b>Barkod</b>, <b>Birim</b>, <b>Kategori</b>, <b>Alış Fiyatı</b>,{' '}
                <b>Perakende Fiyatı</b>, <b>Toptan Fiyatı</b>, <b>KDV %</b>, <b>Kritik Stok</b>, <b>Raf / Konum</b>, <b>Açılış Stoku</b> başlıkları olabilir. Kodu var olan ürünler güncellenir,
                olmayanlar eklenir.
              </p>
              <Button variant="ghost" icon={<FileSpreadsheet size={18} />} onClick={() => dl('/excel/sablon')}>
                Boş şablonu indir
              </Button>
              <label className="file-drop">
                <FileUp size={24} />
                <span>{file ? file.name : 'Excel dosyası seçin (.xlsx)'}</span>
                <input
                  ref={fileRef}
                  type="file"
                  accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                  onChange={(e) => {
                    setFile(e.target.files?.[0] ?? null);
                    setResult(null);
                  }}
                />
              </label>
              {error && <Notice tone="hata">{error}</Notice>}
              <Button variant="primary" icon={<Upload size={18} />} disabled={!file} loading={loading && !result} onClick={() => send(false)}>
                Önizle (henüz kaydetmez)
              </Button>
            </div>
          </Card>
        )}
      </div>

      {result && (
        <Card
          pad={false}
          title={result.uygulandi ? 'Aktarım sonucu' : 'Önizleme'}
          actions={
            !result.uygulandi && (
              <Button variant="primary" disabled={result.ozet.hata > 0 || result.ozet.yeni + result.ozet.guncelle === 0} loading={loading} onClick={() => send(true)}>
                {result.ozet.yeni + result.ozet.guncelle} satırı kaydet
              </Button>
            )
          }
        >
          <div className="card-body">
            <div className="btn-row wrap">
              <Badge tone="good">{result.ozet.yeni} yeni</Badge>
              <Badge tone="brand">{result.ozet.guncelle} güncelleme</Badge>
              <Badge>{result.ozet.degisiklikYok} değişiklik yok</Badge>
              {result.ozet.hata > 0 && <Badge tone="critical">{result.ozet.hata} hata</Badge>}
            </div>
            {result.ozet.hata > 0 && !result.uygulandi && (
              <Notice tone="uyari">Hatalı satırlar düzeltilmeden kayıt yapılamaz. Excel'de düzeltip dosyayı tekrar seçin.</Notice>
            )}
          </div>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th className="num">Satır</th>
                  <th>Kod</th>
                  <th>Ürün</th>
                  <th>Durum</th>
                  <th>Açıklama</th>
                </tr>
              </thead>
              <tbody>
                {result.satirlar
                  .filter((r) => r.islem !== 'degisiklik_yok' || result.satirlar.length < 200)
                  .slice(0, 1000)
                  .map((r) => (
                    <tr key={r.satir}>
                      <td className="num">{r.satir}</td>
                      <td>{r.kod || '(otomatik)'}</td>
                      <td>{r.ad}</td>
                      <td>
                        <Badge tone={LABEL[r.islem].tone}>{LABEL[r.islem].text}</Badge>
                      </td>
                      <td className="small">{r.mesaj}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
