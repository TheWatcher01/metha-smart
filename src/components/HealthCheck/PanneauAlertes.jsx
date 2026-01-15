/**
 * Composant PanneauAlertes - Affichage des alertes générées par les calculs
 */
import React from 'react';
import { AlertTriangle, AlertCircle, Info, CheckCircle } from 'lucide-react';

export function PanneauAlertes({ alertes = [] }) {
  if (alertes.length === 0) return null;

  const getIcon = (niveau) => {
    switch (niveau) {
      case 'danger':
        return <AlertTriangle className="h-5 w-5" />;
      case 'warning':
        return <AlertCircle className="h-5 w-5" />;
      case 'success':
        return <CheckCircle className="h-5 w-5" />;
      default:
        return <Info className="h-5 w-5" />;
    }
  };

  const getClasses = (niveau) => {
    switch (niveau) {
      case 'danger':
        return 'bg-red-50 border-red-500 text-red-800';
      case 'warning':
        return 'bg-yellow-50 border-yellow-500 text-yellow-800';
      case 'success':
        return 'bg-green-50 border-green-500 text-green-800';
      default:
        return 'bg-blue-50 border-blue-500 text-blue-800';
    }
  };

  // Trier les alertes par niveau de gravité
  const sortedAlertes = [...alertes].sort((a, b) => {
    const ordre = { danger: 0, warning: 1, info: 2, success: 3 };
    return (ordre[a.niveau] || 2) - (ordre[b.niveau] || 2);
  });

  return (
    <div className="space-y-3">
      <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
        <AlertTriangle className="h-5 w-5 text-amber-500" />
        Alertes et avertissements
      </h3>

      {sortedAlertes.map((alerte, index) => (
        <div
          key={alerte.id || index}
          className={`p-4 rounded-lg border-l-4 ${getClasses(alerte.niveau)}`}
        >
          <div className="flex items-start gap-3">
            <div className="flex-shrink-0 mt-0.5">
              {getIcon(alerte.niveau)}
            </div>
            <div className="flex-1">
              {alerte.titre && (
                <h4 className="font-semibold mb-1">{alerte.icone} {alerte.titre}</h4>
              )}
              <p className="text-sm">{alerte.message}</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export default PanneauAlertes;
