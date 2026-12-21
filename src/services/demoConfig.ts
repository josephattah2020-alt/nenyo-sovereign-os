// Contrôle centralisé des données de démonstration (NENYO v30.2.0 — Lot 1)
// En production stricte, définir VITE_ENABLE_DEMO_SEEDS=false pour masquer tous les jeux SEED_*.

export function isDemoSeedsEnabled(): boolean {
  try {
    const meta = (import.meta as unknown as { env?: Record<string, string | undefined> }).env;
    if (meta && typeof meta.VITE_ENABLE_DEMO_SEEDS === 'string') {
      return meta.VITE_ENABLE_DEMO_SEEDS.toLowerCase() !== 'false';
    }
  } catch {
    // Exécution hors Vite (tests Node)
  }
  return true;
}

export function withDemoFallback<T>(cached: T[] | null | undefined, demoSeed: T[]): T[] {
  if (Array.isArray(cached) && cached.length > 0) return cached;
  return isDemoSeedsEnabled() ? demoSeed : [];
}
