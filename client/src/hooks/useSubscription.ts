import { useState, useEffect } from 'react';
import { subscriptionApi } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';

export function useSubscription() {
  const [subscription, setSubscription] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    fetchSubscription();
  }, []);

  const fetchSubscription = async () => {
    try {
      const data: any = await subscriptionApi.get();
      setSubscription(data.subscription);
    } catch (error) {
      console.error('Failed to fetch subscription:', error);
    } finally {
      setLoading(false);
    }
  };

  const checkTokens = (required: number): boolean => {
    if (!subscription) return false;
    
    // Premium and Enterprise have unlimited tokens
    if (subscription.plan === 'premium' || subscription.plan === 'enterprise') {
      return true;
    }
    
    return subscription.tokenBalance >= required;
  };

  const checkPlan = (allowedPlans: string[]): boolean => {
    if (!subscription) return false;
    return allowedPlans.includes(subscription.plan);
  };

  const showUpgradePrompt = (message?: string) => {
    toast({
      title: 'Upgrade Required',
      description: message || 'This feature requires a higher plan or more tokens.',
      variant: 'destructive',
    });
  };

  const hasFeatureAccess = (feature: {
    tokensRequired?: number;
    plansAllowed?: string[];
  }): boolean => {
    if (!subscription) return false;

    if (feature.plansAllowed && !checkPlan(feature.plansAllowed)) {
      return false;
    }

    if (feature.tokensRequired && !checkTokens(feature.tokensRequired)) {
      return false;
    }

    return true;
  };

  return {
    subscription,
    loading,
    checkTokens,
    checkPlan,
    showUpgradePrompt,
    hasFeatureAccess,
    refetch: fetchSubscription,
  };
}
