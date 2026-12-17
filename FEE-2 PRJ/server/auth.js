import jwt from 'jsonwebtoken';
import { db } from './db.js';

export const JWT_SECRET = process.env.JWT_SECRET || 'unilink_campus_jwt_secret_key_2026';

export function generateToken(user) {
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      studentType: user.student_type,
      hostelBlock: user.hostel_block
    },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
}

export function verifyToken(token) {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (err) {
    return null;
  }
}

export function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  const token = authHeader.split(' ')[1];
  const payload = verifyToken(token);
  if (!payload) {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }

  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(payload.id);
  if (!user) {
    return res.status(401).json({ error: 'User no longer exists' });
  }

  req.user = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    studentType: user.student_type,
    branch: user.branch,
    semester: user.semester,
    rollNumber: user.roll_number,
    hostelBlock: user.hostel_block,
    roomNumber: user.room_number,
    commuteRoute: user.commute_route,
    phone: user.phone,
    bio: user.bio,
    avatar: user.avatar,
    badges: JSON.parse(user.badges || '[]')
  };

  next();
}

export function optionalAuth(req, res, next) {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.split(' ')[1];
    const payload = verifyToken(token);
    if (payload) {
      const user = db.prepare('SELECT * FROM users WHERE id = ?').get(payload.id);
      if (user) {
        req.user = {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          studentType: user.student_type,
          branch: user.branch,
          semester: user.semester,
          rollNumber: user.roll_number,
          hostelBlock: user.hostel_block,
          roomNumber: user.room_number,
          commuteRoute: user.commute_route,
          phone: user.phone,
          bio: user.bio,
          avatar: user.avatar,
          badges: JSON.parse(user.badges || '[]')
        };
      }
    }
  }
  next();
}

export function requireWarden(req, res, next) {
  if (!req.user || (req.user.role !== 'warden' && req.user.role !== 'admin')) {
    return res.status(403).json({ error: 'Warden or Administrator authorization required' });
  }
  next();
}

export function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Administrator authorization required' });
  }
  next();
}

export function recordAuditLog(action, user, targetType, targetId, details) {
  try {
    const id = `audit_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const now = new Date().toISOString();
    db.prepare(`
      INSERT INTO audit_logs (id, action, performed_by, performed_by_id, target_type, target_id, details, timestamp)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(id, action, user.name || 'System', user.id || 'system', targetType, targetId, typeof details === 'object' ? JSON.stringify(details) : String(details), now);
  } catch (err) {
    console.error('Failed to write audit log:', err);
  }
}
