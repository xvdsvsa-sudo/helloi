import { createContext, useContext, useState } from 'react';

type Language = 'en' | 'de' | 'es' | 'fr';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const translations: Record<Language, Record<string, string>> = {
  en: {
    'nav.home': 'Home',
    'nav.features': 'Features',
    'nav.pricing': 'Pricing',
    'nav.login': 'Login',
    'nav.signup': 'Sign Up',
    'hero.title': 'AI-Powered Education for Everyone',
    'hero.subtitle': 'Personalized learning, automated assessments, and intelligent tutoring for students, teachers, and administrators.',
    'hero.cta.start': 'Start Free Trial',
    'hero.cta.demo': 'Watch Demo',
  },
  de: {
    'nav.home': 'Startseite',
    'nav.features': 'Funktionen',
    'nav.pricing': 'Preise',
    'nav.login': 'Anmelden',
    'nav.signup': 'Registrieren',
    'hero.title': 'KI-gestützte Bildung für alle',
    'hero.subtitle': 'Personalisiertes Lernen, automatisierte Bewertungen und intelligentes Tutoring.',
    'hero.cta.start': 'Kostenlos testen',
    'hero.cta.demo': 'Demo ansehen',
  },
  es: {
    'nav.home': 'Inicio',
    'nav.features': 'Características',
    'nav.pricing': 'Precios',
    'nav.login': 'Iniciar sesión',
    'nav.signup': 'Registrarse',
    'hero.title': 'Educación impulsada por IA para todos',
    'hero.subtitle': 'Aprendizaje personalizado, evaluaciones automatizadas y tutoría inteligente.',
    'hero.cta.start': 'Prueba gratuita',
    'hero.cta.demo': 'Ver demo',
  },
  fr: {
    'nav.home': 'Accueil',
    'nav.features': 'Fonctionnalités',
    'nav.pricing': 'Tarifs',
    'nav.login': 'Connexion',
    'nav.signup': 'S\'inscrire',
    'hero.title': 'Éducation alimentée par l\'IA pour tous',
    'hero.subtitle': 'Apprentissage personnalisé, évaluations automatisées et tutorat intelligent.',
    'hero.cta.start': 'Essai gratuit',
    'hero.cta.demo': 'Voir la démo',
  },
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguage] = useState<Language>(() => {
    const stored = localStorage.getItem('language') as Language;
    return stored || 'en';
  });

  const t = (key: string): string => {
    return translations[language][key] || key;
  };

  const handleSetLanguage = (lang: Language) => {
    setLanguage(lang);
    localStorage.setItem('language', lang);
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage: handleSetLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within LanguageProvider');
  }
  return context;
}
