import express from 'express';
import { db } from '../db.js';
import { requireAuth, requireAdmin, optionalAuth, recordAuditLog } from '../auth.js';
import { broadcastAnnouncement, sendNotificationToUser } from '../socket.js';

const router = express.Router();

function formatAnnouncement(row) {
  if (!row) return null;
  return {
    id: row.id,
    title: row.title,
    content: row.content,
    category: row.category,
    priority: row.priority,
    issuedBy: row.issued_by,
    issuedById: row.issued_by_id,
    targetAudience: row.target_audience,
    pinned: Boolean(row.pinned),
    date: row.date,
    attachments: JSON.parse(row.attachments || '[]'),
    createdAt: row.created_at
  };
}

// GET all announcements
router.get('/', optionalAuth, (req, res) => {
  const rows = db.prepare('SELECT * FROM announcements ORDER BY pinned DESC, created_at DESC').all();
  res.json({ announcements: rows.map(formatAnnouncement) });
});

// POST: Authorized administrators publish an announcement
router.post('/', requireAuth, requireAdmin, (req, res) => {
  const {
    title,
    content,
    category = 'Academic',
    priority = 'Important',
    targetAudience = 'All',
    pinned = false,
    attachments = []
  } = req.body;

  if (!title || !content) {
    return res.status(400).json({ error: 'Title and content are required' });
  }

  const id = `a_${Date.now()}`;
  const now = new Date().toISOString();
  const dateFormatted = new Date().toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  });

  const issuedBy = req.user.name;
  const issuedById = req.user.id;

  db.prepare(`
    INSERT INTO announcements (id, title, content, category, priority, issued_by, issued_by_id, target_audience, pinned, date, attachments, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    title.trim(),
    content.trim(),
    category,
    priority,
    issuedBy,
    issuedById,
    targetAudience,
    pinned ? 1 : 0,
    dateFormatted,
    JSON.stringify(attachments),
    now
  );

  const createdRow = db.prepare('SELECT * FROM announcements WHERE id = ?').get(id);
  const formattedAnnouncement = formatAnnouncement(createdRow);

  // Deliver real-time announcement without requiring full page reload
  broadcastAnnouncement(formattedAnnouncement);

  // Target notifications
  let targetUsers = [];
  if (targetAudience === 'All') {
    targetUsers = db.prepare('SELECT id FROM users').all();
  } else if (targetAudience === 'Hostellers') {
    targetUsers = db.prepare("SELECT id FROM users WHERE student_type = 'Hosteller'").all();
  } else if (targetAudience === 'Day Scholars') {
    targetUsers = db.prepare("SELECT id FROM users WHERE student_type = 'Day Scholar'").all();
  } else {
    targetUsers = db.prepare('SELECT id FROM users WHERE hostel_block = ?').all(targetAudience);
  }

  const insertNotifStmt = db.prepare(`
    INSERT INTO notifications (id, user_id, title, message, icon, link, read, created_at)
    VALUES (?, ?, ?, ?, ?, ?, 0, ?)
  `);

  for (const user of targetUsers) {
    const notifId = `notif_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const notifData = {
      id: notifId,
      userId: user.id,
      title: `Campus Announcement: ${title}`,
      message: `${priority} • ${category} notice from ${issuedBy}`,
      icon: priority === 'Urgent' ? 'Megaphone' : 'Bell',
      link: '/announcements',
      read: false,
      time: 'Just now'
    };

    insertNotifStmt.run(notifId, user.id, notifData.title, notifData.message, notifData.icon, notifData.link, now);
    sendNotificationToUser(user.id, notifData);
  }

  recordAuditLog('CREATE_ANNOUNCEMENT', req.user, 'announcement', id, { title, priority, targetAudience });

  res.status(201).json({ success: true, announcement: formattedAnnouncement });
});

// PUT: Edit announcement
router.put('/:id', requireAuth, requireAdmin, (req, res) => {
  const { id } = req.params;
  const { title, content, category, priority, targetAudience, pinned, attachments } = req.body;

  const existing = db.prepare('SELECT * FROM announcements WHERE id = ?').get(id);
  if (!existing) {
    return res.status(404).json({ error: 'Announcement not found' });
  }

  db.prepare(`
    UPDATE announcements SET
      title = COALESCE(?, title),
      content = COALESCE(?, content),
      category = COALESCE(?, category),
      priority = COALESCE(?, priority),
      target_audience = COALESCE(?, target_audience),
      pinned = COALESCE(?, pinned),
      attachments = COALESCE(?, attachments)
    WHERE id = ?
  `).run(
    title,
    content,
    category,
    priority,
    targetAudience,
    pinned !== undefined ? (pinned ? 1 : 0) : null,
    attachments ? JSON.stringify(attachments) : null,
    id
  );

  const updatedRow = db.prepare('SELECT * FROM announcements WHERE id = ?').get(id);
  const formatted = formatAnnouncement(updatedRow);

  recordAuditLog('UPDATE_ANNOUNCEMENT', req.user, 'announcement', id, { title });
  res.json({ success: true, announcement: formatted });
});

// DELETE: Delete announcement
router.delete('/:id', requireAuth, requireAdmin, (req, res) => {
  const { id } = req.params;
  const existing = db.prepare('SELECT * FROM announcements WHERE id = ?').get(id);
  if (!existing) {
    return res.status(404).json({ error: 'Announcement not found' });
  }

  db.prepare('DELETE FROM announcements WHERE id = ?').run(id);
  recordAuditLog('DELETE_ANNOUNCEMENT', req.user, 'announcement', id, { title: existing.title });

  res.json({ success: true, id });
});

export default router;
