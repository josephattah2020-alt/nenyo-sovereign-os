import React, { useState } from 'react';
import { ShieldAlert, CheckCircle2, XCircle, Building2, Lock, FileCheck2, Activity, Award } from 'lucide-react';
import {
  AdminAuditLog,
  CivicReport,
  CrowdfundingProject,
  EgovActRequest,
  KybApplication,
  ProofRecord,
  SovereignInstance,
  TerritoryNode,
} from '../types/nenyo';
import { formatFcfa } from '../services/cryptoEngine';

interface Props {
  instance: SovereignInstance;
  projects: CrowdfundingProject[];
  proofs: ProofRecord[];
  reports: CivicReport[];
  egovActs: EgovActRequest[];
  kybApps: KybApplication[];
  auditLogs: AdminAuditLog[];
  territoryNodes: TerritoryNode[];
  onReleaseMilestone: (projectId: string, milestoneId: string) => void;
  onCosignProofNode: (proofId: string, nodeKey: 'universiteLome' | 'prefectureDanyi') => void;
  onReviewKyb: (kybId: string, decision: 'APPROVED' | 'REJECTED') => void;
  onUpdateReportStatus: (reportId: string, status: CivicReport['status']) => void;
  onApproveEgovAct: (actId: string) => void;
  onActivateTerritory: (nodeId: string) => void;
}

export const AdminControlCenter: React.FC<Props> = ({
  instance,
  projects,
  proofs,
  reports,
  egovActs,
  kybApps,
  auditLogs,
  territoryNodes,
  onReleaseMilestone,
  onCosignProofNode,
  onReviewKyb,
  onUpdateReportStatus,
  onApproveEgovAct,
  onActivateTerritory,
}) => {
  const [adminTab, setAdminTab] = useState<'prefecture' | 'escrow_nodes' | 'kyb' | 'super_admin'>('prefecture');

  const instProjects = projects.filter((p) => p.instanceId === instance.id);
  const instReports = reports.filter((r) => r.instanceId === instance.id);
  const instActs = egovActs.filter((a) => a.instanceId === instance.id);
  const pendingKyb = kybApps.filter((k) => k.status === 'PENDING').length;
  const openReports = instReports.filter((r) => r.status !== 'résolu').length;
  const stagedNodes = territoryNodes.filter((n) => n.lifecycleStatus === 'STAGING' || n.lifecycleStatus === 'PLANNED');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* Gouvernance Fédérée, Séparation des Tâches (SoD) & Contrat OpenAPI 3.1 (Livrables A/B/C/D) */}
      <div className="card" style={{ padding: '14px 18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <div style={{ fontSize: '0.82rem' }}>
          <span className="badge badge-emerald" style={{ marginRight: 8 }}>Séparation des tâches (SoD) active</span>
          <strong>Règle d&apos;audit :</strong> aucun utilisateur ne peut auto-valider sa propre demande ; tout refus ou suspension exige un motif traçable dans le journal append-only.
        </div>
        <a href="/openapi-nenyo-v5.json" target="_blank" rel="noreferrer" className="btn btn-violet" style={{ padding: '7px 12px', fontSize: '0.78rem' }}>
          📄 Spec OpenAPI 3.1 (8 Familles API)
        </a>
      </div>

      {/* En-tête Console d'Administration Multi-Niveaux */}
      <div className="card card-highlight">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <span className="badge badge-orange"><ShieldAlert size={12} /> Espaces d’Administration Multi-Niveaux</span>
              <span className="badge badge-emerald">Zero-Trust ABAC ltree</span>
            </div>
            <h2 style={{ fontSize: '1.3rem', marginTop: 8 }}>
              Centre de Gouvernance &amp; d’Administration — {instance.pilotRegion}
            </h2>
          </div>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button className={`btn ${adminTab === 'prefecture' ? 'btn-emerald' : 'btn-ghost'}`} style={{ fontSize: '0.8rem' }} onClick={() => setAdminTab('prefecture')}>
              <Building2 size={15} /> Préfecture &amp; Mairies ({openReports})
            </button>
            <button className={`btn ${adminTab === 'escrow_nodes' ? 'btn-primary' : 'btn-ghost'}`} style={{ fontSize: '0.8rem' }} onClick={() => setAdminTab('escrow_nodes')}>
              <Lock size={15} /> Comité Escrow &amp; 3-Nœuds
            </button>
            <button className={`btn ${adminTab === 'kyb' ? 'btn-violet' : 'btn-ghost'}`} style={{ fontSize: '0.8rem' }} onClick={() => setAdminTab('kyb')}>
              <Award size={15} /> Agréments KYB ({pendingKyb})
            </button>
            <button className={`btn ${adminTab === 'super_admin' ? 'btn-primary' : 'btn-ghost'}`} style={{ fontSize: '0.8rem' }} onClick={() => setAdminTab('super_admin')}>
              <Activity size={15} /> Super Admin &amp; Audit ({auditLogs.length})
            </button>
          </div>
        </div>
      </div>

      {/* 1. CONSOLE PRÉFECTURE DE DANYI & MAIRIES (DANYI 1 / DANYI 2) */}
      {adminTab === 'prefecture' && (
        <div className="grid-2">
          <div className="card">
            <h3 style={{ fontSize: '1.06rem', marginBottom: 12 }}>Arbitrage des Signalements Terrain SIG ({instReports.length})</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, maxHeight: 420, overflowY: 'auto' }}>
              {instReports.map((r) => (
                <div key={r.id} style={{ padding: 12, borderRadius: 12, background: 'rgba(13,13,43,0.7)', border: '1px solid var(--nenyo-border)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                    <strong style={{ fontSize: '0.88rem' }}>{r.title}</strong>
                    <span className={`badge ${r.status === 'résolu' ? 'badge-emerald' : r.severity === 'critical' ? 'badge-red' : 'badge-orange'}`}>
                      {r.status}
                    </span>
                  </div>
                  <div style={{ fontSize: '0.76rem', color: 'var(--nenyo-muted)', marginTop: 4 }}>{r.entityName} • {r.category} • {r.reporterLabel}</div>
                  <div style={{ display: 'flex', gap: 6, marginTop: 8 }}>
                    <button className="btn btn-ghost" style={{ padding: '4px 9px', fontSize: '0.74rem' }} onClick={() => onUpdateReportStatus(r.id, 'en_cours')}>
                      Prendre en charge
                    </button>
                    <button className="btn btn-emerald" style={{ padding: '4px 9px', fontSize: '0.74rem' }} onClick={() => onUpdateReportStatus(r.id, 'résolu')}>
                      <CheckCircle2 size={13} /> Marquer résolu
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="card">
            <h3 style={{ fontSize: '1.06rem', marginBottom: 12 }}>Guichet État Civil — Signature Mairies Danyi 1 &amp; Danyi 2 ({instActs.length})</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {instActs.map((a) => (
                <div key={a.id} style={{ padding: 12, borderRadius: 12, background: 'rgba(13,13,43,0.7)', border: '1px solid var(--nenyo-border)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <strong>{a.actType} — {a.applicantName}</strong>
                    <span className={`badge ${a.status === 'signé_numérique' ? 'badge-emerald' : 'badge-orange'}`}>{a.status}</span>
                  </div>
                  <div style={{ fontSize: '0.76rem', color: 'var(--nenyo-muted)', marginTop: 4 }}>{a.municipality} • {a.createdAt}</div>
                  {a.status !== 'signé_numérique' && (
                    <button className="btn btn-emerald" style={{ padding: '5px 10px', fontSize: '0.75rem', marginTop: 8 }} onClick={() => onApproveEgovAct(a.id)}>
                      <FileCheck2 size={14} /> Contresigner ECDSA (Maire)
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 2. COMITÉ ESCROW & CO-SIGNATURE 3 NŒUDS */}
      {adminTab === 'escrow_nodes' && (
        <div className="grid-2">
          <div className="card">
            <h3 style={{ fontSize: '1.06rem', marginBottom: 12 }}>Déblocage des Tranches Escrow sur Preuve</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {instProjects.map((p) => (
                <div key={p.id} style={{ padding: 12, borderRadius: 12, background: 'rgba(13,13,43,0.7)', border: '1px solid var(--nenyo-border)' }}>
                  <strong style={{ fontSize: '0.9rem' }}>{p.title}</strong>
                  <div style={{ fontSize: '0.75rem', color: 'var(--nenyo-muted)', marginBottom: 8 }}>{p.entityName}</div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {p.milestones.map((m) => (
                      <div key={m.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, padding: '6px 8px', borderRadius: 8, background: 'rgba(255,255,255,0.03)', fontSize: '0.76rem' }}>
                        <span>{m.title} ({formatFcfa(m.amount, instance.currency)})</span>
                        {m.status === 'released' ? (
                          <span className="badge badge-emerald">✓ Débloqué</span>
                        ) : (
                          <button className="btn btn-primary" style={{ padding: '4px 9px', fontSize: '0.72rem' }} onClick={() => onReleaseMilestone(p.id, m.id)}>
                            Débloquer jalon
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="card">
            <h3 style={{ fontSize: '1.06rem', marginBottom: 12 }}>Co-Signature Proof-of-Impact (3 Nœuds Indépendants)</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {proofs.map((pr) => (
                <div key={pr.id} style={{ padding: 12, borderRadius: 12, background: 'rgba(13,13,43,0.7)', border: '1px solid var(--nenyo-border)' }}>
                  <strong style={{ fontSize: '0.86rem' }}>{pr.milestoneTitle}</strong>
                  <div className="mono" style={{ fontSize: '0.7rem', color: 'var(--nenyo-emerald)', marginTop: 4 }}>{pr.sha256.slice(0, 42)}...</div>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
                    <span className="badge badge-emerald">✓ Nœud NENYO</span>
                    {pr.validatorNodes?.universiteLome ? (
                      <span className="badge badge-emerald">✓ Univ. Lomé</span>
                    ) : (
                      <button className="btn btn-violet" style={{ padding: '3px 8px', fontSize: '0.72rem' }} onClick={() => onCosignProofNode(pr.id, 'universiteLome')}>
                        Signer (Univ. Lomé)
                      </button>
                    )}
                    {pr.validatorNodes?.prefectureDanyi ? (
                      <span className="badge badge-emerald">✓ Préf. Danyi</span>
                    ) : (
                      <button className="btn btn-emerald" style={{ padding: '3px 8px', fontSize: '0.72rem' }} onClick={() => onCosignProofNode(pr.id, 'prefectureDanyi')}>
                        Signer (Préfecture Danyi)
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 3. APPROBATION KYB VENDEURS & COOPÉRATIVES */}
      {adminTab === 'kyb' && (
        <div className="card">
          <h3 style={{ fontSize: '1.08rem', marginBottom: 12 }}>Validation KYB Vendeurs (Vérification NIF / RCCM &amp; Label Gold Export)</h3>
          <div className="grid-3">
            {kybApps.map((k) => (
              <div key={k.id} style={{ padding: 14, borderRadius: 12, background: 'rgba(13,13,43,0.7)', border: '1px solid var(--nenyo-border)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                  <span className="badge badge-violet">{k.requestedTier}</span>
                  <span className={`badge ${k.status === 'APPROVED' ? 'badge-emerald' : k.status === 'REJECTED' ? 'badge-red' : 'badge-orange'}`}>
                    {k.status}
                  </span>
                </div>
                <strong style={{ display: 'block', marginTop: 8 }}>{k.businessName}</strong>
                <div style={{ fontSize: '0.76rem', color: 'var(--nenyo-muted)', marginTop: 4 }}>{k.canton}</div>
                <div className="mono" style={{ fontSize: '0.72rem', color: 'var(--nenyo-violet-deep)', marginTop: 4 }}>NIF: {k.nif} • RCCM: {k.rccm}</div>
                {k.status === 'PENDING' && (
                  <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
                    <button className="btn btn-emerald" style={{ flex: 1, fontSize: '0.75rem' }} onClick={() => onReviewKyb(k.id, 'APPROVED')}>
                      <CheckCircle2 size={14} /> Approuver
                    </button>
                    <button className="btn btn-ghost" style={{ fontSize: '0.75rem' }} onClick={() => onReviewKyb(k.id, 'REJECTED')}>
                      <XCircle size={14} /> Refuser
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. SUPER ADMIN CONTINENTAL & JOURNAL D'AUDIT IMMUABLE */}
      {adminTab === 'super_admin' && (
        <div className="grid-2">
          <div className="card">
            <h3 style={{ fontSize: '1.06rem', marginBottom: 12 }}>Activation Express des Territoires Pré-câblés ({stagedNodes.length})</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 380, overflowY: 'auto' }}>
              {stagedNodes.slice(0, 10).map((n) => (
                <div key={n.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, padding: '8px 10px', borderRadius: 10, background: 'rgba(13,13,43,0.68)' }}>
                  <div>
                    <strong style={{ fontSize: '0.84rem' }}>{n.name}</strong>
                    <div className="mono" style={{ fontSize: '0.7rem', color: 'var(--nenyo-muted)' }}>{n.ltreePath} • {n.lifecycleStatus}</div>
                  </div>
                  <button className="btn btn-emerald" style={{ padding: '4px 10px', fontSize: '0.74rem' }} onClick={() => onActivateTerritory(n.id)}>
                    Activer ACTIVE
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="card">
            <h3 style={{ fontSize: '1.06rem', marginBottom: 12 }}>Journal d’Audit Administratif Immuable (SHA-256)</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 380, overflowY: 'auto' }}>
              {auditLogs.map((log) => (
                <div key={log.id} style={{ padding: 10, borderRadius: 10, background: 'rgba(13,13,43,0.68)', border: '1px solid rgba(255,255,255,0.06)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.76rem' }}>
                    <strong style={{ color: 'var(--nenyo-emerald)' }}>{log.action}</strong>
                    <span style={{ color: 'var(--nenyo-muted)' }}>{log.timestamp}</span>
                  </div>
                  <div style={{ fontSize: '0.8rem', marginTop: 3 }}>{log.target}</div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--nenyo-muted)', marginTop: 2 }}>
                    {log.actorName} ({log.actorRole}) • Scope : <span className="mono">{log.scopeLtree}</span>
                  </div>
                  <div className="mono" style={{ fontSize: '0.68rem', color: 'var(--nenyo-violet-deep)', marginTop: 3 }}>Seal: {log.sha256}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
