import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { BarChart3, Shield, TrendingUp, Filter, Download, ChevronLeft, ChevronRight } from 'lucide-react';
import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

export default function HistoryPage() {
  const { t } = useTranslation();
  const [currentPage, setCurrentPage] = useState(1);

  const [filters, setFilters] = useState({
    child: 'all',
    app: 'all',
    contentType: 'all',
    decision: 'all',
    dateRange: 'this_month'
  });

  // Mock data
  const monthlyStats = {
    blocked: 127,
    allowed: 52430,
    falsePositives: 2,
    mostBlockedApps: [
      { app: 'TikTok', percentage: 45 },
      { app: 'Facebook', percentage: 30 },
      { app: 'Chrome', percentage: 25 }
    ]
  };

  const chartData = {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [
      {
        label: t('blocked'),
        data: [19, 18, 15, 22, 20, 17, 16],
        backgroundColor: '#E63946',
        borderRadius: 4,
      },
      {
        label: t('allowed'),
        data: [7200, 7400, 7100, 7600, 7500, 8000, 7600],
        backgroundColor: '#2DC653',
        borderRadius: 4,
      },
      {
        label: t('pendingStatus'),
        data: [1, 0, 2, 0, 0, 1, 0],
        backgroundColor: '#F4A261',
        borderRadius: 4,
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top' as const,
      },
    },
    scales: {
      x: {
        stacked: true,
      },
      y: {
        stacked: true,
      },
    },
  };

  const historyItems = [
    { date: '2026-05-29 14:32', child: 'Kemi', app: 'TikTok', type: 'Violence', aiScore: 94, behavioral: 'Child (89%)', layer: 'AI + Behavioral', decision: 'blocked' },
    { date: '2026-05-29 14:28', child: 'Junior', app: 'YouTube', type: 'Safe', aiScore: 0, behavioral: 'Parent (94%)', layer: 'VPN', decision: 'allowed' },
    { date: '2026-05-29 14:15', child: 'Kemi', app: 'Facebook', type: 'Adult', aiScore: 91, behavioral: 'Child (89%)', layer: 'AI + Behavioral', decision: 'blocked' },
    { date: '2026-05-29 13:50', child: 'Kemi', app: 'Chrome', type: 'Suspicious URL', aiScore: 78, behavioral: 'Child (87%)', layer: 'AI', decision: 'pending' },
    { date: '2026-05-29 12:30', child: 'Junior', app: 'Instagram', type: 'Safe', aiScore: 0, behavioral: 'Parent (92%)', layer: 'VPN', decision: 'allowed' },
    { date: '2026-05-29 11:15', child: 'Kemi', app: 'WhatsApp', type: 'Safe', aiScore: 0, behavioral: 'Child (85%)', layer: 'VPN', decision: 'allowed' },
    { date: '2026-05-29 10:45', child: 'Kemi', app: 'TikTok', type: 'Violence', aiScore: 89, behavioral: 'Child (88%)', layer: 'AI', decision: 'blocked' },
    { date: '2026-05-29 09:30', child: 'Junior', app: 'Chrome', type: 'Safe', aiScore: 0, behavioral: 'Parent (95%)', layer: 'VPN', decision: 'allowed' },
  ];

  const filterOptions = {
    children: ['all', 'Kemi', 'Junior'],
    apps: ['all', 'TikTok', 'Facebook', 'YouTube', 'Chrome', 'WhatsApp', 'Instagram'],
    contentTypes: ['all', 'Violence', 'Adult', 'Hate speech', 'Scam', 'Gambling', 'Drugs', 'Suspicious URL', 'Safe'],
    decisions: ['all', 'Blocked', 'Allowed', 'Pending']
  };

  return (
    <div className="space-y-6">
      {/* Security Summary Bar */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4 text-center">
          <div>
            <p className="text-3xl font-bold text-[#E63946]">{monthlyStats.blocked}</p>
            <p className="text-sm text-gray-600">{t('blocked')}</p>
          </div>
          <div>
            <p className="text-3xl font-bold text-[#2DC653]">{monthlyStats.allowed.toLocaleString()}</p>
            <p className="text-sm text-gray-600">{t('allowed')}</p>
          </div>
          <div>
            <p className="text-3xl font-bold text-[#F4A261]">{monthlyStats.falsePositives}</p>
            <p className="text-sm text-gray-600">{t('falsePositives')}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600 mb-1">{t('mostBlocked')}</p>
            <div className="space-y-1">
              {monthlyStats.mostBlockedApps.map((item, index) => (
                <div key={index} className="flex items-center justify-between text-xs">
                  <span className="text-gray-700">{item.app}</span>
                  <span className="font-bold text-[#E63946]">{item.percentage}%</span>
                </div>
              ))}
            </div>
          </div>
          <div className="col-span-2 md:col-span-1 flex items-center justify-center">
            <div className="text-center">
              <p className="text-sm text-gray-600">{t('falsePositiveRate')}</p>
              <p className="text-3xl font-bold text-[#2DC653]">1.6%</p>
              <p className="text-xs text-gray-500">({t('acceptableRange')})</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
        <div className="flex items-center gap-2 mb-4">
          <Filter className="w-5 h-5 text-[#378ADD]" />
          <h3 className="font-semibold text-gray-900">{t('resetFilters')}</h3>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          {[
            { key: 'child', options: filterOptions.children },
            { key: 'app', options: filterOptions.apps },
            { key: 'contentType', options: filterOptions.contentTypes },
            { key: 'decision', options: filterOptions.decisions }
          ].map((filter) => (
            <select
              key={filter.key}
              value={filters[filter.key as keyof typeof filters]}
              onChange={(e) => setFilters(prev => ({ ...prev, [filter.key]: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#378ADD] focus:border-transparent"
            >
              {filter.options.map((option) => (
                <option key={option} value={option}>
                  {option === 'all' ? t('all') : option}
                </option>
              ))}
            </select>
          ))}
          <input
            type="date"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#378ADD] focus:border-transparent"
          />
          <button
            onClick={() => setFilters({ child: 'all', app: 'all', contentType: 'all', decision: 'all', dateRange: 'this_month' })}
            className="w-full px-3 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium rounded-lg transition-colors text-sm"
          >
            {t('resetFilters')}
          </button>
        </div>
      </div>

      {/* Data Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                {['DateTime', 'Child', 'App', 'Content Type', 'AI Score', 'Behavioral', 'Layer', 'Decision'].map((header) => (
                  <th key={header} className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {historyItems.map((item, index) => (
                <tr key={index} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm text-gray-900 whitespace-nowrap">{item.date}</td>
                  <td className="px-4 py-3 text-sm font-medium text-gray-900">{item.child}</td>
                  <td className="px-4 py-3 text-sm text-gray-700">{item.app}</td>
                  <td className="px-4 py-3 text-sm text-gray-700">{item.type}</td>
                  <td className="px-4 py-3 text-sm">
                    <span className={`font-medium ${item.aiScore > 85 ? 'text-[#E63946]' : item.aiScore > 70 ? 'text-[#F4A261]' : 'text-gray-600'}`}>
                      {item.aiScore}%
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-700">{item.behavioral}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{item.layer}</td>
                  <td className="px-4 py-3 text-sm">
                    <span className={`px-2 py-1 text-xs font-bold rounded ${
                      item.decision === 'blocked' ? 'bg-[#E63946] text-white' :
                      item.decision === 'allowed' ? 'bg-[#2DC653] text-white' :
                      'bg-[#F4A261] text-white'
                    }`}>
                      {item.decision.toUpperCase()}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between px-4 py-3 border-t border-gray-200">
          <div className="text-sm text-gray-600">
            Showing 1-8 of 127 results
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
              disabled={currentPage === 1}
              className="p-2 rounded-lg hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-5 h-5 text-gray-600" />
            </button>
            <span className="px-4 py-2 bg-gray-100 text-gray-900 font-medium rounded-lg">1</span>
            <span className="px-4 py-2 text-gray-600">...</span>
            <span className="px-4 py-2 text-gray-600">16</span>
            <button
              onClick={() => setCurrentPage(currentPage + 1)}
              className="p-2 rounded-lg hover:bg-gray-100"
            >
              <ChevronRight className="w-5 h-5 text-gray-600" />
            </button>
          </div>
        </div>

        <div className="p-4 border-t border-gray-200">
          <button className="w-full py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium rounded-lg transition-colors flex items-center justify-center gap-2">
            <Download className="w-4 h-4" />
            {t('exportCsv')}
          </button>
        </div>
      </div>

      {/* Weekly Security Chart */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-[#378ADD]" />
            {t('weeklySecurityChart')}
          </h3>
        </div>
        <div className="h-64 md:h-80">
          <Bar data={chartData} options={chartOptions} />
        </div>
      </div>

      {/* Monthly Security Report Card */}
      <div className="bg-gradient-to-br from-[#378ADD] to-[#534AB7] rounded-xl shadow-lg p-6 text-white">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-bold flex items-center gap-2">
            <TrendingUp className="w-5 h-5" />
            {t('monthlySecurityReport')}
          </h3>
          <span className="text-sm opacity-80">May 2026</span>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="text-center p-3 bg-white/10 rounded-lg">
            <p className="text-2xl font-bold">{monthlyStats.allowed.toLocaleString()}</p>
            <p className="text-sm opacity-80">{t('totalRequestsAnalyzed')}</p>
          </div>
          <div className="text-center p-3 bg-white/10 rounded-lg">
            <p className="text-2xl font-bold">{monthlyStats.blocked}</p>
            <p className="text-sm opacity-80">{t('blocked')}</p>
            <p className="text-xs opacity-60">0.24%</p>
          </div>
          <div className="text-center p-3 bg-white/10 rounded-lg">
            <p className="text-2xl font-bold">{monthlyStats.falsePositives}</p>
            <p className="text-sm opacity-80">{t('falsePositives')}</p>
            <p className="text-xs opacity-60">1.6%</p>
          </div>
          <div className="text-center p-3 bg-white/10 rounded-lg">
            <p className="text-2xl font-bold">99.8%</p>
            <p className="text-sm opacity-80">{t('vpnUptime')}</p>
          </div>
        </div>

        <div className="p-4 bg-white/10 rounded-lg mb-6">
          <p className="text-sm mb-2"><strong>{t('mostBlocked')}:</strong> TikTok Violence Content</p>
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-[#2DC653]" />
            <span className="text-sm"><strong>{t('improvementVsLastMonth')}:</strong> <span className="text-[#2DC653] font-bold">+12%</span></span>
          </div>
        </div>

        <button className="w-full py-3 bg-white text-[#378ADD] font-bold rounded-lg hover:bg-gray-100 transition-colors flex items-center justify-center gap-2">
          <Download className="w-5 h-5" />
          {t('downloadSecurityReport')}
        </button>
      </div>
    </div>
  );
}