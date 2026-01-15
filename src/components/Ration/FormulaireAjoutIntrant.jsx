/**
 * Composant FormulaireAjoutIntrant - Formulaire d'ajout d'un intrant à la ration
 */
import React, { useState, useMemo } from 'react';
import { Plus, Info } from 'lucide-react';
import { getCategorieLabel, getCategorieIcon, getCategorieBadgeClass } from '../../utils/formatters';
import { categories } from '../../data/seed-intrants';

export function FormulaireAjoutIntrant({ intrantsDisponibles = [], onAdd }) {
  const [selectedIntrantId, setSelectedIntrantId] = useState('');
  const [tonnage, setTonnage] = useState('');
  const [filtreCategorie, setFiltreCategorie] = useState('');
  const [showInfo, setShowInfo] = useState(false);

  // Filtrer les intrants par catégorie
  const intrantsFiltres = useMemo(() => {
    if (!filtreCategorie) return intrantsDisponibles;
    return intrantsDisponibles.filter(i => i.categorie === filtreCategorie);
  }, [intrantsDisponibles, filtreCategorie]);

  // Intrant sélectionné
  const selectedIntrant = useMemo(() => {
    return intrantsDisponibles.find(i => i.id === selectedIntrantId);
  }, [intrantsDisponibles, selectedIntrantId]);

  // Validation
  const canAdd = selectedIntrantId && tonnage && parseFloat(tonnage) > 0;

  // Ajouter l'intrant
  const handleAdd = () => {
    if (!canAdd) return;

    const intrant = intrantsDisponibles.find(i => i.id === selectedIntrantId);
    if (intrant) {
      onAdd(intrant, parseFloat(tonnage));
      // Reset du formulaire
      setSelectedIntrantId('');
      setTonnage('');
      setShowInfo(false);
    }
  };

  // Gestion de la touche Entrée
  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && canAdd) {
      handleAdd();
    }
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">
        ➕ Ajouter un intrant
      </h3>

      <div className="space-y-4">
        {/* Filtre par catégorie */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Catégorie
          </label>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setFiltreCategorie('')}
              className={`
                px-3 py-1.5 rounded-lg text-sm font-medium transition-colors
                ${filtreCategorie === ''
                  ? 'bg-gray-900 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}
              `}
            >
              Tous
            </button>
            {categories.map(cat => (
              <button
                key={cat.id}
                onClick={() => setFiltreCategorie(cat.id)}
                className={`
                  px-3 py-1.5 rounded-lg text-sm font-medium transition-colors flex items-center gap-1
                  ${filtreCategorie === cat.id
                    ? 'bg-gray-900 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}
                `}
              >
                <span>{cat.icone}</span>
                <span className="hidden sm:inline">{cat.nom}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Sélection de l'intrant */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Intrant
          </label>
          <select
            value={selectedIntrantId}
            onChange={(e) => {
              setSelectedIntrantId(e.target.value);
              setShowInfo(false);
            }}
            className="select"
          >
            <option value="">Sélectionner un intrant...</option>
            {intrantsFiltres.map(intrant => (
              <option key={intrant.id} value={intrant.id}>
                {getCategorieIcon(intrant.categorie)} {intrant.nom}
              </option>
            ))}
          </select>
        </div>

        {/* Info sur l'intrant sélectionné */}
        {selectedIntrant && (
          <div className="bg-gray-50 p-4 rounded-lg">
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-lg">{getCategorieIcon(selectedIntrant.categorie)}</span>
                  <span className="font-medium">{selectedIntrant.nom}</span>
                  <span className={`badge ${getCategorieBadgeClass(selectedIntrant.categorie)}`}>
                    {getCategorieLabel(selectedIntrant.categorie)}
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
                  <div>
                    <span className="text-gray-500">MS:</span>{' '}
                    <span className="font-medium">{selectedIntrant.ms_pourcent}%</span>
                  </div>
                  <div>
                    <span className="text-gray-500">MO:</span>{' '}
                    <span className="font-medium">{selectedIntrant.mo_pourcent_ms}% MS</span>
                  </div>
                  <div>
                    <span className="text-gray-500">PM:</span>{' '}
                    <span className="font-medium">{selectedIntrant.potentiel_methanogene} Nm³/t</span>
                  </div>
                  <div>
                    <span className="text-gray-500">Sédimentation:</span>{' '}
                    <span className={`font-medium ${selectedIntrant.risque_sedimentation >= 4 ? 'text-red-600' : ''}`}>
                      {selectedIntrant.risque_sedimentation}/5
                    </span>
                  </div>
                </div>
              </div>

              <button
                onClick={() => setShowInfo(!showInfo)}
                className="p-1 text-gray-400 hover:text-gray-600"
              >
                <Info className="h-5 w-5" />
              </button>
            </div>

            {showInfo && selectedIntrant.notes && (
              <p className="mt-3 text-sm text-gray-600 bg-white p-3 rounded border border-gray-200">
                💡 {selectedIntrant.notes}
              </p>
            )}
          </div>
        )}

        {/* Tonnage */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Tonnage brut (tonnes)
          </label>
          <input
            type="number"
            step="0.1"
            min="0"
            max="1000"
            value={tonnage}
            onChange={(e) => setTonnage(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Ex: 5.5"
            className="input"
          />
          {tonnage && parseFloat(tonnage) > 100 && (
            <p className="text-xs text-amber-600 mt-1">
              ⚠️ Tonnage élevé - Vérifiez la valeur
            </p>
          )}
        </div>

        {/* Bouton d'ajout */}
        <button
          onClick={handleAdd}
          disabled={!canAdd}
          className={`
            w-full btn btn-primary flex items-center justify-center gap-2
            ${!canAdd ? 'opacity-50 cursor-not-allowed' : ''}
          `}
        >
          <Plus className="h-5 w-5" />
          Ajouter à la ration
        </button>
      </div>
    </div>
  );
}

export default FormulaireAjoutIntrant;
