import {
  AuthSession,
  CitizenReportRecord,
  CommunityPostRecord,
  EconomyListing,
  ProjectRecord,
} from '../types/nenyo';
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
      error: "Le serveur d'authentification Supabase n'est pas encore configuré sur cet environnement.",
    };
  }
  try {
    const res = await fetch(`${cfg.supabaseUrl}/auth/v1/signup`, {
      method: 'POST',
      headers: {
        apikey: cfg.supabaseAnonKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password, data: { full_name: fullName } }),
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

/**
 * Charge les données temps réel depuis Supabase PostgreSQL si configuré.
 * Retourne null en cas d'absence de configuration ou de panne réseau (fallback canonique).
 */
export async function fetchLiveTerritorialBundle(): Promise<{
  projects: ProjectRecord[];
  listings: EconomyListing[];
  posts: CommunityPostRecord[];
  reports: CitizenReportRecord[];
} | null> {
  const cfg = getCloudRuntime();
  if (!cfg.configured) return null;

  const headers = {
    apikey: cfg.supabaseAnonKey,
    Accept: 'application/json',
  };

  try {
    const [pRes, lRes, cRes] = await Promise.all([
      fetch(`${cfg.supabaseUrl}/rest/v1/projects?select=*&order=created_at.desc&limit=30`, { headers }),
      fetch(`${cfg.supabaseUrl}/rest/v1/economy_listings?select=*&order=created_at.desc&limit=40`, { headers }),
      fetch(`${cfg.supabaseUrl}/rest/v1/community_posts?select=*&order=created_at.desc&limit=30`, { headers }),
    ]);

    if (!pRes.ok || !lRes.ok || !cRes.ok) return null;

    const rawProjects = (await pRes.json()) as Array<Record<string, unknown>>;
    const rawListings = (await lRes.json()) as Array<Record<string, unknown>>;
    const rawPosts = (await cRes.json()) as Array<Record<string, unknown>>;

    const projects: ProjectRecord[] = rawProjects.map((r) => ({
      id: String(r.id),
      unitId: String(r.unit_id || 'tg-danyi'),
      locality: String(r.locality || ''),
      title: String(r.title || ''),
      sector: (String(r.sector || 'Éducation') as ProjectRecord['sector']),
      carrier: String(r.carrier || ''),
      stage: (String(r.stage || 'identification') as ProjectRecord['stage']),
      targetAmount: Number(r.target_amount || 0),
      mobilizedAmount: Number(r.mobilized_amount || 0),
      currency: String(r.currency || 'FCFA'),
      contributorsCount: Number(r.contributors_count || 0),
      imageUrl: String(r.image_url || '/images/chantier-danyi-wetrope.jpg'),
      summary: String(r.summary || ''),
      beneficiaries: String(r.beneficiaries || ''),
      proofs: [],
      provenance: {
        status: (String(r.provenance_status || 'declared') as ProjectRecord['provenance']['status']),
        source: String(r.provenance_source || 'Base Supabase NENYO'),
        updatedAt: String(r.updated_at || new Date().toISOString()).slice(0, 10),
      },
    }));

    const listings: EconomyListing[] = rawListings.map((r) => ({
      id: String(r.id),
      unitId: String(r.unit_id || 'tg-danyi'),
      locality: String(r.locality || ''),
      category: (String(r.category || 'product') as EconomyListing['category']),
      title: String(r.title || ''),
      providerName: String(r.provider_name || ''),
      providerVerified: Boolean(r.provider_verified),
      priceLabel: String(r.price_label || 'Sur devis'),
      workflowLabel: String(r.workflow_label || 'Prendre contact'),
      description: String(r.description || ''),
      imageUrl: r.image_url ? String(r.image_url) : undefined,
      provenance: {
        status: (String(r.provenance_status || 'declared') as EconomyListing['provenance']['status']),
        source: 'Base Supabase NENYO',
        updatedAt: String(r.created_at || new Date().toISOString()).slice(0, 10),
      },
    }));

    const posts: CommunityPostRecord[] = rawPosts.map((r) => ({
      id: String(r.id),
      unitId: String(r.unit_id || 'tg-danyi'),
      authorName: String(r.author_name || 'Membre NENYO'),
      category: (String(r.category || 'entraide') as CommunityPostRecord['category']),
      title: String(r.title || ''),
      body: String(r.body || ''),
      locality: String(r.locality || ''),
      createdAt: String(r.created_at || new Date().toISOString()).slice(0, 10),
      provenanceStatus: (String(r.provenance_status || 'declared') as CommunityPostRecord['provenanceStatus']),
    }));

    return { projects, listings, posts, reports: [] };
  } catch {
    return null;
  }
}

/**
 * Calcule une empreinte cryptographique SHA-256 réelle côté client (Web Crypto)
 * et compresse une photo terrain pour les connexions 2G/3G.
 */
export async function prepareFieldEvidenceFile(file: File): Promise<{
  dataUrl: string;
  sha256Hex: string;
  sizeKb: number;
}> {
  const buf = await file.arrayBuffer();
  let sha256Hex = 'sha256-indisponible';
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const hashBuf = await crypto.subtle.digest('SHA-256', buf);
    sha256Hex = Array.from(new Uint8Array(hashBuf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }

  const dataUrl = await new Promise<string>((resolve) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxW = 960;
        const scale = img.width > maxW ? maxW / img.width : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL('image/jpeg', 0.72));
        } else {
          resolve(String(reader.result || ''));
        }
      };
      img.onerror = () => resolve(String(reader.result || ''));
      img.src = String(reader.result || '');
    };
    reader.onerror = () => resolve('');
    reader.readAsDataURL(file);
  });

  return {
    dataUrl,
    sha256Hex,
    sizeKb: Math.max(1, Math.round((dataUrl.length * 3) / 4 / 1024)),
  };
}

/**
 * Appelle l'Edge Function create-payment-intent lorsque Supabase est configuré.
 */
export async function invokeCreatePaymentIntent(params: {
  idempotencyKey: string;
  projectId: string;
  amount: number;
  currency: string;
  provider: string;
}): Promise<{ ok: boolean; message: string }> {
  const cfg = getCloudRuntime();
  if (!cfg.configured) {
    return {
      ok: false,
      message:
        'Intention enregistrée localement (mode démonstration). Connectez Supabase + PSP_API_KEY pour activer le lien de paiement opérateur.',
    };
  }
  try {
    const token = localStorage.getItem(ACCESS_TOKEN_KEY);
    const res = await fetch(`${cfg.supabaseUrl}/functions/v1/create-payment-intent`, {
      method: 'POST',
      headers: {
        apikey: cfg.supabaseAnonKey,
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        'Content-Type': 'application/json',
        'Idempotency-Key': params.idempotencyKey,
      },
      body: JSON.stringify(params),
    });
    const data = (await res.json()) as { message?: string };
    return {
      ok: res.ok,
      message: data.message || (res.ok ? 'Intention créée côté serveur.' : `Erreur PSP (${res.status}).`),
    };
  } catch {
    return { ok: false, message: 'Serveur de paiement momentanément injoignable.' };
  }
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

// ============================================================================
// NENYO V8.1 — PERSISTANCE TEMPS RÉEL SUPABASE (TABLES V6.4 & V7.0)
// Envoie apikey uniquement (compatible sb_publishable_*), + Bearer si connecté.
// ============================================================================

function buildRestHeaders(includeWrite = false): Record<string, string> | null {
  const cfg = getCloudRuntime();
  if (!cfg.configured) return null;
  const token = localStorage.getItem(ACCESS_TOKEN_KEY);
  return {
    apikey: cfg.supabaseAnonKey,
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    'Content-Type': 'application/json',
    ...(includeWrite ? { Prefer: 'return=minimal' } : {}),
  };
}

export async function fetchExtendedTerritorialState(): Promise<{
  unitThemes: Record<string, { portalTheme?: Record<string, unknown>; featureFlags?: Record<string, boolean>; historyText?: string }>;
  needs: Array<{
    id: string;
    unitId: string;
    relatedUnitIds?: string[];
    requesterName: string;
    requesterType: 'cooperative' | 'commune' | 'association' | 'entreprise' | 'citoyen';
    category: 'equipement' | 'financement' | 'expertise' | 'partenariat' | 'infrastructure' | 'foncier';
    title: string;
    description: string;
    budgetRange?: string;
    urgency: 'normale' | 'prioritaire' | 'urgente';
    createdAt: string;
    status: 'ouvert' | 'en_mise_en_relation' | 'resolu';
  }>;
  events: Array<{
    id: string;
    unitId: string;
    relatedUnitIds?: string[];
    title: string;
    category: 'reunion' | 'festival' | 'formation' | 'diaspora' | 'sport' | 'ceremonie';
    dateLabel: string;
    location: string;
    organizer: string;
    summary: string;
    attendeesCount: number;
    provenanceStatus: 'official' | 'verified' | 'pending_verification' | 'declared' | 'estimated' | 'demo';
  }>;
  media: Array<{
    id: string;
    unitId: string;
    relatedUnitIds?: string[];
    title: string;
    mediaType: 'article' | 'webradio' | 'podcast' | 'webtv' | 'archive';
    editorialSource: 'officiel' | 'journalistique' | 'communautaire';
    authorOrStation: string;
    publishedAt: string;
    durationOrReadTime: string;
    summary: string;
  }>;
} | null> {
  const cfg = getCloudRuntime();
  const headers = buildRestHeaders(false);
  if (!cfg.configured || !headers) return null;

  try {
    const [uRes, nRes, eRes, mRes] = await Promise.all([
      fetch(`${cfg.supabaseUrl}/rest/v1/administrative_units?select=id,portal_theme,feature_flags,history_text&limit=100`, { headers }),
      fetch(`${cfg.supabaseUrl}/rest/v1/territorial_needs?select=*&order=created_at.desc&limit=40`, { headers }),
      fetch(`${cfg.supabaseUrl}/rest/v1/territorial_events?select=*&order=created_at.desc&limit=40`, { headers }),
      fetch(`${cfg.supabaseUrl}/rest/v1/territorial_media?select=*&order=created_at.desc&limit=40`, { headers }),
    ]);

    const unitThemes: Record<string, { portalTheme?: Record<string, unknown>; featureFlags?: Record<string, boolean>; historyText?: string }> = {};
    if (uRes.ok) {
      const rows = (await uRes.json()) as Array<Record<string, unknown>>;
      for (const r of rows) {
        if (r.id) {
          unitThemes[String(r.id)] = {
            portalTheme: (r.portal_theme as Record<string, unknown>) || undefined,
            featureFlags: (r.feature_flags as Record<string, boolean>) || undefined,
            historyText: r.history_text ? String(r.history_text) : undefined,
          };
        }
      }
    }

    const needs = nRes.ok
      ? ((await nRes.json()) as Array<Record<string, unknown>>).map((r) => ({
          id: String(r.id),
          unitId: String(r.unit_id),
          relatedUnitIds: Array.isArray(r.related_unit_ids) ? (r.related_unit_ids as string[]) : [],
          requesterName: String(r.requester_name || 'Acteur local'),
          requesterType: (r.requester_type as 'cooperative' | 'commune' | 'association' | 'entreprise' | 'citoyen') || 'cooperative',
          category: (r.category as 'equipement' | 'financement' | 'expertise' | 'partenariat' | 'infrastructure' | 'foncier') || 'equipement',
          title: String(r.title || ''),
          description: String(r.description || ''),
          budgetRange: r.budget_range ? String(r.budget_range) : undefined,
          urgency: (r.urgency as 'normale' | 'prioritaire' | 'urgente') || 'prioritaire',
          createdAt: String(r.created_at || new Date().toISOString()).slice(0, 10),
          status: (r.status as 'ouvert' | 'en_mise_en_relation' | 'resolu') || 'ouvert',
        }))
      : [];

    const events = eRes.ok
      ? ((await eRes.json()) as Array<Record<string, unknown>>).map((r) => ({
          id: String(r.id),
          unitId: String(r.unit_id),
          relatedUnitIds: Array.isArray(r.related_unit_ids) ? (r.related_unit_ids as string[]) : [],
          title: String(r.title || ''),
          category: (r.category as 'reunion' | 'festival' | 'formation' | 'diaspora' | 'sport' | 'ceremonie') || 'reunion',
          dateLabel: String(r.date_label || ''),
          location: String(r.location || ''),
          organizer: String(r.organizer || ''),
          summary: String(r.summary || ''),
          attendeesCount: Number(r.attendees_count || 1),
          provenanceStatus: (r.provenance_status as 'declared') || 'declared',
        }))
      : [];

    const media = mRes.ok
      ? ((await mRes.json()) as Array<Record<string, unknown>>).map((r) => ({
          id: String(r.id),
          unitId: String(r.unit_id),
          relatedUnitIds: Array.isArray(r.related_unit_ids) ? (r.related_unit_ids as string[]) : [],
          title: String(r.title || ''),
          mediaType: (r.media_type as 'article' | 'webradio' | 'podcast' | 'webtv' | 'archive') || 'article',
          editorialSource: (r.editorial_source as 'officiel' | 'journalistique' | 'communautaire') || 'communautaire',
          authorOrStation: String(r.author_or_station || ''),
          publishedAt: String(r.created_at || new Date().toISOString()).slice(0, 10),
          durationOrReadTime: r.duration_or_read_time ? String(r.duration_or_read_time) : '3 min',
          summary: String(r.summary || ''),
        }))
      : [];

    return { unitThemes, needs, events, media };
  } catch {
    return null;
  }
}

export async function persistToSupabaseTable(
  table: string,
  payload: Record<string, unknown>,
  method: 'POST' | 'PATCH' = 'POST',
  filterQuery = ''
): Promise<{ ok: boolean; status?: number }> {
  const cfg = getCloudRuntime();
  const headers = buildRestHeaders(true);
  if (!cfg.configured || !headers) return { ok: false };
  try {
    const res = await fetch(`${cfg.supabaseUrl}/rest/v1/${table}${filterQuery}`, {
      method,
      headers,
      body: JSON.stringify(payload),
    });
    return { ok: res.ok, status: res.status };
  } catch {
    return { ok: false };
  }
}

export async function fetchFromSupabaseTable<T = Record<string, unknown>>(
  table: string,
  filterQuery = ''
): Promise<T[] | null> {
  const cfg = getCloudRuntime();
  const headers = buildRestHeaders(false);
  if (!cfg.configured || !headers) return null;
  try {
    const res = await fetch(`${cfg.supabaseUrl}/rest/v1/${table}${filterQuery}`, {
      method: 'GET',
      headers,
    });
    if (!res.ok) return null;
    const data = await res.json();
    return Array.isArray(data) ? (data as T[]) : null;
  } catch {
    return null;
  }
}
