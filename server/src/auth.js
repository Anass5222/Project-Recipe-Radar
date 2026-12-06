import jwt from 'jsonwebtoken';
import { pool } from './db.js';

const COOKIE_NAME = 'rr_session';
const COOKIE_MAX_AGE = 7 * 24 * 60 * 60 * 1000;

export function publicUser(row) {
  return { id: row.id, name: row.name, email: row.email, role: row.role };
}

export function setSessionCookie(res, userId) {
  const secret = process.env.JWT_SECRET;
  const token = jwt.sign({}, secret, { subject: userId, expiresIn: '7d' });
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.COOKIE_SECURE === 'true',
    sameSite: 'lax',
    path: '/',
    maxAge: COOKIE_MAX_AGE,
  });
}

export function clearSessionCookie(res) {
  res.clearCookie(COOKIE_NAME, {
    httpOnly: true,
    secure: process.env.COOKIE_SECURE === 'true',
    sameSite: 'lax',
    path: '/',
  });
}

export async function requireAuth(req, res, next) {
  try {
    const token = req.cookies?.[COOKIE_NAME];
    if (!token) return res.status(401).json({ code: 'UNAUTHENTICATED', message: 'Authentication required.' });
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const result = await pool.query(
      'SELECT id, name, email, role, is_active FROM users WHERE id = $1',
      [decoded.sub],
    );
    const user = result.rows[0];
    if (!user || !user.is_active) {
      clearSessionCookie(res);
      return res.status(401).json({ code: 'UNAUTHENTICATED', message: 'Authentication required.' });
    }
    req.user = publicUser(user);
    next();
  } catch {
    clearSessionCookie(res);
    return res.status(401).json({ code: 'UNAUTHENTICATED', message: 'Authentication required.' });
  }
}

export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ code: 'FORBIDDEN', message: 'You do not have permission to do this.' });
    }
    next();
  };
}
