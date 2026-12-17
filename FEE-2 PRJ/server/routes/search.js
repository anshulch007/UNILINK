import express from 'express';
import { db } from '../db.js';
import { optionalAuth } from '../auth.js';

const router = express.Router();

router.get('/', optionalAuth, (req, res) => {
  const query = (req.query.q || '').trim().toLowerCase();
  if (!query) {
    return res.json({
      posts: [],
      communities: [],
      groups: [],
      events: [],
      announcements: [],
      lostFound: []
    });
  }

  const searchPattern = `%${query}%`;

  // Posts
  const postRows = db.prepare(`
    SELECT * FROM posts
    WHERE LOWER(content) LIKE ? OR LOWER(author_name) LIKE ? OR LOWER(tags) LIKE ?
    ORDER BY created_at DESC LIMIT 15
  `).all(searchPattern, searchPattern, searchPattern);

  // Communities
  const commRows = db.prepare(`
    SELECT * FROM communities
    WHERE LOWER(name) LIKE ? OR LOWER(description) LIKE ? OR LOWER(category) LIKE ? OR LOWER(tags) LIKE ?
    LIMIT 10
  `).all(searchPattern, searchPattern, searchPattern, searchPattern);

  // Events
  const eventRows = db.prepare(`
    SELECT * FROM events
    WHERE LOWER(title) LIKE ? OR LOWER(description) LIKE ? OR LOWER(venue) LIKE ? OR LOWER(category) LIKE ?
    LIMIT 10
  `).all(searchPattern, searchPattern, searchPattern, searchPattern);

  // Announcements
  const announcementRows = db.prepare(`
    SELECT * FROM announcements
    WHERE LOWER(title) LIKE ? OR LOWER(content) LIKE ? OR LOWER(category) LIKE ? OR LOWER(issued_by) LIKE ?
    LIMIT 10
  `).all(searchPattern, searchPattern, searchPattern, searchPattern);

  // Lost & Found
  const lfRows = db.prepare(`
    SELECT * FROM lost_found
    WHERE LOWER(title) LIKE ? OR LOWER(description) LIKE ? OR LOWER(location) LIKE ? OR LOWER(category) LIKE ?
    LIMIT 10
  `).all(searchPattern, searchPattern, searchPattern, searchPattern);

  // Study Groups (Only public or groups user is member of)
  let groupRows = [];
  if (req.user) {
    groupRows = db.prepare(`
      SELECT DISTINCT g.* FROM study_groups g
      LEFT JOIN group_members gm ON g.id = gm.group_id
      WHERE (LOWER(g.name) LIKE ? OR LOWER(g.description) LIKE ? OR LOWER(g.category) LIKE ?)
        AND (g.type = 'Public' OR gm.user_id = ? OR ? = 'admin')
      LIMIT 10
    `).all(searchPattern, searchPattern, searchPattern, req.user.id, req.user.role);
  } else {
    groupRows = db.prepare(`
      SELECT * FROM study_groups
      WHERE (LOWER(name) LIKE ? OR LOWER(description) LIKE ? OR LOWER(category) LIKE ?)
        AND type = 'Public'
      LIMIT 10
    `).all(searchPattern, searchPattern, searchPattern);
  }

  res.json({
    posts: postRows.map(p => ({
      id: p.id,
      content: p.content,
      authorName: p.author_name,
      category: p.category,
      tags: JSON.parse(p.tags || '[]')
    })),
    communities: commRows.map(c => ({
      id: c.id,
      name: c.name,
      category: c.category,
      description: c.description
    })),
    events: eventRows.map(e => ({
      id: e.id,
      title: e.title,
      category: e.category,
      date: e.date,
      venue: e.venue
    })),
    announcements: announcementRows.map(a => ({
      id: a.id,
      title: a.title,
      category: a.category,
      priority: a.priority
    })),
    lostFound: lfRows.map(lf => ({
      id: lf.id,
      title: lf.title,
      type: lf.type,
      location: lf.location,
      status: lf.status
    })),
    groups: groupRows.map(g => ({
      id: g.id,
      name: g.name,
      category: g.category,
      type: g.type
    }))
  });
});

export default router;
