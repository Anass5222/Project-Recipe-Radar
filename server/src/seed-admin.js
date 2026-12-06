import bcrypt from 'bcryptjs';
import { pool, initializeDatabase } from './db.js';

try {
  await initializeDatabase();
  const name = process.env.ADMIN_NAME || 'RecipeRadar Administrator';
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password || password.length < 12) {
    throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD (at least 12 characters) in server/.env before seeding.');
  }
  const hash = await bcrypt.hash(password, 12);
  await pool.query(
    `INSERT INTO users (name, email, password_hash, role)
     VALUES ($1, $2, $3, 'ADMIN')
     ON CONFLICT (email) DO UPDATE SET
       name = EXCLUDED.name,
       password_hash = EXCLUDED.password_hash,
       role = 'ADMIN',
       is_active = TRUE,
       updated_at = NOW()`,
    [name, email, hash],
  );
  console.log(`Admin account is ready: ${email}`);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
