import { Router } from 'express';
import { SearchController } from '../controllers/search.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();
const controller = new SearchController();

router.use(authenticate);

router.get('/', controller.search);
router.get('/suggestions', controller.suggestions);
router.get('/ai', controller.aiSearch);
router.get('/filters', controller.getFilters);

export default router;

