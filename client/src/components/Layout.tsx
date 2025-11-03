import { ReactNode } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { TokenDisplay } from '@/components/TokenDisplay';
import { ChatbotWidget } from '@/components/ChatbotWidget';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Home,
  BookOpen,
  Users,
  Library,
  BarChart3,
  Bell,
  Settings,
  LogOut,
  User,
  Menu,
  GraduationCap,
  FileText,
} from 'lucide-react';

interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const { user, logout, isAuthenticated } = useAuth();
  const [location, setLocation] = useLocation();

  const handleLogout = async () => {
    await logout();
    setLocation('/login');
  };

  if (!isAuthenticated) {
    return <div className="min-h-screen bg-background">{children}</div>;
  }

  const navigation = [
    {
      name: 'Dashboard',
      href: user?.role === 'student' ? '/dashboard/student' : '/dashboard/teacher',
      icon: Home,
      roles: ['student', 'teacher', 'admin'],
    },
    {
      name: 'Quizzes',
      href: '/quizzes',
      icon: FileText,
      roles: ['student', 'teacher', 'admin'],
    },
    {
      name: 'Assessments',
      href: '/assessments',
      icon: GraduationCap,
      roles: ['student', 'teacher', 'admin'],
    },
    {
      name: 'Resources',
      href: '/resources',
      icon: Library,
      roles: ['student', 'teacher', 'admin'],
    },
    {
      name: 'Community',
      href: '/community',
      icon: Users,
      roles: ['student', 'teacher', 'admin'],
    },
    {
      name: 'Analytics',
      href: '/analytics',
      icon: BarChart3,
      roles: ['teacher', 'admin'],
    },
  ];

  const filteredNav = navigation.filter((item) =>
    item.roles.includes(user?.role || 'student')
  );

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center gap-6">
            <button
              onClick={() => setLocation('/')}
              className="flex items-center gap-2 font-bold text-xl"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary">
                <span className="text-lg font-bold text-primary-foreground">L</span>
              </div>
              <span>LehrKI</span>
            </button>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center gap-1">
              {filteredNav.map((item) => (
                <Button
                  key={item.name}
                  variant={location === item.href ? 'default' : 'ghost'}
                  size="sm"
                  onClick={() => setLocation(item.href)}
                  className="gap-2"
                >
                  <item.icon className="h-4 w-4" />
                  {item.name}
                </Button>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-2">
            {/* Token Display */}
            <TokenDisplay />
            
            {/* Notifications */}
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setLocation('/notifications')}
            >
              <Bell className="h-5 w-5" />
            </Button>

            {/* User Menu */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon">
                  <User className="h-5 w-5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium">{user?.fullName || user?.username}</p>
                    <p className="text-xs text-muted-foreground">{user?.email}</p>
                    <p className="text-xs text-muted-foreground capitalize">
                      {user?.role}
                    </p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => setLocation('/profile')}>
                  <Settings className="mr-2 h-4 w-4" />
                  Settings
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setLocation('/subscription')}>
                  <BarChart3 className="mr-2 h-4 w-4" />
                  Subscription
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout}>
                  <LogOut className="mr-2 h-4 w-4" />
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Mobile Menu */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild className="md:hidden">
                <Button variant="ghost" size="icon">
                  <Menu className="h-5 w-5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                {filteredNav.map((item) => (
                  <DropdownMenuItem
                    key={item.name}
                    onClick={() => setLocation(item.href)}
                  >
                    <item.icon className="mr-2 h-4 w-4" />
                    {item.name}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container py-6">{children}</main>

      {/* Footer */}
      <footer className="border-t py-6 mt-12">
        <div className="container flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-muted-foreground">
          <p>© 2024 LehrKI. All rights reserved.</p>
          <div className="flex gap-4">
            <button onClick={() => setLocation('/about')}>About</button>
            <button onClick={() => setLocation('/privacy')}>Privacy</button>
            <button onClick={() => setLocation('/terms')}>Terms</button>
          </div>
        </div>
      </footer>

      {/* Chatbot Widget */}
      <ChatbotWidget />
    </div>
  );
}
