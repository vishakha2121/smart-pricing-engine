import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AppProvider } from './context/AppContext';
import { PricingProvider } from './context/PricingContext';
import Layout from './components/Layout/Layout';
import Dashboard from './pages/Dashboard';
import PricingOptimizer from './pages/PricingOptimizer';
import DemandForecast from './pages/DemandForecast';
import CompetitorAnalysis from './pages/CompetitorAnalysis';
import RevenueSimulation from './pages/RevenueSimulation';
import Reports from './pages/Reports';
import Settings from './pages/Settings';

function App() {
  return (
    <AppProvider>
      <PricingProvider>
        <Router>
          <Toaster 
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: '#363636',
                color: '#fff',
              },
              success: {
                duration: 3000,
                iconTheme: {
                  primary: '#10b981',
                  secondary: '#fff',
                },
              },
              error: {
                duration: 4000,
                iconTheme: {
                  primary: '#ef4444',
                  secondary: '#fff',
                },
              },
            }}
          />
          <Layout>
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/pricing" element={<PricingOptimizer />} />
              <Route path="/demand" element={<DemandForecast />} />
              <Route path="/competitors" element={<CompetitorAnalysis />} />
              <Route path="/simulation" element={<RevenueSimulation />} />
              <Route path="/reports" element={<Reports />} />
              <Route path="/settings" element={<Settings />} />
            </Routes>
          </Layout>
        </Router>
      </PricingProvider>
    </AppProvider>
  );
}

export default App;