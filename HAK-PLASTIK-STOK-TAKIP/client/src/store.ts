// Uygulamanın ortak durumu: oturum, ürün kataloğu (cihazda saklanır), bağlantı durumu,
// gönderilmeyi bekleyen işlemler (çevrimdışı kuyruk), bildirimler ve barkod okuyucu yönlendirmesi.
import { useSyncExternalStore } from 'react';
import { ApiError, OfflineError, api, onNetworkChange, onUnauthorized } from './api';
import { norm, uid } from './format';
import { kvClear, kvGet, kvSet, outboxAll, outboxDelete, outboxPut } from './idb';
import type { CatalogSettings, OutboxItem, Permission, Product, User, Warehouse } from './types';

export interface Toast {
  id: number;
  text: string;
  kind: 'basari' | 'hata' | 'bilgi';
  action?: { label: string; run: () => void };
}

interface State {
  ready: boolean;
  setupRequired: boolean;
  secure: boolean;
  appName: string;
  version: string;
  user: User | null;
  products: Product[];
  byId: Map<number, Product>;
  byBarcode: Map<string, Product>;
  byCode: Map<string, Product>;
  warehouses: Warehouse[];
  categories: string[];
  settings: CatalogSettings;
  rev: number;
  lastCatalogAt: number | null;
  catalogLoading: boolean;
  online: boolean;
  outbox: OutboxItem[];
  flushing: boolean;
  toasts: Toast[];
}

const DEFAULT_SETTINGS: CatalogSettings = {
  firmaAdi: 'HAK PLASTİK',
  kdvDahil: true,
  negatifStok: true,
  dusukKarEsigi: 10,
  varsayilanDepoId: null,
  etaEtkin: false,
  fiyatlarEtadan: false,
  stoklarEtadan: false,
};

interface CachedCatalog {
  rev: number;
  permKey: string;
  products: Product[];
  warehouses: Warehouse[];
  categories: string[];
  settings: CatalogSettings;
  savedAt: number;
}

type ScanHandler = (code: string) => boolean;

class Store {
  state: State = {
    ready: false,
    setupRequired: false,
    secure: typeof window !== 'undefined' && window.isSecureContext,
    appName: 'HAK PLASTİK STOK TAKİP',
    version: '',
    user: null,
    products: [],
    byId: new Map(),
    byBarcode: new Map(),
    byCode: new Map(),
    warehouses: [],
    categories: [],
    settings: DEFAULT_SETTINGS,
    rev: 0,
    lastCatalogAt: null,
    catalogLoading: false,
    online: typeof navigator === 'undefined' ? true : navigator.onLine,
    outbox: [],
    flushing: false,
    toasts: [],
  };

  private listeners = new Set<() => void>();
  /** Sunucudan gelen ham ürünler (bekleyen işlemler uygulanmamış hali) */
  private raw = new Map<number, Product>();
  private scanHandlers: ScanHandler[] = [];
  private defaultScan: ScanHandler = () => false;
  private toastId = 0;
  private timer: number | undefined;
  private persistTimer: number | undefined;

  subscribe = (fn: () => void) => {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  };

  private set(partial: Partial<State>) {
    this.state = { ...this.state, ...partial };
    for (const l of this.listeners) l();
  }

  can = (perm: Permission) => !!this.state.user?.yetkiler.includes(perm);

  // ---------------- Başlangıç ve oturum ----------------
  async init() {
    onNetworkChange((online) => {
      if (online !== this.state.online) {
        this.set({ online });
        if (online) void this.sync();
      }
    });
    onUnauthorized(() => {
      if (this.state.user) {
        this.set({ user: null });
        this.toast('Oturumunuz sona erdi. Lütfen tekrar giriş yapın.', 'bilgi');
      }
    });
    window.addEventListener('online', () => void this.sync());
    window.addEventListener('focus', () => void this.sync());
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') void this.sync();
    });

    const cachedUser = await kvGet<User>('kullanici');
    try {
      const d = await api<{ uygulama: string; surum: string; kurulumGerekli: boolean; kullanici: User | null; guvenli: boolean }>('/durum');
      this.set({ appName: d.uygulama, version: d.surum, setupRequired: d.kurulumGerekli, user: d.kullanici });
      if (d.kullanici) await kvSet('kullanici', d.kullanici);
      else await kvSet('kullanici', null);
    } catch (e) {
      // Çevrimdışı: son oturumla devam et
      if (e instanceof OfflineError && cachedUser) this.set({ user: cachedUser, online: false });
    }
    if (this.state.user) await this.afterLogin(this.state.user);
    this.set({ ready: true });
  }

  async afterLogin(user: User) {
    await kvSet('kullanici', user);
    this.set({ user, setupRequired: false });
    await this.loadCachedCatalog();
    const outbox = (await outboxAll()).filter((o) => o.userId === user.id).sort((a, b) => a.createdAt.localeCompare(b.createdAt));
    this.set({ outbox });
    this.rebuild();
    void this.sync();
    window.clearInterval(this.timer);
    this.timer = window.setInterval(() => void this.sync(), 20_000);
  }

  async login(kullaniciAdi: string, sifre: string) {
    const r = await api<{ kullanici: User }>('/giris', { method: 'POST', body: { kullaniciAdi, sifre } });
    await this.afterLogin(r.kullanici);
  }

  async setup(body: { kullaniciAdi: string; adSoyad: string; sifre: string }) {
    const r = await api<{ kullanici: User }>('/kurulum', { method: 'POST', body });
    await this.afterLogin(r.kullanici);
  }

  async logout() {
    try {
      await api('/cikis', { method: 'POST' });
    } catch {
      /* çevrimdışı olabilir */
    }
    window.clearInterval(this.timer);
    await kvSet('kullanici', null);
    this.raw.clear();
    this.set({ user: null, products: [], byId: new Map(), byBarcode: new Map(), byCode: new Map(), rev: 0, outbox: [] });
  }

  /** Cihazdaki tüm önbelleği siler (bekleyen işlemler hariç). */
  async clearDeviceCache() {
    const outbox = await outboxAll();
    await kvClear();
    for (const o of outbox) await outboxPut(o);
    if (this.state.user) await kvSet('kullanici', this.state.user);
    this.raw.clear();
    this.set({ rev: 0 });
    await this.refreshCatalog(true);
  }

  // ---------------- Katalog ----------------
  private permKey() {
    const u = this.state.user;
    return u ? `${u.id}:${[...u.yetkiler].sort().join(',')}` : '';
  }

  private async loadCachedCatalog() {
    const user = this.state.user;
    if (!user) return;
    const cached = await kvGet<CachedCatalog>(`katalog:${user.id}`);
    this.raw.clear();
    if (cached && cached.permKey === this.permKey()) {
      for (const p of cached.products) this.raw.set(p.id, p);
      this.set({ rev: cached.rev, warehouses: cached.warehouses, categories: cached.categories, settings: { ...DEFAULT_SETTINGS, ...cached.settings }, lastCatalogAt: cached.savedAt });
    } else {
      this.set({ rev: 0 });
    }
  }

  private persist() {
    window.clearTimeout(this.persistTimer);
    this.persistTimer = window.setTimeout(() => {
      const user = this.state.user;
      if (!user) return;
      const data: CachedCatalog = {
        rev: this.state.rev,
        permKey: this.permKey(),
        products: [...this.raw.values()],
        warehouses: this.state.warehouses,
        categories: this.state.categories,
        settings: this.state.settings,
        savedAt: this.state.lastCatalogAt ?? Date.now(),
      };
      void kvSet(`katalog:${user.id}`, data);
    }, 400);
  }

  /** Ham ürünlere bekleyen (henüz gönderilmemiş) stok hareketlerini uygulayıp indeksleri kurar. */
  private rebuild() {
    const pending = new Map<number, Map<number, number>>();
    for (const o of this.state.outbox) {
      if (o.kind !== 'hareket' || o.status === 'hata') continue;
      const p = o.payload as { urunId: number; depoId: number; hedefDepoId?: number; tur: string; miktar: number };
      const sign = ['giris', 'iade'].includes(p.tur) ? 1 : -1;
      const add = (pid: number, wid: number, d: number) => {
        let m = pending.get(pid);
        if (!m) pending.set(pid, (m = new Map()));
        m.set(wid, (m.get(wid) ?? 0) + d);
      };
      add(p.urunId, p.depoId, sign * p.miktar);
      if (p.tur === 'transfer' && p.hedefDepoId) add(p.urunId, p.hedefDepoId, p.miktar);
    }
    const products: Product[] = [];
    const byId = new Map<number, Product>();
    const byBarcode = new Map<string, Product>();
    const byCode = new Map<string, Product>();
    for (const rawP of this.raw.values()) {
      if (!rawP.aktif) continue;
      let p = rawP;
      const delta = pending.get(p.id);
      if (delta) {
        const stok = { ...p.stok };
        let total = p.toplamStok;
        for (const [wid, d] of delta) {
          stok[wid] = Math.round(((stok[wid] ?? 0) + d) * 1000) / 1000;
          total += d;
        }
        p = { ...p, stok, toplamStok: Math.round(total * 1000) / 1000 };
      }
      products.push(p);
      byId.set(p.id, p);
      byCode.set(norm(p.kod), p);
      for (const b of p.barkodlar) byBarcode.set(b, p);
    }
    products.sort((a, b) => a.ad.localeCompare(b.ad, 'tr'));
    this.set({ products, byId, byBarcode, byCode });
  }

  async refreshCatalog(full = false) {
    if (!this.state.user || this.state.catalogLoading) return;
    this.set({ catalogLoading: true });
    try {
      const since = full ? 0 : this.state.rev;
      const r = await api<{ rev: number; tam: boolean; urunler: Product[]; depolar: Warehouse[]; ayarlar: CatalogSettings; kategoriler: string[] }>(`/katalog?rev=${since}`, {
        timeoutMs: 120_000,
      });
      if (r.tam) this.raw.clear();
      for (const p of r.urunler) {
        if (p.aktif) this.raw.set(p.id, p);
        else this.raw.delete(p.id);
      }
      this.set({ rev: r.rev, warehouses: r.depolar, settings: r.ayarlar, categories: r.kategoriler, lastCatalogAt: Date.now() });
      if (r.tam || r.urunler.length) this.rebuild();
      this.persist();
    } catch (e) {
      if (!(e instanceof OfflineError) && !(e instanceof ApiError && e.status === 401)) console.warn('Katalog alınamadı', e);
    } finally {
      this.set({ catalogLoading: false });
    }
  }

  /** Bekleyen işlemleri gönder, sonra kataloğu güncelle. */
  async sync() {
    if (!this.state.user) return;
    await this.flush();
    await this.refreshCatalog();
  }

  /** Bir ürünü sunucudan gelen güncel haliyle değiştirir (düzenleme sonrası). */
  upsertProduct(p: Product) {
    if (p.aktif) this.raw.set(p.id, p);
    else this.raw.delete(p.id);
    this.rebuild();
    this.persist();
  }

  findByScan(code: string): Product | undefined {
    const c = code.trim();
    return this.state.byBarcode.get(c) ?? this.state.byCode.get(norm(c));
  }

  // ---------------- Bekleyen işlemler (çevrimdışı kuyruk) ----------------
  async enqueue(kind: OutboxItem['kind'], payload: Record<string, unknown>, label: string) {
    const user = this.state.user;
    if (!user) throw new Error('Oturum yok');
    const item: OutboxItem = { uid: uid(), kind, userId: user.id, payload, label, createdAt: new Date().toISOString(), status: 'bekliyor' };
    item.payload = { ...payload, uid: item.uid, istemciZamani: item.createdAt };
    await outboxPut(item);
    this.set({ outbox: [...this.state.outbox, item] });
    this.rebuild();
    void this.flush();
    return item;
  }

  async removeOutbox(uidValue: string) {
    await outboxDelete(uidValue);
    this.set({ outbox: this.state.outbox.filter((o) => o.uid !== uidValue) });
    this.rebuild();
  }

  async retryOutbox(uidValue: string) {
    const outbox = this.state.outbox.map((o) => (o.uid === uidValue ? { ...o, status: 'bekliyor' as const, error: undefined } : o));
    const item = outbox.find((o) => o.uid === uidValue);
    if (item) await outboxPut(item);
    this.set({ outbox });
    this.rebuild();
    void this.flush();
  }

  async flush() {
    if (this.state.flushing || !this.state.user) return;
    const pending = this.state.outbox.filter((o) => o.status === 'bekliyor');
    if (!pending.length) return;
    this.set({ flushing: true });
    let changed = false;
    try {
      for (const kind of ['hareket', 'sayim'] as const) {
        const items = pending.filter((o) => o.kind === kind);
        if (!items.length) continue;
        const path = kind === 'hareket' ? '/hareketler/toplu' : '/sayim-girisleri/toplu';
        const r = await api<{ sonuclar: { uid: string; tamam: boolean; hata?: string; kalici?: boolean }[] }>(path, {
          method: 'POST',
          body: { islemler: items.map((i) => i.payload) },
        });
        for (const res of r.sonuclar) {
          const item = items.find((i) => i.uid === res.uid);
          if (!item) continue;
          if (res.tamam) {
            await outboxDelete(item.uid);
            this.state = { ...this.state, outbox: this.state.outbox.filter((o) => o.uid !== item.uid) };
            changed = true;
          } else if (res.kalici) {
            const failed = { ...item, status: 'hata' as const, error: res.hata };
            await outboxPut(failed);
            this.state = { ...this.state, outbox: this.state.outbox.map((o) => (o.uid === item.uid ? failed : o)) };
            changed = true;
            this.toast(`Gönderilemedi: ${item.label} — ${res.hata}`, 'hata');
          }
        }
      }
    } catch (e) {
      if (!(e instanceof OfflineError)) console.warn('Bekleyen işlemler gönderilemedi', e);
    } finally {
      this.set({ flushing: false });
      if (changed) {
        this.rebuild();
        await this.refreshCatalog();
      }
    }
  }

  // ---------------- Bildirimler ----------------
  toast(text: string, kind: Toast['kind'] = 'basari', action?: Toast['action']) {
    const id = ++this.toastId;
    this.set({ toasts: [...this.state.toasts, { id, text, kind, action }].slice(-4) });
    window.setTimeout(() => this.dismissToast(id), kind === 'hata' ? 7000 : action ? 6000 : 3500);
  }

  dismissToast(id: number) {
    this.set({ toasts: this.state.toasts.filter((t) => t.id !== id) });
  }

  // ---------------- Barkod okuma yönlendirmesi ----------------
  /** Sayfalar kendi okuma işleyicisini kaydeder (ör. sayım ekranı). En son kaydedilen önce çalışır. */
  pushScanHandler(fn: ScanHandler) {
    this.scanHandlers.push(fn);
    return () => {
      this.scanHandlers = this.scanHandlers.filter((h) => h !== fn);
    };
  }

  setDefaultScanHandler(fn: ScanHandler) {
    this.defaultScan = fn;
  }

  dispatchScan(code: string) {
    const c = code.trim();
    if (!c) return;
    for (let i = this.scanHandlers.length - 1; i >= 0; i--) {
      if (this.scanHandlers[i](c)) return;
    }
    this.defaultScan(c);
  }
}

export const store = new Store();

export function useStore<T>(selector: (s: State) => T): T {
  return useSyncExternalStore(store.subscribe, () => selector(store.state));
}

export const useCan = () => {
  const user = useStore((s) => s.user);
  return (perm: Permission) => !!user?.yetkiler.includes(perm);
};
