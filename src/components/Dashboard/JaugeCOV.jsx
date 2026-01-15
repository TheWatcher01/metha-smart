/**
 * Composant JaugeCOV - Affichage de la Charge Organique Volumique
 */
import React from 'react';
import { getStatutCOV } from '../../utils/calculs';
import { seuils } from '../../data/seed-intrants';

export function JaugeCOV({ valeur = 0 }) {
  const { couleur, statut, niveau } = getStatutCOV(valeur);

  // Couleurs Tailwind mappées
  const colorClasses = {
    gray: { bg: 'bg-gray-500', bgLight: 'bg-gray-100', text: 'text-gray-600' },
    green: { bg: 'bg-green-500', bgLight: 'bg-green-50', text: 'text-green-600' },
    yellow: { bg: 'bg-yellow-500', bgLight: 'bg-yellow-50', text: 'text-yellow-600' },
    orange: { bg: 'bg-orange-500', bgLight: 'bg-orange-50', text: 'text-orange-600' },
    red: { bg: 'bg-red-500', bgLight: 'bg-red-50', text: 'text-red-600' }
  };

  const colors = colorClasses[couleur] || colorClasses.gray;

  // Calcul du pourcentage pour la jauge (0-6 kg/m³/j)
  const maxJauge = 6;
  const pourcentage = Math.min((valeur / maxJauge) * 100, 100);

  return (
    <div className={`bg-white p-6 rounded-xl shadow-sm border border-gray-100 ${colors.bgLight}`}>
      {/* En-tête */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-medium text-gray-700">
          Charge Organique Volumique (COV)
        </h3>
        <span className={`text-xs font-medium px-2 py-1 rounded-full ${colors.bg} text-white`}>
          {statut}
        </span>
      </div>

      {/* Valeur principale */}
      <div className="mb-4">
        <span className={`text-4xl font-bold ${colors.text}`}>
          {valeur.toFixed(2)}
        </span>
        <span className="text-lg text-gray-500 ml-2">kg/m³/j</span>
      </div>

      {/* Jauge de progression */}
      <div className="relative h-3 bg-gray-200 rounded-full overflow-hidden mb-3">
        {/* Zone optimale */}
        <div
          className="absolute h-full bg-green-200 opacity-50"
          style={{
            left: `${(seuils.cov.min / maxJauge) * 100}%`,
            width: `${((seuils.cov.max - seuils.cov.min) / maxJauge) * 100}%`
          }}
        />
        {/* Valeur actuelle */}
        <div
          className={`h-full rounded-full transition-all duration-500 ${colors.bg}`}
          style={{ width: `${pourcentage}%` }}
        />
      </div>

      {/* Légende */}
      <div className="flex justify-between text-xs text-gray-500">
        <span>0</span>
        <span className="text-green-600 font-medium">
          {seuils.cov.min} - {seuils.cov.max} (optimal)
        </span>
        <span>{maxJauge}</span>
      </div>

      {/* Indicateurs de seuil */}
      <div className="mt-4 grid grid-cols-3 gap-2 text-xs">
        <div className={`p-2 rounded-lg ${valeur < seuils.cov.min && valeur > 0 ? 'bg-yellow-100 text-yellow-700 font-medium' : 'bg-gray-50 text-gray-500'}`}>
          <div>{'< '}{seuils.cov.min}</div>
          <div>Sous-charge</div>
        </div>
        <div className={`p-2 rounded-lg ${valeur >= seuils.cov.min && valeur <= seuils.cov.max ? 'bg-green-100 text-green-700 font-medium' : 'bg-gray-50 text-gray-500'}`}>
          <div>{seuils.cov.min} - {seuils.cov.max}</div>
          <div>Optimal</div>
        </div>
        <div className={`p-2 rounded-lg ${valeur > seuils.cov.max ? 'bg-red-100 text-red-700 font-medium' : 'bg-gray-50 text-gray-500'}`}>
          <div>{'> '}{seuils.cov.max}</div>
          <div>Surcharge</div>
        </div>
      </div>
    </div>
  );
}

export default JaugeCOV;
