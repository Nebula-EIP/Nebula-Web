'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import type { ReactNode } from 'react';
import { getCurrentUser, signOut as requestSignOut } from './api';
import type { AuthUser } from './types';

type AuthContextValue = Readonly<{
  user: AuthUser | null;
  loading: boolean;
  authenticate: (user: AuthUser) => void;
  clearSession: () => void;
  signOut: () => Promise<void>;
}>;

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: Readonly<{ children: ReactNode }>) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();

    void getCurrentUser(controller.signal)
      .then(setUser)
      .catch(() => setUser(null))
      .finally(() => setLoading(false));

    return () => controller.abort();
  }, []);

  const authenticate = useCallback((nextUser: AuthUser) => {
    setUser(nextUser);
  }, []);

  const clearSession = useCallback(() => {
    setUser(null);
  }, []);

  const signOut = useCallback(async () => {
    await requestSignOut();
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, loading, authenticate, clearSession, signOut }),
    [authenticate, clearSession, loading, signOut, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider.');
  }

  return context;
}
