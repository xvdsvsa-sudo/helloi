import { Moon, Sun, Globe, Bell, User, Menu, LayoutDashboard, MessageSquare } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import { useTheme } from '@/contexts/ThemeContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { useLocation } from 'wouter';
import { useState } from 'react';

interface NavbarProps {
  variant?: 'landing' | 'authenticated';
  userRole?: 'student' | 'teacher' | 'admin';
  userName?: string;
}

export function Navbar({ variant = 'landing', userRole, userName }: NavbarProps) {
  const { theme, toggleTheme } = useTheme();
  const { language, setLanguage, t } = useLanguage();
  const [, setLocation] = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between px-4 md:px-8">
        <div className="flex items-center gap-6">
          <button
            onClick={() => setLocation('/')}
            className="flex items-center gap-2 hover-elevate rounded-md px-2 py-1"
            data-testid="link-home"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary">
              <span className="text-lg font-bold text-primary-foreground">L</span>
            </div>
            <span className="text-xl font-bold tracking-tight">LehrKI</span>
          </button>

          {/* Dashboard button when authenticated and on home page */}
          {variant === 'authenticated' && (
            <Button
              variant="default"
              size="sm"
              onClick={() => {
                if (userRole === 'admin') {
                  setLocation('/dashboard/admin');
                } else if (userRole === 'teacher') {
                  setLocation('/dashboard/teacher');
                } else {
                  setLocation('/dashboard/student');
                }
              }}
              className="gap-2"
              data-testid="button-dashboard"
            >
              <LayoutDashboard className="h-4 w-4" />
              <span className="hidden sm:inline">Dashboard</span>
            </Button>
          )}

          {variant === 'landing' && (
            <nav className="hidden md:flex items-center gap-1">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setLocation('/')}
                data-testid="link-nav-home"
              >
                {t('nav.home')}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })}
                data-testid="link-nav-features"
              >
                {t('nav.features')}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => document.getElementById('pricing')?.scrollIntoView({ behavior: 'smooth' })}
                data-testid="link-nav-pricing"
              >
                {t('nav.pricing')}
              </Button>
            </nav>
          )}
        </div>

        <div className="flex items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" data-testid="button-language">
                <Globe className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => setLanguage('en')} data-testid="button-lang-en">
                English {language === 'en' && '✓'}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setLanguage('de')} data-testid="button-lang-de">
                Deutsch {language === 'de' && '✓'}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setLanguage('es')} data-testid="button-lang-es">
                Español {language === 'es' && '✓'}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setLanguage('fr')} data-testid="button-lang-fr">
                Français {language === 'fr' && '✓'}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <Button
            variant="ghost"
            size="icon"
            onClick={toggleTheme}
            data-testid="button-theme-toggle"
          >
            {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
          </Button>

          {variant === 'authenticated' ? (
            <>
              <Button 
                variant="ghost" 
                size="icon" 
                onClick={() => setLocation('/messages')}
                data-testid="button-messages"
              >
                <MessageSquare className="h-4 w-4" />
              </Button>

              <Button
                variant="ghost"
                size="icon"
                className="relative"
                onClick={() => setLocation('/notifications')}
                data-testid="button-notifications"
              >
                <Bell className="h-4 w-4" />
                <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-destructive" />
              </Button>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="gap-2" data-testid="button-user-menu">
                    <User className="h-4 w-4" />
                    <span className="hidden md:inline">{userName}</span>
                    {userRole && (
                      <Badge variant="secondary" className="text-xs capitalize">
                        {userRole}
                      </Badge>
                    )}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => setLocation('/profile')} data-testid="button-profile">
                    {t('nav.profile')}
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setLocation('/settings')} data-testid="button-settings">
                    {t('nav.settings')}
                  </DropdownMenuItem>
                  {userRole === 'admin' && (
                    <>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={() => setLocation('/dashboard/admin')} data-testid="button-admin">
                        Admin Panel
                      </DropdownMenuItem>
                    </>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => { setLocation('/login'); window.location.reload(); }} data-testid="button-logout">
                    {t('nav.logout')}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : (
            <>
              <Button
                variant="ghost"
                size="sm"
                className="hidden md:inline-flex"
                onClick={() => setLocation('/login')}
                data-testid="button-login"
              >
                {t('nav.login')}
              </Button>
              <Button
                size="sm"
                onClick={() => setLocation('/register')}
                data-testid="button-signup"
              >
                {t('nav.signup')}
              </Button>
            </>
          )}

          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            data-testid="button-mobile-menu"
          >
            <Menu className="h-5 w-5" />
          </Button>
        </div>
      </div>

      {mobileMenuOpen && variant === 'landing' && (
        <div className="border-t md:hidden">
          <nav className="container flex flex-col gap-2 p-4">
            <Button
              variant="ghost"
              className="justify-start"
              onClick={() => { setLocation('/'); setMobileMenuOpen(false); }}
              data-testid="button-mobile-home"
            >
              {t('nav.home')}
            </Button>
            <Button
              variant="ghost"
              className="justify-start"
              onClick={() => { document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' }); setMobileMenuOpen(false); }}
              data-testid="button-mobile-features"
            >
              {t('nav.features')}
            </Button>
            <Button
              variant="ghost"
              className="justify-start"
              onClick={() => { document.getElementById('pricing')?.scrollIntoView({ behavior: 'smooth' }); setMobileMenuOpen(false); }}
              data-testid="button-mobile-pricing"
            >
              {t('nav.pricing')}
            </Button>
            <Button
              variant="ghost"
              className="justify-start"
              onClick={() => { setLocation('/login'); setMobileMenuOpen(false); }}
            >
              {t('nav.login')}
            </Button>
            <Button
              className="justify-start"
              onClick={() => { setLocation('/register'); setMobileMenuOpen(false); }}
            >
              {t('nav.signup')}
            </Button>
          </nav>
        </div>
      )}
    </header>
  );
}
