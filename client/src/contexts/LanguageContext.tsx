import { createContext, useContext, useState } from 'react';

type Language = 'en' | 'de' | 'es' | 'fr';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const translations: Record<Language, Record<string, string>> = {
  en: {
    // Navigation
    'nav.home': 'Home',
    'nav.features': 'Features',
    'nav.pricing': 'Pricing',
    'nav.login': 'Login',
    'nav.signup': 'Sign Up',
    'nav.dashboard': 'Dashboard',
    'nav.quizzes': 'Quizzes',
    'nav.community': 'Community',
    'nav.resources': 'Resources',
    'nav.analytics': 'Analytics',
    'nav.profile': 'Profile',
    'nav.settings': 'Settings',
    'nav.logout': 'Logout',
    
    // Hero Section
    'hero.title': 'AI-Powered Education for Everyone',
    'hero.subtitle': 'Personalized learning, automated assessments, and intelligent tutoring for students, teachers, and administrators.',
    'hero.cta.start': 'Start Free Trial',
    'hero.cta.demo': 'Watch Demo',
    
    // Auth
    'auth.email': 'Email',
    'auth.password': 'Password',
    'auth.confirmPassword': 'Confirm Password',
    'auth.username': 'Username',
    'auth.fullName': 'Full Name',
    'auth.rememberMe': 'Remember me',
    'auth.forgotPassword': 'Forgot password?',
    'auth.noAccount': 'Don\'t have an account?',
    'auth.haveAccount': 'Already have an account?',
    'auth.signIn': 'Sign In',
    'auth.signUp': 'Sign Up',
    'auth.signOut': 'Sign Out',
    
    // Common
    'common.save': 'Save',
    'common.cancel': 'Cancel',
    'common.delete': 'Delete',
    'common.edit': 'Edit',
    'common.create': 'Create',
    'common.update': 'Update',
    'common.search': 'Search',
    'common.filter': 'Filter',
    'common.loading': 'Loading...',
    'common.error': 'Error',
    'common.success': 'Success',
    'common.confirm': 'Confirm',
    'common.close': 'Close',
    'common.back': 'Back',
    'common.next': 'Next',
    'common.submit': 'Submit',
    'common.view': 'View',
    'common.download': 'Download',
    'common.upload': 'Upload',
    
    // Dashboard
    'dashboard.welcome': 'Welcome back',
    'dashboard.overview': 'Overview',
    'dashboard.recentActivity': 'Recent Activity',
    'dashboard.upcomingQuizzes': 'Upcoming Quizzes',
    'dashboard.progress': 'Progress',
    'dashboard.performance': 'Performance',
    
    // Quizzes
    'quiz.title': 'Quizzes',
    'quiz.create': 'Create Quiz',
    'quiz.take': 'Take Quiz',
    'quiz.results': 'Results',
    'quiz.score': 'Score',
    'quiz.questions': 'Questions',
    'quiz.timeLimit': 'Time Limit',
    'quiz.difficulty': 'Difficulty',
    'quiz.easy': 'Easy',
    'quiz.medium': 'Medium',
    'quiz.hard': 'Hard',
    
    // Settings
    'settings.title': 'Settings',
    'settings.account': 'Account',
    'settings.profile': 'Profile',
    'settings.preferences': 'Preferences',
    'settings.language': 'Language',
    'settings.theme': 'Theme',
    'settings.notifications': 'Notifications',
    'settings.privacy': 'Privacy',
    'settings.security': 'Security',
    
    // Chatbot
    'chatbot.title': 'AI Tutor',
    'chatbot.placeholder': 'Ask me anything...',
    'chatbot.thinking': 'AI is thinking...',
    'chatbot.error': 'Failed to get AI response',
    'chatbot.disclaimer': 'AI responses may not always be accurate. Verify important information.',
  },
  de: {
    // Navigation
    'nav.home': 'Startseite',
    'nav.features': 'Funktionen',
    'nav.pricing': 'Preise',
    'nav.login': 'Anmelden',
    'nav.signup': 'Registrieren',
    'nav.dashboard': 'Dashboard',
    'nav.quizzes': 'Quiz',
    'nav.community': 'Community',
    'nav.resources': 'Ressourcen',
    'nav.analytics': 'Analytik',
    'nav.profile': 'Profil',
    'nav.settings': 'Einstellungen',
    'nav.logout': 'Abmelden',
    
    // Hero Section
    'hero.title': 'KI-gestützte Bildung für alle',
    'hero.subtitle': 'Personalisiertes Lernen, automatisierte Bewertungen und intelligentes Tutoring.',
    'hero.cta.start': 'Kostenlos testen',
    'hero.cta.demo': 'Demo ansehen',
    
    // Auth
    'auth.email': 'E-Mail',
    'auth.password': 'Passwort',
    'auth.confirmPassword': 'Passwort bestätigen',
    'auth.username': 'Benutzername',
    'auth.fullName': 'Vollständiger Name',
    'auth.rememberMe': 'Angemeldet bleiben',
    'auth.forgotPassword': 'Passwort vergessen?',
    'auth.noAccount': 'Noch kein Konto?',
    'auth.haveAccount': 'Bereits ein Konto?',
    'auth.signIn': 'Anmelden',
    'auth.signUp': 'Registrieren',
    'auth.signOut': 'Abmelden',
    
    // Common
    'common.save': 'Speichern',
    'common.cancel': 'Abbrechen',
    'common.delete': 'Löschen',
    'common.edit': 'Bearbeiten',
    'common.create': 'Erstellen',
    'common.update': 'Aktualisieren',
    'common.search': 'Suchen',
    'common.filter': 'Filtern',
    'common.loading': 'Lädt...',
    'common.error': 'Fehler',
    'common.success': 'Erfolg',
    'common.confirm': 'Bestätigen',
    'common.close': 'Schließen',
    'common.back': 'Zurück',
    'common.next': 'Weiter',
    'common.submit': 'Absenden',
    'common.view': 'Ansehen',
    'common.download': 'Herunterladen',
    'common.upload': 'Hochladen',
    
    // Dashboard
    'dashboard.welcome': 'Willkommen zurück',
    'dashboard.overview': 'Übersicht',
    'dashboard.recentActivity': 'Letzte Aktivität',
    'dashboard.upcomingQuizzes': 'Kommende Quiz',
    'dashboard.progress': 'Fortschritt',
    'dashboard.performance': 'Leistung',
    
    // Quizzes
    'quiz.title': 'Quiz',
    'quiz.create': 'Quiz erstellen',
    'quiz.take': 'Quiz starten',
    'quiz.results': 'Ergebnisse',
    'quiz.score': 'Punktzahl',
    'quiz.questions': 'Fragen',
    'quiz.timeLimit': 'Zeitlimit',
    'quiz.difficulty': 'Schwierigkeit',
    'quiz.easy': 'Einfach',
    'quiz.medium': 'Mittel',
    'quiz.hard': 'Schwer',
    
    // Settings
    'settings.title': 'Einstellungen',
    'settings.account': 'Konto',
    'settings.profile': 'Profil',
    'settings.preferences': 'Präferenzen',
    'settings.language': 'Sprache',
    'settings.theme': 'Theme',
    'settings.notifications': 'Benachrichtigungen',
    'settings.privacy': 'Datenschutz',
    'settings.security': 'Sicherheit',
    
    // Chatbot
    'chatbot.title': 'KI-Tutor',
    'chatbot.placeholder': 'Frag mich etwas...',
    'chatbot.thinking': 'KI denkt nach...',
    'chatbot.error': 'KI-Antwort konnte nicht abgerufen werden',
    'chatbot.disclaimer': 'KI-Antworten sind möglicherweise nicht immer korrekt. Überprüfen Sie wichtige Informationen.',
  },
  es: {
    // Navigation
    'nav.home': 'Inicio',
    'nav.features': 'Características',
    'nav.pricing': 'Precios',
    'nav.login': 'Iniciar sesión',
    'nav.signup': 'Registrarse',
    'nav.dashboard': 'Panel',
    'nav.quizzes': 'Cuestionarios',
    'nav.community': 'Comunidad',
    'nav.resources': 'Recursos',
    'nav.analytics': 'Analítica',
    'nav.profile': 'Perfil',
    'nav.settings': 'Configuración',
    'nav.logout': 'Cerrar sesión',
    
    // Hero Section
    'hero.title': 'Educación impulsada por IA para todos',
    'hero.subtitle': 'Aprendizaje personalizado, evaluaciones automatizadas y tutoría inteligente.',
    'hero.cta.start': 'Prueba gratuita',
    'hero.cta.demo': 'Ver demo',
    
    // Auth
    'auth.email': 'Correo electrónico',
    'auth.password': 'Contraseña',
    'auth.confirmPassword': 'Confirmar contraseña',
    'auth.username': 'Nombre de usuario',
    'auth.fullName': 'Nombre completo',
    'auth.rememberMe': 'Recordarme',
    'auth.forgotPassword': '¿Olvidaste tu contraseña?',
    'auth.noAccount': '¿No tienes cuenta?',
    'auth.haveAccount': '¿Ya tienes cuenta?',
    'auth.signIn': 'Iniciar sesión',
    'auth.signUp': 'Registrarse',
    'auth.signOut': 'Cerrar sesión',
    
    // Common
    'common.save': 'Guardar',
    'common.cancel': 'Cancelar',
    'common.delete': 'Eliminar',
    'common.edit': 'Editar',
    'common.create': 'Crear',
    'common.update': 'Actualizar',
    'common.search': 'Buscar',
    'common.filter': 'Filtrar',
    'common.loading': 'Cargando...',
    'common.error': 'Error',
    'common.success': 'Éxito',
    'common.confirm': 'Confirmar',
    'common.close': 'Cerrar',
    'common.back': 'Atrás',
    'common.next': 'Siguiente',
    'common.submit': 'Enviar',
    'common.view': 'Ver',
    'common.download': 'Descargar',
    'common.upload': 'Subir',
    
    // Dashboard
    'dashboard.welcome': 'Bienvenido de nuevo',
    'dashboard.overview': 'Resumen',
    'dashboard.recentActivity': 'Actividad reciente',
    'dashboard.upcomingQuizzes': 'Próximos cuestionarios',
    'dashboard.progress': 'Progreso',
    'dashboard.performance': 'Rendimiento',
    
    // Quizzes
    'quiz.title': 'Cuestionarios',
    'quiz.create': 'Crear cuestionario',
    'quiz.take': 'Realizar cuestionario',
    'quiz.results': 'Resultados',
    'quiz.score': 'Puntuación',
    'quiz.questions': 'Preguntas',
    'quiz.timeLimit': 'Límite de tiempo',
    'quiz.difficulty': 'Dificultad',
    'quiz.easy': 'Fácil',
    'quiz.medium': 'Medio',
    'quiz.hard': 'Difícil',
    
    // Settings
    'settings.title': 'Configuración',
    'settings.account': 'Cuenta',
    'settings.profile': 'Perfil',
    'settings.preferences': 'Preferencias',
    'settings.language': 'Idioma',
    'settings.theme': 'Tema',
    'settings.notifications': 'Notificaciones',
    'settings.privacy': 'Privacidad',
    'settings.security': 'Seguridad',
    
    // Chatbot
    'chatbot.title': 'Tutor IA',
    'chatbot.placeholder': 'Pregúntame cualquier cosa...',
    'chatbot.thinking': 'La IA está pensando...',
    'chatbot.error': 'No se pudo obtener respuesta de la IA',
    'chatbot.disclaimer': 'Las respuestas de la IA pueden no ser siempre precisas. Verifique la información importante.',
  },
  fr: {
    // Navigation
    'nav.home': 'Accueil',
    'nav.features': 'Fonctionnalités',
    'nav.pricing': 'Tarifs',
    'nav.login': 'Connexion',
    'nav.signup': 'S\'inscrire',
    'nav.dashboard': 'Tableau de bord',
    'nav.quizzes': 'Quiz',
    'nav.community': 'Communauté',
    'nav.resources': 'Ressources',
    'nav.analytics': 'Analytique',
    'nav.profile': 'Profil',
    'nav.settings': 'Paramètres',
    'nav.logout': 'Déconnexion',
    
    // Hero Section
    'hero.title': 'Éducation alimentée par l\'IA pour tous',
    'hero.subtitle': 'Apprentissage personnalisé, évaluations automatisées et tutorat intelligent.',
    'hero.cta.start': 'Essai gratuit',
    'hero.cta.demo': 'Voir la démo',
    
    // Auth
    'auth.email': 'Email',
    'auth.password': 'Mot de passe',
    'auth.confirmPassword': 'Confirmer le mot de passe',
    'auth.username': 'Nom d\'utilisateur',
    'auth.fullName': 'Nom complet',
    'auth.rememberMe': 'Se souvenir de moi',
    'auth.forgotPassword': 'Mot de passe oublié?',
    'auth.noAccount': 'Pas de compte?',
    'auth.haveAccount': 'Vous avez déjà un compte?',
    'auth.signIn': 'Se connecter',
    'auth.signUp': 'S\'inscrire',
    'auth.signOut': 'Se déconnecter',
    
    // Common
    'common.save': 'Enregistrer',
    'common.cancel': 'Annuler',
    'common.delete': 'Supprimer',
    'common.edit': 'Modifier',
    'common.create': 'Créer',
    'common.update': 'Mettre à jour',
    'common.search': 'Rechercher',
    'common.filter': 'Filtrer',
    'common.loading': 'Chargement...',
    'common.error': 'Erreur',
    'common.success': 'Succès',
    'common.confirm': 'Confirmer',
    'common.close': 'Fermer',
    'common.back': 'Retour',
    'common.next': 'Suivant',
    'common.submit': 'Soumettre',
    'common.view': 'Voir',
    'common.download': 'Télécharger',
    'common.upload': 'Téléverser',
    
    // Dashboard
    'dashboard.welcome': 'Bon retour',
    'dashboard.overview': 'Aperçu',
    'dashboard.recentActivity': 'Activité récente',
    'dashboard.upcomingQuizzes': 'Quiz à venir',
    'dashboard.progress': 'Progrès',
    'dashboard.performance': 'Performance',
    
    // Quizzes
    'quiz.title': 'Quiz',
    'quiz.create': 'Créer un quiz',
    'quiz.take': 'Passer le quiz',
    'quiz.results': 'Résultats',
    'quiz.score': 'Score',
    'quiz.questions': 'Questions',
    'quiz.timeLimit': 'Limite de temps',
    'quiz.difficulty': 'Difficulté',
    'quiz.easy': 'Facile',
    'quiz.medium': 'Moyen',
    'quiz.hard': 'Difficile',
    
    // Settings
    'settings.title': 'Paramètres',
    'settings.account': 'Compte',
    'settings.profile': 'Profil',
    'settings.preferences': 'Préférences',
    'settings.language': 'Langue',
    'settings.theme': 'Thème',
    'settings.notifications': 'Notifications',
    'settings.privacy': 'Confidentialité',
    'settings.security': 'Sécurité',
    
    // Chatbot
    'chatbot.title': 'Tuteur IA',
    'chatbot.placeholder': 'Demandez-moi n\'importe quoi...',
    'chatbot.thinking': 'L\'IA réfléchit...',
    'chatbot.error': 'Impossible d\'obtenir une réponse de l\'IA',
    'chatbot.disclaimer': 'Les réponses de l\'IA peuvent ne pas toujours être exactes. Vérifiez les informations importantes.',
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
