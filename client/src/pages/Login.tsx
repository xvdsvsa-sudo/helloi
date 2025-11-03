import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Sparkles } from 'lucide-react';
import { useLocation } from 'wouter';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { Captcha } from '@/components/Captcha';

export default function Login() {
  const [location, setLocation] = useLocation();
  const { login, register, user } = useAuth();
  const { toast } = useToast();
  const isRegister = location === '/register';

  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [loginCaptchaVerified, setLoginCaptchaVerified] = useState(false);

  // Register form
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regUsername, setRegUsername] = useState('');
  const [regFullName, setRegFullName] = useState('');
  const [regRole, setRegRole] = useState<'student' | 'teacher'>('student');
  const [registerCaptchaVerified, setRegisterCaptchaVerified] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginEmail || !loginPassword) {
      toast({
        title: 'Error',
        description: 'Please fill in all fields',
        variant: 'destructive',
      });
      return;
    }

    if (!loginCaptchaVerified) {
      toast({
        title: 'Captcha Required',
        description: 'Please complete the captcha verification',
        variant: 'destructive',
      });
      return;
    }

    try {
      setLoading(true);
      const result = await login(loginEmail, loginPassword);
      toast({
        title: 'Success',
        description: 'Logged in successfully!',
      });
      
      // Redirect based on user role
      if (result?.user?.role === 'admin') {
        setLocation('/dashboard/admin');
      } else if (result?.user?.role === 'teacher') {
        setLocation('/dashboard/teacher');
      } else {
        setLocation('/dashboard/student');
      }
    } catch (error: any) {
      toast({
        title: 'Login Failed',
        description: error.message || 'Invalid credentials',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!regEmail || !regPassword || !regUsername) {
      toast({
        title: 'Error',
        description: 'Please fill in all required fields',
        variant: 'destructive',
      });
      return;
    }

    if (!registerCaptchaVerified) {
      toast({
        title: 'Captcha Required',
        description: 'Please complete the captcha verification',
        variant: 'destructive',
      });
      return;
    }

    try {
      setLoading(true);
      await register({
        email: regEmail,
        password: regPassword,
        username: regUsername,
        fullName: regFullName,
        role: regRole,
      });
      toast({
        title: 'Success',
        description: 'Account created successfully!',
      });
      setLocation(regRole === 'student' ? '/dashboard/student' : '/dashboard/teacher');
    } catch (error: any) {
      toast({
        title: 'Registration Failed',
        description: error.message || 'Failed to create account',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/5 via-background to-accent/5 p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-md bg-primary">
              <span className="text-2xl font-bold text-primary-foreground">L</span>
            </div>
            <span className="text-3xl font-bold">LehrKI</span>
          </div>
          <h1 className="text-2xl font-bold mb-2">Welcome Back</h1>
          <p className="text-muted-foreground">Sign in to continue your learning journey</p>
        </div>

        {!isRegister ? (
          <Card className="p-6">
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="student@example.com"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  data-testid="input-email"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  data-testid="input-password"
                  required
                />
              </div>

              {/* Math Captcha for Login */}
              <Captcha type="math" onVerify={setLoginCaptchaVerified} />

              <Button type="submit" className="w-full" disabled={loading || !loginCaptchaVerified} data-testid="button-login">
                {loading ? 'Signing in...' : 'Sign In'}
              </Button>

              <div className="text-center text-sm">
                <span className="text-muted-foreground">Don't have an account? </span>
                <button
                  type="button"
                  onClick={() => setLocation('/register')}
                  className="text-primary hover:underline"
                  data-testid="link-register"
                >
                  Sign up
                </button>
              </div>
            </form>
          </Card>
        ) : (
          <Card className="p-6">
            <form onSubmit={handleRegister} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="reg-role">I am a</Label>
                <Select value={regRole} onValueChange={(value: any) => setRegRole(value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="student">Student</SelectItem>
                    <SelectItem value="teacher">Teacher</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="reg-email">Email *</Label>
                <Input
                  id="reg-email"
                  type="email"
                  placeholder="your@email.com"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="reg-username">Username *</Label>
                <Input
                  id="reg-username"
                  type="text"
                  placeholder="username"
                  value={regUsername}
                  onChange={(e) => setRegUsername(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="reg-fullname">Full Name</Label>
                <Input
                  id="reg-fullname"
                  type="text"
                  placeholder="John Doe"
                  value={regFullName}
                  onChange={(e) => setRegFullName(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="reg-password">Password *</Label>
                <Input
                  id="reg-password"
                  type="password"
                  placeholder="••••••••"
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  required
                />
              </div>

              {/* Text Captcha for Registration */}
              <Captcha type="text" onVerify={setRegisterCaptchaVerified} />

              <Button type="submit" className="w-full" disabled={loading || !registerCaptchaVerified}>
                {loading ? 'Creating account...' : 'Create Account'}
              </Button>

              <div className="text-center text-sm">
                <span className="text-muted-foreground">Already have an account? </span>
                <button
                  type="button"
                  onClick={() => setLocation('/login')}
                  className="text-primary hover:underline"
                >
                  Sign in
                </button>
              </div>
            </form>
          </Card>
        )}

        <div className="mt-6 text-center">
          <button
            onClick={() => setLocation('/')}
            className="text-sm text-muted-foreground hover:text-foreground"
            data-testid="link-home"
          >
            ← Back to home
          </button>
        </div>
      </div>
    </div>
  );
}
