import { Express, Router } from 'express';
import authRoutes from './auth.routes';
import quizRoutes from './quiz.routes';
import aiRoutes from './ai.routes';
import subscriptionRoutes from './subscription.routes';
import communityRoutes from './community.routes';
import assessmentRoutes from './assessment.routes';
import resourceRoutes from './resource.routes';
import analyticsRoutes from './analytics.routes';
import notificationRoutes from './notification.routes';
import adminRoutes from './admin.routes';
import { aiService } from '../ai-service';

export function registerApiRoutes(app: Express) {
  // Authentication routes
  app.use('/api/auth', authRoutes);
  
  // Quiz routes
  app.use('/api/quizzes', quizRoutes);
  
  // Assessment routes
  app.use('/api/assessments', assessmentRoutes);
  
  // Public AI chat endpoint (no auth required)
  const publicRouter = Router();
  publicRouter.post('/chat', async (req, res) => {
    try {
      const { message, context, conversationHistory } = req.body;
      if (!message) return res.status(400).json({ message: 'Message is required' });
      const userContext = req.isAuthenticated() ? {
        userId: (req.user as any)?.id,
        role: (req.user as any)?.role,
        username: (req.user as any)?.username,
      } : null;
      const response = await aiService.chat({
        message,
        context: userContext ? `${context || ''} User: ${userContext.username} (${userContext.role})` : context,
        conversationHistory,
      });
      res.json({ response });
    } catch (error) {
      console.error('Chat error:', error);
      res.status(500).json({ message: 'Failed to process chat message' });
    }
  });
  app.use('/api/ai', publicRouter);
  
  // AI service routes
  app.use('/api/ai', aiRoutes);
  
  // Subscription routes
  app.use('/api/subscription', subscriptionRoutes);
  
  // Community routes
  app.use('/api/community', communityRoutes);
  
  // Resource library routes
  app.use('/api/resources', resourceRoutes);
  
  // Analytics routes
  app.use('/api/analytics', analyticsRoutes);
  
  // Notification routes
  app.use('/api/notifications', notificationRoutes);
  
  // Debug endpoint to check users
  app.get('/api/debug/users', async (req, res) => {
    try {
      const { db } = await import('../db');
      const { users } = await import('@shared/schema');
      
      const allUsers = await db.select().from(users);
      
      // Remove password hashes for security
      const safeUsers = allUsers.map(user => ({
        id: user.id,
        email: user.email,
        username: user.username,
        fullName: user.fullName,
        role: user.role,
        isActive: user.isActive,
        emailVerified: user.emailVerified,
        createdAt: user.createdAt,
      }));
      
      res.json({ users: safeUsers, count: safeUsers.length });
    } catch (error) {
      console.error('Error fetching users:', error);
      res.status(500).json({ message: 'Failed to fetch users' });
    }
  });
  
  // Public seed endpoint for admin user creation (separate endpoint to avoid admin router interference)
  app.post('/api/seed-admin', async (req, res) => {
    try {
      const { email = 'admin@lehrki.com', password = 'admin123', username = 'admin' } = req.body;
      
      // Import bcrypt
      const bcrypt = await import('bcryptjs');
      const { db } = await import('../db');
      const { users, subscriptions } = await import('@shared/schema');
      const { eq } = await import('drizzle-orm');
      
      // Check if admin already exists
      const existingAdmin = await db
        .select()
        .from(users)
        .where(eq(users.email, email))
        .limit(1);

      if (existingAdmin.length > 0) {
        return res.status(400).json({ message: 'Admin user already exists' });
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(password, 12);

      // Create admin user
      const [newUser] = await db
        .insert(users)
        .values({
          email,
          password: hashedPassword,
          username,
          fullName: 'System Administrator',
          role: 'admin',
          isActive: true,
          emailVerified: true,
        })
        .returning();

      // Create subscription for admin
      await db.insert(subscriptions).values({
        userId: newUser.id,
        plan: 'premium',
        status: 'active',
        tokenBalance: 10000,
        monthlyTokenLimit: 10000,
      });

      const { password: _, ...userWithoutPassword } = newUser;
      res.status(201).json({ 
        message: 'Admin user created successfully',
        credentials: { email, password },
        user: userWithoutPassword 
      });
    } catch (error) {
      console.error('Error creating admin user:', error);
      res.status(500).json({ message: 'Failed to create admin user' });
    }
  });
  
  // Admin routes
  app.use('/api/admin', adminRoutes);
  
  // Health check
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });
}
