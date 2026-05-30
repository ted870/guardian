import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Suspense } from 'react';
import './i18n';
import { AuthProvider } from './contexts/AuthContext';
import { SecurityProvider } from './contexts/SecurityContext';
import MainLayout from './components/layout/MainLayout';
import LandingPage from './pages/LandingPage';
import AuthPage from './pages/AuthPage';
import SetupWizard from './pages/SetupWizard';
import ParentDashboard from './pages/ParentDashboard';
import ChildProfilePage from './pages/ChildProfilePage';
import SecurityStatusPage from './pages/SecurityStatusPage';
import AlertDetailPage from './pages/AlertDetailPage';
import HistoryPage from './pages/HistoryPage';
import SettingsPage from './pages/SettingsPage';
import SchoolAdminDashboard from './pages/SchoolAdminDashboard';

function App() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#1A1A2E] flex items-center justify-center text-white">Loading...</div>}>
      <Router>
        <AuthProvider>
          <SecurityProvider>
            <Routes>
              {/* Public routes */}
              <Route path="/" element={<LandingPage />} />
              <Route path="/auth" element={<AuthPage />} />

              {/* Setup route */}
              <Route path="/setup" element={<SetupWizard />} />

              {/* Protected routes - Parent */}
              <Route path="/dashboard" element={
                <MainLayout>
                  <ParentDashboard />
                </MainLayout>
              } />
              <Route path="/child/:id" element={
                <MainLayout>
                  <ChildProfilePage />
                </MainLayout>
              } />
              <Route path="/security" element={
                <MainLayout>
                  <SecurityStatusPage />
                </MainLayout>
              } />
              <Route path="/alert/:id" element={
                <MainLayout>
                  <AlertDetailPage />
                </MainLayout>
              } />
              <Route path="/history" element={
                <MainLayout>
                  <HistoryPage />
                </MainLayout>
              } />
              <Route path="/settings" element={
                <MainLayout>
                  <SettingsPage />
                </MainLayout>
              } />

              {/* Protected routes - School Admin */}
              <Route path="/school" element={
                <MainLayout>
                  <SchoolAdminDashboard />
                </MainLayout>
              } />

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </SecurityProvider>
        </AuthProvider>
      </Router>
    </Suspense>
  );
}

export default App;