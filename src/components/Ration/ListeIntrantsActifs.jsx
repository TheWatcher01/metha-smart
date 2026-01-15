/**
 * Composant ListeIntrantsActifs - Liste des intrants dans la ration actuelle
 */
import React from 'react';
import { Trash2, Edit3 } from 'lucide-react';
import { getCategorieIcon, getCategorieBadgeClass, formatNumber } from '../../utils/formatters';
import { calculerMS, calculerMO, calculerProductionCH4 } from '../../utils/calculs';

export function ListeIntrantsActifs({
  intrants = [],
  onSupprimer,
  onModifierTonnage
}) {
  if (intrants.length === 0) {
    return (
      <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-100 text-center">
        <div className="text-gray-400 mb-3">
          <span className="text-5xl">📋</span>
        </div>
        <h3 className="text-lg font-medium text-gray-700 mb-2">
          Ration vide
        </h3>
        <p className="text-sm text-gray-500">
          Utilisez le formulaire ci-dessus pour ajouter des intrants à votre ration journalière.
        </p>
      </div>
    );
  }

  // Calcul du total pour les pourcentages
  const totalTonnage = intrants.reduce((acc, item) => acc + (item.tonnage || 0), 0);
  const totalCH4 = intrants.reduce((acc, item) => {
    if (!item.intrant) return acc;
    const ms = calculerMS(item.tonnage, item.intrant.ms_pourcent);
    const mo = calculerMO(ms, item.intrant.mo_pourcent_ms);
    return acc + calculerProductionCH4(mo, item.intrant.potentiel_methanogene);
  }, 0);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
      <div className="p-4 border-b border-gray-100">
        <h3 className="text-lg font-semibold text-gray-900">
          📋 Composition de la ration
        </h3>
        <p className="text-sm text-gray-500">
          {intrants.length} intrant{intrants.length > 1 ? 's' : ''} • {formatNumber(totalTonnage, 1)} tonnes
        </p>
      </div>

      <div className="divide-y divide-gray-100">
        {intrants.map((item) => {
          if (!item.intrant) return null;

          const { intrant, tonnage, id } = item;
          const ms = calculerMS(tonnage, intrant.ms_pourcent);
          const mo = calculerMO(ms, intrant.mo_pourcent_ms);
          const ch4 = calculerProductionCH4(mo, intrant.potentiel_methanogene);
          const pourcentageTonnage = totalTonnage > 0 ? (tonnage / totalTonnage * 100) : 0;
          const pourcentageCH4 = totalCH4 > 0 ? (ch4 / totalCH4 * 100) : 0;

          return (
            <div key={id} className="p-4 hover:bg-gray-50 transition-colors">
              <div className="flex items-start justify-between gap-4">
                {/* Info intrant */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-lg">{getCategorieIcon(intrant.categorie)}</span>
                    <span className="font-medium text-gray-900 truncate">{intrant.nom}</span>
                    <span className={`badge text-xs ${getCategorieBadgeClass(intrant.categorie)}`}>
                      {intrant.categorie}
                    </span>
                  </div>

                  {/* Métriques */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-sm">
                    <div className="bg-gray-50 p-2 rounded">
                      <div className="text-gray-500 text-xs">MS</div>
                      <div className="font-medium">{formatNumber(ms, 0)} kg</div>
                    </div>
                    <div className="bg-gray-50 p-2 rounded">
                      <div className="text-gray-500 text-xs">MO</div>
                      <div className="font-medium">{formatNumber(mo, 0)} kg</div>
                    </div>
                    <div className="bg-green-50 p-2 rounded">
                      <div className="text-green-600 text-xs">CH₄</div>
                      <div className="font-medium text-green-700">{formatNumber(ch4, 0)} Nm³</div>
                    </div>
                    <div className="bg-blue-50 p-2 rounded">
                      <div className="text-blue-600 text-xs">Contribution</div>
                      <div className="font-medium text-blue-700">{formatNumber(pourcentageCH4, 0)}%</div>
                    </div>
                  </div>

                  {/* Barre de proportion */}
                  <div className="mt-3">
                    <div className="flex justify-between text-xs text-gray-500 mb-1">
                      <span>{formatNumber(pourcentageTonnage, 1)}% du tonnage</span>
                      <span>{formatNumber(pourcentageCH4, 1)}% du CH₄</span>
                    </div>
                    <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-green-500 rounded-full transition-all duration-300"
                        style={{ width: `${pourcentageCH4}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Contrôles */}
                <div className="flex flex-col items-end gap-2">
                  {/* Input tonnage */}
                  <div className="flex items-center gap-1">
                    <input
                      type="number"
                      step="0.1"
                      min="0"
                      value={tonnage}
                      onChange={(e) => onModifierTonnage(id, e.target.value)}
                      className="w-20 px-2 py-1 text-right border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    />
                    <span className="text-sm text-gray-500">t</span>
                  </div>

                  {/* Bouton supprimer */}
                  <button
                    onClick={() => onSupprimer(id)}
                    className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                    title="Supprimer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Résumé total */}
      <div className="p-4 bg-gray-50 border-t border-gray-200">
        <div className="flex items-center justify-between">
          <span className="font-medium text-gray-700">Total</span>
          <div className="text-right">
            <div className="font-bold text-gray-900">{formatNumber(totalTonnage, 1)} tonnes</div>
            <div className="text-sm text-green-600 font-medium">
              ≈ {formatNumber(totalCH4, 0)} Nm³ CH₄
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ListeIntrantsActifs;
