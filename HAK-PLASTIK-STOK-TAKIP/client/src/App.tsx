import { lazy, Suspense, type ReactNode } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router';
import { Layout } from './components/Layout';
import { Spinner, ToastHost } from './components/ui';
import { Home } from './pages/Home';
import { Login, Setup } from './pages/Login';
import { ProductDetail } from './pages/ProductDetail';
import { ProductForm } from './pages/ProductForm';
import { Products } from './pages/Products';
import { MovementPage } from './pages/Movement';
import { useStore } from './store';
import type { Permission } from './types';

const Movements = lazy(() => import('./pages/Movements').then((m) => ({ default: m.Movements })));
const Counts = lazy(() => import('./pages/Counts').then((m) => ({ default: m.Counts })));
const CountDetail = lazy(() => import('./pages/Counts').then((m) => ({ default: m.CountDetail })));
const Prices = lazy(() => import('./pages/Prices').then((m) => ({ default: m.Prices })));
const Reports = lazy(() => import('./pages/Reports').then((m) => ({ default: m.Reports })));
const ExcelPage = lazy(() => import('./pages/ExcelPage').then((m) => ({ default: m.ExcelPage })));
const Admin = lazy(() => import('./pages/Admin').then((m) => ({ default: m.Admin })));
const Account = lazy(() => import('./pages/Account').then((m) => ({ default: m.Account })));
const DeviceSetup = lazy(() => import('./pages/DeviceSetup').then((m) => ({ default: m.DeviceSetup })));

function Guard({ any, children }: { any: Permission[]; children: ReactNode }) {
  const user = useStore((s) => s.user);
  if (!user || !any.some((p) => user.yetkiler.includes(p))) return <Navigate to="/" replace />;
  return <>{children}</>;
}

export function App() {
  const ready = useStore((s) => s.ready);
  const user = useStore((s) => s.user);
  const setupRequired = useStore((s) => s.setupRequired);

  if (!ready) {
    return (
      <div className="boot">
        <img src="/icon.svg" alt="" width={64} height={64} />
        <Spinner text="Yükleniyor…" />
      </div>
    );
  }

  if (!user) {
    return (
      <>
        {setupRequired ? <Setup /> : <Login />}
        <ToastHost />
      </>
    );
  }

  return (
    <BrowserRouter>
      <Suspense fallback={<Spinner text="Yükleniyor…" />}>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="urunler" element={<Products />} />
            <Route
              path="urunler/yeni"
              element={
                <Guard any={['urun_duzenle']}>
                  <ProductForm />
                </Guard>
              }
            />
            <Route path="urunler/:id" element={<ProductDetail />} />
            <Route
              path="urunler/:id/duzenle"
              element={
                <Guard any={['urun_duzenle', 'fiyat_degistir']}>
                  <ProductForm />
                </Guard>
              }
            />
            <Route
              path="hareket"
              element={
                <Guard any={['stok_hareket']}>
                  <MovementPage />
                </Guard>
              }
            />
            <Route
              path="hareketler"
              element={
                <Guard any={['stok_hareket', 'rapor']}>
                  <Movements />
                </Guard>
              }
            />
            <Route
              path="sayim"
              element={
                <Guard any={['sayim']}>
                  <Counts />
                </Guard>
              }
            />
            <Route
              path="sayim/:id"
              element={
                <Guard any={['sayim']}>
                  <CountDetail />
                </Guard>
              }
            />
            <Route
              path="fiyat"
              element={
                <Guard any={['alis_fiyati_gor', 'fiyat_degistir']}>
                  <Prices />
                </Guard>
              }
            />
            <Route
              path="raporlar"
              element={
                <Guard any={['rapor']}>
                  <Reports />
                </Guard>
              }
            />
            <Route
              path="excel"
              element={
                <Guard any={['excel']}>
                  <ExcelPage />
                </Guard>
              }
            />
            <Route
              path="yonetim/:tab?"
              element={
                <Guard any={['yonetim']}>
                  <Admin />
                </Guard>
              }
            />
            <Route path="hesabim" element={<Account />} />
            <Route path="cihaz" element={<DeviceSetup />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
