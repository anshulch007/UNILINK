import express from 'express';
import { db } from '../db.js';
import { requireAuth, optionalAuth } from '../auth.js';
import { sendNotificationToUser } from '../socket.js';

const router = express.Router();

function formatRide(row) {
  if (!row) return null;
  const passengers = db.prepare('SELECT passenger_name FROM ride_passengers WHERE ride_id = ?').all(row.id).map(r => r.passenger_name);

  return {
    id: row.id,
    type: row.type,
    driverName: row.driver_name,
    driverAvatar: row.driver_avatar,
    driverId: row.driver_id,
    from: row.from_location,
    to: row.to_location,
    date: row.date,
    time: row.time,
    vehicleType: row.vehicle_type,
    totalSeats: row.total_seats,
    availableSeats: row.available_seats,
    farePerPerson: row.fare_per_person,
    contactPhone: row.contact_phone,
    notes: row.notes,
    passengers,
    createdAt: row.created_at
  };
}

// GET all rides
router.get('/', optionalAuth, (req, res) => {
  const rows = db.prepare('SELECT * FROM travel_rides ORDER BY created_at DESC').all();
  res.json({ travelRides: rows.map(formatRide) });
});

// POST offer/request ride
router.post('/', requireAuth, (req, res) => {
  const {
    type = 'Offering Ride', from, to, date, time, vehicleType = 'Car',
    totalSeats = 3, farePerPerson = 'Fuel Split', notes
  } = req.body;

  if (!from || !to) {
    return res.status(400).json({ error: 'Pickup and destination locations are required' });
  }

  const id = `tr_${Date.now()}`;
  const now = new Date().toISOString();
  const seatsNum = parseInt(totalSeats, 10) || 3;

  db.prepare(`
    INSERT INTO travel_rides (id, type, driver_name, driver_avatar, driver_id, from_location, to_location, date, time, vehicle_type, total_seats, available_seats, fare_per_person, contact_phone, notes, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    type,
    req.user.name,
    req.user.avatar,
    req.user.id,
    from.trim(),
    to.trim(),
    date || 'Today',
    time || '05:00 PM',
    vehicleType,
    seatsNum,
    seatsNum,
    farePerPerson,
    req.user.phone || '+91 99999 88888',
    notes || 'Shared ride for university students.',
    now
  );

  const createdRow = db.prepare('SELECT * FROM travel_rides WHERE id = ?').get(id);
  res.status(201).json({ success: true, ride: formatRide(createdRow) });
});

// POST book seat
router.post('/:id/book', requireAuth, (req, res) => {
  const { id } = req.params;
  const ride = db.prepare('SELECT * FROM travel_rides WHERE id = ?').get(id);
  if (!ride) return res.status(404).json({ error: 'Ride not found' });

  if (ride.available_seats <= 0) {
    return res.status(400).json({ error: 'No seats available for this ride' });
  }

  const alreadyBooked = db.prepare('SELECT 1 FROM ride_passengers WHERE ride_id = ? AND user_id = ?').get(id, req.user.id);
  if (alreadyBooked) {
    return res.status(400).json({ error: 'You have already booked a seat on this ride' });
  }

  const now = new Date().toISOString();
  db.prepare('INSERT INTO ride_passengers (ride_id, user_id, passenger_name, booked_at) VALUES (?, ?, ?, ?)').run(id, req.user.id, req.user.name, now);
  db.prepare('UPDATE travel_rides SET available_seats = available_seats - 1 WHERE id = ?').run(id);

  // Notify driver
  if (ride.driver_id !== req.user.id) {
    const notifId = `notif_${Date.now()}`;
    const notifData = {
      id: notifId,
      userId: ride.driver_id,
      title: 'Carpool Seat Reserved',
      message: `${req.user.name} booked a seat for your ride to ${ride.to_location}. Contact: ${req.user.phone}`,
      icon: 'Car',
      link: '/travel',
      time: 'Just now'
    };
    db.prepare(`
      INSERT INTO notifications (id, user_id, title, message, icon, link, read, created_at)
      VALUES (?, ?, ?, ?, ?, ?, 0, ?)
    `).run(notifId, ride.driver_id, notifData.title, notifData.message, notifData.icon, notifData.link, now);

    sendNotificationToUser(ride.driver_id, notifData);
  }

  const updatedRide = db.prepare('SELECT * FROM travel_rides WHERE id = ?').get(id);
  res.json({ success: true, ride: formatRide(updatedRide) });
});

export default router;
