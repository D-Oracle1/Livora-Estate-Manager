'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { useAuthStore } from '@/store/auth.store';
import type { Profile, Estate } from '@/types';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { setUser, setEstate, setLoading, reset } = useAuthStore();
  const router = useRouter();
  const supabase = createClient();

  useEffect(() => {
    const initAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();

      if (session?.user) {
        await loadUserProfile(session.user.id);
      } else {
        setLoading(false);
      }
    };

    initAuth();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_IN' && session) {
        await loadUserProfile(session.user.id);
        router.refresh();
      } else if (event === 'SIGNED_OUT') {
        reset();
        router.push('/login');
      } else if (event === 'TOKEN_REFRESHED' && session) {
        await loadUserProfile(session.user.id);
      }
    });

    return () => subscription.unsubscribe();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadUserProfile = async (userId: string) => {
    try {
      const { data: profile, error } = await supabase
        .from('profiles')
        .select('*, estate:estates(*)')
        .eq('id', userId)
        .single();

      if (error) throw error;

      const { estate, ...profileData } = profile as Profile & { estate: Estate };
      setUser(profileData);
      if (estate) setEstate(estate);
    } catch {
      reset();
    } finally {
      setLoading(false);
    }
  };

  return <>{children}</>;
}
