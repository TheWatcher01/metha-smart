/**
 * Composant FormulaireRation - Formulaire complet de gestion de ration
 */
import React from 'react';
import FormulaireAjoutIntrant from './FormulaireAjoutIntrant';
import ListeIntrantsActifs from './ListeIntrantsActifs';

export function FormulaireRation({
  intrantsDisponibles = [],
  rationIntrants = [],
  onAjouterIntrant,
  onSupprimerIntrant,
  onModifierTonnage
}) {
  return (
    <div className="space-y-6">
      {/* Formulaire d'ajout */}
      <FormulaireAjoutIntrant
        intrantsDisponibles={intrantsDisponibles}
        onAdd={onAjouterIntrant}
      />

      {/* Liste des intrants actifs */}
      <ListeIntrantsActifs
        intrants={rationIntrants}
        onSupprimer={onSupprimerIntrant}
        onModifierTonnage={onModifierTonnage}
      />
    </div>
  );
}

export default FormulaireRation;
