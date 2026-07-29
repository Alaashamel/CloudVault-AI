// ==========================================
// CloudVault AI - Shared Types
// ==========================================

// API Response
export interface ApiResponse<T = any> {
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

// User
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

export interface LoginRequest {
    email: string;
    password: string;
}

export interface RegisterRequest {
    email: string;
    password: string;
    name: string;
}

export interface AuthResponse {
    user: User;
    accessToken: string;
}

// File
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
    aiDescription?: string | null;
    ocrText?: string | null;
    createdAt: string;
    updatedAt: string;
}

export interface FileStats {
    totalFiles: number;
    totalSize: number;
    byCategory: {
        category: FileCategory;
        count: number;
        size: number;
    }[];
}

// Folder
export type FolderColor =
    | 'red'
    | 'orange'
    | 'yellow'
    | 'green'
    | 'blue'
    | 'purple'
    | 'pink'
    | 'gray'
    | 'default';

export interface Folder {
    id: string;
    name: string;
    parentId?: string | null;
    ownerId: string;
    color: FolderColor;
    isFavorite: boolean;
    isShared: boolean;
    sharedWith: string[];
    itemCount: number;
    totalSize: number;
    createdAt: string;
    updatedAt: string;
    children?: Folder[];
}

export interface FolderContents {
    folders: Folder[];
    files: FileItem[];
}

// Search
export interface SearchFilters {
    types: { label: string; value: string }[];
    sizes: { label: string; value: string }[];
    timeRanges: { label: string; value: string }[];
}

// Analytics
export interface StorageOverview {
    storageUsed: number;
    storageLimit: number;
    usagePercentage: number;
    totalFiles: number;
    plan: PlanType;
    byCategory: CategoryBreakdown[];
}

export interface CategoryBreakdown {
    category: FileCategory;
    count: number;
    size: number;
    percentage?: number;
}

export interface StorageHealth {
    status: 'healthy' | 'warning' | 'critical';
    used: number;
    limit: number;
    percentage: number;
    remaining: number;
    daysRemaining: number;
}

export interface UploadStatistics {
    total: number;
    today: number;
    thisWeek: number;
    thisMonth: number;
}

// AI
export interface AIAnalysis {
    id: string;
    fileId: string;
    tags: string[];
    description?: string | null;
    category?: string | null;
    ocrText?: string | null;
    objects?: Record<string, any>;
    labels?: Record<string, any>;
    faces?: number | null;
    unsafe: boolean;
    createdAt: string;
}

export interface SmartAlbum {
    name: string;
    type: 'monthly' | 'category' | 'tag';
    count: number;
    totalSize: number;
    coverFile: FileItem;
}

export interface CleanupSuggestion {
    type: 'large_file' | 'old_file' | 'duplicate';
    fileId: string;
    name: string;
    reason: string;
    potentialSavings: number;
}

// Session & Security
export interface Session {
    id: string;
    userId: string;
    device?: string | null;
    ip?: string | null;
    userAgent?: string | null;
    expiresAt: string;
    createdAt: string;
}

export interface LoginHistoryEntry {
    id: string;
    userId: string;
    ip?: string | null;
    device?: string | null;
    browser?: string | null;
    location?: string | null;
    success: boolean;
    createdAt: string;
}

export interface TrustedDevice {
    id: string;
    userId: string;
    fingerprint: string;
    device?: string | null;
    lastUsed: string;
    createdAt: string;
}

// Notification
export interface Notification {
    id: string;
    userId: string;
    type: string;
    title: string;
    message: string;
    data?: Record<string, any>;
    read: boolean;
    createdAt: string;
}

// Theme
export type Theme =
    | 'light'
    | 'dark'
    | 'amoled'
    | 'cyberpunk'
    | 'glass'
    | 'ocean'
    | 'forest'
    | 'purple'
    | 'minimal';

// Plans
export interface Plan {
    id: PlanType;
    name: string;
    storage: string;
    storageBytes: number;
    price: string;
    features: string[];
    popular?: boolean;
}

export const PLANS: Plan[] = [
    {
        id: 'free',
        name: 'Free',
        storage: '256 GB',
        storageBytes: 274877906944,
        price: '$0',
        features: [
            '256 GB Storage',
            'Basic File Management',
            'File Preview',
            'Drag & Drop Upload',
            'Search & Filters',
        ],
    },
    {
        id: 'premium_1tb',
        name: 'Pro',
        storage: '1 TB',
        storageBytes: 1099511627776,
        price: '$9.99',
        features: [
            '1 TB Storage',
            'AI Search',
            'Auto Tagging',
            'Advanced Analytics',
            'Priority Support',
        ],
        popular: true,
    },
    {
        id: 'premium_5tb',
        name: 'Team',
        storage: '5 TB',
        storageBytes: 5497558138880,
        price: '$29.99',
        features: [
            '5 TB Storage',
            'All Pro Features',
            'Team Collaboration',
            'Share Links',
            'API Access',
        ],
    },
    {
        id: 'premium_10tb',
        name: 'Enterprise',
        storage: '10 TB',
        storageBytes: 10995116277760,
        price: '$99.99',
        features: [
            '10 TB Storage',
            'All Team Features',
            'Advanced Security',
            'Dedicated Support',
            'Custom Branding',
        ],
    },
    {
        id: 'business',
        name: 'Business',
        storage: 'Unlimited',
        storageBytes: Number.MAX_SAFE_INTEGER,
        price: 'Custom',
        features: [
            'Unlimited Storage',
            'All Enterprise Features',
            'Custom Solutions',
            '24/7 Support',
            'SLA Guarantee',
        ],
    },
];

// File size formatting
export function formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 B';
    const units = ['B', 'KB', 'MB', 'GB', 'TB'];
    const k = 1024;
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${units[i]}`;
}

// Date formatting
export function formatDate(date: string | Date): string {
    return new Intl.DateTimeFormat('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    }).format(new Date(date));
}

export function formatRelativeDate(date: string | Date): string {
    const now = new Date();
    const d = new Date(date);
    const diff = now.getTime() - d.getTime();
    const seconds = Math.floor(diff / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (days > 30) return formatDate(date);
    if (days > 0) return `${days} day${days > 1 ? 's' : ''} ago`;
    if (hours > 0) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
    if (minutes > 0) return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
    return 'Just now';
}

