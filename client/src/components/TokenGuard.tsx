import { ReactNode } from 'react';
import { useSubscription } from '@/hooks/useSubscription';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Lock, Zap } from 'lucide-react';
import { useLocation } from 'wouter';

interface TokenGuardProps {
  children: ReactNode;
  tokensRequired?: number;
  plansAllowed?: string[];
  feature?: string;
}

export function TokenGuard({ children, tokensRequired, plansAllowed, feature }: TokenGuardProps) {
  const { subscription, loading, hasFeatureAccess } = useSubscription();
  const [, setLocation] = useLocation();

  if (loading) {
    return (
      <div className="flex items-center justify-center p-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  const hasAccess = hasFeatureAccess({ tokensRequired, plansAllowed });

  if (!hasAccess) {
    return (
      <Card className="p-8 text-center">
        <div className="flex justify-center mb-4">
          <div className="p-4 bg-primary/10 rounded-full">
            <Lock className="h-8 w-8 text-primary" />
          </div>
        </div>
        <h3 className="text-xl font-semibold mb-2">Upgrade Required</h3>
        <p className="text-muted-foreground mb-6">
          {tokensRequired && subscription && subscription.tokenBalance < tokensRequired
            ? `This feature requires ${tokensRequired} tokens. You have ${subscription.tokenBalance} tokens remaining.`
            : plansAllowed
            ? `This feature requires ${plansAllowed.join(' or ')} plan. You are on ${subscription?.plan} plan.`
            : 'This feature is not available on your current plan.'}
        </p>
        <div className="flex gap-3 justify-center">
          <Button onClick={() => setLocation('/subscription')} size="lg">
            <Zap className="h-4 w-4 mr-2" />
            Upgrade Now
          </Button>
          <Button variant="outline" onClick={() => window.history.back()}>
            Go Back
          </Button>
        </div>
      </Card>
    );
  }

  return <>{children}</>;
}
