import { api } from '@/lib/api';
import { User, LoginCredentials, RegisterData, AuthResponse } from '@/types';

export const authService = {
  // Direct API methods
  getMe: api.auth.getMe.bind(api.auth),
  getProfile: api.auth.getProfile.bind(api.auth),
  updateProfile: api.auth.updateProfile.bind(api.auth),
  changePassword: api.auth.changePassword.bind(api.auth),

  // Enhanced methods with token management
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    const response = await api.auth.login(credentials);
    if (response.token) {
      api.setToken(response.token);
    }
    return response;
  },

  async register(data: RegisterData): Promise<AuthResponse> {
    const response = await api.auth.register(data);
    if (response.token) {
      api.setToken(response.token);
    }
    return response;
  },

  logout(): void {
    api.clearToken();
  },

  isAuthenticated(): boolean {
    return typeof window !== 'undefined' && !!localStorage.getItem('token');
  }
};