import express from 'express';
import { db } from '../db.js';
import { requireAuth, optionalAuth, recordAuditLog } from '../auth.js';
import { broadcastEventRSVP, sendNotificationToUser } from '../socket.js';

const router = express.Router();

function formatEvent(row) {
  if (!row) return null;
  const registrations = db.prepare('SELECT user_id FROM event_registrations WHERE event_id = ?').all(row.id).map(r => r.user_id);

  return {
    id: row.id,
    title: row.title,
    category: row.category,
    banner: row.banner,
    date: row.date,
    time: row.time,
    venue: row.venue,
    organizer: row.organizer,
    organizerId: row.organizer_id,
    prizePool: row.prize_pool,
    description: row.description,
    eligibility: row.eligibility,
    schedule: JSON.parse(row.schedule || '[]'),
    contactEmail: row.contact_email,
    attendeesCount: registrations.length,
    registeredUsers: registrations,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

// GET all events
router.get('/', optionalAuth, (req, res) => {
  const rows = db.prepare('SELECT * FROM events ORDER BY date ASC, created_at DESC').all();
  res.json({ events: rows.map(formatEvent) });
});

// GET single event
router.get('/:id', optionalAuth, (req, res) => {
  const row = db.prepare('SELECT * FROM events WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Event not found' });
  res.json({ event: formatEvent(row) });
});

// POST create event
router.post('/', requireAuth, (req, res) => {
  const {
    title, category = 'Technical', banner, date, time, venue, prizePool,
    description, eligibility, schedule = [], contactEmail
  } = req.body;

  if (!title || !venue) {
    return res.status(400).json({ error: 'Title and venue are required' });
  }

  const id = `e_${Date.now()}`;
  const now = new Date().toISOString();
  const defaultBanner = banner || 'https://images.unsplash.com/photo-1511578314322-379afb476865?w=800&auto=format&fit=crop&q=80';

  db.prepare(`
    INSERT INTO events (id, title, category, banner, date, time, venue, organizer, organizer_id, prize_pool, description, eligibility, schedule, contact_email, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    title.trim(),
    category,
    defaultBanner,
    date || '2026-10-15',
    time || '10:00 AM',
    venue.trim(),
    req.user.name,
    req.user.id,
    prizePool || 'Certificates & Goodies',
    description || 'Campus student event.',
    eligibility || 'Open to all students.',
    JSON.stringify(schedule),
    contactEmail || req.user.email,
    now,
    now
  );

  // Automatically register organizer
  db.prepare('INSERT INTO event_registrations (event_id, user_id, registered_at) VALUES (?, ?, ?)').run(id, req.user.id, now);

  const created = db.prepare('SELECT * FROM events WHERE id = ?').get(id);
  recordAuditLog('CREATE_EVENT', req.user, 'event', id, { title });

  res.status(201).json({ success: true, event: formatEvent(created) });
});

// PUT update event (Notify registered participants on change)
router.put('/:id', requireAuth, (req, res) => {
  const { id } = req.params;
  const existing = db.prepare('SELECT * FROM events WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Event not found' });

  if (req.user.role !== 'admin' && existing.organizer_id !== req.user.id) {
    return res.status(403).json({ error: 'You are not authorized to edit this event' });
  }

  const { title, category, banner, date, time, venue, prizePool, description, eligibility, schedule } = req.body;
  const now = new Date().toISOString();

  const detailsChanged = (date && date !== existing.date) || (time && time !== existing.time) || (venue && venue !== existing.venue);

  db.prepare(`
    UPDATE events SET
      title = COALESCE(?, title),
      category = COALESCE(?, category),
      banner = COALESCE(?, banner),
      date = COALESCE(?, date),
      time = COALESCE(?, time),
      venue = COALESCE(?, venue),
      prize_pool = COALESCE(?, prize_pool),
      description = COALESCE(?, description),
      eligibility = COALESCE(?, eligibility),
      schedule = COALESCE(?, schedule),
      updated_at = ?
    WHERE id = ?
  `).run(
    title, category, banner, date, time, venue, prizePool, description, eligibility,
    schedule ? JSON.stringify(schedule) : null,
    now, id
  );

  const updated = db.prepare('SELECT * FROM events WHERE id = ?').get(id);
  const formatted = formatEvent(updated);

  // If critical details changed, notify registered students!
  if (detailsChanged) {
    const attendees = db.prepare('SELECT user_id FROM event_registrations WHERE event_id = ?').all(id);
    for (const attendee of attendees) {
      if (attendee.user_id !== req.user.id) {
        const notifId = `notif_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
        const notifData = {
          id: notifId,
          userId: attendee.user_id,
          title: `Event Updated: ${updated.title}`,
          message: `Important update: Venue is now ${updated.venue} on ${updated.date} (${updated.time})`,
          icon: 'Calendar',
          link: `/events/${id}`,
          time: 'Just now'
        };
        db.prepare(`
          INSERT INTO notifications (id, user_id, title, message, icon, link, read, created_at)
          VALUES (?, ?, ?, ?, ?, ?, 0, ?)
        `).run(notifId, attendee.user_id, notifData.title, notifData.message, notifData.icon, notifData.link, now);

        sendNotificationToUser(attendee.user_id, notifData);
      }
    }
  }

  recordAuditLog('UPDATE_EVENT', req.user, 'event', id, { title: updated.title, detailsChanged });

  res.json({ success: true, event: formatted });
});

// Toggle RSVP Registration (Prevent duplicate registrations)
router.post('/:id/rsvp', requireAuth, (req, res) => {
  const { id } = req.params;
  const event = db.prepare('SELECT * FROM events WHERE id = ?').get(id);
  if (!event) return res.status(404).json({ error: 'Event not found' });

  const existingReg = db.prepare('SELECT 1 FROM event_registrations WHERE event_id = ? AND user_id = ?').get(id, req.user.id);
  let isRegistered = false;

  if (existingReg) {
    db.prepare('DELETE FROM event_registrations WHERE event_id = ? AND user_id = ?').run(id, req.user.id);
    isRegistered = false;
  } else {
    db.prepare('INSERT INTO event_registrations (event_id, user_id, registered_at) VALUES (?, ?, ?)').run(id, req.user.id, new Date().toISOString());
    isRegistered = true;

    // Send confirmation notification
    const notifId = `notif_${Date.now()}`;
    const notifData = {
      id: notifId,
      userId: req.user.id,
      title: 'Event RSVP Confirmed',
      message: `You are registered for "${event.title}" on ${event.date} at ${event.venue}.`,
      icon: 'Calendar',
      link: `/events/${id}`,
      time: 'Just now'
    };
    db.prepare(`
      INSERT INTO notifications (id, user_id, title, message, icon, link, read, created_at)
      VALUES (?, ?, ?, ?, ?, ?, 0, ?)
    `).run(notifId, req.user.id, notifData.title, notifData.message, notifData.icon, notifData.link, new Date().toISOString());

    sendNotificationToUser(req.user.id, notifData);
  }

  const attendeesCount = db.prepare('SELECT COUNT(*) as count FROM event_registrations WHERE event_id = ?').get(id).count;
  broadcastEventRSVP(id, attendeesCount, req.user.id, isRegistered);

  res.json({ success: true, isRegistered, attendeesCount });
});

// DELETE event (Organizer or Admin only)
router.delete('/:id', requireAuth, (req, res) => {
  const { id } = req.params;
  const existing = db.prepare('SELECT * FROM events WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Event not found' });

  if (req.user.role !== 'admin' && existing.organizer_id !== req.user.id) {
    return res.status(403).json({ error: 'You are not authorized to delete this event' });
  }

  db.prepare('DELETE FROM events WHERE id = ?').run(id);
  recordAuditLog('DELETE_EVENT', req.user, 'event', id, { title: existing.title });

  res.json({ success: true, id });
});

export default router;
