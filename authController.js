import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import pool from '../config/db.js';
import { AppError } from '../utils/errors.js';

export async function login(req, res) {
  const { email, password } = req.body;
  if (!email || !password) throw new AppError('Email and password are required.');
  const [rows] = await pool.query('SELECT id,name,email,password_hash,role FROM admins WHERE email=?', [email.toLowerCase().trim()]);
  const admin = rows[0];
  if (!admin || !(await bcrypt.compare(password, admin.password_hash))) throw new AppError('Invalid email or password.', 401);
  const token = jwt.sign({ id: admin.id, email: admin.email, role: admin.role }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '8h' });
  res.json({ token, admin: { id: admin.id, name: admin.name, email: admin.email, role: admin.role } });
}
export async function me(req, res) {
  const [rows] = await pool.query('SELECT id,name,email,role,created_at FROM admins WHERE id=?', [req.admin.id]);
  if (!rows[0]) throw new AppError('Admin account not found.', 404);
  res.json(rows[0]);
}
export async function changePassword(req, res) {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword || newPassword.length < 10) throw new AppError('Provide the current password and a new password of at least 10 characters.');
  const [rows] = await pool.query('SELECT password_hash FROM admins WHERE id=?', [req.admin.id]);
  if (!rows[0] || !(await bcrypt.compare(currentPassword, rows[0].password_hash))) throw new AppError('Current password is incorrect.', 400);
  const hash = await bcrypt.hash(newPassword, 12);
  await pool.query('UPDATE admins SET password_hash=? WHERE id=?', [hash, req.admin.id]);
  res.json({ message: 'Password updated. Please sign in again.' });
}
