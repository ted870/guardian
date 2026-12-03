import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';
import { User, Shield, Lock, Wifi, Brain, Eye, Hand, Smartphone, Plus, Calendar, ChevronRight, CheckCircle, XCircle, AlertTriangle } from 'lucide-react';

export default function ChildProfilePage() {
  const { t } = useTranslation();
  const { id } = useParams();

  // Mock child profile data
  const child = {
    id: id || '1',
    name: 'Kemi',
    age: 13,
    deviceName: 'Kemi-Phone',
    protectionLevel: 'strict' as const,
    securityScore: 94,
    behavioralCalibrated: true,
    handScanRegistered: true,
    vpnThreshold: 85
  };

  const [vpnSettings, setVpnSettings] = useState({
    textAnalysis: true,
    imageAnalysis: true,
    urlBlacklist: true,
    httpsInspection: true,
    realtimeBlocking: true
  });

  const [contentCategories, setContentCategories] = useState({
    violence: true,
    adult: true,
    hateSpeech: true,
    scams: true,
    gambling: false,
    alcohol: false
  });

  const [threshold, setThreshold] = useState(85);
  const [unknownLockEnabled, setUnknownLockEnabled] = useState(true);
  const [handScanEnabled, setHandScanEnabled] = useState(true);

  const appPermissions = [
    { name: 'TikTok', status: 'restricted', note: t('filterActive') },
    { name: 'Facebook', status: 'restricted', note: t('filterActive') },
    { name: 'YouTube', status: 'allowed', note: '' },
    { name: 'Chrome', status: 'restricted', note: t('filterActive') },
    { name: 'WhatsApp', status: 'allowed', note: '' },
    { name: 'Instagram', status: 'blocked', note: t('appBlockedEntirely') },
    { name: 'Snapchat', status: 'blocked', note: t('appBlockedEntirely') }
  ];

  return (
    <div className="space-y-6">
      {/* Profile Header */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#378ADD] to-[#534AB7] flex items-center justify-center text-white text-2xl font-bold">
              {child.name[0]}
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                {child.name}
                <span className="px-2 py-1 bg-gray-100 text-gray-600 text-sm rounded-full">{child.age} {t('age').toLowerCase()}</span>
              </h1>
              <p className="text-gray-600">{t('device')}: {child.deviceName}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className={`px-3 py-1.5 font-bold rounded-lg ${
              child.protectionLevel === 'strict' ? 'bg-[#E63946] text-white' :
              child.protectionLevel === 'moderate' ? 'bg-[#F4A261] text-white' :
              'bg-[#2DC653] text-white'
            }`}>
              {child.protectionLevel.toUpperCase()}
            </span>
            <div className="text-center">
              <div className="w-16 h-16 rounded-full border-4 border-[#2DC653] flex items-center justify-center text-lg font-bold text-[#2DC653]">
                {child.securityScore}
              </div>
              <p className="text-xs text-gray-500 mt-1">{t('securityScore')}</p>
            </div>
          </div>
        </div>
      </div>

      {/* VPN Filtering */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
          <Wifi className="w-5 h-5 text-[#378ADD]" />
          {t('vpnFiltering')}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {Object.entries(vpnSettings).map(([key, value]) => (
            <div key={key} className="flex items-center justify-between p-3 rounded-lg bg-gray-50 border border-gray-200">
              <span className="text-gray-700 capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}</span>
              <button
                onClick={() => setVpnSettings(prev => ({ ...prev, [key]: !value }))}
                className={`w-12 h-7 rounded-full transition-colors ${
                  value ? 'bg-[#2DC653]' : 'bg-gray-300'
                }`}
              >
                <div className={`w-5 h-5 bg-white rounded-full shadow transform transition-transform ${
                  value ? 'translate-x-6' : 'translate-x-1'
                }`} />
              </button>
            </div>
          ))}
        </div>
        <p className="text-sm text-gray-500 mt-2">HTTPS inspection always on for child profiles</p>
      </div>

      {/* Content Categories */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
          <Shield className="w-5 h-5 text-[#E63946]" />
          {t('contentCategories')}
        </h2>
        <div className="space-y-2">
          {Object.entries(contentCategories).map(([key, value]) => (
            <div key={key} className="flex items-center justify-between p-3 rounded-lg bg-gray-50 border border-gray-200">
              <div className="flex items-center gap-3">
                <CheckCircle className={`w-5 h-5 ${value ? 'text-[#2DC653]' : 'text-gray-300'}`} />
                <span className="text-gray-700 capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}</span>
              </div>
              <button
                onClick={() => setContentCategories(prev => ({ ...prev, [key]: !value }))}
                className={`w-12 h-7 rounded-full transition-colors ${
                  value ? 'bg-[#2DC653]' : 'bg-gray-300'
                }`}
              >
                <div className={`w-5 h-5 bg-white rounded-full shadow transform transition-transform ${
                  value ? 'translate-x-6' : 'translate-x-1'
                }`} />
              </button>
            </div>
          ))}
        </div>
        <button className="mt-4 w-full py-2 border-2 border-dashed border-gray-300 text-gray-600 font-medium rounded-lg hover:border-[#378ADD] hover:text-[#378ADD] transition-colors flex items-center justify-center gap-2">
          <Plus className="w-4 h-4" />
          {t('addCustomCategory')}
        </button>
      </div>

      {/* AI Block Threshold */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
          <Brain className="w-5 h-5 text-[#534AB7]" />
          {t('aiBlockThreshold')}
        </h2>
        <div className="space-y-4">
          <div>
            <div className="flex justify-between text-sm mb-2">
              <span className="text-gray-600">70%</span>
              <span className="font-bold text-[#378ADD]">{threshold}%</span>
              <span className="text-gray-600">95%</span>
            </div>
            <input
              type="range"
              min="70"
              max="95"
              step="5"
              value={threshold}
              onChange={(e) => setThreshold(parseInt(e.target.value))}
              className="w-full h-2 bg-gray-300 rounded-lg appearance-none cursor-pointer"
            />
          </div>
          <p className="text-sm text-gray-700">
            {t('autoBlockThreshold', { level: threshold })}
          </p>
          <div className="p-3 bg-gray-50 rounded-lg border border-gray-200">
            <p className="text-xs font-medium text-gray-600 mb-2">{t('riskInfo')}:</p>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div>
                <span className="font-semibold text-gray-700">70% =</span>
                <span className="text-gray-600 ml-1">{t('moreBlocksFewerMisses')}</span>
              </div>
              <div>
                <span className="font-semibold text-gray-700">95% =</span>
                <span className="text-gray-600 ml-1">{t('fewerBlocksSomePass')}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Behavioral Security Profile */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
          <Eye className="w-5 h-5 text-[#534AB7]" />
          {t('behavioralSecurityProfile')} {child.name}
        </h2>
        <div className="space-y-4">
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-600">{t('baselineEstablished')}:</span>
            <span className="text-gray-900 font-medium">April 10, 2026</span>
          </div>

          {[
            { label: t('touchPressurePattern'), value: 80 },
            { label: t('typingSpeedProfile'), value: 85 },
            { label: t('motionSignatureProfile'), value: 100 }
          ].map((metric, index) => (
            <div key={index} className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">{metric.label}</span>
                <span className="text-gray-900 font-medium">{metric.value}% {t('calibrated')}</span>
              </div>
              <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                <div className="h-full bg-[#534AB7] rounded-full" style={{ width: `${metric.value}%` }} />
              </div>
            </div>
          ))}

          <div className="mt-4 pt-4 border-t border-gray-200 space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-600">{t('lastDetection')}:</span>
              <span className="text-gray-900 font-medium">{t('childDetected')} (47 {t('secondsAgo')})</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-600">{t('confidence')}:</span>
              <span className="text-[#534AB7] font-bold">89%</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-600">{t('unknownDetectionsToday')}:</span>
              <span className="text-gray-900 font-medium">0</span>
            </div>
          </div>

          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <span className="text-sm text-gray-700">{t('lockAfterUnknown')}</span>
            <button
              onClick={() => setUnknownLockEnabled(!unknownLockEnabled)}
              className={`w-12 h-7 rounded-full transition-colors ${
                unknownLockEnabled ? 'bg-[#2DC653]' : 'bg-gray-300'
              }`}
            >
              <div className={`w-5 h-5 bg-white rounded-full shadow transform transition-transform ${
                unknownLockEnabled ? 'translate-x-6' : 'translate-x-1'
              }`} />
            </button>
          </div>

          <button className="w-full py-3 bg-[#534AB7]/10 hover:bg-[#534AB7]/20 text-[#534AB7] font-semibold rounded-lg transition-colors">
            {t('recalibrateProfile')}
          </button>
        </div>
      </div>

      {/* Hand Scan Security */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
          <Hand className="w-5 h-5 text-[#534AB7]" />
          {t('handScanSecurity')}
        </h2>
        <div className="space-y-4">
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-600">{t('parentScan')}:</span>
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-[#2DC653]" />
              <span className="text-[#2DC653] font-medium">{t('registered')} (April 10, 2026)</span>
            </div>
          </div>

          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <div>
              <span className="text-sm text-gray-700">{t('detectionMode')}</span>
              <p className="text-xs text-gray-500 mt-1">{t('unknownHandDetected')}</p>
            </div>
            <button
              onClick={() => setHandScanEnabled(!handScanEnabled)}
              className={`w-12 h-7 rounded-full transition-colors ${
                handScanEnabled ? 'bg-[#2DC653]' : 'bg-gray-300'
              }`}
            >
              <div className={`w-5 h-5 bg-white rounded-full shadow transform transition-transform ${
                handScanEnabled ? 'translate-x-6' : 'translate-x-1'
              }`} />
            </button>
          </div>

          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-600">{t('lastScanCheck')}:</span>
            <span className="text-gray-900 font-medium">Today, 14:30</span>
          </div>

          <button className="w-full py-3 bg-[#534AB7]/10 hover:bg-[#534AB7]/20 text-[#534AB7] font-semibold rounded-lg transition-colors">
            {t('rescanParentHand')}
          </button>
          <p className="text-xs text-gray-500 text-center">{t('geometricHashOnly')}</p>
        </div>
      </div>

      {/* App Permissions */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
          <Smartphone className="w-5 h-5 text-[#378ADD]" />
          {t('appPermissions')}
        </h2>
        <div className="space-y-2">
          {appPermissions.map((app, index) => (
            <div key={index} className="flex items-center justify-between p-3 rounded-lg bg-gray-50 border border-gray-200">
              <div className="flex-1">
                <span className="font-medium text-gray-900">{app.name}</span>
                {app.note && <span className="text-xs text-gray-500 ml-2">— {app.note}</span>}
              </div>
              <span className={`px-3 py-1 font-bold text-xs rounded ${
                app.status === 'blocked' ? 'bg-[#E63946] text-white' :
                app.status === 'restricted' ? 'bg-[#F4A261] text-white' :
                'bg-[#2DC653] text-white'
              }`}>
                {app.status.toUpperCase()}
              </span>
            </div>
          ))}
        </div>
        <button className="mt-4 w-full py-2 border-2 border-dashed border-gray-300 text-gray-600 font-medium rounded-lg hover:border-[#378ADD] hover:text-[#378ADD] transition-colors flex items-center justify-center gap-2">
          <Plus className="w-4 h-4" />
          {t('addCustomApp')}
        </button>
      </div>

      {/* Time Schedule */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
          <Calendar className="w-5 h-5 text-[#378ADD]" />
          {t('timeSchedule')}
        </h2>
        <p className="text-sm text-gray-600 mb-4">{t('protectedHours')}</p>

        <div className="grid grid-cols-7 gap-1 mb-4">
          {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, i) => (
            <div key={i} className="text-center">
              <span className="text-xs text-gray-600">{day}</span>
              <div className="mt-1 space-y-0.5">
                {Array.from({ length: 24 }).map((_, hour) => (
                  <div
                    key={hour}
                    className={`h-1.5 w-full ${
                      (i < 5 && (hour < 7 || hour >= 22)) || (i >= 5 && (hour < 8 || hour >= 23))
                        ? 'bg-[#E63946]'
                        : 'bg-[#2DC653]'
                    }`}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="space-y-2">
          {[
            { label: t('schoolHours'), checked: true },
            { label: t('bedtime'), checked: true },
            { label: t('weekendEnhanced'), checked: false }
          ].map((preset, index) => (
            <div key={index} className="flex items-center justify-between p-3 rounded-lg bg-gray-50 border border-gray-200">
              <span className="text-sm text-gray-700">{preset.label}</span>
              <button className={`w-12 h-7 rounded-full transition-colors ${
                preset.checked ? 'bg-[#2DC653]' : 'bg-gray-300'
              }`}>
                <div className={`w-5 h-5 bg-white rounded-full shadow transform transition-transform ${
                  preset.checked ? 'translate-x-6' : 'translate-x-1'
                }`} />
              </button>
            </div>
          ))}
        </div>

        <button className="mt-4 w-full py-3 bg-[#378ADD] text-white font-semibold rounded-lg hover:bg-[#378ADD]/90 transition-colors">
          {t('protection247')}
        </button>
      </div>
    </div>
  );
}