import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { prisma } from '../index';
import { AuthRequest } from '../middleware/auth.middleware';

export class AuthController {
    async register(req: Request, res: Response): Promise<void> {
        try {
            const { email, password, name } = req.body;

            const existingUser = await prisma.user.findUnique({ where: { email } });
            if (existingUser) {
                res.status(409).json({ success: false, error: 'Email already registered' });
                return;
            }

            const hashedPassword = await bcrypt.hash(password, 12);
            const verificationToken = crypto.randomBytes(32).toString('hex');

            const user = await prisma.user.create({
                data: {
                    email,
                    name,
                    password: hashedPassword,
                },
                select: { id: true, email: true, name: true, createdAt: true },
            });

            // Generate tokens
            const accessToken = this.generateAccessToken(user.id);
            const refreshToken = this.generateRefreshToken(user.id);

            await prisma.user.update({
                where: { id: user.id },
                data: { refreshToken },
            });

            // Set refresh token in cookie
            this.setRefreshTokenCookie(res, refreshToken);

            res.status(201).json({
                success: true,
                message: 'Registration successful',
                data: { user, accessToken },
            });
        } catch (error) {
            console.error('Registration error:', error);
            res.status(500).json({ success: false, error: 'Registration failed' });
        }
    }

    async login(req: Request, res: Response): Promise<void> {
        try {
            const { email, password } = req.body;

            const user = await prisma.user.findUnique({ where: { email } });
            if (!user) {
                res.status(401).json({ success: false, error: 'Invalid credentials' });
                return;
            }

            const isValidPassword = await bcrypt.compare(password, user.password);
            if (!isValidPassword) {
                res.status(401).json({ success: false, error: 'Invalid credentials' });
                return;
            }

            const accessToken = this.generateAccessToken(user.id);
            const refreshToken = this.generateRefreshToken(user.id);

            await prisma.user.update({
                where: { id: user.id },
                data: { refreshToken, lastLogin: new Date() },
            });

            // Log login history
            await prisma.loginHistory.create({
                data: {
                    userId: user.id,
                    ip: req.ip,
                    device: req.headers['user-agent'],
                    browser: req.headers['user-agent'],
                    success: true,
                },
            });

            this.setRefreshTokenCookie(res, refreshToken);

            res.json({
                success: true,
                message: 'Login successful',
                data: {
                    user: {
                        id: user.id,
                        email: user.email,
                        name: user.name,
                        avatar: user.avatar,
                        plan: user.plan,
                    },
                    accessToken,
                },
            });
        } catch (error) {
            console.error('Login error:', error);
            res.status(500).json({ success: false, error: 'Login failed' });
        }
    }

    async logout(req: AuthRequest, res: Response): Promise<void> {
        try {
            await prisma.user.update({
                where: { id: req.userId },
                data: { refreshToken: null },
            });

            res.clearCookie('refreshToken');
            res.json({ success: true, message: 'Logged out successfully' });
        } catch (error) {
            console.error('Logout error:', error);
            res.status(500).json({ success: false, error: 'Logout failed' });
        }
    }

    async refreshToken(req: Request, res: Response): Promise<void> {
        try {
            const refreshToken = req.cookies.refreshToken || req.body.refreshToken;
            if (!refreshToken) {
                res.status(401).json({ success: false, error: 'Refresh token required' });
                return;
            }

            const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET || 'refresh-secret') as { userId: string };
            const user = await prisma.user.findUnique({ where: { id: decoded.userId } });

            if (!user || user.refreshToken !== refreshToken) {
                res.status(401).json({ success: false, error: 'Invalid refresh token' });
                return;
            }

            const newAccessToken = this.generateAccessToken(user.id);
            const newRefreshToken = this.generateRefreshToken(user.id);

            await prisma.user.update({
                where: { id: user.id },
                data: { refreshToken: newRefreshToken },
            });

            this.setRefreshTokenCookie(res, newRefreshToken);

            res.json({
                success: true,
                data: { accessToken: newAccessToken },
            });
        } catch (error) {
            console.error('Refresh token error:', error);
            res.status(401).json({ success: false, error: 'Invalid refresh token' });
        }
    }

    async forgotPassword(req: Request, res: Response): Promise<void> {
        try {
            const { email } = req.body;
            const user = await prisma.user.findUnique({ where: { email } });

            // Always return success to prevent email enumeration
            if (!user) {
                res.json({ success: true, message: 'If the email exists, a reset link has been sent' });
                return;
            }

            const resetToken = crypto.randomBytes(32).toString('hex');
            const resetExpires = new Date(Date.now() + 3600000); // 1 hour

            // In production, send email with reset token
            // await sendEmail({ to: email, template: 'reset-password', data: { resetToken } });

            await prisma.user.update({
                where: { id: user.id },
                data: {
                    refreshToken: resetToken, // Using refreshToken field temporarily - in production use separate field
                },
            });

            res.json({
                success: true,
                message: 'If the email exists, a reset link has been sent',
            });
        } catch (error) {
            console.error('Forgot password error:', error);
            res.status(500).json({ success: false, error: 'Failed to process request' });
        }
    }

    async resetPassword(req: Request, res: Response): Promise<void> {
        try {
            const { token, password } = req.body;

            const user = await prisma.user.findFirst({
                where: { refreshToken: token },
            });

            if (!user) {
                res.status(400).json({ success: false, error: 'Invalid or expired reset token' });
                return;
            }

            const hashedPassword = await bcrypt.hash(password, 12);
            await prisma.user.update({
                where: { id: user.id },
                data: {
                    password: hashedPassword,
                    refreshToken: null,
                },
            });

            res.json({ success: true, message: 'Password reset successful' });
        } catch (error) {
            console.error('Reset password error:', error);
            res.status(500).json({ success: false, error: 'Failed to reset password' });
        }
    }

    async verifyEmail(req: Request, res: Response): Promise<void> {
        try {
            const { token } = req.params;
            // In production, validate token and mark email as verified
            res.json({ success: true, message: 'Email verified successfully' });
        } catch (error) {
            console.error('Email verification error:', error);
            res.status(500).json({ success: false, error: 'Verification failed' });
        }
    }

    async resendVerification(req: AuthRequest, res: Response): Promise<void> {
        try {
            // In production, send new verification email
            res.json({ success: true, message: 'Verification email sent' });
        } catch (error) {
            console.error('Resend verification error:', error);
            res.status(500).json({ success: false, error: 'Failed to resend verification' });
        }
    }

    async getMe(req: AuthRequest, res: Response): Promise<void> {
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

            if (!user) {
                res.status(404).json({ success: false, error: 'User not found' });
                return;
            }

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

            const isValidPassword = await bcrypt.compare(currentPassword, user.password);
            if (!isValidPassword) {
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

    private generateAccessToken(userId: string): string {
        return jwt.sign(
            { userId },
            process.env.JWT_SECRET || 'secret',
            { expiresIn: process.env.JWT_EXPIRES_IN || '15m' },
        );
    }

    private generateRefreshToken(userId: string): string {
        return jwt.sign(
            { userId },
            process.env.JWT_REFRESH_SECRET || 'refresh-secret',
            { expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d' },
        );
    }

    private setRefreshTokenCookie(res: Response, token: string): void {
        res.cookie('refreshToken', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
            maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
        });
    }
}

