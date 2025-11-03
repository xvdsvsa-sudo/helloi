import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Check } from 'lucide-react';
import { useLocation } from 'wouter';

const plans = [
  {
    name: 'Free',
    price: '$0',
    period: 'forever',
    description: 'Perfect for getting started',
    tokens: '100 tokens/month',
    features: [
      'Basic quiz creation',
      'Community forum access',
      'Limited AI features',
      'Email support',
      'Up to 5 quizzes',
    ],
    cta: 'Get Started',
    popular: false,
  },
  {
    name: 'Basic',
    price: '$19',
    period: 'per month',
    description: 'For individual teachers',
    tokens: '1,000 tokens/month',
    features: [
      'Unlimited quiz creation',
      'AI quiz generation',
      'Parent letter generator',
      'Basic analytics',
      'Priority support',
      'Resource library',
    ],
    cta: 'Start Free Trial',
    popular: false,
  },
  {
    name: 'Premium',
    price: '$49',
    period: 'per month',
    description: 'Most popular choice',
    tokens: 'Unlimited tokens',
    features: [
      'Everything in Basic',
      'Advanced AI features',
      'Detailed analytics',
      'Custom branding',
      'API access',
      'Dedicated support',
      'Learning path generation',
    ],
    cta: 'Start Free Trial',
    popular: true,
  },
  {
    name: 'Enterprise',
    price: 'Custom',
    period: 'contact sales',
    description: 'For institutions',
    tokens: 'Custom allocation',
    features: [
      'Everything in Premium',
      'Custom integrations',
      'SLA guarantee',
      'On-premise deployment',
      'Advanced security',
      'Dedicated account manager',
      'Training & onboarding',
    ],
    cta: 'Contact Sales',
    popular: false,
  },
];

export function PricingSection() {
  const [, setLocation] = useLocation();

  return (
    <section id="pricing" className="py-20 md:py-32 bg-muted/30">
      <div className="container px-4 md:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <Badge variant="secondary" className="mb-4">Pricing</Badge>
          <h2 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">
            Choose Your Plan
          </h2>
          <p className="text-xl text-muted-foreground">
            Start free and scale as you grow. All plans include a 14-day free trial.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {plans.map((plan, index) => (
            <Card
              key={index}
              className={`p-6 flex flex-col relative ${
                plan.popular ? 'border-primary shadow-lg scale-105' : ''
              }`}
              data-testid={`card-pricing-${plan.name.toLowerCase()}`}
            >
              {plan.popular && (
                <Badge className="absolute -top-3 left-1/2 -translate-x-1/2">
                  Most Popular
                </Badge>
              )}

              <div className="mb-6">
                <h3 className="text-2xl font-bold mb-2">{plan.name}</h3>
                <p className="text-sm text-muted-foreground mb-4">{plan.description}</p>
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-bold tracking-tight">{plan.price}</span>
                  <span className="text-sm text-muted-foreground">/{plan.period}</span>
                </div>
                <p className="text-sm text-muted-foreground mt-2">{plan.tokens}</p>
              </div>

              <ul className="space-y-3 mb-6 flex-grow">
                {plan.features.map((feature, featureIndex) => (
                  <li key={featureIndex} className="flex items-start gap-2">
                    <Check className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                    <span className="text-sm">{feature}</span>
                  </li>
                ))}
              </ul>

              <Button
                className="w-full"
                variant={plan.popular ? 'default' : 'outline'}
                onClick={() => setLocation('/register')}
                data-testid={`button-pricing-${plan.name.toLowerCase()}`}
              >
                {plan.cta}
              </Button>
            </Card>
          ))}
        </div>

        <p className="text-center text-sm text-muted-foreground mt-8">
          All prices in USD. Cancel anytime. Token balances reset monthly.
        </p>
      </div>
    </section>
  );
}
