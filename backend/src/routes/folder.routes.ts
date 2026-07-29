import { Router } from 'express';
import { FolderController } from '../controllers/folder.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();
const controller = new FolderController();

router.use(authenticate);

router.get('/', controller.list);
router.get('/tree', controller.tree);
router.get('/:id', controller.getById);
router.get('/:id/contents', controller.contents);
router.post('/', controller.create);
router.put('/:id', controller.update);
router.put('/:id/rename', controller.rename);
router.put('/:id/move', controller.move);
router.put('/:id/color', controller.setColor);
router.put('/:id/favorite', controller.toggleFavorite);
router.delete('/:id', controller.delete);

export default router;

