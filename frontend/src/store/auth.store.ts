'use client';

import { create } from 'zustand';
import type { User } from '@/types';
import { authService } from '@/services/auth.service';

interface AuthState {
    user: User | null;
    isLoading: boolean;
    isAuthenticated: boolean;
    error: string | null;
    login: (email: string, password: string) => Promise<void>;
    register: (name: string, email: string, password: string) => Promise<void>;
    logout: () => Promise<void>;
    fetchProfile: () => Promise<void>;
    updateProfile: (name: string, avatar?: string) => Promise<void>;
    clearError: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
    user: null,
    isLoading: false,
    isAuthenticated: false,
    error: null,

    login: async (email: string, password: string) => {
        set({ isLoading: true, error: null });
        try {
            const response = await authService.login(email, password);
            localStorage.setItem('accessToken', response.accessToken);
            set({ user: response.user, isAuthenticated: true, isLoading: false });
        } catch (error: any) {
            const message = error?.response?.data?.error || 'Login failed';
            set({ error: message, isLoading: false });
            throw new Error(message);
        }
    },

    register: async (name: string, email: string, password: string) => {
        set({ isLoading: true, error: null });
        try {
            const response = await authService.register(name, email, password);
            localStorage.setItem('accessToken', response.accessToken);
            set({ user: response.user, isAuthenticated: true, isLoading: false });
        } catch (error: any) {
            const message = error?.response?.data?.error || 'Registration failed';
            set({ error: message, isLoading: false });
            throw new Error(message);
        }
    },

    logout: async () => {
        try {
            await authService.logout();
        } catch {
            // Ignore logout errors
        } finally {
            localStorage.removeItem('accessToken');
            set({ user: null, isAuthenticated: false, error: null });
        }
    },

    fetchProfile: async () => {
        set({ isLoading: true });
        try {
            const user = await authService.getProfile();
            set({ user, isAuthenticated: true, isLoading: false });
        } catch {
            set({ user: null, isAuthenticated: false, isLoading: false });
        }
    },

    updateProfile: async (name: string, avatar?: string) => {
        try {
            const user = await authService.updateProfile(name, avatar);
            set({ user });
        } catch (error: any) {
            const message = error?.response?.data?.error || 'Update failed';
            set({ error: message });
            throw new Error(message);
        }
    },

    clearError: () => set({ error: null }),
}));

