import express from 'express';
import { db } from '../db.js';
import { requireAuth, optionalAuth } from '../auth.js';

const router = express.Router();

function formatPoll(row, currentUserId = null) {
  if (!row) return null;
  const options = db.prepare('SELECT * FROM poll_options WHERE poll_id = ?').all(row.id);
  const totalVotes = options.reduce((sum, opt) => sum + opt.votes, 0);

  const votedUsersMap = {};
  const votes = db.prepare('SELECT user_id, option_id FROM poll_votes WHERE poll_id = ?').all(row.id);
  for (const v of votes) {
    votedUsersMap[v.user_id] = v.option_id;
  }

  return {
    id: row.id,
    question: row.question,
    createdBy: row.created_by,
    createdById: row.created_by_id,
    expiresIn: row.expires_in,
    tags: JSON.parse(row.tags || '[]'),
    totalVotes,
    hasVoted: currentUserId ? Boolean(votedUsersMap[currentUserId]) : false,
    userVote: currentUserId ? (votedUsersMap[currentUserId] || null) : null,
    votedUsers: votedUsersMap,
    options: options.map(o => ({
      id: o.id,
      text: o.text,
      votes: o.votes
    })),
    createdAt: row.created_at
  };
}

// GET all polls
router.get('/', optionalAuth, (req, res) => {
  const rows = db.prepare('SELECT * FROM polls ORDER BY created_at DESC').all();
  res.json({ polls: rows.map(r => formatPoll(r, req.user?.id)) });
});

// POST create poll
router.post('/', requireAuth, (req, res) => {
  const { question, options = [], tags = ['Campus', 'Opinion'] } = req.body;
  const validOptions = options.filter(o => typeof o === 'string' && o.trim().length > 0);

  if (!question || !question.trim() || validOptions.length < 2) {
    return res.status(400).json({ error: 'Question and at least 2 options are required' });
  }

  const pollId = `poll_${Date.now()}`;
  const now = new Date().toISOString();

  db.prepare(`
    INSERT INTO polls (id, question, created_by, created_by_id, expires_in, tags, created_at)
    VALUES (?, ?, ?, ?, '7 days left', ?, ?)
  `).run(pollId, question.trim(), req.user.name, req.user.id, JSON.stringify(tags), now);

  const insertOption = db.prepare(`
    INSERT INTO poll_options (id, poll_id, text, votes)
    VALUES (?, ?, ?, 0)
  `);

  for (let i = 0; i < validOptions.length; i++) {
    insertOption.run(`opt_${pollId}_${i}`, pollId, validOptions[i].trim());
  }

  const createdRow = db.prepare('SELECT * FROM polls WHERE id = ?').get(pollId);
  res.status(201).json({ success: true, poll: formatPoll(createdRow, req.user.id) });
});

// POST submit vote
router.post('/:id/vote', requireAuth, (req, res) => {
  const { id } = req.params;
  const { optionId } = req.body;

  if (!optionId) {
    return res.status(400).json({ error: 'Option ID is required' });
  }

  const poll = db.prepare('SELECT * FROM polls WHERE id = ?').get(id);
  if (!poll) return res.status(404).json({ error: 'Poll not found' });

  // Prevent double voting
  const existingVote = db.prepare('SELECT 1 FROM poll_votes WHERE poll_id = ? AND user_id = ?').get(id, req.user.id);
  if (existingVote) {
    return res.status(400).json({ error: 'You have already voted on this poll' });
  }

  const option = db.prepare('SELECT * FROM poll_options WHERE id = ? AND poll_id = ?').get(optionId, id);
  if (!option) {
    return res.status(404).json({ error: 'Option not found' });
  }

  db.prepare('INSERT INTO poll_votes (poll_id, user_id, option_id) VALUES (?, ?, ?)').run(id, req.user.id, optionId);
  db.prepare('UPDATE poll_options SET votes = votes + 1 WHERE id = ?').run(optionId);

  const updatedPoll = formatPoll(poll, req.user.id);
  res.json({ success: true, poll: updatedPoll });
});

export default router;
