import passport from 'passport';
import { Strategy as LocalStrategy } from 'passport-local';
import { db } from './db';
import { users } from '@shared/schema';
import { eq } from 'drizzle-orm';
import bcrypt from 'bcryptjs';
import type { Express, Request, Response, NextFunction } from 'express';
import session from 'express-session';
import createMemoryStore from 'memorystore';

const MemoryStore = createMemoryStore(session);

// Password hashing utilities
export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

// Configure passport local strategy
passport.use(
  new LocalStrategy(
    {
      usernameField: 'email',
      passwordField: 'password',
    },
    async (email, password, done) => {
      try {
        console.log('🔍 Authentication attempt for email:', email);
        const [user] = await db
          .select()
          .from(users)
          .where(eq(users.email, email))
          .limit(1);

        console.log('🔍 User found:', user ? 'Yes' : 'No');
        if (user) {
          console.log('🔍 User details:', { 
            id: user.id, 
            email: user.email, 
            role: user.role, 
            isActive: user.isActive 
          });
          console.log('🔍 Password hash length:', user.password.length);
        }

        if (!user) {
          return done(null, false, { message: 'Invalid email or password' });
        }

        if (!user.isActive) {
          return done(null, false, { message: 'Account is deactivated' });
        }

        const isValid = await verifyPassword(password, user.password);
        console.log('🔍 Password verification result:', isValid);

        if (!isValid) {
          return done(null, false, { message: 'Invalid email or password' });
        }

        return done(null, user);
      } catch (error) {
        console.error('🔍 Authentication error:', error);
        return done(error);
      }
    }
  )
);

// Serialize user for session
passport.serializeUser((user: any, done) => {
  done(null, user.id);
});

// Deserialize user from session
passport.deserializeUser(async (id: number, done) => {
  try {
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.id, id))
      .limit(1);

    if (!user) {
      return done(null, false);
    }

    done(null, user);
  } catch (error) {
    done(error);
  }
});

// Setup authentication middleware
export function setupAuth(app: Express) {
  // Session configuration
  app.use(
    session({
      secret: process.env.SESSION_SECRET || 'lehrki-secret-key-change-in-production',
      resave: false,
      saveUninitialized: false,
      store: new MemoryStore({
        checkPeriod: 86400000, // prune expired entries every 24h
      }),
      cookie: {
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
      },
    })
  );

  // Initialize passport
  app.use(passport.initialize());
  app.use(passport.session());
}

// Authentication middleware
export function requireAuth(req: Request, res: Response, next: NextFunction) {
  if (req.isAuthenticated()) {
    return next();
  }
  res.status(401).json({ message: 'Authentication required' });
}

// Role-based authorization middleware
export function requireRole(...roles: string[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    const user = req.user as any;
    if (!roles.includes(user.role)) {
      return res.status(403).json({ message: 'Insufficient permissions' });
    }

    next();
  };
}

// Admin-only middleware
export const requireAdmin = requireRole('admin');

// Teacher or Admin middleware
export const requireTeacher = requireRole('teacher', 'admin');

// Extend Express Request type
declare global {
  namespace Express {
    interface User {
      id: number;
      email: string;
      username: string;
      fullName: string | null;
      role: 'student' | 'teacher' | 'admin';
      avatar: string | null;
      bio: string | null;
      language: 'en' | 'de' | 'es' | 'fr' | null;
      theme: string | null;
      emailVerified: boolean | null;
      isActive: boolean | null;
      organizationId: number | null;
      createdAt: Date;
      updatedAt: Date;
    }
  }
}
