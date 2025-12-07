import React, { useState, Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './src/contexts/AuthContext';
import { ThemeProvider } from './src/contexts/ThemeContext';
import LogoLoader from './src/components/common/LogoLoader';
import { UserRole } from './src/types/auth';
import Sidebar from './src/components/layout/Sidebar';
import Header from './src/components/layout/Header';
import BottomNav from './src/components/layout/BottomNav';
// Lazy Load Pages for Loading Animation
const Dashboard = lazy(() => import('./src/pages/Dashboard'));
const Login = lazy(() => import('./src/pages/Login'));
const AdminPanel = lazy(() => import('./src/pages/AdminPanel'));
const InitAdmin = lazy(() => import('./src/pages/InitAdmin'));
const FixFirestore = lazy(() => import('./src/pages/FixFirestore'));
const Settings = lazy(() => import('./src/pages/Settings'));
import './src/styles/global.css';
import './src/styles/components.css';

// Pages (à créer)
const Products = lazy(() => import('./src/pages/Products'));
const Customers = lazy(() => import('./src/pages/Customers'));
const Sales = lazy(() => import('./src/pages/Sales'));
const Inventory = lazy(() => import('./src/pages/Inventory'));
const SalesHistory = lazy(() => import('./src/pages/SalesHistory'));
const Reports = () => <div className="page-container">Reports Page (Module Rapports à venir)</div>;

function AppContent() {
  const { currentUser, loading } = useAuth();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Routes d'initialisation - accessibles sans authentification complète
  if (window.location.pathname === '/init-admin' || window.location.pathname === '/fix-firestore') {
    return (
      <BrowserRouter>
        <Suspense fallback={<LogoLoader fullScreen text="Chargement..." />}>
          <Routes>
            <Route path="/init-admin" element={<InitAdmin />} />
            <Route path="/fix-firestore" element={<FixFirestore />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    );
  }

  if (loading) {
    return <LogoLoader fullScreen text="Chargement..." />;
  }

  // Not authenticated - Show login
  // Not authenticated - Show login
  if (!currentUser) {
    return (
      <Suspense fallback={<LogoLoader fullScreen text="Chargement..." />}>
        <Login onLoginSuccess={() => { }} />
      </Suspense>
    );
  }

  const handleMenuClick = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  const handleOverlayClick = () => {
    setIsSidebarOpen(false);
  };

  // ADMIN_GENERAL - Show admin panel only
  if (currentUser.role === UserRole.ADMIN_GENERAL) {
    return (
      <BrowserRouter>
        <div className="app">
          <div
            className={`sidebar-overlay ${isSidebarOpen ? 'open' : ''}`}
            onClick={handleOverlayClick}
          ></div>

          <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

          <main className="main-content">
            <Header onMenuClick={handleMenuClick} />
            <Suspense fallback={<LogoLoader fullScreen text="Chargement..." />}>
              <Routes>
                <Route path="/" element={<AdminPanel />} />
                <Route path="/settings" element={<Settings />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Suspense>
          </main>

          <BottomNav />
        </div>
      </BrowserRouter>
    );
  }

  // ADMIN & CAISSIER - Show normal dashboard
  return (
    <BrowserRouter>
      <div className="app">
        <div
          className={`sidebar-overlay ${isSidebarOpen ? 'open' : ''}`}
          onClick={handleOverlayClick}
        ></div>

        <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

        <main className="main-content">
          <Header onMenuClick={handleMenuClick} />
          <Suspense fallback={<LogoLoader fullScreen text="Chargement..." />}>
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/products" element={<Products />} />
              <Route path="/sales" element={<Sales />} />
              <Route path="/sales-history" element={<SalesHistory />} />
              <Route path="/inventory" element={<Inventory />} />
              <Route path="/customers" element={<Customers />} />
              <Route path="/reports" element={<Reports />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </main>

        <BottomNav />
      </div>
    </BrowserRouter>
  );
}



function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;