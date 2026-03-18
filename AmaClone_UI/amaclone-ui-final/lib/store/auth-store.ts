import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { UserDTO } from '@/lib/api';

interface AuthStore {
  token: string | null;
  user: UserDTO | null;
  isLoggedIn: boolean;
  isSeller: boolean;
  setAuth: (token: string, user: UserDTO) => void;
  logout: () => void;
  updateUser: (user: UserDTO) => void;
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      token: null,
      user: null,
      isLoggedIn: false,
      isSeller: false,

      setAuth: (token, user) => {
        if (typeof window !== 'undefined') {
          localStorage.setItem('token', token);
        }
        set({
          token,
          user,
          isLoggedIn: true,
          isSeller: user.role === 'ROLE_SELLER',
        });
      },

      initializeAuth: () => {
        if (typeof window !== 'undefined') {
          const token = localStorage.getItem('token');
          if (token) {
            set({ token, isLoggedIn: true });
          }
        }
      },

      logout: () => {
        if (typeof window !== 'undefined') {
          localStorage.removeItem('token');
        }
        set({ token: null, user: null, isLoggedIn: false, isSeller: false });
      },

      updateUser: (user) =>
        set({ user, isSeller: user.role === 'ROLE_SELLER' }),
    }),
    {
      name: 'auth-storage',
      skipHydration: true,
    }
  )
);
