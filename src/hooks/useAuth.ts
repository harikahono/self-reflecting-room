import { useCallback, useEffect, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';

const EMAIL_DOMAIN = 'reflectingroom.local';

export function useAuth() {
  const [session, setSession] = useState<Session | null | undefined>(undefined);

  useEffect(() => {
    let active = true;

    supabase.auth.getSession().then(({ data }) => {
      if (active) setSession(data.session);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, next) => {
      if (active) setSession(next);
    });

    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  // username pendek dipetakan ke email internal, mis. room1 -> room1@reflectingroom.local
  const signIn = useCallback(async (username: string, password: string) => {
    const clean = username.trim().toLowerCase();
    if (!clean || !password) return 'Username dan password belum diisi.';

    const email = clean.includes('@') ? clean : `${clean}@${EMAIL_DOMAIN}`;
    const { error } = await supabase.auth.signInWithPassword({ email, password });

    if (!error) return null;
    return error.message.toLowerCase().includes('invalid login credentials')
      ? 'Username atau password salah.'
      : 'Gagal masuk. Cek koneksi lalu coba lagi.';
  }, []);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
  }, []);

  return { session, loading: session === undefined, signIn, signOut };
}