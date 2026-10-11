import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { supabase } from '../api/supabase';

export interface ReloreUser {
  id: string;
  email?: string;
  user_metadata: {
    full_name?: string;
    avatar_url?: string;
    onboarded?: boolean;
    [key: string]: unknown;
  };
}

interface AuthContextValue {
  user: ReloreUser | null;
  session: Session | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  setOnboarded: (value: boolean) => Promise<void>;
  mockSetUser: (user: ReloreUser | null) => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const isMockMode =
  import.meta.env.VITE_USE_MOCKS === 'true' ||
  (!import.meta.env.PROD &&
    (!import.meta.env.VITE_SUPABASE_URL ||
      import.meta.env.VITE_SUPABASE_URL.includes('placeholder')));

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<ReloreUser | null>(() => {
    if (!isMockMode) {
      localStorage.removeItem('relore_mock_user');
      return null;
    }
    const stored = localStorage.getItem('relore_mock_user');
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch {
        return null;
      }
    }
    return null;
  });

  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(!isMockMode);

  useEffect(() => {
    if (isMockMode) {
      return;
    }

    // Initialize real Supabase session
    supabase.auth.getSession().then(({ data: { session: initialSession } }) => {
      setSession(initialSession);
      if (initialSession?.user) {
        setUser(mapSupabaseUser(initialSession.user));
      }
      setIsLoading(false);
    });

    // Listen to auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, currentSession) => {
      setSession(currentSession);
      if (currentSession?.user) {
        setUser(mapSupabaseUser(currentSession.user));
      } else {
        setUser(null);
      }
      setIsLoading(false);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const signInWithGoogle = async () => {
    if (isMockMode) {
      const mockUser: ReloreUser = {
        id: 'usr-mock-123',
        email: 'abhi@example.com',
        user_metadata: {
          full_name: 'Abhi',
          avatar_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&q=80',
          onboarded: false,
        },
      };
      setUser(mockUser);
      localStorage.setItem('relore_mock_user', JSON.stringify(mockUser));
      return;
    }

    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });

    if (error) {
      throw error;
    }
  };

  const signOut = async () => {
    sessionStorage.removeItem('relore_linking_code');
    sessionStorage.removeItem('relore_linking_code_expires');
    sessionStorage.removeItem('relore_chat_history');
    localStorage.removeItem('relore_mock_user');

    if (!isMockMode) {
      await supabase.auth.signOut();
    }

    setUser(null);
    setSession(null);
  };

  const setOnboarded = async (value: boolean) => {
    if (user) {
      const updatedUser: ReloreUser = {
        ...user,
        user_metadata: {
          ...user.user_metadata,
          onboarded: value,
        },
      };
      setUser(updatedUser);

      if (isMockMode) {
        localStorage.setItem('relore_mock_user', JSON.stringify(updatedUser));
      } else {
        await supabase.auth.updateUser({
          data: { onboarded: value },
        });
      }
    }
  };

  const mockSetUser = (nextUser: ReloreUser | null) => {
    setUser(nextUser);
    if (nextUser) {
      localStorage.setItem('relore_mock_user', JSON.stringify(nextUser));
    } else {
      localStorage.removeItem('relore_mock_user');
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        isLoading,
        isAuthenticated: !!user,
        signInWithGoogle,
        signOut,
        setOnboarded,
        mockSetUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

/* eslint-disable-next-line react-refresh/only-export-components */
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

function mapSupabaseUser(user: User): ReloreUser {
  return {
    id: user.id,
    email: user.email,
    user_metadata: {
      full_name: user.user_metadata?.full_name,
      avatar_url: user.user_metadata?.avatar_url,
      onboarded: user.user_metadata?.onboarded ?? false,
      ...user.user_metadata,
    },
  };
}
