import express from 'express';
import User from '../models/User.js';
import { createAuthToken, hashPassword, verifyPassword } from '../utils/auth.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// POST /api/auth/register
router.post('/register', async (req, res, next) => {
  try {
    const { name, email, password } = req.body || {};
    const fields = {};

    const cleanName = typeof name === 'string' ? name.trim() : '';
    const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
    const rawPassword = typeof password === 'string' ? password : '';

    if (!cleanName) {
      fields.name = 'Full name is required.';
    } else if (cleanName.length < 2) {
      fields.name = 'Name must be at least 2 characters.';
    } else if (cleanName.length > 80) {
      fields.name = 'Name cannot exceed 80 characters.';
    }

    if (!cleanEmail) {
      fields.email = 'Email address is required.';
    } else if (!EMAIL_REGEX.test(cleanEmail)) {
      fields.email = 'Please enter a valid email address.';
    }

    if (!rawPassword) {
      fields.password = 'Password is required.';
    } else if (rawPassword.length < 6) {
      fields.password = 'Password must be at least 6 characters.';
    } else if (rawPassword.length > 100) {
      fields.password = 'Password cannot exceed 100 characters.';
    }

    if (Object.keys(fields).length > 0) {
      return res.status(400).json({ error: Object.values(fields)[0], fields });
    }

    const existing = await User.findOne({ email: cleanEmail }).lean();
    if (existing) {
      return res.status(409).json({
        error: 'An account with this email already exists. Please log in instead.',
        fields: { email: 'This email is already registered.' },
      });
    }

    const user = await User.create({
      name: cleanName,
      email: cleanEmail,
      passwordHash: hashPassword(rawPassword),
    });

    const token = createAuthToken(user);
    return res.status(201).json({
      message: `Welcome, ${user.name}! Your account has been created.`,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (err) {
    if (err?.code === 11000) {
      return res.status(409).json({
        error: 'An account with this email already exists. Please log in instead.',
        fields: { email: 'This email is already registered.' },
      });
    }
    return next(err);
  }
});

// POST /api/auth/login
router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body || {};
    const fields = {};

    const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
    const rawPassword = typeof password === 'string' ? password : '';

    if (!cleanEmail) {
      fields.email = 'Email address is required.';
    } else if (!EMAIL_REGEX.test(cleanEmail)) {
      fields.email = 'Please enter a valid email address.';
    }

    if (!rawPassword) {
      fields.password = 'Password is required.';
    }

    if (Object.keys(fields).length > 0) {
      return res.status(400).json({ error: Object.values(fields)[0], fields });
    }

    const user = await User.findOne({ email: cleanEmail }).select('+passwordHash');
    if (!user || !verifyPassword(rawPassword, user.passwordHash)) {
      return res.status(401).json({
        error: 'Invalid email or password. Please check your credentials.',
      });
    }

    const token = createAuthToken(user);
    return res.json({
      message: `Welcome back, ${user.name}!`,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (err) {
    return next(err);
  }
});

// GET /api/auth/me
router.get('/me', requireAuth, async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).lean();
    if (!user) {
      return res.status(401).json({
        error: 'Account no longer exists. Please register or log in again.',
      });
    }
    return res.json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (err) {
    return next(err);
  }
});

export default router;
