import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Shield, Wifi, Lock, Hand, Activity, CheckCircle, ChevronRight, Smartphone, Scan, Target } from 'lucide-react';
import LanguageToggle from '../components/common/LanguageToggle';

export default function SetupWizard() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(0);
  const [status, setStatus] = useState({
    vpn: 'pending',
    ssl: 'pending',
    handScan: 'pending',
    behavioral: 'pending',
    complete: false
  });

  const steps = [
    { id: 'vpn', icon: Wifi, title: t('vpnPermission'), titleFr: t('vpnPermissionFr') },
    { id: 'ssl', icon: Lock, title: t('sslCertificate'), titleFr: t('sslCertificateFr') },
    { id: 'handScan', icon: Hand, title: t('handScan'), titleFr: t('handScanFr') },
    { id: 'behavioral', icon: Activity, title: t('behavioralCalibration'), titleFr: t('behavioralCalibrationFr') },
    { id: 'complete', icon: CheckCircle, title: t('setupComplete'), titleFr: t('setupComplete') }
  ];

  const handleNext = () => {
    const stepId = steps[currentStep].id;

    if (stepId === 'vpn') {
      setStatus(prev => ({ ...prev, vpn: 'installing' }));
      setTimeout(() => {
        setStatus(prev => ({ ...prev, vpn: 'installed' }));
        setTimeout(() => setCurrentStep(1), 500);
      }, 2000);
    } else if (stepId === 'ssl') {
      setStatus(prev => ({ ...prev, ssl: 'installing' }));
      setTimeout(() => {
        setStatus(prev => ({ ...prev, ssl: 'installed' }));
        setTimeout(() => setCurrentStep(2), 500);
      }, 2000);
    } else if (stepId === 'handScan') {
      // Skip to next (user can skip hand scan)
      setStatus(prev => ({ ...prev, handScan: 'skipped' }));
      setCurrentStep(3);
    } else if (stepId === 'behavioral') {
      setStatus(prev => ({ ...prev, behavioral: 'complete' }));
      setTimeout(() => setCurrentStep(4), 500);
    } else {
      navigate('/dashboard');
    }
  };

  const handleSkip = () => {
    if (steps[currentStep].id === 'handScan') {
      setStatus(prev => ({ ...prev, handScan: 'skipped' }));
      setCurrentStep(3);
    }
  };

  return (
    <div className="min-h-screen bg-[#1A1A2E]">
      {/* Header */}
      <div className="fixed top-0 left-0 right-0 bg-[#1A1A2E] border-b border-white/10 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Shield className="w-8 h-8 text-[#378ADD]" />
            <span className="text-xl font-bold text-white">{t('guardian')}</span>
          </div>
          <LanguageToggle />
        </div>
      </div>

      {/* Progress Bar */}
      <div className="fixed top-[72px] left-0 right-0 bg-[#1A1A2E] z-10 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-between mb-2">
            {steps.map((step, index) => (
              <div key={step.id} className="flex items-center">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${
                  index < currentStep ? 'bg-[#2DC653] text-white' :
                  index === currentStep ? 'bg-[#378ADD] text-white' :
                  'bg-white/20 text-white/50'
                }`}>
                  {index < currentStep ? <CheckCircle className="w-5 h-5" /> : index + 1}
                </div>
                {index < steps.length - 1 && (
                  <div className={`w-24 h-1 ${
                    index < currentStep ? 'bg-[#2DC653]' : 'bg-white/20'
                  }`} />
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="pt-32 pb-24 px-4">
        <div className="max-w-2xl mx-auto">
          {/* Step 1: VPN Permission */}
          {currentStep === 0 && (
            <div className="text-center space-y-6">
              <div className="w-32 h-32 mx-auto bg-[#378ADD]/20 rounded-full flex items-center justify-center">
                <Wifi className="w-16 h-16 text-[#378ADD]" />
              </div>
              <div>
                <h2 className="text-3xl font-bold text-white mb-2">{t('vpnPermission')}</h2>
                <p className="text-gray-400">{t('vpnPermissionFr')}</p>
              </div>

              <div className="bg-white/10 rounded-xl p-6 text-left space-y-4">
                <div className="flex items-start gap-3">
                  <Smartphone className="w-6 h-6 text-[#378ADD] flex-shrink-0 mt-1" />
                  <div>
                    <p className="text-white font-medium">Phone with shield visualization</p>
                    <p className="text-gray-400 text-sm">Animated network lines showing traffic interception</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-sm text-[#2DC653]">
                  <Shield className="w-4 h-4" />
                  <span>{t('onDeviceBadge')}</span>
                </div>
                <p className="text-gray-500 text-sm">
                  Uses Android's official VpnService API. No data leaves your device.
                </p>
              </div>

              <button
                onClick={handleNext}
                disabled={status.vpn === 'installing'}
                className="w-full py-4 bg-[#378ADD] hover:bg-[#378ADD]/90 text-white font-semibold rounded-xl transition-colors disabled:opacity-50"
              >
                {status.vpn === 'installing' ? (
                  <span className="flex items-center justify-center gap-2">
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    {t('installing')}...
                  </span>
                ) : (
                  t('activateVpnProtection')
                )}
              </button>
            </div>
          )}

          {/* Step 2: SSL Certificate */}
          {currentStep === 1 && (
            <div className="text-center space-y-6">
              <div className="w-32 h-32 mx-auto bg-[#378ADD]/20 rounded-full flex items-center justify-center">
                <Lock className="w-16 h-16 text-[#378ADD]" />
              </div>
              <div>
                <h2 className="text-3xl font-bold text-white mb-2">{t('sslCertificate')}</h2>
                <p className="text-gray-400">{t('sslCertificateFr')}</p>
              </div>

              {/* Instructions */}
              <div className="bg-white/10 rounded-xl p-6 text-left space-y-3">
                <p className="text-white font-medium">{t('instructions')}:</p>
                {[
                  'Tap "Install Certificate" below',
                  'Enter your phone PIN when prompted',
                  'Name it "GUARDIAN Security CA"',
                  'Tap OK to confirm'
                ].map((instruction, index) => (
                  <div key={index} className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-full bg-[#378ADD] text-white flex items-center justify-center text-sm font-bold flex-shrink-0">
                      {index + 1}
                    </div>
                    <p className="text-gray-300 pt-0.5">{instruction}</p>
                  </div>
                ))}
              </div>

              {/* Certificate Info */}
              <div className="bg-white/10 rounded-xl p-4 text-left">
                <p className="text-white font-medium mb-3">{t('certificateInfo')}:</p>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-400">{t('issuer')}:</span>
                    <span className="text-white">GUARDIAN Security CA</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">{t('validFor')}:</span>
                    <span className="text-white">365 days</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">{t('encryption')}:</span>
                    <span className="text-white">RSA 2048-bit</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">{t('status')}:</span>
                    <span className={`font-bold ${
                      status.ssl === 'installed' ? 'text-[#2DC653]' :
                      status.ssl === 'installing' ? 'text-[#F4A261]' :
                      'text-white'
                    }`}>
                      {status.ssl === 'installed' ? t('installed') :
                       status.ssl === 'installing' ? t('installing') :
                       t('pending')}
                    </span>
                  </div>
                </div>
              </div>

              <button
                onClick={handleNext}
                disabled={status.ssl === 'installing' || status.ssl === 'installed'}
                className="w-full py-4 bg-[#378ADD] hover:bg-[#378ADD]/90 text-white font-semibold rounded-xl transition-colors disabled:opacity-50"
              >
                {status.ssl === 'installing' ? (
                  <span className="flex items-center justify-center gap-2">
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    {t('installing')}...
                  </span>
                ) : status.ssl === 'installed' ? (
                  <span className="flex items-center justify-center gap-2">
                    <CheckCircle className="w-5 h-5" />
                    {t('installed')}
                  </span>
                ) : (
                  t('installCertificate')
                )}
              </button>
            </div>
          )}

          {/* Step 3: Hand Scan */}
          {currentStep === 2 && (
            <div className="text-center space-y-6">
              <div className="w-32 h-32 mx-auto bg-[#534AB7]/20 rounded-full flex items-center justify-center">
                <Hand className="w-16 h-16 text-[#534AB7]" />
              </div>
              <div>
                <h2 className="text-3xl font-bold text-white mb-2">{t('handScan')}</h2>
                <p className="text-gray-400">{t('handScanFr')}</p>
              </div>

              {/* Camera View Placeholder */}
              <div className="relative w-full max-w-sm mx-auto aspect-[4/3] bg-black/50 rounded-xl overflow-hidden border-4 border-[#2DC653]">
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-48 h-48 border-4 border-[#2DC653] rounded-lg animate-pulse opacity-50" />
                  <Scan className="absolute w-24 h-24 text-[#2DC653] opacity-30" />
                </div>
                <p className="absolute bottom-4 left-0 right-0 text-center text-white text-sm">
                  {t('placeHandInFrame')}
                </p>
              </div>

              {/* Quality Checks */}
              <div className="grid grid-cols-2 gap-3 max-w-sm mx-auto">
                {[
                  { label: t('handDetected'), checked: false },
                  { label: t('lightingSufficient'), checked: false },
                  { label: t('distanceOptimal'), checked: false },
                  { label: t('livenessConfirmed'), checked: false }
                ].map((check, index) => (
                  <div key={index} className="flex items-center gap-2 bg-white/10 rounded-lg p-2">
                    {check.checked ? (
                      <CheckCircle className="w-4 h-4 text-[#2DC653]" />
                    ) : (
                      <div className="w-4 h-4 rounded-full border border-gray-500" />
                    )}
                    <span className="text-sm text-gray-300">{check.label}</span>
                  </div>
                ))}
              </div>

              <p className="text-sm text-gray-500">{t('onlyGeometricStored')}</p>

              <div className="flex gap-3">
                <button
                  onClick={handleSkip}
                  className="flex-1 py-4 bg-white/10 hover:bg-white/20 text-white font-semibold rounded-xl transition-colors"
                >
                  {t('usePinInstead')}
                </button>
                <button
                  onClick={handleNext}
                  className="flex-1 py-4 bg-[#534AB7] hover:bg-[#534AB7]/90 text-white font-semibold rounded-xl transition-colors"
                >
                  {t('register')} <ChevronRight className="w-4 h-4 inline ml-1" />
                </button>
              </div>
            </div>
          )}

          {/* Step 4: Behavioral Calibration */}
          {currentStep === 3 && (
            <div className="text-center space-y-6">
              <div className="w-32 h-32 mx-auto bg-[#534AB7]/20 rounded-full flex items-center justify-center">
                <Target className="w-16 h-16 text-[#534AB7]" />
              </div>
              <div>
                <h2 className="text-3xl font-bold text-white mb-2">{t('behavioralCalibration')}</h2>
                <p className="text-gray-400">{t('behavioralCalibrationFr')}</p>
              </div>

              <p className="text-gray-300">{t('tapTargets')}</p>

              {/* Calibration Progress */}
              <div className="bg-white/10 rounded-xl p-6 space-y-4">
                <div className="w-full bg-gray-700 h-3 rounded-full overflow-hidden">
                  <div className="h-full bg-[#534AB7] transition-all" style={{ width: '0%' }} />
                </div>

                {[
                  { label: t('touchPressure'), value: 'calibrating...' },
                  { label: t('typingSpeed'), value: 'calibrating...' },
                  { label: t('motionSignature'), value: 'calibrating...' }
                ].map((metric, index) => (
                  <div key={index} className="flex justify-between items-center">
                    <span className="text-gray-400">{metric.label}:</span>
                    <span className="text-white">{metric.value}</span>
                  </div>
                ))}
              </div>

              <button
                onClick={handleNext}
                className="w-full py-4 bg-[#534AB7] hover:bg-[#534AB7]/90 text-white font-semibold rounded-xl transition-colors"
              >
                {t('continue')} <ChevronRight className="w-4 h-4 inline ml-1" />
              </button>
            </div>
          )}

          {/* Step 5: Complete */}
          {currentStep === 4 && (
            <div className="text-center space-y-6">
              <div className="w-32 h-32 mx-auto bg-[#2DC653]/20 rounded-full flex items-center justify-center">
                <CheckCircle className="w-16 h-16 text-[#2DC653]" />
              </div>
              <div>
                <h2 className="text-3xl font-bold text-white mb-2">{t('setupComplete')}</h2>
              </div>

              {/* Security Summary Card */}
              <div className="bg-white/10 rounded-xl p-6 text-left space-y-3">
                <p className="text-white font-medium mb-4">{t('securitySystemsStatus')}:</p>

                {[
                  { label: t('vpnTunnel'), status: 'active', icon: Wifi },
                  { label: t('sslActive'), status: `installed (365 ${t('days')})`, icon: Lock },
                  { label: t('handScanStatus'), status: status.handScan === 'skipped' ? 'skipped' : 'registered', icon: Hand },
                  { label: t('behavioralProfile'), status: 'calibrated', icon: Activity },
                  { label: t('encryption'), status: 'enabled', icon: Lock },
                  { label: t('privacy'), status: '100% on-device', icon: Shield }
                ].map((item, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-5 h-5 text-[#2DC653]" />
                      <span className="text-gray-300">{item.label}:</span>
                    </div>
                    <span className="text-white font-medium capitalize">{item.status}</span>
                  </div>
                ))}
              </div>

              <button
                onClick={handleNext}
                className="w-full py-4 bg-[#2DC653] hover:bg-[#2DC653]/90 text-white font-bold rounded-xl transition-colors text-lg"
              >
                {t('startProtecting')} <ChevronRight className="w-5 h-5 inline ml-1" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}