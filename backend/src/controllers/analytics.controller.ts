import { Response } from 'express';
import { prisma } from '../index';
import { AuthRequest } from '../middleware/auth.middleware';

export class AnalyticsController {
    async storageOverview(req: AuthRequest, res: Response): Promise<void> {
        try {
            const user = await prisma.user.findUnique({
                where: { id: req.userId },
                select: { storageUsed: true, storageLimit: true, plan: true },
            });

            const filesByCategory = await prisma.file.groupBy({
                by: ['category'],
                where: { ownerId: req.userId, isDeleted: false },
                _count: true,
                _sum: { size: true },
            });

            const totalFiles = await prisma.file.count({
                where: { ownerId: req.userId, isDeleted: false },
            });

            const storageUsed = Number(user?.storageUsed || 0);
            const storageLimit = Number(user?.storageLimit || 274877906944);
            const usagePercentage = (storageUsed / storageLimit) * 100;

            res.json({
                success: true,
                data: {
                    storageUsed,
                    storageLimit,
                    usagePercentage: Math.round(usagePercentage * 100) / 100,
                    totalFiles,
                    plan: user?.plan,
                    byCategory: filesByCategory.map((c) => ({
                        category: c.category,
                        count: c._count,
                        size: Number(c._sum.size || 0),
                    })),
                },
            });
        } catch (error) {
            console.error('Storage overview error:', error);
            res.status(500).json({ success: false, error: 'Failed to get storage overview' });
        }
    }

    async storageTimeline(req: AuthRequest, res: Response): Promise<void> {
        try {
            const { days = '30' } = req.query;
            const since = new Date();
            since.setDate(since.getDate() - parseInt(days as string));

            const analytics = await prisma.storageAnalytics.findMany({
                where: {
                    userId: req.userId,
                    date: { gte: since },
                },
                orderBy: { date: 'asc' },
            });

            res.json({ success: true, data: analytics });
        } catch (error) {
            console.error('Storage timeline error:', error);
            res.status(500).json({ success: false, error: 'Failed to get storage timeline' });
        }
    }

    async categoryBreakdown(req: AuthRequest, res: Response): Promise<void> {
        try {
            const categories = await prisma.file.groupBy({
                by: ['category'],
                where: { ownerId: req.userId, isDeleted: false },
                _count: true,
                _sum: { size: true },
                orderBy: { _sum: { size: 'desc' } },
            });

            const total = categories.reduce((acc, c) => acc + Number(c._sum.size || 0), 0);

            const data = categories.map((c) => ({
                category: c.category,
                count: c._count,
                size: Number(c._sum.size || 0),
                percentage: total > 0 ? Math.round((Number(c._sum.size || 0) / total) * 10000) / 100 : 0,
            }));

            res.json({ success: true, data });
        } catch (error) {
            console.error('Category breakdown error:', error);
            res.status(500).json({ success: false, error: 'Failed to get category breakdown' });
        }
    }

    async fileGrowth(req: AuthRequest, res: Response): Promise<void> {
        try {
            const thirtyDaysAgo = new Date();
            thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

            const dailyUploads = await prisma.file.groupBy({
                by: ['createdAt'],
                where: {
                    ownerId: req.userId,
                    isDeleted: false,
                    createdAt: { gte: thirtyDaysAgo },
                },
                _count: true,
                _sum: { size: true },
            });

            // Group by date
            const growthMap = new Map<string, { count: number; size: number }>();
            dailyUploads.forEach((entry) => {
                const dateStr = entry.createdAt.toISOString().split('T')[0];
                const existing = growthMap.get(dateStr) || { count: 0, size: 0 };
                existing.count += entry._count;
                existing.size += Number(entry._sum.size || 0);
                growthMap.set(dateStr, existing);
            });

            const data = Array.from(growthMap.entries())
                .map(([date, stats]) => ({ date, ...stats }))
                .sort((a, b) => a.date.localeCompare(b.date));

            res.json({ success: true, data });
        } catch (error) {
            console.error('File growth error:', error);
            res.status(500).json({ success: false, error: 'Failed to get file growth' });
        }
    }

    async uploadStatistics(req: AuthRequest, res: Response): Promise<void> {
        try {
            const [totalUploads, todayUploads, weekUploads, monthUploads] = await Promise.all([
                prisma.file.count({ where: { ownerId: req.userId, isDeleted: false } }),
                prisma.file.count({
                    where: {
                        ownerId: req.userId,
                        isDeleted: false,
                        createdAt: { gte: new Date(new Date().setHours(0, 0, 0, 0)) },
                    },
                }),
                prisma.file.count({
                    where: {
                        ownerId: req.userId,
                        isDeleted: false,
                        createdAt: { gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
                    },
                }),
                prisma.file.count({
                    where: {
                        ownerId: req.userId,
                        isDeleted: false,
                        createdAt: { gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) },
                    },
                }),
            ]);

            res.json({
                success: true,
                data: {
                    total: totalUploads,
                    today: todayUploads,
                    thisWeek: weekUploads,
                    thisMonth: monthUploads,
                },
            });
        } catch (error) {
            console.error('Upload statistics error:', error);
            res.status(500).json({ success: false, error: 'Failed to get upload statistics' });
        }
    }

    async storageHealth(req: AuthRequest, res: Response): Promise<void> {
        try {
            const user = await prisma.user.findUnique({
                where: { id: req.userId },
                select: { storageUsed: true, storageLimit: true },
            });

            const storageUsed = Number(user?.storageUsed || 0);
            const storageLimit = Number(user?.storageLimit || 274877906944);
            const percentage = (storageUsed / storageLimit) * 100;

            const health = {
                status: percentage >= 90 ? 'critical' : percentage >= 70 ? 'warning' : 'healthy',
                used: storageUsed,
                limit: storageLimit,
                percentage: Math.round(percentage * 100) / 100,
                remaining: storageLimit - storageUsed,
                daysRemaining: percentage > 0
                    ? Math.round((100 - percentage) / (percentage / 30))
                    : 365,
            };

            res.json({ success: true, data: health });
        } catch (error) {
            console.error('Storage health error:', error);
            res.status(500).json({ success: false, error: 'Failed to get storage health' });
        }
    }
}

