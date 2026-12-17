import express from 'express';
import bcrypt from 'bcryptjs';
import { Account, ROLES } from '../models/Account.js';
import {
  clearAuthCookie,
  requireAuth,
  setAuthCookie,
  signToken,
} from '../middleware/auth.js';
import { HttpError } from '../middleware/errorHandler.js';

const router = express.Router();
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function cleanOptionalText(value, maxLen) {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  return trimmed ? trimmed.slice(0, maxLen) : null;
}

router.post('/register', async (req, res, next) => {
  try {
    const fullName = typeof req.body.fullName === 'string' ? req.body.fullName.trim() : '';
    const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body.password === 'string' ? req.body.password : '';
    const role = req.body.role;
    const specialty = typeof req.body.specialty === 'string' ? req.body.specialty.trim() : '';

    if (!fullName || fullName.length > 100) {
      throw new HttpError(400, 'Please enter your full name (max 100 characters).');
    }
    if (!email || email.length > 160 || !EMAIL_REGEX.test(email)) {
      throw new HttpError(400, 'Please enter a valid email address.');
    }
    if (password.length < 8 || password.length > 72) {
      throw new HttpError(400, 'Password must be between 8 and 72 characters.');
    }
    if (!Object.values(ROLES).includes(role)) {
      throw new HttpError(400, 'Please select a valid account type.');
    }
    if (role === ROLES.DOCTOR && (!specialty || specialty.length > 120)) {
      throw new HttpError(400, 'Please enter your medical specialty.');
    }

    const existing = await Account.findOne({ email });
    if (existing) {
      throw new HttpError(409, 'An account with this email already exists.');
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const isDoctor = role === ROLES.DOCTOR;

    const account = await Account.create({
      fullName,
      email,
      passwordHash,
      role,
      specialty: isDoctor ? specialty : null,
      degree: isDoctor ? cleanOptionalText(req.body.degree, 160) : null,
      clinic: isDoctor ? cleanOptionalText(req.body.clinic, 160) : null,
      phone: cleanOptionalText(req.body.phone, 30),
      address: isDoctor ? cleanOptionalText(req.body.address, 250) : null,
    });

    return res.status(201).json({
      message: 'Account created successfully.',
      account: account.toJSON(),
    });
  } catch (err) {
    return next(err);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body.password === 'string' ? req.body.password : '';

    if (!email || !password) {
      throw new HttpError(400, 'Email and password are required.');
    }

    const account = await Account.findOne({ email }).select('+passwordHash');
    if (!account) {
      throw new HttpError(401, 'Email or password was not recognized.');
    }

    const valid = await bcrypt.compare(password, account.passwordHash);
    if (!valid) {
      throw new HttpError(401, 'Email or password was not recognized.');
    }

    const token = signToken(account);
    setAuthCookie(res, token);

    return res.json({
      token,
      account: account.toJSON(),
    });
  } catch (err) {
    return next(err);
  }
});

router.post('/logout', (_req, res) => {
  clearAuthCookie(res);
  return res.json({ message: 'Signed out.' });
});

router.get('/me', requireAuth, (req, res) => {
  return res.json({ account: req.account.toJSON() });
});

export default router;
