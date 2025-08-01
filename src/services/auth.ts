import api from './api';
import { AuthTokens, LoginCredentials, RegisterData, User } from '../types';

export const authService = {
  async login(credentials: LoginCredentials): Promise<AuthTokens> {
    const formData = new FormData();
    formData.append('username', credentials.username);
    formData.append('password', credentials.password);

    const response = await api.instance.post<AuthTokens>('/auth/login', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    await api.saveTokens(response.data);
    return response.data;
  },

  async register(data: RegisterData): Promise<User> {
    const response = await api.instance.post<User>('/auth/register', data);
    return response.data;
  },

  async getCurrentUser(): Promise<User> {
    const response = await api.instance.get<User>('/auth/me');
    return response.data;
  },

  async logout(): Promise<void> {
    await api.clearTokens();
  },
};