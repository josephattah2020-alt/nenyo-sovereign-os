import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Briefcase,
  Building2,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Compass,
  Factory,
  GraduationCap,
  Handshake,
  Home,
  KeyRound,
  MapPin,
  Package,
  Plus,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sprout,
  Ticket,
  TrendingUp,
  Truck,
  Wrench,
  X,
} from 'lucide-react';
import { AppLang, getLangCopy } from '../../services/i18n';
import { persistToSupabaseTable } from '../../services/supabaseClient';

export type MarketplaceId =
  | 'agri'
  | 'equipment'
  | 'products'
  | 'services'
  | 'real_estate'
  | 'rent'
  | 'careers'
  | 'tourism'
  | 'learning'
  | 'opportunities'
  | 'logistics'
  | 'events';

interface MarketDefinition {
  id: MarketplaceId;
  code: string;
  nameFr: string;
  nameEn: string;
  descFr: string;
  descEn: string;
  actionFr: string;
  actionEn: string;
  accent: string;
  icon: React.ComponentType<{ size?: number | string }>;
  specLabelFr: string;
  specLabelEn: string;
  specPlaceholder: string;
}

export interface MarketItemRecord {
  id: string;
  marketId: MarketplaceId;
  title: string;
  provider: string;
  verified: boolean;
  territory: string;
  priceLabel: string;
  specBadge: string;
  description: string;
  createdAt: string;
}

export interface MarketTransactionRecord {
  id: string;
  marketId: MarketplaceId;
  itemId: string;
  itemTitle: string;
  actionType: string;
  buyerName: string;
  contact: string;
  details: string;
  status: 'Enregistré' | 'Transmis au prestataire';
  createdAt: string;
}

const MARKET_DEFINITIONS: MarketDefinition[] = [
  {
    id: 'agri',
    code: 'NENYO AGRI',
    nameFr: 'Agriculture & Filières',
    nameEn: 'Agriculture & Value Chains',
    descFr: 'Café de montagne, cacao, miel, manioc, maïs et lots coopératifs tracés.',
    descEn: 'Mountain coffee, cocoa, honey, cassava, maize & traced cooperative lots.',
    actionFr: 'Réserver ce lot',
    actionEn: 'Reserve lot',
    accent: '#145A46',
    icon: Sprout,
    specLabelFr: 'Volume / Grade',
    specLabelEn: 'Volume / Grade',
    specPlaceholder: 'Ex. 500 kg · Grade A · Récolte 2026',
  },
  {
    id: 'equipment',
    code: 'NENYO EQUIPMENT',
    nameFr: 'Équipements & Machines',
    nameEn: 'Equipment & Machinery',
    descFr: 'Matériel agricole, pompes solaires, forages, BTP et outillage pro.',
    descEn: 'Agricultural machinery, solar pumps, drilling, construction & tools.',
    actionFr: 'Demander devis technique',
    actionEn: 'Request technical quote',
    accent: '#9A5B13',
    icon: Factory,
    specLabelFr: 'Puissance / Garantie',
    specLabelEn: 'Power / Warranty',
    specPlaceholder: 'Ex. 5,5 kW · Garantie 24 mois · SAV Lomé',
  },
  {
    id: 'products',
    code: 'NENYO PRODUCTS',
    nameFr: 'Commerce B2C & B2B',
    nameEn: 'B2C & B2B Commerce',
    descFr: 'Boutiques locales, paliers de gros (MOQ), proforma NIF/RCCM et export.',
    descEn: 'Local shops, wholesale MOQ tiers, proforma invoices & diaspora export.',
    actionFr: 'Commander / Devis B2B',
    actionEn: 'Order / B2B Quote',
    accent: '#0F2544',
    icon: ShoppingBag,
    specLabelFr: 'MOQ / Conditionnement',
    specLabelEn: 'MOQ / Packaging',
    specPlaceholder: 'Ex. MOQ 20 cartons · Livraison 48h',
  },
  {
    id: 'services',
    code: 'NENYO SERVICES',
    nameFr: 'Services & Artisans',
    nameEn: 'Services & Craftsmen',
    descFr: 'Maçons, électriciens solaires, géomètres, notaires et prestataires vérifiés.',
    descEn: 'Builders, solar engineers, surveyors, notaries & verified experts.',
    actionFr: 'Demander une intervention',
    actionEn: 'Request service',
    accent: '#1E4A7A',
    icon: Wrench,
    specLabelFr: 'Zone / Délai',
    specLabelEn: 'Coverage / Lead time',
    specPlaceholder: 'Ex. Danyi & Plateaux · Intervention 72h',
  },
  {
    id: 'real_estate',
    code: 'NENYO REAL ESTATE',
    nameFr: 'Foncier & Immobilier',
    nameEn: 'Land & Real Estate',
    descFr: 'Terrains sécurisés, parcelles agricoles, habitations et locaux commerciaux.',
    descEn: 'Verified land plots, farmland, housing & commercial premises.',
    actionFr: 'Planifier une visite',
    actionEn: 'Schedule visit',
    accent: '#7C4A15',
    icon: Home,
    specLabelFr: 'Surface / Titre',
    specLabelEn: 'Area / Title',
    specPlaceholder: 'Ex. 600 m² · Plan visé & tampon',
  },
  {
    id: 'rent',
    code: 'NENYO RENT',
    nameFr: 'Location Courte & Longue',
    nameEn: 'Short & Long Rentals',
    descFr: 'Véhicules 4×4 plateau, engins agricoles, salles et hébergements.',
    descEn: '4x4 vehicles, farm equipment, meeting halls & stays.',
    actionFr: 'Réserver des dates',
    actionEn: 'Book dates',
    accent: '#0F5257',
    icon: KeyRound,
    specLabelFr: 'Durée / Caution',
    specLabelEn: 'Duration / Deposit',
    specPlaceholder: 'Ex. Journalier · Avec chauffeur',
  },
  {
    id: 'careers',
    code: 'NENYO CAREERS',
    nameFr: 'Emplois, Stages & Talents',
    nameEn: 'Jobs, Internships & Talent',
    descFr: 'Offres locales, missions diaspora, apprentissage jeunes et CVthèque.',
    descEn: 'Local jobs, diaspora missions, apprenticeships & talent pool.',
    actionFr: 'Postuler maintenant',
    actionEn: 'Apply now',
    accent: '#2B3A67',
    icon: Briefcase,
    specLabelFr: 'Contrat / Expérience',
    specLabelEn: 'Contract / Experience',
    specPlaceholder: 'Ex. CDD 12 mois · Technicien agronome',
  },
  {
    id: 'tourism',
    code: 'NENYO TOURISM',
    nameFr: 'Écotourisme & Circuits',
    nameEn: 'Ecotourism & Trails',
    descFr: 'Monastère de Dzogbégan, cascades de Danyi, auberges et guides locaux.',
    descEn: 'Dzogbegan Monastery, Danyi waterfalls, eco-lodges & local guides.',
    actionFr: 'Réserver ce circuit',
    actionEn: 'Book experience',
    accent: '#145A46',
    icon: Compass,
    specLabelFr: 'Durée / Capacité',
    specLabelEn: 'Duration / Group size',
    specPlaceholder: 'Ex. 2 jours · 2 à 8 personnes',
  },
  {
    id: 'learning',
    code: 'NENYO LEARNING',
    nameFr: 'Formations & Langues',
    nameEn: 'Training & Languages',
    descFr: 'Cours Ewé / Kabyè, agroécologie, gestion coopérative et numérique.',
    descEn: 'Ewe / Kabye classes, agroecology, cooperative management & digital skills.',
    actionFr: 'S’inscrire à la session',
    actionEn: 'Enroll in session',
    accent: '#4A3B7C',
    icon: GraduationCap,
    specLabelFr: 'Format / Certificat',
    specLabelEn: 'Format / Certificate',
    specPlaceholder: 'Ex. Présentiel Apéyémé + Attestation QR',
  },
  {
    id: 'opportunities',
    code: 'NENYO OPPORTUNITIES',
    nameFr: 'Appels d’Offres & Investir',
    nameEn: 'Tenders & Investment',
    descFr: 'Marchés communaux, subventions ONG, projets bancables et co-investissements.',
    descEn: 'Municipal tenders, NGO grants, bankable projects & co-investment.',
    actionFr: 'Soumettre un dossier',
    actionEn: 'Submit proposal',
    accent: '#8B2635',
    icon: TrendingUp,
    specLabelFr: 'Échéance / Ticket',
    specLabelEn: 'Deadline / Ticket',
    specPlaceholder: 'Ex. Clôture 30 jours · Lot communal',
  },
  {
    id: 'logistics',
    code: 'NENYO LOGISTICS',
    nameFr: 'Transport & Livraison',
    nameEn: 'Transport & Delivery',
    descFr: 'Moto-coursiers de village, navettes Danyi–Kpalimé–Lomé et fret diaspora.',
    descEn: 'Village couriers, Danyi–Kpalime–Lome shuttles & diaspora freight.',
    actionFr: 'Planifier un enlèvement',
    actionEn: 'Schedule pickup',
    accent: '#9A5B13',
    icon: Truck,
    specLabelFr: 'Corridor / Charge max',
    specLabelEn: 'Corridor / Max load',
    specPlaceholder: 'Ex. Danyi → Kpalimé → Lomé · 1,5 T',
  },
  {
    id: 'events',
    code: 'NENYO EVENTS',
    nameFr: 'Événements & Billetterie',
    nameEn: 'Events & Ticketing',
    descFr: 'Fête traditionnelle Dzogadze Zan, forums diaspora et foires agricoles.',
    descEn: 'Dzogadze Zan festival, diaspora forums & agricultural fairs.',
    actionFr: 'Prendre un billet QR',
    actionEn: 'Get QR ticket',
    accent: '#6B2D5C',
    icon: Ticket,
    specLabelFr: 'Date / Places',
    specLabelEn: 'Date / Seats',
    specPlaceholder: 'Ex. Apéyémé · Entrée libre / Pass VIP',
  },
];

const INITIAL_MARKET_ITEMS: MarketItemRecord[] = [
  {
    id: 'mk-agri-1',
    marketId: 'agri',
    title: 'Café Arabica/Robusta lavé du Plateau de Danyi (Lot Coopérative)',
    provider: 'Coopérative Café-Cacao Danyi-Atigba',
    verified: true,
    territory: 'Danyi-Atigba · Préfecture de Danyi',
    priceLabel: '2 850 FCFA / kg (MOQ 50 kg)',
    specBadge: 'Récolte 2026 · Humidité < 12%',
    description: 'Café d’altitude (750 m) séché sur claies surélevées, traçabilité parcelle par parcelle avec bordereau coopératif.',
    createdAt: '2026-12-10',
  },
  {
    id: 'mk-agri-2',
    marketId: 'agri',
    title: 'Miel naturel de forêt de Danyi-Dzogbégan (Pots 1 L & bidons 20 L)',
    provider: 'Apiculteurs Réunis de Dzogbégan',
    verified: true,
    territory: 'Danyi-Dzogbégan · Danyi 1',
    priceLabel: '4 500 FCFA / L',
    specBadge: '100% pur · Extraction à froid',
    description: 'Miel multifloral récolté sur le plateau boisé, disponible pour détaillants de Lomé et expéditions diaspora.',
    createdAt: '2026-12-12',
  },
  {
    id: 'mk-eq-1',
    marketId: 'equipment',
    title: 'Kit Pompe Solaire Submersible 3 HP + 6 Panneaux 450W',
    provider: 'HorizonXpert Énergie & Équipements',
    verified: true,
    territory: 'Lomé (DAGL) & livraison Plateaux',
    priceLabel: '1 850 000 FCFA (Proforma disponible)',
    specBadge: 'Débit 8 m³/h · Garantie 24 mois',
    description: 'Solution complète pour forages villageois, périmètres maraîchers et écoles rurales. Installation incluse sur devis.',
    createdAt: '2026-12-08',
  },
  {
    id: 'mk-prod-1',
    marketId: 'products',
    title: 'Beurre de karité brut & savons artisanaux (Paliers gros B2B)',
    provider: 'Groupement Femmes Entrepreneures Plateaux',
    verified: true,
    territory: 'Danyi-Apéyémé · Togo',
    priceLabel: '1 900 FCFA / kg (à partir de 25 kg)',
    specBadge: 'MOQ 25 kg · Facture NIF/RCCM',
    description: 'Conditionnement export ou local, certificat d’origine territoriale NENYO inclus.',
    createdAt: '2026-12-11',
  },
  {
    id: 'mk-serv-1',
    marketId: 'services',
    title: 'Étude topographique, bornage GPS & plan visé de parcelle',
    provider: 'Cabinet Géomètre Plateaux-Lomé',
    verified: true,
    territory: 'Préfecture de Danyi & DAGL Grand Lomé',
    priceLabel: 'Sur devis · à partir de 120 000 FCFA',
    specBadge: 'Agréé · Intervention sous 72h',
    description: 'Levé GPS haute précision, vérification de conformité cadastrale et accompagnement dossier foncier.',
    createdAt: '2026-12-09',
  },
  {
    id: 'mk-re-1',
    marketId: 'real_estate',
    title: 'Parcelle agricole 2 hectares fertile (Zone café/avocatier)',
    provider: 'Agence Foncière Vérifiée Danyi 1',
    verified: true,
    territory: 'Canton d’Atigba · Danyi 1',
    priceLabel: '3 400 000 FCFA / ha',
    specBadge: '2 ha · Accès piste carrossable',
    description: 'Sol volcanique d’altitude adapté à l’arboriculture, café ou maraîchage. Vérification notariale requise avant signature.',
    createdAt: '2026-12-07',
  },
  {
    id: 'mk-rent-1',
    marketId: 'rent',
    title: 'Pick-up 4×4 Double Cabine avec chauffeur (Routes de montagne)',
    provider: 'Danyi Mobilité & Location',
    verified: true,
    territory: 'Danyi-Apéyémé ↔ Kpalimé ↔ Lomé',
    priceLabel: '45 000 FCFA / jour',
    specBadge: '4×4 climatisé · Chauffeur inclus',
    description: 'Idéal pour missions ONG, visites de chantiers, délégations investisseurs et circuits sur le plateau de Danyi.',
    createdAt: '2026-12-14',
  },
  {
    id: 'mk-car-1',
    marketId: 'careers',
    title: 'Coordinateur Terrain & Suivi de Projets Communautaires (H/F)',
    provider: 'Programme Pilote NENYO Danyi',
    verified: true,
    territory: 'Danyi-Apéyémé (Déplacements 55 villages)',
    priceLabel: 'CDD 12 mois · Rémunération selon profil',
    specBadge: 'Bac+3 Gestion/Agro · Permis moto',
    description: 'Accompagnement des CVD, collecte des preuves géolocalisées de chantiers et formation des coopératives locales.',
    createdAt: '2026-12-13',
  },
  {
    id: 'mk-tour-1',
    marketId: 'tourism',
    title: 'Circuit Découverte Plateau de Danyi : Monastère de Dzogbégan & Cascades',
    provider: 'Guides Écotouristiques de Danyi',
    verified: true,
    territory: 'Danyi-Dzogbégan & Danyi-Elavagnon',
    priceLabel: '28 000 FCFA / personne (Journée)',
    specBadge: 'Guide local certifié · Repas terroir',
    description: 'Randonnée forestière, visite du monastère bénédictin, dégustation de café de montagne et nuitée possible en auberge.',
    createdAt: '2026-12-15',
  },
  {
    id: 'mk-learn-1',
    marketId: 'learning',
    title: 'Formation pratique : Gestion coopérative & commerce digital mobile',
    provider: 'Centre de Formation Territoriale NENYO',
    verified: true,
    territory: 'Danyi-Apéyémé & En ligne',
    priceLabel: '15 000 FCFA (Bourses jeunes disponibles)',
    specBadge: '3 jours · Attestation QR vérifiée',
    description: 'Maîtriser la facturation B2B, la traçabilité des lots agricoles et la vente directe aux acheteurs de Lomé et de la diaspora.',
    createdAt: '2026-12-10',
  },
  {
    id: 'mk-opp-1',
    marketId: 'opportunities',
    title: 'Appel à partenaires : Électrification solaire de 5 écoles rurales (Danyi)',
    provider: 'Collectif Développement Danyi 1 & 2',
    verified: true,
    territory: 'Communes de Danyi 1 & Danyi 2',
    priceLabel: 'Lot estimé : 18 500 000 FCFA',
    specBadge: 'Dossier technique disponible · Ouvert',
    description: 'Recherche prestataires solaires qualifiés et co-financeurs diaspora/ONG pour équiper 5 EPP avec suivi transparent par jalons.',
    createdAt: '2026-12-16',
  },
  {
    id: 'mk-log-1',
    marketId: 'logistics',
    title: 'Navette Fret Agricole & Colis : Danyi → Kpalimé → Lomé (3×/semaine)',
    provider: 'Syndicat Transporteurs Danyi-Plateaux',
    verified: true,
    territory: 'Corridor Danyi – Kpalimé – Grand Lomé',
    priceLabel: '3 500 FCFA / sac 50 kg',
    specBadge: 'Départs Lun / Mer / Ven · Bordereau QR',
    description: 'Enlèvement groupé dans les cantons d’Atigba, Ahlon, Kakpa, Kpéta, Mempeassem et Yikpa avec livraison au Grand Marché de Lomé.',
    createdAt: '2026-12-15',
  },
  {
    id: 'mk-ev-1',
    marketId: 'events',
    title: 'Forum Économique & Diaspora de la Préfecture de Danyi 2027',
    provider: 'Comité d’Organisation Danyi & HorizonXpert',
    verified: true,
    territory: 'Danyi-Apéyémé & Streaming Diaspora',
    priceLabel: 'Inscription gratuite (Pass Investisseur : 25 000 FCFA)',
    specBadge: 'Billet QR anti-fraude · 2 jours',
    description: 'Présentation des 55 villages, bourse aux projets vérifiés, tables rondes café-cacao et rencontres B2B.',
    createdAt: '2026-12-16',
  },
];

const LS_ITEMS_KEY = 'nenyo_v10_market_items';
const LS_TX_KEY = 'nenyo_v10_market_transactions';

interface TwelveMarketplacesHubProps {
  lang?: AppLang;
  activeTerritoryName: string;
  initialMarketId?: MarketplaceId | null;
  onMarketUrlChange?: (marketId: MarketplaceId | null) => void;
  onSelectCategory?: (categoryId: string) => void;
}

export const TwelveMarketplacesHub: React.FC<TwelveMarketplacesHubProps> = ({
  lang = 'fr',
  activeTerritoryName,
  initialMarketId = null,
  onMarketUrlChange,
}) => {
  const copy = getLangCopy(lang);
  const isEn = lang === 'en' || lang === 'sw' || lang === 'ha' || lang === 'yo';

  const [selectedMarket, setSelectedMarket] = useState<MarketplaceId | null>(initialMarketId);
  const [search, setSearch] = useState('');
  const [territoryOnly, setTerritoryOnly] = useState(false);
  const [activeSubMode, setActiveSubMode] = useState<'catalog' | 'rfq' | 'trade' | 'logistics'>('catalog');

  const [items, setItems] = useState<MarketItemRecord[]>(() => {
    try {
      const raw = localStorage.getItem(LS_ITEMS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as MarketItemRecord[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return INITIAL_MARKET_ITEMS;
  });

  const [transactions, setTransactions] = useState<MarketTransactionRecord[]>(() => {
    try {
      const raw = localStorage.getItem(LS_TX_KEY);
      if (raw) return JSON.parse(raw) as MarketTransactionRecord[];
    } catch {
      // ignore
    }
    return [];
  });

  // Modal publier une offre
  const [showPublish, setShowPublish] = useState(false);
  const [pubMarketId, setPubMarketId] = useState<MarketplaceId>('agri');
  const [pubTitle, setPubTitle] = useState('');
  const [pubProvider, setPubProvider] = useState('');
  const [pubPrice, setPubPrice] = useState('');
  const [pubSpec, setPubSpec] = useState('');
  const [pubDesc, setPubDesc] = useState('');

  // Modal action sur une offre (Commander / Devis / Réserver / Postuler)
  const [activeItem, setActiveItem] = useState<MarketItemRecord | null>(null);
  const [buyerName, setBuyerName] = useState('');
  const [buyerContact, setBuyerContact] = useState('');
  const [buyerNotes, setBuyerNotes] = useState('');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // RFQ rapide
  const [rfqTitle, setRfqTitle] = useState('');
  const [rfqQty, setRfqQty] = useState('');
  const [rfqBudget, setRfqBudget] = useState('');

  useEffect(() => {
    setSelectedMarket(initialMarketId);
  }, [initialMarketId]);

  useEffect(() => {
    try {
      localStorage.setItem(LS_ITEMS_KEY, JSON.stringify(items));
    } catch {
      // ignore
    }
  }, [items]);

  useEffect(() => {
    try {
      localStorage.setItem(LS_TX_KEY, JSON.stringify(transactions));
    } catch {
      // ignore
    }
  }, [transactions]);

  const openMarket = (id: MarketplaceId | null) => {
    setSelectedMarket(id);
    setActiveSubMode('catalog');
    if (id) setPubMarketId(id);
    if (onMarketUrlChange) onMarketUrlChange(id);
  };

  const showToast = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => setToastMsg(null), 4000);
  };

  const activeDef = useMemo(
    () => MARKET_DEFINITIONS.find((m) => m.id === selectedMarket) || null,
    [selectedMarket]
  );

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (selectedMarket && item.marketId !== selectedMarket) return false;
      if (territoryOnly) {
        const needle = activeTerritoryName.toLowerCase().replace(/^préfecture de\s+/i, '').trim();
        if (!item.territory.toLowerCase().includes(needle)) return false;
      }
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.provider.toLowerCase().includes(q) ||
        item.territory.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q)
      );
    });
  }, [items, selectedMarket, territoryOnly, activeTerritoryName, search]);

  const handlePublishSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pubTitle.trim() || !pubProvider.trim()) return;
    const created: MarketItemRecord = {
      id: `mk-usr-${Date.now()}`,
      marketId: pubMarketId,
      title: pubTitle.trim(),
      provider: pubProvider.trim(),
      verified: false,
      territory: activeTerritoryName,
      priceLabel: pubPrice.trim() || (isEn ? 'On quote' : 'Sur devis'),
      specBadge: pubSpec.trim() || (isEn ? 'Direct listing' : 'Annonce directe'),
      description: pubDesc.trim() || pubTitle.trim(),
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setItems((prev) => [created, ...prev]);
    void persistToSupabaseTable('economy_listings', {
      id: created.id,
      title: created.title,
      provider_name: created.provider,
      category: created.marketId,
      locality: created.territory,
      price_label: created.priceLabel,
      description: created.description,
    });
    setPubTitle('');
    setPubProvider('');
    setPubPrice('');
    setPubSpec('');
    setPubDesc('');
    setShowPublish(false);
    openMarket(pubMarketId);
    showToast(copy.savedConfirmation);
  };

  const handleTransactionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeItem || !buyerName.trim() || !buyerContact.trim()) return;
    const def = MARKET_DEFINITIONS.find((m) => m.id === activeItem.marketId);
    const tx: MarketTransactionRecord = {
      id: `tx-${Date.now()}`,
      marketId: activeItem.marketId,
      itemId: activeItem.id,
      itemTitle: activeItem.title,
      actionType: def ? (isEn ? def.actionEn : def.actionFr) : 'Demande',
      buyerName: buyerName.trim(),
      contact: buyerContact.trim(),
      details: buyerNotes.trim() || 'Demande transmise via NENYO Markets',
      status: 'Transmis au prestataire',
      createdAt: new Date().toLocaleString('fr-FR'),
    };
    setTransactions((prev) => [tx, ...prev]);
    void persistToSupabaseTable('market_requests', {
      id: tx.id,
      title: `${tx.actionType} · ${tx.itemTitle}`,
      requester_name: tx.buyerName,
      contact: tx.contact,
      details: tx.details,
      category: tx.marketId,
    });
    setActiveItem(null);
    setBuyerName('');
    setBuyerContact('');
    setBuyerNotes('');
    showToast(copy.savedConfirmation);
  };

  const handleRfqSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rfqTitle.trim()) return;
    const tx: MarketTransactionRecord = {
      id: `rfq-${Date.now()}`,
      marketId: selectedMarket || 'products',
      itemId: 'reverse-rfq',
      itemTitle: rfqTitle.trim(),
      actionType: 'Reverse RFQ',
      buyerName: activeTerritoryName,
      contact: rfqQty.trim() || 'Quantité à préciser',
      details: rfqBudget.trim() || 'Appel d’offres inversé ouvert aux fournisseurs vérifiés',
      status: 'Enregistré',
      createdAt: new Date().toLocaleString('fr-FR'),
    };
    setTransactions((prev) => [tx, ...prev]);
    void persistToSupabaseTable('market_requests', {
      id: tx.id,
      title: `RFQ: ${tx.itemTitle}`,
      details: `${tx.contact} · ${tx.details}`,
      category: tx.marketId,
    });
    setRfqTitle('');
    setRfqQty('');
    setRfqBudget('');
    showToast(copy.savedConfirmation);
  };

  return (
    <div className="v10-markets-wrap">
      {toastMsg && (
        <div className="v10-toast" role="status">
          <CheckCircle2 size={16} /> {toastMsg}
        </div>
      )}

      {/* En-tête professionnel unifié des 12 Marketplaces */}
      <section className="v10-markets-hero">
        <div className="v10-markets-hero-top">
          <div>
            <span className="v10-kicker">{copy.marketsKicker}</span>
            <h1 className="v10-page-title">
              {activeDef ? (isEn ? activeDef.nameEn : activeDef.nameFr) : copy.marketsTitle}
            </h1>
            <p className="v10-page-sub">
              {activeDef ? (isEn ? activeDef.descEn : activeDef.descFr) : copy.marketsSubtitle}
            </p>
          </div>
          <div className="v10-markets-hero-actions">
            {activeDef && (
              <button type="button" className="v10-btn-outline" onClick={() => openMarket(null)}>
                <ArrowLeft size={15} /> {copy.backToHub}
              </button>
            )}
            <button
              type="button"
              className="v10-btn-primary"
              onClick={() => {
                if (selectedMarket) setPubMarketId(selectedMarket);
                setShowPublish(true);
              }}
            >
              <Plus size={15} /> {copy.publishOffer}
            </button>
          </div>
        </div>

        {/* Barre de recherche & filtres horizontaux propres */}
        <div className="v10-markets-toolbar">
          <div className="v10-inline-search">
            <Search size={16} />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={copy.searchMarketsPlaceholder}
            />
          </div>
          <div className="v10-toolbar-pills">
            <button
              type="button"
              className={`v10-filter-pill ${!territoryOnly ? 'active' : ''}`}
              onClick={() => setTerritoryOnly(false)}
            >
              {copy.allTerritoriesScope} ({items.length})
            </button>
            <button
              type="button"
              className={`v10-filter-pill ${territoryOnly ? 'active' : ''}`}
              onClick={() => setTerritoryOnly(true)}
            >
              <MapPin size={13} /> {activeTerritoryName}
            </button>
          </div>
        </div>

        {/* Onglets transversaux : Catalogue / Reverse RFQ / Trade Room / Logistics */}
        <div className="v10-filter-strip">
          <button
            type="button"
            className={`v10-filter-pill ${activeSubMode === 'catalog' ? 'active' : ''}`}
            onClick={() => setActiveSubMode('catalog')}
          >
            <Package size={14} /> {activeDef ? activeDef.code : copy.allMarkets}
          </button>
          <button
            type="button"
            className={`v10-filter-pill ${activeSubMode === 'rfq' ? 'active' : ''}`}
            onClick={() => setActiveSubMode('rfq')}
          >
            <ClipboardList size={14} /> {copy.rfqTab}
          </button>
          <button
            type="button"
            className={`v10-filter-pill ${activeSubMode === 'trade' ? 'active' : ''}`}
            onClick={() => setActiveSubMode('trade')}
          >
            <Handshake size={14} /> {copy.tradeRoomTab} ({transactions.length})
          </button>
          <button
            type="button"
            className={`v10-filter-pill ${activeSubMode === 'logistics' ? 'active' : ''}`}
            onClick={() => {
              setActiveSubMode('catalog');
              openMarket('logistics');
            }}
          >
            <Truck size={14} /> {copy.logisticsTab}
          </button>
        </div>
      </section>

      {/* VUE 1 : HUB DES 12 MARKETPLACES (grille propre 2 colonnes mobile / 4 desktop) */}
      {activeSubMode === 'catalog' && !selectedMarket && (
        <section className="v10-section">
          <div className="v10-market-grid">
            {MARKET_DEFINITIONS.map((m) => {
              const Icon = m.icon;
              const count = items.filter((it) => it.marketId === m.id).length;
              return (
                <button
                  key={m.id}
                  type="button"
                  className="v10-market-tile"
                  onClick={() => openMarket(m.id)}
                >
                  <div className="v10-market-tile-top">
                    <span
                      className="v10-pillar-icon"
                      style={{ background: `${m.accent}15`, color: m.accent }}
                    >
                      <Icon size={20} />
                    </span>
                    <span className="v10-market-count">
                      {count} {copy.offersCount}
                    </span>
                  </div>
                  <span className="v10-market-code" style={{ color: m.accent }}>
                    {m.code}
                  </span>
                  <h3 className="v10-market-name">{isEn ? m.nameEn : m.nameFr}</h3>
                  <p className="v10-market-desc">{isEn ? m.descEn : m.descFr}</p>
                  <span className="v10-link-arrow">
                    {copy.openMarket} <ArrowRight size={14} />
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* VUE 2 : CATALOGUE ACTIF (soit filtré sur le marché sélectionné, soit offres en vedette) */}
      {activeSubMode === 'catalog' && (
        <section className="v10-section">
          <div className="v10-section-row">
            <h2 className="v10-section-title" style={{ fontSize: '1.15rem' }}>
              {activeDef
                ? `${isEn ? activeDef.nameEn : activeDef.nameFr} (${filteredItems.length})`
                : isEn
                ? `Featured Verified Listings (${filteredItems.length})`
                : `Offres vérifiées en cours (${filteredItems.length})`}
            </h2>
          </div>

          {filteredItems.length === 0 ? (
            <div className="v10-empty-card">
              <strong>{copy.noResultsTitle}</strong>
              <p>{copy.noResultsSub}</p>
              <button
                type="button"
                className="v10-btn-primary"
                onClick={() => {
                  setTerritoryOnly(false);
                  setSearch('');
                }}
              >
                {copy.allTerritoriesScope}
              </button>
            </div>
          ) : (
            <div className="v10-listings-grid">
              {filteredItems.map((item) => {
                const def = MARKET_DEFINITIONS.find((m) => m.id === item.marketId)!;
                const Icon = def.icon;
                return (
                  <article key={item.id} className="v10-listing-card">
                    <div className="v10-listing-head">
                      <span className="v10-listing-cat" style={{ color: def.accent }}>
                        <Icon size={14} /> {def.code}
                      </span>
                      {item.verified && (
                        <span className="v10-verified-pill">
                          <ShieldCheck size={13} /> KYB
                        </span>
                      )}
                    </div>
                    <h3 className="v10-listing-title">{item.title}</h3>
                    <p className="v10-listing-provider">
                      <Building2 size={13} /> {item.provider}
                    </p>
                    <p className="v10-listing-loc">
                      <MapPin size={13} /> {item.territory}
                    </p>
                    <p className="v10-listing-desc">{item.description}</p>

                    <div className="v10-listing-meta">
                      <span className="v10-spec-chip">{item.specBadge}</span>
                      <strong className="v10-price-tag">{item.priceLabel}</strong>
                    </div>

                    <button
                      type="button"
                      className="v10-btn-primary"
                      style={{ width: '100%', justifyContent: 'center' }}
                      onClick={() => setActiveItem(item)}
                    >
                      {isEn ? def.actionEn : def.actionFr} <ArrowRight size={14} />
                    </button>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* VUE 3 : REVERSE MARKETPLACE (RFQ) */}
      {activeSubMode === 'rfq' && (
        <section className="v10-panel-card">
          <h2 className="v10-section-title" style={{ fontSize: '1.15rem' }}>
            {copy.rfqTab}
          </h2>
          <p className="v10-page-sub" style={{ marginBottom: '1rem' }}>
            {isEn
              ? 'Publish a procurement need (goods, crops, machinery, works) and receive competing quotes from verified suppliers.'
              : 'Publiez un besoin d’achat (récoltes, équipements, travaux, services) pour recevoir des devis comparatifs des fournisseurs vérifiés.'}
          </p>
          <form onSubmit={handleRfqSubmit} className="v10-form-grid">
            <label className="v10-field">
              <span>{isEn ? 'Procurement need' : 'Intitulé du besoin / appel d’offres'}</span>
              <input
                type="text"
                required
                value={rfqTitle}
                onChange={(e) => setRfqTitle(e.target.value)}
                placeholder="Ex. 2 tonnes de café lavé ou 100 sacs de ciment livrés à Danyi-Wétropé"
              />
            </label>
            <label className="v10-field">
              <span>{isEn ? 'Quantity & delivery point' : 'Quantité & lieu de livraison'}</span>
              <input
                type="text"
                value={rfqQty}
                onChange={(e) => setRfqQty(e.target.value)}
                placeholder="Ex. 2 000 kg · Livraison Lomé Port ou Apéyémé"
              />
            </label>
            <label className="v10-field">
              <span>{isEn ? 'Target budget / deadline' : 'Budget indicatif / échéance'}</span>
              <input
                type="text"
                value={rfqBudget}
                onChange={(e) => setRfqBudget(e.target.value)}
                placeholder="Ex. 5 000 000 FCFA · Sous 15 jours"
              />
            </label>
            <button type="submit" className="v10-btn-primary">
              <ClipboardList size={15} /> {copy.submitAction}
            </button>
          </form>
        </section>
      )}

      {/* VUE 4 : TRADE ROOM & HISTORIQUE PERSISTÉ */}
      {activeSubMode === 'trade' && (
        <section className="v10-panel-card">
          <h2 className="v10-section-title" style={{ fontSize: '1.15rem' }}>
            {copy.tradeRoomTab} ({transactions.length})
          </h2>
          {transactions.length === 0 ? (
            <p className="v10-page-sub">
              {isEn
                ? 'No orders, bookings, or RFQs recorded yet. Select any listing in the 12 marketplaces to start a real workflow.'
                : 'Aucune commande, réservation ou demande RFQ enregistrée pour le moment. Ouvrez une offre dans l’un des 12 marchés pour initier une transaction.'}
            </p>
          ) : (
            <div className="v10-tx-list">
              {transactions.map((tx) => (
                <div key={tx.id} className="v10-tx-row">
                  <div>
                    <span className="v10-spec-chip">{tx.actionType}</span>
                    <h4>{tx.itemTitle}</h4>
                    <p>
                      {tx.buyerName} · {tx.contact} — {tx.details}
                    </p>
                  </div>
                  <div className="v10-tx-right">
                    <span className="v10-verified-pill">{tx.status}</span>
                    <small>
                      <Calendar size={12} /> {tx.createdAt}
                    </small>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* MODAL PUBLIER UNE OFFRE */}
      {showPublish && (
        <div className="v10-modal-backdrop" onClick={() => setShowPublish(false)}>
          <div className="v10-modal" onClick={(e) => e.stopPropagation()}>
            <div className="v10-modal-head">
              <h3>{copy.publishOffer}</h3>
              <button type="button" className="v10-icon-close" onClick={() => setShowPublish(false)}>
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handlePublishSubmit} className="v10-form-grid">
              <label className="v10-field">
                <span>{isEn ? 'Target marketplace' : 'Marketplace cible'}</span>
                <select
                  value={pubMarketId}
                  onChange={(e) => setPubMarketId(e.target.value as MarketplaceId)}
                >
                  {MARKET_DEFINITIONS.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.code} — {isEn ? m.nameEn : m.nameFr}
                    </option>
                  ))}
                </select>
              </label>
              <label className="v10-field">
                <span>{isEn ? 'Listing title' : 'Titre de l’offre'}</span>
                <input
                  type="text"
                  required
                  value={pubTitle}
                  onChange={(e) => setPubTitle(e.target.value)}
                  placeholder="Ex. Cacao fermenté Grade 1 — Lot 300 kg"
                />
              </label>
              <label className="v10-field">
                <span>{isEn ? 'Company / Cooperative / Provider' : 'Entreprise / Coopérative / Prestataire'}</span>
                <input
                  type="text"
                  required
                  value={pubProvider}
                  onChange={(e) => setPubProvider(e.target.value)}
                  placeholder="Ex. Coopérative Agricole Danyi-Atigba"
                />
              </label>
              <label className="v10-field">
                <span>{isEn ? 'Price / Rate' : 'Prix / Tarif'}</span>
                <input
                  type="text"
                  value={pubPrice}
                  onChange={(e) => setPubPrice(e.target.value)}
                  placeholder="Ex. 2 500 FCFA / kg"
                />
              </label>
              <label className="v10-field">
                <span>
                  {isEn
                    ? MARKET_DEFINITIONS.find((m) => m.id === pubMarketId)?.specLabelEn
                    : MARKET_DEFINITIONS.find((m) => m.id === pubMarketId)?.specLabelFr}
                </span>
                <input
                  type="text"
                  value={pubSpec}
                  onChange={(e) => setPubSpec(e.target.value)}
                  placeholder={MARKET_DEFINITIONS.find((m) => m.id === pubMarketId)?.specPlaceholder}
                />
              </label>
              <label className="v10-field">
                <span>Description</span>
                <textarea
                  rows={3}
                  value={pubDesc}
                  onChange={(e) => setPubDesc(e.target.value)}
                  placeholder="Conditions, origine, délai de livraison ou modalités…"
                />
              </label>
              <button type="submit" className="v10-btn-primary">
                <CheckCircle2 size={15} /> {copy.submitAction}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL ACTION MÉTIER SUR UNE OFFRE */}
      {activeItem && (
        <div className="v10-modal-backdrop" onClick={() => setActiveItem(null)}>
          <div className="v10-modal" onClick={(e) => e.stopPropagation()}>
            <div className="v10-modal-head">
              <h3>{activeItem.title}</h3>
              <button type="button" className="v10-icon-close" onClick={() => setActiveItem(null)}>
                <X size={18} />
              </button>
            </div>
            <p className="v10-listing-provider" style={{ marginBottom: '0.75rem' }}>
              {activeItem.provider} · {activeItem.territory} · <strong>{activeItem.priceLabel}</strong>
            </p>
            <form onSubmit={handleTransactionSubmit} className="v10-form-grid">
              <label className="v10-field">
                <span>{isEn ? 'Your full name / Organization' : 'Votre nom complet / Organisation'}</span>
                <input
                  type="text"
                  required
                  value={buyerName}
                  onChange={(e) => setBuyerName(e.target.value)}
                  placeholder="Ex. Kossi Attah / Société HorizonXpert"
                />
              </label>
              <label className="v10-field">
                <span>{isEn ? 'Phone / WhatsApp / Email' : 'Téléphone / WhatsApp / Email'}</span>
                <input
                  type="text"
                  required
                  value={buyerContact}
                  onChange={(e) => setBuyerContact(e.target.value)}
                  placeholder="Ex. +228 90 00 00 00"
                />
              </label>
              <label className="v10-field">
                <span>{isEn ? 'Quantity, dates, or message' : 'Quantité, dates souhaitées ou précisions'}</span>
                <textarea
                  rows={3}
                  value={buyerNotes}
                  onChange={(e) => setBuyerNotes(e.target.value)}
                  placeholder="Précisez vos quantités, dates ou lieu de livraison…"
                />
              </label>
              <button type="submit" className="v10-btn-primary">
                <CheckCircle2 size={15} /> {copy.submitAction}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
