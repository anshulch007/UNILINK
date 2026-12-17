import express from 'express';
import { db } from '../db.js';
import { requireAuth, optionalAuth, recordAuditLog } from '../auth.js';
import { broadcastGroupMessage } from '../socket.js';

const router = express.Router();

function formatGroup(row, currentUserId = null) {
  if (!row) return null;

  const memberCount = db.prepare('SELECT COUNT(*) as count FROM group_members WHERE group_id = ?').get(row.id).count;
  const isMember = currentUserId ? Boolean(db.prepare('SELECT 1 FROM group_members WHERE group_id = ? AND user_id = ?').get(row.id, currentUserId)) : false;

  const lastMsgRow = db.prepare('SELECT * FROM group_messages WHERE group_id = ? ORDER BY created_at DESC LIMIT 1').get(row.id);
  const messages = db.prepare('SELECT * FROM group_messages WHERE group_id = ? ORDER BY created_at ASC').all(row.id).map(m => ({
    id: m.id,
    senderId: m.sender_id,
    senderName: m.sender_name,
    senderAvatar: m.sender_avatar,
    text: m.text,
    time: new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  }));

  return {
    id: row.id,
    name: row.name,
    type: row.type,
    category: row.category,
    description: row.description,
    avatar: row.avatar,
    creatorId: row.creator_id,
    membersCount: Math.max(1, memberCount),
    isMember,
    lastMessage: lastMsgRow ? lastMsgRow.text : 'Group created. Start chatting!',
    lastMessageTime: 'Just now',
    messages,
    createdAt: row.created_at
  };
}

// GET all study groups
router.get('/', optionalAuth, (req, res) => {
  const rows = db.prepare('SELECT * FROM study_groups ORDER BY created_at DESC').all();
  res.json({ groups: rows.map(r => formatGroup(r, req.user?.id)) });
});

// POST create group
router.post('/', requireAuth, (req, res) => {
  const { name, type = 'Public', category = 'Study', description, avatar } = req.body;
  if (!name || !name.trim()) {
    return res.status(400).json({ error: 'Group name is required' });
  }

  const id = `g_${Date.now()}`;
  const now = new Date().toISOString();
  const defaultAvatar = avatar || 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=150&auto=format&fit=crop&q=80';

  db.prepare(`
    INSERT INTO study_groups (id, name, type, category, description, avatar, creator_id, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(id, name.trim(), type, category, description || 'Study discussion room.', defaultAvatar, req.user.id, now);

  // Auto-join creator
  db.prepare('INSERT INTO group_members (group_id, user_id, joined_at) VALUES (?, ?, ?)').run(id, req.user.id, now);

  // Initial welcome message
  const msgId = `m_init_${Date.now()}`;
  db.prepare(`
    INSERT INTO group_messages (id, group_id, sender_id, sender_name, sender_avatar, text, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(msgId, id, req.user.id, req.user.name, req.user.avatar, `Welcome to ${name.trim()}! Feel free to share study notes and collaborate.`, now);

  const createdRow = db.prepare('SELECT * FROM study_groups WHERE id = ?').get(id);
  recordAuditLog('CREATE_STUDY_GROUP', req.user, 'study_group', id, { name });

  res.status(201).json({ success: true, group: formatGroup(createdRow, req.user.id) });
});

// Toggle Join / Leave group
router.post('/:id/join', requireAuth, (req, res) => {
  const { id } = req.params;
  const group = db.prepare('SELECT * FROM study_groups WHERE id = ?').get(id);
  if (!group) return res.status(404).json({ error: 'Study group not found' });

  const existing = db.prepare('SELECT 1 FROM group_members WHERE group_id = ? AND user_id = ?').get(id, req.user.id);
  let isMember = false;

  if (existing) {
    db.prepare('DELETE FROM group_members WHERE group_id = ? AND user_id = ?').run(id, req.user.id);
    isMember = false;
  } else {
    db.prepare('INSERT INTO group_members (group_id, user_id, joined_at) VALUES (?, ?, ?)').run(id, req.user.id, new Date().toISOString());
    isMember = true;
  }

  const memberCount = db.prepare('SELECT COUNT(*) as count FROM group_members WHERE group_id = ?').get(id).count;
  res.json({ success: true, isMember, membersCount: memberCount });
});

// GET group messages
router.get('/:id/messages', requireAuth, (req, res) => {
  const { id } = req.params;
  const messages = db.prepare('SELECT * FROM group_messages WHERE group_id = ? ORDER BY created_at ASC').all(id).map(m => ({
    id: m.id,
    senderId: m.sender_id,
    senderName: m.sender_name,
    senderAvatar: m.sender_avatar,
    text: m.text,
    time: new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  }));

  res.json({ messages });
});

// POST send group message (Real-time Socket.IO + DB persistence)
router.post('/:id/messages', requireAuth, (req, res) => {
  const { id } = req.params;
  const { text } = req.body;

  if (!text || !text.trim()) {
    return res.status(400).json({ error: 'Message cannot be empty' });
  }

  const group = db.prepare('SELECT * FROM study_groups WHERE id = ?').get(id);
  if (!group) return res.status(404).json({ error: 'Group not found' });

  const msgId = `m_${Date.now()}`;
  const now = new Date().toISOString();

  db.prepare(`
    INSERT INTO group_messages (id, group_id, sender_id, sender_name, sender_avatar, text, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(msgId, id, req.user.id, req.user.name, req.user.avatar, text.trim(), now);

  const messageData = {
    id: msgId,
    groupId: id,
    senderId: req.user.id,
    senderName: req.user.name,
    senderAvatar: req.user.avatar,
    text: text.trim(),
    time: new Date(now).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  };

  // Broadcast to room
  broadcastGroupMessage(id, messageData);

  res.status(201).json({ success: true, message: messageData });
});

// DELETE study group (Owner or Admin)
router.delete('/:id', requireAuth, (req, res) => {
  const { id } = req.params;
  const group = db.prepare('SELECT * FROM study_groups WHERE id = ?').get(id);
  if (!group) return res.status(404).json({ error: 'Group not found' });

  if (req.user.role !== 'admin' && group.creator_id !== req.user.id) {
    return res.status(403).json({ error: 'You are not authorized to delete this group' });
  }

  db.prepare('DELETE FROM study_groups WHERE id = ?').run(id);
  recordAuditLog('DELETE_STUDY_GROUP', req.user, 'study_group', id, { name: group.name });

  res.json({ success: true, id });
});

export default router;
