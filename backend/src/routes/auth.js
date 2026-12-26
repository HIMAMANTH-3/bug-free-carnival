import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { v4 as uuid } from 'uuid';
import { readDb, writeDb } from '../utils/store.js';

const router = Router();
const secret = () => process.env.JWT_SECRET || 'development_secret_change_me';
const publicUser = ({ id, name, email, role }) => ({ id, name, email, role });

router.post('/register', async (req, res) => {
  const { name, email, password } = req.body || {};
  if (!name?.trim() || !email?.trim() || !password || password.length < 6)
    return res.status(400).json({ message: 'Enter your name, email and a password of at least 6 characters.' });
  const db = await readDb();
  if (db.users.some(u => u.email.toLowerCase() === email.toLowerCase()))
    return res.status(409).json({ message: 'An account with this email already exists.' });
  const user = { id: uuid(), name: name.trim(), email: email.trim().toLowerCase(), password: await bcrypt.hash(password, 10), role: 'customer' };
  db.users.push(user); await writeDb(db);
  const token = jwt.sign(publicUser(user), secret(), { expiresIn: '7d' });
  res.status(201).json({ token, user: publicUser(user) });
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body || {};
  const db = await readDb();
  const user = db.users.find(u => u.email === String(email || '').toLowerCase());
  if (!user || !(await bcrypt.compare(password || '', user.password)))
    return res.status(401).json({ message: 'Incorrect email or password.' });
  const token = jwt.sign(publicUser(user), secret(), { expiresIn: '7d' });
  res.json({ token, user: publicUser(user) });
});

export default router;
