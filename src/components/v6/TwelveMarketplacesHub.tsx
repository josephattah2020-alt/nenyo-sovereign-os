import React, { useMemo, useState } from 'react';
import { OFFICIAL_12_MARKETPLACES, MarketplaceVerticalSpec } from '../../data/danyiAndDaglDirectory';

interface TwelveMarketplacesHubProps {
  activeTerritoryName: string;
  onJumpToAlibabaB2B?: () => void;
}

interface ReverseRfqItem {
  id: string;
  vertical: string;
  buyerName: string;
  needTitle: string;
  quantity: string;
  incotermOrZone: string;
  status: 'Ouvert aux devis' | 'Négociation Trade Room' | 'Escrow PSP en attente';
  quotesCount: number;
}

interface LogisticsShipment {
  trackingId: string;
  corridor: string;
  carrierType: 'Moto-Coursier Danyi' | 'Navette Danyi–Kpalimé–Lomé' | 'Export Diaspora (DHL/FedEx)';
  cargo: string;
  status: 'À assigner' | 'En transit' | 'Livré (Preuve photo)';
}

export const TwelveMarketplacesHub: React.FC<TwelveMarketplacesHubProps> = ({
  activeTerritoryName,
  onJumpToAlibabaB2B,
}) => {
  const [selectedVertical, setSelectedVertical] = useState<MarketplaceVerticalSpec['id']>('agri');
  const [activeMode, setActiveMode] = useState<'verticals' | 'reverse_rfq' | 'trade_room' | 'logistics'>('verticals');

  // Reverse Marketplace / Smart Sourcing state
  const [rfqList, setRfqList] = useState<ReverseRfqItem[]>([
    {
      id: 'rfq-danyi-1',
      vertical: 'NENYO AGRI',
      buyerName: 'Torréfacteur Diaspora (Lyon / Lomé)',
      needTitle: 'Lot Café Arabica lavé du plateau de Danyi-Dzogbégan',
      quantity: '500 kg',
      incotermOrZone: 'FOB Port de Lomé',
      status: 'Négociation Trade Room',
      quotesCount: 3,
    },
    {
      id: 'rfq-danyi-2',
      vertical: 'NENYO EQUIPMENT',
      buyerName: 'CVD Village de Wétropé (Danyi 1)',
      needTitle: 'Kit pompe solaire immergée + réservoir 5 000 L',
      quantity: '1 ensemble',
      incotermOrZone: 'Livré site Wétropé (Danyi)',
      status: 'Ouvert aux devis',
      quotesCount: 2,
    },
    {
      id: 'rfq-dagl-3',
      vertical: 'NENYO SERVICES',
      buyerName: 'Coopérative Transformation Manioc (Kakpa)',
      needTitle: 'Maintenance décortiqueuse & certification sanitaire',
      quantity: '1 mission',
      incotermOrZone: 'Canton de Kakpa / Danyi 1',
      status: 'Ouvert aux devis',
      quotesCount: 1,
    },
  ]);
  const [buyerInput, setBuyerInput] = useState('');
  const [needInput, setNeedInput] = useState('');
  const [qtyInput, setQtyInput] = useState('');
  const [zoneInput, setZoneInput] = useState('');

  // Trade Room message log
  const [tradeMessages, setTradeMessages] = useState<Array<{ id: string; sender: string; text: string; time: string }>>([
    {
      id: 'tr-1',
      sender: 'Coopérative Dzogbégan (Vendeur vérifié)',
      text: 'Lot prêt avec certificat d’origine et traçabilité QR. Livraison possible vers Lomé sous 48 h.',
      time: '10:15',
    },
    {
      id: 'tr-2',
      sender: 'Acheteur B2B / Diaspora',
      text: 'Confirmé pour 500 kg en FOB Lomé. Merci de préparer l’intention Escrow PSP (EN_ATTENTE_PSP).',
      time: '10:28',
    },
  ]);
  const [tradeDraft, setTradeDraft] = useState('');
  const [workflowField1, setWorkflowField1] = useState('');
  const [workflowField2, setWorkflowField2] = useState('');
  const [workflowEntries, setWorkflowEntries] = useState<Array<{ id: string; code: string; summary: string; date: string }>>([]);

  // Logistics Transporter Dashboard state
  const [shipments, setShipments] = useState<LogisticsShipment[]>([
    {
      trackingId: 'NENYO-TRK-DNY-901',
      corridor: 'Dzogbégan → Danyi-Apéyémé → Adéta → Kpalimé',
      carrierType: 'Moto-Coursier Danyi',
      cargo: '12 cartons Miel de montagne & Café torréfié',
      status: 'En transit',
    },
    {
      trackingId: 'NENYO-TRK-DNY-902',
      corridor: 'Danyi-Elavagnon → Lomé (DAGL / Golfe 2)',
      carrierType: 'Navette Danyi–Kpalimé–Lomé',
      cargo: '40 sacs Gari amélioré de Kakpa',
      status: 'À assigner',
    },
    {
      trackingId: 'NENYO-TRK-INT-903',
      corridor: 'Lomé (Aéroport / Port) → Paris / Bruxelles',
      carrierType: 'Export Diaspora (DHL/FedEx)',
      cargo: 'Colis coffrets terroir Danyi certifiés QR',
      status: 'À assigner',
    },
  ]);

  const currentSpec = useMemo(
    () => OFFICIAL_12_MARKETPLACES.find((m) => m.id === selectedVertical) ?? OFFICIAL_12_MARKETPLACES[0],
    [selectedVertical]
  );

  const handleVerticalWorkflowSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!workflowField1.trim()) return;
    setWorkflowEntries((prev) => [
      {
        id: `wf-${Date.now()}`,
        code: currentSpec.code,
        summary: `${workflowField1.trim()}${workflowField2.trim() ? ' — ' + workflowField2.trim() : ''}`,
        date: new Date().toLocaleDateString('fr-FR'),
      },
      ...prev,
    ]);
    setWorkflowField1('');
    setWorkflowField2('');
  };

  const handleCreateRfq = (e: React.FormEvent) => {
    e.preventDefault();
    if (!buyerInput.trim() || !needInput.trim()) return;
    setRfqList((prev) => [
      {
        id: `rfq-${Date.now()}`,
        vertical: currentSpec.code,
        buyerName: buyerInput.trim(),
        needTitle: needInput.trim(),
        quantity: qtyInput.trim() || 'À préciser',
        incotermOrZone: zoneInput.trim() || activeTerritoryName,
        status: 'Ouvert aux devis',
        quotesCount: 0,
      },
      ...prev,
    ]);
    setBuyerInput('');
    setNeedInput('');
    setQtyInput('');
    setZoneInput('');
  };

  const handleSendTradeMsg = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tradeDraft.trim()) return;
    setTradeMessages((prev) => [
      ...prev,
      {
        id: `tr-${Date.now()}`,
        sender: 'Vous (Trade Room)',
        text: tradeDraft.trim(),
        time: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }),
      },
    ]);
    setTradeDraft('');
  };

  const advanceShipment = (trackingId: string) => {
    setShipments((prev) =>
      prev.map((s) => {
        if (s.trackingId !== trackingId) return s;
        const next: LogisticsShipment['status'] =
          s.status === 'À assigner'
            ? 'En transit'
            : s.status === 'En transit'
            ? 'Livré (Preuve photo)'
            : 'Livré (Preuve photo)';
        return { ...s, status: next };
      })
    );
  };

  return (
    <section className="v9-marketplaces-shell">
      <div className="v9-backoffice-header">
        <div>
          <span className="v9-pill-badge">ÉCOSYSTÈME ÉCONOMIQUE FÉDÉRÉ · 12 MARKETPLACES SPÉCIALISÉES</span>
          <h3>Hub des 12 Marketplaces NENYO — {activeTerritoryName}</h3>
          <p className="v6-muted">
            Chaque filière fonctionne comme une marketplace autonome avec ses propres workflows métier, connectée au Reverse Marketplace (RFQ), à la Digital Trade Room et à NENYO LOGISTICS.
          </p>
        </div>
        <div className="v9-subtabs">
          <button
            type="button"
            className={`v9-subtab ${activeMode === 'verticals' ? 'active' : ''}`}
            onClick={() => setActiveMode('verticals')}
          >
            🏪 Les 12 Marketplaces
          </button>
          <button
            type="button"
            className={`v9-subtab ${activeMode === 'reverse_rfq' ? 'active' : ''}`}
            onClick={() => setActiveMode('reverse_rfq')}
          >
            🎯 Reverse Marketplace / RFQ ({rfqList.length})
          </button>
          <button
            type="button"
            className={`v9-subtab ${activeMode === 'trade_room' ? 'active' : ''}`}
            onClick={() => setActiveMode('trade_room')}
          >
            🤝 Digital Trade Room
          </button>
          <button
            type="button"
            className={`v9-subtab ${activeMode === 'logistics' ? 'active' : ''}`}
            onClick={() => setActiveMode('logistics')}
          >
            🚚 Transporteur (NENYO LOGISTICS)
          </button>
        </div>
      </div>

      {activeMode === 'verticals' && (
        <>
          <div className="v9-12mk-grid">
            {OFFICIAL_12_MARKETPLACES.map((mk) => (
              <button
                key={mk.id}
                type="button"
                className={`v9-12mk-card ${selectedVertical === mk.id ? 'active' : ''}`}
                style={{ borderTopColor: mk.accent }}
                onClick={() => setSelectedVertical(mk.id)}
              >
                <div className="v9-12mk-top">
                  <span className="v9-12mk-icon">{mk.icon}</span>
                  <span className="v9-12mk-code" style={{ color: mk.accent }}>{mk.code}</span>
                </div>
                <strong>{mk.label}</strong>
                <p>{mk.tagline}</p>
              </button>
            ))}
          </div>

          <div className="v6-card v9-vertical-detail" style={{ borderLeft: `4px solid ${currentSpec.accent}` }}>
            <div className="v9-card-head">
              <div>
                <h4>
                  {currentSpec.icon} {currentSpec.code} — {currentSpec.label}
                </h4>
                <p className="v6-muted">Ancrage pilote : {currentSpec.danyiAnchor}</p>
              </div>
              <span className="v9-status-chip ok">{currentSpec.workflowLabel}</span>
            </div>
            <div className="v9-chip-grid">
              {currentSpec.sampleCategories.map((cat) => (
                <span key={cat} className="v9-cat-tag">
                  {cat}
                </span>
              ))}
            </div>
            <form className="v9-inline-form" onSubmit={handleVerticalWorkflowSubmit} style={{ marginTop: 12 }}>
              <input
                type="text"
                value={workflowField1}
                onChange={(e) => setWorkflowField1(e.target.value)}
                placeholder={
                  currentSpec.id === 'rent'
                    ? 'Équipement / véhicule à louer + dates souhaitées...'
                    : currentSpec.id === 'careers'
                    ? 'Poste visé ou profil / compétences clés...'
                    : currentSpec.id === 'real_estate'
                    ? 'Parcelle / bien recherché + demande de vérification titre...'
                    : currentSpec.id === 'tourism'
                    ? 'Circuit / hébergement Danyi ou Lomé + nombre de personnes...'
                    : currentSpec.id === 'learning'
                    ? 'Formation souhaitée (Ewé, Kabyè, Agroécologie, Gestion)...'
                    : currentSpec.id === 'events'
                    ? 'Événement / billet QR (ex. Dzogadze Zan, Forum Diaspora)...'
                    : `Démarrer le workflow dédié ${currentSpec.code}...`
                }
              />
              <input
                type="text"
                value={workflowField2}
                onChange={(e) => setWorkflowField2(e.target.value)}
                placeholder="Localité / budget / précision..."
              />
              <button type="submit" className="v6-btn primary">
                Soumettre ({currentSpec.code})
              </button>
            </form>
            {workflowEntries.filter((w) => w.code === currentSpec.code).length > 0 && (
              <div className="v9-list-stack">
                {workflowEntries
                  .filter((w) => w.code === currentSpec.code)
                  .map((w) => (
                    <div key={w.id} className="v9-list-row">
                      <div>
                        <strong>[{w.code}]</strong> {w.summary}
                      </div>
                      <span className="v9-status-chip ok">Enregistré · {w.date}</span>
                    </div>
                  ))}
              </div>
            )}
            <div className="v9-action-group" style={{ marginTop: 12 }}>
              <button
                type="button"
                className="v6-btn primary"
                onClick={() => setActiveMode('reverse_rfq')}
              >
                Publier un besoin / RFQ sur {currentSpec.code}
              </button>
              <button
                type="button"
                className="v6-btn secondary"
                onClick={() => setActiveMode('trade_room')}
              >
                Ouvrir la Digital Trade Room
              </button>
              {onJumpToAlibabaB2B && (
                <button
                  type="button"
                  className="v6-btn secondary"
                  onClick={onJumpToAlibabaB2B}
                >
                  Accéder au Catalogue B2B/B2C & Panier
                </button>
              )}
            </div>
          </div>
        </>
      )}

      {activeMode === 'reverse_rfq' && (
        <div className="v9-panel-grid">
          <div className="v6-card">
            <h4>🎯 Reverse Marketplace — Publier un Appel à Devis (Smart Sourcing)</h4>
            <p className="v6-muted">
              Décrivez votre besoin (produit agricole, équipement, prestation, foncier ou transport) : les vendeurs et coopératives vérifiés de {activeTerritoryName} vous répondent directement.
            </p>
            <form className="v9-stack-form" onSubmit={handleCreateRfq}>
              <input
                type="text"
                value={buyerInput}
                onChange={(e) => setBuyerInput(e.target.value)}
                placeholder="Votre nom / entreprise / coopérative / diaspora..."
              />
              <input
                type="text"
                value={needInput}
                onChange={(e) => setNeedInput(e.target.value)}
                placeholder="Besoin recherché (ex. 200 kg miel d'Apéyémé, forage solaire)..."
              />
              <input
                type="text"
                value={qtyInput}
                onChange={(e) => setQtyInput(e.target.value)}
                placeholder="Quantité / volume..."
              />
              <input
                type="text"
                value={zoneInput}
                onChange={(e) => setZoneInput(e.target.value)}
                placeholder="Zone de livraison ou Incoterm (EXW / FOB Lomé / DDP)..."
              />
              <button type="submit" className="v6-btn primary">
                Diffuser le RFQ ({currentSpec.code})
              </button>
            </form>
          </div>

          <div className="v6-card">
            <h4>📋 Demandes Actives ({rfqList.length})</h4>
            <div className="v9-list-stack">
              {rfqList.map((r) => (
                <div key={r.id} className="v9-list-row">
                  <div>
                    <span className="v9-status-chip info">{r.vertical}</span> <strong>{r.needTitle}</strong>
                    <p className="v6-muted">
                      Acheteur : {r.buyerName} · Qté : {r.quantity} · {r.incotermOrZone} · {r.quotesCount} devis reçu(s)
                    </p>
                  </div>
                  <span className="v9-status-chip ok">{r.status}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeMode === 'trade_room' && (
        <div className="v6-card">
          <div className="v9-card-head">
            <h4>🤝 Digital Trade Room — Négociation B2B & Escrow PSP</h4>
            <span className="v9-status-chip info">Intention Escrow : EN_ATTENTE_PSP (aucun fonds simulé)</span>
          </div>
          <div className="v9-list-stack">
            {tradeMessages.map((m) => (
              <div key={m.id} className="v9-list-row">
                <div>
                  <strong>{m.sender}</strong> <span className="v6-muted">({m.time})</span>
                  <p>{m.text}</p>
                </div>
              </div>
            ))}
          </div>
          <form className="v9-inline-form" onSubmit={handleSendTradeMsg} style={{ marginTop: 12 }}>
            <input
              type="text"
              value={tradeDraft}
              onChange={(e) => setTradeDraft(e.target.value)}
              placeholder="Proposer un prix unitaire, un délai de livraison ou un Incoterm..."
            />
            <button type="submit" className="v6-btn primary">
              Envoyer en Trade Room
            </button>
          </form>
        </div>
      )}

      {activeMode === 'logistics' && (
        <div className="v6-card">
          <div className="v9-card-head">
            <h4>🚚 Tableau de Bord Transporteur — NENYO LOGISTICS</h4>
            <span className="v9-status-chip ok">Moto Danyi · Interurbain · Export Diaspora</span>
          </div>
          <p className="v6-muted">
            Assignation des transporteurs locaux (plateau de Danyi), navettes Kpalimé–Lomé et fret international diaspora avec suivi NENYO-TRK.
          </p>
          <div className="v9-list-stack">
            {shipments.map((s) => (
              <div key={s.trackingId} className="v9-list-row">
                <div>
                  <strong>{s.trackingId}</strong> — {s.cargo}
                  <p className="v6-muted">
                    {s.carrierType} · Corridor : {s.corridor}
                  </p>
                </div>
                <div className="v9-action-group">
                  <span className={`v9-status-chip ${s.status === 'Livré (Preuve photo)' ? 'ok' : 'info'}`}>
                    {s.status}
                  </span>
                  {s.status !== 'Livré (Preuve photo)' && (
                    <button
                      type="button"
                      className="v6-btn secondary"
                      onClick={() => advanceShipment(s.trackingId)}
                    >
                      {s.status === 'À assigner' ? 'Accepter la course' : 'Confirmer livraison'}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
};
