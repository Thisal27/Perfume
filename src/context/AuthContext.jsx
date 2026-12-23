import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import * as auth from '../services/authService';

const AuthContext = createContext(null);

// Signed-in visitors are signed out after 20 minutes without activity.
// The server enforces the same limit (server/auth.js SESSION_IDLE_MINUTES).
const SESSION_IDLE_MINUTES = 20;
const IDLE_MS = SESSION_IDLE_MINUTES * 60_000;
// While someone is active, tell the server every few minutes so its clock restarts too.
const KEEP_ALIVE_MS = 4 * 60_000;
// Shared by all open tabs, so activity in one tab keeps the others signed in.
const ACTIVITY_KEY = 'aurum-last-activity';
const ACTIVITY_EVENTS = ['pointerdown', 'keydown', 'scroll', 'touchstart', 'wheel'];

const lastActivity = () => Number(localStorage.getItem(ACTIVITY_KEY)) || 0;
const markActivity = () => localStorage.setItem(ACTIVITY_KEY, String(Date.now()));

export function AuthProvider({ children }) {
  const [user, setUser] = useState(auth.getCurrentUser);
  // True right after a deliberate sign-out, so protected pages send the
  // visitor home rather than to the sign-in form.
  const [signedOut, setSignedOut] = useState(false);
  // True after an automatic sign-out for inactivity (the sign-in page explains it).
  const [sessionExpired, setSessionExpired] = useState(false);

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

  const expire = useCallback(async () => {
    await auth.logout();
    setSignedOut(false); // protected pages send the visitor to the sign-in page
    setSessionExpired(true);
    setUser(null);
  }, []);

  // Inactivity timer: runs only while someone is signed in.
  const userId = user?.id;
  useEffect(() => {
    if (!userId) return;
    if (Date.now() - lastActivity() >= IDLE_MS) {
      expire(); // e.g. the page was reopened after a long break
      return;
    }
    let lastWrite = 0;
    let lastPing = Date.now();
    const onActivity = () => {
      const now = Date.now();
      if (now - lastWrite > 5000) {
        markActivity();
        lastWrite = now;
      }
      if (now - lastPing > KEEP_ALIVE_MS) {
        lastPing = now;
        auth.refreshCurrentUser().then((u) => {
          if (!u) expire();
        });
      }
    };
    const check = () => {
      if (Date.now() - lastActivity() >= IDLE_MS) expire();
    };
    const onVisible = () => document.visibilityState === 'visible' && check();
    ACTIVITY_EVENTS.forEach((e) => window.addEventListener(e, onActivity, { passive: true }));
    document.addEventListener('visibilitychange', onVisible);
    const timer = setInterval(check, 30_000);
    return () => {
      ACTIVITY_EVENTS.forEach((e) => window.removeEventListener(e, onActivity));
      document.removeEventListener('visibilitychange', onVisible);
      clearInterval(timer);
    };
  }, [userId, expire]);

  const register = useCallback(async (data) => {
    const u = await auth.register(data);
    markActivity();
    setSessionExpired(false);
    setSignedOut(false);
    setUser(u);
    return u;
  }, []);

  const login = useCallback(async (data) => {
    const u = await auth.login(data);
    markActivity();
    setSessionExpired(false);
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
    () => ({ user, isAuthenticated: !!user, signedOut, sessionExpired, register, login, logout, updateProfile, changePassword }),
    [user, signedOut, sessionExpired, register, login, logout, updateProfile, changePassword],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
