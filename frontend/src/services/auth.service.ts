import api from '@/lib/api';
import type { ApiResponse, AuthResponse, User } from '@/types';

export const authService = {
    async login(email: string, password: string): Promise<AuthResponse> {
        const { data } = await api.post<ApiResponse<AuthResponse>>('/auth/login', {
            email,
            password,
        });
        return data.data!;
    },

    async register(name: string, email: string, password: string): Promise<AuthResponse> {
        const { data } = await api.post<ApiResponse<AuthResponse>>('/auth/register', {
            name,
            email,
            password,
        });
        return data.data!;
    },

    async logout(): Promise<void> {
        await api.post('/auth/logout');
        localStorage.removeItem('accessToken');
    },

    async refreshToken(): Promise<AuthResponse> {
        const { data } = await api.post<ApiResponse<AuthResponse>>('/auth/refresh');
        return data.data!;
    },

    async forgotPassword(email: string): Promise<void> {
        await api.post('/auth/forgot-password', { email });
    },

    async resetPassword(token: string, password: string): Promise<void> {
        await api.post('/auth/reset-password', { token, password });
    },

    async verifyEmail(token: string): Promise<void> {
        await api.post('/auth/verify-email', { token });
    },

    async getProfile(): Promise<User> {
        const { data } = await api.get<ApiResponse<User>>('/user/profile');
        return data.data!;
    },

    async updateProfile(name: string, avatar?: string): Promise<User> {
        const { data } = await api.put<ApiResponse<User>>('/user/profile', {
            name,
            avatar,
        });
        return data.data!;
    },

    async changePassword(currentPassword: string, newPassword: string): Promise<void> {
        await api.put('/user/change-password', { currentPassword, newPassword });
    },

    async deleteAccount(): Promise<void> {
        await api.delete('/user/account');
    },
};

