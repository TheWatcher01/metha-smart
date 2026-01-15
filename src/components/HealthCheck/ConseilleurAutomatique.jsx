/**
 * Composant ConseilleurAutomatique - Génère des conseils personnalisés
 */
import React, { useMemo } from 'react';
import { Lightbulb, TrendingUp, Shield, Leaf } from 'lucide-react';
import { analyserSanteDigesteur } from '../../utils/calculs';

export function ConseilleurAutomatique({ ration = [], historique = [] }) {
  const conseils = useMemo(() => {
    return analyserSanteDigesteur(ration, historique);
  }, [ration, historique]);

  if (conseils.length === 0 && ration.length === 0) {
    return null;
  }

  const getIcon = (type) => {
    switch (type) {
      case 'diversite':
        return <Leaf className="h-5 w-5" />;
      case 'acidose':
        return <Shield className="h-5 w-5" />;
      case 'tendance':
        return <TrendingUp className="h-5 w-5" />;
      case 'sedimentation':
        return <Shield className="h-5 w-5" />;
      default:
        return <Lightbulb className="h-5 w-5" />;
    }
  };

  const getClasses = (niveau) => {
    switch (niveau) {
      case 'warning':
        return 'bg-amber-50 border-amber-200 text-amber-800';
      case 'success':
        return 'bg-green-50 border-green-200 text-green-800';
      case 'info':
      default:
        return 'bg-blue-50 border-blue-200 text-blue-800';
    }
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
      <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2 mb-4">
        <Lightbulb className="h-5 w-5 text-amber-500" />
        Conseils et recommandations
      </h3>

      <div className="space-y-3">
        {conseils.map((conseil, index) => (
          <div
            key={index}
            className={`p-4 rounded-lg border ${getClasses(conseil.niveau)}`}
          >
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0 mt-0.5 opacity-80">
                {getIcon(conseil.type)}
              </div>
              <div className="flex-1">
                <p className="text-sm">
                  {conseil.icone} {conseil.message}
                </p>
              </div>
            </div>
          </div>
        ))}

        {conseils.length === 0 && ration.length > 0 && ration.length < 3 && (
          <div className="p-4 rounded-lg border bg-blue-50 border-blue-200 text-blue-800">
            <div className="flex items-start gap-3">
              <Lightbulb className="h-5 w-5 flex-shrink-0 mt-0.5 opacity-80" />
              <p className="text-sm">
                💡 Ajoutez au moins 3 intrants différents pour obtenir des conseils personnalisés sur l'équilibre de votre ration.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Section bonnes pratiques */}
      {ration.length > 0 && (
        <div className="mt-6 pt-4 border-t border-gray-200">
          <h4 className="text-sm font-medium text-gray-700 mb-3">
            📚 Rappels de bonnes pratiques
          </h4>
          <ul className="text-sm text-gray-600 space-y-2">
            <li className="flex items-start gap-2">
              <span className="text-green-500">•</span>
              Maintenir une COV entre 1,5 et 4,5 kg MO/m³/j pour une production optimale
            </li>
            <li className="flex items-start gap-2">
              <span className="text-green-500">•</span>
              Viser un TSH de 30-60 jours pour une bonne dégradation de la matière
            </li>
            <li className="flex items-start gap-2">
              <span className="text-green-500">•</span>
              Diversifier les intrants pour équilibrer les nutriments et le ratio C/N
            </li>
            <li className="flex items-start gap-2">
              <span className="text-green-500">•</span>
              Surveiller le FOS/TAC régulièrement (idéalement {'<'} 0.3)
            </li>
          </ul>
        </div>
      )}
    </div>
  );
}

export default ConseilleurAutomatique;
