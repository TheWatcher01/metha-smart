/**
 * Page Historique - Vue de l'historique des rations
 */
import React, { useState, useEffect } from 'react';
import { Download, Calendar, TrendingUp, Filter } from 'lucide-react';
import { TableauHistorique, GraphiqueProduction } from '../components/Historique';
import { PageLoader } from '../components/Common';
import { useDigesteurConfig, useOfflineSync } from '../hooks';
import { rationsAPI } from '../services/api';
import { genererRapportPDF } from '../utils/pdf-generator';
import { getWeekDates, formatNumber } from '../utils/formatters';
import { calculerStatistiquesPeriode } from '../utils/calculs';

export function PageHistorique() {
  const { config } = useDigesteurConfig();
  const { loadCachedRations, isOnline } = useOfflineSync();

  const [rations, setRations] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [periode, setPeriode] = useState('30'); // Nombre de jours
  const [showCOV, setShowCOV] = useState(false);

  // Charger les données
  useEffect(() => {
    loadRations();
  }, [periode]);

  const loadRations = async () => {
    setIsLoading(true);
    try {
      const { data, error } = await rationsAPI.getLastDays(parseInt(periode));

      if (error) {
        console.error('Erreur API:', error);
        // Fallback sur le cache local
        const cached = await loadCachedRations();
        setRations(cached.slice(0, parseInt(periode)));
      } else {
        setRations(data || []);
      }
    } catch (error) {
      console.error('Erreur chargement:', error);
      const cached = await loadCachedRations();
      setRations(cached.slice(0, parseInt(periode)));
    } finally {
      setIsLoading(false);
    }
  };

  // Supprimer une ration
  const handleDelete = async (id) => {
    try {
      await rationsAPI.delete(id);
      setRations(prev => prev.filter(r => r.id !== id));
    } catch (error) {
      console.error('Erreur suppression:', error);
    }
  };

  // Exporter un rapport hebdomadaire
  const handleExportWeekly = () => {
    const semaine = getWeekDates(new Date());
    const rationsThisWeek = rations.filter(r => {
      const date = r.date_ration;
      return date >= semaine.debut && date <= semaine.fin;
    });

    genererRapportPDF(semaine, rationsThisWeek, config);
  };

  // Statistiques
  const stats = calculerStatistiquesPeriode(rations);

  if (isLoading) {
    return <PageLoader text="Chargement de l'historique..." />;
  }

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-4 rounded-xl shadow-sm">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Historique des rations</h1>
          <p className="text-sm text-gray-500 mt-1">
            Consultez et analysez vos rations passées
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Sélecteur de période */}
          <select
            value={periode}
            onChange={(e) => setPeriode(e.target.value)}
            className="select w-auto"
          >
            <option value="7">7 derniers jours</option>
            <option value="14">14 derniers jours</option>
            <option value="30">30 derniers jours</option>
            <option value="60">60 derniers jours</option>
            <option value="90">90 derniers jours</option>
          </select>

          {/* Export PDF */}
          <button
            onClick={handleExportWeekly}
            className="btn btn-secondary flex items-center gap-2"
          >
            <Download className="h-4 w-4" />
            <span className="hidden sm:inline">Export semaine</span>
          </button>
        </div>
      </div>

      {/* Cartes de statistiques */}
      {stats && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 bg-green-100 rounded-lg flex items-center justify-center">
                <TrendingUp className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Production moyenne</p>
                <p className="text-xl font-bold text-gray-900">
                  {formatNumber(stats.production_moyenne / 24, 1)} <span className="text-sm font-normal">Nm³/h</span>
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 bg-amber-100 rounded-lg flex items-center justify-center">
                <span className="text-xl">⚖️</span>
              </div>
              <div>
                <p className="text-sm text-gray-500">COV moyenne</p>
                <p className="text-xl font-bold text-gray-900">
                  {formatNumber(stats.cov_moyenne, 2)} <span className="text-sm font-normal">kg/m³/j</span>
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <span className="text-xl">🔥</span>
              </div>
              <div>
                <p className="text-sm text-gray-500">Production totale</p>
                <p className="text-xl font-bold text-gray-900">
                  {formatNumber(stats.production_totale, 0)} <span className="text-sm font-normal">Nm³</span>
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 bg-purple-100 rounded-lg flex items-center justify-center">
                <Calendar className="h-5 w-5 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Jours enregistrés</p>
                <p className="text-xl font-bold text-gray-900">
                  {stats.nombre_jours} <span className="text-sm font-normal">jours</span>
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Graphique */}
      <div className="relative">
        <div className="absolute top-4 right-4 z-10">
          <label className="flex items-center gap-2 text-sm text-gray-600 bg-white px-3 py-1 rounded-lg shadow-sm border">
            <input
              type="checkbox"
              checked={showCOV}
              onChange={(e) => setShowCOV(e.target.checked)}
              className="rounded text-green-500"
            />
            Afficher COV
          </label>
        </div>
        <GraphiqueProduction
          data={rations}
          objectif={config?.objectif_production_nm3_h || 150}
          showCOV={showCOV}
        />
      </div>

      {/* Tableau */}
      <TableauHistorique
        rations={rations}
        onDelete={handleDelete}
      />
    </div>
  );
}

export default PageHistorique;
