import { Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { SiGithub, SiX, SiLinkedin } from 'react-icons/si';

export function Footer() {
  return (
    <footer className="border-t bg-muted/30">
      <div className="container px-4 md:px-8 py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-8">
          <div>
            <h4 className="font-semibold mb-4">Product</h4>
            <ul className="space-y-2">
              <li><Link href="#features"><a className="text-sm text-muted-foreground hover:text-foreground">Features</a></Link></li>
              <li><Link href="#pricing"><a className="text-sm text-muted-foreground hover:text-foreground">Pricing</a></Link></li>
              <li><a href="#" className="text-sm text-muted-foreground hover:text-foreground">Roadmap</a></li>
              <li><a href="#" className="text-sm text-muted-foreground hover:text-foreground">Updates</a></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-4">Resources</h4>
            <ul className="space-y-2">
              <li><a href="#" className="text-sm text-muted-foreground hover:text-foreground">Documentation</a></li>
              <li><a href="#" className="text-sm text-muted-foreground hover:text-foreground">API Reference</a></li>
              <li><a href="#" className="text-sm text-muted-foreground hover:text-foreground">Guides</a></li>
              <li><a href="#" className="text-sm text-muted-foreground hover:text-foreground">Support</a></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-4">Company</h4>
            <ul className="space-y-2">
              <li><a href="#" className="text-sm text-muted-foreground hover:text-foreground">About</a></li>
              <li><a href="#" className="text-sm text-muted-foreground hover:text-foreground">Blog</a></li>
              <li><a href="#" className="text-sm text-muted-foreground hover:text-foreground">Careers</a></li>
              <li><a href="#" className="text-sm text-muted-foreground hover:text-foreground">Contact</a></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-4">Legal</h4>
            <ul className="space-y-2">
              <li><a href="#" className="text-sm text-muted-foreground hover:text-foreground">Privacy</a></li>
              <li><a href="#" className="text-sm text-muted-foreground hover:text-foreground">Terms</a></li>
              <li><a href="#" className="text-sm text-muted-foreground hover:text-foreground">Security</a></li>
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
