import React, { useEffect, useMemo, useState } from 'react';
import { GitBranch, Globe2, KeyRound, Lock, Plus, ShieldCheck, UserPlus, Users } from 'lucide-react';
import { readLocalCache, writeLocalCache } from '../../services/dataRepository';
import { withDemoFallback } from '../../services/demoConfig';
import { enqueueOfflineMutation } from '../../services/offlineSyncEngine';
import { fetchFromSupabaseTable, persistToSupabaseTable } from '../../services/supabaseClient';
import { DataOriginBadge, DataOriginState } from './DataOriginBadge';

type LifeStatus = 'living' | 'deceased' | 'unknown';
type PrivacyLevel = 'private' | 'family' | 'consent_shared';
type RelationType = 'parent' | 'child' | 'sibling' | 'union' | 'adoption' | 'declared_kin';
type CertaintyStatus = 'declared' | 'documented' | 'corroborated' | 'contested';

interface FamilyPerson {
  personCode: string;
  displayName: string;
  generation: number;
  originTerritory: string;
  lifeStatus: LifeStatus;
  privacyLevel: PrivacyLevel;
  notes: string;
}

interface FamilyRelation {
  id: string;
  fromPersonCode: string;
  toPersonCode: string;
  relationType: RelationType;
  certaintyStatus: CertaintyStatus;
  sourceNote: string;
  consentGranted: boolean;
}

const PEOPLE_KEY = 'nenyo_v31_family_people';
const REL_KEY = 'nenyo_v31_family_relations';

const RELATION_LABELS: Record<RelationType, string> = {
  parent: 'Parent de',
  child: 'Enfant de',
  sibling: 'Frère/Sœur de',
  union: 'Union avec',
  adoption: 'Adoption de',
  declared_kin: 'Parenté déclarée avec',
};

const CERTAINTY_META: Record<CertaintyStatus, { label: string; bg: string; color: string }> = {
  declared: { label: 'Déclaré', bg: '#f1f5f9', color: '#475569' },
  documented: { label: 'Documenté', bg: '#dbeafe', color: '#1d4ed8' },
  corroborated: { label: 'Corroboré', bg: '#dcfce7', color: '#15803d' },
  contested: { label: 'Contesté', bg: '#fee2e2', color: '#b91c1c' },
};

const SEED_PEOPLE: FamilyPerson[] = [
  {
    personCode: 'FAM-P01',
    displayName: 'Ancêtre Kossi (Danyi-Elavanyo)',
    generation: -2,
    originTerritory: 'Canton d’Elavanyo, Danyi',
    lifeStatus: 'deceased',
    privacyLevel: 'family',
    notes: 'Récit familial oral transmis par les aînés.',
  },
  {
    personCode: 'FAM-P02',
    displayName: 'Membre vivant A (profil protégé)',
    generation: 0,
    originTerritory: 'Diaspora · Rattachement volontaire Danyi',
    lifeStatus: 'living',
    privacyLevel: 'private',
    notes: 'Personne vivante : privé par défaut.',
  },
];

const SEED_RELATIONS: FamilyRelation[] = [
  {
    id: 'REL-001',
    fromPersonCode: 'FAM-P01',
    toPersonCode: 'FAM-P02',
    relationType: 'parent',
    certaintyStatus: 'declared',
    sourceNote: 'Mémoire orale familiale',
    consentGranted: true,
  },
];

export const NenyoFamilyGraphHub: React.FC = () => {
  const [people, setPeople] = useState<FamilyPerson[]>(() =>
    withDemoFallback(readLocalCache<FamilyPerson[]>(PEOPLE_KEY), SEED_PEOPLE)
  );
  const [relations, setRelations] = useState<FamilyRelation[]>(() =>
    withDemoFallback(readLocalCache<FamilyRelation[]>(REL_KEY), SEED_RELATIONS)
  );
  const [origin, setOrigin] = useState<DataOriginState>('demo_seed');
  const [inviteCode, setInviteCode] = useState<{ code: string; expiresAt: string } | null>(null);

  const [displayName, setDisplayName] = useState('');
  const [generation, setGeneration] = useState('0');
  const [originTerritory, setOriginTerritory] = useState('');
  const [lifeStatus, setLifeStatus] = useState<LifeStatus>('living');

  const [fromCode, setFromCode] = useState(people[0]?.personCode || 'FAM-P01');
  const [toCode, setToCode] = useState(people[1]?.personCode || 'FAM-P02');
  const [relationType, setRelationType] = useState<RelationType>('parent');
  const [certaintyStatus, setCertaintyStatus] = useState<CertaintyStatus>('declared');
  const [sourceNote, setSourceNote] = useState('');

  const personByCode = useMemo(() => {
    const map = new Map<string, FamilyPerson>();
    people.forEach((p) => map.set(p.personCode, p));
    return map;
  }, [people]);

  useEffect(() => {
    let alive = true;
    void Promise.all([
      fetchFromSupabaseTable<{ person_code: string; display_name: string; generation: number; origin_territory: string; life_status: LifeStatus; privacy_level: PrivacyLevel; notes: string }>(
        'nenyo_family_people',
        '?select=person_code,display_name,generation,origin_territory,life_status,privacy_level,notes&limit=100'
      ),
      fetchFromSupabaseTable<{ id: string; from_person_code: string; to_person_code: string; relation_type: RelationType; certainty_status: CertaintyStatus; source_note: string; consent_granted: boolean }>(
        'nenyo_family_relations',
        '?select=id,from_person_code,to_person_code,relation_type,certainty_status,source_note,consent_granted&limit=200'
      ),
    ]).then(([pRows, rRows]) => {
      if (!alive) return;
      if (Array.isArray(pRows) && pRows.length > 0) {
        const mappedP: FamilyPerson[] = pRows.map((p) => ({
          personCode: p.person_code,
          displayName: p.display_name,
          generation: p.generation,
          originTerritory: p.origin_territory || 'Non renseigné',
          lifeStatus: p.life_status,
          privacyLevel: p.privacy_level,
          notes: p.notes || '',
        }));
        setPeople(mappedP);
        writeLocalCache(PEOPLE_KEY, mappedP);
        setOrigin('server_live');
      }
      if (Array.isArray(rRows) && rRows.length > 0) {
        const mappedR: FamilyRelation[] = rRows.map((r) => ({
          id: r.id,
          fromPersonCode: r.from_person_code,
          toPersonCode: r.to_person_code,
          relationType: r.relation_type,
          certaintyStatus: r.certainty_status,
          sourceNote: r.source_note || '',
          consentGranted: r.consent_granted,
        }));
        setRelations(mappedR);
        writeLocalCache(REL_KEY, mappedR);
        setOrigin('server_live');
      }
    });
    return () => { alive = false; };
  }, []);

  const generateInvite = async () => {
    const rand = Math.random().toString(36).slice(2, 8).toUpperCase();
    const exp = new Date(Date.now() + 72 * 3600 * 1000).toLocaleDateString('fr-FR');
    const code = `NENYO-FAM-${rand}`;
    const expiresIso = new Date(Date.now() + 72 * 3600 * 1000).toISOString();
    setInviteCode({ code, expiresAt: exp });
    const invPayload = { invite_code: code, expires_at: expiresIso, status: 'active' };
    const invRes = await persistToSupabaseTable('nenyo_family_invites', invPayload, 'POST');
    if (invRes.ok) setOrigin('server_live');
    else void enqueueOfflineMutation('nenyo_family_invites', 'INSERT', invPayload);
  };

  const addPerson = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!displayName.trim()) return;
    const personCode = `FAM-P${Math.floor(10 + Math.random() * 89)}`;
    // Confidentialité stricte : toute personne vivante est créée PRIVATE par défaut.
    const privacyLevel: PrivacyLevel = lifeStatus === 'living' ? 'private' : 'family';
    const rec: FamilyPerson = {
      personCode,
      displayName: displayName.trim(),
      generation: Number(generation) || 0,
      originTerritory: originTerritory.trim() || 'Non renseigné',
      lifeStatus,
      privacyLevel,
      notes: '',
    };
    const next = [...people, rec];
    setPeople(next);
    writeLocalCache(PEOPLE_KEY, next);
    const payload = {
      person_code: rec.personCode,
      display_name: rec.displayName,
      generation: rec.generation,
      origin_territory: rec.originTerritory,
      life_status: rec.lifeStatus,
      privacy_level: rec.privacyLevel,
      notes: rec.notes,
    };
    const res = await persistToSupabaseTable('nenyo_family_people', payload, 'POST');
    if (res.ok) setOrigin('server_live');
    else {
      void enqueueOfflineMutation('nenyo_family_people', 'INSERT', payload);
      setOrigin('pending_sync');
    }
    setDisplayName('');
    setOriginTerritory('');
  };

  const addRelation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fromCode || !toCode || fromCode === toCode) return;
    const rec: FamilyRelation = {
      id: `REL-${Date.now().toString(36)}`,
      fromPersonCode: fromCode,
      toPersonCode: toCode,
      relationType,
      certaintyStatus,
      sourceNote: sourceNote.trim() || 'Déclaration familiale interne',
      consentGranted: true,
    };
    const next = [rec, ...relations];
    setRelations(next);
    writeLocalCache(REL_KEY, next);
    const payload = {
      from_person_code: rec.fromPersonCode,
      to_person_code: rec.toPersonCode,
      relation_type: rec.relationType,
      certainty_status: rec.certaintyStatus,
      source_note: rec.sourceNote,
      consent_granted: rec.consentGranted,
    };
    const res = await persistToSupabaseTable('nenyo_family_relations', payload, 'POST');
    if (res.ok) setOrigin('server_live');
    else {
      void enqueueOfflineMutation('nenyo_family_relations', 'INSERT', payload);
      setOrigin('pending_sync');
    }
    setSourceNote('');
  };

  return (
    <div className="v6-card" style={{ marginTop: 14 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
        <div>
          <div className="v6-kicker" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <GitBranch size={13} /> NENYO FAMILY · GÉNÉALOGIE AVANCÉE &amp; DIASPORA (LOT F)
          </div>
          <h3 className="v6-h3">Graphe multi-générationnel, confidentialité par défaut &amp; rattachement volontaire</h3>
        </div>
        <DataOriginBadge state={origin} />
      </div>

      <div style={{ padding: '8px 10px', borderRadius: 8, background: '#eff6ff', border: '1px solid #bfdbfe', fontSize: '0.72rem', color: '#1e3a8a', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <Lock size={13} /> Protection active : toute <strong>personne vivante</strong> est enregistrée en visibilité <strong>Privée</strong> par défaut. Aucun partage public sans consentement.
        </span>
        <button type="button" className="v6-btn-secondary" style={{ fontSize: '0.7rem', padding: '4px 9px', display: 'flex', alignItems: 'center', gap: 4 }} onClick={() => void generateInvite()}>
          <KeyRound size={12} /> Code d’invitation temporaire
        </button>
      </div>

      {inviteCode && (
        <div style={{ padding: '8px 10px', borderRadius: 8, background: '#f0fdf4', border: '1px solid #bbf7d0', fontSize: '0.73rem', color: '#166534', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 6 }}>
          <ShieldCheck size={13} />
          <span>Code familial généré : <strong>{inviteCode.code}</strong> · Valable 72h (expire le {inviteCode.expiresAt}).</span>
        </div>
      )}

      <form onSubmit={(e) => void addPerson(e)} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 6, marginBottom: 10 }}>
        <input
          type="text"
          placeholder="Nom ou désignation *"
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
          style={{ padding: '6px 8px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '0.75rem' }}
          required
        />
        <input
          type="number"
          placeholder="Génération (0 = moi, -1 = parents)"
          value={generation}
          onChange={(e) => setGeneration(e.target.value)}
          style={{ padding: '6px 8px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '0.75rem' }}
        />
        <input
          type="text"
          placeholder="Territoire / Diaspora (volontaire)"
          value={originTerritory}
          onChange={(e) => setOriginTerritory(e.target.value)}
          style={{ padding: '6px 8px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '0.75rem' }}
        />
        <select
          value={lifeStatus}
          onChange={(e) => setLifeStatus(e.target.value as LifeStatus)}
          style={{ padding: '6px 8px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '0.75rem', background: '#fff' }}
        >
          <option value="living">Personne vivante (Privé)</option>
          <option value="deceased">Personne décédée (Famille)</option>
          <option value="unknown">Statut inconnu</option>
        </select>
        <button type="submit" className="v6-btn-primary" style={{ fontSize: '0.74rem', padding: '6px 12px' }}>
          <UserPlus size={13} /> Ajouter membre
        </button>
      </form>

      <form onSubmit={(e) => void addRelation(e)} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 6, marginBottom: 14 }}>
        <select value={fromCode} onChange={(e) => setFromCode(e.target.value)} style={{ padding: '6px 8px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '0.74rem', background: '#fff' }}>
          {people.map((p) => <option key={p.personCode} value={p.personCode}>{p.displayName}</option>)}
        </select>
        <select value={relationType} onChange={(e) => setRelationType(e.target.value as RelationType)} style={{ padding: '6px 8px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '0.74rem', background: '#fff' }}>
          {Object.entries(RELATION_LABELS).map(([k, label]) => <option key={k} value={k}>{label}</option>)}
        </select>
        <select value={toCode} onChange={(e) => setToCode(e.target.value)} style={{ padding: '6px 8px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '0.74rem', background: '#fff' }}>
          {people.map((p) => <option key={p.personCode} value={p.personCode}>{p.displayName}</option>)}
        </select>
        <select value={certaintyStatus} onChange={(e) => setCertaintyStatus(e.target.value as CertaintyStatus)} style={{ padding: '6px 8px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '0.74rem', background: '#fff' }}>
          {Object.entries(CERTAINTY_META).map(([k, meta]) => <option key={k} value={k}>{meta.label}</option>)}
        </select>
        <input
          type="text"
          placeholder="Source / preuve"
          value={sourceNote}
          onChange={(e) => setSourceNote(e.target.value)}
          style={{ padding: '6px 8px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '0.74rem' }}
        />
        <button type="submit" className="v6-btn-secondary" style={{ fontSize: '0.74rem', padding: '6px 10px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
          <Plus size={13} /> Lier
        </button>
      </form>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 10 }}>
        <div>
          <div style={{ fontSize: '0.74rem', fontWeight: 700, color: '#334155', display: 'flex', alignItems: 'center', gap: 5, marginBottom: 6 }}>
            <Users size={13} /> Membres ({people.length})
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {people.map((p) => (
              <div key={p.personCode} style={{ padding: 8, borderRadius: 9, border: '1px solid #e2e8f0', background: '#fff' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 6 }}>
                  <strong style={{ fontSize: '0.78rem' }}>{p.displayName}</strong>
                  <span style={{ fontSize: '0.64rem', fontWeight: 700, padding: '2px 6px', borderRadius: 999, background: p.privacyLevel === 'private' ? '#fef3c7' : '#e0f2fe', color: p.privacyLevel === 'private' ? '#92400e' : '#0369a1' }}>
                    {p.privacyLevel === 'private' ? 'Privé' : p.privacyLevel === 'family' ? 'Famille' : 'Partagé'}
                  </span>
                </div>
                <div style={{ fontSize: '0.7rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: 4, marginTop: 2 }}>
                  <Globe2 size={11} /> G{p.generation >= 0 ? `+${p.generation}` : p.generation} · {p.originTerritory}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div>
          <div style={{ fontSize: '0.74rem', fontWeight: 700, color: '#334155', display: 'flex', alignItems: 'center', gap: 5, marginBottom: 6 }}>
            <GitBranch size={13} /> Liens &amp; niveaux de certitude ({relations.length})
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {relations.map((r) => {
              const meta = CERTAINTY_META[r.certaintyStatus];
              const fromName = personByCode.get(r.fromPersonCode)?.displayName || r.fromPersonCode;
              const toName = personByCode.get(r.toPersonCode)?.displayName || r.toPersonCode;
              return (
                <div key={r.id} style={{ padding: 8, borderRadius: 9, border: '1px solid #e2e8f0', background: '#fff' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                    <span style={{ fontSize: '0.75rem' }}>
                      <strong>{fromName}</strong> {RELATION_LABELS[r.relationType]} <strong>{toName}</strong>
                    </span>
                    <span style={{ fontSize: '0.64rem', fontWeight: 700, padding: '2px 7px', borderRadius: 999, background: meta.bg, color: meta.color }}>
                      {meta.label}
                    </span>
                  </div>
                  <div style={{ fontSize: '0.69rem', color: '#64748b', marginTop: 2 }}>Source : {r.sourceNote}</div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
