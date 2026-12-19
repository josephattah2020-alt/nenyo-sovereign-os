import { AuthSession } from '../types/nenyo';
import { listQueueItems, updateQueueItem } from './offlineSyncEngine';

const ACCESS_TOKEN_KEY = 'nenyo_v6_access_token';
const SESSION_KEY = 'nenyo_v6_session';

export interface CloudRuntimeStatus {
  configured: boolean;
  supabaseUrl: string;
  supabaseAnonKey: string;
}

export function getCloudRuntime(): CloudRuntimeStatus {
  const supabaseUrl = ((import.meta.env?.VITE_SUPABASE_URL as string) || '').trim().replace(/\/$/, '');
  const supabaseAnonKey = ((import.meta.env?.VITE_SUPABASE_ANON_KEY as string) || '').trim();
  return {
    configured: Boolean(supabaseUrl && supabaseAnonKey),
    supabaseUrl,
    supabaseAnonKey,
  };
}

export function getAnonymousSession(): AuthSession {
  return {
    authenticated: false,
    mode: 'anonymous',
    userId: null,
    fullName: 'Visiteur',
    email: null,
    role: 'visitor',
    verificationBadge: 'non_verifie',
    affiliations: [],
  };
}

export function loadSavedSession(): AuthSession {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return getAnonymousSession();
    const parsed = JSON.parse(raw) as AuthSession;
    // Sécurité : en mode bac à sable local, interdiction absolue d'élévation de privilège
    if (parsed.mode === 'local_sandbox' && parsed.role !== 'citizen') {
      return getAnonymousSession();
    }
    return parsed;
  } catch {
    return getAnonymousSession();
  }
}

export function persistSession(session: AuthSession, accessToken?: string | null): void {
  try {
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    if (accessToken) {
      localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
    } else if (!session.authenticated) {
      localStorage.removeItem(ACCESS_TOKEN_KEY);
    }
  } catch {
    // ignore
  }
}

export async function signInSupabase(
  email: string,
  password: string
): Promise<{ ok: boolean; session?: AuthSession; error?: string }> {
  const cfg = getCloudRuntime();
  if (!cfg.configured) {
    return {
      ok: false,
      error:
        "Le serveur d'authentification Supabase n'est pas encore configuré sur cet environnement (variables VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY).",
    };
  }

  try {
    const res = await fetch(`${cfg.supabaseUrl}/auth/v1/token?grant_type=password`, {
      method: 'POST',
      headers: {
        apikey: cfg.supabaseAnonKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (!res.ok || !data?.access_token || !data?.user) {
      return { ok: false, error: data?.error_description || data?.msg || 'Identifiants invalides.' };
    }

    const meta = (data.user.user_metadata || {}) as Record<string, string>;
    const appMeta = (data.user.app_metadata || {}) as Record<string, string>;
    // Rôle issu uniquement des app_metadata signées côté serveur (jamais du client)
    const serverRole = (appMeta.nenyo_role as AuthSession['role']) || 'citizen';

    const session: AuthSession = {
      authenticated: true,
      mode: 'supabase',
      userId: data.user.id,
      fullName: meta.full_name || email.split('@')[0],
      email: data.user.email || email,
      role: serverRole,
      verificationBadge: serverRole === 'collectivite' ? 'institution_authentifiee' : 'non_verifie',
      affiliations: [],
    };
    persistSession(session, data.access_token);
    return { ok: true, session };
  } catch {
    return { ok: false, error: 'Impossible de joindre le serveur d’authentification.' };
  }
}

export async function signUpSupabase(
  fullName: string,
  email: string,
  password: string
): Promise<{ ok: boolean; message?: string; error?: string }> {
  const cfg = getCloudRuntime();
  if (!cfg.configured) {
    return {
      ok: false,
      error:
        "Le serveur d'authentification Supabase n'est pas encore configuré sur cet environnement.",
    };
  }
  try {
    const res = await fetch(`${cfg.supabaseUrl}/auth/v1/signup`, {
      method: 'POST',
      headers: {
        apikey: cfg.supabaseAnonKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email,
        password,
        data: { full_name: fullName },
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      return { ok: false, error: data?.msg || data?.error_description || 'Échec de création du compte.' };
    }
    return {
      ok: true,
      message: 'Compte créé. Vérifiez votre boîte e-mail pour confirmer votre inscription avant de vous connecter.',
    };
  } catch {
    return { ok: false, error: 'Erreur réseau lors de la création du compte.' };
  }
}

export async function signOutAll(): Promise<AuthSession> {
  const cfg = getCloudRuntime();
  const token = localStorage.getItem(ACCESS_TOKEN_KEY);
  if (cfg.configured && token) {
    try {
      await fetch(`${cfg.supabaseUrl}/auth/v1/logout`, {
        method: 'POST',
        headers: {
          apikey: cfg.supabaseAnonKey,
          Authorization: `Bearer ${token}`,
        },
      });
    } catch {
      // ignore
    }
  }
  const anon = getAnonymousSession();
  persistSession(anon, null);
  return anon;
}

export async function flushOfflineQueue(): Promise<{
  synced: number;
  conflicts: number;
  pending: number;
  message: string;
}> {
  const items = (await listQueueItems()).filter((i) => i.status === 'queued' || i.status === 'failed');
  if (items.length === 0) {
    return { synced: 0, conflicts: 0, pending: 0, message: 'Aucune opération en attente.' };
  }

  const cfg = getCloudRuntime();
  const token = localStorage.getItem(ACCESS_TOKEN_KEY);
  if (!cfg.configured || !token) {
    return {
      synced: 0,
      conflicts: 0,
      pending: items.length,
      message: `${items.length} opération(s) conservée(s) localement avec clé d'idempotence (en attente de connexion au serveur Supabase).`,
    };
  }

  let synced = 0;
  let conflicts = 0;
  for (const item of items) {
    try {
      const res = await fetch(`${cfg.supabaseUrl}/rest/v1/${item.entity}`, {
        method: item.action === 'INSERT' ? 'POST' : 'PATCH',
        headers: {
          apikey: cfg.supabaseAnonKey,
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
          'Idempotency-Key': item.idempotencyKey,
          Prefer: 'return=minimal',
        },
        body: JSON.stringify(item.payload),
      });
      if (res.ok) {
        synced++;
        await updateQueueItem({ ...item, status: 'synced' });
      } else if (res.status === 409) {
        conflicts++;
        await updateQueueItem({
          ...item,
          status: 'conflict',
          lastError: 'Conflit de version détecté côté serveur (409).',
        });
      } else {
        await updateQueueItem({
          ...item,
          status: 'failed',
          retryCount: item.retryCount + 1,
          lastError: `HTTP ${res.status}`,
        });
      }
    } catch {
      await updateQueueItem({
        ...item,
        status: 'failed',
        retryCount: item.retryCount + 1,
        lastError: 'Réseau indisponible',
      });
      break;
    }
  }

  const remaining = items.length - synced - conflicts;
  return {
    synced,
    conflicts,
    pending: remaining,
    message: `${synced} synchronisée(s), ${conflicts} conflit(s), ${remaining} en attente.`,
  };
}
