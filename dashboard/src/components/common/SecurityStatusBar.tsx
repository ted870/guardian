import { useTranslation } from 'react-i18next';
import { Shield, AlertTriangle, Clock, X } from 'lucide-react';
import { useSecurity } from '../../contexts/SecurityContext';
import { Link } from 'react-router-dom';

interface SecurityStatusBarProps {
  pendingAlertCount?: number;
  latestAlert?: {
    childName: string;
    deviceName: string;
    appName: string;
    contentType: string;
    confidence: number;
    time: string;
  };
}

export default function SecurityStatusBar({ pendingAlertCount = 0, latestAlert }: SecurityStatusBarProps) {
  const { t } = useTranslation();
  const { securityStatus } = useSecurity();

  // Determine banner status
  const allSecure = securityStatus.vpnActive &&
    securityStatus.sslCertStatus === 'valid' &&
    securityStatus.aiModelStatus === 'active' &&
    securityStatus.behavioralActive;

  const certDaysRemaining = Math.ceil(
    (new Date(securityStatus.sslCertExpiry).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
  );

  const certExpiringSoon = certDaysRemaining < 30 && certDaysRemaining > 0;
  const certExpired = certDaysRemaining <= 0;

  // Priority: Active alert > Pending alerts > Certificate expiring > Certificate expired > VPN inactive > All secure
  if (latestAlert) {
    return (
      <div className="bg-[#E63946] text-white px-4 py-3 flex items-center justify-between animate-pulse">
        <div className="flex items-center gap-3">
          <AlertTriangle className="w-6 h-6" />
          <div>
            <p className="font-bold">{t('alertWarning')} — {t('blockedContent')} {t('on')} {latestAlert.childName}'s {t('device').toLowerCase()}</p>
            <p className="text-sm opacity-90">
              {latestAlert.time} · {latestAlert.appName} · {latestAlert.contentType} · {latestAlert.confidence}% {t('confidence')}
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <Link to="/alerts" className="px-4 py-2 bg-white text-[#E63946] rounded-lg font-semibold hover:bg-gray-100 transition-colors">
            {t('viewAlert')}
          </Link>
          <button className="px-4 py-2 bg-black/20 rounded-lg font-semibold hover:bg-black/30 transition-colors">
            {t('blockPermanently')}
          </button>
        </div>
      </div>
    );
  }

  if (pendingAlertCount > 0) {
    return (
      <div className="bg-[#F4A261] text-white px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Clock className="w-6 h-6" />
          <p className="font-bold">
            {pendingAlertCount} {t('pendingAlerts').toLowerCase()} · {t('decisionRequired')}
          </p>
        </div>
        <Link to="/history?filter=pending" className="px-4 py-2 bg-white text-[#F4A261] rounded-lg font-semibold hover:bg-gray-100 transition-colors">
          {t('respondNow')}
        </Link>
      </div>
    );
  }

  if (certExpiringSoon && !certExpired) {
    return (
      <div className="bg-[#F4A261] text-white px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <AlertTriangle className="w-6 h-6" />
          <p className="font-bold">{t('certificateExpiring', { days: certDaysRemaining })}</p>
        </div>
        <Link to="/settings#ssl" className="px-4 py-2 bg-white text-[#F4A261] rounded-lg font-semibold hover:bg-gray-100 transition-colors">
          {t('renewNow')}
        </Link>
      </div>
    );
  }

  if (certExpired || !securityStatus.vpnActive) {
    return (
      <div className="bg-[#E63946] text-white px-4 py-3 flex items-center justify-between animate-pulse">
        <div className="flex items-center gap-3">
          <AlertTriangle className="w-6 h-6" />
          <div>
            <p className="font-bold">{t('protectionDisabled')} — {certExpired ? 'SSL Certificate expired' : 'VPN inactive'}</p>
            <p className="text-sm opacity-90">{certExpired ? 'Install a new certificate' : t('reactivateVpn')}</p>
          </div>
        </div>
        <Link to="/settings#security" className="px-4 py-2 bg-white text-[#E63946] rounded-lg font-semibold hover:bg-gray-100 transition-colors">
          {t('respondNow')}
        </Link>
      </div>
    );
  }

  // All secure - green banner
  return (
    <div className="bg-[#2DC653] text-white px-4 py-2.5 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <Shield className="w-6 h-6" />
        <div className="flex items-center gap-4">
          <p className="font-bold">{t('guardianActive')} — {t('allSystemsSecure')}</p>
          <div className="flex items-center gap-2 text-sm">
            <span>{t('vpnActive')} ✓</span>
            <span className="text-white/40">|</span>
            <span>{t('sslActive')} ✓</span>
            <span className="text-white/40">|</span>
            <span>{t('aiActive')} ✓</span>
            <span className="text-white/40">|</span>
            <span>{t('behavioralActive')} ✓</span>
          </div>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <div className="text-sm">
          {t('vpnUptime')}: <span className="font-bold">{securityStatus.vpnUptime}%</span>
        </div>
      </div>
    </div>
  );
}