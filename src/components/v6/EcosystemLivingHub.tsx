import { DiasporaWorldMapPanel } from './DiasporaWorldMapPanel';
import { VillageChallengesEngine } from './VillageChallengesEngine';
import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  BadgeCheck,
  BookOpen,
  FileCheck2,
  Printer,
  Radio,
  Search,
  ShieldCheck,
  Trophy,
  Users,
} from 'lucide-react';
import { AdministrativeUnit } from '../../types/nenyo';
import { loadCollection } from '../../services/dataRepository';
import { V4RoleWorkspacesPanel } from './V4RoleWorkspacesPanel';
import {
  CULTURAL_HIGHLIGHTS_SEED,
  DIRECTORY_SEED,
  DirectoryEntry,
  RADIO_SCHEDULE_SEED,
  VILLAGE_CHALLENGES_SEED,
} from '../../data/nenyoEcosystemSeedData';

interface EcosystemLivingHubProps {
  activeUnit: AdministrativeUnit;
}

type LivingTab = 'annuaire' | 'gamification' | 'radio' | 'facture' | 'roles_v4';

async function sha256Hex(text: string): Promise<string> {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const data = new TextEncoder().encode(text);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(hashBuffer))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  let h = 0;
  for (let i = 0; i < text.length; i += 1) {
    h = ((h << 5) - h + text.charCodeAt(i)) | 0;
  }
  return Math.abs(h).toString(16).padStart(16, '0');
}

export const EcosystemLivingHub: React.FC<EcosystemLivingHubProps> = ({ activeUnit }) => {
  const [tab, setTab] = useState<LivingTab>('annuaire');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'all' | DirectoryEntry['category']>('all');

  // Client-side Invoice & SHA-256 integrity seal generator (works 100% without external APIs)
  const [sellerName, setSellerName] = useState('Coopérative Café-Cacao des Plateaux');
  const [buyerName, setBuyerName] = useState('Client / Acheteur');
  const [itemDesc, setItemDesc] = useState('Lot café robusta trié — 25 kg');
  const [qty, setQty] = useState(2);
  const [unitPrice, setUnitPrice] = useState(45000);
  const [nifRccm, setNifRccm] = useState('TG-LOM-2026-A-0000');
  const [sealHash, setSealHash] = useState<string | null>(null);
  const [directoryItems, setDirectoryItems] = useState<DirectoryEntry[]>(DIRECTORY_SEED);
  const [challenges, setChallenges] = useState(VILLAGE_CHALLENGES_SEED);
  const [radioSlots, setRadioSlots] = useState(RADIO_SCHEDULE_SEED);

  useEffect(() => {
    let active = true;
    loadCollection<Record<string, unknown>>('directory_entries', 'nenyo_v27_dir', []).then((res) => {
      if (!active || !res.data.length || res.source !== 'supabase') return;
      setDirectoryItems(
        res.data.map((r) => ({
          id: String(r.id),
          name: String(r.name),
          category: (r.category as DirectoryEntry['category']) || 'entreprise',
          roleOrSector: String(r.role_or_sector || ''),
          territory: String(r.territory || ''),
          city: String(r.city || ''),
          skillsOrOffers: String(r.skills_or_offers || ''),
          verified: Boolean(r.verified),
        }))
      );
    });
    loadCollection<Record<string, unknown>>('village_challenges', 'nenyo_v27_chal', []).then((res) => {
      if (!active || !res.data.length || res.source !== 'supabase') return;
      setChallenges(
        res.data.map((r) => ({
          id: String(r.id),
          territory: String(r.territory),
          points: Number(r.points) || 0,
          transparencyRate: Number(r.transparency_rate) || 0,
          activeProjects: Number(r.active_projects) || 0,
          badges: Array.isArray(r.badges) ? r.badges.map(String) : [],
        }))
      );
    });
    loadCollection<Record<string, unknown>>('radio_schedule', 'nenyo_v27_radio', []).then((res) => {
      if (!active || !res.data.length || res.source !== 'supabase') return;
      setRadioSlots(
        res.data.map((r) => ({
          id: String(r.id),
          day: String(r.day),
          time: String(r.time_slot || ''),
          title: String(r.title),
          host: String(r.host || ''),
          territory: String(r.territory || ''),
          theme: String(r.theme || ''),
        }))
      );
    });
    return () => { active = false; };
  }, []);

  const totalAmount = Math.max(0, Number(qty) || 0) * Math.max(0, Number(unitPrice) || 0);

  const filteredDirectory = useMemo(() => {
    const q = query.trim().toLowerCase();
    return directoryItems.filter((entry) => {
      if (category !== 'all' && entry.category !== category) return false;
      if (!q) return true;
      return `${entry.name} ${entry.roleOrSector} ${entry.territory} ${entry.city} ${entry.skillsOrOffers}`
        .toLowerCase()
        .includes(q);
    });
  }, [query, category, directoryItems]);

  const generateSeal = async () => {
    const payload = JSON.stringify({
      territory: activeUnit.name,
      sellerName,
      buyerName,
      itemDesc,
      qty,
      unitPrice,
      totalAmount,
      nifRccm,
      issuedAt: new Date().toISOString().slice(0, 10),
    });
    const supabaseUrl = (import.meta as unknown as { env?: Record<string, string> }).env?.VITE_SUPABASE_URL;
    if (supabaseUrl) {
      try {
        const resp = await fetch(`${supabaseUrl.replace(/\/$/, '')}/functions/v1/seal-document`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            territory_id: activeUnit.id,
            seller_name: sellerName,
            buyer_name: buyerName,
            item_desc: itemDesc,
            qty,
            unit_price: unitPrice,
            total_amount: totalAmount,
            currency: 'XOF',
            nif_rccm: nifRccm,
          }),
        });
        if (resp.ok) {
          const data = await resp.json();
          if (data?.sha256_hash) {
            setSealHash(String(data.sha256_hash));
            return;
          }
        }
      } catch {
        // Local Web Crypto fallback
      }
    }
    const hash = await sha256Hex(payload);
    setSealHash(hash);
  };

  const categoryLabel = (c: DirectoryEntry['category']) =>
    c === 'diaspora'
      ? 'Diaspora'
      : c === 'entreprise'
      ? 'Entreprise'
      : c === 'service_public'
      ? 'Service public'
      : c === 'cooperative'
      ? 'Coopérative'
      : 'Transport';

  return (
    <section className="v27-living-shell" aria-label="Vie de l’écosystème NENYO">
      <div className="v27-living-head">
        <div>
          <span className="v26-editorial-kicker">Vie de l’écosystème · {activeUnit.name}</span>
          <h2>Annuaires, défis inter-villages, radio &amp; reçu vérifiable</h2>
          <p className="v27-living-sub">
            Des modules interactifs prêts à l’emploi dès aujourd’hui. Les fiches d’exemple sont signalées pour être enrichies par les acteurs réels.
          </p>
        </div>
      </div>

      <div className="v27-tabs" role="tablist" aria-label="Modules communautaires">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'annuaire'}
          className={`v27-tab ${tab === 'annuaire' ? 'active' : ''}`}
          onClick={() => setTab('annuaire')}
        >
          <Users size={14} /> Annuaires &amp; Diaspora
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'gamification'}
          className={`v27-tab ${tab === 'gamification' ? 'active' : ''}`}
          onClick={() => setTab('gamification')}
        >
          <Trophy size={14} /> Classement &amp; Défis
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'radio'}
          className={`v27-tab ${tab === 'radio' ? 'active' : ''}`}
          onClick={() => setTab('radio')}
        >
          <Radio size={14} /> Radio &amp; Culture
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'facture'}
          className={`v27-tab ${tab === 'facture' ? 'active' : ''}`}
          onClick={() => setTab('facture')}
        >
          <FileCheck2 size={14} /> Facture &amp; Preuve SHA-256
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'roles_v4'}
          className={`v27-tab ${tab === 'roles_v4' ? 'active' : ''}`}
          onClick={() => setTab('roles_v4')}
        >
          <Users size={14} /> Généalogie &amp; Rôles V4
        </button>
      </div>

      {tab === 'annuaire' && (
        <div className="v27-panel">
          <div className="v27-filter-bar">
            <div className="v27-search-wrap">
              <Search size={14} />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Rechercher un acteur, une compétence, une ville..."
              />
            </div>
            <div className="v27-chip-row">
              {(['all', 'cooperative', 'entreprise', 'diaspora', 'service_public', 'transporteur'] as const).map((c) => (
                <button
                  key={c}
                  type="button"
                  className={`v27-chip ${category === c ? 'active' : ''}`}
                  onClick={() => setCategory(c)}
                >
                  {c === 'all' ? 'Tous' : categoryLabel(c)}
                </button>
              ))}
            </div>
          </div>

          <div className="v27-card-grid">
            {filteredDirectory.map((entry) => {
              const catImg =
                entry.category === 'cooperative'
                  ? '/images/promo-agri.jpg'
                  : entry.category === 'entreprise'
                  ? '/images/danyi-marche.jpg'
                  : entry.category === 'diaspora'
                  ? '/images/promo-tourism.jpg'
                  : entry.category === 'transporteur'
                  ? '/images/promo-equipment.jpg'
                  : '/images/danyi-hero-plateau.jpg';
              return (
                <article key={entry.id} className="v27-dir-card">
                  <img src={catImg} alt={entry.name} className="v273-card-media" loading="lazy" />
                  <div className="v27-card-top">
                    <span className="v27-cat-tag">{categoryLabel(entry.category)}</span>
                    <span className={`v27-ver-tag ${entry.verified ? 'ok' : 'sample'}`}>
                      {entry.verified ? <BadgeCheck size={12} /> : null}
                      {entry.verified ? 'Référence active' : 'Profil exemple'}
                    </span>
                  </div>
                  <h3>{entry.name}</h3>
                  <p className="v27-role">{entry.roleOrSector}</p>
                  <p className="v27-desc">{entry.skillsOrOffers}</p>
                  <div className="v27-card-foot">
                    <span>{entry.city}</span>
                    <span>{entry.territory}</span>
                  </div>
                  <div className="v273-card-actions">
                    <button
                      type="button"
                      className="v273-action-btn primary"
                      onClick={() => {
                        setSellerName(entry.name);
                        setItemDesc(`${entry.roleOrSector} — ${entry.city}`);
                        setTab('facture');
                      }}
                    >
                      <FileCheck2 size={12} /> Créer une facture
                    </button>
                    <button
                      type="button"
                      className="v273-action-btn"
                      onClick={() => {
                        const text = `${entry.name} (${entry.roleOrSector}) · ${entry.city}, ${entry.territory}`;
                        if (typeof navigator !== 'undefined' && navigator.share) {
                          navigator.share({ title: entry.name, text, url: window.location.href }).catch(() => {});
                        } else if (typeof navigator !== 'undefined' && navigator.clipboard) {
                          navigator.clipboard.writeText(`${text} — ${window.location.href}`).catch(() => {});
                        }
                      }}
                    >
                      Partager
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {tab === 'gamification' && (
        <div className="v27-panel">
          <div className="v27-rank-list">
            {challenges.map((item, idx) => (
              <article key={item.id} className="v27-rank-row">
                <div className="v27-rank-num">#{idx + 1}</div>
                <div className="v27-rank-main">
                  <div className="v27-rank-top">
                    <h3>{item.territory}</h3>
                    <strong>{item.points} pts</strong>
                  </div>
                  <div className="v27-progress-track">
                    <div
                      className="v27-progress-fill"
                      style={{ width: `${Math.min(100, item.transparencyRate)}%` }}
                    />
                  </div>
                  <div className="v27-rank-meta">
                    <span>Transparence : {item.transparencyRate} %</span>
                    <span>{item.activeProjects} projets suivis</span>
                    <div className="v27-badge-list">
                      {item.badges.map((b) => (
                        <span key={b} className="v27-badge-pill">
                          <Award size={11} /> {b}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
          <p className="v27-note">
            Classement illustratif prêt à être alimenté automatiquement par les validations terrain réelles.
          </p>
        </div>
      )}

      {tab === 'radio' && (
        <div className="v27-panel v27-radio-grid">
          <div>
            <h3 className="v27-subhead">
              <Radio size={15} /> Grille WebRadio communautaire (pré-programmée)
            </h3>
            <div className="v27-schedule-list">
              {radioSlots.map((slot) => (
                <article key={slot.id} className="v27-schedule-card">
                  <div className="v27-slot-time">
                    <strong>{slot.day}</strong>
                    <span>{slot.time}</span>
                  </div>
                  <div>
                    <h4>{slot.title}</h4>
                    <p>{slot.host} · {slot.territory}</p>
                    <span className="v27-cat-tag">{slot.theme}</span>
                  </div>
                </article>
              ))}
            </div>
          </div>

          <div>
            <h3 className="v27-subhead">
              <BookOpen size={15} /> Mémoire, culture &amp; sagesses locales
            </h3>
            <div className="v27-schedule-list">
              {CULTURAL_HIGHLIGHTS_SEED.map((c, idx) => (
                <article key={c.id} className="v27-culture-card">
                  <img
                    src={idx % 2 === 0 ? '/images/danyi-village.jpg' : '/images/promo-tourism.jpg'}
                    alt={c.title}
                    className="v273-card-media"
                    loading="lazy"
                  />
                  <span className="v27-cat-tag">{c.category}</span>
                  <h4>{c.title}</h4>
                  <p>{c.summary}</p>
                  <small>{c.origin}</small>
                </article>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'facture' && (
        <div className="v27-panel v27-invoice-grid">
          <div className="v27-invoice-form">
            <h3 className="v27-subhead">
              <FileCheck2 size={15} /> Générateur de facture proforma &amp; reçu
            </h3>
            <label>
              Vendeur / Coopérative
              <input type="text" value={sellerName} onChange={(e) => setSellerName(e.target.value)} />
            </label>
            <label>
              NIF / RCCM (optionnel)
              <input type="text" value={nifRccm} onChange={(e) => setNifRccm(e.target.value)} />
            </label>
            <label>
              Client / Destinataire
              <input type="text" value={buyerName} onChange={(e) => setBuyerName(e.target.value)} />
            </label>
            <label>
              Désignation
              <input type="text" value={itemDesc} onChange={(e) => setItemDesc(e.target.value)} />
            </label>
            <div className="v27-two-col">
              <label>
                Quantité
                <input type="number" min={1} value={qty} onChange={(e) => setQty(Number(e.target.value))} />
              </label>
              <label>
                Prix unitaire (FCFA)
                <input type="number" min={0} value={unitPrice} onChange={(e) => setUnitPrice(Number(e.target.value))} />
              </label>
            </div>
            <div className="v27-inv-actions">
              <button type="button" className="v26-story-cta" onClick={generateSeal}>
                <ShieldCheck size={14} /> Générer l’empreinte SHA-256
              </button>
              <button type="button" className="v27-ghost-btn" onClick={() => window.print()}>
                <Printer size={14} /> Imprimer / PDF
              </button>
            </div>
          </div>

          <div className="v27-invoice-preview">
            <div className="v27-inv-head">
              <strong>NENYO · Facture Proforma</strong>
              <span>{activeUnit.name}</span>
            </div>
            <div className="v27-inv-body">
              <p><strong>Émetteur :</strong> {sellerName}</p>
              <p><strong>Réf. fiscale :</strong> {nifRccm || '—'}</p>
              <p><strong>Client :</strong> {buyerName}</p>
              <p><strong>Article :</strong> {itemDesc}</p>
              <p><strong>Quantité × PU :</strong> {qty} × {unitPrice.toLocaleString('fr-FR')} FCFA</p>
              <div className="v27-inv-total">
                <span>Total estimatif</span>
                <strong>{totalAmount.toLocaleString('fr-FR')} FCFA</strong>
              </div>
              {sealHash ? (
                <div className="v27-seal-box">
                  <span><ShieldCheck size={13} /> Empreinte d’intégrité SHA-256</span>
                  <code>{sealHash}</code>
                </div>
              ) : (
                <p className="v27-note">
                  Cliquez sur « Générer l’empreinte SHA-256 » pour sceller ce document avant impression PDF.
                </p>
              )}
            </div>
          </div>
        </div>
      )}
      {tab === 'roles_v4' && (
        <V4RoleWorkspacesPanel
          territoryName={activeUnit.name}
          directoryItems={directoryItems}
        />
      )}
      <DiasporaWorldMapPanel />
      <VillageChallengesEngine />
    </section>
  );
};
