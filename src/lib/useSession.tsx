// src/lib/useSession.tsx
// Login and logout. The Student ID + password are checked on the SERVER (Edge Function "parent-login");
// the browser never sees a password list and never stores a password.
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import type { Session } from '@supabase/supabase-js';
import { supabase } from './supabase';
import { resetTabState } from './tabState';

export type LoginFailure = 'invalid' | 'network' | 'server';
export class LoginError extends Error {
  kind: LoginFailure;
  constructor(kind: LoginFailure) { super(kind); this.kind = kind; }
}

interface SessionValue {
  session: Session | null;
  ready: boolean;
  login: (studentId: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const Ctx = createContext<SessionValue | null>(null);

export const SessionProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const qc = useQueryClient();
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let alive = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!alive) return;
      setSession(data.session);
      setReady(true);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, s) => {
      setSession(s);
      setReady(true);
    });
    return () => { alive = false; sub.subscription.unsubscribe(); };
  }, []);

  const login = useCallback(async (studentId: string, password: string) => {
    const base = import.meta.env.VITE_SUPABASE_URL as string;
    const anon = import.meta.env.VITE_SUPABASE_ANON_KEY as string;
    let res: Response;
    try {
      res = await fetch(`${base}/functions/v1/parent-login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', apikey: anon, Authorization: `Bearer ${anon}` },
        body: JSON.stringify({ studentId, password }),
      });
    } catch {
      throw new LoginError('network');
    }
    if (res.status === 401) throw new LoginError('invalid');
    if (!res.ok) throw new LoginError('server');
    const data = (await res.json()) as { access_token: string; refresh_token: string };
    const { error } = await supabase.auth.setSession({ access_token: data.access_token, refresh_token: data.refresh_token });
    if (error) throw new LoginError('server');
  }, []);

  const logout = useCallback(async () => {
    await supabase.auth.signOut();
    qc.clear();
    resetTabState();
  }, [qc]);

  const value = useMemo(() => ({ session, ready, login, logout }), [session, ready, login, logout]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
};

export const useSession = (): SessionValue => {
  const v = useContext(Ctx);
  if (!v) throw new Error('useSession must be used inside <SessionProvider>');
  return v;
};
