import { z } from 'zod';

export const registerSchema = z.object({
    body: z.object({
        email: z.string().email('Invalid email address'),
        password: z
            .string()
            .min(8, 'Password must be at least 8 characters')
            .regex(
                /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
                'Password must contain uppercase, lowercase, number and special character',
            ),
        name: z.string().min(2, 'Name must be at least 2 characters').max(100),
    }),
});

export const loginSchema = z.object({
    body: z.object({
        email: z.string().email('Invalid email address'),
        password: z.string().min(1, 'Password is required'),
    }),
});

export const forgotPasswordSchema = z.object({
    body: z.object({
        email: z.string().email('Invalid email address'),
    }),
});

export const resetPasswordSchema = z.object({
    body: z.object({
        token: z.string().min(1, 'Token is required'),
        password: z
            .string()
            .min(8, 'Password must be at least 8 characters')
            .regex(
                /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
                'Password must contain uppercase, lowercase, number and special character',
            ),
    }),
});

export const createFolderSchema = z.object({
    body: z.object({
        name: z.string().min(1, 'Folder name is required').max(255),
        parentId: z.string().optional(),
        color: z.enum(['red', 'orange', 'yellow', 'green', 'blue', 'purple', 'pink', 'gray', 'default']).optional(),
    }),
});

export const renameSchema = z.object({
    body: z.object({
        name: z.string().min(1, 'Name is required').max(255),
    }),
});

export const moveSchema = z.object({
    body: z.object({
        folderId: z.string().nullable(),
    }),
});

export const shareSchema = z.object({
    body: z.object({
        email: z.string().email('Invalid email address'),
        permission: z.enum(['view', 'edit']).default('view'),
    }),
});

export const searchSchema = z.object({
    query: z.object({
        q: z.string().optional(),
        type: z.string().optional(),
        category: z.string().optional(),
        dateFrom: z.string().optional(),
        dateTo: z.string().optional(),
        sizeMin: z.string().optional(),
        sizeMax: z.string().optional(),
        tags: z.string().optional(),
        folder: z.string().optional(),
        favorite: z.string().optional(),
        starred: z.string().optional(),
        page: z.string().optional(),
        limit: z.string().optional(),
        sort: z.string().optional(),
        order: z.enum(['asc', 'desc']).optional(),
    }),
});

export const updateProfileSchema = z.object({
    body: z.object({
        name: z.string().min(2).max(100).optional(),
        avatar: z.string().url().optional(),
    }),
});

export const changePasswordSchema = z.object({
    body: z.object({
        currentPassword: z.string().min(1, 'Current password is required'),
        newPassword: z
            .string()
            .min(8, 'Password must be at least 8 characters')
            .regex(
                /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
                'Password must contain uppercase, lowercase, number and special character',
            ),
    }),
});

