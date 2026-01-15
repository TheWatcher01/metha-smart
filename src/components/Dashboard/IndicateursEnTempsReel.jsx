/**
 * Composant IndicateursEnTempsReel - Affichage groupé des indicateurs
 */
import React from 'react';
import JaugeCOV from './JaugeCOV';
import JaugeTSH from './JaugeTSH';
import JaugeRisqueSedimentation from './JaugeRisqueSedimentation';
import { Flame, Zap, Target } from 'lucide-react';
import { formatNumber } from '../../utils/formatters';

export function IndicateursEnTempsReel({ indicateurs, config }) {
  const {
    cov = 0,
    tsh = Infinity,
    score_sedimentation = 0,
    production_biogaz_nm3_h = 0,
    production_ch4_nm3_j = 0,
    total_tonnage = 0,
    atteinte_objectif = 0
  } = indicateurs || {};

  const objectifProduction = config?.objectif_production_nm3_h || 150;

  return (
    <div className="space-y-6">
      {/* Carte de production principale */}
      <div className="bg-gradient-to-br from-green-500 to-green-600 p-6 rounded-xl shadow-lg text-white">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-medium opacity-90">Production estimée</h3>
          <Flame className="h-6 w-6 opacity-80" />
        </div>

        <div className="flex items-baseline gap-2 mb-2">
          <span className="text-5xl font-bold">
            {formatNumber(production_biogaz_nm3_h, 1)}
          </span>
          <span className="text-xl opacity-80">Nm³/h</span>
        </div>

        <p className="text-sm opacity-80 mb-4">
          soit {formatNumber(production_ch4_nm3_j, 0)} Nm³ CH₄/jour
        </p>

        {/* Barre d'atteinte objectif */}
        <div className="bg-white/20 rounded-full h-2 mb-2">
          <div
            className="bg-white rounded-full h-2 transition-all duration-500"
            style={{ width: `${Math.min(atteinte_objectif, 100)}%` }}
          />
        </div>

        <div className="flex justify-between text-sm opacity-90">
          <span>
            <Target className="h-4 w-4 inline mr-1" />
            Objectif: {formatNumber(objectifProduction, 0)} Nm³/h
          </span>
          <span className="font-bold">{atteinte_objectif}%</span>
        </div>
      </div>

      {/* Carte tonnage */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-500">Tonnage journalier</p>
            <p className="text-2xl font-bold text-gray-900">
              {formatNumber(total_tonnage, 1)} <span className="text-lg font-normal text-gray-500">tonnes</span>
            </p>
          </div>
          <div className="h-12 w-12 bg-amber-100 rounded-lg flex items-center justify-center">
            <span className="text-2xl">🚜</span>
          </div>
        </div>
      </div>

      {/* Jauges principales */}
      <JaugeCOV valeur={cov} />
      <JaugeTSH valeur={tsh} />
      <JaugeRisqueSedimentation score={score_sedimentation} />
    </div>
  );
}

export default IndicateursEnTempsReel;
