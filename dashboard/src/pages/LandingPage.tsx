import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { Shield, Hand, Bell, Lock, Wifi, Eye, FileText, Award, Users, Building2, CheckCircle, ChevronRight, Smartphone } from 'lucide-react';
import LanguageToggle from '../components/common/LanguageToggle';

export default function LandingPage() {
  const { t } = useTranslation();

  const steps = [
    { icon: Smartphone, text: t('step1') },
    { icon: Shield, text: t('step2') },
    { icon: Eye, text: t('step3') },
    { icon: Bell, text: t('step4') }
  ];

  const features = [
    {
      icon: Shield,
      title: t('localVpn'),
      description: t('localVpnDesc')
    },
    {
      icon: Hand,
      title: t('knowsHolder'),
      description: t('knowsHolderDesc')
    },
    {
      icon: Bell,
      title: t('alertUnder3Seconds'),
      description: t('alertUnder3SecondsDesc')
    }
  ];

  const securityFeatures = [
    { icon: Lock, text: t('endToEndEncryption') },
    { icon: Eye, text: t('zeroBiometricLeaves') },
    { icon: FileText, text: t('sslInspectionLocal') },
    { icon: Shield, text: t('behavioralEncryptedHash') },
    { icon: FileText, text: t('gdprCompliant') },
    { icon: Eye, text: t('openAuditLog') }
  ];

  const testimonials = [
    {
      text: t('testimonial1'),
      name: t('testimonial1Name')
    },
    {
      text: t('testimonial2'),
      name: t('testimonial2Name')
    }
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="bg-[#1A1A2E] sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Shield className="w-8 h-8 text-[#378ADD]" />
            <span className="text-xl font-bold text-white">{t('guardian')}</span>
          </div>
          <div className="flex items-center gap-4">
            <LanguageToggle />
            <Link
              to="/auth"
              className="px-4 py-2 bg-[#378ADD] hover:bg-[#378ADD]/90 text-white font-semibold rounded-lg transition-colors"
            >
              {t('startFreeTrial')}
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="bg-gradient-to-br from-[#1A1A2E] to-[#2D2D44] text-white py-16 px-4">
        <div className="max-w-5xl mx-auto text-center">
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6">
            {t('heroTitle')}
          </h1>
          <p className="text-xl text-gray-300 mb-8 max-w-3xl mx-auto">
            {t('heroSubtitle')}
          </p>
          <Link
            to="/auth"
            className="inline-block px-8 py-4 bg-[#378ADD] hover:bg-[#378ADD]/90 text-white font-bold text-lg rounded-xl transition-colors shadow-lg"
          >
            {t('startFreeTrial')}
          </Link>
          <p className="text-gray-400 text-sm mt-3">{t('noCreditCard')}</p>
        </div>
      </section>

      {/* Security Trust Badges */}
      <section className="bg-gray-50 border-b border-gray-200 py-6 px-4">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-center gap-4 md:gap-6">
          {[
            { icon: Lock, text: t('onDeviceBadge') },
            { icon: Shield, text: t('noBiometricServer') },
            { icon: Award, text: t('mandelaFellowship') },
            { icon: FileText, text: t('rsa2048Encryption') }
          ].map((badge, index) => (
            <div key={index} className="flex items-center gap-2 px-4 py-2 bg-white rounded-full shadow-sm border border-gray-200">
              <badge.icon className="w-4 h-4 text-[#378ADD]" />
              <span className="text-sm text-gray-700 font-medium">{badge.text}</span>
            </div>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section className="py-16 px-4 bg-white">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">{t('howItWorks')}</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {steps.map((step, index) => (
              <div key={index} className="text-center">
                <div className="w-16 h-16 mx-auto bg-[#378ADD]/10 rounded-full flex items-center justify-center mb-4">
                  <span className="text-2xl font-bold text-[#378ADD]">{index + 1}</span>
                </div>
                <step.icon className="w-10 h-10 mx-auto text-[#378ADD] mb-3" />
                <p className="text-gray-700">{step.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Value Blocks */}
      <section className="py-16 px-4 bg-gray-50">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <div key={index} className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
              <div className="w-16 h-16 bg-[#378ADD]/10 rounded-xl flex items-center justify-center mb-4">
                <feature.icon className="w-8 h-8 text-[#378ADD]" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">{feature.title}</h3>
              <p className="text-gray-600">{feature.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Pricing Section */}
      <section className="py-16 px-4 bg-white">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">{t('pricing')}</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-3xl mx-auto">
            {/* Family Plan */}
            <div className="bg-white rounded-xl shadow-lg border-2 border-gray-200 overflow-hidden">
              <div className="p-6 border-b border-gray-200">
                <h3 className="text-xl font-bold text-gray-900 mb-2">{t('familyPlan')}</h3>
                <p className="text-3xl font-bold text-[#378ADD]">{t('familyPrice')}</p>
              </div>
              <div className="p-6 space-y-3">
                {[
                  t('upTo3Devices'),
                  t('unlimitedVpn'),
                  t('realtimeAlerts'),
                  t('parentDashboard'),
                  t('behavioralDetection')
                ].map((feature, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <CheckCircle className="w-5 h-5 text-[#2DC653]" />
                    <span className="text-gray-700">{feature}</span>
                  </div>
                ))}
              </div>
              <div className="p-6 border-t border-gray-200">
                <Link
                  to="/auth"
                  className="w-full py-3 bg-[#378ADD] hover:bg-[#378ADD]/90 text-white font-semibold rounded-lg inline-flex items-center justify-center transition-colors"
                >
                  {t('startFreeTrial')} <ChevronRight className="w-4 h-4 ml-2" />
                </Link>
              </div>
            </div>

            {/* School Plan */}
            <div className="bg-gray-900 rounded-xl shadow-lg border-2 border-[#534AB7] overflow-hidden">
              <div className="p-6 border-b border-gray-800">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-xl font-bold text-white">{t('schoolPlan')}</h3>
                  <span className="px-3 py-1 bg-[#534AB7] text-white text-xs font-bold rounded-full">B2B</span>
                </div>
                <p className="text-3xl font-bold text-white">{t('schoolPrice')}</p>
              </div>
              <div className="p-6 space-y-3">
                {[
                  t('unlimitedDevices'),
                  t('adminDashboard'),
                  t('weeklyReports'),
                  t('prioritySupport'),
                  t('bulkPolicy')
                ].map((feature, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <CheckCircle className="w-5 h-5 text-[#534AB7]" />
                    <span className="text-gray-300">{feature}</span>
                  </div>
                ))}
              </div>
              <div className="p-6 border-t border-gray-800">
                <Link
                  to="/auth"
                  className="w-full py-3 bg-[#534AB7] hover:bg-[#534AB7]/90 text-white font-semibold rounded-lg inline-flex items-center justify-center transition-colors"
                >
                  Contact Sales <ChevronRight className="w-4 h-4 ml-2" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Security Section */}
      <section className="py-16 px-4 bg-[#1A1A2E]">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-center text-white mb-12">{t('builtWithSecurity')}</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {securityFeatures.map((feature, index) => (
              <div key={index} className="bg-white/10 backdrop-blur-sm rounded-xl p-5 border border-white/20">
                <div className="flex items-start gap-3">
                  <feature.icon className="w-6 h-6 text-[#378ADD] flex-shrink-0" />
                  <p className="text-white">{feature.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-16 px-4 bg-gray-50">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">{t('testimonials')}</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {testimonials.map((testimonial, index) => (
              <div key={index} className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
                <div className="flex gap-4">
                  <div className="w-12 h-12 bg-[#378ADD]/10 rounded-full flex items-center justify-center flex-shrink-0">
                    <Users className="w-6 h-6 text-[#378ADD]" />
                  </div>
                  <div>
                    <p className="text-gray-700 italic mb-3">"{testimonial.text}"</p>
                    <p className="text-gray-500 text-sm font-medium">— {testimonial.name}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 px-4 bg-gradient-to-br from-[#378ADD] to-[#534AB7] text-white">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Start Protecting Your Children Today
          </h2>
          <p className="text-xl text-white/90 mb-8">
            Join thousands of families across Africa using GUARDIAN to keep their children safe online.
          </p>
          <Link
            to="/auth"
            className="inline-block px-8 py-4 bg-white text-[#378ADD] font-bold text-lg rounded-xl hover:bg-gray-100 transition-colors shadow-lg"
          >
            {t('startFreeTrial')} <ChevronRight className="w-5 h-5 inline ml-2" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#1A1A2E] text-white py-12 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6 mb-8">
            <div className="flex items-center gap-2">
              <Shield className="w-8 h-8 text-[#378ADD]" />
              <span className="text-xl font-bold">{t('guardian')}</span>
            </div>
            <div className="flex items-center gap-6 text-sm">
              <a href="#" className="text-gray-400 hover:text-white transition-colors">{t('privacyPolicy')}</a>
              <a href="#" className="text-gray-400 hover:text-white transition-colors">{t('termsOfService')}</a>
              <a href="#" className="text-gray-400 hover:text-white transition-colors">{t('securityReport')}</a>
            </div>
          </div>
          <div className="border-t border-white/10 pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-sm">
            <p className="text-gray-400">
              {t('contact')}: <a href="mailto:guardian@corp.cm" className="text-[#378ADD] hover:underline">guardian@corp.cm</a>
            </p>
            <p className="text-gray-500">{t('guardianCorp')}</p>
          </div>
        </div>
      </footer>
    </div>
  );
}