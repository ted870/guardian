import { useTranslation } from 'react-i18next';
import { Globe } from 'lucide-react';

export default function LanguageToggle() {
  const { i18n } = useTranslation();

  const toggleLanguage = () => {
    const newLang = i18n.language === 'en' ? 'fr' : 'en';
    i18n.changeLanguage(newLang);
  };

  return (
    <button
      onClick={toggleLanguage}
      className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 rounded-full transition-all text-white font-medium text-sm"
    >
      <Globe className="w-4 h-4" />
      <span>{i18n.language === 'en' ? 'EN' : 'FR'}</span>
      <span className="text-white/50">|</span>
      <span className="text-white/70">{i18n.language === 'en' ? 'FR' : 'EN'}</span>
    </button>
  );
}