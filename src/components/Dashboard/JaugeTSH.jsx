/**
 * Composant JaugeTSH - Affichage du Temps de Séjour Hydraulique
 */
import React from 'react';
import { getStatutTSH } from '../../utils/calculs';
import { seuils } from '../../data/seed-intrants';

export function JaugeTSH({ valeur = Infinity }) {
  const { couleur, statut, niveau } = getStatutTSH(valeur);

  // Couleurs Tailwind mappées
  const colorClasses = {
    gray: { bg: 'bg-gray-500', bgLight: 'bg-gray-100', text: 'text-gray-600' },
    green: { bg: 'bg-green-500', bgLight: 'bg-green-50', text: 'text-green-600' },
    yellow: { bg: 'bg-yellow-500', bgLight: 'bg-yellow-50', text: 'text-yellow-600' },
    orange: { bg: 'bg-orange-500', bgLight: 'bg-orange-50', text: 'text-orange-600' },
    blue: { bg: 'bg-blue-500', bgLight: 'bg-blue-50', text: 'text-blue-600' }
  };

  const colors = colorClasses[couleur] || colorClasses.gray;

  // Calcul du pourcentage pour la jauge (0-100 jours)
  const maxJauge = 100;
  const valeurAffichee = valeur === Infinity ? 0 : Math.min(valeur, maxJauge);
  const pourcentage = (valeurAffichee / maxJauge) * 100;

  return (
    <div className={`bg-white p-6 rounded-xl shadow-sm border border-gray-100 ${colors.bgLight}`}>
      {/* En-tête */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-medium text-gray-700">
          Temps de Séjour Hydraulique (TSH)
        </h3>
        <span className={`text-xs font-medium px-2 py-1 rounded-full ${colors.bg} text-white`}>
          {statut}
        </span>
      </div>

      {/* Valeur principale */}
      <div className="mb-4">
        {valeur === Infinity ? (
          <span className="text-4xl font-bold text-gray-400">—</span>
        ) : (
          <>
            <span className={`text-4xl font-bold ${colors.text}`}>
              {valeur.toFixed(1)}
            </span>
            <span className="text-lg text-gray-500 ml-2">jours</span>
          </>
        )}
      </div>

      {/* Jauge de progression */}
      <div className="relative h-3 bg-gray-200 rounded-full overflow-hidden mb-3">
        {/* Zone optimale */}
        <div
          className="absolute h-full bg-green-200 opacity-50"
          style={{
            left: `${(seuils.tsh.optimal_min / maxJauge) * 100}%`,
            width: `${((seuils.tsh.optimal_max - seuils.tsh.optimal_min) / maxJauge) * 100}%`
          }}
        />
        {/* Zone de danger (trop court) */}
        <div
          className="absolute h-full bg-orange-200 opacity-50"
          style={{
            left: '0%',
            width: `${(seuils.tsh.min / maxJauge) * 100}%`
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
          {seuils.tsh.optimal_min} - {seuils.tsh.optimal_max} (optimal)
        </span>
        <span>{maxJauge}+</span>
      </div>

      {/* Indicateurs de seuil */}
      <div className="mt-4 grid grid-cols-3 gap-2 text-xs">
        <div className={`p-2 rounded-lg ${valeur < seuils.tsh.min && valeur > 0 ? 'bg-orange-100 text-orange-700 font-medium' : 'bg-gray-50 text-gray-500'}`}>
          <div>{'< '}{seuils.tsh.min}</div>
          <div>Trop court</div>
        </div>
        <div className={`p-2 rounded-lg ${valeur >= seuils.tsh.optimal_min && valeur <= seuils.tsh.optimal_max ? 'bg-green-100 text-green-700 font-medium' : 'bg-gray-50 text-gray-500'}`}>
          <div>{seuils.tsh.optimal_min} - {seuils.tsh.optimal_max}</div>
          <div>Optimal</div>
        </div>
        <div className={`p-2 rounded-lg ${valeur > seuils.tsh.max ? 'bg-blue-100 text-blue-700 font-medium' : 'bg-gray-50 text-gray-500'}`}>
          <div>{'> '}{seuils.tsh.max}</div>
          <div>Très long</div>
        </div>
      </div>
    </div>
  );
}

export default JaugeTSH;
