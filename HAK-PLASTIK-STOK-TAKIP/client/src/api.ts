// Sunucu ile konuşma. Ağ hatası "çevrimdışı" olarak bildirilir.

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export class OfflineError extends Error {
  constructor() {
    super('Sunucuya ulaşılamıyor (çevrimdışı).');
  }
}

type NetListener = (online: boolean) => void;
let netListener: NetListener = () => {};
let unauthorizedListener = () => {};

export function onNetworkChange(fn: NetListener) {
  netListener = fn;
}
export function onUnauthorized(fn: () => void) {
  unauthorizedListener = fn;
}

interface Options {
  method?: string;
  body?: unknown;
  raw?: Blob | ArrayBuffer;
  timeoutMs?: number;
}

async function send(path: string, opts: Options): Promise<Response> {
  const { method = 'GET', body, raw, timeoutMs = 30_000 } = opts;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(`/api${path}`, {
      method,
      credentials: 'same-origin',
      headers: raw ? { 'Content-Type': 'application/octet-stream' } : body !== undefined ? { 'Content-Type': 'application/json' } : undefined,
      body: raw ?? (body !== undefined ? JSON.stringify(body) : undefined),
      signal: ctrl.signal,
    });
    netListener(true);
    return res;
  } catch {
    netListener(false);
    throw new OfflineError();
  } finally {
    clearTimeout(timer);
  }
}

async function check(res: Response, path: string) {
  if (res.ok) return;
  let message = 'İşlem başarısız oldu.';
  try {
    const j = await res.json();
    if (j?.hata) message = j.hata;
  } catch {
    /* JSON değil */
  }
  if (res.status === 401 && !path.startsWith('/giris') && !path.startsWith('/durum')) unauthorizedListener();
  throw new ApiError(res.status, message);
}

export async function api<T = any>(path: string, opts: Options = {}): Promise<T> {
  const res = await send(path, opts);
  await check(res, path);
  return res.json() as Promise<T>;
}

/** Excel gibi dosyaları indirir. */
export async function download(path: string, opts: Options = {}) {
  const res = await send(path, { timeoutMs: 120_000, ...opts });
  await check(res, path);
  const blob = await res.blob();
  const cd = res.headers.get('Content-Disposition') ?? '';
  const m = /filename\*=UTF-8''([^;]+)/i.exec(cd) ?? /filename="?([^";]+)"?/i.exec(cd);
  const name = m ? decodeURIComponent(m[1]) : 'dosya';
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

export const errorMessage = (e: unknown) => (e instanceof Error ? e.message : String(e));
