import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { School, Wifi, Lock, Shield, Smartphone, Bell, Users, Download, FileText, Settings, CheckCircle, AlertTriangle, RefreshCw, ChevronDown, ChevronUp } from 'lucide-react';

export default function SchoolAdminDashboard() {
  const { t } = useTranslation();
  const [selectedDevices, setSelectedDevices] = useState<string[]>([]);
  const [expandedClass, setExpandedClass] = useState<string | null>('class6a');
  const [policyExpanded, setPolicyExpanded] = useState(true);

  // Mock fleet data
  const fleetStats = {
    totalDevices: 40,
    vpnActive: 40,
    sslValid: 40,
    activeAlertsToday: 3,
    activeSessions: 38,
    offlineDevices: 0,
    fleetSecurityScore: 96
  };

  const devices = [
    { id: '1', name: 'Lab-PC-01', room: 'Computer Lab A', vpn: true, ssl: true, ai: true, status: 'online', lastAlert: 'None', lastSeen: 'Just now' },
    { id: '2', name: 'Lab-PC-02', room: 'Computer Lab A', vpn: true, ssl: true, ai: true, status: 'online', lastAlert: 'None', lastSeen: '2 min ago' },
    { id: '3', name: 'Lab-PC-03', room: 'Computer Lab A', vpn: true, ssl: true, ai: true, status: 'online', lastAlert: 'Violence - TikTok', lastSeen: 'Just now' },
    { id: '4', name: 'Class6A-01', room: 'Class 6A', vpn: true, ssl: true, ai: true, status: 'online', lastAlert: 'None', lastSeen: '5 min ago' },
    { id: '5', name: 'Class6A-02', room: 'Class 6A', vpn: true, ssl: true, ai: true, status: 'pending', lastAlert: 'Adult - Facebook', lastSeen: '1 min ago' },
    { id: '6', name: 'Class5B-01', room: 'Class 5B', vpn: true, ssl: true, ai: true, status: 'online', lastAlert: 'None', lastSeen: 'Just now' },
    { id: '7', name: 'Class5B-02', room: 'Class 5B', vpn: true, ssl: true, ai: true, status: 'online', lastAlert: 'Violence - Chrome', lastSeen: '3 min ago' },
    { id: '8', name: 'Library-01', room: 'Library', vpn: true, ssl: true, ai: true, status: 'online', lastAlert: 'None', lastSeen: '10 min ago' }
  ];

  const classes = [
    { id: 'class6a', name: 'Class 6A', devices: 10, policy: 'strict' },
    { id: 'class5b', name: 'Class 5B', devices: 12, policy: 'moderate' },
    { id: 'class4c', name: 'Class 4C', devices: 8, policy: 'strict' }
  ];

  const weeklyReport = {
    totalRequests: 284500,
    blocked: 127,
    falsePositives: 4,
    vpnUptime: 99.7,
    categories: { violence: 45, adult: 38, other: 17 }
  };

  const toggleDeviceSelection = (deviceId: string) => {
    setSelectedDevices(prev =>
      prev.includes(deviceId)
        ? prev.filter(id => id !== deviceId)
        : [...prev, deviceId]
    );
  };

  const toggleAllDevices = () => {
    if (selectedDevices.length === devices.length) {
      setSelectedDevices([]);
    } else {
      setSelectedDevices(devices.map(d => d.id));
    }
  };

  return (
    <div className="space-y-6">
      {/* Fleet Overview */}
      <div className="bg-gradient-to-br from-[#1A1A2E] to-[#2D2D44] text-white rounded-xl shadow-lg p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <School className="w-6 h-6 text-[#378ADD]" />
            <h2 className="text-xl font-bold">{t('fleetOverview')}</h2>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-12 h-12 rounded-full border-2 border-white flex items-center justify-center font-bold text-lg">
              {fleetStats.fleetSecurityScore}
            </div>
            <span className="text-sm opacity-80">{t('securityScore')}</span>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {[
            { label: t('totalDevices'), value: fleetStats.totalDevices, icon: Smartphone, color: 'text-white' },
            { label: t('vpnActive'), value: `${fleetStats.vpnActive}/${fleetStats.totalDevices}`, icon: Wifi, color: 'text-[#2DC653]' },
            { label: t('sslCertificatesValid'), value: `${fleetStats.sslValid}/${fleetStats.totalDevices}`, icon: Lock, color: 'text-[#2DC653]' },
            { label: t('activeAlertsToday'), value: fleetStats.activeAlertsToday, icon: Bell, color: fleetStats.activeAlertsToday > 0 ? 'text-[#F4A261]' : 'text-white' },
            { label: t('activeSessions'), value: `${fleetStats.activeSessions}/${fleetStats.totalDevices}`, icon: Users, color: 'text-white' },
            { label: t('offlineDevices'), value: fleetStats.offlineDevices, icon: Smartphone, color: 'text-[#2DC653]' }
          ].map((stat, index) => (
            <div key={index} className="bg-white/10 backdrop-blur-sm rounded-lg p-4 text-center">
              <stat.icon className={`w-6 h-6 mx-auto mb-2 ${stat.color}`} />
              <p className="text-2xl font-bold">{stat.value}</p>
              <p className="text-xs text-gray-300 mt-1">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Fleet Security Status */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-[#378ADD]" />
            <h3 className="font-bold text-gray-900">{t('fleetSecurityStatus')}</h3>
          </div>
          <button className="flex items-center gap-2 px-4 py-2 bg-[#378ADD] hover:bg-[#378ADD]/90 text-white font-medium rounded-lg transition-colors">
            <RefreshCw className="w-4 h-4" />
            {t('forceSecuritySync')}
          </button>
        </div>

        <div className="space-y-2">
          {[
            { label: t('vpnGuardianActive', { count: fleetStats.vpnActive, total: fleetStats.totalDevices }), checked: true },
            { label: `${t('sslInspectionCount')}: ${fleetStats.sslValid}/${fleetStats.totalDevices} ${t('certificatesInstalled')}`, checked: true },
            { label: `${t('lastFleetScan')}: 2 minutes ago`, checked: true }
          ].map((item, index) => (
            <div key={index} className="flex items-center gap-3 p-3 bg-[#2DC653]/5 rounded-lg border border-[#2DC653]">
              <CheckCircle className="w-5 h-5 text-[#2DC653]" />
              <span className="text-gray-700">{item.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Device Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <div className="flex items-center gap-2">
            <input type="text" placeholder="Search devices..." className="px-4 py-2 border border-gray-300 rounded-lg text-sm" />
            <select className="px-4 py-2 border border-gray-300 rounded-lg text-sm">
              <option>{t('filterByRoom')}</option>
              <option>Computer Lab A</option>
              <option>Class 6A</option>
              <option>Class 5B</option>
              <option>Library</option>
            </select>
          </div>
          {selectedDevices.length > 0 && (
            <button className="px-4 py-2 bg-[#378ADD] hover:bg-[#378ADD]/90 text-white font-medium rounded-lg transition-colors">
              Apply Policy ({selectedDevices.length} selected)
            </button>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-4 py-3 text-left">
                  <input
                    type="checkbox"
                    checked={selectedDevices.length === devices.length}
                    onChange={toggleAllDevices}
                    className="w-4 h-4 rounded border-gray-300"
                  />
                </th>
                {['Device', 'Room', 'VPN', 'SSL', 'AI', 'Status', 'Last Alert', 'Last Seen', 'Actions'].map((header) => (
                  <th key={header} className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {devices.map((device) => (
                <tr key={device.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <input
                      type="checkbox"
                      checked={selectedDevices.includes(device.id)}
                      onChange={() => toggleDeviceSelection(device.id)}
                      className="w-4 h-4 rounded border-gray-300"
                    />
                  </td>
                  <td className="px-4 py-3 text-sm font-medium text-gray-900">{device.name}</td>
                  <td className="px-4 py-3 text-sm text-gray-700">{device.room}</td>
                  <td className="px-4 py-3 text-center">
                    {device.vpn ? <CheckCircle className="w-5 h-5 text-[#2DC653]" /> : <AlertTriangle className="w-5 h-5 text-[#E63946]" />}
                  </td>
                  <td className="px-4 py-3 text-center">
                    {device.ssl ? <CheckCircle className="w-5 h-5 text-[#2DC653]" /> : <AlertTriangle className="w-5 h-5 text-[#E63946]" />}
                  </td>
                  <td className="px-4 py-3 text-center">
                    {device.ai ? <CheckCircle className="w-5 h-5 text-[#2DC653]" /> : <AlertTriangle className="w-5 h-5 text-[#E63946]" />}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 text-xs font-bold rounded ${
                      device.status === 'online' ? 'bg-[#2DC653] text-white' :
                      device.status === 'pending' ? 'bg-[#F4A261] text-white' :
                      'bg-gray-300 text-gray-700'
                    }`}>
                      {device.status.toUpperCase()}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-700">{device.lastAlert}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{device.lastSeen}</td>
                  <td className="px-4 py-3">
                    <button className="text-[#378ADD] hover:underline text-sm font-medium">View</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Policy & Security Management */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <button
          onClick={() => setPolicyExpanded(!policyExpanded)}
          className="w-full px-6 py-4 flex items-center justify-between bg-gray-50 hover:bg-gray-100 transition-colors"
        >
          <div className="flex items-center gap-2">
            <Settings className="w-5 h-5 text-[#378ADD]" />
            <h3 className="font-bold text-gray-900">{t('policyManagement')}</h3>
          </div>
          {policyExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
        </button>

        {policyExpanded && (
          <div className="p-6 space-y-4">
            {classes.map((cls) => (
              <div key={cls.id} className="border border-gray-200 rounded-lg overflow-hidden">
                <button
                  onClick={() => setExpandedClass(expandedClass === cls.id ? null : cls.id)}
                  className="w-full px-4 py-3 flex items-center justify-between bg-gray-50 hover:bg-gray-100 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <span className="font-semibold text-gray-900">{cls.name}</span>
                    <span className="text-sm text-gray-600">({cls.devices} devices)</span>
                    <span className={`px-2 py-0.5 text-xs font-bold rounded ${
                      cls.policy === 'strict' ? 'bg-[#E63946] text-white' : 'bg-[#F4A261] text-white'
                    }`}>
                      {cls.policy.toUpperCase()}
                    </span>
                  </div>
                  {expandedClass === cls.id ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>

                {expandedClass === cls.id && (
                  <div className="p-4 space-y-3 border-t border-gray-200">
                    <div className="grid grid-cols-2 gap-3">
                      <button className="px-4 py-2 bg-[#E63946] hover:bg-[#E63946]/90 text-white font-medium rounded-lg transition-colors">
                        Apply STRICT Policy
                      </button>
                      <button className="px-4 py-2 bg-[#F4A261] hover:bg-[#F4A261]/90 text-white font-medium rounded-lg transition-colors">
                        Apply MODERATE Policy
                      </button>
                    </div>

                    <div className="grid grid-cols-3 gap-3">
                      <div>
                        <label className="block text-sm text-gray-600 mb-1">{t('blockThreshold')}</label>
                        <select className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm">
                          <option>85%</option>
                          <option>90%</option>
                          <option>95%</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm text-gray-600 mb-1">{t('categoriesBlocked')}</label>
                        <select className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm">
                          <option>All</option>
                          <option>Violence, Adult</option>
                          <option>Custom...</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm text-gray-600 mb-1">{t('allowedHours')}</label>
                        <select className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm">
                          <option>7am - 5pm</option>
                          <option>8am - 4pm</option>
                          <option>24/7</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm text-gray-600 mb-1">{t('customBlockedApps')}</label>
                      <input
                        type="text"
                        placeholder="e.g., TikTok, Instagram, Snapchat"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                      />
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Weekly Security Report */}
      <div className="bg-gradient-to-br from-[#378ADD] to-[#534AB7] rounded-xl shadow-lg p-6 text-white">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5" />
            <h3 className="text-lg font-bold">{t('weeklySecurityReport')}</h3>
          </div>
          <span className="text-sm opacity-80">{t('autoGenerated')}</span>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
          <div className="bg-white/10 rounded-lg p-3 text-center">
            <p className="text-2xl font-bold">{weeklyReport.totalRequests.toLocaleString()}</p>
            <p className="text-xs opacity-80">{t('totalRequests')}</p>
          </div>
          <div className="bg-white/10 rounded-lg p-3 text-center">
            <p className="text-2xl font-bold">{weeklyReport.blocked}</p>
            <p className="text-xs opacity-80">{t('blocked')} (0.04%)</p>
          </div>
          <div className="bg-white/10 rounded-lg p-3 text-center">
            <p className="text-2xl font-bold">{weeklyReport.falsePositives}</p>
            <p className="text-xs opacity-80">{t('falsePositives')} (3.1%)</p>
          </div>
          <div className="bg-white/10 rounded-lg p-3 text-center">
            <p className="text-2xl font-bold">{weeklyReport.vpnUptime}%</p>
            <p className="text-xs opacity-80">{t('vpnUptime')}</p>
          </div>
        </div>

        <div className="bg-white/10 rounded-lg p-4 mb-4">
          <p className="text-sm font-medium mb-2">Categories Blocked:</p>
          <div className="flex items-center gap-4">
            <div className="flex-1">
              <div className="flex items-center justify-between text-sm mb-1">
                <span>{t('violence')}</span>
                <span className="font-bold">{weeklyReport.categories.violence}%</span>
              </div>
              <div className="w-full h-2 bg-white/20 rounded-full overflow-hidden">
                <div className="h-full bg-[#E63946]" style={{ width: `${weeklyReport.categories.violence}%` }} />
              </div>
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between text-sm mb-1">
                <span>{t('adult')}</span>
                <span className="font-bold">{weeklyReport.categories.adult}%</span>
              </div>
              <div className="w-full h-2 bg-white/20 rounded-full overflow-hidden">
                <div className="h-full bg-[#F4A261]" style={{ width: `${weeklyReport.categories.adult}%` }} />
              </div>
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between text-sm mb-1">
                <span>{t('other')}</span>
                <span className="font-bold">{weeklyReport.categories.other}%</span>
              </div>
              <div className="w-full h-2 bg-white/20 rounded-full overflow-hidden">
                <div className="h-full bg-white" style={{ width: `${weeklyReport.categories.other}%` }} />
              </div>
            </div>
          </div>
        </div>

        <div className="flex gap-3">
          <button className="flex-1 py-2 bg-white text-[#378ADD] font-bold rounded-lg hover:bg-gray-100 transition-colors flex items-center justify-center gap-2">
            <Download className="w-4 h-4" />
            {t('downloadPdfExcel')}
          </button>
          <div className="flex items-center px-4 bg-white/10 rounded-lg">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked className="w-4 h-4 rounded" />
              <span className="text-sm">{t('emailReport')}</span>
            </label>
          </div>
        </div>
      </div>

      {/* License & Billing */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
          <FileText className="w-5 h-5 text-[#378ADD]" />
          {t('licenseBilling')}
        </h3>

        <div className="space-y-3">
          <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-600">{t('licenseKey')}:</span>
              <span className="font-mono font-bold text-gray-900">SCHOOL-2026-XXXX-XXXX</span>
            </div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-600">{t('devicesUsed')}:</span>
              <span className="font-bold text-gray-900">40/40</span>
            </div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-600">{t('expires')}:</span>
              <span className="font-bold text-gray-900">August 31, 2026</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-600">{t('daysRemaining')}:</span>
              <span className="font-bold text-[#2DC653]">94 {t('days')}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button className="py-3 bg-[#378ADD] hover:bg-[#378ADD]/90 text-white font-semibold rounded-lg transition-colors">
              {t('renewLicense')}
            </button>
            <button className="py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold rounded-lg transition-colors flex items-center justify-center gap-2">
              <Download className="w-4 h-4" />
              {t('invoiceDownload')}
            </button>
          </div>

          <div className="p-4 bg-[#378ADD]/5 rounded-lg border border-[#378ADD] text-sm">
            <span className="text-gray-700">{t('supportContact')}:</span>
            <span className="ml-2 font-medium text-[#378ADD]">support@guardian-corp.cm</span>
          </div>
        </div>
      </div>
    </div>
  );
}