import jwt from 'jsonwebtoken';
import { Account } from '../models/Account.js';

export const AUTH_COOKIE_NAME = 'doc_token';

/**
 * Returns the signing secret from environment or a safe local dev fallback.
 */
export function getJwtSecret() {
  if (process.env.JWT_SECRET) {
    return process.env.JWT_SECRET;
  }
  if (process.env.NODE_ENV === 'production') {
    throw new Error('JWT_SECRET must be configured in production.');
  }
  return 'doctoronclick-dev-secret-change-me';
}

export function signToken(account) {
  return jwt.sign(
    { sub: account._id.toString(), role: account.role, email: account.email },
    getJwtSecret(),
    { expiresIn: '7d' }
  );
}

export function setAuthCookie(res, token) {
  res.cookie(AUTH_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
}

export function clearAuthCookie(res) {
  res.clearCookie(AUTH_COOKIE_NAME, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
  });
}

/**
 * Extracts and verifies the JWT from cookie or Authorization Bearer header.
 */
export async function requireAuth(req, res, next) {
  try {
    const bearer = req.headers.authorization;
    const headerToken = bearer?.startsWith('Bearer ') ? bearer.slice(7).trim() : null;
    const token = req.cookies?.[AUTH_COOKIE_NAME] || headerToken;

    if (!token) {
      return res.status(401).json({ error: 'Authentication required.' });
    }

    const payload = jwt.verify(token, getJwtSecret());
    const account = await Account.findById(payload.sub);
    if (!account) {
      return res.status(401).json({ error: 'Account no longer exists.' });
    }

    req.account = account;
    return next();
  } catch {
    return res.status(401).json({ error: 'Invalid or expired session.' });
  }
}

export function requireRole(role) {
  return (req, res, next) => {
    if (!req.account || req.account.role !== role) {
      return res.status(403).json({ error: `Only ${role.toLowerCase()} accounts can perform this action.` });
    }
    return next();
  };
}
