import { Router, Request, Response } from 'express';
import { db } from '../db';
import { subscriptions, tokenTransactions } from '@shared/schema';
import { requireAuth } from '../auth';
import { eq } from 'drizzle-orm';
import Stripe from 'stripe';

const router = Router();
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', {
  apiVersion: '2025-10-29.clover',
});

// Get user's subscription
router.get('/', requireAuth, async (req: Request, res: Response) => {
  try {
    const user = req.user as any;

    const [subscription] = await db
      .select()
      .from(subscriptions)
      .where(eq(subscriptions.userId, user.id))
      .limit(1);

    if (!subscription) {
      return res.status(404).json({ message: 'Subscription not found' });
    }

    res.json({ subscription });
  } catch (error) {
    console.error('Error fetching subscription:', error);
    res.status(500).json({ message: 'Failed to fetch subscription' });
  }
});

// Get token balance
router.get('/tokens', requireAuth, async (req: Request, res: Response) => {
  try {
    const user = req.user as any;

    const [subscription] = await db
      .select()
      .from(subscriptions)
      .where(eq(subscriptions.userId, user.id))
      .limit(1);

    if (!subscription) {
      return res.status(404).json({ message: 'Subscription not found' });
    }

    res.json({
      tokenBalance: subscription.tokenBalance,
      monthlyLimit: subscription.monthlyTokenLimit,
      plan: subscription.plan,
    });
  } catch (error) {
    console.error('Error fetching token balance:', error);
    res.status(500).json({ message: 'Failed to fetch token balance' });
  }
});

// Get token transaction history
router.get('/tokens/history', requireAuth, async (req: Request, res: Response) => {
  try {
    const user = req.user as any;

    const transactions = await db
      .select()
      .from(tokenTransactions)
      .where(eq(tokenTransactions.userId, user.id))
      .orderBy(tokenTransactions.createdAt)
      .limit(100);

    res.json({ transactions });
  } catch (error) {
    console.error('Error fetching token history:', error);
    res.status(500).json({ message: 'Failed to fetch token history' });
  }
});

// Deduct tokens (internal use)
export async function deductTokens(userId: number, amount: number, feature: string, description: string) {
  const [subscription] = await db
    .select()
    .from(subscriptions)
    .where(eq(subscriptions.userId, userId))
    .limit(1);

  if (!subscription) {
    throw new Error('Subscription not found');
  }

  if (subscription.plan === 'premium' || subscription.plan === 'enterprise') {
    // Unlimited tokens for premium/enterprise
    await db.insert(tokenTransactions).values({
      userId,
      amount: -amount,
      type: 'usage',
      feature,
      description,
    });
    return true;
  }

  if (subscription.tokenBalance < amount) {
    throw new Error('Insufficient tokens');
  }

  // Deduct tokens
  await db
    .update(subscriptions)
    .set({
      tokenBalance: subscription.tokenBalance - amount,
      updatedAt: new Date(),
    })
    .where(eq(subscriptions.userId, userId));

  // Record transaction
  await db.insert(tokenTransactions).values({
    userId,
    amount: -amount,
    type: 'usage',
    feature,
    description,
  });

  return true;
}

// Create checkout session
router.post('/checkout', requireAuth, async (req: Request, res: Response) => {
  try {
    const user = req.user as any;
    const { plan } = req.body;

    if (!plan || !['basic', 'premium', 'enterprise'].includes(plan)) {
      return res.status(400).json({ message: 'Invalid plan' });
    }

    const planConfig: Record<string, { price: number; tokens: number }> = {
      basic: { price: 999, tokens: 1000 },
      premium: { price: 2999, tokens: 999999 },
      enterprise: { price: 9999, tokens: 999999 },
    };

    // Check if Stripe is properly configured
    if (!process.env.STRIPE_SECRET_KEY || process.env.STRIPE_SECRET_KEY === '' ||
        process.env.STRIPE_SECRET_KEY.includes('expired')) {
      console.warn('Stripe not properly configured, returning mock response');
      
      // Return a mock response for demo purposes
      return res.json({
        sessionId: `mock_session_${Date.now()}`,
        url: `${process.env.CLIENT_URL || 'http://localhost:5000'}/subscription/success?demo=true`,
        demo: true
      });
    }

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: `LehrKI ${plan.charAt(0).toUpperCase() + plan.slice(1)} Plan`,
            },
            unit_amount: planConfig[plan].price,
            recurring: {
              interval: 'month',
            },
          },
          quantity: 1,
        },
      ],
      mode: 'subscription',
      success_url: `${process.env.CLIENT_URL || 'http://localhost:5000'}/subscription/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.CLIENT_URL || 'http://localhost:5000'}/subscription/cancel`,
      client_reference_id: user.id.toString(),
      metadata: {
        userId: user.id.toString(),
        plan,
      },
    });

    res.json({ sessionId: session.id, url: session.url });
  } catch (error: any) {
    console.error('Checkout error:', error);
    
    // Handle specific Stripe errors
    if (error.type === 'StripeAuthenticationError' || error.code === 'api_key_expired') {
      return res.status(500).json({
        message: 'Payment system temporarily unavailable. Please try again later.',
        demo: true
      });
    }
    
    res.status(500).json({ message: 'Failed to create checkout session' });
  }
});

// Cancel subscription
router.post('/cancel', requireAuth, async (req: Request, res: Response) => {
  try {
    const user = req.user as any;

    const [subscription] = await db
      .select()
      .from(subscriptions)
      .where(eq(subscriptions.userId, user.id))
      .limit(1);

    if (!subscription || !subscription.stripeSubscriptionId) {
      return res.status(404).json({ message: 'No active subscription found' });
    }

    // Cancel at period end in Stripe
    await stripe.subscriptions.update(subscription.stripeSubscriptionId, {
      cancel_at_period_end: true,
    });

    // Update in database
    await db
      .update(subscriptions)
      .set({
        cancelAtPeriodEnd: true,
        updatedAt: new Date(),
      })
      .where(eq(subscriptions.userId, user.id));

    res.json({ message: 'Subscription will be cancelled at period end' });
  } catch (error) {
    console.error('Cancel subscription error:', error);
    res.status(500).json({ message: 'Failed to cancel subscription' });
  }
});

// Reactivate subscription
router.post('/reactivate', requireAuth, async (req: Request, res: Response) => {
  try {
    const user = req.user as any;

    const [subscription] = await db
      .select()
      .from(subscriptions)
      .where(eq(subscriptions.userId, user.id))
      .limit(1);

    if (!subscription || !subscription.stripeSubscriptionId) {
      return res.status(404).json({ message: 'No subscription found' });
    }

    if (!subscription.cancelAtPeriodEnd) {
      return res.status(400).json({ message: 'Subscription is not cancelled' });
    }

    // Reactivate in Stripe
    await stripe.subscriptions.update(subscription.stripeSubscriptionId, {
      cancel_at_period_end: false,
    });

    // Update in database
    await db
      .update(subscriptions)
      .set({
        cancelAtPeriodEnd: false,
        updatedAt: new Date(),
      })
      .where(eq(subscriptions.userId, user.id));

    res.json({ message: 'Subscription reactivated successfully' });
  } catch (error) {
    console.error('Reactivate subscription error:', error);
    res.status(500).json({ message: 'Failed to reactivate subscription' });
  }
});

// Stripe webhook
router.post('/webhook', async (req: Request, res: Response) => {
  const sig = req.headers['stripe-signature'] as string;

  try {
    const rawBody = (req as any).rawBody || req.body;
    const event = stripe.webhooks.constructEvent(
      rawBody,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET || ''
    );

    const planConfig: Record<string, { price: number; tokens: number }> = {
      basic: { price: 999, tokens: 1000 },
      premium: { price: 2999, tokens: 999999 },
      enterprise: { price: 9999, tokens: 999999 },
    };

    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as any;
        const userId = parseInt(session.metadata.userId);
        const plan = session.metadata.plan;

        // Update subscription
        await db
          .update(subscriptions)
          .set({
            plan: plan as 'basic' | 'premium' | 'enterprise',
            status: 'active',
            stripeCustomerId: session.customer as string,
            stripeSubscriptionId: session.subscription as string,
            monthlyTokenLimit: planConfig[plan].tokens,
            tokenBalance: planConfig[plan].tokens,
            currentPeriodStart: new Date(),
            currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
            updatedAt: new Date(),
          })
          .where(eq(subscriptions.userId, userId));

        break;
      }

      case 'customer.subscription.deleted': {
        const subscription = event.data.object as any;
        
        // Downgrade to free plan
        await db
          .update(subscriptions)
          .set({
            plan: 'free',
            status: 'cancelled',
            monthlyTokenLimit: 100,
            tokenBalance: 100,
            updatedAt: new Date(),
          })
          .where(eq(subscriptions.stripeSubscriptionId, subscription.id));

        break;
      }
    }

    res.json({ received: true });
  } catch (error) {
    console.error('Webhook error:', error);
    res.status(400).json({ message: 'Webhook error' });
  }
});

export default router;
