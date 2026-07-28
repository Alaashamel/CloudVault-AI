// User Types
export interface User {
    id: string;
    email: string;
    name: string;
    avatar?: string | null;
    plan: PlanType;
    storageUsed: number;
    storageLimit: number;
    emailVerified: boolean;
    twoFactorEnabled: boolean;
    createdAt: string;
}

export type PlanType = 'free' | 'premium_1tb' | 'premium_5tb' | 'premium_10tb' | 'business';

// File Types
export type FileCategory =
    | 'image'
    | 'video'
    | 'audio'
    | 'document'
    | 'pdf'
    | 'spreadsheet'
    | 'presentation'
    | 'archive'
    | 'code'
    | 'other';

export interface FileItem {
    id: string;
    name: string;
    originalName: string;
    storagePath: string;
    bucket: string;
    mimeType: string;
    size: number;
    category: FileCategory;
    tags: string[];
    isStarred: boolean;
    isFavorite: boolean;
    isPrivate: boolean;
    isDeleted: boolean;
    deletedAt?: string | null;
    ownerId: string;
    folderId?: string | null;
    thumbnail?: string | null;
    metadata?: Record<string, any>;
    aiTags: string[];
    createdAt: string;
    updatedAt: string;
}

// Folder Types
export interface Folder {
    id: string;
    name: string;
    parentId?: string | null;
    ownerId: string;
    color?: string;
    isFavorite: boolean;
    isShared: boolean;
    sharedWith: string[];
    itemCount: number;
    totalSize: number;
    createdAt: string;
    updatedAt: string;
}

// Upload Types
export interface UploadTask {
    id: string;
    file: File;
    name: string;
    size: number;
    progress: number;
    status: UploadStatus;
    error?: string;
    category: FileCategory;
    startTime: Date;
}

export type UploadStatus = 'pending' | 'uploading' | 'paused' | 'completed' | 'error' | 'cancelled';

// Search Types
export interface SearchQuery {
    query: string;
    type?: FileCategory;
    dateFrom?: string;
    dateTo?: string;
    minSize?: number;
    maxSize?: number;
    extension?: string;
    tags?: string[];
    folderId?: string;
    isAISearch?: boolean;
    page?: number;
    limit?: number;
}

export interface SearchResult {
    files: FileItem[];
    folders: Folder[];
    total: number;
    page: number;
    hasMore: boolean;
}

// Notification Types
export interface Notification {
    id: string;
    type: NotificationType;
    title: string;
    message: string;
    read: boolean;
    data?: Record<string, unknown>;
    createdAt: string;
}

export type NotificationType =
    | 'upload_complete'
    | 'share_received'
    | 'storage_warning'
    | 'ai_suggestion'
    | 'system';

// Dashboard Types
export interface StorageStats {
    totalUsed: number;
    totalLimit: number;
    filesCount: number;
    foldersCount: number;
    categoriesBreakdown: CategoryBreakdown[];
    recentFiles: FileItem[];
    largestFiles: FileItem[];
    storageTimeline: StorageTimelinePoint[];
    uploadStats: UploadStat[];
}

export interface CategoryBreakdown {
    category: FileCategory;
    count: number;
    size: number;
    percentage: number;
}

export interface StorageTimelinePoint {
    date: string;
    used: number;
    uploaded: number;
    deleted: number;
}

export interface UploadStat {
    date: string;
    count: number;
    size: number;
}

// API Types
export interface ApiResponse<T = unknown> {
    success: boolean;
    data?: T;
    error?: string;
    message?: string;
}

export interface PaginatedResponse<T> {
    success: boolean;
    error?: string;
    message?: string;
    data: {
        files: T[];
        total: number;
        page: number;
        limit: number;
        totalPages?: number;
    };
}

// Auth Types
export interface LoginRequest {
    email: string;
    password: string;
}

export interface RegisterRequest {
    name: string;
    email: string;
    password: string;
    confirmPassword: string;
}

export interface AuthResponse {
    user: User;
    accessToken: string;
    refreshToken?: string;
}

export interface ForgotPasswordRequest {
    email: string;
}

export interface ResetPasswordRequest {
    token: string;
    password: string;
    confirmPassword: string;
}

// Formatting Utilities
export function formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 B';
    const units = ['B', 'KB', 'MB', 'GB', 'TB'];
    const k = 1024;
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${units[i]}`;
}

export function formatDate(date: string | Date): string {
    return new Intl.DateTimeFormat('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    }).format(new Date(date));
}

