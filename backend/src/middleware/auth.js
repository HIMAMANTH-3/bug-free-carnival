import jwt from 'jsonwebtoken';
import { getJwtSecret } from '../utils/jwt.js';

export function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  if (!token) return res.status(401).json({ message: 'Please sign in.' });
  const jwtSecret = getJwtSecret();
  if (!jwtSecret) {
    console.error('JWT_SECRET is missing or still has its example value.');
    return res.status(500).json({ message: 'Authentication is not configured on the server.' });
  }
  try {
    req.user = jwt.verify(token, jwtSecret);
    next();
  } catch {
    return res.status(401).json({ message: 'Session expired. Please sign in again.' });
  }
}
export function requireAdmin(req, res, next) {
  if (req.user?.role !== 'admin') return res.status(403).json({ message: 'Admin access required.' });
  next();
}
