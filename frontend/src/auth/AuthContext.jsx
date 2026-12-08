import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../lib/api';

// The hub has one admin and a signed session cookie. There is no /me endpoint,
// so "am I signed in?" is answered by whether /overview returns data.
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [state, setState] = useState({ status: 'checking', overview: null });

  const check = useCallback(async () => {
    try {
      const overview = await api.get('/overview');
      setState({ status: 'in', overview });
      return true;
    } catch {
      setState({ status: 'out', overview: null });
      return false;
    }
  }, []);

  useEffect(() => { check(); }, [check]);

  const login = useCallback(async (password) => {
    await api.post('/login', { password });
    await check();
  }, [check]);

  const logout = useCallback(async () => {
    await api.post('/logout', {});
    setState({ status: 'out', overview: null });
  }, []);

  const value = useMemo(() => ({ ...state, login, logout, refresh: check }), [state, login, logout, check]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
