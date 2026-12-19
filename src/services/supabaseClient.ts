import { clearSyncedQueue, listPendingMutations } from './offlineSyncEngine';

const CONFIG_KEY = 'nenyo_v2_cloud_config';

export interface SovereignCloudConfig {
  supabaseUrl: string;
  supabaseAnonKey: string;
  aiGatewayUrl: string;
}

export function getCloudConfig(): SovereignCloudConfig {
  const envUrl = (import.meta.env?.VITE_SUPABASE_URL as string) || '';
  const envKey = (import.meta.env?.VITE_SUPABASE_ANON_KEY as string) || '';
  const envAi = (import.meta.env?.VITE_AI_GATEWAY_URL as string) || '';
  try {
    const saved = localStorage.getItem(CONFIG_KEY);
    if (saved) {
      const parsed = JSON.parse(saved) as Partial<SovereignCloudConfig>;
      return {
        supabaseUrl: parsed.supabaseUrl || envUrl,
        supabaseAnonKey: parsed.supabaseAnonKey || envKey,
        aiGatewayUrl: parsed.aiGatewayUrl || envAi,
      };
    }
  } catch {
    // ignore
  }
  return { supabaseUrl: envUrl, supabaseAnonKey: envKey, aiGatewayUrl: envAi };
}

export function saveCloudConfig(cfg: SovereignCloudConfig): void {
  try {
    localStorage.setItem(CONFIG_KEY, JSON.stringify(cfg));
  } catch {
    // ignore
  }
}

export async function flushOfflineQueueToSupabase(): Promise<{
  syncedCount: number;
  mode: 'cloud' | 'local_ready';
  message: string;
}> {
  const pending = await listPendingMutations();
  if (pending.length === 0) {
    return { syncedCount: 0, mode: 'local_ready', message: 'Aucune opération en attente dans IndexedDB.' };
  }

  const cfg = getCloudConfig();
  if (!cfg.supabaseUrl || !cfg.supabaseAnonKey) {
    return {
      syncedCount: 0,
      mode: 'local_ready',
      message: `${pending.length} opération(s) sécurisée(s) dans IndexedDB. Renseignez votre URL/Clé Supabase dans « Replicator & Cloud » pour pousser vers PostgreSQL.`,
    };
  }

  let okCount = 0;
  for (const item of pending) {
    try {
      const res = await fetch(`${cfg.supabaseUrl.replace(/\/$/, '')}/rest/v1/${item.entity}`, {
        method: 'POST',
        headers: {
          apikey: cfg.supabaseAnonKey,
          Authorization: `Bearer ${cfg.supabaseAnonKey}`,
          'Content-Type': 'application/json',
          Prefer: 'return=minimal',
        },
        body: JSON.stringify(item.payload),
      });
      if (res.ok) okCount++;
    } catch {
      // Stop on network error
      break;
    }
  }

  if (okCount === pending.length) {
    await clearSyncedQueue();
    return {
      syncedCount: okCount,
      mode: 'cloud',
      message: `${okCount} opération(s) synchronisée(s) vers PostgreSQL Souverain.`,
    };
  }
  return {
    syncedCount: okCount,
    mode: 'cloud',
    message: `${okCount}/${pending.length} synchronisée(s). Le reste demeure protégé dans IndexedDB.`,
  };
}
