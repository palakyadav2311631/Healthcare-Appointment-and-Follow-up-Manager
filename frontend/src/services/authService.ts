import api from './api';
import { AuthResponse, User } from '../types';

export const authService = {
  async login(email: string, password: string): Promise<AuthResponse> {
    const { data } = await api.post('/auth/login', { email, password });
    return data;
  },

  async register(name: string, email: string, password: string, role: string, phone?: string): Promise<AuthResponse> {
    const { data } = await api.post('/auth/register', { name, email, password, role, phone });
    return data;
  },

  async getMe(): Promise<{ user: User }> {
    const { data } = await api.get('/auth/me');
    return data;
  },
};
