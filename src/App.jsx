/**
 * Application principale Metha-Smart
 * Gestion de ration pour méthanisation agricole
 */
import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Layout } from './components/Common';
import { SimulationDashboard } from './components/Dashboard';
import { PageHistorique, PageConfiguration } from './pages';
import { useOfflineSync } from './hooks';

function App() {
  const { isOnline, pendingCount } = useOfflineSync();

  return (
    <Router>
      <Layout isOnline={isOnline} pendingCount={pendingCount}>
        <Routes>
          <Route path="/" element={<SimulationDashboard />} />
          <Route path="/historique" element={<PageHistorique />} />
          <Route path="/configuration" element={<PageConfiguration />} />
        </Routes>
      </Layout>
    </Router>
  );
}

export default App;
