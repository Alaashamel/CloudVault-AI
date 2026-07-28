import { Response } from 'express';
import { prisma } from '../index';
import { AuthRequest } from '../middleware/auth.middleware';

export class SearchController {
    async search(req: AuthRequest, res: Response): Promise<void> {
        try {
            const {
                q,
                type,
                category,
                dateFrom,
                dateTo,
                sizeMin,
                sizeMax,
                tags,
                folder,
                favorite,
                starred,
                page = '1',
                limit = '50',
                sort = 'createdAt',
                order = 'desc',
            } = req.query;

            const where: any = {
                ownerId: req.userId,
                isDeleted: false,
            };

            if (q) {
                where.OR = [
                    { name: { contains: q as string, mode: 'insensitive' } },
                    { tags: { has: q as string } },
                    { aiTags: { has: q as string } },
                    { aiDescription: { contains: q as string, mode: 'insensitive' } },
                    { ocrText: { contains: q as string, mode: 'insensitive' } },
                ];
            }

            if (type) where.mimeType = { startsWith: type as string };
            if (category) where.category = category as string;
            if (favorite === 'true') where.isFavorite = true;
            if (starred === 'true') where.isStarred = true;
            if (folder) where.folderId = folder as string;
            if (dateFrom || dateTo) {
                where.createdAt = {};
                if (dateFrom) where.createdAt.gte = new Date(dateFrom as string);
                if (dateTo) where.createdAt.lte = new Date(dateTo as string);
            }
            if (sizeMin || sizeMax) {
                where.size = {};
                if (sizeMin) where.size.gte = parseInt(sizeMin as string);
                if (sizeMax) where.size.lte = parseInt(sizeMax as string);
            }

            const skip = (parseInt(page as string) - 1) * parseInt(limit as string);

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
                data: {
                    files,
                    total,
                    page: parseInt(page as string),
                    limit: parseInt(limit as string),
                    totalPages: Math.ceil(total / parseInt(limit as string)),
                },
            });
        } catch (error) {
            console.error('Search error:', error);
            res.status(500).json({ success: false, error: 'Search failed' });
        }
    }

    async suggestions(req: AuthRequest, res: Response): Promise<void> {
        try {
            const { q } = req.query;
            if (!q) {
                res.json({ success: true, data: [] });
                return;
            }

            const suggestions = await prisma.file.findMany({
                where: {
                    ownerId: req.userId,
                    isDeleted: false,
                    OR: [
                        { name: { contains: q as string, mode: 'insensitive' } },
                        { tags: { has: q as string } },
                    ],
                },
                select: { id: true, name: true, category: true, mimeType: true },
                take: 10,
            });

            res.json({ success: true, data: suggestions });
        } catch (error) {
            console.error('Suggestions error:', error);
            res.status(500).json({ success: false, error: 'Failed to get suggestions' });
        }
    }

    async aiSearch(req: AuthRequest, res: Response): Promise<void> {
        try {
            const { q } = req.query;
            if (!q) {
                res.status(400).json({ success: false, error: 'Search query required' });
                return;
            }

            // AI-powered search using natural language
            const query = (q as string).toLowerCase();

            // Parse natural language queries
            const typeMatch = query.match(/(photos|images|videos|documents|audio|archives)/);
            const sizeMatch = query.match(/(larger|bigger|smaller)\s+than\s+(\d+)\s*(mb|gb)/i);
            const dateMatch = query.match(/(from|since|after)\s+(\d{4})/i);

            const where: any = {
                ownerId: req.userId,
                isDeleted: false,
            };

            if (typeMatch) {
                const typeMap: Record<string, string> = {
                    photos: 'image',
                    images: 'image',
                    videos: 'video',
                    documents: 'document',
                    audio: 'audio',
                    archives: 'archive',
                };
                where.category = typeMap[typeMatch[1]];
            }

            if (sizeMatch) {
                const multiplier = sizeMatch[3].toLowerCase() === 'gb' ? 1073741824 : 1048576;
                const sizeValue = parseInt(sizeMatch[2]) * multiplier;
                where.size = sizeMatch[1] === 'larger' || sizeMatch[1] === 'bigger'
                    ? { gte: sizeValue }
                    : { lte: sizeValue };
            }

            if (dateMatch) {
                const year = parseInt(dateMatch[2]);
                where.createdAt = { gte: new Date(`${year}-01-01`) };
            }

            // Also search in AI tags and description
            where.OR = [
                { name: { contains: query, mode: 'insensitive' } },
                { aiTags: { has: query } },
                { aiDescription: { contains: query, mode: 'insensitive' } },
                { tags: { has: query } },
                { ocrText: { contains: query, mode: 'insensitive' } },
            ];

            const files = await prisma.file.findMany({
                where,
                orderBy: { createdAt: 'desc' },
                take: 50,
            });

            res.json({ success: true, data: files });
        } catch (error) {
            console.error('AI Search error:', error);
            res.status(500).json({ success: false, error: 'AI search failed' });
        }
    }

    async getFilters(_req: AuthRequest, res: Response): Promise<void> {
        try {
            const filters = {
                types: ['image', 'video', 'audio', 'document', 'pdf', 'spreadsheet', 'presentation', 'archive', 'other'],
                sizes: [
                    { label: '< 100 KB', value: '0-102400' },
                    { label: '100 KB - 1 MB', value: '102400-1048576' },
                    { label: '1 MB - 10 MB', value: '1048576-10485760' },
                    { label: '10 MB - 100 MB', value: '10485760-104857600' },
                    { label: '> 100 MB', value: '104857600-999999999999' },
                ],
                timeRanges: [
                    { label: 'Today', value: 'today' },
                    { label: 'This Week', value: 'week' },
                    { label: 'This Month', value: 'month' },
                    { label: 'This Year', value: 'year' },
                    { label: 'Older', value: 'older' },
                ],
            };

            res.json({ success: true, data: filters });
        } catch (error) {
            console.error('Get filters error:', error);
            res.status(500).json({ success: false, error: 'Failed to get filters' });
        }
    }
}

