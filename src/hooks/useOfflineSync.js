/**
 * Hook pour la gestion du mode hors-ligne et synchronisation
 */
import { useState, useEffect, useCallback } from 'react';
import { openDB } from 'idb';

const DB_NAME = 'metha-smart-db';
const DB_VERSION = 1;
const STORE_RATIONS_PENDING = 'rations-pending';
const STORE_RATIONS_CACHE = 'rations-cache';
const STORE_CONFIG = 'config-cache';

/**
 * Initialise la base de données IndexedDB
 */
async function initDB() {
  return openDB(DB_NAME, DB_VERSION, {
    upgrade(db) {
      // Store pour les rations en attente de sync
      if (!db.objectStoreNames.contains(STORE_RATIONS_PENDING)) {
        db.createObjectStore(STORE_RATIONS_PENDING, {
          keyPath: 'id',
          autoIncrement: true
        });
      }

      // Store pour le cache des rations
      if (!db.objectStoreNames.contains(STORE_RATIONS_CACHE)) {
        const store = db.createObjectStore(STORE_RATIONS_CACHE, {
          keyPath: 'id'
        });
        store.createIndex('date', 'date_ration');
      }

      // Store pour la config
      if (!db.objectStoreNames.contains(STORE_CONFIG)) {
        db.createObjectStore(STORE_CONFIG, { keyPath: 'key' });
      }
    }
  });
}

/**
 * Hook principal pour la gestion offline
 */
export function useOfflineSync(onSyncSuccess) {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [pendingCount, setPendingCount] = useState(0);
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSyncTime, setLastSyncTime] = useState(null);

  // Surveiller l'état de la connexion
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      // Tenter une synchronisation automatique
      syncPendingRations();
    };

    const handleOffline = () => {
      setIsOnline(false);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Charger le nombre de rations en attente au démarrage
    loadPendingCount();

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Charger le nombre de rations en attente
  const loadPendingCount = useCallback(async () => {
    try {
      const db = await initDB();
      const count = await db.count(STORE_RATIONS_PENDING);
      setPendingCount(count);
    } catch (error) {
      console.error('Erreur chargement pending count:', error);
    }
  }, []);

  // Sauvegarder une ration offline
  const sauvegarderRationOffline = useCallback(async (ration) => {
    try {
      const db = await initDB();
      const rationWithMeta = {
        ...ration,
        pending_sync: true,
        created_offline: new Date().toISOString()
      };

      await db.add(STORE_RATIONS_PENDING, rationWithMeta);
      await loadPendingCount();

      return { success: true, offline: true };
    } catch (error) {
      console.error('Erreur sauvegarde offline:', error);
      return { success: false, error: error.message };
    }
  }, [loadPendingCount]);

  // Synchroniser les rations en attente
  const syncPendingRations = useCallback(async (apiSaveFunction) => {
    if (!isOnline || isSyncing) return;

    setIsSyncing(true);

    try {
      const db = await initDB();
      const pending = await db.getAll(STORE_RATIONS_PENDING);

      let syncedCount = 0;

      for (const ration of pending) {
        try {
          if (apiSaveFunction) {
            await apiSaveFunction(ration);
          }
          // Supprimer de la queue après sync réussie
          await db.delete(STORE_RATIONS_PENDING, ration.id);
          syncedCount++;
        } catch (error) {
          console.error('Échec sync ration:', error);
          // Conserver dans la queue pour retry ultérieur
        }
      }

      await loadPendingCount();
      setLastSyncTime(new Date());

      if (syncedCount > 0 && onSyncSuccess) {
        onSyncSuccess(syncedCount);
      }

      return { success: true, syncedCount };
    } catch (error) {
      console.error('Erreur synchronisation:', error);
      return { success: false, error: error.message };
    } finally {
      setIsSyncing(false);
    }
  }, [isOnline, isSyncing, loadPendingCount, onSyncSuccess]);

  // Mettre en cache les rations
  const cacheRations = useCallback(async (rations) => {
    try {
      const db = await initDB();
      const tx = db.transaction(STORE_RATIONS_CACHE, 'readwrite');

      for (const ration of rations) {
        await tx.store.put(ration);
      }

      await tx.done;
      return { success: true };
    } catch (error) {
      console.error('Erreur cache rations:', error);
      return { success: false, error: error.message };
    }
  }, []);

  // Charger les rations depuis le cache
  const loadCachedRations = useCallback(async () => {
    try {
      const db = await initDB();
      const rations = await db.getAll(STORE_RATIONS_CACHE);
      return rations.sort((a, b) => new Date(b.date_ration) - new Date(a.date_ration));
    } catch (error) {
      console.error('Erreur chargement cache:', error);
      return [];
    }
  }, []);

  // Sauvegarder la configuration en cache
  const cacheConfig = useCallback(async (config) => {
    try {
      const db = await initDB();
      await db.put(STORE_CONFIG, { key: 'digesteur', ...config });
      return { success: true };
    } catch (error) {
      console.error('Erreur cache config:', error);
      return { success: false };
    }
  }, []);

  // Charger la configuration depuis le cache
  const loadCachedConfig = useCallback(async () => {
    try {
      const db = await initDB();
      const config = await db.get(STORE_CONFIG, 'digesteur');
      return config || null;
    } catch (error) {
      console.error('Erreur chargement config cache:', error);
      return null;
    }
  }, []);

  // Effacer toutes les données en attente
  const clearPending = useCallback(async () => {
    try {
      const db = await initDB();
      await db.clear(STORE_RATIONS_PENDING);
      setPendingCount(0);
      return { success: true };
    } catch (error) {
      console.error('Erreur clear pending:', error);
      return { success: false };
    }
  }, []);

  return {
    // État
    isOnline,
    pendingCount,
    isSyncing,
    lastSyncTime,

    // Actions
    sauvegarderRationOffline,
    syncPendingRations,
    cacheRations,
    loadCachedRations,
    cacheConfig,
    loadCachedConfig,
    clearPending,

    // Helpers
    hasPending: pendingCount > 0
  };
}

export default useOfflineSync;
