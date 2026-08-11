import create from 'zustand';
import { User } from '../types/models';
import axios from 'axios';

interface AuthState {
  isAuthenticated: boolean;
  user: User | null;
  token: string | null;
  fetchMe: () => Promise<void>;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  isAuthenticated: false,
  user: null,
  token: localStorage.getItem('token'),

  fetchMe: async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        set({ isAuthenticated: false, user: null, token: null });
        return;
      }
      const response = await axios.get<User>('/api/v1/auth/me', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      set({ user: response.data, isAuthenticated: true, token });
    } catch (error) {
      set({ isAuthenticated: false, user: null, token: null });
      localStorage.removeItem('token');
    }
  },

  login: async (username, password) => {
    const response = await axios.post<{ access_token: string; user: User }>('/api/v1/auth/login', { username, password });
    const { access_token, user } = response.data;
    localStorage.setItem('token', access_token);
    set({ token: access_token, user, isAuthenticated: true });
  },

  logout: () => {
    localStorage.removeItem('token');
    set({ isAuthenticated: false, user: null, token: null });
  },
}));
