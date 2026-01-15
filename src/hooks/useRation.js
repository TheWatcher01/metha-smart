/**
 * Hook personnalisé pour la gestion de la ration
 * Utilise useReducer pour une gestion d'état prévisible
 */
import { useReducer, useCallback, useMemo } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { calculerIndicateurs } from '../utils/calculs';

// Types d'actions
const ACTIONS = {
  AJOUTER_INTRANT: 'AJOUTER_INTRANT',
  SUPPRIMER_INTRANT: 'SUPPRIMER_INTRANT',
  MODIFIER_TONNAGE: 'MODIFIER_TONNAGE',
  RESET: 'RESET',
  CHARGER_RATION: 'CHARGER_RATION'
};

// Reducer
function rationReducer(state, action) {
  switch (action.type) {
    case ACTIONS.AJOUTER_INTRANT:
      return {
        ...state,
        intrants: [
          ...state.intrants,
          {
            id: uuidv4(),
            intrant: action.payload.intrant,
            tonnage: action.payload.tonnage || 0
          }
        ]
      };

    case ACTIONS.SUPPRIMER_INTRANT:
      return {
        ...state,
        intrants: state.intrants.filter(i => i.id !== action.payload)
      };

    case ACTIONS.MODIFIER_TONNAGE:
      return {
        ...state,
        intrants: state.intrants.map(i =>
          i.id === action.payload.id
            ? { ...i, tonnage: action.payload.tonnage }
            : i
        )
      };

    case ACTIONS.RESET:
      return { intrants: [] };

    case ACTIONS.CHARGER_RATION:
      return {
        ...state,
        intrants: action.payload.map(item => ({
          id: uuidv4(),
          intrant: item.intrant,
          tonnage: item.tonnage
        }))
      };

    default:
      return state;
  }
}

/**
 * Hook pour gérer la ration et calculer les indicateurs en temps réel
 */
export function useRation(config) {
  const [state, dispatch] = useReducer(rationReducer, { intrants: [] });

  // Actions
  const ajouterIntrant = useCallback((intrant, tonnage = 0) => {
    dispatch({
      type: ACTIONS.AJOUTER_INTRANT,
      payload: { intrant, tonnage }
    });
  }, []);

  const supprimerIntrant = useCallback((id) => {
    dispatch({
      type: ACTIONS.SUPPRIMER_INTRANT,
      payload: id
    });
  }, []);

  const modifierTonnage = useCallback((id, tonnage) => {
    dispatch({
      type: ACTIONS.MODIFIER_TONNAGE,
      payload: { id, tonnage: parseFloat(tonnage) || 0 }
    });
  }, []);

  const resetRation = useCallback(() => {
    dispatch({ type: ACTIONS.RESET });
  }, []);

  const chargerRation = useCallback((intrants) => {
    dispatch({
      type: ACTIONS.CHARGER_RATION,
      payload: intrants
    });
  }, []);

  // Calcul des indicateurs mémoïsé
  const indicateurs = useMemo(() => {
    return calculerIndicateurs(state.intrants, config);
  }, [state.intrants, config]);

  // Données formatées pour sauvegarde
  const rationData = useMemo(() => {
    return state.intrants.map(item => ({
      intrant_id: item.intrant?.id,
      intrant_nom: item.intrant?.nom,
      tonnage_brut: item.tonnage,
      ms_kg: item.tonnage * 1000 * (item.intrant?.ms_pourcent || 0) / 100,
      mo_kg: item.tonnage * 1000 * (item.intrant?.ms_pourcent || 0) / 100 * (item.intrant?.mo_pourcent_ms || 0) / 100
    }));
  }, [state.intrants]);

  return {
    // État
    intrants: state.intrants,
    indicateurs,
    rationData,

    // Actions
    ajouterIntrant,
    supprimerIntrant,
    modifierTonnage,
    resetRation,
    chargerRation,

    // Helpers
    isEmpty: state.intrants.length === 0,
    count: state.intrants.length
  };
}

export default useRation;
