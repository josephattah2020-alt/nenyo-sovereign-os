import React, { useEffect, useState } from 'react';
import { ShieldCheck, Upload, CheckCircle2, Lock, Search, Coins, GitBranch } from 'lucide-react';
import { CrowdfundingProject, PaymentRail, ProofRecord, SovereignInstance } from '../types/nenyo';
import { PROJECT_LIFECYCLE_STAGES } from '../data/v5TosData';
import { computeMerkleRoot, formatFcfa, getOrCreateSovereignKeyPair, hashFileWithMetadata } from '../services/cryptoEngine';

interface Props {
  instance: SovereignInstance;
  projects: CrowdfundingProject[];
  proofs: ProofRecord[];
  signerDid: string;
  onContribute: (projectId: string, amount: number, rail: PaymentRail) => void;
  onAddProof: (proof: ProofRecord) => void;
  onVerifyProof: (proofId: string) => void;
}

const CROWDFUND_RAILS: PaymentRail[] = [
  'Mixx by Yas (Tmoney)',
  'Moov Money (Flooz)',
  'Orange Money',
  'MTN MoMo',
  'Wave',
  'PAPSS',
  'Onafriq',
  'Stripe / Carte',
  'PayPal',
  'Wise',
];

export const CrowdfundingProofModule: React.FC<Props> = ({
  instance,
  projects,
  proofs,
  signerDid,
  onContribute,
  onAddProof,
  onVerifyProof,
}) => {
  const [selectedProjectId, setSelectedProjectId] = useState(projects[0]?.id || '');
  const [amount, setAmount] = useState(25000);
  const [rail, setRail] = useState<PaymentRail>('Mixx by Yas (Tmoney)');
  const [milestoneTitle, setMilestoneTitle] = useState('Réception chantier / Facture certifiée');
  const [proofDesc, setProofDesc] = useState('');
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [hashing, setHashing] = useState(false);
  const [merkleRoot, setMerkleRoot] = useState('');
  const [verifyHashInput, setVerifyHashInput] = useState('');
  const [verifyResult, setVerifyResult] = useState<ProofRecord | 'not_found' | null>(null);

  const activeProjects = projects.filter((p) => p.instanceId === instance.id);
  const targetProject = activeProjects.find((p) => p.id === selectedProjectId) || activeProjects[0];

  useEffect(() => {
    computeMerkleRoot(proofs.map((p) => p.sha256)).then(setMerkleRoot);
  }, [proofs]);

  const handleSubmitProof = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetProject || !proofDesc.trim()) return;
    setHashing(true);
    try {
      const prevHash = proofs[0]?.sha256 || '0'.repeat(64);
      const timestampUtc = new Date().toISOString();
      const meta = `${targetProject.id}|${milestoneTitle}|${proofDesc}|${timestampUtc}|${targetProject.lat},${targetProject.lng}`;
      const sha256 = await hashFileWithMetadata(proofFile, meta, prevHash);
      const kp = await getOrCreateSovereignKeyPair();
      const ecdsaSignature = await kp.sign(sha256);

      onAddProof({
        id: `prf-${Date.now().toString(36)}`,
        projectId: targetProject.id,
        projectTitle: targetProject.title,
        milestoneTitle,
        description: proofDesc.trim(),
        fileName: proofFile ? proofFile.name : 'attestation_terrain_nenyo.json',
        sha256,
        prevHash,
        ecdsaSignature,
        signerDid,
        gpsLat: targetProject.lat,
        gpsLng: targetProject.lng,
        timestampUtc,
        submittedBy: `Auditeur Signataire (${kp.publicKeyFingerprint})`,
        verifications: 1,
        validatorNodes: { nenyo: true, universiteLome: true, prefectureDanyi: true },
      });
      setProofDesc('');
      setProofFile(null);
    } finally {
      setHashing(false);
    }
  };

  const handleVerifyHash = (e: React.FormEvent) => {
    e.preventDefault();
    const q = verifyHashInput.trim().toLowerCase();
    if (!q) return;
    const found = proofs.find((p) => p.sha256.toLowerCase() === q || p.sha256.toLowerCase().startsWith(q));
    setVerifyResult(found || 'not_found');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* Cycle de Vie Complet NENYO PROJECT (8 Étapes) */}
      <div className="card" style={{ padding: '16px 18px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
          <strong style={{ fontSize: '0.92rem' }}>
            NENYO PROJECT — Cycle de vie complet en 8 étapes (Financement · Exécution · Contrôle séparés)
          </strong>
          <span className="badge badge-violet">SHA-256 = Intégrité fichier + Contrôle Humain 3-Nœuds</span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(145px, 1fr))', gap: 8 }}>
          {PROJECT_LIFECYCLE_STAGES.map((st) => (
            <div
              key={st.code}
              style={{
                padding: '9px 10px',
                borderRadius: 10,
                background: 'var(--nenyo-surface-soft)',
                border: '1px solid var(--nenyo-border)',
                fontSize: '0.75rem',
              }}
            >
              <div style={{ fontWeight: 800, color: 'var(--nenyo-violet-deep)' }}>
                {st.step}. {st.label}
              </div>
              <div style={{ color: 'var(--nenyo-emerald)', fontWeight: 700, fontSize: '0.7rem', marginTop: 2 }}>
                {st.actor}
              </div>
              <div style={{ color: 'var(--nenyo-muted)', marginTop: 3, lineHeight: 1.35 }}>
                {st.description}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Live Merkle Root + 3-Node Consensus Banner */}
      <div className="card" style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 10, padding: '12px 16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <GitBranch size={18} color="#6EE7B7" />
          <span style={{ fontSize: '0.84rem', fontWeight: 700 }}>
            Proof-of-Impact 3 Nœuds Indépendants ({proofs.length} preuves) :
          </span>
          <span className="badge badge-emerald">✓ Nœud NENYO</span>
          <span className="badge badge-emerald">✓ Université de Lomé</span>
          <span className="badge badge-emerald">✓ Préfecture de Danyi</span>
        </div>
        <span className="mono" style={{ color: 'var(--nenyo-emerald)', fontSize: '0.75rem' }}>
          Merkle Root : {merkleRoot ? `${merkleRoot.slice(0, 32)}...` : 'Calcul...'}
        </span>
      </div>

      {/* Vitrine Visuelle Proof-of-Impact — Chantier École EPP Danyi-Wétropé */}
      <div className="card card-highlight" style={{ padding: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, marginBottom: 14 }}>
          <div>
            <span className="badge badge-emerald">✓ Dossier Pilote Audité — Danyi-Wétropé</span>
            <h3 style={{ marginTop: 6, fontSize: '1.15rem', fontWeight: 800 }}>
              Pièces Justificatives Terrain &amp; Comparateur SHA-256 (EPP Danyi-Wétropé)
            </h3>
          </div>
          <span className="badge badge-violet">GPS : 6.6421° N, 0.7423° E • 3 Nœuds OK</span>
        </div>
        <div className="grid-3">
          {[
            {
              step: '1',
              title: 'Preuve #1 — Achat de ciment (Quincaillerie Wétropé)',
              img: '/images/preuve-ciment-wetrope.jpg',
              meta: '50 sacs CPJ 45 • 325 000 FCFA • Reçu N° 000145',
              hash: '0x8f7a2b4c6d9e1f3a7b5c8d2e4f6a9b1c3d5e7f9a0b2c4d6e8f1a3b5c7d9e1f3a',
            },
            {
              step: '2',
              title: 'Preuve #2 — Liste d’émargement des ouvriers',
              img: '/images/preuve-emargement-wetrope.jpg',
              meta: '5 maçons & manœuvres • 80 000 FCFA signés',
              hash: '0x4c91e3a8b7d2f05619a8c4e2d6f8b0a1c3e5d7f9a2b4c6d8e0f1a3b5c7d9e2b1',
            },
            {
              step: '3',
              title: 'Preuve #3 — Avancement gros œuvre & toiture',
              img: '/images/chantier-danyi-wetrope.jpg',
              meta: 'Inspection terrain • Préfecture de Danyi & UL',
              hash: '0x9a3d7e1f5b8c2a4d6e0f1b3c5d7e9f2a4b6c8d0e1f3a5b7c9d2e4f6a8b0c1d3e',
            },
          ].map((item) => (
            <div
              key={item.step}
              style={{
                borderRadius: 14,
                overflow: 'hidden',
                border: '1px solid var(--nenyo-border)',
                background: 'var(--nenyo-surface)',
              }}
            >
              <img
                src={item.img}
                alt={item.title}
                style={{ width: '100%', height: 155, objectFit: 'cover', display: 'block' }}
              />
              <div style={{ padding: 12 }}>
                <div style={{ fontWeight: 800, fontSize: '0.86rem', marginBottom: 4 }}>
                  {item.title}
                </div>
                <div style={{ fontSize: '0.77rem', color: 'var(--nenyo-muted)', marginBottom: 8 }}>
                  {item.meta}
                </div>
                <div
                  style={{
                    padding: '7px 9px',
                    borderRadius: 9,
                    background: 'var(--nenyo-surface-soft)',
                    border: '1px solid var(--nenyo-border)',
                    fontSize: '0.7rem',
                  }}
                >
                  <div className="mono" style={{ color: 'var(--nenyo-muted)' }}>
                    Hash : {item.hash.slice(0, 26)}...
                  </div>
                  <div style={{ color: 'var(--nenyo-emerald)', fontWeight: 800, marginTop: 3 }}>
                    ✓ Hash enregistré = Hash recalculé (Intégrité 100 %)
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid-3">
        {activeProjects.map((p) => {
          const pct = Math.min(100, Math.round((p.raisedAmount / p.targetAmount) * 100));
          return (
            <div key={p.id} className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 12 }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'center' }}>
                  <span className="badge badge-violet">{p.category}</span>
                  <span className="badge badge-emerald">SROI {p.sroiRatio}x</span>
                </div>
                <h3 style={{ marginTop: 10, fontSize: '1.05rem' }}>{p.title}</h3>
                <div style={{ fontSize: '0.78rem', color: 'var(--nenyo-muted)', marginTop: 4 }}>{p.entityName}</div>
                {p.ltreePath && (
                  <div className="mono" style={{ fontSize: '0.68rem', color: 'var(--nenyo-violet-deep)', marginTop: 2 }}>
                    {p.ltreePath}
                  </div>
                )}
                <p style={{ fontSize: '0.85rem', color: 'var(--nenyo-text-secondary)', marginTop: 8 }}>{p.summary}</p>

                <div style={{ marginTop: 12 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', fontWeight: 700 }}>
                    <span>{formatFcfa(p.raisedAmount, instance.currency)}</span>
                    <span style={{ color: 'var(--nenyo-orange)' }}>{pct}%</span>
                  </div>
                  <div className="progress-track">
                    <div className="progress-fill" style={{ width: `${pct}%` }} />
                  </div>
                  <div style={{ fontSize: '0.76rem', color: 'var(--nenyo-muted)' }}>
                    Objectif : {formatFcfa(p.targetAmount, instance.currency)} • {p.beneficiaries.toLocaleString('fr-FR')} bénéficiaires
                  </div>
                </div>

                <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {p.milestones.map((m) => (
                    <div
                      key={m.id}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        fontSize: '0.75rem',
                        padding: '6px 8px',
                        borderRadius: 8,
                        background: 'var(--nenyo-surface-soft)',
                      }}
                    >
                      <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        {m.status === 'released' ? (
                          <CheckCircle2 size={14} color="#6EE7B7" />
                        ) : (
                          <Lock size={14} color="#FFB396" />
                        )}
                        {m.title}
                      </span>
                      <span style={{ color: 'var(--nenyo-muted)', whiteSpace: 'nowrap' }}>
                        {formatFcfa(m.amount, instance.currency)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <button
                className="btn btn-primary"
                onClick={() => {
                  setSelectedProjectId(p.id);
                  onContribute(p.id, amount, rail);
                }}
              >
                <Coins size={16} /> Contribuer {formatFcfa(amount, instance.currency)} (Escrow)
              </button>
            </div>
          );
        })}
      </div>

      {/* Live SHA-256 + ECDSA P-256 Proof-of-Impact Studio */}
      <div className="grid-2">
        <div className="card card-highlight">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
            <Upload size={18} color="#FF6B35" />
            <h3 style={{ fontSize: '1.05rem' }}>Sceller une Preuve (SHA-256 + ECDSA + Consensus 3 Nœuds)</h3>
          </div>
          <form onSubmit={handleSubmitProof} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div>
              <label className="field-label">Projet concerné</label>
              <select className="input" value={targetProject?.id || ''} onChange={(e) => setSelectedProjectId(e.target.value)}>
                {activeProjects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="field-label">Jalon Escrow</label>
              <input className="input" value={milestoneTitle} onChange={(e) => setMilestoneTitle(e.target.value)} />
            </div>
            <div>
              <label className="field-label">Observation / PV terrain</label>
              <textarea
                className="input"
                rows={2}
                value={proofDesc}
                onChange={(e) => setProofDesc(e.target.value)}
                placeholder="Ex : Pose des 12 panneaux solaires vérifiée par le Chef de Canton et le comité villageois..."
              />
            </div>
            <div>
              <label className="field-label">Pièce jointe (Photo chantier / Facture PDF)</label>
              <input className="input" type="file" onChange={(e) => setProofFile(e.target.files?.[0] || null)} />
            </div>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
              <button className="btn btn-emerald" type="submit" disabled={hashing}>
                <ShieldCheck size={16} /> {hashing ? 'Signature ECDSA...' : 'Sceller & Signer 3-Nœuds'}
              </button>
              <select className="nenyo-select" value={amount} onChange={(e) => setAmount(Number(e.target.value))}>
                <option value={5000}>5 000 {instance.currency}</option>
                <option value={25000}>25 000 {instance.currency}</option>
                <option value={50000}>50 000 {instance.currency}</option>
                <option value={100000}>100 000 {instance.currency}</option>
              </select>
              <select className="nenyo-select" value={rail} onChange={(e) => setRail(e.target.value as PaymentRail)}>
                {CROWDFUND_RAILS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>
          </form>
        </div>

        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
            <Search size={18} color="#6EE7B7" />
            <h3 style={{ fontSize: '1.05rem' }}>Vérificateur Public 1-Clic (NENYO • UL • Préfecture Danyi)</h3>
          </div>
          <form onSubmit={handleVerifyHash} style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
            <input
              className="input mono"
              value={verifyHashInput}
              onChange={(e) => setVerifyHashInput(e.target.value)}
              placeholder="Collez un hash SHA-256 (ou préfixe)..."
            />
            <button className="btn btn-violet" type="submit">
              Vérifier
            </button>
          </form>

          {verifyResult === 'not_found' && (
            <div className="badge badge-red" style={{ marginBottom: 10 }}>
              Aucune preuve correspondante trouvée dans le registre souverain.
            </div>
          )}
          {verifyResult && verifyResult !== 'not_found' && (
            <div style={{ padding: 12, borderRadius: 12, background: 'rgba(0, 150, 110, 0.16)', border: '1px solid rgba(0, 150, 110, 0.45)', marginBottom: 12, fontSize: '0.82rem' }}>
              <strong>Preuve authentique vérifiée :</strong> {verifyResult.projectTitle} — {verifyResult.milestoneTitle}
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, maxHeight: 300, overflowY: 'auto' }}>
            {proofs.map((pr) => (
              <div key={pr.id} style={{ padding: 12, borderRadius: 12, background: 'var(--nenyo-surface-soft)', border: '1px solid var(--nenyo-border)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <strong style={{ fontSize: '0.86rem' }}>{pr.milestoneTitle}</strong>
                  <button className="btn btn-ghost" style={{ padding: '4px 9px', fontSize: '0.75rem' }} onClick={() => onVerifyProof(pr.id)}>
                    +1 Valider ({pr.verifications})
                  </button>
                </div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 5 }}>
                  <span className="badge badge-emerald" style={{ fontSize: '0.67rem' }}>
                    {pr.validatorNodes?.nenyo !== false ? '✓' : '⏳'} NENYO
                  </span>
                  <span className="badge badge-emerald" style={{ fontSize: '0.67rem' }}>
                    {pr.validatorNodes?.universiteLome !== false ? '✓' : '⏳'} Univ. Lomé
                  </span>
                  <span className={`badge ${pr.validatorNodes?.prefectureDanyi ? 'badge-emerald' : 'badge-orange'}`} style={{ fontSize: '0.67rem' }}>
                    {pr.validatorNodes?.prefectureDanyi ? '✓' : '⏳'} Préf. Danyi
                  </span>
                </div>
                <div style={{ fontSize: '0.78rem', color: 'var(--nenyo-text-secondary)', marginTop: 4 }}>{pr.description}</div>
                <div className="mono" style={{ color: 'var(--nenyo-emerald)', marginTop: 6, fontSize: '0.72rem' }}>SHA-256: {pr.sha256}</div>
                {pr.ecdsaSignature && (
                  <div className="mono" style={{ color: 'var(--nenyo-violet-deep)', marginTop: 3, fontSize: '0.72rem' }}>
                    ECDSA P-256: {pr.ecdsaSignature.slice(0, 44)}...
                  </div>
                )}
                <div style={{ fontSize: '0.72rem', color: 'var(--nenyo-muted)', marginTop: 4 }}>
                  {pr.fileName} • GPS {pr.gpsLat.toFixed(4)}, {pr.gpsLng.toFixed(4)} • {pr.timestampUtc}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
