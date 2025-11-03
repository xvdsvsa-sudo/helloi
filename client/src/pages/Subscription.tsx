import { useState, useEffect } from 'react';
import { Layout } from '@/components/Layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Sparkles, Zap, Crown, Check, TrendingUp, Calendar, CreditCard, Loader2 } from "lucide-react";
import { useLocation } from 'wouter';
import { subscriptionApi } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';

export default function Subscription() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [upgrading, setUpgrading] = useState<string | null>(null);
  const [cancelling, setCancelling] = useState(false);
  const [reactivating, setReactivating] = useState(false);
  const [subscription, setSubscription] = useState<any>(null);
  const [tokenHistory, setTokenHistory] = useState<any[]>([]);

  useEffect(() => {
    fetchSubscriptionData();
  }, []);

  const fetchSubscriptionData = async () => {
    try {
      setLoading(true);
      const [subData, historyData] = await Promise.all([
        subscriptionApi.get(),
        subscriptionApi.getTokenHistory()
      ]);
      setSubscription((subData as any).subscription);
      setTokenHistory((historyData as any).transactions || []);
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to load subscription data',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleUpgrade = async (plan: string) => {
    try {
      setUpgrading(plan);
      const response: any = await subscriptionApi.createCheckout(plan);
      if (response.url) {
        window.location.href = response.url;
      }
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to create checkout session',
        variant: 'destructive'
      });
      setUpgrading(null);
    }
  };

  const handleCancel = async () => {
    if (!confirm('Are you sure you want to cancel your subscription? It will remain active until the end of your billing period.')) {
      return;
    }
    
    try {
      setCancelling(true);
      await subscriptionApi.cancel();
      toast({
        title: 'Success',
        description: 'Your subscription will be cancelled at the end of the billing period',
      });
      await fetchSubscriptionData();
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to cancel subscription',
        variant: 'destructive'
      });
    } finally {
      setCancelling(false);
    }
  };

  const handleReactivate = async () => {
    try {
      setReactivating(true);
      await subscriptionApi.reactivate();
      toast({
        title: 'Success',
        description: 'Your subscription has been reactivated',
      });
      await fetchSubscriptionData();
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to reactivate subscription',
        variant: 'destructive'
      });
    } finally {
      setReactivating(false);
    }
  };

  const plans = [
    {
      name: 'free',
      displayName: 'Free',
      price: 0,
      tokens: 100,
      features: [
        'Basic quizzes',
        '100 AI tokens/month',
        'Community access',
        'Basic analytics',
      ],
      color: 'gray',
      icon: Sparkles,
    },
    {
      name: 'basic',
      displayName: 'Basic',
      price: 9.99,
      tokens: 1000,
      features: [
        'All Free features',
        '1,000 AI tokens/month',
        'AI quiz generation',
        'Study note generator',
        'Priority support',
      ],
      color: 'blue',
      icon: Zap,
      popular: true,
    },
    {
      name: 'premium',
      displayName: 'Premium',
      price: 29.99,
      tokens: 999999,
      features: [
        'All Basic features',
        'Unlimited AI tokens',
        'Advanced analytics',
        'Personalized learning paths',
        'Study schedule planner',
        'Unlimited resources',
      ],
      color: 'purple',
      icon: Crown,
    },
    {
      name: 'enterprise',
      displayName: 'Enterprise',
      price: 99.99,
      tokens: 999999,
      features: [
        'All Premium features',
        'Unlimited AI tokens',
        'Custom AI models',
        'Dedicated support',
        'API access',
        'White-label options',
      ],
      color: 'yellow',
      icon: Crown,
    },
  ];

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-96">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
      </Layout>
    );
  }

  if (!subscription) {
    return (
      <Layout>
        <div className="text-center py-12">
          <p className="text-muted-foreground">No subscription found</p>
        </div>
      </Layout>
    );
  }

  const currentPlanData = plans.find(p => p.name === subscription.plan) || plans[0];
  const tokenUsagePercentage = subscription.plan === 'premium' || subscription.plan === 'enterprise' 
    ? 0 
    : (subscription.monthlyTokenLimit - subscription.tokenBalance) / subscription.monthlyTokenLimit * 100;

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold">Subscription & Tokens</h1>
          <p className="text-muted-foreground">Manage your plan and AI token usage</p>
        </div>

        {/* Current Plan Card */}
        <Card className={`bg-gradient-to-r ${subscription.cancelAtPeriodEnd ? 'from-orange-500/10 to-orange-500/5' : 'from-primary/10 to-primary/5'}`}>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Crown className="h-5 w-5 text-primary" />
                  Current Plan: {currentPlanData.displayName}
                </CardTitle>
                <CardDescription>
                  ${currentPlanData.price}/month
                  {subscription.currentPeriodEnd && ` • ${subscription.cancelAtPeriodEnd ? 'Expires' : 'Renews'} on ${new Date(subscription.currentPeriodEnd).toLocaleDateString()}`}
                </CardDescription>
              </div>
              <Badge variant={subscription.status === 'active' ? 'default' : 'secondary'} className="gap-1">
                <Calendar className="h-3 w-3" />
                {subscription.status}
              </Badge>
            </div>
            {subscription.cancelAtPeriodEnd && (
              <div className="mt-4 p-3 bg-orange-500/10 border border-orange-500/20 rounded-lg">
                <div className="flex items-start justify-between gap-4">
                  <p className="text-sm text-orange-600 dark:text-orange-400">
                    ⚠️ Your subscription will be cancelled on {new Date(subscription.currentPeriodEnd).toLocaleDateString()}. 
                    You'll be downgraded to the Free plan.
                  </p>
                  <Button 
                    size="sm" 
                    variant="outline"
                    onClick={handleReactivate}
                    disabled={reactivating}
                  >
                    {reactivating ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Reactivate'}
                  </Button>
                </div>
              </div>
            )}
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2">
              {/* AI Tokens */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium">AI Tokens</span>
                  <span className="text-muted-foreground">
                    {subscription.plan === 'premium' || subscription.plan === 'enterprise' 
                      ? 'Unlimited' 
                      : `${subscription.tokenBalance.toLocaleString()} / ${subscription.monthlyTokenLimit.toLocaleString()}`}
                  </span>
                </div>
                {subscription.plan !== 'premium' && subscription.plan !== 'enterprise' && (
                  <>
                    <Progress value={tokenUsagePercentage} className="h-2" />
                    <p className="text-xs text-muted-foreground">
                      {subscription.tokenBalance.toLocaleString()} tokens remaining
                    </p>
                  </>
                )}
              </div>

              {/* Quick Actions */}
              <div className="flex gap-2">
                {subscription.plan !== 'enterprise' && subscription.plan !== 'free' && (
                  <Button onClick={() => document.getElementById('plans')?.scrollIntoView({ behavior: 'smooth' })} className="flex-1">
                    <TrendingUp className="h-4 w-4 mr-2" />
                    Upgrade Plan
                  </Button>
                )}
                {subscription.plan !== 'free' && subscription.stripeSubscriptionId && !subscription.cancelAtPeriodEnd && (
                  <Button 
                    variant="destructive" 
                    onClick={handleCancel}
                    disabled={cancelling}
                  >
                    {cancelling ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Cancel'}
                  </Button>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Available Plans */}
        <div id="plans">
          <h2 className="text-2xl font-bold mb-4">Available Plans</h2>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {plans.map((plan) => {
              const Icon = plan.icon;
              const isCurrentPlan = plan.name === subscription.plan;
              
              return (
                <Card 
                  key={plan.name} 
                  className={`relative ${plan.popular ? 'border-primary shadow-lg' : ''} ${isCurrentPlan ? 'bg-primary/5' : ''}`}
                >
                  {plan.popular && (
                    <Badge className="absolute -top-3 left-1/2 -translate-x-1/2">
                      Most Popular
                    </Badge>
                  )}
                  <CardHeader>
                    <div className="flex items-center gap-2 mb-2">
                      <Icon className={`h-5 w-5 text-${plan.color}-500`} />
                      <CardTitle>{plan.displayName}</CardTitle>
                    </div>
                    <div className="flex items-baseline gap-1">
                      <span className="text-3xl font-bold">${plan.price}</span>
                      <span className="text-muted-foreground">/month</span>
                    </div>
                    <CardDescription>
                      {plan.tokens === 999999 ? 'Unlimited' : plan.tokens.toLocaleString()} AI tokens/month
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2 mb-4">
                      {plan.features.map((feature, index) => (
                        <li key={index} className="flex items-start gap-2 text-sm">
                          <Check className="h-4 w-4 text-green-500 shrink-0 mt-0.5" />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                    <Button 
                      className="w-full" 
                      variant={isCurrentPlan ? 'secondary' : 'default'}
                      disabled={isCurrentPlan || upgrading === plan.name || plan.name === 'free'}
                      onClick={() => plan.name !== 'free' && !isCurrentPlan && handleUpgrade(plan.name)}
                    >
                      {upgrading === plan.name ? (
                        <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Processing...</>
                      ) : isCurrentPlan ? (
                        'Current Plan'
                      ) : plan.name === 'free' ? (
                        'Free Plan'
                      ) : (
                        'Upgrade'
                      )}
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>

        {/* Token Usage History */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5" />
              Token Usage History
            </CardTitle>
            <CardDescription>Track your AI token consumption</CardDescription>
          </CardHeader>
          <CardContent>
            {tokenHistory.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">No token usage history yet</p>
            ) : (
              <div className="space-y-3">
                {tokenHistory.slice(0, 10).map((entry: any) => (
                  <div key={entry.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex-1">
                      <p className="font-medium text-sm">{entry.feature || 'AI Usage'}</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(entry.createdAt).toLocaleDateString()}
                      </p>
                      {entry.description && (
                        <p className="text-xs text-muted-foreground mt-1">{entry.description}</p>
                      )}
                    </div>
                    <div className="text-right">
                      <p className={`font-semibold text-sm ${entry.amount < 0 ? 'text-destructive' : 'text-green-600'}`}>
                        {entry.amount > 0 ? '+' : ''}{entry.amount} tokens
                      </p>
                      <p className="text-xs text-muted-foreground">{entry.type}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Billing Information */}
        {subscription.stripeCustomerId && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="h-5 w-5" />
                Billing Information
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {subscription.currentPeriodEnd && (
                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <p className="font-medium">Next Billing Date</p>
                      <p className="text-sm text-muted-foreground">
                        {new Date(subscription.currentPeriodEnd).toLocaleDateString()}
                      </p>
                    </div>
                    <Badge variant="outline">
                      ${currentPlanData.price}/month
                    </Badge>
                  </div>
                )}
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <p className="font-medium">Subscription Status</p>
                    <p className="text-sm text-muted-foreground capitalize">{subscription.status}</p>
                  </div>
                  {subscription.cancelAtPeriodEnd && (
                    <Badge variant="destructive">Cancels at period end</Badge>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </Layout>
  );
}
