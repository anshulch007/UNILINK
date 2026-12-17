import express from 'express';
import { db } from '../db.js';
import { requireAuth, requireWarden, optionalAuth, recordAuditLog } from '../auth.js';
import {
  broadcastHostelNotice,
  broadcastHostelNoticeUpdate,
  broadcastHostelNoticeDelete,
  sendNotificationToUser,
  getIO
} from '../socket.js';

const router = express.Router();

function formatNotice(row) {
  if (!row) return null;
  return {
    id: row.id,
    title: row.title,
    content: row.content,
    priority: row.priority,
    issuedBy: row.issued_by,
    issuedById: row.issued_by_id,
    hostelBlock: row.hostel_block,
    category: row.category,
    date: row.date,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

// GET all relevant notices (History for online & reconnected students)
router.get('/notices', optionalAuth, (req, res) => {
  let query = 'SELECT * FROM hostel_notices';
  const params = [];

  const user = req.user;
  if (!user || user.role === 'student') {
    const studentBlock = user?.hostelBlock;
    if (studentBlock) {
      query += " WHERE hostel_block = ? OR hostel_block = 'All Hostels'";
      params.push(studentBlock);
    } else {
      // Day scholar or unauthed only sees campus-wide hostel notices
      query += " WHERE hostel_block = 'All Hostels'";
    }
  }
  // Wardens and Admins see ALL notices

  query += ' ORDER BY created_at DESC';

  const rows = db.prepare(query).all(...params);
  res.json({ notices: rows.map(formatNotice) });
});

// POST: Authorized wardens/admins publish a notice
router.post('/notices', requireAuth, requireWarden, (req, res) => {
  const { title, content, priority = 'Medium', hostelBlock = 'All Hostels', category = 'General' } = req.body;

  if (!title || !content) {
    return res.status(400).json({ error: 'Title and content are required' });
  }

  const id = `hn_${Date.now()}`;
  const now = new Date().toISOString();
  const dateFormatted = new Date().toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  });

  const issuedBy = req.user.name;
  const issuedById = req.user.id;

  // 1. Save notice to SQLite database first (Persistent guarantee)
  db.prepare(`
    INSERT INTO hostel_notices (id, title, content, priority, issued_by, issued_by_id, hostel_block, category, date, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(id, title.trim(), content.trim(), priority, issuedBy, issuedById, hostelBlock, category, dateFormatted, now, now);

  const createdRow = db.prepare('SELECT * FROM hostel_notices WHERE id = ?').get(id);
  const formattedNotice = formatNotice(createdRow);

  // 2. Find intended student recipients based on targeted hostel block
  let targetStudents = [];
  if (hostelBlock === 'All Hostels') {
    targetStudents = db.prepare("SELECT id FROM users WHERE role = 'student' AND student_type = 'Hosteller'").all();
  } else {
    targetStudents = db.prepare("SELECT id FROM users WHERE role = 'student' AND hostel_block = ?").all(hostelBlock);
  }

  // 3. Persist individual notifications in DB and dispatch via Socket.IO
  const insertNotifStmt = db.prepare(`
    INSERT INTO notifications (id, user_id, title, message, icon, link, read, created_at)
    VALUES (?, ?, ?, ?, ?, ?, 0, ?)
  `);

  for (const student of targetStudents) {
    const notifId = `notif_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const notifData = {
      id: notifId,
      userId: student.id,
      title: `Hostel Notice: ${title}`,
      message: `${priority} Priority Notice from ${issuedBy} (${hostelBlock})`,
      icon: priority === 'High' ? 'ShieldAlert' : 'Bell',
      link: '/hostel/notices',
      read: false,
      time: 'Just now'
    };

    insertNotifStmt.run(notifId, student.id, notifData.title, notifData.message, notifData.icon, notifData.link, now);
    sendNotificationToUser(student.id, notifData);
  }

  // 4. Broadcast live notice to targeted hostel socket channel without requiring page refresh
  broadcastHostelNotice(formattedNotice);

  // 5. Record audit trail
  recordAuditLog('CREATE_HOSTEL_NOTICE', req.user, 'hostel_notice', id, { title, hostelBlock, priority });

  res.status(201).json({ success: true, notice: formattedNotice });
});

// PUT: Edit an existing notice
router.put('/notices/:id', requireAuth, requireWarden, (req, res) => {
  const { id } = req.params;
  const { title, content, priority, hostelBlock, category } = req.body;

  const existing = db.prepare('SELECT * FROM hostel_notices WHERE id = ?').get(id);
  if (!existing) {
    return res.status(404).json({ error: 'Hostel notice not found' });
  }

  // Only the issuer or admin can edit
  if (req.user.role !== 'admin' && existing.issued_by_id !== req.user.id) {
    return res.status(403).json({ error: 'You are only authorized to edit notices you published' });
  }

  const now = new Date().toISOString();

  db.prepare(`
    UPDATE hostel_notices SET
      title = COALESCE(?, title),
      content = COALESCE(?, content),
      priority = COALESCE(?, priority),
      hostel_block = COALESCE(?, hostel_block),
      category = COALESCE(?, category),
      updated_at = ?
    WHERE id = ?
  `).run(title, content, priority, hostelBlock, category, now, id);

  const updatedRow = db.prepare('SELECT * FROM hostel_notices WHERE id = ?').get(id);
  const formattedNotice = formatNotice(updatedRow);

  broadcastHostelNoticeUpdate(formattedNotice);
  recordAuditLog('UPDATE_HOSTEL_NOTICE', req.user, 'hostel_notice', id, { title });

  res.json({ success: true, notice: formattedNotice });
});

// DELETE: Delete a hostel notice
router.delete('/notices/:id', requireAuth, requireWarden, (req, res) => {
  const { id } = req.params;
  const existing = db.prepare('SELECT * FROM hostel_notices WHERE id = ?').get(id);
  if (!existing) {
    return res.status(404).json({ error: 'Hostel notice not found' });
  }

  if (req.user.role !== 'admin' && existing.issued_by_id !== req.user.id) {
    return res.status(403).json({ error: 'You are only authorized to delete notices you published' });
  }

  db.prepare('DELETE FROM hostel_notices WHERE id = ?').run(id);

  broadcastHostelNoticeDelete(id);
  recordAuditLog('DELETE_HOSTEL_NOTICE', req.user, 'hostel_notice', id, { title: existing.title });

  res.json({ success: true, id });
});

// Medical Requests (Hostel Healthcare Coordinator)
router.get('/medical', requireAuth, (req, res) => {
  let rows;
  if (req.user.role === 'warden' || req.user.role === 'admin') {
    rows = db.prepare('SELECT * FROM medical_requests ORDER BY created_at DESC').all();
  } else {
    rows = db.prepare('SELECT * FROM medical_requests WHERE student_id = ? ORDER BY created_at DESC').all(req.user.id);
  }

  const formatted = rows.map(r => ({
    id: r.id,
    studentId: r.student_id,
    studentName: r.student_name,
    hostelBlock: r.hostel_block,
    roomNumber: r.room_number,
    urgency: r.urgency,
    type: r.type,
    symptoms: r.symptoms,
    status: r.status,
    handledBy: r.handled_by,
    createdAt: r.created_at
  }));

  res.json({ medicalRequests: formatted });
});

router.post('/medical', requireAuth, (req, res) => {
  const { urgency = 'Moderate', type = 'Fever & First Aid', symptoms } = req.body;
  if (!symptoms) {
    return res.status(400).json({ error: 'Symptoms description is required' });
  }

  const id = `med_${Date.now()}`;
  const now = new Date().toISOString();
  const hostelBlock = req.user.hostelBlock || 'Hostel Block B';
  const roomNumber = req.user.roomNumber || '304';

  db.prepare(`
    INSERT INTO medical_requests (id, student_id, student_name, hostel_block, room_number, urgency, type, symptoms, status, handled_by, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'Request Received', 'Warden On-Duty & Health Center', ?)
  `).run(id, req.user.id, req.user.name, hostelBlock, roomNumber, urgency, type, symptoms, now);

  const created = db.prepare('SELECT * FROM medical_requests WHERE id = ?').get(id);

  // Notify wardens
  const io = getIO();
  if (io) {
    io.to('role:warden').to('role:admin').emit('medical:new_request', created);
  }

  res.status(201).json({ success: true, request: created });
});

router.put('/medical/:id/status', requireAuth, requireWarden, (req, res) => {
  const { id } = req.params;
  const { status, handledBy } = req.body;

  db.prepare(`
    UPDATE medical_requests SET
      status = COALESCE(?, status),
      handled_by = COALESCE(?, handled_by)
    WHERE id = ?
  `).run(status, handledBy, id);

  const updated = db.prepare('SELECT * FROM medical_requests WHERE id = ?').get(id);
  if (updated) {
    sendNotificationToUser(updated.student_id, {
      id: `notif_${Date.now()}`,
      title: 'Medical Alert Status Updated',
      message: `Your medical request is now: ${status} (${handledBy || 'Health Center'})`,
      icon: 'HeartPulse',
      link: '/hostel/medical',
      time: 'Just now'
    });
  }

  res.json({ success: true, request: updated });
});

export default router;
