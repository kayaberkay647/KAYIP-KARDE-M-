import {
  AlertTriangle,
  ArrowDownToLine,
  ArrowLeftRight,
  ArrowUpFromLine,
  ClipboardCheck,
  Database,
  FileSpreadsheet,
  Package,
  PackagePlus,
  Plug,
  Receipt,
  Search,
  ShieldAlert,
  Sparkles,
  Tags,
  Wallet,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { api, errorMessage } from '../api';
import { ColumnChart } from '../components/charts';
import { Badge, Button, Card, Empty, Notice, Stat, StockStatus } from '../components/ui';
import { miktar, onceKi, tarih, tl, tlKisa } from '../format';
import { store, useCan, useStore } from '../store';
import type { Movement } from '../types';

interface Summary {
  urunSayisi: number;
  stokDegeri: { miktar: number; satisDegeri: number; alisDegeri?: number };
  kritikSayisi: number;
  bugunSatis: { islem: number; tutar: number };
  eta: { durum: string; mesaj: string; bitis: string | null; sonBasarili: string | null } | null;
  fiyatUyariSayisi?: number;
  zararSayisi?: number;
  gunlukSatis?: { gun: string; miktar: number; tutar: number }[];
  sonHareketler?: Movement[];
}

function greeting() {
  const h = new Date().getHours();
  return h < 11 ? 'Günaydın' : h < 18 ? 'İyi günler' : 'İyi akşamlar';
}

export function Home() {
  const user = useStore((s) => s.user)!;
  const products = useStore((s) => s.products);
  const online = useStore((s) => s.online);
  const rev = useStore((s) => s.rev);
  const lastCatalogAt = useStore((s) => s.lastCatalogAt);
  const settings = useStore((s) => s.settings);
  const can = useCan();
  const navigate = useNavigate();
  const [ozet, setOzet] = useState<Summary | null>(null);
  const [seeding, setSeeding] = useState(false);

  useEffect(() => {
    if (!online) return;
    let alive = true;
    api<Summary>('/raporlar/ozet')
      .then((r) => alive && setOzet(r))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [online, rev]);

  const critical = useMemo(() => products.filter((p) => p.kritik > 0 && p.toplamStok <= p.kritik).sort((a, b) => a.toplamStok / a.kritik - b.toplamStok / b.kritik), [products]);
  const localValue = useMemo(() => products.reduce((s, p) => s + Math.max(p.toplamStok, 0) * (p.perakende ?? 0), 0), [products]);
  const isTouch = typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches;
  const secure = typeof window !== 'undefined' && window.isSecureContext;

  const seed = async () => {
    setSeeding(true);
    try {
      await api('/ornek-veri', { method: 'POST' });
      await store.refreshCatalog(true);
      store.toast('30 örnek plastik ürün yüklendi. İstediğiniz zaman Yönetim > Genel Ayarlar\'dan silebilirsiniz.');
    } catch (e) {
      store.toast(errorMessage(e), 'hata');
    } finally {
      setSeeding(false);
    }
  };

  const chartData = (ozet?.gunlukSatis ?? []).map((d) => {
    const date = new Date(`${d.gun}T12:00:00`);
    return {
      key: d.gun,
      label: date.toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' }),
      longLabel: date.toLocaleDateString('tr-TR', { weekday: 'long', day: 'numeric', month: 'long' }),
      value: d.tutar,
    };
  });

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>
            {greeting()}, {user.adSoyad.split(' ')[0]}
          </h1>
          <p className="muted">
            {new Date().toLocaleDateString('tr-TR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
            {lastCatalogAt && <> · veriler {onceKi(lastCatalogAt)} güncellendi</>}
          </p>
        </div>
      </div>

      {isTouch && !secure && (
        <Notice tone="uyari" title="Kamera ve çevrimdışı çalışma kapalı">
          Bu cihazda kamerayla barkod okumak ve internet/Wi-Fi kesildiğinde çalışmaya devam etmek için uygulamayı güvenli adresten açın.{' '}
          <Link to="/cihaz">Nasıl yapılır?</Link>
        </Notice>
      )}

      {products.length === 0 ? (
        <Card>
          <Empty
            icon={<Package size={40} />}
            title="Henüz ürün yok"
            text={
              can('yonetim')
                ? 'Ürünleriniz ETA:SQL bağlantısı kurulunca otomatik gelecek. Beklerken uygulamayı örnek ürünlerle deneyebilir veya Excel\'den ürün aktarabilirsiniz.'
                : 'Yönetici ürünleri eklediğinde burada görünecek.'
            }
            action={
              can('yonetim') && (
                <div className="btn-row wrap center">
                  <Button variant="primary" icon={<Plug size={18} />} onClick={() => navigate('/yonetim/eta')}>
                    ETA bağlantısını kur
                  </Button>
                  <Button icon={<Sparkles size={18} />} onClick={seed} loading={seeding}>
                    Örnek ürünlerle dene
                  </Button>
                  <Button icon={<FileSpreadsheet size={18} />} onClick={() => navigate('/excel')}>
                    Excel'den aktar
                  </Button>
                </div>
              )
            }
          />
        </Card>
      ) : (
        <>
          <div className="stats">
            <Stat label="Ürün çeşidi" value={miktar(products.length)} icon={<Package size={16} />} onClick={() => navigate('/urunler')} />
            <Stat
              label="Stok değeri (perakende)"
              value={tlKisa(ozet?.stokDegeri.satisDegeri ?? localValue)}
              sub={ozet?.stokDegeri.alisDegeri !== undefined ? `Alış maliyeti ${tlKisa(ozet.stokDegeri.alisDegeri)}` : undefined}
              icon={<Wallet size={16} />}
              onClick={can('rapor') ? () => navigate('/raporlar') : undefined}
            />
            <Stat
              label="Kritik stok"
              value={critical.length}
              sub={critical.length ? 'ürün azaldı veya bitti' : 'sorun yok'}
              tone={critical.length ? 'warning' : 'good'}
              icon={<AlertTriangle size={16} />}
              onClick={() => navigate('/urunler?kritik=1')}
            />
            {ozet?.fiyatUyariSayisi !== undefined && (
              <Stat
                label="Fiyat uyarısı"
                value={ozet.fiyatUyariSayisi}
                sub={ozet.zararSayisi ? `${ozet.zararSayisi} üründe zararına satış` : 'zararına satış yok'}
                tone={ozet.zararSayisi ? 'critical' : ozet.fiyatUyariSayisi ? 'warning' : 'good'}
                icon={<ShieldAlert size={16} />}
                onClick={() => navigate('/fiyat')}
              />
            )}
            {ozet && (
              <Stat label="Bugünkü satış" value={tlKisa(ozet.bugunSatis.tutar)} sub={`${ozet.bugunSatis.islem} satış hareketi`} icon={<Receipt size={16} />} />
            )}
          </div>

          <div className="quick">
            <Link to="/urunler" className="quick-item">
              <Search size={22} />
              <span>Ürün / fiyat sorgula</span>
            </Link>
            {can('stok_hareket') && (
              <>
                <Link to="/hareket?tur=giris" className="quick-item">
                  <ArrowDownToLine size={22} />
                  <span>Stok girişi</span>
                </Link>
                <Link to="/hareket?tur=satis" className="quick-item">
                  <ArrowUpFromLine size={22} />
                  <span>Satış / çıkış</span>
                </Link>
                <Link to="/hareket?tur=transfer" className="quick-item">
                  <ArrowLeftRight size={22} />
                  <span>Depo transferi</span>
                </Link>
              </>
            )}
            {can('sayim') && (
              <Link to="/sayim" className="quick-item">
                <ClipboardCheck size={22} />
                <span>Sayım yap</span>
              </Link>
            )}
            {can('fiyat_degistir') && (
              <Link to="/fiyat?sekme=toplu" className="quick-item">
                <Tags size={22} />
                <span>Toplu fiyat</span>
              </Link>
            )}
            {can('urun_duzenle') && (
              <Link to="/urunler/yeni" className="quick-item">
                <PackagePlus size={22} />
                <span>Yeni ürün</span>
              </Link>
            )}
          </div>

          {settings.etaEtkin && ozet?.eta && (
            <Card>
              <div className="eta-strip">
                <Database size={20} />
                <div>
                  <strong>ETA:SQL bağlantısı</strong>
                  <div className="muted small">
                    {ozet.eta.durum === 'hata' ? 'Son deneme başarısız: ' : 'Son senkron: '}
                    {ozet.eta.durum === 'hata' ? ozet.eta.mesaj : `${onceKi(ozet.eta.sonBasarili)} · ${ozet.eta.mesaj ?? ''}`}
                  </div>
                </div>
                <Badge tone={ozet.eta.durum === 'hata' ? 'critical' : ozet.eta.durum === 'calisiyor' ? 'brand' : 'good'}>
                  {ozet.eta.durum === 'hata' ? 'Hata' : ozet.eta.durum === 'calisiyor' ? 'Çalışıyor' : 'Bağlı'}
                </Badge>
              </div>
            </Card>
          )}

          {chartData.length > 0 && (
            <Card title="Son 14 günün satışları">
              <ColumnChart data={chartData} format={tl} unitLabel="Günlük satış tutarı (₺)" />
            </Card>
          )}

          <div className="grid-2">
            <Card
              title={
                <>
                  <AlertTriangle size={18} className="text-warning" /> Kritik stoktaki ürünler
                </>
              }
              actions={critical.length > 6 && <Link to="/urunler?kritik=1">Tümü ({critical.length})</Link>}
              pad={false}
            >
              {critical.length === 0 ? (
                <p className="card-body muted">Kritik seviyenin altında ürün yok.</p>
              ) : (
                <ul className="list">
                  {critical.slice(0, 6).map((p) => (
                    <li key={p.id}>
                      <Link to={`/urunler/${p.id}`} className="list-link">
                        <div>
                          <strong>{p.ad}</strong>
                          <small className="muted">
                            {p.kod}
                            {p.raf && ` · Raf ${p.raf}`} · kritik seviye {miktar(p.kritik)}
                          </small>
                        </div>
                        <div className="list-right">
                          <span className="num strong">
                            {miktar(p.toplamStok)} {p.birim}
                          </span>
                          <StockStatus qty={p.toplamStok} kritik={p.kritik} />
                        </div>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </Card>

            {ozet?.sonHareketler && (
              <Card title="Son stok hareketleri" actions={<Link to="/hareketler">Tümü</Link>} pad={false}>
                {ozet.sonHareketler.length === 0 ? (
                  <p className="card-body muted">Henüz hareket yok.</p>
                ) : (
                  <ul className="list">
                    {ozet.sonHareketler.map((m) => (
                      <li key={m.id}>
                        <Link to={`/urunler/${m.urunId}`} className="list-link">
                          <div>
                            <strong>{m.urunAd}</strong>
                            <small className="muted">
                              {m.turAdi} · {m.depoAd} · {m.kullanici ?? '—'} · {tarih(m.tarih)}
                            </small>
                          </div>
                          <span className={`num strong ${m.miktar < 0 ? 'text-out' : 'text-in'}`}>
                            {m.miktar > 0 ? '+' : ''}
                            {miktar(m.miktar)} {m.birim}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </Card>
            )}
          </div>
        </>
      )}
    </div>
  );
}
