/**
 * Composant TableauHistorique - Tableau des rations passées
 */
import React, { useState, useMemo } from 'react';
import { ChevronDown, ChevronUp, Trash2, FileDown, Eye } from 'lucide-react';
import { formatDate, formatNumber } from '../../utils/formatters';
import { getStatutCOV } from '../../utils/calculs';

export function TableauHistorique({
  rations = [],
  onDelete,
  onExportPDF,
  onView
}) {
  const [sortConfig, setSortConfig] = useState({ key: 'date_ration', direction: 'desc' });
  const [expandedRow, setExpandedRow] = useState(null);

  // Tri des données
  const sortedRations = useMemo(() => {
    const sorted = [...rations].sort((a, b) => {
      let aVal = a[sortConfig.key];
      let bVal = b[sortConfig.key];

      if (sortConfig.key === 'date_ration') {
        aVal = new Date(aVal);
        bVal = new Date(bVal);
      }

      if (aVal < bVal) return sortConfig.direction === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortConfig.direction === 'asc' ? 1 : -1;
      return 0;
    });

    return sorted;
  }, [rations, sortConfig]);

  // Gestion du tri
  const handleSort = (key) => {
    setSortConfig(prev => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc'
    }));
  };

  const SortIcon = ({ columnKey }) => {
    if (sortConfig.key !== columnKey) return null;
    return sortConfig.direction === 'asc'
      ? <ChevronUp className="h-4 w-4" />
      : <ChevronDown className="h-4 w-4" />;
  };

  // Statut COV avec couleur
  const getCOVBadge = (cov) => {
    if (cov < 1.5) return 'bg-yellow-100 text-yellow-800';
    if (cov <= 4.5) return 'bg-green-100 text-green-800';
    return 'bg-red-100 text-red-800';
  };

  if (rations.length === 0) {
    return (
      <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-100 text-center">
        <div className="text-gray-400 mb-3">
          <span className="text-5xl">📊</span>
        </div>
        <h3 className="text-lg font-medium text-gray-700 mb-2">
          Aucun historique
        </h3>
        <p className="text-sm text-gray-500">
          Les rations que vous sauvegarderez apparaîtront ici.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
      {/* En-tête */}
      <div className="p-4 border-b border-gray-100">
        <h3 className="text-lg font-semibold text-gray-900">
          📋 Historique des rations
        </h3>
        <p className="text-sm text-gray-500">
          {rations.length} ration{rations.length > 1 ? 's' : ''} enregistrée{rations.length > 1 ? 's' : ''}
        </p>
      </div>

      {/* Tableau */}
      <div className="overflow-x-auto">
        <table className="table">
          <thead>
            <tr>
              <th
                onClick={() => handleSort('date_ration')}
                className="cursor-pointer hover:bg-gray-100"
              >
                <div className="flex items-center gap-1">
                  Date <SortIcon columnKey="date_ration" />
                </div>
              </th>
              <th>Intrants</th>
              <th
                onClick={() => handleSort('cov_calculee')}
                className="cursor-pointer hover:bg-gray-100"
              >
                <div className="flex items-center gap-1">
                  COV <SortIcon columnKey="cov_calculee" />
                </div>
              </th>
              <th
                onClick={() => handleSort('tsh_calcule')}
                className="cursor-pointer hover:bg-gray-100"
              >
                <div className="flex items-center gap-1">
                  TSH <SortIcon columnKey="tsh_calcule" />
                </div>
              </th>
              <th
                onClick={() => handleSort('production_estimee_nm3_j')}
                className="cursor-pointer hover:bg-gray-100"
              >
                <div className="flex items-center gap-1">
                  Production <SortIcon columnKey="production_estimee_nm3_j" />
                </div>
              </th>
              <th className="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {sortedRations.map((ration) => (
              <React.Fragment key={ration.id}>
                <tr className="hover:bg-gray-50">
                  <td className="font-medium">
                    {formatDate(ration.date_ration)}
                  </td>
                  <td>
                    <div className="max-w-xs truncate">
                      {ration.ration_data && ration.ration_data.length > 0
                        ? ration.ration_data.slice(0, 2).map(i => i.intrant_nom).join(', ')
                        + (ration.ration_data.length > 2 ? ` +${ration.ration_data.length - 2}` : '')
                        : 'N/A'
                      }
                    </div>
                  </td>
                  <td>
                    <span className={`badge ${getCOVBadge(ration.cov_calculee)}`}>
                      {formatNumber(ration.cov_calculee, 2)}
                    </span>
                  </td>
                  <td>
                    {formatNumber(ration.tsh_calcule, 1)} j
                  </td>
                  <td>
                    <span className="font-medium text-green-600">
                      {formatNumber(ration.production_estimee_nm3_j / 24, 1)} Nm³/h
                    </span>
                  </td>
                  <td>
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => setExpandedRow(expandedRow === ration.id ? null : ration.id)}
                        className="p-2 text-gray-500 hover:bg-gray-100 rounded-lg"
                        title="Voir les détails"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      {onExportPDF && (
                        <button
                          onClick={() => onExportPDF(ration)}
                          className="p-2 text-blue-500 hover:bg-blue-50 rounded-lg"
                          title="Exporter en PDF"
                        >
                          <FileDown className="h-4 w-4" />
                        </button>
                      )}
                      {onDelete && (
                        <button
                          onClick={() => {
                            if (window.confirm('Supprimer cette ration ?')) {
                              onDelete(ration.id);
                            }
                          }}
                          className="p-2 text-red-500 hover:bg-red-50 rounded-lg"
                          title="Supprimer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>

                {/* Ligne de détails expandable */}
                {expandedRow === ration.id && (
                  <tr className="bg-gray-50">
                    <td colSpan={6} className="p-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Liste des intrants */}
                        <div>
                          <h4 className="text-sm font-medium text-gray-700 mb-2">
                            Composition de la ration
                          </h4>
                          <div className="space-y-2">
                            {ration.ration_data && ration.ration_data.map((item, idx) => (
                              <div
                                key={idx}
                                className="flex items-center justify-between bg-white p-2 rounded border"
                              >
                                <span className="text-sm">{item.intrant_nom}</span>
                                <span className="text-sm font-medium">
                                  {formatNumber(item.tonnage_brut, 1)} t
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Indicateurs */}
                        <div>
                          <h4 className="text-sm font-medium text-gray-700 mb-2">
                            Indicateurs calculés
                          </h4>
                          <div className="grid grid-cols-2 gap-2">
                            <div className="bg-white p-3 rounded border">
                              <div className="text-xs text-gray-500">COV</div>
                              <div className="font-bold text-lg">
                                {formatNumber(ration.cov_calculee, 2)} kg/m³/j
                              </div>
                            </div>
                            <div className="bg-white p-3 rounded border">
                              <div className="text-xs text-gray-500">TSH</div>
                              <div className="font-bold text-lg">
                                {formatNumber(ration.tsh_calcule, 1)} jours
                              </div>
                            </div>
                            <div className="bg-white p-3 rounded border">
                              <div className="text-xs text-gray-500">Production</div>
                              <div className="font-bold text-lg text-green-600">
                                {formatNumber(ration.production_estimee_nm3_j, 0)} Nm³/j
                              </div>
                            </div>
                            <div className="bg-white p-3 rounded border">
                              <div className="text-xs text-gray-500">Sédimentation</div>
                              <div className="font-bold text-lg">
                                {ration.score_sedimentation || 0}/5
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </td>
                  </tr>
                )}
              </React.Fragment>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default TableauHistorique;
