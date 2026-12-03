import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import type { SecurityStatus } from '../types/database';

interface SecurityContextType {
  securityStatus: SecurityStatus;
  updateSecurityStatus: (updates: Partial<SecurityStatus>) => void;
  lastHealthCheck: Date | null;
}

const defaultSecurityStatus: SecurityStatus = {
  vpnActive: true,
  vpnStatus: 'active',
  vpnPacketsPerMin: 1247,
  vpnUptime: 99.8,

  sslCertInstalled: true,
  sslCertStatus: 'valid',
  sslCertExpiry: new Date(Date.now() + 316 * 24 * 60 * 60 * 1000).toISOString(),

  aiModelStatus: 'active',
  aiModelVersion: 'MobileNet v3 + NLP Guardian v1.2',
  aiLatency: 47,
  aiAnalysesToday: 8432,

  behavioralActive: true,
  encryptionEnabled: true,
  privacyCompliant: true,

  securityScore: 96
};

const SecurityContext = createContext<SecurityContextType | undefined>(undefined);

export function SecurityProvider({ children }: { children: ReactNode }) {
  const [securityStatus, setSecurityStatus] = useState<SecurityStatus>(defaultSecurityStatus);
  const [lastHealthCheck, setLastHealthCheck] = useState<Date | null>(null);

  useEffect(() => {
    // Simulate health check every 60 seconds
    const interval = setInterval(() => {
      setLastHealthCheck(new Date());

      // Simulate minor fluctuations in metrics
      setSecurityStatus(prev => ({
        ...prev,
        vpnPacketsPerMin: Math.max(1200, prev.vpnPacketsPerMin + Math.floor(Math.random() * 100 - 50)),
        aiLatency: Math.max(40, Math.min(55, prev.aiLatency + Math.floor(Math.random() * 10 - 5))),
        aiAnalysesToday: prev.aiAnalysesToday + Math.floor(Math.random() * 50)
      }));
    }, 60000);

    return () => clearInterval(interval);
  }, []);

  function updateSecurityStatus(updates: Partial<SecurityStatus>) {
    setSecurityStatus(prev => ({ ...prev, ...updates }));
  }

  return (
    <SecurityContext.Provider value={{ securityStatus, updateSecurityStatus, lastHealthCheck }}>
      {children}
    </SecurityContext.Provider>
  );
}

export function useSecurity() {
  const context = useContext(SecurityContext);
  if (context === undefined) {
    throw new Error('useSecurity must be used within a SecurityProvider');
  }
  return context;
}