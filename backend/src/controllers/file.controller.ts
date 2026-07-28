import { Response } from 'express';
import { prisma } from '../index';
import { AuthRequest } from '../middleware/auth.middleware';

export class FileController {
    async list(req: AuthRequest, res: Response): Promise<void> {
        try {
            const { folderId, page = '1', limit = '50', sort = 'createdAt', order = 'desc' } = req.query;
            const skip = (parseInt(page as string) - 1) * parseInt(limit as string);

            const where: any = {
                ownerId: req.userId,
                isDeleted: false,
            };

            if (folderId) {
                where.folderId = folderId as string;
            }

            const [files, total] = await Promise.all([
                prisma.file.findMany({
                    where,
                    orderBy: { [sort as string]: order },
                    skip,
                    take: parseInt(limit as string),
                }),
                prisma.file.count({ where }),
            ]);

            res.json({
                success: true,
                data: { files, total, page: parseInt(page as string), limit: parseInt(limit as string) },
            });
        } catch (error) {
            console.error('List files error:', error);
            res.status(500).json({ success: false, error: 'Failed to list files' });
        }
    }

    async getById(req: AuthRequest, res: Response): Promise<void> {
        try {
            const file = await prisma.file.findFirst({
                where: { id: req.params.id, ownerId: req.userId },
            });

            if (!file) {
                res.status(404).json({ success: false, error: 'File not found' });
                return;
            }

            res.json({ success: true, data: file });
        } catch (error) {
            console.error('Get file error:', error);
            res.status(500).json({ success: false, error: 'Failed to get file' });
        }
    }

    async upload(req: AuthRequest, res: Response): Promise<void> {
        try {
            if (!req.file) {
                res.status(400).json({ success: false, error: 'No file provided' });
                return;
            }

            const { originalname, mimetype, size, filename, path } = req.file;
            const { folderId } = req.body;

            const file = await prisma.file.create({
                data: {
                    name: originalname,
                    originalName: originalname,
                    storagePath: path,
                    mimeType: mimetype,
                    size: BigInt(size),
                    category: this.getCategory(mimetype),
                    ownerId: req.userId!,
                    folderId: folderId || null,
                },
            });

            // Update storage used
            await prisma.user.update({
                where: { id: req.userId },
                data: { storageUsed: { increment: size } },
            });

            res.status(201).json({ success: true, data: file });
        } catch (error) {
            console.error('Upload error:', error);
            res.status(500).json({ success: false, error: 'Upload failed' });
        }
    }

    async uploadMultiple(req: AuthRequest, res: Response): Promise<void> {
        try {
            if (!req.files || !Array.isArray(req.files)) {
                res.status(400).json({ success: false, error: 'No files provided' });
                return;
            }

            const files = await Promise.all(
                (req.files as Express.Multer.File[]).map(async (file) => {
                    const created = await prisma.file.create({
                        data: {
                            name: file.originalname,
                            originalName: file.originalname,
                            storagePath: file.path,
                            mimeType: file.mimetype,
                            size: BigInt(file.size),
                            category: this.getCategory(file.mimetype),
                            ownerId: req.userId!,
                            folderId: req.body.folderId || null,
                        },
                    });
                    return created;
                }),
            );

            const totalSize = files.reduce((acc, f) => acc + Number(f.size), 0);
            await prisma.user.update({
                where: { id: req.userId },
                data: { storageUsed: { increment: totalSize } },
            });

            res.status(201).json({ success: true, data: files });
        } catch (error) {
            console.error('Multiple upload error:', error);
            res.status(500).json({ success: false, error: 'Multiple upload failed' });
        }
    }

    async update(req: AuthRequest, res: Response): Promise<void> {
        try {
            const file = await prisma.file.updateMany({
                where: { id: req.params.id, ownerId: req.userId },
                data: req.body,
            });

            res.json({ success: true, data: file });
        } catch (error) {
            console.error('Update file error:', error);
            res.status(500).json({ success: false, error: 'Failed to update file' });
        }
    }

    async rename(req: AuthRequest, res: Response): Promise<void> {
        try {
            const { name } = req.body;
            const file = await prisma.file.updateMany({
                where: { id: req.params.id, ownerId: req.userId },
                data: { name, originalName: name },
            });

            res.json({ success: true, data: file });
        } catch (error) {
            console.error('Rename error:', error);
            res.status(500).json({ success: false, error: 'Failed to rename file' });
        }
    }

    async move(req: AuthRequest, res: Response): Promise<void> {
        try {
            const { folderId } = req.body;
            const file = await prisma.file.updateMany({
                where: { id: req.params.id, ownerId: req.userId },
                data: { folderId: folderId || null },
            });

            res.json({ success: true, data: file });
        } catch (error) {
            console.error('Move error:', error);
            res.status(500).json({ success: false, error: 'Failed to move file' });
        }
    }

    async copy(req: AuthRequest, res: Response): Promise<void> {
        try {
            const original = await prisma.file.findFirst({
                where: { id: req.params.id, ownerId: req.userId },
            });

            if (!original) {
                res.status(404).json({ success: false, error: 'File not found' });
                return;
            }

            const copy = await prisma.file.create({
                data: {
                    name: `Copy of ${original.name}`,
                    originalName: `Copy of ${original.originalName}`,
                    storagePath: original.storagePath,
                    mimeType: original.mimeType,
                    size: original.size,
                    category: original.category,
                    ownerId: req.userId!,
                    folderId: original.folderId,
                },
            });

            res.status(201).json({ success: true, data: copy });
        } catch (error) {
            console.error('Copy error:', error);
            res.status(500).json({ success: false, error: 'Failed to copy file' });
        }
    }

    async toggleStar(req: AuthRequest, res: Response): Promise<void> {
        try {
            const file = await prisma.file.findFirst({
                where: { id: req.params.id, ownerId: req.userId },
            });

            if (!file) {
                res.status(404).json({ success: false, error: 'File not found' });
                return;
            }

            const updated = await prisma.file.update({
                where: { id: file.id },
                data: { isStarred: !file.isStarred },
            });

            res.json({ success: true, data: updated });
        } catch (error) {
            console.error('Toggle star error:', error);
            res.status(500).json({ success: false, error: 'Failed to toggle star' });
        }
    }

    async toggleFavorite(req: AuthRequest, res: Response): Promise<void> {
        try {
            const file = await prisma.file.findFirst({
                where: { id: req.params.id, ownerId: req.userId },
            });

            if (!file) {
                res.status(404).json({ success: false, error: 'File not found' });
                return;
            }

            const updated = await prisma.file.update({
                where: { id: file.id },
                data: { isFavorite: !file.isFavorite },
            });

            res.json({ success: true, data: updated });
        } catch (error) {
            console.error('Toggle favorite error:', error);
            res.status(500).json({ success: false, error: 'Failed to toggle favorite' });
        }
    }

    async togglePrivate(req: AuthRequest, res: Response): Promise<void> {
        try {
            const file = await prisma.file.findFirst({
                where: { id: req.params.id, ownerId: req.userId },
            });

            if (!file) {
                res.status(404).json({ success: false, error: 'File not found' });
                return;
            }

            const updated = await prisma.file.update({
                where: { id: file.id },
                data: { isPrivate: !file.isPrivate },
            });

            res.json({ success: true, data: updated });
        } catch (error) {
            console.error('Toggle private error:', error);
            res.status(500).json({ success: false, error: 'Failed to toggle private' });
        }
    }

    async softDelete(req: AuthRequest, res: Response): Promise<void> {
        try {
            await prisma.file.updateMany({
                where: { id: req.params.id, ownerId: req.userId },
                data: { isDeleted: true, deletedAt: new Date() },
            });

            res.json({ success: true, message: 'File moved to trash' });
        } catch (error) {
            console.error('Soft delete error:', error);
            res.status(500).json({ success: false, error: 'Failed to delete file' });
        }
    }

    async permanentDelete(req: AuthRequest, res: Response): Promise<void> {
        try {
            const file = await prisma.file.findFirst({
                where: { id: req.params.id, ownerId: req.userId },
            });

            if (file) {
                await prisma.user.update({
                    where: { id: req.userId },
                    data: { storageUsed: { decrement: Number(file.size) } },
                });
            }

            await prisma.file.deleteMany({
                where: { id: req.params.id, ownerId: req.userId },
            });

            res.json({ success: true, message: 'File permanently deleted' });
        } catch (error) {
            console.error('Permanent delete error:', error);
            res.status(500).json({ success: false, error: 'Failed to permanently delete file' });
        }
    }

    async restore(req: AuthRequest, res: Response): Promise<void> {
        try {
            await prisma.file.updateMany({
                where: { id: req.params.id, ownerId: req.userId, isDeleted: true },
                data: { isDeleted: false, deletedAt: null },
            });

            res.json({ success: true, message: 'File restored' });
        } catch (error) {
            console.error('Restore error:', error);
            res.status(500).json({ success: false, error: 'Failed to restore file' });
        }
    }

    async share(req: AuthRequest, res: Response): Promise<void> {
        try {
            const { email } = req.body;
            // In production, create share link and send notification
            res.json({ success: true, message: 'File shared successfully' });
        } catch (error) {
            console.error('Share error:', error);
            res.status(500).json({ success: false, error: 'Failed to share file' });
        }
    }

    async recent(req: AuthRequest, res: Response): Promise<void> {
        try {
            const files = await prisma.file.findMany({
                where: { ownerId: req.userId, isDeleted: false },
                orderBy: { updatedAt: 'desc' },
                take: 20,
            });

            res.json({ success: true, data: files });
        } catch (error) {
            console.error('Recent files error:', error);
            res.status(500).json({ success: false, error: 'Failed to get recent files' });
        }
    }

    async starred(req: AuthRequest, res: Response): Promise<void> {
        try {
            const files = await prisma.file.findMany({
                where: { ownerId: req.userId, isStarred: true, isDeleted: false },
                orderBy: { updatedAt: 'desc' },
            });

            res.json({ success: true, data: files });
        } catch (error) {
            console.error('Starred files error:', error);
            res.status(500).json({ success: false, error: 'Failed to get starred files' });
        }
    }

    async favorites(req: AuthRequest, res: Response): Promise<void> {
        try {
            const files = await prisma.file.findMany({
                where: { ownerId: req.userId, isFavorite: true, isDeleted: false },
                orderBy: { updatedAt: 'desc' },
            });

            res.json({ success: true, data: files });
        } catch (error) {
            console.error('Favorites error:', error);
            res.status(500).json({ success: false, error: 'Failed to get favorites' });
        }
    }

    async largest(req: AuthRequest, res: Response): Promise<void> {
        try {
            const files = await prisma.file.findMany({
                where: { ownerId: req.userId, isDeleted: false },
                orderBy: { size: 'desc' },
                take: 20,
            });

            res.json({ success: true, data: files });
        } catch (error) {
            console.error('Largest files error:', error);
            res.status(500).json({ success: false, error: 'Failed to get largest files' });
        }
    }

    async duplicates(req: AuthRequest, res: Response): Promise<void> {
        try {
            const files = await prisma.file.findMany({
                where: { ownerId: req.userId, isDeleted: false },
                select: { name: true, size: true, id: true, mimeType: true, createdAt: true },
            });

            // Simple duplicate detection by name and size
            const duplicateMap = new Map<string, typeof files>();
            files.forEach((file) => {
                const key = `${file.name}-${file.size}`;
                const existing = duplicateMap.get(key) || [];
                existing.push(file);
                duplicateMap.set(key, existing);
            });

            const duplicates = Array.from(duplicateMap.values()).filter((group) => group.length > 1);

            res.json({ success: true, data: duplicates });
        } catch (error) {
            console.error('Duplicates error:', error);
            res.status(500).json({ success: false, error: 'Failed to detect duplicates' });
        }
    }

    async trash(req: AuthRequest, res: Response): Promise<void> {
        try {
            const files = await prisma.file.findMany({
                where: { ownerId: req.userId, isDeleted: true },
                orderBy: { deletedAt: 'desc' },
            });

            res.json({ success: true, data: files });
        } catch (error) {
            console.error('Trash error:', error);
            res.status(500).json({ success: false, error: 'Failed to get trash' });
        }
    }

    async emptyTrash(req: AuthRequest, res: Response): Promise<void> {
        try {
            const files = await prisma.file.findMany({
                where: { ownerId: req.userId, isDeleted: true },
            });

            const totalSize = files.reduce((acc, f) => acc + Number(f.size), 0);

            await prisma.file.deleteMany({
                where: { ownerId: req.userId, isDeleted: true },
            });

            await prisma.user.update({
                where: { id: req.userId },
                data: { storageUsed: { decrement: totalSize } },
            });

            res.json({ success: true, message: 'Trash emptied' });
        } catch (error) {
            console.error('Empty trash error:', error);
            res.status(500).json({ success: false, error: 'Failed to empty trash' });
        }
    }

    async stats(req: AuthRequest, res: Response): Promise<void> {
        try {
            const [totalFiles, totalSize, byCategory] = await Promise.all([
                prisma.file.count({ where: { ownerId: req.userId, isDeleted: false } }),
                prisma.file.aggregate({
                    where: { ownerId: req.userId, isDeleted: false },
                    _sum: { size: true },
                }),
                prisma.file.groupBy({
                    by: ['category'],
                    where: { ownerId: req.userId, isDeleted: false },
                    _count: true,
                    _sum: { size: true },
                }),
            ]);

            res.json({
                success: true,
                data: {
                    totalFiles,
                    totalSize: Number(totalSize._sum.size || 0),
                    byCategory: byCategory.map((c) => ({
                        category: c.category,
                        count: c._count,
                        size: Number(c._sum.size || 0),
                    })),
                },
            });
        } catch (error) {
            console.error('Stats error:', error);
            res.status(500).json({ success: false, error: 'Failed to get stats' });
        }
    }

    private getCategory(mimeType: string): 'image' | 'video' | 'audio' | 'pdf' | 'document' | 'spreadsheet' | 'presentation' | 'archive' | 'other' {
        if (mimeType.startsWith('image/')) return 'image';
        if (mimeType.startsWith('video/')) return 'video';
        if (mimeType.startsWith('audio/')) return 'audio';
        if (mimeType.includes('pdf')) return 'pdf';
        if (mimeType.includes('word') || mimeType.includes('document')) return 'document';
        if (mimeType.includes('excel') || mimeType.includes('spreadsheet')) return 'spreadsheet';
        if (mimeType.includes('powerpoint') || mimeType.includes('presentation')) return 'presentation';
        if (mimeType.includes('zip') || mimeType.includes('rar') || mimeType.includes('7z') || mimeType.includes('gzip')) return 'archive';
        return 'other';
    }
}

