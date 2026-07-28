import { Response } from 'express';
import { prisma } from '../index';
import { AuthRequest } from '../middleware/auth.middleware';

export class FolderController {
    async list(req: AuthRequest, res: Response): Promise<void> {
        try {
            const { parentId } = req.query;
            const where: any = { ownerId: req.userId };
            if (parentId !== undefined) {
                where.parentId = parentId || null;
            }

            const folders = await prisma.folder.findMany({
                where,
                orderBy: { name: 'asc' },
            });

            res.json({ success: true, data: folders });
        } catch (error) {
            console.error('List folders error:', error);
            res.status(500).json({ success: false, error: 'Failed to list folders' });
        }
    }

    async tree(req: AuthRequest, res: Response): Promise<void> {
        try {
            const folders = await prisma.folder.findMany({
                where: { ownerId: req.userId },
                orderBy: { name: 'asc' },
            });

            const buildTree = (parentId: string | null): any[] => {
                return folders
                    .filter((f) => f.parentId === parentId)
                    .map((f) => ({
                        ...f,
                        children: buildTree(f.id),
                    }));
            };

            res.json({ success: true, data: buildTree(null) });
        } catch (error) {
            console.error('Folder tree error:', error);
            res.status(500).json({ success: false, error: 'Failed to get folder tree' });
        }
    }

    async getById(req: AuthRequest, res: Response): Promise<void> {
        try {
            const folder = await prisma.folder.findFirst({
                where: { id: req.params.id, ownerId: req.userId },
            });

            if (!folder) {
                res.status(404).json({ success: false, error: 'Folder not found' });
                return;
            }

            res.json({ success: true, data: folder });
        } catch (error) {
            console.error('Get folder error:', error);
            res.status(500).json({ success: false, error: 'Failed to get folder' });
        }
    }

    async contents(req: AuthRequest, res: Response): Promise<void> {
        try {
            const [folders, files] = await Promise.all([
                prisma.folder.findMany({
                    where: { parentId: req.params.id, ownerId: req.userId },
                    orderBy: { name: 'asc' },
                }),
                prisma.file.findMany({
                    where: { folderId: req.params.id, ownerId: req.userId, isDeleted: false },
                    orderBy: { createdAt: 'desc' },
                }),
            ]);

            res.json({ success: true, data: { folders, files } });
        } catch (error) {
            console.error('Folder contents error:', error);
            res.status(500).json({ success: false, error: 'Failed to get folder contents' });
        }
    }

    async create(req: AuthRequest, res: Response): Promise<void> {
        try {
            const { name, parentId, color } = req.body;

            const folder = await prisma.folder.create({
                data: {
                    name,
                    parentId: parentId || null,
                    color: color || 'default',
                    ownerId: req.userId!,
                },
            });

            res.status(201).json({ success: true, data: folder });
        } catch (error) {
            console.error('Create folder error:', error);
            res.status(500).json({ success: false, error: 'Failed to create folder' });
        }
    }

    async update(req: AuthRequest, res: Response): Promise<void> {
        try {
            const folder = await prisma.folder.updateMany({
                where: { id: req.params.id, ownerId: req.userId },
                data: req.body,
            });

            res.json({ success: true, data: folder });
        } catch (error) {
            console.error('Update folder error:', error);
            res.status(500).json({ success: false, error: 'Failed to update folder' });
        }
    }

    async rename(req: AuthRequest, res: Response): Promise<void> {
        try {
            const { name } = req.body;
            const folder = await prisma.folder.updateMany({
                where: { id: req.params.id, ownerId: req.userId },
                data: { name },
            });

            res.json({ success: true, data: folder });
        } catch (error) {
            console.error('Rename folder error:', error);
            res.status(500).json({ success: false, error: 'Failed to rename folder' });
        }
    }

    async move(req: AuthRequest, res: Response): Promise<void> {
        try {
            const { parentId } = req.body;
            const folder = await prisma.folder.updateMany({
                where: { id: req.params.id, ownerId: req.userId },
                data: { parentId: parentId || null },
            });

            res.json({ success: true, data: folder });
        } catch (error) {
            console.error('Move folder error:', error);
            res.status(500).json({ success: false, error: 'Failed to move folder' });
        }
    }

    async setColor(req: AuthRequest, res: Response): Promise<void> {
        try {
            const { color } = req.body;
            const folder = await prisma.folder.updateMany({
                where: { id: req.params.id, ownerId: req.userId },
                data: { color },
            });

            res.json({ success: true, data: folder });
        } catch (error) {
            console.error('Set folder color error:', error);
            res.status(500).json({ success: false, error: 'Failed to set folder color' });
        }
    }

    async toggleFavorite(req: AuthRequest, res: Response): Promise<void> {
        try {
            const folder = await prisma.folder.findFirst({
                where: { id: req.params.id, ownerId: req.userId },
            });

            if (!folder) {
                res.status(404).json({ success: false, error: 'Folder not found' });
                return;
            }

            const updated = await prisma.folder.update({
                where: { id: folder.id },
                data: { isFavorite: !folder.isFavorite },
            });

            res.json({ success: true, data: updated });
        } catch (error) {
            console.error('Toggle folder favorite error:', error);
            res.status(500).json({ success: false, error: 'Failed to toggle favorite' });
        }
    }

    async delete(req: AuthRequest, res: Response): Promise<void> {
        try {
            // Get all files in this folder and subfolders to update storage
            const files = await prisma.file.findMany({
                where: { folderId: req.params.id, ownerId: req.userId },
            });

            const totalSize = files.reduce((acc, f) => acc + Number(f.size), 0);

            // Delete folder (cascades to files)
            await prisma.folder.deleteMany({
                where: { id: req.params.id, ownerId: req.userId },
            });

            // Update storage used
            await prisma.user.update({
                where: { id: req.userId },
                data: { storageUsed: { decrement: totalSize } },
            });

            res.json({ success: true, message: 'Folder deleted' });
        } catch (error) {
            console.error('Delete folder error:', error);
            res.status(500).json({ success: false, error: 'Failed to delete folder' });
        }
    }
}

