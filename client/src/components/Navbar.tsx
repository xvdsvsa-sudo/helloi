import { Moon, Sun, Globe, Bell, User, Menu } from 'lucide-react';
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
import { Link } from 'wouter';
import { useState } from 'react';

interface NavbarProps {
  variant?: 'landing' | 'authenticated';
  userRole?: 'student' | 'teacher' | 'admin';
  userName?: string;
}

export function Navbar({ variant = 'landing', userRole, userName }: NavbarProps) {
  const { theme, toggleTheme } = useTheme();
  const { language, setLanguage, t } = useLanguage();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between px-4 md:px-8">
        <div className="flex items-center gap-6">
          <Link href="/" data-testid="link-home">
            <div className="flex items-center gap-2 hover-elevate rounded-md px-2 py-1">
              <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary">
                <span className="text-lg font-bold text-primary-foreground">L</span>
              </div>
              <span className="text-xl font-bold tracking-tight">LehrKI</span>
            </div>
          </Link>

          {variant === 'landing' && (
            <nav className="hidden md:flex items-center gap-1">
              <Link href="/" data-testid="link-nav-home">
                <Button variant="ghost" size="sm">{t('nav.home')}</Button>
              </Link>
              <Link href="#features" data-testid="link-nav-features">
                <Button variant="ghost" size="sm">{t('nav.features')}</Button>
              </Link>
              <Link href="#pricing" data-testid="link-nav-pricing">
                <Button variant="ghost" size="sm">{t('nav.pricing')}</Button>
              </Link>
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
              <Button variant="ghost" size="icon" className="relative" data-testid="button-notifications">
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
                  <DropdownMenuItem data-testid="button-profile">Profile</DropdownMenuItem>
                  <DropdownMenuItem data-testid="button-settings">Settings</DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem data-testid="button-logout">Logout</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : (
            <>
              <Button variant="ghost" size="sm" className="hidden md:inline-flex" data-testid="button-login">
                {t('nav.login')}
              </Button>
              <Button size="sm" data-testid="button-signup">{t('nav.signup')}</Button>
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
            <Button variant="ghost" className="justify-start" data-testid="button-mobile-home">
              {t('nav.home')}
            </Button>
            <Button variant="ghost" className="justify-start" data-testid="button-mobile-features">
              {t('nav.features')}
            </Button>
            <Button variant="ghost" className="justify-start" data-testid="button-mobile-pricing">
              {t('nav.pricing')}
            </Button>
          </nav>
        </div>
      )}
    </header>
  );
}
