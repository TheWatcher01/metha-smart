/**
 * Composant GraphiqueProduction - Graphique d'évolution de la production avec Recharts
 */
import React from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceLine,
  ResponsiveContainer,
  Area,
  AreaChart
} from 'recharts';
import { formatDate, formatNumber } from '../../utils/formatters';

export function GraphiqueProduction({ data = [], objectif = 150, showCOV = false }) {
  // Formater les données pour Recharts
  const chartData = data.map(item => ({
    date: formatDate(item.date_ration, 'short'),
    production: item.production_estimee_nm3_j ? item.production_estimee_nm3_j / 24 : 0,
    productionJour: item.production_estimee_nm3_j || 0,
    cov: item.cov_calculee || 0,
    tsh: item.tsh_calcule || 0
  }));

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-4 rounded-lg shadow-lg border border-gray-200">
          <p className="font-medium text-gray-900 mb-2">{label}</p>
          {payload.map((entry, index) => (
            <div key={index} className="flex items-center gap-2 text-sm">
              <div
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: entry.color }}
              />
              <span className="text-gray-600">{entry.name}:</span>
              <span className="font-medium">
                {formatNumber(entry.value, 1)} {entry.name === 'COV' ? 'kg/m³/j' : 'Nm³/h'}
              </span>
            </div>
          ))}
        </div>
      );
    }
    return null;
  };

  if (chartData.length === 0) {
    return (
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          📈 Évolution de la production
        </h3>
        <div className="h-64 flex items-center justify-center text-gray-500">
          <p>Aucune donnée disponible pour afficher le graphique</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">
        📈 Évolution de la production
      </h3>

      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={chartData}
            margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
          >
            <defs>
              <linearGradient id="colorProduction" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="colorCOV" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
              </linearGradient>
            </defs>

            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />

            <XAxis
              dataKey="date"
              stroke="#6b7280"
              tick={{ fontSize: 12 }}
            />

            <YAxis
              yAxisId="production"
              stroke="#22c55e"
              tick={{ fontSize: 12 }}
              label={{
                value: 'Nm³/h',
                angle: -90,
                position: 'insideLeft',
                style: { fontSize: 12, fill: '#22c55e' }
              }}
            />

            {showCOV && (
              <YAxis
                yAxisId="cov"
                orientation="right"
                stroke="#f59e0b"
                tick={{ fontSize: 12 }}
                label={{
                  value: 'kg/m³/j',
                  angle: 90,
                  position: 'insideRight',
                  style: { fontSize: 12, fill: '#f59e0b' }
                }}
              />
            )}

            <Tooltip content={<CustomTooltip />} />
            <Legend />

            {/* Ligne de référence pour l'objectif */}
            <ReferenceLine
              yAxisId="production"
              y={objectif}
              stroke="#ef4444"
              strokeDasharray="5 5"
              label={{
                value: `Objectif: ${objectif}`,
                position: 'right',
                fill: '#ef4444',
                fontSize: 12
              }}
            />

            {/* Aire de production */}
            <Area
              yAxisId="production"
              type="monotone"
              dataKey="production"
              stroke="#22c55e"
              strokeWidth={2}
              fillOpacity={1}
              fill="url(#colorProduction)"
              name="Production"
            />

            {/* Ligne COV si activée */}
            {showCOV && (
              <Line
                yAxisId="cov"
                type="monotone"
                dataKey="cov"
                stroke="#f59e0b"
                strokeWidth={2}
                dot={{ fill: '#f59e0b', r: 4 }}
                name="COV"
              />
            )}
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Légende explicative */}
      <div className="mt-4 flex flex-wrap gap-4 text-sm text-gray-600">
        <div className="flex items-center gap-2">
          <div className="w-4 h-0.5 bg-red-500" style={{ borderStyle: 'dashed' }} />
          <span>Objectif de production</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-3 bg-green-500 rounded opacity-50" />
          <span>Production réelle (Nm³/h)</span>
        </div>
        {showCOV && (
          <div className="flex items-center gap-2">
            <div className="w-4 h-0.5 bg-amber-500" />
            <span>Charge Organique (kg/m³/j)</span>
          </div>
        )}
      </div>
    </div>
  );
}

export default GraphiqueProduction;
