/**
 * Composant SimulationDashboard - Vue principale de simulation de ration
 */
import React, { useState, useEffect, useCallback } from 'react';
import { Save, FileDown, RotateCcw, AlertCircle } from 'lucide-react';
import IndicateursEnTempsReel from './IndicateursEnTempsReel';
import FormulaireRation from '../Ration/FormulaireRation';
import PanneauAlertes from '../HealthCheck/PanneauAlertes';
import ConseilleurAutomatique from '../HealthCheck/ConseilleurAutomatique';
import { useRation, useDigesteurConfig, useOfflineSync } from '../../hooks';
import { rationsAPI } from '../../services/api';
import { genererRapportRationPDF } from '../../utils/pdf-generator';
import { seedIntrants } from '../../data/seed-intrants';

export function SimulationDashboard() {
  const { config } = useDigesteurConfig();
  const {
    intrants: rationIntrants,
    indicateurs,
    rationData,
    ajouterIntrant,
    supprimerIntrant,
    modifierTonnage,
    resetRation,
    isEmpty
  } = useRation(config);

  const { isOnline, sauvegarderRationOffline, pendingCount } = useOfflineSync();

  const [intrantsDisponibles, setIntrantsDisponibles] = useState([]);
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState(null);
  const [dateRation, setDateRation] = useState(new Date().toISOString().split('T')[0]);

  // Charger les intrants disponibles
  useEffect(() => {
    // En mode démo, on utilise les données seed
    setIntrantsDisponibles(seedIntrants);
  }, []);

  // Sauvegarder la ration
  const handleSave = useCallback(async () => {
    if (isEmpty) {
      setSaveMessage({ type: 'error', text: 'Ajoutez au moins un intrant avant de sauvegarder.' });
      return;
    }

    setIsSaving(true);
    setSaveMessage(null);

    const rationToSave = {
      date_ration: dateRation,
      ration_data: rationData,
      cov_calculee: indicateurs.cov,
      tsh_calcule: indicateurs.tsh,
      production_estimee_nm3_j: indicateurs.production_biogaz_nm3_j,
      score_sedimentation: indicateurs.score_sedimentation
    };

    try {
      if (isOnline) {
        const { data, error } = await rationsAPI.save(rationToSave);
        if (error) throw new Error(error.message || 'Erreur de sauvegarde');
        setSaveMessage({ type: 'success', text: '✓ Ration sauvegardée avec succès !' });
      } else {
        await sauvegarderRationOffline(rationToSave);
        setSaveMessage({ type: 'info', text: '📡 Ration sauvegardée localement (sera synchronisée à la reconnexion)' });
      }
    } catch (error) {
      console.error('Erreur sauvegarde:', error);
      // En cas d'erreur, sauvegarder localement
      await sauvegarderRationOffline(rationToSave);
      setSaveMessage({ type: 'warning', text: '⚠️ Sauvegardée localement suite à une erreur' });
    } finally {
      setIsSaving(false);
      // Effacer le message après 5 secondes
      setTimeout(() => setSaveMessage(null), 5000);
    }
  }, [isEmpty, dateRation, rationData, indicateurs, isOnline, sauvegarderRationOffline]);

  // Exporter en PDF
  const handleExportPDF = useCallback(() => {
    if (isEmpty) {
      setSaveMessage({ type: 'error', text: 'Ajoutez des intrants avant d\'exporter.' });
      return;
    }

    try {
      genererRapportRationPDF(rationIntrants, indicateurs, config);
      setSaveMessage({ type: 'success', text: '✓ PDF généré avec succès !' });
    } catch (error) {
      console.error('Erreur export PDF:', error);
      setSaveMessage({ type: 'error', text: 'Erreur lors de la génération du PDF' });
    }

    setTimeout(() => setSaveMessage(null), 5000);
  }, [isEmpty, rationIntrants, indicateurs, config]);

  // Réinitialiser la ration
  const handleReset = useCallback(() => {
    if (window.confirm('Êtes-vous sûr de vouloir réinitialiser la ration ?')) {
      resetRation();
      setSaveMessage(null);
    }
  }, [resetRation]);

  return (
    <div className="space-y-6">
      {/* En-tête avec date et actions */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-4 rounded-xl shadow-sm">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Simulation de ration</h1>
          <p className="text-sm text-gray-500 mt-1">
            Composez votre ration journalière et visualisez les indicateurs en temps réel
          </p>
        </div>

        <div className="flex items-center gap-3">
          <input
            type="date"
            value={dateRation}
            onChange={(e) => setDateRation(e.target.value)}
            className="input w-auto"
          />
        </div>
      </div>

      {/* Message de sauvegarde */}
      {saveMessage && (
        <div className={`
          p-4 rounded-lg flex items-center gap-3
          ${saveMessage.type === 'success' ? 'bg-green-50 text-green-800 border border-green-200' : ''}
          ${saveMessage.type === 'error' ? 'bg-red-50 text-red-800 border border-red-200' : ''}
          ${saveMessage.type === 'warning' ? 'bg-yellow-50 text-yellow-800 border border-yellow-200' : ''}
          ${saveMessage.type === 'info' ? 'bg-blue-50 text-blue-800 border border-blue-200' : ''}
        `}>
          <AlertCircle className="h-5 w-5 flex-shrink-0" />
          <span>{saveMessage.text}</span>
        </div>
      )}

      {/* Grille principale */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Colonne gauche : Formulaire de ration */}
        <div className="lg:col-span-2 space-y-6">
          <FormulaireRation
            intrantsDisponibles={intrantsDisponibles}
            rationIntrants={rationIntrants}
            onAjouterIntrant={ajouterIntrant}
            onSupprimerIntrant={supprimerIntrant}
            onModifierTonnage={modifierTonnage}
          />

          {/* Panneau d'alertes */}
          {indicateurs.alertes && indicateurs.alertes.length > 0 && (
            <PanneauAlertes alertes={indicateurs.alertes} />
          )}

          {/* Conseils automatiques */}
          <ConseilleurAutomatique ration={rationIntrants} />

          {/* Boutons d'actions */}
          <div className="flex flex-wrap gap-3">
            <button
              onClick={handleSave}
              disabled={isSaving || isEmpty}
              className={`
                btn btn-primary flex items-center gap-2
                ${(isSaving || isEmpty) ? 'opacity-50 cursor-not-allowed' : ''}
              `}
            >
              <Save className="h-4 w-4" />
              {isSaving ? 'Sauvegarde...' : 'Sauvegarder la ration'}
            </button>

            <button
              onClick={handleExportPDF}
              disabled={isEmpty}
              className={`
                btn btn-secondary flex items-center gap-2
                ${isEmpty ? 'opacity-50 cursor-not-allowed' : ''}
              `}
            >
              <FileDown className="h-4 w-4" />
              Exporter PDF
            </button>

            <button
              onClick={handleReset}
              disabled={isEmpty}
              className={`
                btn btn-outline flex items-center gap-2
                ${isEmpty ? 'opacity-50 cursor-not-allowed' : ''}
              `}
            >
              <RotateCcw className="h-4 w-4" />
              Réinitialiser
            </button>
          </div>
        </div>

        {/* Colonne droite : Indicateurs */}
        <div className="space-y-6">
          <IndicateursEnTempsReel
            indicateurs={indicateurs}
            config={config}
          />
        </div>
      </div>
    </div>
  );
}

export default SimulationDashboard;
