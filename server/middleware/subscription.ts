import { Request, Response, NextFunction } from 'express';
import { db } from '../db';
import { subscriptions } from '@shared/schema';
import { eq } from 'drizzle-orm';

export async function checkTokens(tokensRequired: number) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const user = req.user as any;
      
      if (!user) {
        return res.status(401).json({ message: 'Not authenticated' });
      }

      const [subscription] = await db
        .select()
        .from(subscriptions)
        .where(eq(subscriptions.userId, user.id))
        .limit(1);

      if (!subscription) {
        return res.status(403).json({ 
          message: 'No subscription found',
          code: 'NO_SUBSCRIPTION'
        });
      }

      // Premium and Enterprise have unlimited tokens
      if (subscription.plan === 'premium' || subscription.plan === 'enterprise') {
        return next();
      }

      // Check if user has enough tokens
      if (subscription.tokenBalance < tokensRequired) {
        return res.status(403).json({ 
          message: `Insufficient tokens. Required: ${tokensRequired}, Available: ${subscription.tokenBalance}`,
          code: 'INSUFFICIENT_TOKENS',
          required: tokensRequired,
          available: subscription.tokenBalance
        });
      }

      next();
    } catch (error) {
      console.error('Token check error:', error);
      res.status(500).json({ message: 'Failed to check token balance' });
    }
  };
}

export async function checkPlan(allowedPlans: string[]) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const user = req.user as any;
      
      if (!user) {
        return res.status(401).json({ message: 'Not authenticated' });
      }

      const [subscription] = await db
        .select()
        .from(subscriptions)
        .where(eq(subscriptions.userId, user.id))
        .limit(1);

      if (!subscription) {
        return res.status(403).json({ 
          message: 'No subscription found',
          code: 'NO_SUBSCRIPTION'
        });
      }

      if (!allowedPlans.includes(subscription.plan)) {
        return res.status(403).json({ 
          message: `This feature requires ${allowedPlans.join(' or ')} plan`,
          code: 'PLAN_REQUIRED',
          currentPlan: subscription.plan,
          requiredPlans: allowedPlans
        });
      }

      next();
    } catch (error) {
      console.error('Plan check error:', error);
      res.status(500).json({ message: 'Failed to check subscription plan' });
    }
  };
}
