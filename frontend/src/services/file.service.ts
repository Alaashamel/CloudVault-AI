import api from '@/lib/api';
import type { ApiResponse, FileItem, PaginatedResponse } from '@/types';

export const fileService = {
    async getFiles(params?: {
        folderId?: string;
        page?: number;
        limit?: number;
        sort?: string;
        order?: 'asc' | 'desc';
        search?: string;
        category?: string;
    }): Promise<PaginatedResponse<FileItem>> {
        const { data } = await api.get<PaginatedResponse<FileItem>>('/files', { params });
        return data;
    },

    async getFile(id: string): Promise<FileItem> {
        const { data } = await api.get<ApiResponse<FileItem>>(`/files/${id}`);
        return data.data!;
    },

    async uploadFile(file: File, folderId?: string, onProgress?: (progress: number) => void): Promise<FileItem> {
        const formData = new FormData();
        formData.append('file', file);
        if (folderId) formData.append('folderId', folderId);

        const { data } = await api.post<ApiResponse<FileItem>>('/files/upload', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
            onUploadProgress: (progressEvent) => {
                if (onProgress && progressEvent.total) {
                    const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total);
                    onProgress(percent);
                }
            },
        });
        return data.data!;
    },

    async uploadChunk(file: File, chunkIndex: number, totalChunks: number): Promise<void> {
        const formData = new FormData();
        formData.append('chunk', file);
        formData.append('chunkIndex', String(chunkIndex));
        formData.append('totalChunks', String(totalChunks));
        await api.post('/files/upload/chunk', formData);
    },

    async renameFile(id: string, name: string): Promise<FileItem> {
        const { data } = await api.put<ApiResponse<FileItem>>(`/files/${id}/rename`, { name });
        return data.data!;
    },

    async moveFile(id: string, folderId: string): Promise<FileItem> {
        const { data } = await api.put<ApiResponse<FileItem>>(`/files/${id}/move`, { folderId });
        return data.data!;
    },

    async copyFile(id: string, folderId?: string): Promise<FileItem> {
        const { data } = await api.post<ApiResponse<FileItem>>(`/files/${id}/copy`, { folderId });
        return data.data!;
    },

    async deleteFile(id: string): Promise<void> {
        await api.delete(`/files/${id}`);
    },

    async permanentDelete(id: string): Promise<void> {
        await api.delete(`/files/${id}/permanent`);
    },

    async restoreFile(id: string): Promise<FileItem> {
        const { data } = await api.post<ApiResponse<FileItem>>(`/files/${id}/restore`);
        return data.data!;
    },

    async toggleStar(id: string): Promise<FileItem> {
        const { data } = await api.post<ApiResponse<FileItem>>(`/files/${id}/star`);
        return data.data!;
    },

    async toggleFavorite(id: string): Promise<FileItem> {
        const { data } = await api.post<ApiResponse<FileItem>>(`/files/${id}/favorite`);
        return data.data!;
    },

    async getRecycleBin(): Promise<PaginatedResponse<FileItem>> {
        const { data } = await api.get<PaginatedResponse<FileItem>>('/files/recycle-bin');
        return data;
    },

    async emptyRecycleBin(): Promise<void> {
        await api.delete('/files/recycle-bin');
    },

    async getRecentFiles(limit: number = 10): Promise<FileItem[]> {
        const { data } = await api.get<ApiResponse<FileItem[]>>('/files/recent', {
            params: { limit },
        });
        return data.data!;
    },

    async getStarredFiles(): Promise<FileItem[]> {
        const { data } = await api.get<ApiResponse<FileItem[]>>('/files/starred');
        return data.data!;
    },

    async searchFiles(query: string): Promise<FileItem[]> {
        const { data } = await api.get<ApiResponse<FileItem[]>>('/files/search', {
            params: { q: query },
        });
        return data.data!;
    },
};

