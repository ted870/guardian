import { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import Header from '../common/Header';
import SecurityStatusBar from '../common/SecurityStatusBar';
import { useAuth } from '../../contexts/AuthContext';

interface MainLayoutProps {
  children: ReactNode;
}

export default function MainLayout({ children }: MainLayoutProps) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#1A1A2E] flex items-center justify-center">
        <div className="text-white text-lg">Loading...</div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  // Mock data for demo
  const pendingAlertCount = 1;
  const latestAlert = {
    childName: 'Kemi',
    deviceName: 'Kemi-Phone',
    appName: 'TikTok',
    contentType: 'Violence',
    confidence: 94,
    time: '2 minutes ago'
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <SecurityStatusBar pendingAlertCount={pendingAlertCount} latestAlert={latestAlert} />
      <main className="max-w-7xl mx-auto px-4 py-6">
        {children}
      </main>
    </div>
  );
}