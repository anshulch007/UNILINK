import express from 'express';
import bcrypt from 'bcryptjs';
import { db } from '../db.js';
import { generateToken, requireAuth } from '../auth.js';

const router = express.Router();

function formatUser(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    studentType: row.student_type,
    branch: row.branch,
    semester: row.semester,
    rollNumber: row.roll_number,
    hostelBlock: row.hostel_block,
    roomNumber: row.room_number,
    commuteRoute: row.commute_route,
    phone: row.phone,
    bio: row.bio,
    avatar: row.avatar,
    badges: JSON.parse(row.badges || '[]'),
    joinedCommunities: db.prepare('SELECT community_id FROM community_members WHERE user_id = ?').all(row.id).map(r => r.community_id),
    joinedGroups: db.prepare('SELECT group_id FROM group_members WHERE user_id = ?').all(row.id).map(r => r.group_id)
  };
}

// Login
router.post('/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  const user = db.prepare('SELECT * FROM users WHERE LOWER(email) = LOWER(?)').get(email.trim());
  if (!user) {
    return res.status(401).json({ error: 'No UniLink account was found for that email.' });
  }

  const isValid = bcrypt.compareSync(password, user.password_hash);
  if (!isValid) {
    return res.status(401).json({ error: 'Incorrect password. Please try again.' });
  }

  const formatted = formatUser(user);
  const token = generateToken(user);

  res.json({ success: true, user: formatted, token });
});

// Register (Strictly creates 'student' role to prevent privilege escalation)
router.post('/register', (req, res) => {
  const {
    name, email, password, branch, semester, studentType,
    hostelBlock, roomNumber, commuteRoute, phone, bio
  } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Name, email, and password are required' });
  }

  if (password.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters' });
  }

  const existing = db.prepare('SELECT id FROM users WHERE LOWER(email) = LOWER(?)').get(email.trim());
  if (existing) {
    return res.status(400).json({ error: 'An account with this email already exists. Please sign in instead.' });
  }

  const id = `u_${Date.now()}`;
  const now = new Date().toISOString();
  const passwordHash = bcrypt.hashSync(password, 10);
  const avatar = `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(name.trim())}`;
  const rollNumber = `26BCS${Math.floor(100 + Math.random() * 900)}`;
  const badges = JSON.stringify(['New Explorer']);

  // Security: Role is forced to 'student' regardless of client input
  db.prepare(`
    INSERT INTO users (id, name, email, password_hash, role, student_type, branch, semester, roll_number, hostel_block, room_number, commute_route, phone, bio, avatar, badges, created_at, updated_at)
    VALUES (?, ?, ?, ?, 'student', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    name.trim(),
    email.trim().toLowerCase(),
    passwordHash,
    studentType || 'Day Scholar',
    branch || 'Computer Science & Engineering',
    semester || '1st Semester (1st Year)',
    rollNumber,
    studentType === 'Hosteller' ? (hostelBlock || 'Hostel Block A') : null,
    studentType === 'Hosteller' ? (roomNumber || '101') : null,
    studentType === 'Day Scholar' ? (commuteRoute || 'City Bus') : null,
    phone || '',
    bio || 'New student at university. Excited to connect!',
    avatar,
    badges,
    now,
    now
  );

  // Default join community c1 and group g1
  try {
    db.prepare('INSERT INTO community_members (community_id, user_id, joined_at) VALUES (?, ?, ?)').run('c1', id, now);
    db.prepare('INSERT INTO group_members (group_id, user_id, joined_at) VALUES (?, ?, ?)').run('g1', id, now);
  } catch (e) {
    // ignore
  }

  const createdUser = db.prepare('SELECT * FROM users WHERE id = ?').get(id);
  const formatted = formatUser(createdUser);
  const token = generateToken(createdUser);

  res.status(201).json({ success: true, user: formatted, token });
});

// Get current authenticated user
router.get('/me', requireAuth, (req, res) => {
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json({ user: formatUser(user) });
});

// Update profile
router.put('/profile', requireAuth, (req, res) => {
  const { bio, phone, branch, semester, roomNumber, commuteRoute, name, avatar } = req.body;
  const now = new Date().toISOString();

  db.prepare(`
    UPDATE users SET
      bio = COALESCE(?, bio),
      phone = COALESCE(?, phone),
      branch = COALESCE(?, branch),
      semester = COALESCE(?, semester),
      room_number = COALESCE(?, room_number),
      commute_route = COALESCE(?, commute_route),
      name = COALESCE(?, name),
      avatar = COALESCE(?, avatar),
      updated_at = ?
    WHERE id = ?
  `).run(bio, phone, branch, semester, roomNumber, commuteRoute, name, avatar, now, req.user.id);

  const updated = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
  res.json({ success: true, user: formatUser(updated) });
});

// Toggle student type (Hosteller <-> Day Scholar)
router.post('/toggle-student-type', requireAuth, (req, res) => {
  const current = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
  if (!current) return res.status(404).json({ error: 'User not found' });

  const isHosteller = current.student_type === 'Hosteller';
  const newType = isHosteller ? 'Day Scholar' : 'Hosteller';
  const newBlock = isHosteller ? null : (current.hostel_block || 'Hostel Block B');
  const newRoom = isHosteller ? null : (current.room_number || '304');
  const newCommute = isHosteller ? (current.commute_route || 'University Bus Route #4') : null;
  const now = new Date().toISOString();

  db.prepare(`
    UPDATE users SET
      student_type = ?,
      hostel_block = ?,
      room_number = ?,
      commute_route = ?,
      updated_at = ?
    WHERE id = ?
  `).run(newType, newBlock, newRoom, newCommute, now, req.user.id);

  const updated = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
  res.json({ success: true, user: formatUser(updated) });
});

// Get all users (sanitized for frontend demo-switch & profile cards)
router.get('/users', (req, res) => {
  const rows = db.prepare('SELECT * FROM users ORDER BY created_at ASC').all();
  const users = rows.map(formatUser);
  res.json({ users });
});

// Switch Demo User
router.post('/switch-demo', (req, res) => {
  const { userId } = req.body;
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
  if (!user) return res.status(404).json({ error: 'User not found' });

  const formatted = formatUser(user);
  const token = generateToken(user);
  res.json({ success: true, user: formatted, token });
});

export default router;
