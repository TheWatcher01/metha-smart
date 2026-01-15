/**
 * Page Configuration - Configuration du digesteur
 */
import React, { useState } from 'react';
import { Save, RotateCcw, Settings, AlertCircle, Check } from 'lucide-react';
import { useDigesteurConfig } from '../hooks';
import { formatNumber } from '../utils/formatters';

export function PageConfiguration() {
  const {
    config,
    updateConfig,
    saveConfig,
    resetConfig,
    errors
  } = useDigesteurConfig();

  const [saved, setSaved] = useState(false);

  // Sauvegarder
  const handleSave = () => {
    const success = saveConfig();
    if (success) {
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    }
  };

  // Réinitialiser
  const handleReset = () => {
    if (window.confirm('Réinitialiser la configuration aux valeurs par défaut ?')) {
      resetConfig();
    }
  };

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="bg-white p-4 rounded-xl shadow-sm">
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
          <Settings className="h-7 w-7 text-gray-400" />
          Configuration du digesteur
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          Paramétrez les caractéristiques de votre installation de méthanisation
        </p>
      </div>

      {/* Message de succès */}
      {saved && (
        <div className="bg-green-50 border border-green-200 text-green-800 p-4 rounded-lg flex items-center gap-3">
          <Check className="h-5 w-5" />
          Configuration sauvegardée avec succès !
        </div>
      )}

      {/* Erreurs */}
      {errors.length > 0 && (
        <div className="bg-red-50 border border-red-200 text-red-800 p-4 rounded-lg">
          <div className="flex items-center gap-2 mb-2">
            <AlertCircle className="h-5 w-5" />
            <span className="font-medium">Erreurs de validation</span>
          </div>
          <ul className="list-disc list-inside text-sm">
            {errors.map((error, idx) => (
              <li key={idx}>{error}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Formulaire principal */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Informations générales */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            🏭 Installation
          </h2>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Nom de l'installation
              </label>
              <input
                type="text"
                value={config.nom_installation || ''}
                onChange={(e) => updateConfig('nom_installation', e.target.value)}
                placeholder="Ex: Méthanisation de la ferme"
                className="input"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Volume utile du digesteur (m³) *
              </label>
              <input
                type="number"
                min="0"
                max="50000"
                step="10"
                value={config.volume_utile_m3 || ''}
                onChange={(e) => updateConfig('volume_utile_m3', parseFloat(e.target.value))}
                placeholder="Ex: 1500"
                className="input"
              />
              <p className="text-xs text-gray-500 mt-1">
                Volume utile de la cuve principale (sans post-digesteur)
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Température de fonctionnement (°C)
              </label>
              <input
                type="number"
                min="20"
                max="60"
                step="0.5"
                value={config.temperature_fonctionnement || ''}
                onChange={(e) => updateConfig('temperature_fonctionnement', parseFloat(e.target.value))}
                placeholder="Ex: 38"
                className="input"
              />
              <p className="text-xs text-gray-500 mt-1">
                Mésophile: 35-40°C / Thermophile: 50-55°C
              </p>
            </div>
          </div>
        </div>

        {/* Objectifs */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            🎯 Objectifs de production
          </h2>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Objectif de production de biogaz (Nm³/h)
              </label>
              <input
                type="number"
                min="0"
                max="1000"
                step="5"
                value={config.objectif_production_nm3_h || ''}
                onChange={(e) => updateConfig('objectif_production_nm3_h', parseFloat(e.target.value))}
                placeholder="Ex: 150"
                className="input"
              />
              <p className="text-xs text-gray-500 mt-1">
                Objectif affiché dans les graphiques et le dashboard
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Puissance d'agitation (kW)
              </label>
              <input
                type="number"
                min="0"
                max="500"
                step="0.5"
                value={config.puissance_agitation_kw || ''}
                onChange={(e) => updateConfig('puissance_agitation_kw', parseFloat(e.target.value))}
                placeholder="Ex: 15"
                className="input"
              />
              <p className="text-xs text-gray-500 mt-1">
                Puissance totale des agitateurs du digesteur
              </p>
            </div>
          </div>
        </div>

        {/* Résumé */}
        <div className="bg-gradient-to-br from-green-500 to-green-600 p-6 rounded-xl shadow-lg text-white lg:col-span-2">
          <h2 className="text-lg font-semibold mb-4">📊 Résumé de la configuration</h2>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-white/10 p-4 rounded-lg">
              <p className="text-sm opacity-80">Volume</p>
              <p className="text-2xl font-bold">
                {formatNumber(config.volume_utile_m3, 0)} m³
              </p>
            </div>
            <div className="bg-white/10 p-4 rounded-lg">
              <p className="text-sm opacity-80">Objectif</p>
              <p className="text-2xl font-bold">
                {formatNumber(config.objectif_production_nm3_h, 0)} Nm³/h
              </p>
            </div>
            <div className="bg-white/10 p-4 rounded-lg">
              <p className="text-sm opacity-80">Température</p>
              <p className="text-2xl font-bold">
                {formatNumber(config.temperature_fonctionnement, 1)}°C
              </p>
            </div>
            <div className="bg-white/10 p-4 rounded-lg">
              <p className="text-sm opacity-80">Agitation</p>
              <p className="text-2xl font-bold">
                {formatNumber(config.puissance_agitation_kw, 1)} kW
              </p>
            </div>
          </div>

          {/* Indicateurs calculés */}
          <div className="mt-4 pt-4 border-t border-white/20">
            <p className="text-sm opacity-80 mb-2">Plages optimales recommandées :</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-sm">
              <div>
                <span className="opacity-70">COV optimale:</span>{' '}
                <span className="font-medium">1.5 - 4.5 kg/m³/j</span>
              </div>
              <div>
                <span className="opacity-70">TSH optimal:</span>{' '}
                <span className="font-medium">30 - 60 jours</span>
              </div>
              <div>
                <span className="opacity-70">Charge max/j:</span>{' '}
                <span className="font-medium">
                  {formatNumber((config.volume_utile_m3 || 0) * 4.5 / 1000, 1)} t MO
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Boutons d'action */}
      <div className="flex flex-wrap gap-3">
        <button
          onClick={handleSave}
          className="btn btn-primary flex items-center gap-2"
        >
          <Save className="h-4 w-4" />
          Sauvegarder la configuration
        </button>

        <button
          onClick={handleReset}
          className="btn btn-outline flex items-center gap-2"
        >
          <RotateCcw className="h-4 w-4" />
          Réinitialiser
        </button>
      </div>

      {/* Documentation */}
      <div className="bg-blue-50 border border-blue-200 p-6 rounded-xl">
        <h3 className="text-lg font-semibold text-blue-900 mb-3">
          📚 Guide de configuration
        </h3>
        <div className="text-sm text-blue-800 space-y-3">
          <p>
            <strong>Volume utile :</strong> Le volume utile correspond au volume de travail du digesteur,
            généralement 80-90% du volume total géométrique. Il détermine la capacité de charge maximale.
          </p>
          <p>
            <strong>Température :</strong> La plupart des unités agricoles fonctionnent en régime mésophile (35-40°C),
            offrant un bon compromis entre vitesse de dégradation et stabilité du procédé.
          </p>
          <p>
            <strong>Objectif de production :</strong> Basez-vous sur la puissance de votre cogénérateur ou
            le débit d'injection réseau. 1 Nm³ de biogaz ≈ 5-6 kWh d'électricité.
          </p>
        </div>
      </div>
    </div>
  );
}

export default PageConfiguration;
