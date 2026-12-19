import { SyncQueueItem } from '../types/nenyo';

const DB_NAME = 'nenyo_v6_sync_db';
const STORE_QUEUE = 'sync_queue_v6';

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB indisponible'));
      return;
    }
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_QUEUE)) {
        db.createObjectStore(STORE_QUEUE, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export function generateIdempotencyKey(prefix: string): string {
  const rand =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  return `${prefix}_${rand}`;
}

export async function enqueueOfflineMutation(
  entity: string,
  action: 'INSERT' | 'UPDATE',
  payload: Record<string, unknown>,
  clientVersion = 1
): Promise<SyncQueueItem> {
  const idempotencyKey = generateIdempotencyKey(entity);
  const item: SyncQueueItem = {
    id: `op-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    idempotencyKey,
    entity,
    action,
    clientVersion,
    payload: { ...payload, idempotency_key: idempotencyKey, client_version: clientVersion },
    createdAt: new Date().toISOString(),
    status: 'queued',
    retryCount: 0,
  };

  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_QUEUE, 'readwrite');
      tx.objectStore(STORE_QUEUE).put(item);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Dégradation silencieuse si IndexedDB est bloqué (navigation privée)
  }
  return item;
}

export async function listQueueItems(): Promise<SyncQueueItem[]> {
  try {
    const db = await openDb();
    return await new Promise<SyncQueueItem[]>((resolve, reject) => {
      const tx = db.transaction(STORE_QUEUE, 'readonly');
      const req = tx.objectStore(STORE_QUEUE).getAll();
      req.onsuccess = () => resolve((req.result as SyncQueueItem[]) || []);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return [];
  }
}

export async function updateQueueItem(item: SyncQueueItem): Promise<void> {
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_QUEUE, 'readwrite');
      tx.objectStore(STORE_QUEUE).put(item);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // ignore
  }
}

export const enqueueOperation = enqueueOfflineMutation;
