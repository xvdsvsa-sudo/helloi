import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { authApi } from '../lib/api';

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
  createdAt: string;
  updatedAt: string;
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (data: Partial<User>) => Promise<void>;
  refetchUser: () => Promise<void>;
}

interface RegisterData {
  email: string;
  password: string;
  username: string;
  fullName?: string;
  role?: 'student' | 'teacher';
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchUser = async () => {
    try {
      const response: any = await authApi.getMe();
      setUser(response.user);
    } catch (error) {
      // Silently handle 401 errors - user is just not logged in
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchUser();
  }, []);

  const login = async (email: string, password: string) => {
    const response: any = await authApi.login({ email, password });
    setUser(response.user);
    return response;
  };

  const register = async (data: RegisterData) => {
    const response: any = await authApi.register(data);
    setUser(response.user);
    return response;
  };

  const logout = async () => {
    await authApi.logout();
    setUser(null);
  };

  const updateProfile = async (data: Partial<User>) => {
    const response: any = await authApi.updateProfile(data);
    setUser(response.user);
  };

  const refetchUser = async () => {
    await fetchUser();
  };

  const value: AuthContextType = {
    user,
    isLoading,
    isAuthenticated: !!user,
    login,
    register,
    logout,
    updateProfile,
    refetchUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
