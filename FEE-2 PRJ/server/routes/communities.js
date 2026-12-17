import express from 'express';
import { db } from '../db.js';
import { requireAuth, optionalAuth, recordAuditLog } from '../auth.js';

const router = express.Router();

function formatCommunity(row, currentUserId = null) {
  if (!row) return null;
  const memberCount = db.prepare('SELECT COUNT(*) as count FROM community_members WHERE community_id = ?').get(row.id).count;
  const isJoined = currentUserId ? Boolean(db.prepare('SELECT 1 FROM community_members WHERE community_id = ? AND user_id = ?').get(row.id, currentUserId)) : false;

  return {
    id: row.id,
    name: row.name,
    category: row.category,
    icon: row.icon || 'Users',
    banner: row.banner,
    description: row.description,
    lead: row.lead,
    createdBy: row.created_by,
    membersCount: memberCount,
    isJoined,
    tags: JSON.parse(row.tags || '[]'),
    rules: JSON.parse(row.rules || '[]'),
    createdAt: row.created_at
  };
}

// GET all communities
router.get('/', optionalAuth, (req, res) => {
  const rows = db.prepare('SELECT * FROM communities ORDER BY name ASC').all();
  res.json({ communities: rows.map(r => formatCommunity(r, req.user?.id)) });
});

// POST create new community
router.post('/', requireAuth, (req, res) => {
  const { name, category = 'Technical', description, icon = 'Users', banner, tags = ['StudentClub'], rules = ['Respect club rules'] } = req.body;

  if (!name || !name.trim()) {
    return res.status(400).json({ error: 'Community name is required' });
  }

  const id = `c_${Date.now()}`;
  const now = new Date().toISOString();
  const defaultBanner = banner || 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=600&auto=format&fit=crop&q=80';

  db.prepare(`
    INSERT INTO communities (id, name, category, icon, banner, description, lead, created_by, tags, rules, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    name.trim(),
    category,
    icon,
    defaultBanner,
    description || 'Student created campus community.',
    req.user.name,
    req.user.id,
    JSON.stringify(tags),
    JSON.stringify(rules),
    now
  );

  // Auto-join creator to community
  db.prepare('INSERT INTO community_members (community_id, user_id, joined_at) VALUES (?, ?, ?)').run(id, req.user.id, now);

  const createdRow = db.prepare('SELECT * FROM communities WHERE id = ?').get(id);
  recordAuditLog('CREATE_COMMUNITY', req.user, 'community', id, { name });

  res.status(201).json({ success: true, community: formatCommunity(createdRow, req.user.id) });
});

// Toggle Join / Leave
router.post('/:id/join', requireAuth, (req, res) => {
  const { id } = req.params;
  const community = db.prepare('SELECT * FROM communities WHERE id = ?').get(id);
  if (!community) return res.status(404).json({ error: 'Community not found' });

  const existing = db.prepare('SELECT 1 FROM community_members WHERE community_id = ? AND user_id = ?').get(id, req.user.id);
  let isJoined = false;

  if (existing) {
    db.prepare('DELETE FROM community_members WHERE community_id = ? AND user_id = ?').run(id, req.user.id);
    isJoined = false;
  } else {
    db.prepare('INSERT INTO community_members (community_id, user_id, joined_at) VALUES (?, ?, ?)').run(id, req.user.id, new Date().toISOString());
    isJoined = true;
  }

  const memberCount = db.prepare('SELECT COUNT(*) as count FROM community_members WHERE community_id = ?').get(id).count;
  res.json({ success: true, isJoined, membersCount: memberCount });
});

// DELETE Community (Admin only)
router.delete('/:id', requireAuth, (req, res) => {
  const { id } = req.params;
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Only administrators can remove communities' });
  }

  const community = db.prepare('SELECT * FROM communities WHERE id = ?').get(id);
  if (!community) return res.status(404).json({ error: 'Community not found' });

  db.prepare('DELETE FROM communities WHERE id = ?').run(id);
  recordAuditLog('DELETE_COMMUNITY', req.user, 'community', id, { name: community.name });

  res.json({ success: true, id });
});

export default router;
