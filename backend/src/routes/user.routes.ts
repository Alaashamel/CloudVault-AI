import { Router } from 'express';
import { UserController } from '../controllers/user.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();
const controller = new UserController();

router.use(authenticate);

router.get('/profile', controller.getProfile);
router.put('/profile', controller.updateProfile);
router.put('/password', controller.changePassword);
router.delete('/account', controller.deleteAccount);

router.get('/sessions', controller.getSessions);
router.delete('/sessions/:id', controller.revokeSession);
router.delete('/sessions', controller.revokeAllSessions);

router.get('/login-history', controller.getLoginHistory);

router.get('/trusted-devices', controller.getTrustedDevices);
router.delete('/trusted-devices/:id', controller.removeTrustedDevice);

router.post('/2fa/enable', controller.enable2FA);
router.post('/2fa/verify', controller.verify2FA);
router.post('/2fa/disable', controller.disable2FA);

router.get('/notifications', controller.getNotifications);
router.put('/notifications/:id/read', controller.markNotificationRead);
router.put('/notifications/read-all', controller.markAllNotificationsRead);

export default router;

