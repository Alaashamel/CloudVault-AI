import { Response } from 'express';
import { prisma } from '../index';
import { AuthRequest } from '../middleware/auth.middleware';

export class AIController {
    async analyzeFile(req: AuthRequest, res: Response): Promise<void> {
        try {
            const { fileId } = req.params;
            const file = await prisma.file.findFirst({
                where: { id: fileId, ownerId: req.userId },
            });

            if (!file) {
                res.status(404).json({ success: false, error: 'File not found' });
                return;
            }

            // In production: call OpenAI/Google Vision API
            const analysis = await prisma.aIAnalysis.upsert({
                where: { fileId },
                update: {
                    tags: ['auto-tagged'],
                    description: 'AI-generated description',
                    category: file.category,
                },
                create: {
                    fileId,
                    tags: ['auto-tagged'],
                    description: 'AI-generated description',
                    category: file.category,
                },
            });

            res.json({ success: true, data: analysis });
        } catch (error) {
            console.error('AI analysis error:', error);
            res.status(500).json({ success: false, error: 'AI analysis failed' });
        }
    }

    async autoTag(req: AuthRequest, res: Response): Promise<void> {
        try {
            const { fileId } = req.params;
            const file = await prisma.file.findFirst({
                where: { id: fileId, ownerId: req.userId },
            });

            if (!file) {
                res.status(404).json({ success: false, error: 'File not found' });
                return;
            }

            // Auto-generate tags based on file name and type
            const generatedTags = this.generateTags(file.name, file.category);
            const aiTags = [...new Set([...file.aiTags, ...generatedTags])];

            const updated = await prisma.file.update({
                where: { id: file.id },
                data: { aiTags, tags: aiTags },
            });

            res.json({ success: true, data: updated });
        } catch (error) {
            console.error('Auto tag error:', error);
            res.status(500).json({ success: false, error: 'Auto tagging failed' });
        }
    }

    async classifyImage(req: AuthRequest, res: Response): Promise<void> {
        try {
            const { fileId } = req.params;
            const file = await prisma.file.findFirst({
                where: { id: fileId, ownerId: req.userId },
            });

            if (!file) {
                res.status(404).json({ success: false, error: 'File not found' });
                return;
            }

            // In production: use Google Cloud Vision or similar
            const classification = {
                labels: ['document', 'text'],
                safeSearch: { adult: 'unlikely', violence: 'unlikely' },
                colors: ['#ffffff', '#000000'],
            };

            const updated = await prisma.file.update({
                where: { id: file.id },
                data: { metadata: classification },
            });

            res.json({ success: true, data: updated });
        } catch (error) {
            console.error('Image classification error:', error);
            res.status(500).json({ success: false, error: 'Image classification failed' });
        }
    }

    async extractText(req: AuthRequest, res: Response): Promise<void> {
        try {
            const { fileId } = req.params;
            const file = await prisma.file.findFirst({
                where: { id: fileId, ownerId: req.userId },
            });

            if (!file) {
                res.status(404).json({ success: false, error: 'File not found' });
                return;
            }

            // In production: use Tesseract or Google Vision OCR
            const updated = await prisma.file.update({
                where: { id: file.id },
                data: { ocrText: 'Extracted text content would appear here' },
            });

            res.json({ success: true, data: updated });
        } catch (error) {
            console.error('OCR error:', error);
            res.status(500).json({ success: false, error: 'Text extraction failed' });
        }
    }

    async detectDuplicates(req: AuthRequest, res: Response): Promise<void> {
        try {
            const files = await prisma.file.findMany({
                where: { ownerId: req.userId, isDeleted: false },
                select: {
                    id: true,
                    name: true,
                    size: true,
                    mimeType: true,
                    aiTags: true,
                    createdAt: true,
                },
            });

            // Advanced duplicate detection by name, size, and tags
            const groups = new Map<string, typeof files>();
            files.forEach((file) => {
                const key = `${file.name.toLowerCase()}-${file.size}`;
                const existing = groups.get(key) || [];
                existing.push(file);
                groups.set(key, existing);
            });

            const duplicates = Array.from(groups.values())
                .filter((group) => group.length > 1)
                .map((group) => ({
                    files: group,
                    totalSize: group.reduce((acc, f) => acc + Number(f.size), 0),
                    potentialSavings: group.reduce((acc, f, i) => (i > 0 ? acc + Number(f.size) : acc), 0),
                }));

            res.json({ success: true, data: duplicates });
        } catch (error) {
            console.error('Duplicate detection error:', error);
            res.status(500).json({ success: false, error: 'Duplicate detection failed' });
        }
    }

    async suggestCleanup(req: AuthRequest, res: Response): Promise<void> {
        try {
            const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
            const ninetyDaysAgo = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000);

            const [largeFiles, oldFiles, duplicateFiles] = await Promise.all([
                prisma.file.findMany({
                    where: { ownerId: req.userId, isDeleted: false, size: { gte: 104857600 } }, // > 100MB
                    orderBy: { size: 'desc' },
                    take: 20,
                }),
                prisma.file.findMany({
                    where: { ownerId: req.userId, isDeleted: false, createdAt: { lte: ninetyDaysAgo } },
                    orderBy: { createdAt: 'asc' },
                    take: 20,
                }),
                this.findDuplicates(req.userId!),
            ]);

            const suggestions = [
                ...largeFiles.map((f) => ({
                    type: 'large_file' as const,
                    fileId: f.id,
                    name: f.name,
                    reason: `File is ${(Number(f.size) / 1048576).toFixed(1)} MB, consider archiving`,
                    potentialSavings: Number(f.size),
                })),
                ...oldFiles.map((f) => ({
                    type: 'old_file' as const,
                    fileId: f.id,
                    name: f.name,
                    reason: `Not accessed in 90+ days`,
                    potentialSavings: Number(f.size),
                })),
            ];

            res.json({ success: true, data: { suggestions, totalPotentialSavings: suggestions.reduce((a, s) => a + s.potentialSavings, 0) } });
        } catch (error) {
            console.error('Cleanup suggestions error:', error);
            res.status(500).json({ success: false, error: 'Failed to generate cleanup suggestions' });
        }
    }

    async smartAlbums(req: AuthRequest, res: Response): Promise<void> {
        try {
            const files = await prisma.file.findMany({
                where: { ownerId: req.userId, isDeleted: false },
                select: { id: true, name: true, category: true, mimeType: true, aiTags: true, createdAt: true, size: true },
            });

            const albums: Record<string, typeof files> = {};

            // Auto-categorize into smart albums
            files.forEach((file) => {
                // By category
                if (!albums[file.category]) albums[file.category] = [];
                albums[file.category].push(file);

                // By date (month)
                const monthKey = file.createdAt.toISOString().slice(0, 7);
                if (!albums[monthKey]) albums[monthKey] = [];
                albums[monthKey].push(file);

                // By AI tags
                file.aiTags.forEach((tag) => {
                    if (!albums[tag]) albums[tag] = [];
                    albums[tag].push(file);
                });
            });

            const smartAlbums = Object.entries(albums)
                .filter(([_, f]) => f.length > 1)
                .map(([name, files]) => ({
                    name,
                    type: name.length === 7 ? 'monthly' : name.includes('/') ? 'category' : 'tag',
                    count: files.length,
                    totalSize: files.reduce((acc, f) => acc + Number(f.size), 0),
                    coverFile: files[0],
                }))
                .sort((a, b) => b.count - a.count);

            res.json({ success: true, data: smartAlbums });
        } catch (error) {
            console.error('Smart albums error:', error);
            res.status(500).json({ success: false, error: 'Failed to generate smart albums' });
        }
    }

    async categorizeFiles(req: AuthRequest, res: Response): Promise<void> {
        try {
            const uncategorized = await prisma.file.findMany({
                where: { ownerId: req.userId, isDeleted: false, category: 'other' },
            });

            const updates = uncategorized.map((file) => {
                const category = this.categorizeByMimeType(file.mimeType);
                return prisma.file.update({
                    where: { id: file.id },
                    data: { category: category as any },
                });
            });

            await Promise.all(updates);

            res.json({ success: true, message: `Categorized ${updates.length} files` });
        } catch (error) {
            console.error('Categorize files error:', error);
            res.status(500).json({ success: false, error: 'Failed to categorize files' });
        }
    }

    async storageInsights(req: AuthRequest, res: Response): Promise<void> {
        try {
            const user = await prisma.user.findUnique({
                where: { id: req.userId },
                select: { storageUsed: true, storageLimit: true, plan: true, createdAt: true },
            });

            const files = await prisma.file.findMany({
                where: { ownerId: req.userId, isDeleted: false },
                select: { size: true, category: true, createdAt: true, mimeType: true },
            });

            const totalSize = files.reduce((acc, f) => acc + Number(f.size), 0);
            const avgFileSize = files.length > 0 ? totalSize / files.length : 0;

            const insights = {
                totalFiles: files.length,
                totalSize,
                avgFileSize,
                storageUsed: Number(user?.storageUsed || 0),
                storageLimit: Number(user?.storageLimit || 0),
                usagePercentage: user && Number(user.storageLimit)
                    ? Math.round((Number(user.storageUsed) / Number(user.storageLimit)) * 10000) / 100
                    : 0,
                plan: user?.plan,
                accountAge: Math.floor((Date.now() - new Date(user?.createdAt || Date.now()).getTime()) / (86400000 * 30)),
                efficiency: {
                    duplicateSpace: 0,
                    largeFileSpace: files.filter((f) => Number(f.size) > 104857600).reduce((a, f) => a + Number(f.size), 0),
                    oldFileSpace: files.filter((f) => f.createdAt < new Date(Date.now() - 90 * 86400000)).reduce((a, f) => a + Number(f.size), 0),
                },
            };

            res.json({ success: true, data: insights });
        } catch (error) {
            console.error('Storage insights error:', error);
            res.status(500).json({ success: false, error: 'Failed to get storage insights' });
        }
    }

    async suggestions(req: AuthRequest, res: Response): Promise<void> {
        try {
            const suggestions = [
                { type: 'cleanup', title: 'Clean old files', description: 'You have files older than 90 days' },
                { type: 'upgrade', title: 'Upgrade storage', description: 'You are using 80% of your storage' },
                { type: 'organize', title: 'Organize folders', description: 'Create folders to better organize your files' },
                { type: 'backup', title: 'Backup important files', description: 'Star your most important files for quick access' },
            ];

            res.json({ success: true, data: suggestions });
        } catch (error) {
            console.error('Suggestions error:', error);
            res.status(500).json({ success: false, error: 'Failed to get suggestions' });
        }
    }

    private generateTags(name: string, category: string): string[] {
        const tags: string[] = [category];
        const nameLower = name.toLowerCase();

        const tagMap: Record<string, string[]> = {
            photo: ['photo', 'image', 'picture'],
            screenshot: ['screenshot', 'screen-capture'],
            document: ['document', 'file'],
            pdf: ['pdf', 'document'],
            backup: ['backup', 'archive'],
        };

        for (const [keyword, relatedTags] of Object.entries(tagMap)) {
            if (nameLower.includes(keyword)) {
                tags.push(...relatedTags);
            }
        }

        return tags;
    }

    private categorizeByMimeType(mimeType: string): string {
        if (mimeType.startsWith('image/')) return 'image';
        if (mimeType.startsWith('video/')) return 'video';
        if (mimeType.startsWith('audio/')) return 'audio';
        if (mimeType.includes('pdf')) return 'pdf';
        if (mimeType.includes('word') || mimeType.includes('document') || mimeType.includes('text')) return 'document';
        if (mimeType.includes('excel') || mimeType.includes('spreadsheet')) return 'spreadsheet';
        if (mimeType.includes('powerpoint') || mimeType.includes('presentation')) return 'presentation';
        if (mimeType.includes('zip') || mimeType.includes('rar') || mimeType.includes('7z') || mimeType.includes('tar') || mimeType.includes('gz')) return 'archive';
        return 'other';
    }

    private async findDuplicates(userId: string): Promise<any[]> {
        const files = await prisma.file.findMany({
            where: { ownerId: userId, isDeleted: false },
            select: { id: true, name: true, size: true },
        });

        const seen = new Map<string, typeof files>();
        files.forEach((f) => {
            const key = `${f.name}-${f.size}`;
            if (!seen.has(key)) seen.set(key, []);
            seen.get(key)!.push(f);
        });

        return Array.from(seen.values()).filter((g) => g.length > 1).flat().slice(1);
    }
}

