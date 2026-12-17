import express from 'express';
import { db } from '../db.js';
import { requireAuth, optionalAuth } from '../auth.js';

const router = express.Router();

function formatSuggestion(row, currentUserId = null) {
  if (!row) return null;
  const upvotes = db.prepare('SELECT user_id FROM suggestion_upvotes WHERE suggestion_id = ?').all(row.id).map(r => r.user_id);

  return {
    id: row.id,
    title: row.title,
    category: row.category,
    content: row.content,
    author: row.author,
    date: row.date,
    status: row.status,
    adminNote: row.admin_note,
    upvotes: upvotes.length,
    upvotedBy: upvotes,
    isUpvoted: currentUserId ? upvotes.includes(currentUserId) : false,
    createdAt: row.created_at
  };
}

// GET all suggestions
router.get('/', optionalAuth, (req, res) => {
  const rows = db.prepare('SELECT * FROM suggestions ORDER BY created_at DESC').all();
  res.json({ suggestions: rows.map(r => formatSuggestion(r, req.user?.id)) });
});

// POST submit anonymous suggestion
router.post('/', requireAuth, (req, res) => {
  const { title, category = 'General Campus', content } = req.body;
  if (!title || !content) {
    return res.status(400).json({ error: 'Title and content are required' });
  }

  const id = `sug_${Date.now()}`;
  const now = new Date().toISOString();
  const dateFormatted = new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

  // 100% Anonymous: Creator identity is not linked to suggestion in author field
  db.prepare(`
    INSERT INTO suggestions (id, title, category, content, author, date, status, admin_note, created_at)
    VALUES (?, ?, ?, ?, 'Anonymous Student', ?, 'Under Review', 'Received by Student Grievance Committee. Scheduled for weekly review.', ?)
  `).run(id, title.trim(), category, content.trim(), dateFormatted, now);

  // Initial upvote by submitter
  db.prepare('INSERT INTO suggestion_upvotes (suggestion_id, user_id) VALUES (?, ?)').run(id, req.user.id);

  const createdRow = db.prepare('SELECT * FROM suggestions WHERE id = ?').get(id);
  res.status(201).json({ success: true, suggestion: formatSuggestion(createdRow, req.user.id) });
});

// Toggle upvote
router.post('/:id/upvote', requireAuth, (req, res) => {
  const { id } = req.params;
  const existing = db.prepare('SELECT 1 FROM suggestion_upvotes WHERE suggestion_id = ? AND user_id = ?').get(id, req.user.id);
  let isUpvoted = false;

  if (existing) {
    db.prepare('DELETE FROM suggestion_upvotes WHERE suggestion_id = ? AND user_id = ?').run(id, req.user.id);
    isUpvoted = false;
  } else {
    db.prepare('INSERT INTO suggestion_upvotes (suggestion_id, user_id) VALUES (?, ?)').run(id, req.user.id);
    isUpvoted = true;
  }

  const count = db.prepare('SELECT COUNT(*) as count FROM suggestion_upvotes WHERE suggestion_id = ?').get(id).count;
  res.json({ success: true, isUpvoted, upvotes: count });
});

// PUT update status and admin response note
router.put('/:id/status', requireAuth, (req, res) => {
  const { id } = req.params;
  const { status, adminNote } = req.body;

  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Only administrators can update suggestion status' });
  }

  db.prepare(`
    UPDATE suggestions SET
      status = COALESCE(?, status),
      admin_note = COALESCE(?, admin_note)
    WHERE id = ?
  `).run(status, adminNote, id);

  const updated = db.prepare('SELECT * FROM suggestions WHERE id = ?').get(id);
  res.json({ success: true, suggestion: formatSuggestion(updated, req.user.id) });
});

export default router;
