import express from 'express';
import { db } from '../db.js';
import { requireAuth, optionalAuth, recordAuditLog } from '../auth.js';
import {
  broadcastPostCreated,
  broadcastPostLiked,
  broadcastCommentAdded,
  sendNotificationToUser
} from '../socket.js';

const router = express.Router();

function getFullPost(postRow) {
  if (!postRow) return null;

  const likes = db.prepare('SELECT user_id FROM post_likes WHERE post_id = ?').all(postRow.id).map(r => r.user_id);
  const saves = db.prepare('SELECT user_id FROM post_saves WHERE post_id = ?').all(postRow.id).map(r => r.user_id);
  const comments = db.prepare('SELECT * FROM post_comments WHERE post_id = ? ORDER BY created_at ASC').all(postRow.id).map(c => ({
    id: c.id,
    authorId: c.author_id,
    authorName: c.author_name,
    authorAvatar: c.author_avatar,
    text: c.text,
    timestamp: 'Just now'
  }));

  return {
    id: postRow.id,
    authorId: postRow.author_id,
    authorName: postRow.author_name,
    authorAvatar: postRow.author_avatar,
    authorBranch: postRow.author_branch,
    communityId: postRow.community_id,
    communityName: postRow.community_name || 'General Campus',
    category: postRow.category,
    content: postRow.content,
    image: postRow.image,
    tags: JSON.parse(postRow.tags || '[]'),
    likes: likes.length,
    likedBy: likes,
    savedBy: saves,
    comments,
    reported: Boolean(postRow.reported),
    timestamp: 'Just now',
    createdAt: postRow.created_at
  };
}

// GET all posts
router.get('/', optionalAuth, (req, res) => {
  const posts = db.prepare('SELECT * FROM posts ORDER BY created_at DESC').all();
  res.json({ posts: posts.map(getFullPost) });
});

// POST new campus post
router.post('/', requireAuth, (req, res) => {
  const { content, category = 'General', communityId = null, communityName = 'General Campus', tags = ['Campus'], image = null } = req.body;

  if (!content || !content.trim()) {
    return res.status(400).json({ error: 'Post content cannot be empty' });
  }

  const id = `p_${Date.now()}`;
  const now = new Date().toISOString();
  const branchInfo = `${req.user.branch?.split(' ')[0] || 'Student'} • ${req.user.semester?.split(' ')[0] || '1st'} (${req.user.studentType})`;

  db.prepare(`
    INSERT INTO posts (id, author_id, author_name, author_avatar, author_branch, community_id, community_name, category, content, image, tags, likes_count, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?)
  `).run(
    id,
    req.user.id,
    req.user.name,
    req.user.avatar,
    branchInfo,
    communityId,
    communityName,
    category,
    content.trim(),
    image,
    JSON.stringify(tags),
    now,
    now
  );

  const createdRow = db.prepare('SELECT * FROM posts WHERE id = ?').get(id);
  const formattedPost = getFullPost(createdRow);

  // Broadcast to live campus feed
  broadcastPostCreated(formattedPost);

  res.status(201).json({ success: true, post: formattedPost });
});

// Toggle Like
router.post('/:id/like', requireAuth, (req, res) => {
  const { id } = req.params;
  const post = db.prepare('SELECT * FROM posts WHERE id = ?').get(id);
  if (!post) return res.status(404).json({ error: 'Post not found' });

  const existingLike = db.prepare('SELECT * FROM post_likes WHERE post_id = ? AND user_id = ?').get(id, req.user.id);
  let isLiked = false;

  if (existingLike) {
    db.prepare('DELETE FROM post_likes WHERE post_id = ? AND user_id = ?').run(id, req.user.id);
    db.prepare('UPDATE posts SET likes_count = MAX(0, likes_count - 1) WHERE id = ?').run(id);
    isLiked = false;
  } else {
    db.prepare('INSERT INTO post_likes (post_id, user_id) VALUES (?, ?)').run(id, req.user.id);
    db.prepare('UPDATE posts SET likes_count = likes_count + 1 WHERE id = ?').run(id);
    isLiked = true;

    // Send notification to post author if someone else liked it
    if (post.author_id !== req.user.id) {
      const notifId = `notif_${Date.now()}`;
      const notifData = {
        id: notifId,
        userId: post.author_id,
        title: 'Post Liked',
        message: `${req.user.name} liked your post: "${post.content.slice(0, 50)}..."`,
        icon: 'Heart',
        link: '/',
        read: false,
        time: 'Just now'
      };
      db.prepare(`
        INSERT INTO notifications (id, user_id, title, message, icon, link, read, created_at)
        VALUES (?, ?, ?, ?, ?, ?, 0, ?)
      `).run(notifId, post.author_id, notifData.title, notifData.message, notifData.icon, notifData.link, new Date().toISOString());

      sendNotificationToUser(post.author_id, notifData);
    }
  }

  const currentLikesCount = db.prepare('SELECT COUNT(*) as count FROM post_likes WHERE post_id = ?').get(id).count;
  broadcastPostLiked(id, currentLikesCount, req.user.id, isLiked);

  res.json({ success: true, isLiked, likesCount: currentLikesCount });
});

// Toggle Save / Bookmark
router.post('/:id/save', requireAuth, (req, res) => {
  const { id } = req.params;
  const existingSave = db.prepare('SELECT * FROM post_saves WHERE post_id = ? AND user_id = ?').get(id, req.user.id);
  let isSaved = false;

  if (existingSave) {
    db.prepare('DELETE FROM post_saves WHERE post_id = ? AND user_id = ?').run(id, req.user.id);
    isSaved = false;
  } else {
    db.prepare('INSERT INTO post_saves (post_id, user_id) VALUES (?, ?)').run(id, req.user.id);
    isSaved = true;
  }

  res.json({ success: true, isSaved });
});

// Add Comment
router.post('/:id/comments', requireAuth, (req, res) => {
  const { id } = req.params;
  const { text } = req.body;

  if (!text || !text.trim()) {
    return res.status(400).json({ error: 'Comment text cannot be empty' });
  }

  const post = db.prepare('SELECT * FROM posts WHERE id = ?').get(id);
  if (!post) return res.status(404).json({ error: 'Post not found' });

  const commentId = `c_${Date.now()}`;
  const now = new Date().toISOString();

  db.prepare(`
    INSERT INTO post_comments (id, post_id, author_id, author_name, author_avatar, text, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(commentId, id, req.user.id, req.user.name, req.user.avatar, text.trim(), now);

  const commentData = {
    id: commentId,
    authorId: req.user.id,
    authorName: req.user.name,
    authorAvatar: req.user.avatar,
    text: text.trim(),
    timestamp: 'Just now'
  };

  // Broadcast comment to connected users
  broadcastCommentAdded(id, commentData);

  // Notify post author if someone else commented
  if (post.author_id !== req.user.id) {
    const notifId = `notif_${Date.now()}`;
    const notifData = {
      id: notifId,
      userId: post.author_id,
      title: 'New Comment on Your Post',
      message: `${req.user.name} commented: "${text.trim().slice(0, 60)}"`,
      icon: 'MessageSquare',
      link: '/',
      read: false,
      time: 'Just now'
    };
    db.prepare(`
      INSERT INTO notifications (id, user_id, title, message, icon, link, read, created_at)
      VALUES (?, ?, ?, ?, ?, ?, 0, ?)
    `).run(notifId, post.author_id, notifData.title, notifData.message, notifData.icon, notifData.link, now);

    sendNotificationToUser(post.author_id, notifData);
  }

  res.status(201).json({ success: true, comment: commentData });
});

// Report Post for Moderation
router.post('/:id/report', requireAuth, (req, res) => {
  const { id } = req.params;
  const { reason = 'Inappropriate content' } = req.body;

  db.prepare('UPDATE posts SET reported = 1, report_reason = ? WHERE id = ?').run(reason, id);
  recordAuditLog('REPORT_POST', req.user, 'post', id, { reason });

  res.json({ success: true, message: 'Post reported to campus moderators' });
});

// DELETE Post (Author or Admin only)
router.delete('/:id', requireAuth, (req, res) => {
  const { id } = req.params;
  const post = db.prepare('SELECT * FROM posts WHERE id = ?').get(id);
  if (!post) return res.status(404).json({ error: 'Post not found' });

  if (req.user.role !== 'admin' && post.author_id !== req.user.id) {
    return res.status(403).json({ error: 'You are not authorized to delete this post' });
  }

  db.prepare('DELETE FROM posts WHERE id = ?').run(id);
  recordAuditLog('DELETE_POST', req.user, 'post', id, { author: post.author_name, content: post.content.slice(0, 40) });

  res.json({ success: true, id });
});

export default router;
