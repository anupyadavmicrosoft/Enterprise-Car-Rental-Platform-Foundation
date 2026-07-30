import { Router, Request, Response } from 'express';
import { authService } from '../services/auth.service';

const router = Router();

/**
 * POST /api/v1/auth/login
 * User Authentication & Session Generation
 */
router.post('/login', async (req: Request, res: Response) => {
  try {
    const userAgent = req.headers['user-agent'] || '';
    const ipAddress = req.ip || (req.socket.remoteAddress as string) || '';
    const session = await authService.login(req.body, userAgent, ipAddress);

    return res.status(200).json({
      success: true,
      data: {
        user: session.user,
        token: session.token,
        refreshToken: session.refreshToken,
      },
    });
  } catch (err: any) {
    const statusCode = err.statusCode || (err.name === 'ZodError' ? 400 : 401);
    const message =
      err.name === 'ZodError' && err.errors?.[0]?.message
        ? err.errors[0].message
        : err.message || 'Authentication failed';

    return res.status(statusCode).json({
      success: false,
      message,
    });
  }
});

/**
 * POST /api/v1/auth/register
 * User Registration
 */
router.post('/register', async (req: Request, res: Response) => {
  try {
    const result = await authService.register(req.body);
    const user = result.user;
    const token = `bearer_jwt_${user.role.toLowerCase()}_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const refreshToken = `ref_tok_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

    return res.status(200).json({
      success: true,
      data: {
        user,
        token,
        refreshToken,
      },
      message: result.message,
    });
  } catch (err: any) {
    const statusCode = err.statusCode || (err.name === 'ZodError' ? 400 : 400);
    const message =
      err.name === 'ZodError' && err.errors?.[0]?.message
        ? err.errors[0].message
        : err.message || 'Registration failed';

    return res.status(statusCode).json({
      success: false,
      message,
    });
  }
});

/**
 * POST /api/v1/auth/logout
 * Invalidate User Session
 */
router.post('/logout', async (req: Request, res: Response) => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader ? authHeader.replace('Bearer ', '') : req.body?.token || '';
    const result = await authService.logout(token);

    return res.status(200).json({
      success: true,
      data: null,
      message: result.message,
    });
  } catch (err: any) {
    return res.status(200).json({
      success: true,
      data: null,
      message: 'Logged out',
    });
  }
});

/**
 * POST /api/v1/auth/refresh
 * Refresh Expired Session Token
 */
const handleRefresh = async (req: Request, res: Response) => {
  try {
    const refreshToken = req.body?.refreshToken || (req.headers['x-refresh-token'] as string) || '';
    const session = await authService.refreshSession(refreshToken);

    return res.status(200).json({
      success: true,
      data: {
        user: session.user,
        token: session.token,
        refreshToken: session.refreshToken,
      },
    });
  } catch (err: any) {
    const statusCode = err.statusCode || 401;
    return res.status(statusCode).json({
      success: false,
      message: err.message || 'Invalid or expired refresh token',
    });
  }
};

router.post('/refresh', handleRefresh);
router.post('/refresh-session', handleRefresh);

/**
 * GET /api/v1/auth/me
 * Retrieve authenticated user profile/session
 */
const handleGetMe = async (req: Request, res: Response) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      return res.status(401).json({
        success: false,
        message: 'No authorization header provided',
      });
    }
    const token = authHeader.replace('Bearer ', '');
    const session = await authService.authenticateSession(token);

    return res.status(200).json({
      success: true,
      data: {
        user: session.user,
        token: session.token,
        refreshToken: session.refreshToken || `ref_tok_${Date.now()}`,
      },
    });
  } catch (err: any) {
    const statusCode = err.statusCode || 401;
    return res.status(statusCode).json({
      success: false,
      message: err.message || 'Invalid authentication token',
    });
  }
};

router.get('/me', handleGetMe);
router.get('/session', handleGetMe);

/**
 * Password & Email Utilities
 */
router.post('/forgot-password', async (req: Request, res: Response) => {
  try {
    const result = await authService.forgotPassword(req.body);
    return res.status(200).json({ success: true, message: result.message });
  } catch (err: any) {
    const message = err.name === 'ZodError' && err.errors?.[0]?.message ? err.errors[0].message : err.message;
    return res.status(400).json({ success: false, message });
  }
});

router.post('/reset-password', async (req: Request, res: Response) => {
  try {
    const result = await authService.resetPassword(req.body);
    return res.status(200).json({ success: true, message: result.message });
  } catch (err: any) {
    const message = err.name === 'ZodError' && err.errors?.[0]?.message ? err.errors[0].message : err.message;
    return res.status(400).json({ success: false, message });
  }
});

router.post('/verify-email', async (req: Request, res: Response) => {
  try {
    const result = await authService.verifyEmail(req.body);
    return res.status(200).json({ success: true, message: result.message });
  } catch (err: any) {
    const message = err.name === 'ZodError' && err.errors?.[0]?.message ? err.errors[0].message : err.message;
    return res.status(400).json({ success: false, message });
  }
});

router.post('/change-password', async (req: Request, res: Response) => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader ? authHeader.replace('Bearer ', '') : '';
    const session = await authService.authenticateSession(token);
    const result = await authService.changePassword(session.user.id, req.body);
    return res.status(200).json({ success: true, message: result.message });
  } catch (err: any) {
    const message = err.name === 'ZodError' && err.errors?.[0]?.message ? err.errors[0].message : err.message;
    return res.status(400).json({ success: false, message });
  }
});

export default router;
