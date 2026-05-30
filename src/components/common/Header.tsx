import { useTranslation } from 'react-i18next';
import { Link, useLocation } from 'react-router-dom';
import { Shield, Bell, Settings, Menu, X } from 'lucide-react';
import { useState } from 'react';
import LanguageToggle from './LanguageToggle';
import { useAuth } from '../../contexts/AuthContext';
import { useSecurity } from '../../contexts/SecurityContext';

export default function Header() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { securityStatus } = useSecurity();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { path: '/dashboard', label: t('dashboard') },
    { path: '/security', label: t('securityArchitecture').split(' — ')[0] },
    { path: '/history', label: t('reports') },
    { path: '/settings', label: t('settings') },
  ];

  // Determine security score color
  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-[#2DC653]';
    if (score >= 70) return 'text-[#F4A261]';
    return 'text-[#E63946]';
  };

  return (
    <header className="bg-[#1A1A2E] text-white shadow-lg sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/dashboard" className="flex items-center gap-2">
            <Shield className="w-8 h-8 text-[#378ADD]" />
            <span className="text-xl font-bold">{t('guardian')}</span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-6">
            {navItems.map(item => (
              <Link
                key={item.path}
                to={item.path}
                className={`text-sm font-medium transition-colors ${
                  location.pathname === item.path
                    ? 'text-[#378ADD]'
                    : 'text-gray-300 hover:text-white'
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Right side actions */}
          <div className="flex items-center gap-4">
            {/* Language Toggle */}
            <LanguageToggle />

            {/* Security Score */}
            <div className="hidden sm:flex items-center gap-2">
              <div className={`w-12 h-12 rounded-full border-2 flex items-center justify-center font-bold ${getScoreColor(securityStatus.securityScore)}`}
                style={{
                  borderColor: securityStatus.securityScore >= 90 ? '#2DC653' :
                              securityStatus.securityScore >= 70 ? '#F4A261' : '#E63946'
                }}
              >
                {securityStatus.securityScore}
              </div>
            </div>

            {/* Notification Bell */}
            <button className="relative p-2 hover:bg-white/10 rounded-lg transition-colors">
              <Bell className="w-5 h-5" />
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-[#E63946] rounded-full text-xs flex items-center justify-center">
                3
              </span>
            </button>

            {/* User Profile */}
            {user && (
              <div className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-white/10 rounded-lg">
                <div className="w-8 h-8 bg-[#378ADD] rounded-full flex items-center justify-center font-bold">
                  {user.name[0].toUpperCase()}
                </div>
                <div className="text-sm">
                  <p className="font-medium">{user.name}</p>
                  <p className="text-xs text-gray-400 capitalize">{user.plan}</p>
                </div>
              </div>
            )}

            {/* Mobile menu button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 hover:bg-white/10 rounded-lg"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-white/10">
            <nav className="flex flex-col gap-2">
              {navItems.map(item => (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`px-4 py-2 rounded-lg ${
                    location.pathname === item.path
                      ? 'bg-[#378ADD] text-white'
                      : 'text-gray-300 hover:bg-white/10'
                  }`}
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}