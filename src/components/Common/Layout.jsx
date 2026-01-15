/**
 * Composant Layout - Structure principale de l'application
 */
import React from 'react';
import Navigation from './Navigation';

export function Layout({ children, isOnline = true, pendingCount = 0 }) {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Bannière hors-ligne */}
      {!isOnline && (
        <div className="bg-amber-500 text-white text-center py-2 text-sm font-medium">
          📡 Mode hors-ligne - Les données seront synchronisées à la reconnexion
        </div>
      )}

      {/* Navigation */}
      <Navigation isOnline={isOnline} pendingCount={pendingCount} />

      {/* Contenu principal */}
      <main className="container mx-auto px-4 py-6 max-w-7xl">
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 py-4 mt-auto">
        <div className="container mx-auto px-4 max-w-7xl">
          <div className="flex flex-col md:flex-row items-center justify-between gap-2 text-sm text-gray-500">
            <p>
              🌱 <strong>Metha-Smart</strong> - Gestion de ration pour méthanisation agricole
            </p>
            <p>
              © {new Date().getFullYear()} - Application démo
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default Layout;
