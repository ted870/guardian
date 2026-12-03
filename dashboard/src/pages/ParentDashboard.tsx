import { useTranslation } from 'react-i18next';
import { Shield, Smartphone, Bell, Calendar, AlertTriangle, CheckCircle, Activity, Wifi, Lock, Brain, Eye, BarChart3, ChevronDown, ChevronUp } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useSecurity } from '../contexts/SecurityContext';

export default function ParentDashboard() {
  const { t } = useTranslation();
  const { securityStatus } = useSecurity();
  const [securityExpanded, setSecurityExpanded] = useState(true);

  // Mock data for demo
  const blockedToday = 7;
  const blockedYesterday = 4;
  const devices = [
    { name: 'Kemi-Phone', status: 'online', child: 'Kemi' },
    { name: 'Junior-Tablet', status: 'online', child: 'Junior' }
  ];

  const behavioralDetections = [
    {
      device: 'Kemi-Phone',
      detection: 'child',
      confidence: 89,
      method: 'Touch pressure + typing speed',
      lastCheck: 30
    },
    {
      device: 'Junior-Tablet',
      detection: 'parent',
      confidence: 94,
      method: 'Hand scan recognized',
      lastCheck: 45
    }
  ];

  const recentActivity = [
    { time: '14:32', device: 'Kemi-Phone', app: 'TikTok', type: 'Violence', decision: 'blocked' },
    { time: '14:28', device: 'Junior-Tablet', app: 'YouTube', type: 'Safe', decision: 'allowed' },
    { time: '14:15', device: 'Kemi-Phone', app: 'Facebook', type: 'Adult', decision: 'blocked' },
    { time: '13:50', device: 'Kemi-Phone', app: 'Chrome', type: 'Suspicious URL', decision: 'pending' },
  ];

  const certDaysRemaining = Math.ceil(
    (new Date(securityStatus.sslCertExpiry).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
  );

  return (
    <div className="space-y-6">
      {/* 4 Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Content Blocked Today */}
        <div className="bg-white rounded-xl shadow-sm p-4 border border-gray-100">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-gray-600">{t('contentBlockedToday')}</p>
              <p className={`text-3xl font-bold mt-1 ${blockedToday > 0 ? 'text-[#E63946]' : 'text-gray-900'}`}>
                {blockedToday}
              </p>
              <p className={`text-sm mt-1 ${blockedToday > blockedYesterday ? 'text-[#E63946]' : 'text-gray-500'}`}>
                +{blockedToday - blockedYesterday} {t('sinceYesterday')}
              </p>
            </div>
            <div className={`p-3 rounded-lg ${blockedToday > 0 ? 'bg-[#E63946]/10' : 'bg-gray-100'}`}>
              <Shield className={`w-6 h-6 ${blockedToday > 0 ? 'text-[#E63946]' : 'text-gray-400'}`} />
            </div>
          </div>
        </div>

        {/* Protected Devices */}
        <div className="bg-white rounded-xl shadow-sm p-4 border border-gray-100">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-gray-600">{t('protectedDevices')}</p>
              <p className="text-3xl font-bold mt-1 text-gray-900">2/2</p>
              <p className="text-sm mt-1 text-gray-500">Kemi · Junior — {t('allSecure')}</p>
            </div>
            <div className="p-3 rounded-lg bg-[#2DC653]/10">
              <Smartphone className="w-6 h-6 text-[#2DC653]" />
            </div>
          </div>
        </div>

        {/* Pending Alerts */}
        <div className="bg-white rounded-xl shadow-sm p-4 border border-gray-100 cursor-pointer hover:shadow-md transition-shadow">
          <Link to="/history?filter=pending">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-gray-600">{t('pendingAlerts')}</p>
                <p className="text-3xl font-bold mt-1 text-[#F4A261]">1</p>
                <p className="text-sm mt-1 text-[#F4A261]">{t('decisionRequired')}</p>
              </div>
              <div className="p-3 rounded-lg bg-[#F4A261]/10">
                <Bell className="w-6 h-6 text-[#F4A261]" />
              </div>
            </div>
          </Link>
        </div>

        {/* Subscription Days Left */}
        <div className="bg-white rounded-xl shadow-sm p-4 border border-gray-100">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-gray-600">{t('subscriptionDaysLeft')}</p>
              <p className="text-3xl font-bold mt-1 text-gray-900">23</p>
              <p className="text-sm mt-1 text-gray-500">Renew May 31</p>
            </div>
            <div className="p-3 rounded-lg bg-[#378ADD]/10">
              <Calendar className="w-6 h-6 text-[#378ADD]" />
            </div>
          </div>
        </div>
      </div>

      {/* Security Health Panel */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <button
          onClick={() => setSecurityExpanded(!securityExpanded)}
          className="w-full px-4 py-4 flex items-center justify-between bg-gray-50 hover:bg-gray-100 transition-colors"
        >
          <div className="flex items-center gap-3">
            <Activity className="w-5 h-5 text-[#378ADD]" />
            <h3 className="font-bold text-gray-900">{t('securitySystemsStatus')}</h3>
          </div>
          {securityExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
        </button>

        {securityExpanded && (
          <div className="p-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* VPN Tunnel */}
            <div className="p-4 rounded-lg border border-gray-200 bg-gray-50">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className={`w-3 h-3 rounded-full ${securityStatus.vpnActive ? 'bg-[#2DC653]' : 'bg-[#E63946]'} animate-pulse`} />
                  <p className="font-semibold text-gray-900">VPN Tunnel</p>
                </div>
                <span className={`text-xs font-medium px-2 py-1 rounded ${securityStatus.vpnActive ? 'bg-[#2DC653]/10 text-[#2DC653]' : 'bg-[#E63946]/10 text-[#E63946]'}`}>
                  {securityStatus.vpnActive ? 'ACTIVE' : 'INACTIVE'}
                </span>
              </div>
              <p className="text-sm text-gray-600">{t('trafficIntercepted')}: {securityStatus.vpnPacketsPerMin.toLocaleString()} {t('packets')}</p>
              <p className="text-sm text-gray-500 mt-1">{t('uptime')}: {securityStatus.vpnUptime}% — {t('last30Days')}</p>
            </div>

            {/* SSL Certificate */}
            <div className="p-4 rounded-lg border border-gray-200 bg-gray-50">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Lock className="w-4 h-4 text-[#378ADD]" />
                  <p className="font-semibold text-gray-900">SSL Certificate</p>
                </div>
                <span className={`text-xs font-medium px-2 py-1 rounded ${
                  securityStatus.sslCertStatus === 'valid' ? 'bg-[#2DC653]/10 text-[#2DC653]' :
                  securityStatus.sslCertStatus === 'expired' ? 'bg-[#E63946]/10 text-[#E63946]' :
                  'bg-[#F4A261]/10 text-[#F4A261]'
                }`}>
                  {securityStatus.sslCertStatus.toUpperCase()}
                </span>
              </div>
              <p className="text-sm text-gray-600">Installed April 10, 2026</p>
              <p className="text-sm text-gray-500 mt-1">{t('expires')} April 10, 2027 ({certDaysRemaining} {t('days')})</p>
            </div>

            {/* AI Classification */}
            <div className="p-4 rounded-lg border border-gray-200 bg-gray-50">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Brain className="w-4 h-4 text-[#534AB7]" />
                  <p className="font-semibold text-gray-900">{t('aiClassification')}</p>
                </div>
                <span className={`text-xs font-medium px-2 py-1 rounded ${securityStatus.aiModelStatus === 'active' ? 'bg-[#2DC653]/10 text-[#2DC653]' : 'bg-[#E63946]/10 text-[#E63946]'}`}>
                  {securityStatus.aiModelStatus.toUpperCase()}
                </span>
              </div>
              <p className="text-sm text-gray-600">{t('model')}: {securityStatus.aiModelVersion}</p>
              <p className="text-sm text-gray-500 mt-1">{t('latency')}: {t('avg')} {securityStatus.aiLatency}ms — {t('wellWithinTarget')}</p>
            </div>

            {/* Behavioral Detection */}
            <div className="p-4 rounded-lg border border-gray-200 bg-gray-50">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Eye className="w-4 h-4 text-[#534AB7]" />
                  <p className="font-semibold text-gray-900">{t('behavioralDetectionTitle')}</p>
                </div>
                <span className={`text-xs font-medium px-2 py-1 rounded ${securityStatus.behavioralActive ? 'bg-[#2DC653]/10 text-[#2DC653]' : 'bg-[#E63946]/10 text-[#E63946]'}`}>
                  {securityStatus.behavioralActive ? 'ACTIVE' : 'INACTIVE'}
                </span>
              </div>
              <p className="text-sm text-gray-600">Kemi-Phone: Child (89%)</p>
              <p className="text-sm text-gray-500 mt-1">Junior-Tablet: Parent (94%)</p>
            </div>

            {/* Encryption */}
            <div className="p-4 rounded-lg border border-gray-200 bg-gray-50">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Lock className="w-4 h-4 text-[#378ADD]" />
                  <p className="font-semibold text-gray-900">{t('encryption')}</p>
                </div>
                <span className="text-xs font-medium px-2 py-1 rounded bg-[#2DC653]/10 text-[#2DC653]">
                  {t('encryptionEnabled')}
                </span>
              </div>
              <p className="text-sm text-gray-600">RSA 2048-bit</p>
              <p className="text-sm text-gray-500 mt-1">{t('allLocalDataEncrypted')}</p>
            </div>

            {/* Privacy */}
            <div className="p-4 rounded-lg border border-gray-200 bg-gray-50">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Shield className="w-4 h-4 text-[#2DC653]" />
                  <p className="font-semibold text-gray-900">{t('privacy')}</p>
                </div>
                <span className="text-xs font-medium px-2 py-1 rounded bg-[#2DC653]/10 text-[#2DC653]">
                  {t('compliant')}
                </span>
              </div>
              <p className="text-sm text-gray-600">0 {t('bytesSentToServers')}</p>
              <p className="text-sm text-gray-500 mt-1">{t('onDeviceBadge')}</p>
            </div>
          </div>
        )}
      </div>

      {/* Behavioral Detection Widget */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
        <div className="flex items-center gap-2 mb-4">
          <Eye className="w-5 h-5 text-[#534AB7]" />
          <h3 className="font-bold text-gray-900">{t('whoIsHolding')}</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {behavioralDetections.map((detection, index) => (
            <div key={index} className="p-4 rounded-lg border border-gray-200 bg-gray-50">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <p className="font-semibold text-gray-900">{detection.device}</p>
                  <p className="text-sm text-gray-600">{t('method')}: {detection.method}</p>
                </div>
                <div className={`px-3 py-1 rounded-lg font-bold ${detection.detection === 'child' ? 'bg-[#E63946] text-white' : 'bg-[#2DC653] text-white'}`}>
                  {detection.detection === 'child' ? 'CHILD DETECTED' : 'PARENT DETECTED'}
                </div>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-600">{t('confidence')}:</span>
                  <div className="flex items-center gap-1">
                    <div className="w-24 h-2 bg-gray-300 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#534AB7] rounded-full"
                        style={{ width: `${detection.confidence}%` }}
                      />
                    </div>
                    <span className="text-sm font-bold text-gray-900">{detection.confidence}%</span>
                  </div>
                </div>
                <span className="text-sm text-gray-500">{detection.lastCheck} {t('secondsAgo')}</span>
              </div>
              <p className={`text-sm mt-2 ${detection.detection === 'child' ? 'text-[#E63946]' : 'text-gray-600'}`}>
                {detection.detection === 'child' ? t('enhancedProtection') : t('normalAccess')}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Active Alerts Panel */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-[#E63946]" />
            <h3 className="font-bold text-gray-900">{t('activeAlerts')}</h3>
          </div>
          <span className="px-2 py-1 bg-[#E63946]/10 text-[#E63946] text-sm font-medium rounded">1 Active</span>
        </div>

        <div className="p-4 rounded-lg border-2 border-[#E63946] bg-[#E63946]/5">
          <div className="flex items-start gap-3 mb-3">
            <div className="p-2 bg-[#E63946] rounded-lg">
              <AlertTriangle className="w-5 h-5 text-white" />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <span className="px-2 py-0.5 bg-[#E63946] text-white text-xs font-bold rounded">{t('violence').toUpperCase()}</span>
                <span className="text-sm font-bold text-gray-900">94% {t('confidence')}</span>
                <span className="px-2 py-0.5 bg-[#E63946] text-white text-xs font-bold rounded">{t('highRisk')}</span>
              </div>
              <p className="text-sm text-gray-700">Kemi-Phone · 3 minutes ago · TikTok</p>
            </div>
          </div>

          <div className="space-y-2 mb-4">
            <div className="flex items-center gap-2 text-sm">
              <CheckCircle className="w-4 h-4 text-[#2DC653]" />
              <span className="text-gray-600">{t('urlCheck')}: {t('domainNotBlacklisted')}</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <AlertTriangle className="w-4 h-4 text-[#F4A261]" />
              <span className="text-gray-600">{t('textAnalysis')}: {t('violentTermsDetected')} — 91%</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <AlertTriangle className="w-4 h-4 text-[#E63946]" />
              <span className="text-gray-600">{t('imageAnalysis')}: {t('visualViolence')} — 94%</span>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button className="flex-1 sm:flex-none px-4 py-2 bg-[#2DC653] hover:bg-[#2DC653]/90 text-white rounded-lg font-semibold transition-colors">
              <CheckCircle className="w-4 h-4 inline mr-2" />
              {t('approveThisOnce')}
            </button>
            <button className="flex-1 sm:flex-none px-4 py-2 bg-[#E63946] hover:bg-[#E63946]/90 text-white rounded-lg font-semibold transition-colors">
              <Shield className="w-4 h-4 inline mr-2" />
              {t('blockPermanentlyFor', { app: 'TikTok' })}
            </button>
            <Link to="/alert/1" className="px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-lg font-semibold transition-colors">
              {t('viewFullDetails')}
            </Link>
          </div>
        </div>
      </div>

      {/* Recent Activity Feed */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
        <div className="flex items-center gap-2 mb-4">
          <BarChart3 className="w-5 h-5 text-[#378ADD]" />
          <h3 className="font-bold text-gray-900">{t('recentActivity')}</h3>
        </div>

        <div className="space-y-2">
          {recentActivity.map((activity, index) => (
            <div key={index} className={`flex items-center justify-between p-3 rounded-lg ${
              activity.decision === 'blocked' ? 'bg-[#E63946]/5 border-l-4 border-[#E63946]' :
              activity.decision === 'pending' ? 'bg-[#F4A261]/5 border-l-4 border-[#F4A261]' :
              'bg-[#2DC653]/5 border-l-4 border-[#2DC653]'
            }`}>
              <div className="flex items-center gap-3">
                <span className="text-sm text-gray-600 w-12">{activity.time}</span>
                <span className="font-medium text-gray-900">{activity.device}</span>
                <span className="text-gray-600">·</span>
                <span className="text-sm">{activity.app}</span>
                <span className="text-gray-600">·</span>
                <span className="text-sm font-medium">{activity.type}</span>
              </div>
              <span className={`px-2 py-1 text-xs font-bold rounded ${
                activity.decision === 'blocked' ? 'bg-[#E63946] text-white' :
                activity.decision === 'pending' ? 'bg-[#F4A261] text-white' :
                'bg-[#2DC653] text-white'
              }`}>
                {t(activity.decision).toUpperCase()}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}