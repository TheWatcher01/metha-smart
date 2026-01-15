/**
 * Composant Navigation - Barre de navigation principale
 */
import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  History,
  Settings,
  Wifi,
  WifiOff,
  Cloud,
  CloudOff
} from 'lucide-react';

export function Navigation({ isOnline = true, pendingCount = 0 }) {
  const location = useLocation();

  const navItems = [
    { path: '/', icon: LayoutDashboard, label: 'Simulation' },
    { path: '/historique', icon: History, label: 'Historique' },
    { path: '/configuration', icon: Settings, label: 'Configuration' }
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-40">
      <div className="container mx-auto px-4 max-w-7xl">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 bg-green-500 rounded-lg">
              <span className="text-white text-xl">🌱</span>
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">Metha-Smart</h1>
              <p className="text-xs text-gray-500 -mt-1">Gestion de ration</p>
            </div>
          </Link>

          {/* Navigation principale */}
          <div className="hidden md:flex items-center gap-1">
            {navItems.map(({ path, icon: Icon, label }) => (
              <Link
                key={path}
                to={path}
                className={`
                  flex items-center gap-2 px-4 py-2 rounded-lg transition-colors
                  ${isActive(path)
                    ? 'bg-green-50 text-green-700 font-medium'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  }
                `}
              >
                <Icon className="h-5 w-5" />
                <span>{label}</span>
              </Link>
            ))}
          </div>

          {/* Indicateurs de statut */}
          <div className="flex items-center gap-3">
            {/* Indicateur de sync */}
            {pendingCount > 0 && (
              <div className="flex items-center gap-1 text-amber-600 bg-amber-50 px-2 py-1 rounded-lg text-sm">
                <CloudOff className="h-4 w-4" />
                <span>{pendingCount}</span>
              </div>
            )}

            {/* Indicateur online/offline */}
            <div className={`
              flex items-center gap-1 px-2 py-1 rounded-lg text-sm
              ${isOnline
                ? 'text-green-600 bg-green-50'
                : 'text-red-600 bg-red-50'
              }
            `}>
              {isOnline ? (
                <>
                  <Wifi className="h-4 w-4" />
                  <span className="hidden sm:inline">En ligne</span>
                </>
              ) : (
                <>
                  <WifiOff className="h-4 w-4" />
                  <span className="hidden sm:inline">Hors ligne</span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Navigation mobile */}
        <div className="md:hidden flex items-center justify-around py-2 border-t">
          {navItems.map(({ path, icon: Icon, label }) => (
            <Link
              key={path}
              to={path}
              className={`
                flex flex-col items-center gap-1 px-3 py-1 rounded-lg transition-colors
                ${isActive(path)
                  ? 'text-green-600'
                  : 'text-gray-500'
                }
              `}
            >
              <Icon className="h-5 w-5" />
              <span className="text-xs">{label}</span>
            </Link>
          ))}
        </div>
      </div>
    </nav>
  );
}

export default Navigation;
