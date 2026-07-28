import { Response } from 'express';
import bcrypt from 'bcryptjs';
import { prisma } from '../index';
import { AuthRequest } from '../middleware/auth.middleware';

export class UserController {
    async getProfile(req: AuthRequest, res: Response): Promise<void> {
        try {
            const user = await prisma.user.findUnique({
                where: { id: req.userId },
                select: {
                    id: true,
                    email: true,
                    name: true,
                    avatar: true,
                    plan: true,
                    storageUsed: true,
                    storageLimit: true,
                    emailVerified: true,
                    twoFactorEnabled: true,
                    createdAt: true,
                },
            });
            res.json({ success: true, data: user });
        } catch (error) {
            console.error('Get profile error:', error);
            res.status(500).json({ success: false, error: 'Failed to get profile' });
        }
    }

    async updateProfile(req: AuthRequest, res: Response): Promise<void> {
        try {
            const { name, avatar } = req.body;
            const user = await prisma.user.update({
                where: { id: req.userId },
                data: { ...(name && { name }), ...(avatar && { avatar }) },
                select: { id: true, email: true, name: true, avatar: true },
            });
            res.json({ success: true, data: user });
        } catch (error) {
            console.error('Update profile error:', error);
            res.status(500).json({ success: false, error: 'Failed to update profile' });
        }
    }

    async changePassword(req: AuthRequest, res: Response): Promise<void> {
        try {
            const { currentPassword, newPassword } = req.body;
            const user = await prisma.user.findUnique({ where: { id: req.userId } });

            if (!user) {
                res.status(404).json({ success: false, error: 'User not found' });
                return;
            }

            const isValid = await bcrypt.compare(currentPassword, user.password);
            if (!isValid) {
                res.status(401).json({ success: false, error: 'Current password is incorrect' });
                return;
            }

            const hashedPassword = await bcrypt.hash(newPassword, 12);
            await prisma.user.update({
                where: { id: user.id },
                data: { password: hashedPassword },
            });

            res.json({ success: true, message: 'Password changed successfully' });
        } catch (error) {
            console.error('Change password error:', error);
            res.status(500).json({ success: false, error: 'Failed to change password' });
        }
    }

    async deleteAccount(req: AuthRequest, res: Response): Promise<void> {
        try {
            await prisma.user.delete({ where: { id: req.userId } });
            res.json({ success: true, message: 'Account deleted successfully' });
        } catch (error) {
            console.error('Delete account error:', error);
            res.status(500).json({ success: false, error: 'Failed to delete account' });
        }
    }

    async getSessions(req: AuthRequest, res: Response): Promise<void> {
        try {
            const sessions = await prisma.session.findMany({
                where: { userId: req.userId },
                orderBy: { createdAt: 'desc' },
            });
            res.json({ success: true, data: sessions });
        } catch (error) {
            console.error('Get sessions error:', error);
            res.status(500).json({ success: false, error: 'Failed to get sessions' });
        }
    }

    async revokeSession(req: AuthRequest, res: Response): Promise<void> {
        try {
            await prisma.session.deleteMany({
                where: { id: req.params.id, userId: req.userId },
            });
            res.json({ success: true, message: 'Session revoked' });
        } catch (error) {
            console.error('Revoke session error:', error);
            res.status(500).json({ success: false, error: 'Failed to revoke session' });
        }
    }

    async revokeAllSessions(req: AuthRequest, res: Response): Promise<void> {
        try {
            await prisma.session.deleteMany({
                where: { userId: req.userId },
            });
            res.json({ success: true, message: 'All sessions revoked' });
        } catch (error) {
            console.error('Revoke all sessions error:', error);
            res.status(500).json({ success: false, error: 'Failed to revoke sessions' });
        }
    }

    async getLoginHistory(req: AuthRequest, res: Response): Promise<void> {
        try {
            const history = await prisma.loginHistory.findMany({
                where: { userId: req.userId },
                orderBy: { createdAt: 'desc' },
                take: 50,
            });
            res.json({ success: true, data: history });
        } catch (error) {
            console.error('Get login history error:', error);
            res.status(500).json({ success: false, error: 'Failed to get login history' });
        }
    }

    async getTrustedDevices(req: AuthRequest, res: Response): Promise<void> {
        try {
            const devices = await prisma.trustedDevice.findMany({
                where: { userId: req.userId },
            });
            res.json({ success: true, data: devices });
        } catch (error) {
            console.error('Get trusted devices error:', error);
            res.status(500).json({ success: false, error: 'Failed to get trusted devices' });
        }
    }

    async removeTrustedDevice(req: AuthRequest, res: Response): Promise<void> {
        try {
            await prisma.trustedDevice.deleteMany({
                where: { id: req.params.id, userId: req.userId },
            });
            res.json({ success: true, message: 'Device removed' });
        } catch (error) {
            console.error('Remove trusted device error:', error);
            res.status(500).json({ success: false, error: 'Failed to remove device' });
        }
    }

    async enable2FA(req: AuthRequest, res: Response): Promise<void> {
        try {
            // Generate 2FA secret (in production use speakeasy or similar)
            const secret = 'generated-secret';
            await prisma.user.update({
                where: { id: req.userId },
                data: { twoFactorSecret: secret },
            });
            res.json({ success: true, data: { secret, qrCode: 'data:image/png;base64,...' } });
        } catch (error) {
            console.error('Enable 2FA error:', error);
            res.status(500).json({ success: false, error: 'Failed to enable 2FA' });
        }
    }

    async verify2FA(req: AuthRequest, res: Response): Promise<void> {
        try {
            const { token } = req.body;
            // In production: verify token using speakeasy
            await prisma.user.update({
                where: { id: req.userId },
                data: { twoFactorEnabled: true },
            });
            res.json({ success: true, message: '2FA enabled successfully' });
        } catch (error) {
            console.error('Verify 2FA error:', error);
            res.status(500).json({ success: false, error: 'Failed to verify 2FA' });
        }
    }

    async disable2FA(req: AuthRequest, res: Response): Promise<void> {
        try {
            await prisma.user.update({
                where: { id: req.userId },
                data: { twoFactorEnabled: false, twoFactorSecret: null },
            });
            res.json({ success: true, message: '2FA disabled' });
        } catch (error) {
            console.error('Disable 2FA error:', error);
            res.status(500).json({ success: false, error: 'Failed to disable 2FA' });
        }
    }

    async getNotifications(req: AuthRequest, res: Response): Promise<void> {
        try {
            const notifications = await prisma.notification.findMany({
                where: { userId: req.userId },
                orderBy: { createdAt: 'desc' },
                take: 50,
            });
            res.json({ success: true, data: notifications });
        } catch (error) {
            console.error('Get notifications error:', error);
            res.status(500).json({ success: false, error: 'Failed to get notifications' });
        }
    }

    async markNotificationRead(req: AuthRequest, res: Response): Promise<void> {
        try {
            await prisma.notification.updateMany({
                where: { id: req.params.id, userId: req.userId },
                data: { read: true },
            });
            res.json({ success: true, message: 'Notification marked as read' });
        } catch (error) {
            console.error('Mark notification read error:', error);
            res.status(500).json({ success: false, error: 'Failed to mark notification as read' });
        }
    }

    async markAllNotificationsRead(req: AuthRequest, res: Response): Promise<void> {
        try {
            await prisma.notification.updateMany({
                where: { userId: req.userId, read: false },
                data: { read: true },
            });
            res.json({ success: true, message: 'All notifications marked as read' });
        } catch (error) {
            console.error('Mark all notifications read error:', error);
            res.status(500).json({ success: false, error: 'Failed to mark notifications as read' });
        }
    }
}

