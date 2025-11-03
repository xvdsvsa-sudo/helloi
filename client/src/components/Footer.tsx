import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { SiGithub, SiX, SiLinkedin } from 'react-icons/si';

export function Footer() {
  const [, setLocation] = useLocation();

  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <footer className="border-t bg-muted/30">
      <div className="container px-4 md:px-8 py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-8">
          <div>
            <h4 className="font-semibold mb-4">Product</h4>
            <ul className="space-y-2">
              <li>
                <button
                  onClick={() => scrollToSection('features')}
                  className="text-sm text-muted-foreground hover:text-foreground"
                >
                  Features
                </button>
              </li>
              <li>
                <button
                  onClick={() => scrollToSection('pricing')}
                  className="text-sm text-muted-foreground hover:text-foreground"
                >
                  Pricing
                </button>
              </li>
              <li>
                <button
                  onClick={() => setLocation('/login')}
                  className="text-sm text-muted-foreground hover:text-foreground"
                >
                  Get Started
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-4">Resources</h4>
            <ul className="space-y-2">
              <li>
                <button
                  onClick={() => setLocation('/quizzes')}
                  className="text-sm text-muted-foreground hover:text-foreground"
                >
                  Quizzes
                </button>
              </li>
              <li>
                <button
                  onClick={() => setLocation('/resources')}
                  className="text-sm text-muted-foreground hover:text-foreground"
                >
                  Library
                </button>
              </li>
              <li>
                <button
                  onClick={() => setLocation('/community')}
                  className="text-sm text-muted-foreground hover:text-foreground"
                >
                  Community
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-4">Company</h4>
            <ul className="space-y-2">
              <li>
                <button
                  onClick={() => setLocation('/about')}
                  className="text-sm text-muted-foreground hover:text-foreground"
                >
                  About
                </button>
              </li>
              <li>
                <button
                  onClick={() => setLocation('/contact')}
                  className="text-sm text-muted-foreground hover:text-foreground"
                >
                  Contact
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-4">Legal</h4>
            <ul className="space-y-2">
              <li>
                <button
                  onClick={() => setLocation('/privacy')}
                  className="text-sm text-muted-foreground hover:text-foreground"
                >
                  Privacy
                </button>
              </li>
              <li>
                <button
                  onClick={() => setLocation('/terms')}
                  className="text-sm text-muted-foreground hover:text-foreground"
                >
                  Terms
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary">
                <span className="text-lg font-bold text-primary-foreground">L</span>
              </div>
              <span className="text-xl font-bold">LehrKI</span>
            </div>

            <p className="text-sm text-muted-foreground">
              © 2025 LehrKI. All rights reserved.
            </p>

            <div className="flex items-center gap-2">
              <Button variant="ghost" size="icon" data-testid="button-social-x">
                <SiX className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="icon" data-testid="button-social-github">
                <SiGithub className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="icon" data-testid="button-social-linkedin">
                <SiLinkedin className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
