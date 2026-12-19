// NENYO V6.2 — Couche multilingue légère (FR / EN) — Propriété d'HorizonXpert

export type AppLang = 'fr' | 'en';

export const UI_COPY: Record<
  AppLang,
  {
    envDemo: string;
    envLive: string;
    liteOff: string;
    liteOn: string;
    dark: string;
    light: string;
    navHome: string;
    navTerritories: string;
    navMarket: string;
    navProjects: string;
    navObservatory: string;
    navAccount: string;
    signIn: string;
    mySpace: string;
    heroTitle: string;
    heroSubtitle: string;
    searchPlaceholder: string;
    exploreBtn: string;
    projectsBtn: string;
    needsTitle: string;
    needsSubtitle: string;
    footerTagline: string;
  }
> = {
  fr: {
    envDemo: 'Mode Démo · Pilote Danyi',
    envLive: 'Connecté · Supabase NENYO',
    liteOff: 'Faible débit',
    liteOn: '2G : actif',
    dark: 'Sombre',
    light: 'Clair',
    navHome: 'Accueil',
    navTerritories: 'Explorer',
    navMarket: 'Marché',
    navProjects: 'Projets',
    navObservatory: 'Observatoire',
    navAccount: 'Compte',
    signIn: 'Connexion',
    mySpace: 'Mon espace',
    heroTitle: 'Connecter les territoires. Transformer les vies.',
    heroSubtitle:
      'L’infrastructure numérique territoriale africaine qui relie habitants, diaspora, entreprises, projets et collectivités — à commencer par la Préfecture de Danyi.',
    searchPlaceholder: 'Rechercher un territoire, un projet, une mairie, un service...',
    exploreBtn: 'Explorer',
    projectsBtn: 'Voir les projets',
    needsTitle: 'Que souhaitez-vous faire ?',
    needsSubtitle: 'Accès direct aux services de votre territoire, sans complexité technique.',
    footerTagline:
      'Connecter les territoires. Transformer les vies. Infrastructure numérique territoriale panafricaine, déployée à partir de la Préfecture de Danyi (Togo).',
  },
  en: {
    envDemo: 'Demo Mode · Danyi Pilot',
    envLive: 'Connected · NENYO Cloud',
    liteOff: 'Low data',
    liteOn: '2G: on',
    dark: 'Dark',
    light: 'Light',
    navHome: 'Home',
    navTerritories: 'Explore',
    navMarket: 'Market',
    navProjects: 'Projects',
    navObservatory: 'Observatory',
    navAccount: 'Account',
    signIn: 'Sign in',
    mySpace: 'My space',
    heroTitle: 'Connecting territories. Transforming lives.',
    heroSubtitle:
      'Pan-African digital territorial infrastructure connecting residents, diaspora, businesses, projects, and local authorities — starting in Danyi Prefecture.',
    searchPlaceholder: 'Search a territory, project, town hall, service...',
    exploreBtn: 'Explore',
    projectsBtn: 'View projects',
    needsTitle: 'What would you like to do?',
    needsSubtitle: 'Direct access to local territorial services with zero technical friction.',
    footerTagline:
      'Connecting territories. Transforming lives. Pan-African territorial digital infrastructure deployed from Danyi Prefecture (Togo).',
  },
};
