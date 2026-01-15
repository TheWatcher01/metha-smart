/**
 * Utilitaires de calcul pour la méthanisation
 * Formules de référence pour COV, TSH, production de biogaz et alertes
 */

import { seuils } from '../data/seed-intrants';

/**
 * Calcule la Matière Sèche en kg
 * MS_kg = Tonnage_brut * 1000 * (MS_pourcent / 100)
 */
export function calculerMS(tonnage_brut, ms_pourcent) {
  return tonnage_brut * 1000 * (ms_pourcent / 100);
}

/**
 * Calcule la Matière Organique en kg
 * MO_kg = MS_kg * (MO_pourcent_MS / 100)
 */
export function calculerMO(ms_kg, mo_pourcent_ms) {
  return ms_kg * (mo_pourcent_ms / 100);
}

/**
 * Calcule la production de méthane en Nm³
 * CH4_nm3 = (MO_kg / 1000) * Potentiel_methanogene
 */
export function calculerProductionCH4(mo_kg, potentiel_methanogene) {
  return (mo_kg / 1000) * potentiel_methanogene;
}

/**
 * Calcule la Charge Organique Volumique (COV)
 * COV = Somme(MO_kg) / Volume_digesteur_m3 (en kg MO/m³/jour)
 */
export function calculerCOV(total_mo_kg, volume_digesteur_m3) {
  if (volume_digesteur_m3 <= 0) return 0;
  return total_mo_kg / volume_digesteur_m3;
}

/**
 * Calcule le Temps de Séjour Hydraulique (TSH)
 * TSH = Volume_digesteur_m3 / Somme(Tonnage_brut) (en jours)
 * Note: 1 tonne ≈ 1 m³ pour les matières organiques
 */
export function calculerTSH(volume_digesteur_m3, total_tonnage) {
  if (total_tonnage <= 0) return Infinity;
  return volume_digesteur_m3 / total_tonnage;
}

/**
 * Calcule le score de risque de sédimentation pondéré
 * Score = Somme(Risque_intrant * Tonnage) / Somme(Tonnage)
 */
export function calculerScoreSedimentation(ration) {
  if (!ration || ration.length === 0) return 0;

  let somme_ponderee = 0;
  let total_tonnage = 0;

  ration.forEach(item => {
    if (item.intrant && item.tonnage > 0) {
      somme_ponderee += item.intrant.risque_sedimentation * item.tonnage;
      total_tonnage += item.tonnage;
    }
  });

  if (total_tonnage === 0) return 0;
  return Math.round(somme_ponderee / total_tonnage);
}

/**
 * Calcule tous les indicateurs pour une ration donnée
 * @param {Array} ration - Liste des intrants avec leur tonnage
 * @param {Object} config - Configuration du digesteur
 * @returns {Object} Indicateurs calculés
 */
export function calculerIndicateurs(ration, config) {
  if (!ration || ration.length === 0 || !config) {
    return {
      cov: 0,
      tsh: Infinity,
      score_sedimentation: 0,
      production_ch4_nm3_j: 0,
      production_biogaz_nm3_j: 0,
      production_biogaz_nm3_h: 0,
      total_ms_kg: 0,
      total_mo_kg: 0,
      total_tonnage: 0,
      alertes: [],
      details_intrants: []
    };
  }

  let total_ms_kg = 0;
  let total_mo_kg = 0;
  let total_tonnage = 0;
  let total_ch4_nm3 = 0;
  const details_intrants = [];

  ration.forEach(item => {
    if (!item.intrant || item.tonnage <= 0) return;

    const intrant = item.intrant;
    const tonnage = item.tonnage;

    // Calculs pour cet intrant
    const ms_kg = calculerMS(tonnage, intrant.ms_pourcent);
    const mo_kg = calculerMO(ms_kg, intrant.mo_pourcent_ms);
    const ch4_nm3 = calculerProductionCH4(mo_kg, intrant.potentiel_methanogene);

    // Cumuls
    total_ms_kg += ms_kg;
    total_mo_kg += mo_kg;
    total_tonnage += tonnage;
    total_ch4_nm3 += ch4_nm3;

    // Détails pour affichage
    details_intrants.push({
      intrant_id: intrant.id,
      intrant_nom: intrant.nom,
      tonnage,
      ms_kg: Math.round(ms_kg),
      mo_kg: Math.round(mo_kg),
      ch4_nm3: Math.round(ch4_nm3),
      contribution_pourcentage: 0 // Calculé après
    });
  });

  // Calcul des pourcentages de contribution
  if (total_ch4_nm3 > 0) {
    details_intrants.forEach(d => {
      d.contribution_pourcentage = Math.round((d.ch4_nm3 / total_ch4_nm3) * 100);
    });
  }

  // Calcul des indicateurs globaux
  const cov = calculerCOV(total_mo_kg, config.volume_utile_m3);
  const tsh = calculerTSH(config.volume_utile_m3, total_tonnage);
  const score_sedimentation = calculerScoreSedimentation(ration);

  // Production de biogaz (CH₄ = 55% du biogaz brut)
  const production_biogaz_nm3_j = total_ch4_nm3 / 0.55;
  const production_biogaz_nm3_h = production_biogaz_nm3_j / 24;

  // Génération des alertes
  const alertes = genererAlertes(cov, tsh, score_sedimentation, config);

  return {
    cov: parseFloat(cov.toFixed(2)),
    tsh: parseFloat(tsh.toFixed(1)),
    score_sedimentation,
    production_ch4_nm3_j: Math.round(total_ch4_nm3),
    production_biogaz_nm3_j: Math.round(production_biogaz_nm3_j),
    production_biogaz_nm3_h: parseFloat(production_biogaz_nm3_h.toFixed(1)),
    total_ms_kg: Math.round(total_ms_kg),
    total_mo_kg: Math.round(total_mo_kg),
    total_tonnage: parseFloat(total_tonnage.toFixed(1)),
    alertes,
    details_intrants,
    atteinte_objectif: config.objectif_production_nm3_h > 0
      ? Math.round((production_biogaz_nm3_h / config.objectif_production_nm3_h) * 100)
      : 0
  };
}

/**
 * Génère les alertes basées sur les indicateurs
 */
export function genererAlertes(cov, tsh, score_sedimentation, config) {
  const alertes = [];

  // Alertes COV
  if (cov > seuils.cov.critique) {
    alertes.push({
      id: 'cov-critique',
      niveau: 'danger',
      icone: '🚨',
      titre: 'COV CRITIQUE',
      message: `COV à ${cov.toFixed(2)} kg/m³/j - RISQUE D'ACIDOSE MAJEUR ! Stopper immédiatement l'alimentation et contrôler le pH.`
    });
  } else if (cov > seuils.cov.max) {
    alertes.push({
      id: 'cov-elevee',
      niveau: 'danger',
      icone: '⚠️',
      titre: 'COV élevée',
      message: `COV à ${cov.toFixed(2)} kg/m³/j (seuil: ${seuils.cov.max}) - Risque d'acidose ! Réduire la charge organique.`
    });
  } else if (cov < seuils.cov.min && cov > 0) {
    alertes.push({
      id: 'cov-faible',
      niveau: 'warning',
      icone: '⚡',
      titre: 'COV faible',
      message: `COV à ${cov.toFixed(2)} kg/m³/j (seuil: ${seuils.cov.min}) - Digesteur sous-exploité. Augmenter les intrants.`
    });
  }

  // Alertes TSH
  if (tsh < seuils.tsh.min && tsh > 0) {
    alertes.push({
      id: 'tsh-court',
      niveau: 'warning',
      icone: '⏱️',
      titre: 'TSH court',
      message: `TSH à ${tsh.toFixed(1)} jours (min: ${seuils.tsh.min}) - Risque de lessivage des bactéries méthanogènes.`
    });
  } else if (tsh > seuils.tsh.max) {
    alertes.push({
      id: 'tsh-long',
      niveau: 'info',
      icone: '📊',
      titre: 'TSH long',
      message: `TSH à ${tsh.toFixed(1)} jours - Le digesteur pourrait recevoir plus de matière.`
    });
  }

  // Alertes sédimentation
  if (score_sedimentation >= seuils.sedimentation.critique) {
    alertes.push({
      id: 'sed-critique',
      niveau: 'danger',
      icone: '🪨',
      titre: 'Sédimentation CRITIQUE',
      message: `Score de sédimentation: ${score_sedimentation}/5 - Augmenter les cycles de brassage de 30% et prévoir un curage rapidement.`
    });
  } else if (score_sedimentation >= seuils.sedimentation.eleve) {
    alertes.push({
      id: 'sed-elevee',
      niveau: 'warning',
      icone: '🪨',
      titre: 'Sédimentation élevée',
      message: `Score de sédimentation: ${score_sedimentation}/5 - Augmenter les cycles de brassage de 20%.`
    });
  } else if (score_sedimentation === seuils.sedimentation.modere) {
    alertes.push({
      id: 'sed-moderee',
      niveau: 'info',
      icone: '⚙️',
      titre: 'Sédimentation modérée',
      message: `Score de sédimentation: ${score_sedimentation}/5 - Surveiller l'état du digesteur.`
    });
  }

  // Alerte production vs objectif
  if (config && config.objectif_production_nm3_h > 0) {
    const production_estimee = (cov * config.volume_utile_m3 * 0.55) / 24; // Estimation simplifiée
    const ratio = production_estimee / config.objectif_production_nm3_h;

    if (ratio < 0.7 && cov > 0) {
      alertes.push({
        id: 'prod-faible',
        niveau: 'info',
        icone: '📉',
        titre: 'Production sous l\'objectif',
        message: `Production estimée inférieure à 70% de l'objectif (${config.objectif_production_nm3_h} Nm³/h).`
      });
    }
  }

  return alertes;
}

/**
 * Analyse la santé du digesteur sur une période
 */
export function analyserSanteDigesteur(ration, historique14Jours = []) {
  const conseils = [];

  // Analyse de la diversité des intrants
  if (ration && ration.length > 0) {
    const categoriesUtilisees = new Set(ration.map(r => r.intrant?.categorie).filter(Boolean));

    if (categoriesUtilisees.size < 2) {
      conseils.push({
        type: 'diversite',
        niveau: 'info',
        icone: '💡',
        message: "Diversifiez vos intrants en ajoutant des matières d'autres catégories pour équilibrer les nutriments et stabiliser la biologie du digesteur."
      });
    }

    // Analyse du ratio d'intrants à haut PM
    const intrantsHautPM = ration.filter(r => r.intrant?.potentiel_methanogene > 600);
    const tonnageHautPM = intrantsHautPM.reduce((acc, r) => acc + r.tonnage, 0);
    const totalTonnage = ration.reduce((acc, r) => acc + r.tonnage, 0);

    if (totalTonnage > 0 && (tonnageHautPM / totalTonnage) > 0.3) {
      conseils.push({
        type: 'acidose',
        niveau: 'warning',
        icone: '⚠️',
        message: `${Math.round((tonnageHautPM / totalTonnage) * 100)}% d'intrants à haut potentiel méthanogène. Risque d'acidose élevé - surveillez le FOS/TAC et le pH !`
      });
    }

    // Analyse des intrants à risque de sédimentation
    const intrantsRisque = ration.filter(r => r.intrant?.risque_sedimentation >= 4);
    if (intrantsRisque.length > 0) {
      const noms = intrantsRisque.map(r => r.intrant.nom).join(', ');
      conseils.push({
        type: 'sedimentation',
        niveau: 'warning',
        icone: '🔧',
        message: `Intrants à risque de sédimentation élevé : ${noms}. Vérifiez le broyage en amont et augmentez le brassage.`
      });
    }
  }

  // Analyse de la tendance COV sur 14 jours
  if (historique14Jours && historique14Jours.length >= 7) {
    const covsRecentes = historique14Jours.slice(-7).map(h => h.cov_calculee).filter(c => c > 0);
    const covsAnciennes = historique14Jours.slice(0, 7).map(h => h.cov_calculee).filter(c => c > 0);

    if (covsRecentes.length >= 3 && covsAnciennes.length >= 3) {
      const moyRecente = covsRecentes.reduce((a, b) => a + b, 0) / covsRecentes.length;
      const moyAncienne = covsAnciennes.reduce((a, b) => a + b, 0) / covsAnciennes.length;

      if (moyRecente > moyAncienne * 1.3) {
        conseils.push({
          type: 'tendance',
          niveau: 'warning',
          icone: '📈',
          message: "Tendance : COV en hausse rapide (+30% sur 7 jours). Vérifiez la stabilité du pH et de la température."
        });
      } else if (moyRecente < moyAncienne * 0.7) {
        conseils.push({
          type: 'tendance',
          niveau: 'info',
          icone: '📉',
          message: "Tendance : COV en baisse significative (-30% sur 7 jours). Pensez à augmenter progressivement les apports."
        });
      }
    }
  }

  // Conseil de bonne pratique si la ration est bien équilibrée
  if (conseils.length === 0 && ration && ration.length >= 3) {
    conseils.push({
      type: 'succes',
      niveau: 'success',
      icone: '✅',
      message: "Ration bien équilibrée ! Continuez à maintenir cette diversité d'intrants pour une production stable."
    });
  }

  return conseils;
}

/**
 * Calcule les statistiques sur une période
 */
export function calculerStatistiquesPeriode(historique) {
  if (!historique || historique.length === 0) {
    return null;
  }

  const covs = historique.map(h => h.cov_calculee).filter(v => v > 0);
  const productions = historique.map(h => h.production_estimee_nm3_j).filter(v => v > 0);

  return {
    cov_moyenne: covs.length > 0 ? covs.reduce((a, b) => a + b, 0) / covs.length : 0,
    cov_min: covs.length > 0 ? Math.min(...covs) : 0,
    cov_max: covs.length > 0 ? Math.max(...covs) : 0,
    production_moyenne: productions.length > 0 ? productions.reduce((a, b) => a + b, 0) / productions.length : 0,
    production_totale: productions.reduce((a, b) => a + b, 0),
    nombre_jours: historique.length
  };
}

/**
 * Détermine la couleur et le statut pour la COV
 */
export function getStatutCOV(valeur) {
  if (valeur === 0) {
    return { couleur: 'gray', statut: 'Aucune donnée', niveau: 'neutral' };
  }
  if (valeur < seuils.cov.min) {
    return { couleur: 'yellow', statut: 'Sous-charge', niveau: 'warning' };
  }
  if (valeur <= seuils.cov.max) {
    return { couleur: 'green', statut: 'Optimal', niveau: 'success' };
  }
  if (valeur <= seuils.cov.critique) {
    return { couleur: 'orange', statut: 'Surcharge', niveau: 'danger' };
  }
  return { couleur: 'red', statut: 'CRITIQUE !', niveau: 'critical' };
}

/**
 * Détermine la couleur et le statut pour le TSH
 */
export function getStatutTSH(valeur) {
  if (valeur === Infinity || valeur === 0) {
    return { couleur: 'gray', statut: 'Aucune donnée', niveau: 'neutral' };
  }
  if (valeur < seuils.tsh.min) {
    return { couleur: 'orange', statut: 'Trop court', niveau: 'warning' };
  }
  if (valeur >= seuils.tsh.optimal_min && valeur <= seuils.tsh.optimal_max) {
    return { couleur: 'green', statut: 'Optimal', niveau: 'success' };
  }
  if (valeur > seuils.tsh.max) {
    return { couleur: 'blue', statut: 'Très long', niveau: 'info' };
  }
  return { couleur: 'yellow', statut: 'Acceptable', niveau: 'info' };
}

/**
 * Détermine la couleur et le statut pour le risque de sédimentation
 */
export function getStatutSedimentation(score) {
  if (score === 0) {
    return { couleur: 'gray', statut: 'Aucune donnée', niveau: 'neutral' };
  }
  if (score <= seuils.sedimentation.faible) {
    return { couleur: 'green', statut: 'Faible', niveau: 'success' };
  }
  if (score === seuils.sedimentation.modere) {
    return { couleur: 'yellow', statut: 'Modéré', niveau: 'info' };
  }
  if (score === seuils.sedimentation.eleve) {
    return { couleur: 'orange', statut: 'Élevé', niveau: 'warning' };
  }
  return { couleur: 'red', statut: 'Critique', niveau: 'danger' };
}
