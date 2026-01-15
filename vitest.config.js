import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    // Environnement de test
    environment: 'jsdom',

    // Fichiers de setup (optionnel)
    setupFiles: ['./tests/setup.js'],

    // Pattern des fichiers de test
    include: ['tests/**/*.{test,spec}.{js,jsx,ts,tsx}'],

    // Exclure les fichiers
    exclude: ['node_modules', 'dist', '.idea', '.git', '.cache'],

    // Globals (describe, it, expect disponibles globalement)
    globals: true,

    // Coverage configuration
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      include: ['src/**/*.{js,jsx}'],
      exclude: [
        'node_modules',
        'tests',
        'src/main.jsx',
        'src/App.jsx'
      ]
    },

    // Reporter
    reporters: ['default', 'html'],

    // Timeout des tests
    testTimeout: 10000
  },

  // Alias pour les imports
  resolve: {
    alias: {
      '@': '/src',
      '@components': '/src/components',
      '@utils': '/src/utils',
      '@hooks': '/src/hooks',
      '@services': '/src/services',
      '@data': '/src/data'
    }
  }
});
