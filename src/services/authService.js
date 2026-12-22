// Account functions used by AuthContext. Accounts are stored in MongoDB via
// the API (server/routes/auth.js). The browser keeps only a session token
// and a cached copy of the user in localStorage.
import { api, ApiError, getSession, setSession, SESSION_KEYS } from './api';

export { ApiError as AuthError };
export { validateEmail, validatePhone, validatePassword } from './validation';

export async function register({ name, email, phone, password }) {
  const { user, token } = await api('/auth/register', { method: 'POST', body: { name, email, phone, password } });
  setSession({ token, user });
  return user;
}

export async function login({ email, password }) {
  const { user, token } = await api('/auth/login', { method: 'POST', body: { email, password } });
  setSession({ token, user });
  return user;
}

export async function logout() {
  try {
    await api('/auth/logout', { method: 'POST' });
  } catch {
    // Signing out locally is enough if the server can't be reached.
  }
  setSession(null);
}

/** Cached user, available instantly on page load. */
export function getCurrentUser() {
  return getSession()?.user ?? null;
}

/** Checks the session with the server; clears it if it has expired. */
export async function refreshCurrentUser() {
  const session = getSession();
  if (!session?.token) return null;
  try {
    const { user } = await api('/auth/me');
    setSession({ ...session, user });
    return user;
  } catch (err) {
    if (err.status === 401) {
      setSession(null);
      return null;
    }
    return session.user; // offline: keep the cached user
  }
}

export async function updateProfile(_userId, changes) {
  const { user } = await api('/auth/me', { method: 'PATCH', body: changes });
  setSession({ ...getSession(), user });
  return user;
}

export async function changePassword(_userId, current, next) {
  await api('/auth/password', { method: 'POST', body: { current, next } });
}

export const SESSION_STORAGE_KEYS = SESSION_KEYS;
