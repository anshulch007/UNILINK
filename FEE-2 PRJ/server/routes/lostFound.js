import express from 'express';
import { db } from '../db.js';
import { requireAuth, optionalAuth, recordAuditLog } from '../auth.js';
import { broadcastLostFoundUpdate } from '../socket.js';

const router = express.Router();

function formatLF(row) {
  if (!row) return null;
  return {
    id: row.id,
    type: row.type,
    title: row.title,
    category: row.category,
    location: row.location,
    date: row.date,
    contactName: row.contact_name,
    contactPhone: row.contact_phone,
    image: row.image,
    description: row.description,
    status: row.status,
    userId: row.user_id,
    reported: Boolean(row.reported),
    createdAt: row.created_at
  };
}

// GET all lost & found items
router.get('/', optionalAuth, (req, res) => {
  const rows = db.prepare('SELECT * FROM lost_found ORDER BY created_at DESC').all();
  res.json({ lostFound: rows.map(formatLF) });
});

// POST report item
router.post('/', requireAuth, (req, res) => {
  const { type = 'Lost', title, category = 'General', location, description, image } = req.body;

  if (!title || !location) {
    return res.status(400).json({ error: 'Title and location are required' });
  }

  const id = `lf_${Date.now()}`;
  const now = new Date().toISOString();
  const dateFormatted = new Date().toISOString().split('T')[0];
  const defaultImage = image || (type === 'Lost'
    ? 'https://images.unsplash.com/photo-1584438784894-089d6a62b8fa?w=500&auto=format&fit=crop&q=80'
    : 'https://images.unsplash.com/photo-1582139329536-e7284fece509?w=500&auto=format&fit=crop&q=80');

  db.prepare(`
    INSERT INTO lost_found (id, type, title, category, location, date, contact_name, contact_phone, image, description, status, user_id, reported, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Open', ?, 0, ?)
  `).run(
    id,
    type,
    title.trim(),
    category,
    location.trim(),
    dateFormatted,
    req.user.name,
    req.user.phone || '+91 99999 88888',
    defaultImage,
    description || '',
    req.user.id,
    now
  );

  const created = db.prepare('SELECT * FROM lost_found WHERE id = ?').get(id);
  const formatted = formatLF(created);

  broadcastLostFoundUpdate(formatted);
  recordAuditLog('CREATE_LOST_FOUND', req.user, 'lost_found', id, { title, type });

  res.status(201).json({ success: true, item: formatted });
});

// PUT update status (Mark recovered/resolved)
router.put('/:id/status', requireAuth, (req, res) => {
  const { id } = req.params;
  const { status = 'Resolved' } = req.body;

  const existing = db.prepare('SELECT * FROM lost_found WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Listing not found' });

  // Only the creator or admin can update status
  if (req.user.role !== 'admin' && existing.user_id !== req.user.id) {
    return res.status(403).json({ error: 'You are not authorized to update this listing' });
  }

  db.prepare('UPDATE lost_found SET status = ? WHERE id = ?').run(status, id);

  const updated = db.prepare('SELECT * FROM lost_found WHERE id = ?').get(id);
  const formatted = formatLF(updated);

  broadcastLostFoundUpdate(formatted);
  recordAuditLog('UPDATE_LOST_FOUND_STATUS', req.user, 'lost_found', id, { status });

  res.json({ success: true, item: formatted });
});

// Report item listing to moderators
router.post('/:id/report', requireAuth, (req, res) => {
  const { id } = req.params;
  db.prepare('UPDATE lost_found SET reported = 1 WHERE id = ?').run(id);
  recordAuditLog('REPORT_LOST_FOUND', req.user, 'lost_found', id, { reporter: req.user.name });
  res.json({ success: true, message: 'Listing reported to moderators' });
});

// DELETE listing
router.delete('/:id', requireAuth, (req, res) => {
  const { id } = req.params;
  const existing = db.prepare('SELECT * FROM lost_found WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Listing not found' });

  if (req.user.role !== 'admin' && existing.user_id !== req.user.id) {
    return res.status(403).json({ error: 'You are not authorized to delete this listing' });
  }

  db.prepare('DELETE FROM lost_found WHERE id = ?').run(id);
  recordAuditLog('DELETE_LOST_FOUND', req.user, 'lost_found', id, { title: existing.title });

  res.json({ success: true, id });
});

export default router;
