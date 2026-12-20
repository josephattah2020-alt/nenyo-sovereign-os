import { fetchFromSupabaseTable, persistToSupabaseTable } from './supabaseClient';

export type DataSourceMode = 'supabase' | 'local-fallback';

export interface RepositoryResult<T> {
  data: T;
  source: DataSourceMode;
  syncedAt: string;
}

/**
 * Dépôt centralisé Supabase-first pour éviter les appels localStorage dispersés.
 * Toute lecture/écriture tente Supabase en priorité et signale honnêtement le mode local.
 */
export async function loadCollection<T>(
  table: string,
  localKey: string,
  fallbackData: T[],
  filterQuery = ''
): Promise<RepositoryResult<T[]>> {
  const remote = await fetchFromSupabaseTable<T>(table, filterQuery);
  if (remote !== null) {
    return {
      data: remote,
      source: 'supabase',
      syncedAt: new Date().toISOString(),
    };
  }
  try {
    const raw = localStorage.getItem(localKey);
    if (raw) {
      const parsed = JSON.parse(raw) as T[];
      if (Array.isArray(parsed)) {
        return { data: parsed, source: 'local-fallback', syncedAt: new Date().toISOString() };
      }
    }
  } catch {
    // ignore storage errors
  }
  return { data: fallbackData, source: 'local-fallback', syncedAt: new Date().toISOString() };
}

export async function saveRecord<T extends Record<string, unknown>>(
  table: string,
  localKey: string,
  record: T
): Promise<{ savedRemote: boolean; status?: number; source: DataSourceMode }> {
  let savedRemote = false;
  let status: number | undefined;
  try {
    const res = await persistToSupabaseTable(table, record);
    savedRemote = Boolean(res?.ok);
    status = res?.status;
  } catch {
    savedRemote = false;
  }
  if (!savedRemote) {
    try {
      const raw = localStorage.getItem(localKey);
      const existing = raw ? (JSON.parse(raw) as T[]) : [];
      localStorage.setItem(localKey, JSON.stringify([record, ...(Array.isArray(existing) ? existing : [])]));
    } catch {
      // ignore storage errors
    }
  }
  return { savedRemote, status, source: savedRemote ? 'supabase' : 'local-fallback' };
}

/**
 * Cache local centralisé (mode hors-ligne PWA uniquement).
 * Aucun composant UI ne doit appeler localStorage directement.
 */
export function readLocalCache<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export function writeLocalCache<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore quota / privacy mode errors
  }
}

export function clearLocalCache(key: string): void {
  try {
    localStorage.removeItem(key);
  } catch {
    // ignore storage errors
  }
}
