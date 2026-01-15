/**
 * Bibliothèque d'intrants pour la méthanisation
 * Données de référence avec valeurs réalistes
 */

export const seedIntrants = [
  // ==========================================
  // EFFLUENTS D'ÉLEVAGE
  // ==========================================
  {
    id: "int-001",
    nom: "Lisier de porc",
    categorie: "effluent",
    ms_pourcent: 8,
    mo_pourcent_ms: 75,
    potentiel_methanogene: 400,
    risque_sedimentation: 1,
    notes: "Intrant de base très fluide, bon pour maintenir une MS basse dans le digesteur"
  },
  {
    id: "int-002",
    nom: "Lisier bovin",
    categorie: "effluent",
    ms_pourcent: 10,
    mo_pourcent_ms: 80,
    potentiel_methanogene: 450,
    risque_sedimentation: 2,
    notes: "Peut contenir des fibres longues, surveiller le brassage"
  },
  {
    id: "int-003",
    nom: "Fumier de bovins",
    categorie: "effluent",
    ms_pourcent: 25,
    mo_pourcent_ms: 85,
    potentiel_methanogene: 320,
    risque_sedimentation: 3,
    notes: "Riche en paille, dilution recommandée"
  },
  {
    id: "int-004",
    nom: "Fumier de volailles",
    categorie: "effluent",
    ms_pourcent: 45,
    mo_pourcent_ms: 75,
    potentiel_methanogene: 380,
    risque_sedimentation: 3,
    notes: "Riche en azote, attention au ratio C/N"
  },
  {
    id: "int-005",
    nom: "Lisier de canard",
    categorie: "effluent",
    ms_pourcent: 5,
    mo_pourcent_ms: 70,
    potentiel_methanogene: 350,
    risque_sedimentation: 2,
    notes: "Très liquide, peut contenir du sable"
  },
  {
    id: "int-006",
    nom: "Fumier de cheval",
    categorie: "effluent",
    ms_pourcent: 30,
    mo_pourcent_ms: 80,
    potentiel_methanogene: 280,
    risque_sedimentation: 3,
    notes: "Riche en fibres ligneuses, dégradation lente"
  },

  // ==========================================
  // MATIÈRES VÉGÉTALES
  // ==========================================
  {
    id: "int-007",
    nom: "Ensilage de maïs",
    categorie: "vegetal",
    ms_pourcent: 35,
    mo_pourcent_ms: 96,
    potentiel_methanogene: 450,
    risque_sedimentation: 1,
    notes: "Excellent potentiel méthanogène, référence du secteur"
  },
  {
    id: "int-008",
    nom: "CIVE seigle",
    categorie: "vegetal",
    ms_pourcent: 20,
    mo_pourcent_ms: 95,
    potentiel_methanogene: 420,
    risque_sedimentation: 1,
    notes: "Culture Intermédiaire à Vocation Énergétique"
  },
  {
    id: "int-009",
    nom: "CIVE avoine",
    categorie: "vegetal",
    ms_pourcent: 18,
    mo_pourcent_ms: 95,
    potentiel_methanogene: 410,
    risque_sedimentation: 1,
    notes: "Bonne alternative au seigle"
  },
  {
    id: "int-010",
    nom: "Ensilage d'herbe",
    categorie: "vegetal",
    ms_pourcent: 25,
    mo_pourcent_ms: 92,
    potentiel_methanogene: 380,
    risque_sedimentation: 2,
    notes: "Variable selon le stade de coupe"
  },
  {
    id: "int-011",
    nom: "Paille de blé",
    categorie: "vegetal",
    ms_pourcent: 88,
    mo_pourcent_ms: 94,
    potentiel_methanogene: 250,
    risque_sedimentation: 2,
    notes: "Riche en carbone, utile pour ajuster le C/N"
  },
  {
    id: "int-012",
    nom: "Pulpes de betteraves",
    categorie: "vegetal",
    ms_pourcent: 12,
    mo_pourcent_ms: 92,
    potentiel_methanogene: 480,
    risque_sedimentation: 1,
    notes: "Fermentation rapide, attention à l'acidose"
  },
  {
    id: "int-013",
    nom: "Fanes de pommes de terre",
    categorie: "vegetal",
    ms_pourcent: 15,
    mo_pourcent_ms: 88,
    potentiel_methanogene: 350,
    risque_sedimentation: 3,
    notes: "Peut contenir de la terre"
  },
  {
    id: "int-014",
    nom: "Sorgho ensilé",
    categorie: "vegetal",
    ms_pourcent: 28,
    mo_pourcent_ms: 95,
    potentiel_methanogene: 430,
    risque_sedimentation: 1,
    notes: "Alternative au maïs en zone sèche"
  },

  // ==========================================
  // DÉCHETS AGRO-INDUSTRIELS
  // ==========================================
  {
    id: "int-015",
    nom: "Marc de pomme",
    categorie: "dechet_industrie",
    ms_pourcent: 22,
    mo_pourcent_ms: 95,
    potentiel_methanogene: 350,
    risque_sedimentation: 4,
    notes: "Contient des pépins, risque de sédimentation"
  },
  {
    id: "int-016",
    nom: "Marc de raisin",
    categorie: "dechet_industrie",
    ms_pourcent: 35,
    mo_pourcent_ms: 94,
    potentiel_methanogene: 320,
    risque_sedimentation: 4,
    notes: "Pépins et rafles, surveiller la sédimentation"
  },
  {
    id: "int-017",
    nom: "Radicelles d'orge",
    categorie: "dechet_industrie",
    ms_pourcent: 90,
    mo_pourcent_ms: 92,
    potentiel_methanogene: 520,
    risque_sedimentation: 5,
    notes: "⚠️ ATTENTION : Très sédimentant, limiter à 5-10% de la ration"
  },
  {
    id: "int-018",
    nom: "Lactosérum",
    categorie: "dechet_industrie",
    ms_pourcent: 6,
    mo_pourcent_ms: 90,
    potentiel_methanogene: 650,
    risque_sedimentation: 1,
    notes: "Excellent PM, sucres rapides, risque d'acidose"
  },
  {
    id: "int-019",
    nom: "Graisses de flottation",
    categorie: "dechet_industrie",
    ms_pourcent: 95,
    mo_pourcent_ms: 98,
    potentiel_methanogene: 800,
    risque_sedimentation: 2,
    notes: "Très haut PM, introduire progressivement"
  },
  {
    id: "int-020",
    nom: "Drêches de brasserie",
    categorie: "dechet_industrie",
    ms_pourcent: 25,
    mo_pourcent_ms: 95,
    potentiel_methanogene: 480,
    risque_sedimentation: 2,
    notes: "Bon équilibre PM/risque"
  },
  {
    id: "int-021",
    nom: "Glycérine brute",
    categorie: "dechet_industrie",
    ms_pourcent: 85,
    mo_pourcent_ms: 98,
    potentiel_methanogene: 750,
    risque_sedimentation: 1,
    notes: "Co-produit biodiesel, très énergétique"
  },
  {
    id: "int-022",
    nom: "Écarts de tri légumes",
    categorie: "dechet_industrie",
    ms_pourcent: 10,
    mo_pourcent_ms: 88,
    potentiel_methanogene: 400,
    risque_sedimentation: 3,
    notes: "Variable selon la composition"
  },
  {
    id: "int-023",
    nom: "Tourteaux de colza",
    categorie: "dechet_industrie",
    ms_pourcent: 90,
    mo_pourcent_ms: 94,
    potentiel_methanogene: 550,
    risque_sedimentation: 2,
    notes: "Riche en protéines et lipides"
  },

  // ==========================================
  // DÉCHETS DE COLLECTIVITÉS
  // ==========================================
  {
    id: "int-024",
    nom: "Tontes de pelouse",
    categorie: "collectivite",
    ms_pourcent: 20,
    mo_pourcent_ms: 88,
    potentiel_methanogene: 320,
    risque_sedimentation: 3,
    notes: "Peut contenir des indésirables (cailloux, plastiques)"
  },
  {
    id: "int-025",
    nom: "Biodéchets de cantine",
    categorie: "collectivite",
    ms_pourcent: 25,
    mo_pourcent_ms: 93,
    potentiel_methanogene: 480,
    risque_sedimentation: 2,
    notes: "Nécessite une hygiénisation préalable"
  },
  {
    id: "int-026",
    nom: "Biodéchets de supermarché",
    categorie: "collectivite",
    ms_pourcent: 20,
    mo_pourcent_ms: 90,
    potentiel_methanogene: 450,
    risque_sedimentation: 2,
    notes: "Retirer les emballages plastiques"
  },
  {
    id: "int-027",
    nom: "Feuilles mortes",
    categorie: "collectivite",
    ms_pourcent: 40,
    mo_pourcent_ms: 85,
    potentiel_methanogene: 220,
    risque_sedimentation: 3,
    notes: "Dégradation lente, utile comme structurant"
  },
  {
    id: "int-028",
    nom: "Déchets de marché",
    categorie: "collectivite",
    ms_pourcent: 15,
    mo_pourcent_ms: 88,
    potentiel_methanogene: 380,
    risque_sedimentation: 3,
    notes: "Composition variable, tri recommandé"
  },
  {
    id: "int-029",
    nom: "Broyat d'élagage",
    categorie: "collectivite",
    ms_pourcent: 50,
    mo_pourcent_ms: 92,
    potentiel_methanogene: 200,
    risque_sedimentation: 4,
    notes: "Ligneux, dégradation très lente"
  },
  {
    id: "int-030",
    nom: "Huiles alimentaires usagées",
    categorie: "collectivite",
    ms_pourcent: 99,
    mo_pourcent_ms: 99,
    potentiel_methanogene: 850,
    risque_sedimentation: 1,
    notes: "Excellent PM, risque de moussage"
  }
];

/**
 * Configuration par défaut du digesteur
 */
export const defaultDigesteurConfig = {
  nom_installation: "Unité de méthanisation",
  volume_utile_m3: 1500,
  objectif_production_nm3_h: 150,
  puissance_agitation_kw: 15,
  temperature_fonctionnement: 38
};

/**
 * Catégories d'intrants avec métadonnées
 */
export const categories = [
  {
    id: "effluent",
    nom: "Effluents d'élevage",
    description: "Lisiers et fumiers d'origine animale",
    couleur: "amber",
    icone: "🐄"
  },
  {
    id: "vegetal",
    nom: "Matières végétales",
    description: "Cultures énergétiques et résidus végétaux",
    couleur: "green",
    icone: "🌱"
  },
  {
    id: "dechet_industrie",
    nom: "Déchets agro-industriels",
    description: "Co-produits de l'industrie agroalimentaire",
    couleur: "purple",
    icone: "🏭"
  },
  {
    id: "collectivite",
    nom: "Déchets de collectivités",
    description: "Biodéchets et déchets verts",
    couleur: "blue",
    icone: "🏘️"
  }
];

/**
 * Seuils d'alerte pour les indicateurs
 */
export const seuils = {
  cov: {
    min: 1.5,
    max: 4.5,
    critique: 5.5
  },
  tsh: {
    min: 25,
    optimal_min: 30,
    optimal_max: 60,
    max: 80
  },
  sedimentation: {
    faible: 2,
    modere: 3,
    eleve: 4,
    critique: 5
  }
};

export default seedIntrants;
