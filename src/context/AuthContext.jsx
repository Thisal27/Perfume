import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import * as auth from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(auth.getCurrentUser);
  // True right after a deliberate sign-out, so protected pages send the
  // visitor home rather than to the sign-in form.
  const [signedOut, setSignedOut] = useState(false);

  // Confirm the saved session with the server once on start-up.
  useEffect(() => {
    auth.refreshCurrentUser().then(setUser);
  }, []);

  // Keep sign-in state in sync across open tabs.
  useEffect(() => {
    const onStorage = (e) => {
      if (auth.SESSION_STORAGE_KEYS.includes(e.key)) setUser(auth.getCurrentUser());
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const register = useCallback(async (data) => {
    const u = await auth.register(data);
    setSignedOut(false);
    setUser(u);
    return u;
  }, []);

  const login = useCallback(async (data) => {
    const u = await auth.login(data);
    setSignedOut(false);
    setUser(u);
    return u;
  }, []);

  const logout = useCallback(async () => {
    await auth.logout();
    setSignedOut(true);
    setUser(null);
  }, []);

  const updateProfile = useCallback(
    async (changes) => {
      const u = await auth.updateProfile(user.id, changes);
      setUser(u);
      return u;
    },
    [user],
  );

  const changePassword = useCallback((current, next) => auth.changePassword(user.id, current, next), [user]);

  const value = useMemo(
    () => ({ user, isAuthenticated: !!user, signedOut, register, login, logout, updateProfile, changePassword }),
    [user, signedOut, register, login, logout, updateProfile, changePassword],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
