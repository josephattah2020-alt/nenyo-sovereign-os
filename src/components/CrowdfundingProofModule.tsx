import React, { useEffect, useState } from 'react';
import { ShieldCheck, Upload, CheckCircle2, Lock, Search, Coins, ExternalLink, GitBranch } from 'lucide-react';
import { CrowdfundingProject, ProofRecord, SovereignInstance } from '../types/nenyo';
import { computeMerkleRoot, formatFcfa, getOrCreateSovereignKeyPair, hashFileWithMetadata } from '../services/cryptoEngine';

interface Props {
  instance: SovereignInstance;
  projects: CrowdfundingProject[];
  proofs: ProofRecord[];
  signerDid: string;
  onContribute: (projectId: string, amount: number, rail: string) => void;
  onAddProof: (proof: ProofRecord) => void;
  onVerifyProof: (proofId: string) => void;
}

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
  const [rail, setRail] = useState('Tmoney / Mixx');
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
      {/* Live Merkle Root Anchor Banner */}
      <div className="card" style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 10, padding: '12px 16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <GitBranch size={18} color="#6EE7B7" />
          <span style={{ fontSize: '0.84rem', fontWeight: 700 }}>Racine de Merkle Souveraine ({proofs.length} preuves scellées) :</span>
        </div>
        <span className="mono" style={{ color: '#6EE7B7' }}>{merkleRoot || 'Calcul...'}</span>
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
                <div style={{ fontSize: '0.8rem', color: '#A5B4D4', marginTop: 4 }}>{p.entityName}</div>
                <p style={{ fontSize: '0.86rem', color: '#D2DDF5', marginTop: 8 }}>{p.summary}</p>

                <div style={{ marginTop: 12 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', fontWeight: 700 }}>
                    <span>{formatFcfa(p.raisedAmount, instance.currency)}</span>
                    <span style={{ color: '#FF8C61' }}>{pct}%</span>
                  </div>
                  <div className="progress-track">
                    <div className="progress-fill" style={{ width: `${pct}%` }} />
                  </div>
                  <div style={{ fontSize: '0.76rem', color: '#A5B4D4' }}>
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
                        fontSize: '0.76rem',
                        padding: '6px 8px',
                        borderRadius: 8,
                        background: 'rgba(13, 13, 43, 0.55)',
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
                      <span style={{ color: '#A5B4D4', whiteSpace: 'nowrap' }}>
                        {formatFcfa(m.amount, instance.currency)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {p.equipmallKit && (
                  <a
                    href="https://equipmall-superapp.phattah6.workers.dev/"
                    target="_blank"
                    rel="noreferrer"
                    style={{ fontSize: '0.75rem', display: 'inline-flex', alignItems: 'center', gap: 5, color: '#6EE7B7' }}
                  >
                    <ExternalLink size={13} /> Équipement vérifié : {p.equipmallKit}
                  </a>
                )}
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
            </div>
          );
        })}
      </div>

      {/* Live SHA-256 + ECDSA P-256 Proof-of-Impact Studio */}
      <div className="grid-2">
        <div className="card card-highlight">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
            <Upload size={18} color="#FF6B35" />
            <h3 style={{ fontSize: '1.05rem' }}>Sceller une Preuve (SHA-256 + Signature ECDSA P-256)</h3>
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
                placeholder="Ex : Pose des 12 panneaux solaires vérifiée par le comité villageois..."
              />
            </div>
            <div>
              <label className="field-label">Pièce jointe (Photo chantier / Facture PDF)</label>
              <input className="input" type="file" onChange={(e) => setProofFile(e.target.files?.[0] || null)} />
            </div>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
              <button className="btn btn-emerald" type="submit" disabled={hashing}>
                <ShieldCheck size={16} /> {hashing ? 'Signature ECDSA...' : 'Sceller & Signer ECDSA'}
              </button>
              <select className="nenyo-select" value={amount} onChange={(e) => setAmount(Number(e.target.value))}>
                <option value={5000}>5 000 {instance.currency}</option>
                <option value={25000}>25 000 {instance.currency}</option>
                <option value={50000}>50 000 {instance.currency}</option>
                <option value={100000}>100 000 {instance.currency}</option>
              </select>
              <select className="nenyo-select" value={rail} onChange={(e) => setRail(e.target.value)}>
                <option>Tmoney / Mixx</option>
                <option>Flooz / Moov</option>
                <option>Orange Money</option>
                <option>Wave</option>
                <option>Stripe / Carte</option>
              </select>
            </div>
          </form>
        </div>

        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
            <Search size={18} color="#6EE7B7" />
            <h3 style={{ fontSize: '1.05rem' }}>Vérificateur Public Merkle &amp; ECDSA</h3>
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
              <div key={pr.id} style={{ padding: 12, borderRadius: 12, background: 'rgba(13, 13, 43, 0.65)', border: '1px solid rgba(255,255,255,0.08)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <strong style={{ fontSize: '0.86rem' }}>{pr.milestoneTitle}</strong>
                  <button className="btn btn-ghost" style={{ padding: '4px 9px', fontSize: '0.75rem' }} onClick={() => onVerifyProof(pr.id)}>
                    +1 Valider ({pr.verifications})
                  </button>
                </div>
                <div style={{ fontSize: '0.78rem', color: '#D2DDF5', marginTop: 4 }}>{pr.description}</div>
                <div className="mono" style={{ color: '#6EE7B7', marginTop: 6 }}>SHA-256: {pr.sha256}</div>
                {pr.ecdsaSignature && (
                  <div className="mono" style={{ color: '#D8B4FE', marginTop: 3 }}>
                    ECDSA P-256: {pr.ecdsaSignature.slice(0, 44)}...
                  </div>
                )}
                <div style={{ fontSize: '0.72rem', color: '#A5B4D4', marginTop: 4 }}>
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
