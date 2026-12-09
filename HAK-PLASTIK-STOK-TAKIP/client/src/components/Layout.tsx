import {
  ArrowLeftRight,
  BarChart3,
  ClipboardCheck,
  CloudOff,
  FileSpreadsheet,
  History,
  Home,
  LogOut,
  Menu,
  Package,
  RefreshCw,
  ScanBarcode,
  Settings,
  Tags,
  UserCircle,
  X,
} from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router';
import { onceKi, tarih } from '../format';
import { store, useStore } from '../store';
import type { Permission } from '../types';
import { ScannerModal } from './Scanner';
import { Badge, Button, Modal, ToastHost } from './ui';

interface NavItem {
  to: string;
  label: string;
  icon: ReactNode;
  any?: Permission[];
  end?: boolean;
}

const NAV: NavItem[] = [
  { to: '/', label: 'Ana Sayfa', icon: <Home size={20} />, end: true },
  { to: '/urunler', label: 'Ürünler', icon: <Package size={20} /> },
  { to: '/hareket', label: 'Stok Hareketi', icon: <ArrowLeftRight size={20} />, any: ['stok_hareket'] },
  { to: '/hareketler', label: 'Hareket Geçmişi', icon: <History size={20} />, any: ['stok_hareket', 'rapor'] },
  { to: '/sayim', label: 'Sayım', icon: <ClipboardCheck size={20} />, any: ['sayim'] },
  { to: '/fiyat', label: 'Fiyat Kontrol', icon: <Tags size={20} />, any: ['alis_fiyati_gor', 'fiyat_degistir'] },
  { to: '/raporlar', label: 'Raporlar', icon: <BarChart3 size={20} />, any: ['rapor'] },
  { to: '/excel', label: 'Excel', icon: <FileSpreadsheet size={20} />, any: ['excel'] },
  { to: '/yonetim', label: 'Yönetim', icon: <Settings size={20} />, any: ['yonetim'] },
];

function useWedgeScanner() {
  useEffect(() => {
    let buf = '';
    let last = 0;
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) return;
      if (document.body.classList.contains('modal-open')) return;
      const now = performance.now();
      if (now - last > 80) buf = '';
      last = now;
      if (e.key === 'Enter') {
        if (buf.length >= 3) {
          e.preventDefault();
          store.dispatchScan(buf);
        }
        buf = '';
      } else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
        buf += e.key;
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
}

function OutboxModal({ onClose }: { onClose: () => void }) {
  const outbox = useStore((s) => s.outbox);
  const online = useStore((s) => s.online);
  return (
    <Modal title="Gönderilmeyi bekleyen işlemler" onClose={onClose}>
      {!online && <p className="muted">Sunucuya bağlantı yok. İşlemler bu cihazda saklanıyor ve bağlantı gelince otomatik gönderilecek.</p>}
      {outbox.length === 0 ? (
        <p>Bekleyen işlem yok. Her şey gönderildi.</p>
      ) : (
        <ul className="outbox-list">
          {outbox.map((o) => (
            <li key={o.uid}>
              <div>
                <strong>{o.label}</strong>
                <small className="muted">{tarih(o.createdAt)}</small>
                {o.status === 'hata' && <small className="text-critical">{o.error}</small>}
              </div>
              <div className="row-actions">
                {o.status === 'hata' ? (
                  <>
                    <Button size="sm" onClick={() => store.retryOutbox(o.uid)}>
                      Tekrar dene
                    </Button>
                    <Button size="sm" variant="danger" onClick={() => store.removeOutbox(o.uid)}>
                      Sil
                    </Button>
                  </>
                ) : (
                  <Badge tone="warning">Bekliyor</Badge>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </Modal>
  );
}

function SyncStatus() {
  const online = useStore((s) => s.online);
  const outbox = useStore((s) => s.outbox);
  const loading = useStore((s) => s.catalogLoading || s.flushing);
  const last = useStore((s) => s.lastCatalogAt);
  const [open, setOpen] = useState(false);
  const failed = outbox.filter((o) => o.status === 'hata').length;
  return (
    <>
      <button className="sync-status" onClick={() => (outbox.length ? setOpen(true) : void store.sync())} title={`Son güncelleme: ${onceKi(last)}`}>
        {!online ? (
          <Badge tone="warning" icon={<CloudOff size={14} />}>
            Çevrimdışı
          </Badge>
        ) : loading ? (
          <RefreshCw size={16} className="spin muted" />
        ) : (
          <span className="dot-online" aria-label="Bağlı" />
        )}
        {outbox.length > 0 && (
          <Badge tone={failed ? 'critical' : 'warning'}>
            {outbox.length} bekliyor{failed ? ` (${failed} hata)` : ''}
          </Badge>
        )}
      </button>
      {open && <OutboxModal onClose={() => setOpen(false)} />}
    </>
  );
}

export function Layout() {
  const user = useStore((s) => s.user)!;
  const settings = useStore((s) => s.settings);
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scan, setScan] = useState(false);
  const can = (p: Permission) => user.yetkiler.includes(p);
  const items = NAV.filter((n) => !n.any || n.any.some(can));
  useWedgeScanner();

  useEffect(() => setMenuOpen(false), [location.pathname]);

  useEffect(() => {
    store.setDefaultScanHandler((code) => {
      const p = store.findByScan(code);
      if (p) navigate(`/urunler/${p.id}`);
      else
        store.toast(
          `Barkod bulunamadı: ${code}`,
          'hata',
          store.can('urun_duzenle') ? { label: 'Yeni ürün ekle', run: () => navigate(`/urunler/yeni?barkod=${encodeURIComponent(code)}`) } : undefined,
        );
      return true;
    });
  }, [navigate]);

  const bottom = [items[0], items[1], null, items.find((i) => i.to === '/hareket') ?? items.find((i) => i.to === '/sayim') ?? items.find((i) => i.to === '/fiyat')].filter(
    (x) => x !== undefined,
  );

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand">
          <img src="/icon.svg" alt="" width={36} height={36} />
          <div>
            <strong>{settings.firmaAdi || 'HAK PLASTİK'}</strong>
            <span>STOK TAKİP</span>
          </div>
        </div>
        <nav>
          {items.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.end} className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
              {n.icon}
              <span>{n.label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-foot">
          <NavLink to="/hesabim" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
            <UserCircle size={20} />
            <span>
              {user.adSoyad}
              <small>{user.rolAdi}</small>
            </span>
          </NavLink>
          <button className="nav-item" onClick={() => void store.logout()}>
            <LogOut size={20} />
            <span>Çıkış</span>
          </button>
        </div>
      </aside>

      <div className="app-main">
        <header className="topbar">
          <button className="icon-btn only-mobile" onClick={() => setMenuOpen(true)} aria-label="Menü">
            <Menu size={22} />
          </button>
          <div className="topbar-brand only-mobile">
            <img src="/icon.svg" alt="" width={28} height={28} />
            <strong>HAK Stok</strong>
          </div>
          <div className="topbar-spacer" />
          <SyncStatus />
          <Button variant="primary" icon={<ScanBarcode size={18} />} onClick={() => setScan(true)} className="only-desktop">
            Barkod Okut
          </Button>
        </header>
        <main className="content">
          <Outlet />
        </main>
      </div>

      <nav className="bottombar">
        {bottom.map((n, i) =>
          n === null ? (
            <button key="scan" className="bottom-scan" onClick={() => setScan(true)} aria-label="Barkod okut">
              <ScanBarcode size={26} />
            </button>
          ) : (
            <NavLink key={n.to} to={n.to} end={n.end} className={({ isActive }) => `bottom-item ${isActive ? 'active' : ''}`}>
              {n.icon}
              <span>{n.label === 'Stok Hareketi' ? 'Hareket' : n.label}</span>
            </NavLink>
          ),
        )}
        <button className="bottom-item" onClick={() => setMenuOpen(true)}>
          <Menu size={20} />
          <span>Menü</span>
        </button>
        {bottom.length < 4 && <span />}
      </nav>

      {menuOpen && (
        <div className="drawer-backdrop" onClick={() => setMenuOpen(false)}>
          <div className="drawer" onClick={(e) => e.stopPropagation()}>
            <div className="drawer-head">
              <div className="brand">
                <img src="/icon.svg" alt="" width={32} height={32} />
                <div>
                  <strong>{settings.firmaAdi || 'HAK PLASTİK'}</strong>
                  <span>STOK TAKİP</span>
                </div>
              </div>
              <button className="icon-btn" onClick={() => setMenuOpen(false)} aria-label="Kapat">
                <X size={22} />
              </button>
            </div>
            <nav>
              {items.map((n) => (
                <NavLink key={n.to} to={n.to} end={n.end} className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
                  {n.icon}
                  <span>{n.label}</span>
                </NavLink>
              ))}
              <NavLink to="/hesabim" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
                <UserCircle size={20} />
                <span>
                  {user.adSoyad}
                  <small>{user.rolAdi}</small>
                </span>
              </NavLink>
              <button className="nav-item" onClick={() => void store.logout()}>
                <LogOut size={20} />
                <span>Çıkış</span>
              </button>
            </nav>
          </div>
        </div>
      )}

      {scan && (
        <ScannerModal
          onClose={() => setScan(false)}
          onDetected={(code) => {
            setScan(false);
            store.dispatchScan(code);
          }}
        />
      )}
      <ToastHost />
    </div>
  );
}
