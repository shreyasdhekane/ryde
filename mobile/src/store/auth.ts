import { create } from 'zustand';
import { apiRequest, clearToken, setToken } from '../api/client';

interface User {
  id: string;
  name: string;
  email: string;
  createdAt: string;
}

interface AuthState {
  user: User | null;
  status: 'idle' | 'loading' | 'ready';
  login: (email: string, password: string) => Promise<void>;
  signup: (name: string, email: string, phone: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  status: 'idle',

  login: async (email, password) => {
    set({ status: 'loading' });
    const res = await apiRequest<{ token: string; user: User }>('/auth/login', {
      method: 'POST',
      body: { email, password },
      auth: false,
    });
    await setToken(res.token);
    set({ user: res.user, status: 'ready' });
  },

  signup: async (name, email, phone, password) => {
    set({ status: 'loading' });
    const res = await apiRequest<{ token: string; user: User }>('/auth/signup', {
      method: 'POST',
      body: { name, email, phone, password },
      auth: false,
    });
    await setToken(res.token);
    set({ user: res.user, status: 'ready' });
  },

  logout: async () => {
    await clearToken();
    set({ user: null, status: 'idle' });
  },
}));
