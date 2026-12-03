import { useTranslation } from 'react-i18next';
import { useParams, Link } from 'react-router-dom';
import { AlertTriangle, Shield, CheckCircle, XCircle, Settings, HelpCircle, AlertOctagon, ExternalLink, Activity, Wifi, Lock, Brain, Eye, Hand, Clock } from 'lucide-react';
import { useSecurity } from '../contexts/SecurityContext';

export default function AlertDetailPage() {
  const { t } = useTranslation();
  const { id } = useParams();
  const { securityStatus } = useSecurity();

  // Mock alert data
  const alert = {
    id: id || '1',
    childName: 'Kemi',
    deviceName: 'Kemi-Phone',
    app: 'TikTok',
    time: 'Today at 14:32',
    minutesAgo: 3,
    contentType: 'Violence',
    urlHash: 'tiktok.com/video/[blocked]',
    severity: 'high',
    aiScores: {
      text: 91,
      image: 94,
      combined: 94
    },
    behavioralScore: 89,
    behavioralMethod: 'Touch pressure + typing speed',
    handScanTriggered: false
  };

  const patternAlerts = [
    { time: 'Yesterday 15:20', app: 'TikTok', type: 'Violence' },
    { time: 'Monday 11:45', app: 'TikTok', type: 'Violence' },
    { time: 'Last week', app: 'TikTok', type: 'Adult' }
  ];

  return (
    <div className="space-y-6">
      {/* Red Security Alert Header */}
      <div className="bg-[#E63946] text-white rounded-xl p-6 shadow-lg">
        <div className="flex items-start gap-4">
          <AlertOctagon className="w-12 h-12 flex-shrink-0" />
          <div>
            <h1 className="text-2xl font-bold mb-1">{t('securityAlert')} — {t('guardian')}</h1>
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm opacity-90">
              <span>{t('child')}: <strong>{alert.childName}</strong></span>
              <span>{t('device')}: <strong>{alert.deviceName}</strong></span>
              <span>{t('time')}: <strong>{alert.time}</strong> ({alert.minutesAgo} {t('minutes')} ago)</span>
            </div>
          </div>
          <span className="ml-auto px-3 py-1 bg-white/20 rounded font-bold text-sm">
            {t('highRisk')}
          </span>
        </div>
      </div>

      {/* Detection Breakdown Card */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
          <Activity className="w-5 h-5 text-[#378ADD]" />
          {t('detectionBreakdown')}
        </h2>

        <div className="space-y-4">
          {/* Content Type and App */}
          <div className="flex items-center gap-4 mb-4">
            <div className="flex items-center gap-2">
              <span className="px-3 py-1.5 bg-[#E63946] text-white font-bold rounded-lg text-sm">
                {alert.contentType.toUpperCase()}
              </span>
              <span className="text-gray-700 font-medium">{t('contentType')}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="p-2 bg-gray-100 rounded-lg">
                <ExternalLink className="w-5 h-5 text-gray-600" />
              </span>
              <span className="text-gray-700 font-medium">{t('app')}: <strong>{alert.app}</strong></span>
            </div>
          </div>

          {/* URL Hash */}
          <div className="p-3 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-600">{t('urlHash')}:</p>
            <p className="text-sm font-mono text-gray-900">{alert.urlHash}</p>
          </div>

          {/* Security Layer Analysis */}
          <div className="space-y-3 mt-6">
            <h3 className="font-semibold text-gray-900">{t('securityLayerAnalysis')}:</h3>

            {/* Layer 1: VPN */}
            <div className="p-3 rounded-lg border border-gray-200 bg-gray-50">
              <div className="flex items-center gap-2">
                <Wifi className="w-4 h-4 text-[#2DC653]" />
                <span className="font-medium text-gray-900">{t('layer1Vpn')}</span>
                <CheckCircle className="w-4 h-4 text-[#2DC653] ml-auto" />
              </div>
              <p className="text-sm text-gray-600 mt-1">{t('layer1VpnStatus')}</p>
            </div>

            {/* Layer 2: SSL */}
            <div className="p-3 rounded-lg border border-gray-200 bg-gray-50">
              <div className="flex items-center gap-2">
                <Lock className="w-4 h-4 text-[#2DC653]" />
                <span className="font-medium text-gray-900">{t('layer2Ssl')}</span>
                <CheckCircle className="w-4 h-4 text-[#2DC653] ml-auto" />
              </div>
              <p className="text-sm text-gray-600 mt-1">{t('layer2SslStatus')}</p>
            </div>

            {/* Layer 3: AI */}
            <div className="p-3 rounded-lg border-2 border-[#E63946] bg-[#E63946]/5">
              <div className="flex items-center gap-2 mb-2">
                <Brain className="w-4 h-4 text-[#534AB7]" />
                <span className="font-medium text-gray-900">{t('layer3AiStatus')}</span>
                <span className="ml-auto px-2 py-1 bg-[#E63946] text-white text-xs font-bold rounded">AUTO-BLOCKED</span>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">{t('urlBlacklist')}:</span>
                  <div className="flex items-center gap-1">
                    <CheckCircle className="w-3.5 h-3.5 text-[#2DC653]" />
                    <span className="text-gray-700">{t('notOnBlacklist')}</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">{t('textAnalysis')}:</span>
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="w-3.5 h-3.5 text-[#F4A261]" />
                    <span className="text-[#E63946] font-medium">{t('violentTermsDetected')} — {alert.aiScores.text}%</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">{t('imageAnalysis')}:</span>
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="w-3.5 h-3.5 text-[#E63946]" />
                    <span className="text-[#E63946] font-medium">{t('visualViolence')} — {alert.aiScores.image}%</span>
                  </div>
                </div>
                <div className="pt-2 border-t border-gray-200 flex items-center justify-between">
                  <span className="text-gray-700 font-medium">{t('combinedScore')}:</span>
                  <span className="font-bold text-[#E63946]">{alert.aiScores.combined}% — {t('exceedsThreshold', { threshold: securityStatus.securityScore >= 90 ? 85 : securityStatus.securityScore })}</span>
                </div>
              </div>
            </div>

            {/* Layer 4: Behavioral */}
            <div className="p-3 rounded-lg border border-gray-200 bg-gray-50">
              <div className="flex items-center gap-2">
                <Eye className="w-4 h-4 text-[#534AB7]" />
                <span className="font-medium text-gray-900">{t('layer4BehavioralStatus')}</span>
              </div>
              <div className="mt-2 space-y-1 text-sm">
                <p className="text-gray-700">{t('childDetected')} on this {t('device').toLowerCase()}</p>
                <p className="text-gray-600">{t('method')}: {alert.behavioralMethod}</p>
                <p className="text-gray-600">{t('confidence')}: <span className="font-bold text-gray-900">{alert.behavioralScore}%</span></p>
                <p className="text-[#E63946] font-medium">{t('maximumProtection')}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Hand Scan Verification */}
      {alert.handScanTriggered && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
            <Hand className="w-5 h-5 text-[#534AB7]" />
            {t('parentHandScanRequired')}
          </h2>
          <div className="relative w-full aspect-video bg-gray-900 rounded-xl overflow-hidden border-4 border-[#2DC653] mb-4">
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-48 h-48 border-4 border-[#2DC653] rounded-lg animate-pulse opacity-50" />
            </div>
          </div>
          <button className="w-full py-3 bg-[#534AB7] hover:bg-[#534AB7]/90 text-white font-semibold rounded-lg mb-2 transition-colors">
            {t('scanToApprove')}
          </button>
          <button className="w-full py-2 text-gray-600 hover:text-gray-900 font-medium transition-colors">
            {t('enterPinInstead')}
          </button>
          <p className="text-sm text-gray-500 text-center mt-2">{t('reauthRequired')}</p>
        </div>
      )}

      {/* Action Buttons */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 space-y-3">
        <button className="w-full py-4 bg-[#2DC653] hover:bg-[#2DC653]/90 text-white font-bold rounded-lg transition-colors flex items-center justify-center gap-2">
          <CheckCircle className="w-5 h-5" />
          {t('approveThisOnce')}
        </button>
        <p className="text-center text-sm text-gray-500">{t('contentAccessibleSession')}</p>

        <button className="w-full py-4 bg-[#E63946] hover:bg-[#E63946]/90 text-white font-bold rounded-lg transition-colors flex items-center justify-center gap-2">
          <XCircle className="w-5 h-5" />
          {t('blockPermanentlyFor', { app: alert.app })}
        </button>
        <p className="text-center text-sm text-gray-500">{t('allFutureBlocked', { type: alert.contentType.toLowerCase(), app: alert.app })}</p>

        <div className="flex gap-3 pt-3 border-t border-gray-200 mt-4">
          <Link
            to={`/child/${alert.childName}`}
            className="flex-1 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium rounded-lg transition-colors flex items-center justify-center gap-2"
          >
            <Settings className="w-4 h-4" />
            {t('adjustFilterSettings', { name: alert.childName })}
          </Link>
          <button className="flex-1 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium rounded-lg transition-colors flex items-center justify-center gap-2">
            <HelpCircle className="w-4 h-4" />
            {t('contactSupport')}
          </button>
        </div>
      </div>

      {/* Pattern Analysis */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
          <Clock className="w-5 h-5 text-[#F4A261]" />
          {t('patternAnalysis')}
        </h2>

        <div className="space-y-3">
          <p className="text-gray-700">
            <span className="font-bold text-[#F4A261]">3rd</span> {t('alertWeek', { count: 3, ordinal: 'rd', app: alert.app })}
          </p>
          <p className="text-sm text-gray-600">{t('patternDetected')}</p>

          <div className="flex items-center gap-3 pt-2">
            <span className="text-gray-700 font-medium">{t('riskLevel')}:</span>
            <span className="px-3 py-1 bg-[#F4A261]/20 text-[#F4A261] font-bold rounded text-sm">
              {t('mediumHigh')}
            </span>
          </div>

          <div className="mt-4 p-4 bg-[#F4A261]/10 rounded-lg border border-[#F4A261]">
            <p className="text-sm text-gray-700">
              <strong>{t('suggestion')}:</strong> {t('considerRestricting', { app: alert.app, name: alert.childName })}
            </p>
            <div className="flex gap-2 mt-3">
              <button className="px-4 py-2 bg-[#F4A261] hover:bg-[#F4A261]/90 text-white font-semibold rounded-lg transition-colors">
                {t('restrict')} {alert.app}
              </button>
              <button className="px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-700 font-semibold rounded-lg transition-colors">
                {t('dismiss')}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Similar Past Alerts */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h2 className="text-lg font-bold text-gray-900 mb-4">{t('similarPastAlerts')}</h2>
        <div className="space-y-2">
          {patternAlerts.map((pastAlert, index) => (
            <div key={index} className="flex items-center justify-between p-3 rounded-lg bg-gray-50 border-l-4 border-[#E63946]">
              <div className="flex items-center gap-3">
                <span className="text-sm text-gray-600">{pastAlert.time}</span>
                <span className="text-gray-700 font-medium">{pastAlert.app}</span>
                <span className="px-2 py-0.5 bg-[#E63946] text-white text-xs font-bold rounded">{pastAlert.type}</span>
              </div>
              <span className="text-sm font-medium text-[#E63946]">{t('blocked').toUpperCase()}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}