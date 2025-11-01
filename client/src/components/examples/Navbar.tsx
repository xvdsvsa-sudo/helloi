import { Navbar } from '../Navbar';
import { ThemeProvider } from '@/contexts/ThemeContext';
import { LanguageProvider } from '@/contexts/LanguageContext';

export default function NavbarExample() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <div className="space-y-8">
          <div>
            <p className="text-sm text-muted-foreground mb-2">Landing Navbar:</p>
            <Navbar variant="landing" />
          </div>
          <div>
            <p className="text-sm text-muted-foreground mb-2">Authenticated Navbar (Student):</p>
            <Navbar variant="authenticated" userRole="student" userName="Emma Wilson" />
          </div>
          <div>
            <p className="text-sm text-muted-foreground mb-2">Authenticated Navbar (Teacher):</p>
            <Navbar variant="authenticated" userRole="teacher" userName="Dr. Sarah Johnson" />
          </div>
        </div>
      </LanguageProvider>
    </ThemeProvider>
  );
}
