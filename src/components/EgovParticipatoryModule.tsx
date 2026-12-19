import React, { useState } from 'react';
import { FileCheck2, Vote, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { BudgetProposal, CitizenProfile, EgovActRequest, SovereignInstance } from '../types/nenyo';
import { formatFcfa, getOrCreateSovereignKeyPair, sha256Hex } from '../services/cryptoEngine';

interface Props {
  instance: SovereignInstance;
  profile: CitizenProfile;
  acts: EgovActRequest[];
  proposals: BudgetProposal[];
  onCreateAct: (act: EgovActRequest) => void;
  onVoteProposal: (proposalId: string) => void;
}

export const EgovParticipatoryModule: React.FC<Props> = ({
  instance,
  profile,
  acts,
  proposals,
  onCreateAct,
  onVoteProposal,
}) => {
  const [actType, setActType] = useState<EgovActRequest['actType']>('Acte de Naissance');
  const [applicantName, setApplicantName] = useState(profile.fullName);
  const [municipality, setMunicipality] = useState(instance.pilotRegion);

  const instActs = acts.filter((a) => a.instanceId === instance.id);
  const instProposals = proposals.filter((p) => p.instanceId === instance.id);
  const totalVotes = instProposals.reduce((s, p) => s + p.votes, 0) || 1;

  const handleRequestAct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!applicantName.trim()) return;
    const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
    const sha256Cert = await sha256Hex(`${instance.id}|${actType}|${applicantName}|${municipality}|${now}`);
    const kp = await getOrCreateSovereignKeyPair();
    const ecdsaSignature = await kp.sign(sha256Cert);

    onCreateAct({
      id: `act-${Date.now().toString(36)}`,
      instanceId: instance.id,
      actType,
      applicantName: applicantName.trim(),
      municipality: municipality.trim() || instance.pilotRegion,
      status: 'signé_numérique',
      sha256Cert,
      ecdsaSignature,
      createdAt: now,
    });
  };

  return (
    <div className="grid-2">
      {/* E-Gov Civil Acts */}
      <div className="card card-highlight">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
          <FileCheck2 size={20} color="#6EE7B7" />
          <h3 style={{ fontSize: '1.1rem' }}>E-Gouvernement &amp; Actes Civils Signés (ECDSA)</h3>
        </div>
        <p style={{ fontSize: '0.82rem', color: 'var(--nenyo-muted)', marginBottom: 12 }}>
          Déposez une demande d’acte auprès de votre mairie. Chaque récépissé est scellé par empreinte SHA-256 et signature asymétrique ECDSA vérifiable par QR code.
        </p>

        <form onSubmit={handleRequestAct} style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 16 }}>
          <div>
            <label className="field-label">Type d’acte administratif</label>
            <select className="input" value={actType} onChange={(e) => setActType(e.target.value as EgovActRequest['actType'])}>
              <option value="Acte de Naissance">Acte de Naissance (Extrait certifié)</option>
              <option value="Certificat de Résidence">Certificat de Résidence</option>
              <option value="Légalisation">Légalisation de document</option>
              <option value="Attestation Foncière Coutumière">Attestation Foncière Coutumière</option>
            </select>
          </div>
          <div className="grid-2">
            <div>
              <label className="field-label">Titulaire</label>
              <input className="input" value={applicantName} onChange={(e) => setApplicantName(e.target.value)} />
            </div>
            <div>
              <label className="field-label">Mairie / Commune</label>
              <input className="input" value={municipality} onChange={(e) => setMunicipality(e.target.value)} />
            </div>
          </div>
          <button className="btn btn-emerald" type="submit">
            <ShieldCheck size={16} /> Générer Récépissé Numérique Signé
          </button>
        </form>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {instActs.map((a) => (
            <div key={a.id} style={{ padding: 12, borderRadius: 12, background: 'rgba(13,13,43,0.7)', border: '1px solid var(--nenyo-border)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong style={{ fontSize: '0.88rem' }}>{a.actType}</strong>
                <span className="badge badge-emerald">Signé ECDSA</span>
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--nenyo-text-secondary)', marginTop: 4 }}>
                {a.applicantName} • {a.municipality} • {a.createdAt}
              </div>
              <div className="mono" style={{ color: 'var(--nenyo-emerald)', marginTop: 4 }}>
                Cert SHA-256: {a.sha256Cert.slice(0, 38)}...
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Participatory Budget Voting */}
      <div className="card">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
          <Vote size={20} color="#FF6B35" />
          <h3 style={{ fontSize: '1.1rem' }}>Budget Participatif Citoyen (1 DID = 1 Vote)</h3>
        </div>
        <p style={{ fontSize: '0.82rem', color: 'var(--nenyo-muted)', marginBottom: 14 }}>
          Votre identité souveraine <span className="mono">{profile.did}</span> garantit l’unicité anti-doublon de chaque vote communal.
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {instProposals.map((p) => {
            const pct = Math.round((p.votes / totalVotes) * 100);
            return (
              <div key={p.id} style={{ padding: 14, borderRadius: 14, background: 'rgba(13,13,43,0.68)', border: '1px solid var(--nenyo-border)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <span className="badge badge-violet">{p.sector}</span>
                  <span style={{ fontSize: '0.8rem', color: 'var(--nenyo-orange)', fontWeight: 700 }}>
                    {formatFcfa(p.estimatedBudget, instance.currency)}
                  </span>
                </div>
                <strong style={{ display: 'block', marginTop: 8 }}>{p.title}</strong>
                <div className="progress-track">
                  <div className="progress-fill" style={{ width: `${pct}%` }} />
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 }}>
                  <span style={{ fontSize: '0.8rem', color: 'var(--nenyo-muted)' }}>
                    {p.votes} votes ({pct} %)
                  </span>
                  <button
                    className={`btn ${p.votedByCurrentUser ? 'btn-emerald' : 'btn-primary'}`}
                    style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                    disabled={p.votedByCurrentUser}
                    onClick={() => onVoteProposal(p.id)}
                  >
                    {p.votedByCurrentUser ? (
                      <>
                        <CheckCircle2 size={14} /> Vote scellé
                      </>
                    ) : (
                      'Voter avec mon DID'
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
