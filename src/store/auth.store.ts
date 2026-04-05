import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Profile, Estate } from '@/types';

interface AuthState {
  user: Profile | null;
  estate: Estate | null;
  isLoading: boolean;
  setUser: (user: Profile | null) => void;
  setEstate: (estate: Estate | null) => void;
  setLoading: (loading: boolean) => void;
  reset: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      estate: null,
      isLoading: true,
      setUser: (user) => set({ user }),
      setEstate: (estate) => set({ estate }),
      setLoading: (isLoading) => set({ isLoading }),
      reset: () => set({ user: null, estate: null, isLoading: false }),
    }),
    {
      name: 'estateos-auth',
      partialize: (state) => ({ user: state.user, estate: state.estate }),
    }
  )
);
