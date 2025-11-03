import { useSubscription } from '@/hooks/useSubscription';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Sparkles, TrendingUp } from 'lucide-react';
import { useLocation } from 'wouter';

export function TokenDisplay() {
  const { subscription, loading } = useSubscription();
  const [, setLocation] = useLocation();

  if (loading || !subscription) return null;

  const isUnlimited = subscription.plan === 'premium' || subscription.plan === 'enterprise';
  const percentage = isUnlimited 
    ? 100 
    : (subscription.tokenBalance / subscription.monthlyTokenLimit) * 100;

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={() => setLocation('/subscription')}
      className="gap-2"
    >
      <Sparkles className="h-4 w-4" />
      <div className="flex flex-col items-start">
        <span className="text-xs font-medium">
          {isUnlimited 
            ? 'Unlimited' 
            : `${subscription.tokenBalance.toLocaleString()} tokens`}
        </span>
        {!isUnlimited && (
          <div className="w-16 h-1 bg-secondary rounded-full overflow-hidden">
            <div 
              className="h-full bg-primary transition-all"
              style={{ width: `${percentage}%` }}
            />
          </div>
        )}
      </div>
    </Button>
  );
}
