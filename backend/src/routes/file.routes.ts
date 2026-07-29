import { Router } from 'express';
import { FileController } from '../controllers/file.controller';
import { authenticate } from '../middleware/auth.middleware';
import { upload } from '../middleware/upload.middleware';

const router = Router();
const controller = new FileController();

router.use(authenticate);

router.get('/', controller.list);
router.get('/recent', controller.recent);
router.get('/starred', controller.starred);
router.get('/favorites', controller.favorites);
router.get('/largest', controller.largest);
router.get('/duplicates', controller.duplicates);
router.get('/trash', controller.trash);
router.get('/stats', controller.stats);
router.get('/:id', controller.getById);
router.post('/upload', upload.single('file'), controller.upload);
router.post('/upload/multiple', upload.array('files', 50), controller.uploadMultiple);
router.put('/:id', controller.update);
router.put('/:id/rename', controller.rename);
router.put('/:id/move', controller.move);
router.put('/:id/copy', controller.copy);
router.put('/:id/star', controller.toggleStar);
router.put('/:id/favorite', controller.toggleFavorite);
router.put('/:id/private', controller.togglePrivate);
router.delete('/:id', controller.softDelete);
router.delete('/:id/permanent', controller.permanentDelete);
router.post('/:id/restore', controller.restore);
router.post('/:id/share', controller.share);
router.delete('/trash/empty', controller.emptyTrash);

export default router;

