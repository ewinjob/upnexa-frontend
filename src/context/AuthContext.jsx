import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { TOKEN_KEY, USER_KEY } from '../services/api.js';
import { authService } from '../services/auth.service.js';
import { useToast } from './ToastContext.jsx';

const AuthContext = createContext(null);

export function roleHome(role) {
  if (role === 'seller') return '/seller';
  if (role === 'admin') return '/admin';
  return '/account';
}

export function roleLabel(role) {
  if (role === 'seller') return 'Seller';
  if (role === 'admin') return 'Admin';
  return 'Customer';
}

function readStoredUser() {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readStoredUser);
  const [initializing, setInitializing] = useState(
    () => Boolean(localStorage.getItem(TOKEN_KEY))
  );
  const toast = useToast();

  const clearSession = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setUser(null);
  }, []);

  const logout = useCallback(
    ({ silent = false } = {}) => {
      clearSession();
      if (!silent) toast.info('You have been logged out.');
    },
    [clearSession, toast]
  );

  const applySession = useCallback(({ token, user: nextUser }) => {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(nextUser));
    setUser(nextUser);
    setInitializing(false);
  }, []);

  const login = useCallback(
    async (credentials) => {
      const { data } = await authService.login(credentials);
      applySession(data);
      return data.user;
    },
    [applySession]
  );

  const register = useCallback(
    async (payload) => {
      const { data } = await authService.register(payload);
      applySession(data);
      return data.user;
    },
    [applySession]
  );

  const loginWithGoogle = useCallback(
    async (profile) => {
      const { data } = await authService.google(profile);
      applySession(data);
      return data.user;
    },
    [applySession]
  );

  useEffect(() => {
    if (!localStorage.getItem(TOKEN_KEY)) {
      setInitializing(false);
      return undefined;
    }

    let cancelled = false;
    setInitializing(true);

    (async () => {
      try {
        const { data } = await authService.me();
        if (cancelled) return;
        localStorage.setItem(USER_KEY, JSON.stringify(data.user));
        setUser(data.user);
      } catch {
        if (!cancelled) clearSession();
      } finally {
        if (!cancelled) setInitializing(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [clearSession]);

  useEffect(() => {
    function handleUnauthorized(event) {
      if (!localStorage.getItem(TOKEN_KEY)) return;
      clearSession();
      toast.error(
        event.detail?.message || 'Your session has ended. Please log in again.'
      );
    }

    window.addEventListener('upnexa:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('upnexa:unauthorized', handleUnauthorized);
  }, [clearSession, toast]);

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      initializing,
      login,
      register,
      loginWithGoogle,
      logout,
      refreshUser: async () => {
        const { data } = await authService.me();
        localStorage.setItem(USER_KEY, JSON.stringify(data.user));
        setUser(data.user);
        return data.user;
      },
    }),
    [user, initializing, login, register, loginWithGoogle, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return context;
}
