/**
 * Service API pour Supabase
 * Gestion des appels à la base de données
 */
import { createClient } from '@supabase/supabase-js';

// Configuration Supabase (à configurer via variables d'environnement)
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

// Client Supabase
const supabase = supabaseUrl && supabaseAnonKey
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

/**
 * Mode démo - Simule une API avec localStorage
 */
const DEMO_MODE = !supabase;
const STORAGE_PREFIX = 'metha-smart-';

// Helper pour le mode démo
const demoStorage = {
  get: (key) => {
    try {
      const data = localStorage.getItem(STORAGE_PREFIX + key);
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  },
  set: (key, data) => {
    try {
      localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(data));
      return true;
    } catch {
      return false;
    }
  }
};

/**
 * API pour les intrants
 */
export const intrantsAPI = {
  /**
   * Récupérer tous les intrants
   */
  async getAll() {
    if (DEMO_MODE) {
      // En mode démo, utiliser les données seed
      const { seedIntrants } = await import('../data/seed-intrants');
      return { data: seedIntrants, error: null };
    }

    const { data, error } = await supabase
      .from('library_intrants')
      .select('*')
      .order('categorie', { ascending: true })
      .order('nom', { ascending: true });

    return { data, error };
  },

  /**
   * Récupérer un intrant par ID
   */
  async getById(id) {
    if (DEMO_MODE) {
      const { seedIntrants } = await import('../data/seed-intrants');
      const intrant = seedIntrants.find(i => i.id === id);
      return { data: intrant || null, error: intrant ? null : 'Intrant non trouvé' };
    }

    const { data, error } = await supabase
      .from('library_intrants')
      .select('*')
      .eq('id', id)
      .single();

    return { data, error };
  },

  /**
   * Récupérer les intrants par catégorie
   */
  async getByCategorie(categorie) {
    if (DEMO_MODE) {
      const { seedIntrants } = await import('../data/seed-intrants');
      const intrants = seedIntrants.filter(i => i.categorie === categorie);
      return { data: intrants, error: null };
    }

    const { data, error } = await supabase
      .from('library_intrants')
      .select('*')
      .eq('categorie', categorie)
      .order('nom', { ascending: true });

    return { data, error };
  }
};

/**
 * API pour les rations
 */
export const rationsAPI = {
  /**
   * Sauvegarder une nouvelle ration
   */
  async save(ration) {
    if (DEMO_MODE) {
      const rations = demoStorage.get('rations') || [];
      const newRation = {
        id: `ration-${Date.now()}`,
        ...ration,
        created_at: new Date().toISOString()
      };
      rations.unshift(newRation);
      demoStorage.set('rations', rations);
      return { data: newRation, error: null };
    }

    const { data, error } = await supabase
      .from('rations_journalieres')
      .insert([ration])
      .select()
      .single();

    return { data, error };
  },

  /**
   * Récupérer les rations avec pagination
   */
  async getAll(limit = 30, offset = 0) {
    if (DEMO_MODE) {
      const rations = demoStorage.get('rations') || [];
      return {
        data: rations.slice(offset, offset + limit),
        error: null,
        count: rations.length
      };
    }

    const { data, error, count } = await supabase
      .from('rations_journalieres')
      .select('*', { count: 'exact' })
      .order('date_ration', { ascending: false })
      .range(offset, offset + limit - 1);

    return { data, error, count };
  },

  /**
   * Récupérer les rations d'une période
   */
  async getByPeriode(dateDebut, dateFin) {
    if (DEMO_MODE) {
      const rations = demoStorage.get('rations') || [];
      const filtered = rations.filter(r => {
        const date = new Date(r.date_ration);
        return date >= new Date(dateDebut) && date <= new Date(dateFin);
      });
      return { data: filtered, error: null };
    }

    const { data, error } = await supabase
      .from('rations_journalieres')
      .select('*')
      .gte('date_ration', dateDebut)
      .lte('date_ration', dateFin)
      .order('date_ration', { ascending: true });

    return { data, error };
  },

  /**
   * Récupérer les X derniers jours
   */
  async getLastDays(days = 14) {
    const dateFin = new Date();
    const dateDebut = new Date();
    dateDebut.setDate(dateDebut.getDate() - days);

    return this.getByPeriode(
      dateDebut.toISOString().split('T')[0],
      dateFin.toISOString().split('T')[0]
    );
  },

  /**
   * Supprimer une ration
   */
  async delete(id) {
    if (DEMO_MODE) {
      const rations = demoStorage.get('rations') || [];
      const filtered = rations.filter(r => r.id !== id);
      demoStorage.set('rations', filtered);
      return { error: null };
    }

    const { error } = await supabase
      .from('rations_journalieres')
      .delete()
      .eq('id', id);

    return { error };
  }
};

/**
 * API pour la configuration du digesteur
 */
export const configAPI = {
  /**
   * Sauvegarder la configuration
   */
  async save(config) {
    if (DEMO_MODE) {
      demoStorage.set('config', config);
      return { data: config, error: null };
    }

    const { data, error } = await supabase
      .from('digesteur_config')
      .upsert([config])
      .select()
      .single();

    return { data, error };
  },

  /**
   * Récupérer la configuration
   */
  async get() {
    if (DEMO_MODE) {
      const config = demoStorage.get('config');
      return { data: config, error: null };
    }

    const { data, error } = await supabase
      .from('digesteur_config')
      .select('*')
      .single();

    return { data, error };
  }
};

/**
 * Export du client Supabase pour usage direct si nécessaire
 */
export { supabase, DEMO_MODE };

export default {
  intrantsAPI,
  rationsAPI,
  configAPI,
  supabase,
  DEMO_MODE
};
