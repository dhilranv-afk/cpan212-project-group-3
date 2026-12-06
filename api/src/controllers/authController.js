import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import { HttpError } from '../middleware/errors.js';

const SALT_ROUNDS = 12;

function publicUser(user) {
    return {
        id: user.id || user._id.toString(),
        email: user.email,
    };
}

function regenerateSession(req) {
    return new Promise((resolve, reject) => {
        req.session.regenerate((err) => {
            if (err) reject(err);
            else resolve();
        });
    });
}

function saveSession(req) {
    return new Promise((resolve, reject) => {
        req.session.save((err) => {
            if (err) reject(err);
            else resolve();
        });
    });
}

export async function register(req, res) {
    const email = typeof req.body.email === 'string'
        ? req.body.email.trim().toLowerCase()
        : '';

    const password = typeof req.body.password === 'string'
        ? req.body.password
        : '';

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
        throw new HttpError(400, 'Please provide a valid email address');
    }

    if (password.length < 8 || password.length > 128) {
        throw new HttpError(400, 'Password must be between 8 and 128 characters');
    }

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

    let user;

    try {
        user = await User.create({ email, passwordHash });
    } catch (err) {
        if (err.code === 11000) {
            throw new HttpError(409, 'An account with this email already exists');
        }
        throw err;
    }

    await regenerateSession(req);
    req.session.userId = user._id.toString();
    await saveSession(req);

    res.status(201).json({ user: publicUser(user) });
}

export async function login(req, res) {
    const email = typeof req.body.email === 'string'
        ? req.body.email.trim().toLowerCase()
        : '';

    const password = typeof req.body.password === 'string'
        ? req.body.password
        : '';

    const user = await User.findOne({ email }).select('+passwordHash');

    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
        throw new HttpError(401, 'Invalid email or password');
    }

    await regenerateSession(req);
    req.session.userId = user._id.toString();
    await saveSession(req);

    res.json({ user: publicUser(user) });
}

export async function logout(req, res, next) {
    req.session.destroy((err) => {
        if (err) return next(err);

        res.clearCookie('pageturner.sid', {
            path: '/',
            httpOnly: true,
            sameSite: 'lax',
            secure: process.env.NODE_ENV === 'production',
        });

        res.json({ message: 'Logged out successfully' });
    });
}

export async function currentUser(req, res) {
    const user = await User.findById(req.session.userId);

    if (!user) {
        throw new HttpError(401, 'Authentication required');
    }

    res.json({ user: publicUser(user) });
}
