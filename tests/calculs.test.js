/**
 * Tests unitaires pour les fonctions de calcul
 */
import { describe, it, expect } from 'vitest';
import {
  calculerMS,
  calculerMO,
  calculerProductionCH4,
  calculerCOV,
  calculerTSH,
  calculerScoreSedimentation,
  calculerIndicateurs,
  genererAlertes,
  getStatutCOV,
  getStatutTSH,
  getStatutSedimentation
} from '../src/utils/calculs';

describe('Calculs de base', () => {
  describe('calculerMS', () => {
    it('calcule correctement la matière sèche', () => {
      // 10 tonnes à 35% MS = 3500 kg MS
      expect(calculerMS(10, 35)).toBe(3500);
    });

    it('retourne 0 pour un tonnage de 0', () => {
      expect(calculerMS(0, 35)).toBe(0);
    });

    it('retourne 0 pour un MS de 0%', () => {
      expect(calculerMS(10, 0)).toBe(0);
    });
  });

  describe('calculerMO', () => {
    it('calcule correctement la matière organique', () => {
      // 3500 kg MS à 96% MO = 3360 kg MO
      expect(calculerMO(3500, 96)).toBe(3360);
    });

    it('retourne 0 pour MS de 0', () => {
      expect(calculerMO(0, 96)).toBe(0);
    });
  });

  describe('calculerProductionCH4', () => {
    it('calcule correctement la production de méthane', () => {
      // 3360 kg MO (3.36 t) × 450 Nm³/t = 1512 Nm³ CH4
      expect(calculerProductionCH4(3360, 450)).toBe(1512);
    });
  });

  describe('calculerCOV', () => {
    it('calcule correctement la COV', () => {
      // 3360 kg MO / 1500 m³ = 2.24 kg/m³/j
      expect(calculerCOV(3360, 1500)).toBeCloseTo(2.24, 2);
    });

    it('retourne 0 si volume est 0', () => {
      expect(calculerCOV(3360, 0)).toBe(0);
    });
  });

  describe('calculerTSH', () => {
    it('calcule correctement le TSH', () => {
      // 1500 m³ / 30 tonnes = 50 jours
      expect(calculerTSH(1500, 30)).toBe(50);
    });

    it('retourne Infinity si tonnage est 0', () => {
      expect(calculerTSH(1500, 0)).toBe(Infinity);
    });
  });
});

describe('Score de sédimentation', () => {
  it('calcule la moyenne pondérée des risques', () => {
    const ration = [
      { intrant: { risque_sedimentation: 1 }, tonnage: 10 },
      { intrant: { risque_sedimentation: 5 }, tonnage: 10 }
    ];
    // (1×10 + 5×10) / 20 = 3
    expect(calculerScoreSedimentation(ration)).toBe(3);
  });

  it('pondère correctement par le tonnage', () => {
    const ration = [
      { intrant: { risque_sedimentation: 1 }, tonnage: 90 },
      { intrant: { risque_sedimentation: 5 }, tonnage: 10 }
    ];
    // (1×90 + 5×10) / 100 = 1.4 → arrondi à 1
    expect(calculerScoreSedimentation(ration)).toBe(1);
  });

  it('retourne 0 pour une ration vide', () => {
    expect(calculerScoreSedimentation([])).toBe(0);
  });
});

describe('calculerIndicateurs', () => {
  const config = {
    volume_utile_m3: 1500,
    objectif_production_nm3_h: 150
  };

  const rationSimple = [
    {
      intrant: {
        id: '1',
        nom: 'Ensilage de maïs',
        ms_pourcent: 35,
        mo_pourcent_ms: 96,
        potentiel_methanogene: 450,
        risque_sedimentation: 1
      },
      tonnage: 10
    }
  ];

  it('calcule tous les indicateurs pour une ration simple', () => {
    const result = calculerIndicateurs(rationSimple, config);

    // MS = 10 × 1000 × 0.35 = 3500 kg
    expect(result.total_ms_kg).toBe(3500);

    // MO = 3500 × 0.96 = 3360 kg
    expect(result.total_mo_kg).toBe(3360);

    // COV = 3360 / 1500 = 2.24 kg/m³/j
    expect(result.cov).toBeCloseTo(2.24, 2);

    // TSH = 1500 / 10 = 150 jours
    expect(result.tsh).toBe(150);

    // Score sédimentation = 1
    expect(result.score_sedimentation).toBe(1);
  });

  it('retourne des valeurs par défaut pour une ration vide', () => {
    const result = calculerIndicateurs([], config);

    expect(result.cov).toBe(0);
    expect(result.tsh).toBe(Infinity);
    expect(result.score_sedimentation).toBe(0);
    expect(result.alertes).toEqual([]);
  });
});

describe('Génération des alertes', () => {
  const config = {
    volume_utile_m3: 1500,
    objectif_production_nm3_h: 150
  };

  it('génère une alerte pour COV élevée (> 4.5)', () => {
    const alertes = genererAlertes(5.0, 40, 2, config);

    expect(alertes.some(a => a.id === 'cov-elevee')).toBe(true);
    expect(alertes.some(a => a.niveau === 'danger')).toBe(true);
  });

  it('génère une alerte pour COV faible (< 1.5)', () => {
    const alertes = genererAlertes(1.0, 40, 2, config);

    expect(alertes.some(a => a.id === 'cov-faible')).toBe(true);
    expect(alertes.some(a => a.niveau === 'warning')).toBe(true);
  });

  it('génère une alerte pour TSH court (< 25)', () => {
    const alertes = genererAlertes(2.5, 20, 2, config);

    expect(alertes.some(a => a.id === 'tsh-court')).toBe(true);
  });

  it('génère une alerte pour sédimentation critique (>= 5)', () => {
    const alertes = genererAlertes(2.5, 40, 5, config);

    expect(alertes.some(a => a.id === 'sed-critique')).toBe(true);
    expect(alertes.some(a => a.niveau === 'danger')).toBe(true);
  });

  it('ne génère pas d\'alerte pour des valeurs optimales', () => {
    const alertes = genererAlertes(2.5, 45, 2, config);

    // Pas d'alerte COV ni TSH ni sédimentation
    expect(alertes.filter(a =>
      a.id === 'cov-elevee' ||
      a.id === 'cov-faible' ||
      a.id === 'tsh-court' ||
      a.id === 'sed-critique'
    ).length).toBe(0);
  });
});

describe('Fonctions de statut', () => {
  describe('getStatutCOV', () => {
    it('retourne optimal pour COV entre 1.5 et 4.5', () => {
      expect(getStatutCOV(2.5).statut).toBe('Optimal');
      expect(getStatutCOV(2.5).niveau).toBe('success');
    });

    it('retourne sous-charge pour COV < 1.5', () => {
      expect(getStatutCOV(1.0).statut).toBe('Sous-charge');
      expect(getStatutCOV(1.0).niveau).toBe('warning');
    });

    it('retourne surcharge pour COV > 4.5', () => {
      expect(getStatutCOV(5.0).statut).toBe('Surcharge');
      expect(getStatutCOV(5.0).niveau).toBe('danger');
    });
  });

  describe('getStatutTSH', () => {
    it('retourne optimal pour TSH entre 30 et 60', () => {
      expect(getStatutTSH(45).statut).toBe('Optimal');
      expect(getStatutTSH(45).niveau).toBe('success');
    });

    it('retourne trop court pour TSH < 25', () => {
      expect(getStatutTSH(20).statut).toBe('Trop court');
      expect(getStatutTSH(20).niveau).toBe('warning');
    });
  });

  describe('getStatutSedimentation', () => {
    it('retourne faible pour score <= 2', () => {
      expect(getStatutSedimentation(1).statut).toBe('Faible');
      expect(getStatutSedimentation(2).statut).toBe('Faible');
    });

    it('retourne modéré pour score = 3', () => {
      expect(getStatutSedimentation(3).statut).toBe('Modéré');
    });

    it('retourne critique pour score >= 5', () => {
      expect(getStatutSedimentation(5).statut).toBe('Critique');
      expect(getStatutSedimentation(5).niveau).toBe('danger');
    });
  });
});

describe('Scénarios métier réalistes', () => {
  const config = {
    volume_utile_m3: 1500,
    objectif_production_nm3_h: 150
  };

  it('Scénario 1: Ration équilibrée avec lisier et ensilage', () => {
    const ration = [
      {
        intrant: {
          nom: 'Lisier bovin',
          ms_pourcent: 10,
          mo_pourcent_ms: 80,
          potentiel_methanogene: 450,
          risque_sedimentation: 2
        },
        tonnage: 20
      },
      {
        intrant: {
          nom: 'Ensilage de maïs',
          ms_pourcent: 35,
          mo_pourcent_ms: 96,
          potentiel_methanogene: 450,
          risque_sedimentation: 1
        },
        tonnage: 8
      }
    ];

    const result = calculerIndicateurs(ration, config);

    // Vérifier que la COV est dans la plage optimale
    expect(result.cov).toBeGreaterThan(1.5);
    expect(result.cov).toBeLessThan(4.5);

    // Vérifier que le TSH est raisonnable
    expect(result.tsh).toBeGreaterThan(25);
    expect(result.tsh).toBeLessThan(100);

    // Vérifier la production
    expect(result.production_biogaz_nm3_h).toBeGreaterThan(0);

    // Pas d'alerte critique
    expect(result.alertes.filter(a => a.niveau === 'danger').length).toBe(0);
  });

  it('Scénario 2: Surcharge avec trop d\'ensilage', () => {
    const ration = [
      {
        intrant: {
          nom: 'Ensilage de maïs',
          ms_pourcent: 35,
          mo_pourcent_ms: 96,
          potentiel_methanogene: 450,
          risque_sedimentation: 1
        },
        tonnage: 25
      }
    ];

    const result = calculerIndicateurs(ration, config);

    // COV devrait être élevée
    expect(result.cov).toBeGreaterThan(4.5);

    // Une alerte danger devrait être présente
    expect(result.alertes.some(a => a.niveau === 'danger')).toBe(true);
  });

  it('Scénario 3: Risque de sédimentation avec radicelles', () => {
    const ration = [
      {
        intrant: {
          nom: 'Lisier bovin',
          ms_pourcent: 10,
          mo_pourcent_ms: 80,
          potentiel_methanogene: 450,
          risque_sedimentation: 2
        },
        tonnage: 10
      },
      {
        intrant: {
          nom: 'Radicelles d\'orge',
          ms_pourcent: 90,
          mo_pourcent_ms: 92,
          potentiel_methanogene: 520,
          risque_sedimentation: 5
        },
        tonnage: 10
      }
    ];

    const result = calculerIndicateurs(ration, config);

    // Score de sédimentation élevé (moyenne de 2 et 5 = 3.5 → 4)
    expect(result.score_sedimentation).toBeGreaterThanOrEqual(3);

    // Une alerte sédimentation devrait être présente
    expect(result.alertes.some(a => a.id?.includes('sed'))).toBe(true);
  });
});
