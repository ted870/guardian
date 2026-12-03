import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Wifi, Lock, Brain, Hand, Key, Bell, Globe, Shield, Smartphone, CreditCard, QrCode, Download, Trash2, AlertTriangle, CheckCircle, FileText, LogOut, Moon } from 'lucide-react';
import { useSecurity } from '../contexts/SecurityContext';
import LanguageToggle from '../components/common/LanguageToggle';

export default function SettingsPage() {
  const { t } = useTranslation();
  const { securityStatus, updateSecurityStatus } = useSecurity();

  const [settings, setSettings] = useState({
    vpnActive: true,
    vpnAutoReconnect: true,
    vpnKillSwitch: true,

    aiModel: 'MobileNet v3 + NLP Guardian v1.2',
    aiLastUpdate: '2026-04-08',

    handScanRegistered: true,
    handScanDate: '2026-04-10',
    behavioralCalibrated: true,
    behavioralDate: '2026-04-10',
    pinConfigured: true,
    pinStrength: 'strong',

    sessionTimeout: 15,
    reauthApprovals: true,
    lockoutAttempts: 5,
    lockoutDuration: 15,
    twoFactorLogin: true,

    dataRetention: 90,
    gdprNotified: true,

    userName: 'John Doe',
    email: 'john@example.com',
    phone: '+237 6XX XXX XXX',

    subscription: 'family',
    subscriptionStart: '2026-04-10',
    subscriptionEnd: '2026-08-31',
    devicesUsed: 2,
    devicesTotal: 3,

    pushNotifications: true,
    smsFallback: true,
    emailDigest: false,
    quietHoursStart: '23:00',
    quietHoursEnd: '06:00'
  });

  const certDaysRemaining = Math.ceil(
    (new Date(securityStatus.sslCertExpiry).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
  );

  const toggleSetting = (key: string) => {
    setSettings(prev => ({ ...prev, [key]: !prev[key as keyof typeof prev] }));
  };

  return (
    <div className="space-y-6">
      {/* Security Section - Priority */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="bg-[#E63946]/5 px-6 py-4 border-b border-gray-200">
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-[#E63946]" />
            <h2 className="text-lg font-bold text-gray-900">{t('settings')} — {t('securityArchitecture').split(' — ')[0]}</h2>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* VPN Security */}
          <div className="border-b border-gray-200 pb-6">
            <div className="flex items-center gap-2 mb-4">
              <Wifi className="w-5 h-5 text-[#378ADD]" />
              <h3 className="font-semibold text-gray-900">{t('vpnSecurity')}</h3>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <span className="font-medium text-gray-900">VPN {t('status')}</span>
                  <span className={`ml-2 px-2 py-0.5 text-xs font-bold rounded ${
                    settings.vpnActive ? 'bg-[#2DC653] text-white' : 'bg-[#E63946] text-white'
                  }`}>
                    ACTIVE
                  </span>
                </div>
                <button className="px-4 py-2 bg-[#E63946] hover:bg-[#E63946]/90 text-white text-sm font-medium rounded-lg transition-colors">
                  {t('deactivate')} * ({t('requiresAuth')})
                </button>
              </div>

              <div className="p-4 bg-[#378ADD]/5 rounded-lg border border-[#378ADD]">
                <div className="flex items-center gap-2 mb-3">
                  <Lock className="w-5 h-5 text-[#378ADD]" />
                  <span className="font-semibold text-gray-900">SSL Certificate</span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <span className="text-gray-600">{t('status')}:</span>
                    <span className="ml-2 text-[#2DC653] font-bold">{t('certificateValid')}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">{t('expires')}:</span>
                    <span className="ml-2 text-gray-900 font-medium">April 10, 2027</span>
                  </div>
                  <div className="col-span-2">
                    <span className="text-gray-600">{t('daysRemaining')}:</span>
                    <span className="ml-2 text-gray-900 font-bold">{certDaysRemaining} {t('days')}</span>
                  </div>
                </div>
                <button className="mt-3 w-full py-2 bg-[#378ADD] hover:bg-[#378ADD]/90 text-white font-medium rounded-lg transition-colors">
                  {t('renewCertificate')}
                </button>
              </div>

              {[
                { key: 'vpnAutoReconnect', label: t('vpnReconnect'), subtitle: 'Auto' },
                { key: 'vpnKillSwitch', label: t('killSwitch'), subtitle: t('blockAllTrafficVpn') }
              ].map((item) => (
                <div key={item.key} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <span className="font-medium text-gray-900">{item.label}</span>
                    {item.subtitle && <span className="text-sm text-gray-500 ml-1">({item.subtitle})</span>}
                  </div>
                  <button
                    onClick={() => toggleSetting(item.key)}
                    className={`w-12 h-7 rounded-full transition-colors ${
                      settings[item.key as keyof typeof settings] ? 'bg-[#2DC653]' : 'bg-gray-300'
                    }`}
                  >
                    <div className={`w-5 h-5 bg-white rounded-full shadow transform transition-transform ${
                      settings[item.key as keyof typeof settings] ? 'translate-x-6' : 'translate-x-1'
                    }`} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* AI Security */}
          <div className="border-b border-gray-200 pb-6">
            <div className="flex items-center gap-2 mb-4">
              <Brain className="w-5 h-5 text-[#534AB7]" />
              <h3 className="font-semibold text-gray-900">{t('aiSecurity')}</h3>
            </div>

            <div className="p-4 bg-gray-50 rounded-lg space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">{t('model')}:</span>
                <span className="text-gray-900 font-medium">{settings.aiModel}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">{t('lastUpdated')}:</span>
                <span className="text-gray-900">{settings.aiLastUpdate}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">{t('status')}:</span>
                <span className="text-[#2DC653] font-bold">{t('operational')}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-gray-200">
                <span className="text-gray-600">{t('integrityCheck')}:</span>
                <div className="flex items-center gap-1">
                  <CheckCircle className="w-4 h-4 text-[#2DC653]" />
                  <span className="text-[#2DC653] font-medium">{t('passed')}</span>
                </div>
              </div>
            </div>

            <button className="mt-3 w-full py-2 bg-[#534AB7]/10 hover:bg-[#534AB7]/20 text-[#534AB7] font-semibold rounded-lg transition-colors">
              {t('checkForUpdates')}
            </button>
          </div>

          {/* Biometric Security */}
          <div className="border-b border-gray-200 pb-6">
            <div className="flex items-center gap-2 mb-4">
              <Hand className="w-5 h-5 text-[#534AB7]" />
              <h3 className="font-semibold text-gray-900">{t('biometricSecurity')}</h3>
            </div>

            <div className="space-y-3">
              <div className="p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium text-gray-900">{t('parentScan')}</span>
                  <span className="text-[#2DC653] font-bold">{t('registered')} ✓</span>
                </div>
                <p className="text-sm text-gray-600">{t('lastCalibration')}: {settings.handScanDate}</p>
                <button className="mt-2 w-full py-2 bg-[#534AB7]/10 hover:bg-[#534AB7]/20 text-[#534AB7] font-semibold rounded-lg transition-colors">
                  {t('rescanParentHand')} * ({t('requiresAuth')})
                </button>
                <p className="text-xs text-gray-500 mt-2 text-center">{t('geometricHashOnly')}</p>
              </div>

              <div className="p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium text-gray-900">{t('behavioralProfile')}</span>
                  <span className="text-[#2DC653] font-bold">{t('calibrated')} ✓</span>
                </div>
                <p className="text-sm text-gray-600">{t('lastCalibration')}: {settings.behavioralDate}</p>
                <button className="mt-2 w-full py-2 bg-[#534AB7]/10 hover:bg-[#534AB7]/20 text-[#534AB7] font-semibold rounded-lg transition-colors">
                  {t('recalibrateProfile')} * ({t('requiresAuth')})
                </button>
              </div>

              <div className="p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium text-gray-900">{t('pinFallback')}</span>
                  <span className="text-[#2DC653] font-bold">{t('configured')} ✓</span>
                </div>
                <p className="text-sm text-gray-900">{t('strength')}: <span className="font-bold text-[#2DC653]">{t('strong')}</span> (8+ chars, mixed)</p>
                <button className="mt-2 w-full py-2 bg-gray-200 hover:bg-gray-300 text-gray-700 font-semibold rounded-lg transition-colors">
                  {t('changePin')}
                </button>
              </div>
            </div>
          </div>

          {/* Authentication */}
          <div className="border-b border-gray-200 pb-6">
            <div className="flex items-center gap-2 mb-4">
              <Key className="w-5 h-5 text-[#378ADD]" />
              <h3 className="font-semibold text-gray-900">{t('authentication')}</h3>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <span className="font-medium text-gray-900">{t('sessionTimeout')}</span>
                  <span className="text-sm text-gray-500 ml-1">({settings.sessionTimeout} {t('minutes')})</span>
                </div>
                <span className="text-[#2DC653] font-bold">ON</span>
              </div>

              {[
                { key: 'reauthApprovals', label: t('reauthApprovals') },
                { key: 'twoFactorLogin', label: t('twoFactorLogin') }
              ].map((item) => (
                <div key={item.key} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <span className="font-medium text-gray-900">{item.label}</span>
                  <button
                    onClick={() => toggleSetting(item.key)}
                    className={`w-12 h-7 rounded-full transition-colors ${
                      settings[item.key as keyof typeof settings] ? 'bg-[#2DC653]' : 'bg-gray-300'
                    }`}
                  >
                    <div className={`w-5 h-5 bg-white rounded-full shadow transform transition-transform ${
                      settings[item.key as keyof typeof settings] ? 'translate-x-6' : 'translate-x-1'
                    }`} />
                  </button>
                </div>
              ))}

              <div className="p-3 bg-gray-50 rounded-lg text-sm">
                <span className="text-gray-700">{t('failedAttemptLockout')}:</span>
                <span className="ml-2 font-bold text-gray-900">{settings.lockoutAttempts} {t('attemptsMin', { min: settings.lockoutDuration })}</span>
              </div>
            </div>
          </div>

          {/* Privacy & Data */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Shield className="w-5 h-5 text-[#2DC653]" />
              <h3 className="font-semibold text-gray-900">{t('privacyData')}</h3>
            </div>

            <div className="space-y-3">
              {[
                { label: t('allProcessingOnDevice'), checked: true },
                { label: `${t('biometricDataOnServer')}: 0 bytes`, checked: true },
                { label: `${t('localDataEncryption')}: RSA 2048-bit`, checked: true }
              ].map((item, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-[#2DC653]/5 rounded-lg border border-[#2DC653]">
                  <span className="text-gray-700">{item.label}</span>
                  <CheckCircle className="w-5 h-5 text-[#2DC653]" />
                </div>
              ))}

              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <span className="font-medium text-gray-900">{t('dataRetention')}</span>
                <select className="px-3 py-2 border border-gray-300 rounded-lg text-sm">
                  <option>30 days</option>
                  <option>60 days</option>
                  <option selected>90 days</option>
                  <option>180 days</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button className="py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium rounded-lg transition-colors flex items-center justify-center gap-2">
                  <Download className="w-4 h-4" />
                  {t('downloadMyData')}
                </button>
                <button className="py-3 bg-[#E63946]/10 hover:bg-[#E63946]/20 text-[#E63946] font-medium rounded-lg transition-colors flex items-center justify-center gap-2">
                  <Trash2 className="w-4 h-4" />
                  {t('deleteAllData')}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Account Section */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
          <Key className="w-5 h-5 text-[#378ADD]" />
          {t('accountSection')}
        </h2>

        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm text-gray-600 mb-1">{t('name')}</label>
              <input
                type="text"
                value={settings.userName}
                onChange={(e) => setSettings(prev => ({ ...prev, userName: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#378ADD] focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-600 mb-1">{t('email')}</label>
              <input
                type="email"
                value={settings.email}
                onChange={(e) => setSettings(prev => ({ ...prev, email: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#378ADD] focus:border-transparent"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm text-gray-600 mb-1">{t('phone')}</label>
            <input
              type="tel"
              value={settings.phone}
              onChange={(e) => setSettings(prev => ({ ...prev, phone: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#378ADD] focus:border-transparent"
            />
          </div>

          <div className="space-y-2 pt-3">
            <button className="w-full py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium rounded-lg transition-colors">
              Change Password
            </button>
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <span className="text-gray-700">{t('securityQuestions')}</span>
              <span className="text-[#2DC653] font-bold">{t('configured')} ✓</span>
            </div>
            <button className="w-full py-2 bg-[#E63946]/10 hover:bg-[#E63946]/20 text-[#E63946] font-medium rounded-lg transition-colors">
              {t('deleteAccount')} * ({t('requiresConfirmation')})
            </button>
          </div>
        </div>
      </div>

      {/* Subscription */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
          <CreditCard className="w-5 h-5 text-[#378ADD]" />
          {t('subscription')}
        </h2>

        <div className="space-y-3">
          <div className="p-4 bg-gradient-to-br from-[#378ADD] to-[#534AB7] rounded-lg text-white">
            <div className="flex items-center justify-between mb-2">
              <span className="font-bold text-lg">{t('familyPlan')}</span>
              <span className="text-sm opacity-80">$3/month</span>
            </div>
            <p className="text-sm opacity-90">Next billing: {settings.subscriptionEnd}</p>
          </div>

          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <span className="text-gray-700">{t('devices')}</span>
            <span className="font-bold text-gray-900">{settings.devicesUsed}/{settings.devicesTotal} {t('devicesUsed')}</span>
          </div>

          <button className="w-full py-2 bg-[#F4A261]/10 hover:bg-[#F4A261]/20 text-[#F4A261] font-semibold rounded-lg transition-colors">
            {t('switchToAnnual')} ($30/year)
          </button>

          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <span className="text-gray-700">{t('payment')}</span>
            <span className="text-gray-900 font-medium">{t('mobileMoney')}</span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button className="py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium rounded-lg transition-colors flex items-center justify-center gap-2">
              <Download className="w-4 h-4" />
              {t('invoiceDownload')}
            </button>
            <button className="py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium rounded-lg transition-colors">
              {t('cancel')} * ({t('requiresConfirmation')})
            </button>
          </div>
        </div>
      </div>

      {/* Device Linking */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
          <Smartphone className="w-5 h-5 text-[#378ADD]" />
          {t('deviceLinking')}
        </h2>

        <div className="space-y-3">
          <div className="p-4 bg-gray-50 rounded-lg text-center">
            <QrCode className="w-32 h-32 mx-auto text-gray-400" />
            <p className="text-sm text-gray-600 mt-2">{t('qrCodeNewDevice')}</p>
          </div>

          <div className="p-4 bg-[#378ADD]/5 rounded-lg border border-[#378ADD] text-center">
            <p className="text-xs text-gray-600 mb-1">{t('pairingCode')}:</p>
            <p className="text-2xl font-bold text-[#378ADD] font-mono">GUARD-7X42</p>
          </div>

          <div className="space-y-2">
            {[
              { name: 'Kemi-Phone', lastSeen: 'Just now' },
              { name: 'Junior-Tablet', lastSeen: '5 minutes ago' }
            ].map((device, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <span className="font-medium text-gray-900">{device.name}</span>
                  <p className="text-xs text-gray-500">{t('lastSeen')}: {device.lastSeen}</p>
                </div>
                <button className="text-[#E63946] hover:underline text-sm font-medium">
                  {t('remove')}
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Notifications */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
          <Bell className="w-5 h-5 text-[#378ADD]" />
          {t('notifications')}
        </h2>

        <div className="space-y-3">
          {[
            { key: 'pushNotifications', label: 'Push' },
            { key: 'smsFallback', label: t('smsFallback') },
            { key: 'emailDigest', label: t('emailDigest') }
          ].map((item) => (
            <div key={item.key} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <span className="font-medium text-gray-900">{item.label}</span>
              <button
                onClick={() => toggleSetting(item.key)}
                className={`w-12 h-7 rounded-full transition-colors ${
                  settings[item.key as keyof typeof settings] ? 'bg-[#2DC653]' : 'bg-gray-300'
                }`}
              >
                <div className={`w-5 h-5 bg-white rounded-full shadow transform transition-transform ${
                  settings[item.key as keyof typeof settings] ? 'translate-x-6' : 'translate-x-1'
                }`} />
              </button>
            </div>
          ))}

          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <span className="font-medium text-gray-900">{t('quietHours')}</span>
            <div className="flex items-center gap-2">
              <input
                type="time"
                value={settings.quietHoursStart}
                className="px-2 py-1 border border-gray-300 rounded text-sm"
              />
              <span className="text-gray-500">—</span>
              <input
                type="time"
                value={settings.quietHoursEnd}
                className="px-2 py-1 border border-gray-300 rounded text-sm"
              />
            </div>
          </div>

          <button className="w-full py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium rounded-lg transition-colors">
            {t('sendTestNotification')}
          </button>
        </div>
      </div>

      {/* Language */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
          <Globe className="w-5 h-5 text-[#378ADD]" />
          {t('language')}
        </h2>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-gray-700">{t('english')}</span>
            <span className="text-gray-400">|</span>
            <span className="text-gray-900 font-bold">EN</span>
            <span className="text-gray-400">/</span>
            <span className="text-gray-600">FR</span>
          </div>
          <LanguageToggle />
        </div>
        <p className="text-xs text-gray-500 mt-2">{t('appliesInstantly')}</p>
      </div>

      {/* Audit Log Quick Access */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
          <FileText className="w-5 h-5 text-[#378ADD]" />
          {t('auditLog')}
        </h2>
        <p className="text-sm text-gray-600 mb-3">Last 50 security events</p>
        <button className="w-full py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium rounded-lg transition-colors flex items-center justify-center gap-2">
          <FileText className="w-4 h-4" />
          {t('exportPdf')}
        </button>
      </div>
    </div>
  );
}