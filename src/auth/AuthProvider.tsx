import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { ApiError, setUnauthorizedHandler } from '../api/client';
import { api } from '../api/endpoints';
import type { Profile } from '../api/types';
import { tokenStore } from './tokenStore';

type Status = 'restoring' | 'signedOut' | 'signedIn';
interface AuthValue {
  status: Status;
  user: Profile | null;
  /** Shown on the sign-in page, e.g. after a 401. */
  notice: string | null;
  /** Why the last session ended: a deliberate sign out starts the next person at home, an expiry returns to the same page. */
  ended: 'signedOut' | 'expired' | null;
  signIn: (phone: string, pin: string) => Promise<void>;
  signOut: () => void;
}
const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<Status>(() => (tokenStore.get() ? 'restoring' : 'signedOut'));
  const [user, setUser] = useState<Profile | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [ended, setEnded] = useState<AuthValue['ended']>(null);

  const endSession = useCallback((message: string | null, why: AuthValue['ended'] = 'expired') => {
    tokenStore.clear();
    setEnded(why);
    setUser(null);
    setStatus('signedOut');
    setNotice(message);
  }, []);

  // Any 401 from an authenticated request ends the session.
  useEffect(() => {
    setUnauthorizedHandler(() => endSession('Your session ended. Please sign in again.'));
    return () => setUnauthorizedHandler(null);
  }, [endSession]);

  // Restore the session after a reload.
  useEffect(() => {
    if (status !== 'restoring') return;
    const ctrl = new AbortController();
    api.me(ctrl.signal)
      .then((profile) => {
        setUser(profile);
        setStatus('signedIn');
      })
      .catch((err: unknown) => {
        if ((err as Error)?.name === 'AbortError') return;
        if (err instanceof ApiError && err.status === 401) return; // handler already ended the session
        // Server unreachable: keep the token, show sign-in with the reason.
        setStatus('signedOut');
        setNotice(err instanceof ApiError ? err.message : 'Could not check your session.');
      });
    return () => ctrl.abort();
  }, [status]);

  const signIn = useCallback(async (phone: string, pin: string) => {
    const { token, user: profile } = await api.login(phone, pin);
    tokenStore.set(token);
    setUser(profile);
    setNotice(null);
    setStatus('signedIn');
  }, []);

  const signOut = useCallback(() => endSession('You have signed out.', 'signedOut'), [endSession]);

  const value = useMemo(() => ({ status, user, notice, ended, signIn, signOut }), [status, user, notice, ended, signIn, signOut]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthValue {
  const v = useContext(AuthContext);
  if (!v) throw new Error('useAuth outside AuthProvider');
  return v;
}
