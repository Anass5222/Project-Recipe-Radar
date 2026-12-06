import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { pool } from './db.js';
import { clearSessionCookie, publicUser, requireAuth, requireRole, setSessionCookie } from './auth.js';

const router = Router();
const registerSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(255),
  password: z.string().min(8).max(72),
});
const loginSchema = z.object({
  email: z.string().trim().email().max(255),
  password: z.string().min(1).max(72),
});
const createUserSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(255),
  password: z.string().min(8).max(72),
  role: z.enum(['USER', 'MANAGER', 'ADMIN']),
});

router.post('/auth/register', async (req, res, next) => {
  try {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ code: 'VALIDATION_ERROR', message: 'Please check the name, email and password (8 characters minimum).' });
    const { name, email, password } = parsed.data;
    const normalizedEmail = email.toLowerCase();
    const existing = await pool.query('SELECT id FROM users WHERE email = $1', [normalizedEmail]);
    if (existing.rowCount) return res.status(409).json({ code: 'EMAIL_EXISTS', message: 'This email address already exists.' });
    const passwordHash = await bcrypt.hash(password, 12);
    const result = await pool.query(
      `INSERT INTO users (name, email, password_hash, role)
       VALUES ($1, $2, $3, 'USER')
       RETURNING id, name, email, role`,
      [name, normalizedEmail, passwordHash],
    );
    const user = publicUser(result.rows[0]);
    setSessionCookie(res, user.id);
    return res.status(201).json({ message: 'Registration successful.', user });
  } catch (error) { next(error); }
});

router.post('/auth/login', async (req, res, next) => {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) return res.status(401).json({ code: 'INVALID_CREDENTIALS', message: 'Incorrect email or password.' });
    const email = parsed.data.email.toLowerCase();
    const result = await pool.query(
      'SELECT id, name, email, password_hash, role, is_active FROM users WHERE email = $1',
      [email],
    );
    const userRow = result.rows[0];
    const valid = userRow && userRow.is_active && await bcrypt.compare(parsed.data.password, userRow.password_hash);
    if (!valid) return res.status(401).json({ code: 'INVALID_CREDENTIALS', message: 'Incorrect email or password.' });
    const user = publicUser(userRow);
    setSessionCookie(res, user.id);
    return res.json({ message: 'Login successful.', user });
  } catch (error) { next(error); }
});

router.get('/auth/me', requireAuth, (req, res) => res.json({ user: req.user }));
router.post('/auth/logout', (_req, res) => {
  clearSessionCookie(res);
  return res.json({ message: 'Logged out successfully.' });
});

router.get('/admin/users', requireAuth, requireRole('ADMIN'), async (_req, res, next) => {
  try {
    const result = await pool.query(
      'SELECT id, name, email, role, is_active, created_at FROM users ORDER BY created_at DESC',
    );
    res.json({ users: result.rows });
  } catch (error) { next(error); }
});

router.post('/admin/users', requireAuth, requireRole('ADMIN'), async (req, res, next) => {
  try {
    const parsed = createUserSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ code: 'VALIDATION_ERROR', message: 'Enter a valid name, email, password (8 characters minimum) and role.' });
    const { name, email, password, role } = parsed.data;
    const normalizedEmail = email.toLowerCase();
    const existing = await pool.query('SELECT id FROM users WHERE email = $1', [normalizedEmail]);
    if (existing.rowCount) return res.status(409).json({ code: 'EMAIL_EXISTS', message: 'This email address already exists.' });
    const passwordHash = await bcrypt.hash(password, 12);
    const result = await pool.query(
      `INSERT INTO users (name, email, password_hash, role)
       VALUES ($1, $2, $3, $4)
       RETURNING id, name, email, role, is_active, created_at`,
      [name, normalizedEmail, passwordHash, role],
    );
    return res.status(201).json({ message: 'Account created successfully.', user: result.rows[0] });
  } catch (error) { next(error); }
});

export default router;
