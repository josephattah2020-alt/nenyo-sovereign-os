import React, { useState } from 'react';
import { CheckCircle2, Copy, Sparkles, Tag } from 'lucide-react';
import { saveRecord } from '../../services/dataRepository';

interface SellerAiAssistantProps {
  territoryName: string;
  tableName: 'product_orders' | 'agri_lot_contracts';
  localKey: string;
  onNotify?: (msg: string) => void;
}

interface GeneratedPitch {
  titleFr: string;
  titleEn: string;
  descriptionFr: string;
  tierRetail: string;
  tierSemi: string;
  tierBulk: string;
  keywords: string;
  whatsappText: string;
}

export const SellerAiAssistant: React.FC<SellerAiAssistantProps> = ({
  territoryName,
  tableName,
  localKey,
  onNotify,
}) => {
  const [productName, setProductName] = useState('');
  const [unitPrice, setUnitPrice] = useState('');
  const [unitLabel, setUnitLabel] = useState('kg');
  const [origin, setOrigin] = useState(territoryName);
  const [pitch, setPitch] = useState<GeneratedPitch | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const generatePitch = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = productName.trim();
    if (!cleanName) return;
    const base = Math.max(100, parseInt(unitPrice.replace(/\D/g, ''), 10) || 1500);
    const semi = Math.round((base * 0.9) / 50) * 50;
    const bulk = Math.round((base * 0.8) / 50) * 50;
    const loc = origin.trim() || territoryName;

    const generated: GeneratedPitch = {
      titleFr: `${cleanName} — Origine certifiée ${loc} (Détail & Gros)`,
      titleEn: `${cleanName} — Certified ${loc} Origin (Retail & Wholesale Export)`,
      descriptionFr: `Produit local sélectionné auprès des producteurs de ${loc}. Qualité fraîcheur contrôlée, conditionnement soigné et expédition rapide vers Lomé, les régions voisines et l’export B2B.`,
      tierRetail: `1 – 9 ${unitLabel} : ${base.toLocaleString('fr-FR')} FCFA / ${unitLabel}`,
      tierSemi: `10 – 49 ${unitLabel} : ${semi.toLocaleString('fr-FR')} FCFA / ${unitLabel} (-10 %)`,
      tierBulk: `50+ ${unitLabel} : ${bulk.toLocaleString('fr-FR')} FCFA / ${unitLabel} (-20 %)`,
      keywords: `${cleanName.toLowerCase()}, ${loc.toLowerCase()}, producteur local, export togo, vente gros, nenyo`,
      whatsappText: `Bonjour ! Découvrez ${cleanName} (${loc}). Détail : ${base.toLocaleString('fr-FR')} FCFA/${unitLabel} | Demi-gros (10+) : ${semi.toLocaleString('fr-FR')} FCFA | Gros (50+) : ${bulk.toLocaleString('fr-FR')} FCFA. Disponible dès maintenant sur NENYO.`,
    };
    setPitch(generated);
    setStatusMsg(null);
  };

  const copyWhatsapp = () => {
    if (!pitch) return;
    navigator.clipboard?.writeText(pitch.whatsappText).catch(() => {});
    setStatusMsg('Texte commercial copié pour WhatsApp.');
  };

  const publishListing = async () => {
    if (!pitch) return;
    const res = await saveRecord(tableName, `${localKey}_ai_listings`, {
      item_title: pitch.titleFr,
      territory_name: origin.trim() || territoryName,
      detail_primary: pitch.tierRetail,
      detail_secondary: pitch.tierBulk,
      source_mode: 'ai_seller_studio',
      created_at: new Date().toISOString(),
    });
    const msg = res.savedRemote
      ? 'Fiche produit IA enregistrée en direct sur Supabase.'
      : 'Fiche produit IA préparée localement (prête à publier une fois connecté).';
    setStatusMsg(msg);
    if (onNotify) onNotify(msg);
  };

  return (
    <div className="v24-ai-studio">
      <div className="v24-ai-head">
        <span className="v24-ai-badge"><Sparkles size={12} /> Assistant Vendeur IA</span>
        <h4>Valorisez votre produit en 10 secondes (style Alibaba)</h4>
        <p>Entrez juste le nom et le prix : l’assistant génère le titre FR/EN, les 3 paliers de gros (MOQ) et le texte WhatsApp prêt à vendre.</p>
      </div>

      <form className="v24-ai-form" onSubmit={generatePitch}>
        <input
          type="text"
          value={productName}
          onChange={(e) => setProductName(e.target.value)}
          placeholder="Produit (ex. Café Robusta lavé, Gari fin, Beurre de karité...)"
          required
        />
        <input
          type="number"
          value={unitPrice}
          onChange={(e) => setUnitPrice(e.target.value)}
          placeholder="Prix unitaire FCFA (ex. 2500)"
        />
        <input
          type="text"
          value={unitLabel}
          onChange={(e) => setUnitLabel(e.target.value)}
          placeholder="Unité (kg, sac, pièce...)"
        />
        <input
          type="text"
          value={origin}
          onChange={(e) => setOrigin(e.target.value)}
          placeholder="Village / Origine"
        />
        <button type="submit" className="v22-submit-btn">
          <Sparkles size={14} /> Générer ma fiche vendeur
        </button>
      </form>

      {pitch && (
        <div className="v24-ai-output">
          <div className="v24-ai-titles">
            <strong>{pitch.titleFr}</strong>
            <span>{pitch.titleEn}</span>
            <p>{pitch.descriptionFr}</p>
          </div>
          <div className="v24-moq-grid">
            <div><Tag size={12} /> {pitch.tierRetail}</div>
            <div><Tag size={12} /> {pitch.tierSemi}</div>
            <div><Tag size={12} /> {pitch.tierBulk}</div>
          </div>
          <div className="v24-ai-actions">
            <button type="button" className="v24-ghost-btn" onClick={copyWhatsapp}>
              <Copy size={13} /> Copier pour WhatsApp
            </button>
            <button type="button" className="v22-submit-btn" onClick={publishListing}>
              Enregistrer la fiche produit
            </button>
          </div>
        </div>
      )}

      {statusMsg && (
        <p className="v22-status-note" style={{ marginTop: 8 }}>
          <CheckCircle2 size={14} /> {statusMsg}
        </p>
      )}
    </div>
  );
};
