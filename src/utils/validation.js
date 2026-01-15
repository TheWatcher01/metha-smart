/**
 * Utilitaires de validation
 */

/**
 * Valide un tonnage
 */
export function validateTonnage(tonnage) {
  const errors = [];

  if (tonnage === null || tonnage === undefined || tonnage === '') {
    errors.push('Le tonnage est requis');
    return { isValid: false, errors };
  }

  const value = parseFloat(tonnage);

  if (isNaN(value)) {
    errors.push('Le tonnage doit être un nombre');
  } else if (value < 0) {
    errors.push('Le tonnage ne peut pas être négatif');
  } else if (value > 1000) {
    errors.push('Le tonnage semble trop élevé (> 1000 tonnes)');
  } else if (value === 0) {
    errors.push('Le tonnage doit être supérieur à 0');
  }

  return {
    isValid: errors.length === 0,
    errors,
    value: errors.length === 0 ? value : null
  };
}

/**
 * Valide une configuration de digesteur
 */
export function validateDigesteurConfig(config) {
  const errors = [];

  if (!config.volume_utile_m3 || config.volume_utile_m3 <= 0) {
    errors.push('Le volume utile du digesteur doit être supérieur à 0');
  } else if (config.volume_utile_m3 > 50000) {
    errors.push('Le volume utile semble trop élevé (> 50 000 m³)');
  }

  if (config.objectif_production_nm3_h && config.objectif_production_nm3_h < 0) {
    errors.push('L\'objectif de production ne peut pas être négatif');
  }

  if (config.temperature_fonctionnement) {
    if (config.temperature_fonctionnement < 20 || config.temperature_fonctionnement > 60) {
      errors.push('La température de fonctionnement doit être entre 20°C et 60°C');
    }
  }

  return {
    isValid: errors.length === 0,
    errors
  };
}

/**
 * Valide une ration complète
 */
export function validateRation(ration) {
  const errors = [];
  const warnings = [];

  if (!ration || ration.length === 0) {
    errors.push('La ration doit contenir au moins un intrant');
    return { isValid: false, errors, warnings };
  }

  let totalTonnage = 0;

  ration.forEach((item, index) => {
    if (!item.intrant) {
      errors.push(`Ligne ${index + 1}: Intrant non sélectionné`);
    }

    const tonnageValidation = validateTonnage(item.tonnage);
    if (!tonnageValidation.isValid) {
      errors.push(`Ligne ${index + 1}: ${tonnageValidation.errors.join(', ')}`);
    } else {
      totalTonnage += tonnageValidation.value;
    }
  });

  // Vérifications supplémentaires
  if (totalTonnage > 500) {
    warnings.push(`Tonnage total élevé (${totalTonnage} tonnes). Vérifiez vos valeurs.`);
  }

  // Vérifier les doublons
  const intrantIds = ration.map(r => r.intrant?.id).filter(Boolean);
  const uniqueIds = new Set(intrantIds);
  if (intrantIds.length !== uniqueIds.size) {
    warnings.push('Certains intrants apparaissent plusieurs fois. Pensez à regrouper les tonnages.');
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
    totalTonnage
  };
}

/**
 * Valide un intrant
 */
export function validateIntrant(intrant) {
  const errors = [];

  if (!intrant.nom || intrant.nom.trim() === '') {
    errors.push('Le nom de l\'intrant est requis');
  }

  if (!intrant.categorie) {
    errors.push('La catégorie est requise');
  }

  if (intrant.ms_pourcent === null || intrant.ms_pourcent === undefined) {
    errors.push('Le taux de matière sèche est requis');
  } else if (intrant.ms_pourcent < 0 || intrant.ms_pourcent > 100) {
    errors.push('Le taux de MS doit être entre 0% et 100%');
  }

  if (intrant.mo_pourcent_ms === null || intrant.mo_pourcent_ms === undefined) {
    errors.push('Le taux de matière organique est requis');
  } else if (intrant.mo_pourcent_ms < 0 || intrant.mo_pourcent_ms > 100) {
    errors.push('Le taux de MO doit être entre 0% et 100%');
  }

  if (intrant.potentiel_methanogene === null || intrant.potentiel_methanogene === undefined) {
    errors.push('Le potentiel méthanogène est requis');
  } else if (intrant.potentiel_methanogene < 0 || intrant.potentiel_methanogene > 1500) {
    errors.push('Le PM doit être entre 0 et 1500 Nm³/t MO');
  }

  if (intrant.risque_sedimentation === null || intrant.risque_sedimentation === undefined) {
    errors.push('Le risque de sédimentation est requis');
  } else if (intrant.risque_sedimentation < 1 || intrant.risque_sedimentation > 5) {
    errors.push('Le risque de sédimentation doit être entre 1 et 5');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
}
