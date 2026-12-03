import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Shield, Wifi, Lock, Brain, Eye, CheckCircle, AlertTriangle, ArrowDown, FileText, Activity } from 'lucide-react';
import { useSecurity } from '../contexts/SecurityContext';

export default function SecurityStatusPage() {
  const { t } = useTranslation();
  const { securityStatus } = useSecurity();
  const [showAllLogs, setShowAllLogs] = useState(false);

  const certDaysRemaining = Math.ceil(
    (new Date(securityStatus.sslCertExpiry).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
  );

  const securityLayers = [
    {
      id: 'vpn',
      icon: Wifi,
      title: t('layer1Vpn'),
      status: securityStatus.vpnActive ? 'active' : 'inactive',
      details: [
        { label: t('trafficIntercepted'), value: `${securityStatus.vpnPacketsPerMin.toLocaleString()} ${t('packets')}` },
        { label: t('uptime'), value: `${securityStatus.vpnUptime}%` },
      ],
      notes: [t('trafficBeforeScreen'), t('noExternalServer')]
    },
    {
      id: 'ssl',
      icon: Lock,
      title: t('layer2Ssl'),
      status: securityStatus.sslCertStatus,
      details: [
        { label: t('issuer'), value: 'GUARDIAN Security CA' },
        { label: t('installed'), value: 'April 10, 2026' },
        { label: t('encryption'), value: 'RSA 2048-bit' },
        { label: t('expires'), value: `April 10, 2027 (${certDaysRemaining} ${t('days')})` }
      ],
      notes: [t('httpsTrafficDecrypted')]
    },
    {
      id: 'ai',
      icon: Brain,
      title: t('layer3Ai'),
      status: securityStatus.aiModelStatus,
      details: [
        { label: t('model'), value: securityStatus.aiModelVersion },
        { label: t('latency'), value: `${t('avg')} ${securityStatus.aiLatency}ms` },
        { label: t('todaysAnalyses'), value: securityStatus.aiAnalysesToday.toLocaleString() }
      ],
      notes: []
    },
    {
      id: 'behavioral',
      icon: Eye,
      title: t('layer4Behavioral'),
      status: securityStatus.behavioralActive ? 'active' : 'inactive',
      details: [
        { label: 'Kemi-Phone', value: `${t('childDetected')} (89%)` },
        { label: 'Junior-Tablet', value: `${t('parentDetected')} (94%)` },
        { label: t('method'), value: t('touchPressureTyping') }
      ],
      notes: []
    }
  ];

  const decisionStats = {
    blocked: 7,
    allowed: 8425,
    pending: 1,
    threshold: 85
  };

  const metrics = [
    { label: t('vpnUptime'), value: `${securityStatus.vpnUptime}%`, icon: Activity },
    { label: t('vpnLatencyAdded'), value: '4.7ms', icon: Wifi },
    { label: t('falsePositiveRate'), value: '2.3%', icon: AlertTriangle },
    { label: t('dataSentToServers'), value: '0 bytes biometric', icon: Shield },
    { label: t('certificateValidity'), value: `${certDaysRemaining} ${t('daysRemaining')}`, icon: Lock },
    { label: t('lastSecurityAudit'), value: 'Today, 14:00', icon: CheckCircle }
  ];

  const auditLogs = [
    { time: '14:32', event: `${t('blocked')} — TikTok — Kemi-Phone`, severity: 'warning' },
    { time: '14:15', event: `${t('blocked')} — Facebook — Kemi-Phone`, severity: 'warning' },
    { time: '13:50', event: `Pending alert created — Chrome — Kemi-Phone`, severity: 'info' },
    { time: '12:00', event: 'VPN reconnected after network change', severity: 'info' },
    { time: '10:30', event: `Parent authenticated — hand scan — 96%`, severity: 'success' },
    { time: '09:15', event: `Child profile auto-activated — Kemi-Phone`, severity: 'info' },
    { time: '08:00', event: 'Daily security check passed — all systems OK', severity: 'success' },
    { time: '07:45', event: 'Device online — Junior-Tablet', severity: 'info' }
  ];

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
          <Shield className="w-6 h-6 text-[#378ADD]" />
          {t('securityArchitecture')}
        </h2>

        {/* Architecture Diagram */}
        <div className="space-y-4">
          {/* Top layer - Applications */}
          <div className="p-4 rounded-lg bg-gray-50 border border-gray-200 text-center">
            <p className="text-sm font-medium text-gray-600 mb-2">{t('allApplications')}:</p>
            <div className="flex flex-wrap justify-center gap-2">
              {['TikTok', 'Facebook', 'Chrome', 'WhatsApp'].map(app => (
                <span key={app} className="px-3 py-1 bg-gray-200 text-gray-700 rounded-full text-sm">
                  {app}
                </span>
              ))}
            </div>
          </div>

          {/* Animated Arrow */}
          <div className="flex justify-center animate-bounce">
            <ArrowDown className="w-8 h-8 text-[#378ADD]" />
          </div>

          {/* Security Layers */}
          {securityLayers.map((layer, index) => (
            <div key={layer.id}>
              <div className={`p-4 rounded-lg border-2 ${
                layer.status === 'active' || layer.status === 'valid'
                  ? 'border-[#2DC653] bg-[#2DC653]/5'
                  : layer.status === 'expired' || layer.status === 'inactive'
                  ? 'border-[#E63946] bg-[#E63946]/5'
                  : 'border-[#F4A261] bg-[#F4A261]/5'
              }`}>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <layer.icon className={`w-5 h-5 ${
                      layer.status === 'active' || layer.status === 'valid'
                        ? 'text-[#2DC653]'
                        : layer.status === 'expired' || layer.status === 'inactive'
                        ? 'text-[#E63946]'
                        : 'text-[#F4A261]'
                    }`} />
                    <h3 className="font-bold text-gray-900 text-sm md:text-base">{layer.title}</h3>
                  </div>
                  <span className={`px-2 py-1 text-xs font-bold rounded flex items-center gap-1 ${
                    layer.status === 'active' || layer.status === 'valid'
                      ? 'bg-[#2DC653] text-white'
                      : layer.status === 'expired' || layer.status === 'inactive'
                      ? 'bg-[#E63946] text-white'
                      : 'bg-[#F4A261] text-white'
                  }`}>
                    <span className={`w-2 h-2 rounded-full ${
                      layer.status === 'active' || layer.status === 'valid'
                        ? 'bg-white'
                        : layer.status === 'expired' || layer.status === 'inactive'
                        ? 'bg-white animate-pulse'
                        : 'bg-white'
                    }`} />
                    {(layer.status || '').toUpperCase()}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-1">
                  {layer.details.map((detail, i) => (
                    <div key={i} className="flex justify-between text-sm">
                      <span className="text-gray-600">{detail.label}:</span>
                      <span className="font-medium text-gray-900">{detail.value}</span>
                    </div>
                  ))}
                </div>

                {layer.notes.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-gray-200">
                    {layer.notes.map((note, i) => (
                      <p key={i} className="text-xs text-gray-500">{note}</p>
                    ))}
                  </div>
                )}
              </div>

              {/* Arrow between layers */}
              {index < securityLayers.length - 1 && (
                <div className="flex justify-center my-2">
                  <ArrowDown className="w-6 h-6 text-gray-400" />
                </div>
              )}
            </div>
          ))}

          {/* Decision Engine */}
          <div className="p-4 rounded-lg bg-[#378ADD]/10 border-2 border-[#378ADD]">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold text-gray-900 flex items-center gap-2">
                <Shield className="w-5 h-5 text-[#378ADD]" />
                {t('decisionEngine')}
              </h3>
            </div>
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <p className="text-2xl font-bold text-[#E63946]">{decisionStats.blocked}</p>
                <p className="text-sm text-gray-600">{t('blocked')}</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-[#2DC653]">{decisionStats.allowed}</p>
                <p className="text-sm text-gray-600">{t('allowed')}</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-[#F4A261]">{decisionStats.pending}</p>
                <p className="text-sm text-gray-600">{t('pendingStatus')}</p>
              </div>
            </div>
            <p className="text-center text-sm text-gray-600 mt-3">
              {t('blockThreshold')}: <span className="font-bold text-[#378ADD]">{decisionStats.threshold}%</span> ({t('configurable')})
            </p>
          </div>
        </div>
      </div>

      {/* Security Metrics Panel */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
          <Activity className="w-5 h-5 text-[#378ADD]" />
          {t('securityMetrics')}
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {metrics.map((metric, index) => (
            <div key={index} className="p-3 rounded-lg bg-gray-50 border border-gray-200">
              <metric.icon className="w-4 h-4 text-[#378ADD] mb-1" />
              <p className="text-xs text-gray-600">{metric.label}</p>
              <p className="text-sm font-bold text-gray-900">{metric.value}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Audit Log */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
            <FileText className="w-5 h-5 text-[#378ADD]" />
            {t('auditLog')} ({t('lastEvents', { count: showAllLogs ? 20 : 8 })})
          </h3>
          <button
            onClick={() => setShowAllLogs(!showAllLogs)}
            className="text-sm text-[#378ADD] hover:underline font-medium"
          >
            {showAllLogs ? 'Show less' : 'Show all'}
          </button>
        </div>

        <div className="space-y-2">
          {auditLogs.slice(0, showAllLogs ? 20 : 8).map((log, index) => (
            <div
              key={index}
              className={`flex items-start gap-3 p-3 rounded-lg ${
                log.severity === 'warning' ? 'bg-[#F4A261]/10 border-l-4 border-[#F4A261]' :
                log.severity === 'success' ? 'bg-[#2DC653]/10 border-l-4 border-[#2DC653]' :
                'bg-gray-50'
              }`}
            >
              <span className="text-sm text-gray-600 w-16 font-mono">{log.time}</span>
              <span className="text-sm text-gray-900">{log.event}</span>
            </div>
          ))}
        </div>

        <button className="mt-4 w-full py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold rounded-lg transition-colors flex items-center justify-center gap-2">
          <FileText className="w-4 h-4" />
          {t('exportPdf')}
        </button>
      </div>
    </div>
  );
}