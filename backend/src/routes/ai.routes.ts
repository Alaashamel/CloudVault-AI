import { Router } from 'express';
import { AIController } from '../controllers/ai.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();
const controller = new AIController();

router.use(authenticate);

router.post('/analyze/:fileId', controller.analyzeFile);
router.post('/auto-tag/:fileId', controller.autoTag);
router.post('/classify/:fileId', controller.classifyImage);
router.post('/ocr/:fileId', controller.extractText);
router.post('/detect-duplicates', controller.detectDuplicates);
router.post('/suggest-cleanup', controller.suggestCleanup);
router.get('/smart-albums', controller.smartAlbums);
router.post('/categorize', controller.categorizeFiles);
router.get('/insights', controller.storageInsights);
router.get('/suggestions', controller.suggestions);

export default router;

