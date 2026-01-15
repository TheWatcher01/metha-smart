/**
 * Utilitaires de formatage
 */

/**
 * Formate un nombre avec séparateur de milliers
 */
export function formatNumber(value, decimals = 0) {
  if (value === null || value === undefined || isNaN(value)) return '-';
  return new Intl.NumberFormat('fr-FR', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  }).format(value);
}

/**
 * Formate une date en français
 */
export function formatDate(date, format = 'short') {
  if (!date) return '-';
  const d = new Date(date);

  const options = {
    short: { day: '2-digit', month: '2-digit', year: 'numeric' },
    long: { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' },
    medium: { day: 'numeric', month: 'short', year: 'numeric' }
  };

  return d.toLocaleDateString('fr-FR', options[format] || options.short);
}

/**
 * Formate une valeur avec unité
 */
export function formatWithUnit(value, unit, decimals = 1) {
  if (value === null || value === undefined || isNaN(value)) return '-';
  if (value === Infinity) return '∞';
  return `${formatNumber(value, decimals)} ${unit}`;
}

/**
 * Obtient le libellé de la catégorie
 */
export function getCategorieLabel(categorie) {
  const labels = {
    'effluent': 'Effluent d\'élevage',
    'vegetal': 'Matière végétale',
    'dechet_industrie': 'Déchet agro-industriel',
    'collectivite': 'Déchet de collectivité'
  };
  return labels[categorie] || categorie;
}

/**
 * Obtient l'icône de la catégorie
 */
export function getCategorieIcon(categorie) {
  const icons = {
    'effluent': '🐄',
    'vegetal': '🌱',
    'dechet_industrie': '🏭',
    'collectivite': '🏘️'
  };
  return icons[categorie] || '📦';
}

/**
 * Obtient la classe CSS du badge de catégorie
 */
export function getCategorieBadgeClass(categorie) {
  const classes = {
    'effluent': 'bg-amber-100 text-amber-800',
    'vegetal': 'bg-green-100 text-green-800',
    'dechet_industrie': 'bg-purple-100 text-purple-800',
    'collectivite': 'bg-blue-100 text-blue-800'
  };
  return classes[categorie] || 'bg-gray-100 text-gray-800';
}

/**
 * Obtient la couleur Tailwind pour un niveau d'alerte
 */
export function getAlertColorClass(niveau) {
  const classes = {
    'danger': 'bg-red-50 border-red-500 text-red-800',
    'warning': 'bg-yellow-50 border-yellow-500 text-yellow-800',
    'info': 'bg-blue-50 border-blue-500 text-blue-800',
    'success': 'bg-green-50 border-green-500 text-green-800'
  };
  return classes[niveau] || 'bg-gray-50 border-gray-500 text-gray-800';
}

/**
 * Calcule le pourcentage pour une jauge
 */
export function calculateGaugePercentage(value, min, max) {
  if (value <= min) return 0;
  if (value >= max) return 100;
  return ((value - min) / (max - min)) * 100;
}

/**
 * Obtient la classe de couleur pour une jauge selon la valeur
 */
export function getGaugeColorClass(niveau) {
  const classes = {
    'success': 'bg-green-500',
    'warning': 'bg-yellow-500',
    'danger': 'bg-red-500',
    'info': 'bg-blue-500',
    'neutral': 'bg-gray-400',
    'critical': 'bg-red-600'
  };
  return classes[niveau] || 'bg-gray-400';
}

/**
 * Formate une durée en jours
 */
export function formatDuree(jours) {
  if (jours === Infinity || jours === null || jours === undefined) return '-';
  if (jours < 1) return `${Math.round(jours * 24)} heures`;
  if (jours === 1) return '1 jour';
  return `${Math.round(jours)} jours`;
}

/**
 * Génère un ID unique
 */
export function generateId() {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Obtient le numéro de semaine d'une date
 */
export function getWeekNumber(date) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + 4 - (d.getDay() || 7));
  const yearStart = new Date(d.getFullYear(), 0, 1);
  return Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
}

/**
 * Obtient les dates de début et fin d'une semaine
 */
export function getWeekDates(date) {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);

  const debut = new Date(d.setDate(diff));
  const fin = new Date(debut);
  fin.setDate(fin.getDate() + 6);

  return {
    debut: debut.toISOString().split('T')[0],
    fin: fin.toISOString().split('T')[0],
    numero: getWeekNumber(debut)
  };
}
