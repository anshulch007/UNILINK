import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';

import { initDatabase } from './db.js';
import { initSocket } from './socket.js';

import authRoutes from './routes/auth.js';
import hostelRoutes from './routes/hostel.js';
import announcementsRoutes from './routes/announcements.js';
import postsRoutes from './routes/posts.js';
import communitiesRoutes from './routes/communities.js';
import eventsRoutes from './routes/events.js';
import lostFoundRoutes from './routes/lostFound.js';
import groupsRoutes from './routes/groups.js';
import pollsRoutes from './routes/polls.js';
import suggestionsRoutes from './routes/suggestions.js';
import travelRoutes from './routes/travel.js';
import notificationsRoutes from './routes/notifications.js';
import searchRoutes from './routes/search.js';
import adminRoutes from './routes/admin.js';
import uploadsRoutes from './routes/uploads.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Initialize SQLite database and seed initial data
initDatabase();

const app = express();
const httpServer = http.createServer(app);

// Initialize Socket.IO with WebSocket server
initSocket(httpServer);

// Global middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Static file serving for uploads
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'UniLink Campus API', timestamp: new Date().toISOString() });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/hostel', hostelRoutes);
app.use('/api/announcements', announcementsRoutes);
app.use('/api/posts', postsRoutes);
app.use('/api/communities', communitiesRoutes);
app.use('/api/events', eventsRoutes);
app.use('/api/lost-found', lostFoundRoutes);
app.use('/api/groups', groupsRoutes);
app.use('/api/polls', pollsRoutes);
app.use('/api/suggestions', suggestionsRoutes);
app.use('/api/travel', travelRoutes);
app.use('/api/notifications', notificationsRoutes);
app.use('/api/search', searchRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/upload', uploadsRoutes);

// Global error handler
app.use((err, req, res, next) => {
  console.error('API Error:', err);
  res.status(err.status || 500).json({ error: err.message || 'Internal Server Error' });
});

const PORT = process.env.PORT || 5000;
httpServer.listen(PORT, () => {
  console.log(`UniLink Backend Server running on http://localhost:${PORT}`);
});

export { app, httpServer };
