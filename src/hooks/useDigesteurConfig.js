/**
 * Hook pour la configuration du digesteur
 */
import { useState, useCallback, useEffect } from 'react';
import { defaultDigesteurConfig } from '../data/seed-intrants';
import { validateDigesteurConfig } from '../utils/validation';

const STORAGE_KEY = 'metha-smart-config';

/**
 * Hook pour gérer la configuration du digesteur
 */
export function useDigesteurConfig() {
  const [config, setConfig] = useState(defaultDigesteurConfig);
  const [isEditing, setIsEditing] = useState(false);
  const [errors, setErrors] = useState([]);

  // Charger la config depuis localStorage au démarrage
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        setConfig({ ...defaultDigesteurConfig, ...parsed });
      }
    } catch (error) {
      console.error('Erreur chargement config:', error);
    }
  }, []);

  // Mettre à jour un champ
  const updateConfig = useCallback((field, value) => {
    setConfig(prev => ({
      ...prev,
      [field]: value
    }));
  }, []);

  // Sauvegarder la config
  const saveConfig = useCallback(() => {
    const validation = validateDigesteurConfig(config);

    if (!validation.isValid) {
      setErrors(validation.errors);
      return false;
    }

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
      setErrors([]);
      setIsEditing(false);
      return true;
    } catch (error) {
      setErrors(['Erreur lors de la sauvegarde']);
      return false;
    }
  }, [config]);

  // Réinitialiser aux valeurs par défaut
  const resetConfig = useCallback(() => {
    setConfig(defaultDigesteurConfig);
    localStorage.removeItem(STORAGE_KEY);
    setErrors([]);
    setIsEditing(false);
  }, []);

  return {
    config,
    isEditing,
    errors,
    updateConfig,
    saveConfig,
    resetConfig,
    setIsEditing
  };
}

export default useDigesteurConfig;
