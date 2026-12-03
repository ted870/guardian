import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Shield, Eye, EyeOff, CheckCircle, AlertCircle } from 'lucide-react';
import LanguageToggle from '../components/common/LanguageToggle';
import { useAuth } from '../contexts/AuthContext';

export default function AuthPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { signIn, signUp } = useAuth();

  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState<'parent' | 'school_admin'>('parent');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const passwordChecks = {
    length: password.length >= 8,
    uppercase: /[A-Z]/.test(password),
    number: /[0-9]/.test(password),
    special: /[!@#$%^&*(),.?":{}|<>]/.test(password)
  };

  const allPasswordChecksPassed = Object.values(passwordChecks).every(Boolean);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (isLogin) {
        const { error: signInError } = await signIn(email, password);
        if (signInError) throw signInError;
        navigate('/dashboard');
      } else {
        if (!allPasswordChecksPassed) {
          throw new Error('Password does not meet requirements');
        }
        if (password !== confirmPassword) {
          throw new Error('Passwords do not match');
        }
        const { error: signUpError } = await signUp(email, password, name, role);
        if (signUpError) throw signUpError;
        navigate('/setup');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#1A1A2E] flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 mb-4">
            <Shield className="w-12 h-12 text-[#378ADD]" />
            <span className="text-3xl font-bold text-white">{t('guardian')}</span>
          </Link>
          <p className="text-gray-400 text-sm">{t('tagline')}</p>
        </div>

        {/* Auth Card */}
        <div className="bg-white rounded-xl shadow-xl overflow-hidden">
          {/* Language Toggle */}
          <div className="px-6 pt-4 flex justify-end">
            <LanguageToggle />
          </div>

          {/* Tabs */}
          <div className="flex border-b border-gray-200">
            <button
              onClick={() => { setIsLogin(true); setError(null); }}
              className={`flex-1 py-3 font-semibold transition-colors ${
                isLogin ? 'text-[#378ADD] border-b-2 border-[#378ADD]' : 'text-gray-500'
              }`}
            >
              {t('login')}
            </button>
            <button
              onClick={() => { setIsLogin(false); setError(null); }}
              className={`flex-1 py-3 font-semibold transition-colors ${
                !isLogin ? 'text-[#378ADD] border-b-2 border-[#378ADD]' : 'text-gray-500'
              }`}
            >
              {t('register')}
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            {!isLogin && (
              <>
                {/* Name Field */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {t('name')}
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#378ADD] focus:border-transparent"
                    placeholder="Enter your name"
                  />
                </div>

                {/* Role Selection */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Account Type
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setRole('parent')}
                      className={`p-3 rounded-lg border-2 transition-colors ${
                        role === 'parent'
                          ? 'border-[#378ADD] bg-[#378ADD]/10'
                          : 'border-gray-300 hover:border-gray-400'
                      }`}
                    >
                      <div className="font-semibold text-gray-900">{t('parent')}</div>
                      <div className="text-xs text-gray-500">Family account</div>
                    </button>
                    <button
                      type="button"
                      onClick={() => setRole('school_admin')}
                      className={`p-3 rounded-lg border-2 transition-colors ${
                        role === 'school_admin'
                          ? 'border-[#378ADD] bg-[#378ADD]/10'
                          : 'border-gray-300 hover:border-gray-400'
                      }`}
                    >
                      <div className="font-semibold text-gray-900">{t('schoolAdmin')}</div>
                      <div className="text-xs text-gray-500">B2B account</div>
                    </button>
                  </div>
                </div>
              </>
            )}

            {/* Email Field */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {t('email')}
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#378ADD] focus:border-transparent"
                placeholder="you@example.com"
              />
            </div>

            {/* Password Field */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {t('password')}
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#378ADD] focus:border-transparent pr-10"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            {/* Password Requirements - Register only */}
            {!isLogin && (
              <div className="space-y-2 p-3 bg-gray-50 rounded-lg">
                <p className="text-sm font-medium text-gray-700">{t('passwordRequirements')}</p>
                <div className="grid grid-cols-2 gap-2">
                  {Object.entries({
                    [t('min8Chars')]: passwordChecks.length,
                    [t('oneUppercase')]: passwordChecks.uppercase,
                    [t('oneNumber')]: passwordChecks.number,
                    [t('oneSpecial')]: passwordChecks.special
                  }).map(([label, passed]) => (
                    <div key={label} className="flex items-center gap-1.5 text-xs">
                      {passed ? (
                        <CheckCircle className="w-3.5 h-3.5 text-[#2DC653]" />
                      ) : (
                        <div className="w-3.5 h-3.5 rounded-full border border-gray-300" />
                      )}
                      <span className={passed ? 'text-[#2DC653]' : 'text-gray-500'}>{label}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Confirm Password - Register only */}
            {!isLogin && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {t('confirmPassword')}
                </label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#378ADD] focus:border-transparent"
                  placeholder="••••••••"
                />
              </div>
            )}

            {/* Error Message */}
            {error && (
              <div className="flex items-center gap-2 p-3 bg-[#E63946]/10 text-[#E63946] rounded-lg">
                <AlertCircle className="w-5 h-5" />
                <p className="text-sm">{error}</p>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-[#378ADD] hover:bg-[#378ADD]/90 text-white font-semibold rounded-lg transition-colors disabled:opacity-50"
            >
              {loading ? t('loading') : isLogin ? t('login') : t('register')}
            </button>

            {/* 14-day trial note - Register only */}
            {!isLogin && (
              <div className="text-center">
                <p className="text-sm text-gray-500">
                  {t('startFreeTrial')} — {t('noCreditCard')}
                </p>
              </div>
            )}

            {/* Forgot Password - Login only */}
            {isLogin && (
              <div className="text-center">
                <button
                  type="button"
                  className="text-sm text-[#378ADD] hover:underline"
                >
                  {t('forgotPassword')}
                </button>
              </div>
            )}

            {/* Switch Auth Mode */}
            <div className="text-center pt-2 border-t border-gray-200">
              <p className="text-sm text-gray-600">
                {isLogin ? t('noAccount') : t('hasAccount')}{' '}
                <button
                  type="button"
                  onClick={() => {
                    setIsLogin(!isLogin);
                    setError(null);
                  }}
                  className="text-[#378ADD] font-semibold hover:underline"
                >
                  {isLogin ? t('register') : t('login')}
                </button>
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}