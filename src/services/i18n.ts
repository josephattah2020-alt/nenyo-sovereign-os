// NENYO V6.3 — Couche Multilingue 12 Langues (Panafricain + Langues Locales + RTL Arabe)
// Propriété : HorizonXpert

export type AppLang =
  | 'fr'
  | 'en'
  | 'ar'
  | 'pt'
  | 'es'
  | 'sw'
  | 'ee'
  | 'bm'
  | 'wo'
  | 'ha'
  | 'yo'
  | 'zh';

export interface LanguageMeta {
  code: AppLang;
  short: string;
  nativeName: string;
  dir: 'ltr' | 'rtl';
}

export const SUPPORTED_LANGUAGES: LanguageMeta[] = [
  { code: 'fr', short: 'FR', nativeName: 'Français', dir: 'ltr' },
  { code: 'en', short: 'EN', nativeName: 'English', dir: 'ltr' },
  { code: 'ee', short: 'EE', nativeName: 'Eʋegbe (Ewé)', dir: 'ltr' },
  { code: 'bm', short: 'BM', nativeName: 'Bamanankan', dir: 'ltr' },
  { code: 'wo', short: 'WO', nativeName: 'Wolof', dir: 'ltr' },
  { code: 'ha', short: 'HA', nativeName: 'Hausa', dir: 'ltr' },
  { code: 'yo', short: 'YO', nativeName: 'Yorùbá', dir: 'ltr' },
  { code: 'sw', short: 'SW', nativeName: 'Kiswahili', dir: 'ltr' },
  { code: 'ar', short: 'AR', nativeName: 'العربية', dir: 'rtl' },
  { code: 'pt', short: 'PT', nativeName: 'Português', dir: 'ltr' },
  { code: 'es', short: 'ES', nativeName: 'Español', dir: 'ltr' },
  { code: 'zh', short: 'ZH', nativeName: '中文', dir: 'ltr' },
];

export interface UiDictionary {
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
  switchLabel: string;
  clearLabel: string;
  heroTitle: string;
  heroSubtitle: string;
  searchPlaceholder: string;
  exploreBtn: string;
  projectsBtn: string;
  needsTitle: string;
  needsSubtitle: string;
  footerTagline: string;
}

const FR_BASE: UiDictionary = {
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
  switchLabel: 'Changer',
  clearLabel: 'Effacer',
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
};

export const UI_COPY: Record<AppLang, UiDictionary> = {
  fr: FR_BASE,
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
    switchLabel: 'Switch',
    clearLabel: 'Clear',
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
  ee: {
    ...FR_BASE,
    envDemo: 'Kpɔɖeŋu · Danyi (Togo)',
    navHome: 'Gɔmedzedze',
    navTerritories: 'Anyigbawo',
    navMarket: 'Asime',
    navProjects: 'Dɔwɔwɔwo',
    navObservatory: 'Nyatakaka',
    navAccount: 'Akɔnta',
    signIn: 'Ge ɖe eme',
    mySpace: 'Nye teƒe',
    switchLabel: 'Trɔ',
    heroTitle: 'Miabɔ anyigbawo ɖekae. Miatrɔ agbenɔnɔ.',
    heroSubtitle:
      'Afrika anyigbawo ƒe mɔ̃ɖaŋununya si blaa dukɔmeviwo, dutatɔwo, dɔwɔƒewo kple dziɖuɖuwo ɖekae — tso Danyi.',
    searchPlaceholder: 'Di anyigba, dɔwɔwɔ, asime alo dɔdzikpɔƒe...',
    exploreBtn: 'Kpɔ',
    projectsBtn: 'Kpɔ dɔwɔwɔwo',
    needsTitle: 'Nu ka nèdi be yeawɔ?',
    needsSubtitle: 'Mɔ kpui na wò anyigba ƒe dɔwɔƒewo katã.',
  },
  bm: {
    ...FR_BASE,
    envDemo: 'Misali · Danyi / Sikasso',
    navHome: 'Daminɛ',
    navTerritories: 'Jamana',
    navMarket: 'Sugu',
    navProjects: 'Baarakɛtaw',
    navObservatory: 'Kibaruyɔrɔ',
    navAccount: 'Jate',
    signIn: 'Don',
    mySpace: 'N ka yɔrɔ',
    switchLabel: 'Yɛlɛma',
    heroTitle: 'Ka duguw ni jamanaw siri ɲɔgɔn na. Ka ɲɛnamaya yɛlɛma.',
    heroSubtitle:
      'Farafinna dugukolo baarakɛminɛn min bɛ sigidaw, diyaspora, jago ni fanga lajɛ ɲɔgɔn kan.',
    searchPlaceholder: 'Dugu, baarakɛta, sugu walima baara ɲini...',
    exploreBtn: 'Lajɛ',
    projectsBtn: 'Baarakɛtaw lajɛ',
    needsTitle: 'I b’a fɛ ka mun kɛ?',
    needsSubtitle: 'Sira nɔgɔman ka taa i ka sigida baaraw la.',
  },
  wo: {
    ...FR_BASE,
    envDemo: 'Misal · Danyi / Thiès',
    navHome: 'Dalal',
    navTerritories: 'Gox yi',
    navMarket: 'Marsee',
    navProjects: 'Porose yi',
    navObservatory: 'Xibaar yi',
    navAccount: 'Kont',
    signIn: 'Dugg',
    mySpace: 'Sama barab',
    switchLabel: 'Soppi',
    heroTitle: 'Lëkkale gox yi. Soppi dundin wi.',
    heroSubtitle:
      'Jumtukaayu dijital bu Afrik ngir boole askan wi, diaspora bi, liggéeyukaay yi ak mairii yi.',
    searchPlaceholder: 'Seet ab gox, porose, mairii walla liggéey...',
    exploreBtn: 'Gis',
    projectsBtn: 'Gis porose yi',
    needsTitle: 'Lan nga bëgg def?',
    needsSubtitle: 'Yoon wu yomb ngir jot ci liggéeyu sa gox.',
  },
  ha: {
    ...FR_BASE,
    envDemo: 'Misali · NENYO Afirka',
    navHome: 'Farko',
    navTerritories: 'Yankuna',
    navMarket: 'Kasuwa',
    navProjects: 'Ayyuka',
    navObservatory: 'Bayanai',
    navAccount: 'Asusu',
    signIn: 'Shiga',
    mySpace: 'Wurina',
    switchLabel: 'Canza',
    heroTitle: 'Haɗa yankuna. Sauya rayuwa.',
    heroSubtitle:
      'Tsarin dijital na yankunan Afirka da ke haɗa mazauna, ’yan ƙasashen waje, kasuwanci da hukumomi.',
    searchPlaceholder: 'Nemi yanki, aiki, kasuwa ko hukuma...',
    exploreBtn: 'Bincika',
    projectsBtn: 'Duba ayyuka',
    needsTitle: 'Me kake son yi?',
    needsSubtitle: 'Shiga kai tsaye zuwa ayyukan yankinka ba tare da wahala ba.',
  },
  yo: {
    ...FR_BASE,
    envDemo: 'Àpẹẹrẹ · NENYO Áfíríkà',
    navHome: 'Ìbẹ̀rẹ̀',
    navTerritories: 'Àgbègbè',
    navMarket: 'Ọjà',
    navProjects: 'Iṣẹ́ àkànṣe',
    navObservatory: 'Àkíyèsí',
    navAccount: 'Àkáǹtì',
    signIn: 'Wọlé',
    mySpace: 'Àyè mi',
    switchLabel: 'Yí padà',
    heroTitle: 'Ṣíṣopọ̀ àwọn agbègbè. Yíyí ìgbésí ayé padà.',
    heroSubtitle:
      'Ètò ẹ̀rọ-ayélujára ti Áfíríkà tó ń so ará ìlú, àwọn ará òkè-òkun, ìṣòwò àti ìjọba ìbílẹ̀ pọ̀.',
    searchPlaceholder: 'Wá agbègbè, iṣẹ́ àkànṣe, ọjà tàbí iṣẹ́...',
    exploreBtn: 'Ṣàwárí',
    projectsBtn: 'Wo àwọn iṣẹ́',
    needsTitle: 'Kí ni o fẹ́ ṣe?',
    needsSubtitle: 'Ìráyè tààrà sí àwọn iṣẹ́ agbègbè rẹ láìsí ìṣòro.',
  },
  sw: {
    ...FR_BASE,
    envDemo: 'Majaribio · NENYO Afrika',
    navHome: 'Mwanzo',
    navTerritories: 'Maeneo',
    navMarket: 'Soko',
    navProjects: 'Miradi',
    navObservatory: 'Takwimu',
    navAccount: 'Akaunti',
    signIn: 'Ingia',
    mySpace: 'Nafasi yangu',
    switchLabel: 'Badili',
    heroTitle: 'Kuunganisha maeneo. Kubadilisha maisha.',
    heroSubtitle:
      'Miundombinu ya kidijitali ya Kiafrika inayounganisha wakazi, diaspora, biashara, miradi na mamlaka za mitaa.',
    searchPlaceholder: 'Tafuta eneo, mradi, huduma au soko...',
    exploreBtn: 'Chunguza',
    projectsBtn: 'Tazama miradi',
    needsTitle: 'Ungependa kufanya nini?',
    needsSubtitle: 'Ufikiaji wa moja kwa moja kwa huduma za eneo lako.',
  },
  ar: {
    envDemo: 'وضع تجريبي · دانيي',
    envLive: 'متصل · سحابة نينيو',
    liteOff: 'بيانات أقل',
    liteOn: '2G: نشط',
    dark: 'داكن',
    light: 'فاتح',
    navHome: 'الرئيسية',
    navTerritories: 'الأقاليم',
    navMarket: 'السوق',
    navProjects: 'المشاريع',
    navObservatory: 'المرصد',
    navAccount: 'الحساب',
    signIn: 'دخول',
    mySpace: 'مساحتي',
    switchLabel: 'تغيير',
    clearLabel: 'مسح',
    heroTitle: 'ربط الأقاليم. تغيير الحياة.',
    heroSubtitle:
      'بنية تحتية رقمية إقليمية إفريقية تربط السكان والجالية والشركات والمشاريع والسلطات المحلية — انطلاقاً من محافظة دانيي.',
    searchPlaceholder: 'ابحث عن إقليم أو مشروع أو بلدية أو خدمة...',
    exploreBtn: 'استكشاف',
    projectsBtn: 'عرض المشاريع',
    needsTitle: 'ماذا تريد أن تفعل؟',
    needsSubtitle: 'وصول مباشر إلى خدمات إقليمك دون تعقيد تقني.',
    footerTagline:
      'ربط الأقاليم. تغيير الحياة. بنية تحتية رقمية إقليمية إفريقية مملوكة لـ HorizonXpert.',
  },
  pt: {
    envDemo: 'Modo Demo · Piloto Danyi',
    envLive: 'Conectado · NENYO Cloud',
    liteOff: 'Baixo dado',
    liteOn: '2G: ativo',
    dark: 'Escuro',
    light: 'Claro',
    navHome: 'Início',
    navTerritories: 'Explorar',
    navMarket: 'Mercado',
    navProjects: 'Projetos',
    navObservatory: 'Observatório',
    navAccount: 'Conta',
    signIn: 'Entrar',
    mySpace: 'Meu espaço',
    switchLabel: 'Mudar',
    clearLabel: 'Limpar',
    heroTitle: 'Conectar territórios. Transformar vidas.',
    heroSubtitle:
      'Infraestrutura digital territorial africana que liga habitantes, diáspora, empresas, projetos e autoridades locais.',
    searchPlaceholder: 'Pesquisar território, projeto, serviço ou mercado...',
    exploreBtn: 'Explorar',
    projectsBtn: 'Ver projetos',
    needsTitle: 'O que gostaria de fazer?',
    needsSubtitle: 'Acesso direto aos serviços do seu território sem complexidade.',
    footerTagline:
      'Conectar territórios. Transformar vidas. Infraestrutura digital territorial pan-africana da HorizonXpert.',
  },
  es: {
    envDemo: 'Modo Demo · Piloto Danyi',
    envLive: 'Conectado · NENYO Cloud',
    liteOff: 'Bajo dato',
    liteOn: '2G: activo',
    dark: 'Oscuro',
    light: 'Claro',
    navHome: 'Inicio',
    navTerritories: 'Explorar',
    navMarket: 'Mercado',
    navProjects: 'Proyectos',
    navObservatory: 'Observatorio',
    navAccount: 'Cuenta',
    signIn: 'Acceder',
    mySpace: 'Mi espacio',
    switchLabel: 'Cambiar',
    clearLabel: 'Borrar',
    heroTitle: 'Conectar territorios. Transformar vidas.',
    heroSubtitle:
      'Infraestructura digital territorial africana que conecta habitantes, diáspora, empresas, proyectos y autoridades locales.',
    searchPlaceholder: 'Buscar territorio, proyecto, municipio o servicio...',
    exploreBtn: 'Explorar',
    projectsBtn: 'Ver proyectos',
    needsTitle: '¿Qué desea hacer?',
    needsSubtitle: 'Acceso directo a los servicios de su territorio sin fricción técnica.',
    footerTagline:
      'Conectar territorios. Transformar vidas. Infraestructura digital territorial panafricana de HorizonXpert.',
  },
  zh: {
    envDemo: '演示模式 · 达尼试点',
    envLive: '已连接 · NENYO 云端',
    liteOff: '省流量',
    liteOn: '2G 已开',
    dark: '深色',
    light: '浅色',
    navHome: '首页',
    navTerritories: '探索',
    navMarket: '市场',
    navProjects: '项目',
    navObservatory: '数据台',
    navAccount: '账户',
    signIn: '登录',
    mySpace: '我的空间',
    switchLabel: '切换',
    clearLabel: '清除',
    heroTitle: '连接非洲区域，改变社区生活。',
    heroSubtitle:
      '泛非数字区域基础设施，连接当地居民、海外侨胞、企业、发展项目与地方政府——从多哥达尼省启航。',
    searchPlaceholder: '搜索地区、项目、公共服务或本地商家...',
    exploreBtn: '探索',
    projectsBtn: '查看项目',
    needsTitle: '您想做什么？',
    needsSubtitle: '零门槛直达本地公共服务、市场与透明项目。',
    footerTagline: '连接非洲区域，改变社区生活。HorizonXpert 旗下泛非区域数字基础设施。',
  },
};
