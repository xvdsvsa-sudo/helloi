import cron from 'node-cron';
import { db } from '../db';
import { subscriptions, tokenTransactions } from '@shared/schema';
import { eq } from 'drizzle-orm';

// Run every day at midnight to check for token refills
export function startTokenRefillCron() {
  cron.schedule('0 0 * * *', async () => {
    console.log('Running token refill check...');
    
    try {
      const now = new Date();
      
      // Get all active subscriptions that need token refill
      const allSubscriptions = await db
        .select()
        .from(subscriptions)
        .where(eq(subscriptions.status, 'active'));
      
      for (const subscription of allSubscriptions) {
        // Skip premium/enterprise (unlimited tokens)
        if (subscription.plan === 'premium' || subscription.plan === 'enterprise') {
          continue;
        }
        
        // Check if current period has ended
        if (subscription.currentPeriodEnd && new Date(subscription.currentPeriodEnd) <= now) {
          // Refill tokens
          await db
            .update(subscriptions)
            .set({
              tokenBalance: subscription.monthlyTokenLimit,
              currentPeriodStart: now,
              currentPeriodEnd: new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000), // +30 days
              updatedAt: now,
            })
            .where(eq(subscriptions.id, subscription.id));
          
          // Record transaction
          await db.insert(tokenTransactions).values({
            userId: subscription.userId,
            amount: subscription.monthlyTokenLimit,
            type: 'allocation',
            feature: 'monthly_refill',
            description: `Monthly token refill for ${subscription.plan} plan`,
          });
          
          console.log(`Refilled tokens for user ${subscription.userId} (${subscription.plan} plan)`);
        }
      }
      
      console.log('Token refill check completed');
    } catch (error) {
      console.error('Token refill error:', error);
    }
  });
  
  console.log('Token refill cron job started (runs daily at midnight)');
}
