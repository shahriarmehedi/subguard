import { supabase } from '@/integrations/supabase/client';

// User role types
export type UserRole = 'freelancer' | 'team_owner' | 'admin';

export interface AuthError {
  message: string;
  status?: number;
}

export interface AuthResponse {
  error: AuthError | null;
}

// Core authentication utilities
export const authUtils = {
  // Sign up with email and password
  signUp: async (email: string, password: string, role: UserRole = 'freelancer'): Promise<AuthResponse> => {
    const redirectUrl = `${window.location.origin}/`;
    
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: redirectUrl,
        data: {
          role: role
        }
      }
    });
    
    return { error };
  },

  // Sign in with email and password
  signIn: async (email: string, password: string): Promise<AuthResponse> => {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    
    return { error };
  },

  // Sign in with Google
  signInWithGoogle: async (): Promise<AuthResponse> => {
    const redirectUrl = `${window.location.origin}/`;
    
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: redirectUrl
      }
    });
    
    return { error };
  },

  // Sign out
  signOut: async (): Promise<AuthResponse> => {
    const { error } = await supabase.auth.signOut();
    return { error };
  },

  // Delete user account
  deleteAccount: async (confirmationText: string): Promise<AuthResponse> => {
    const { error } = await supabase.functions.invoke('delete-user-account', {
      body: { confirmationText }
    });
    
    return { error };
  },

  // Get current user's role
  getCurrentUserRole: async (userId: string): Promise<UserRole | null> => {
    const { data, error } = await supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', userId)
      .maybeSingle();
    
    if (error || !data) return null;
    return data.role as UserRole;
  },

  // Check if user has specific role
  hasRole: async (userId: string, role: UserRole): Promise<boolean> => {
    const userRole = await authUtils.getCurrentUserRole(userId);
    return userRole === role;
  }
};

// Form validation utilities
export const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const validatePassword = (password: string): { isValid: boolean; message?: string } => {
  if (password.length < 6) {
    return { isValid: false, message: 'Password must be at least 6 characters long' };
  }
  return { isValid: true };
};

// Error message helpers
export const getAuthErrorMessage = (error: any): string => {
  if (!error) return '';
  
  const message = error.message || error.toString();
  
  if (message.includes('User already registered')) {
    return 'An account with this email already exists. Please sign in instead.';
  }
  
  if (message.includes('Invalid login credentials')) {
    return 'Invalid email or password. Please check your credentials and try again.';
  }
  
  if (message.includes('Email not confirmed')) {
    return 'Please check your email and click the confirmation link before signing in.';
  }
  
  return message;
};