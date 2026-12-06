import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import {
    register,
    login,
    logout,
    currentUser,
} from '../controllers/authController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: {
        error: {
            message: 'Too many authentication attempts. Please try again later.',
            details: null,
        },
    },
});

router.post('/register', authLimiter, register);
router.post('/login', authLimiter, login);
router.post('/logout', requireAuth, logout);
router.get('/me', requireAuth, currentUser);

export default router;
