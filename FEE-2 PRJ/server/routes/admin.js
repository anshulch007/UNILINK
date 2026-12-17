import express from 'express';
import { db } from '../db.js';
import { requireAuth, requireAdmin, recordAuditLog } from '../auth.js';

const router = express.Router();

// GET all users (Admin view)
router.get('/users', requireAuth, requireAdmin, (req, res) => {
  const users = db.prepare(`
    SELECT id, name, email, role, student_type, branch, semester, roll_number, hostel_block, room_number, phone, created_at
    FROM users
    ORDER BY created_at ASC
  `).all();
  res.json({ users });
});

// PUT update user role (Strictly Admin only)
router.put('/users/:id/role', requireAuth, requireAdmin, (req, res) => {
  const { id } = req.params;
  const { role, hostelBlock } = req.body;

  if (!['student', 'warden', 'admin'].includes(role)) {
    return res.status(400).json({ error: 'Invalid role specified. Must be student, warden, or admin.' });
  }

  const target = db.prepare('SELECT id, name, role FROM users WHERE id = ?').get(id);
  if (!target) return res.status(404).json({ error: 'User not found' });

  // Prevent admin from accidentally demoting themselves if they are the only admin
  if (target.id === req.user.id && role !== 'admin') {
    const adminCount = db.prepare("SELECT COUNT(*) as count FROM users WHERE role = 'admin'").get().count;
    if (adminCount <= 1) {
      return res.status(400).json({ error: 'Cannot remove the last administrator from the system.' });
    }
  }

  const now = new Date().toISOString();
  db.prepare(`
    UPDATE users SET
      role = ?,
      hostel_block = COALESCE(?, hostel_block),
      updated_at = ?
    WHERE id = ?
  `).run(role, hostelBlock, now, id);

  recordAuditLog('CHANGE_USER_ROLE', req.user, 'user', id, { previousRole: target.role, newRole: role, userName: target.name });

  res.json({ success: true, userId: id, newRole: role });
});

// GET reported content (posts, lost & found items)
router.get('/reported', requireAuth, requireAdmin, (req, res) => {
  const reportedPosts = db.prepare(`
    SELECT id, author_id, author_name, content, category, report_reason, created_at
    FROM posts
    WHERE reported = 1
    ORDER BY created_at DESC
  `).all();

  const reportedLF = db.prepare(`
    SELECT id, user_id, contact_name, title, description, category, location, created_at
    FROM lost_found
    WHERE reported = 1
    ORDER BY created_at DESC
  `).all();

  res.json({
    reportedPosts,
    reportedLostFound: reportedLF
  });
});

// POST dismiss report or remove content
router.post('/content/dismiss-report', requireAuth, requireAdmin, (req, res) => {
  const { type, id } = req.body;
  if (type === 'post') {
    db.prepare('UPDATE posts SET reported = 0, report_reason = NULL WHERE id = ?').run(id);
  } else if (type === 'lost_found') {
    db.prepare('UPDATE lost_found SET reported = 0 WHERE id = ?').run(id);
  }
  recordAuditLog('DISMISS_REPORT', req.user, type, id, {});
  res.json({ success: true, id });
});

router.delete('/content/:type/:id', requireAuth, requireAdmin, (req, res) => {
  const { type, id } = req.params;
  const { reason = 'Violation of campus community guidelines' } = req.body || {};

  if (type === 'post') {
    const p = db.prepare('SELECT author_name, content FROM posts WHERE id = ?').get(id);
    db.prepare('DELETE FROM posts WHERE id = ?').run(id);
    recordAuditLog('ADMIN_REMOVE_POST', req.user, 'post', id, { author: p?.author_name, reason });
  } else if (type === 'lost_found') {
    const lf = db.prepare('SELECT title FROM lost_found WHERE id = ?').get(id);
    db.prepare('DELETE FROM lost_found WHERE id = ?').run(id);
    recordAuditLog('ADMIN_REMOVE_LOST_FOUND', req.user, 'lost_found', id, { title: lf?.title, reason });
  } else {
    return res.status(400).json({ error: 'Unknown content type' });
  }

  res.json({ success: true, type, id });
});

// GET moderation audit logs
router.get('/audit-logs', requireAuth, requireAdmin, (req, res) => {
  const logs = db.prepare('SELECT * FROM audit_logs ORDER BY timestamp DESC LIMIT 50').all();
  res.json({ logs });
});

// GET system overview statistics
router.get('/stats', requireAuth, requireAdmin, (req, res) => {
  const usersCount = db.prepare('SELECT COUNT(*) as count FROM users').get().count;
  const hostellersCount = db.prepare("SELECT COUNT(*) as count FROM users WHERE student_type = 'Hosteller'").get().count;
  const postsCount = db.prepare('SELECT COUNT(*) as count FROM posts').get().count;
  const communitiesCount = db.prepare('SELECT COUNT(*) as count FROM communities').get().count;
  const eventsCount = db.prepare('SELECT COUNT(*) as count FROM events').get().count;
  const noticesCount = db.prepare('SELECT COUNT(*) as count FROM hostel_notices').get().count;
  const reportedCount = db.prepare('SELECT (SELECT COUNT(*) FROM posts WHERE reported = 1) + (SELECT COUNT(*) FROM lost_found WHERE reported = 1) as count').get().count;

  res.json({
    stats: {
      usersCount,
      hostellersCount,
      postsCount,
      communitiesCount,
      eventsCount,
      noticesCount,
      reportedCount
    }
  });
});

export default router;
