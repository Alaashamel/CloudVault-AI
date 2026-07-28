import { Router } from 'express';
import { AnalyticsController } from '../controllers/analytics.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();
const controller = new AnalyticsController();

router.use(authenticate);

router.get('/storage', controller.storageOverview);
router.get('/timeline', controller.storageTimeline);
router.get('/categories', controller.categoryBreakdown);
router.get('/growth', controller.fileGrowth);
router.get('/upload-stats', controller.uploadStatistics);
router.get('/health', controller.storageHealth);

export default router;

