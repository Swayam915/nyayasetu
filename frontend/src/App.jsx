import React, { useEffect, lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';

import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Chatbot from './components/Chatbot';
import ProtectedRoute from './components/ProtectedRoute';

import HomePage from './pages/HomePage';

const LoginPage = lazy(() => import('./pages/LoginPage'));
const QueryPage = lazy(() => import('./pages/QueryPage'));
const DashboardPage = lazy(() => import('./pages/DashboardPage'));
const DocumentPage = lazy(() => import('./pages/DocumentPage'));
const LawyersPage = lazy(() => import('./pages/LawyersPage'));
const AwarenessPage = lazy(() => import('./pages/AwarenessPage'));
const LawyerDashboard = lazy(() => import('./pages/LawyerDashboard'));
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));

function PageLoader() {
  return (
    <div style={{ padding: '80px 24px', textAlign: 'center', color: 'var(--text-light)', fontSize: '14px' }}>
      Loading page...
    </div>
  );
}

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <ScrollToTop />
        <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
          <Navbar />
          <main style={{ flex: 1 }}>
            <Suspense fallback={<PageLoader />}>
              <Routes>
              {/* Public Routes */}
              <Route path="/" element={<HomePage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/query" element={<QueryPage />} />
              <Route path="/document" element={<DocumentPage />} />
              <Route path="/lawyers" element={<LawyersPage />} />
              <Route path="/awareness" element={<AwarenessPage />} />

              {/* Citizen Dashboard (Protected) */}
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['user', 'lawyer', 'admin']}>
                    <DashboardPage />
                  </ProtectedRoute>
                }
              />

              {/* Lawyer Workspace (Protected: lawyer / admin) */}
              <Route
                path="/lawyer/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['lawyer', 'admin']}>
                    <LawyerDashboard />
                  </ProtectedRoute>
                }
              />

              {/* Admin Console (Protected: admin) */}
              <Route
                path="/admin/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminDashboard />
                  </ProtectedRoute>
                }
              />

              {/* Fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
            </Suspense>
          </main>
          <Footer />
          <Chatbot />
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}
