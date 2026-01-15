/**
 * Composant JaugeRisqueSedimentation - Affichage du risque de sédimentation
 */
import React from 'react';
import { getStatutSedimentation } from '../../utils/calculs';

export function JaugeRisqueSedimentation({ score = 0 }) {
  const { couleur, statut, niveau } = getStatutSedimentation(score);

  // Couleurs Tailwind mappées
  const colorClasses = {
    gray: { bg: 'bg-gray-500', bgLight: 'bg-gray-100', text: 'text-gray-600' },
    green: { bg: 'bg-green-500', bgLight: 'bg-green-50', text: 'text-green-600' },
    yellow: { bg: 'bg-yellow-500', bgLight: 'bg-yellow-50', text: 'text-yellow-600' },
    orange: { bg: 'bg-orange-500', bgLight: 'bg-orange-50', text: 'text-orange-600' },
    red: { bg: 'bg-red-500', bgLight: 'bg-red-50', text: 'text-red-600' }
  };

  const colors = colorClasses[couleur] || colorClasses.gray;

  // Icônes pour chaque niveau
  const niveauIcons = ['', '✓', '✓', '⚠️', '⚠️', '🚨'];
  const niveauLabels = ['—', 'Nul', 'Faible', 'Modéré', 'Élevé', 'Critique'];

  return (
    <div className={`bg-white p-6 rounded-xl shadow-sm border border-gray-100 ${colors.bgLight}`}>
      {/* En-tête */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-medium text-gray-700">
          Risque de Sédimentation
        </h3>
        <span className={`text-xs font-medium px-2 py-1 rounded-full ${colors.bg} text-white`}>
          {statut}
        </span>
      </div>

      {/* Score visuel */}
      <div className="mb-4">
        <div className="flex items-baseline gap-2">
          <span className={`text-4xl font-bold ${colors.text}`}>
            {score || '—'}
          </span>
          <span className="text-lg text-gray-500">/5</span>
        </div>
        <p className="text-sm text-gray-500 mt-1">
          {niveauLabels[score] || 'Non évalué'}
        </p>
      </div>

      {/* Indicateurs visuels (5 points) */}
      <div className="flex gap-2 mb-4">
        {[1, 2, 3, 4, 5].map((niveau) => {
          const isActive = score >= niveau;
          const levelColor = niveau <= 2 ? 'bg-green-500' : niveau === 3 ? 'bg-yellow-500' : niveau === 4 ? 'bg-orange-500' : 'bg-red-500';

          return (
            <div
              key={niveau}
              className={`
                flex-1 h-8 rounded-lg transition-all duration-300
                ${isActive ? levelColor : 'bg-gray-200'}
              `}
              title={niveauLabels[niveau]}
            />
          );
        })}
      </div>

      {/* Échelle de légende */}
      <div className="flex justify-between text-xs text-gray-500 mb-4">
        <span>Faible</span>
        <span>Modéré</span>
        <span>Critique</span>
      </div>

      {/* Conseils selon le niveau */}
      {score > 0 && (
        <div className={`p-3 rounded-lg text-sm ${score >= 4 ? 'bg-red-50 text-red-700' : score === 3 ? 'bg-yellow-50 text-yellow-700' : 'bg-green-50 text-green-700'}`}>
          {score <= 2 && (
            <p>✓ Risque de sédimentation faible. Continuez la surveillance normale.</p>
          )}
          {score === 3 && (
            <p>⚠️ Surveillez l'accumulation de sédiments. Un curage préventif pourrait être planifié.</p>
          )}
          {score === 4 && (
            <p>⚠️ Augmentez la fréquence de brassage de 20%. Vérifiez le broyage des intrants.</p>
          )}
          {score === 5 && (
            <p>🚨 RISQUE CRITIQUE ! Augmentez le brassage de 30% et planifiez un curage rapide.</p>
          )}
        </div>
      )}
    </div>
  );
}

export default JaugeRisqueSedimentation;
