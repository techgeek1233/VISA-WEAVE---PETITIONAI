import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { loginUser, registerUser, getMe, updateProfile } from '../services/api';

const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      loading: false,
      error: null,

      login: async (email, password) => {
        set({ loading: true, error: null });
        try {
          const { data } = await loginUser({ email, password });
          localStorage.setItem('token', data.token);
          set({ user: data, token: data.token, loading: false });
          return data;
        } catch (err) {
          const msg = err.response?.data?.message || 'Login failed';
          set({ error: msg, loading: false });
          throw new Error(msg);
        }
      },

      register: async (name, email, password, role) => {
        set({ loading: true, error: null });
        try {
          const { data } = await registerUser({ name, email, password, role });
          localStorage.setItem('token', data.token);
          set({ user: data, token: data.token, loading: false });
          return data;
        } catch (err) {
          const msg = err.response?.data?.message || 'Registration failed';
          set({ error: msg, loading: false });
          throw new Error(msg);
        }
      },

      logout: () => {
        localStorage.removeItem('token');
        set({ user: null, token: null });
      },

      refreshUser: async () => {
        try {
          const { data } = await getMe();
          set({ user: { ...get().user, ...data } });
        } catch (err) {
          get().logout();
        }
      },

      updateUser: async (profileData) => {
        set({ loading: true });
        try {
          const { data } = await updateProfile(profileData);
          localStorage.setItem('token', data.token);
          set({ user: { ...get().user, ...data }, token: data.token, loading: false });
        } catch (err) {
          set({ loading: false });
          throw err;
        }
      },

      clearError: () => set({ error: null }),
    }),
    { name: 'auth-storage', partialize: (s) => ({ user: s.user, token: s.token }) }
  )
);

export default useAuthStore;
