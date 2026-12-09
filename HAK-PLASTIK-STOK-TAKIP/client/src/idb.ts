// Cihazda kalıcı depolama (IndexedDB): ürün kataloğu ve gönderilmeyi bekleyen işlemler.
import type { OutboxItem } from './types';

const DB_NAME = 'hak-stok-takip';
let dbPromise: Promise<IDBDatabase> | null = null;

function open(): Promise<IDBDatabase> {
  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains('kv')) db.createObjectStore('kv');
        if (!db.objectStoreNames.contains('outbox')) db.createObjectStore('outbox', { keyPath: 'uid' });
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }
  return dbPromise;
}

function run<T>(store: string, mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest): Promise<T> {
  return open().then(
    (db) =>
      new Promise<T>((resolve, reject) => {
        const tx = db.transaction(store, mode);
        const req = fn(tx.objectStore(store));
        tx.oncomplete = () => resolve(req.result as T);
        tx.onerror = () => reject(tx.error);
        tx.onabort = () => reject(tx.error);
      }),
  );
}

export const kvGet = <T>(key: string) => run<T | undefined>('kv', 'readonly', (s) => s.get(key)).catch(() => undefined);
export const kvSet = (key: string, value: unknown) => run('kv', 'readwrite', (s) => s.put(value, key)).catch(() => undefined);
export const kvDel = (key: string) => run('kv', 'readwrite', (s) => s.delete(key)).catch(() => undefined);
export const kvClear = () => run('kv', 'readwrite', (s) => s.clear()).catch(() => undefined);

export const outboxAll = () => run<OutboxItem[]>('outbox', 'readonly', (s) => s.getAll()).catch(() => [] as OutboxItem[]);
export const outboxPut = (item: OutboxItem) => run('outbox', 'readwrite', (s) => s.put(item));
export const outboxDelete = (uid: string) => run('outbox', 'readwrite', (s) => s.delete(uid)).catch(() => undefined);
