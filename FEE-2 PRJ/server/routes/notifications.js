import express from 'express';
import { db } from '../db.js';
import { requireAuth } from '../auth.js';

const router = express.Router();

function formatNotif(row) {
  if (!row) return null;
  return {
    id: row.id,
    title: row.title,
    message: row.message,
    icon: row.icon || 'Bell',
    link: row.link || '/',
    read: Boolean(row.read),
    time: 'Just now',
    createdAt: row.created_at
  };
}

// GET all notifications for the authenticated user
router.get('/', requireAuth, (req, res) => {
  const rows = db.prepare('SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC').all(req.user.id);
  res.json({ notifications: rows.map(formatNotif) });
});

// Mark single notification as read
router.put('/:id/read', requireAuth, (req, res) => {
  const { id } = req.params;
  db.prepare('UPDATE notifications SET read = 1 WHERE id = ? AND user_id = ?').run(id, req.user.id);
  res.json({ success: true, id });
});

// Mark all notifications as read
router.put('/read-all', requireAuth, (req, res) => {
  db.prepare('UPDATE notifications SET read = 1 WHERE user_id = ?').run(req.user.id);
  res.json({ success: true });
});

export default router;
