import { Server } from 'socket.io';
import { verifyToken } from './auth.js';
import { db } from './db.js';

let ioInstance = null;

export function initSocket(httpServer) {
  const io = new Server(httpServer, {
    cors: {
      origin: '*',
      methods: ['GET', 'POST', 'PUT', 'DELETE']
    }
  });

  io.use((socket, next) => {
    const token = socket.handshake.auth?.token || socket.handshake.query?.token;
    if (!token) {
      // Allow connection with guest status
      socket.user = null;
      return next();
    }

    const payload = verifyToken(token);
    if (!payload) {
      socket.user = null;
      return next();
    }

    const user = db.prepare('SELECT id, name, role, student_type, hostel_block FROM users WHERE id = ?').get(payload.id);
    if (!user) {
      socket.user = null;
      return next();
    }

    socket.user = user;
    next();
  });

  io.on('connection', (socket) => {
    const user = socket.user;

    // Join general campus broadcast channel
    socket.join('campus:announcements');
    socket.join('campus:feed');

    if (user) {
      // Join personal room for targeted notifications
      socket.join(`user:${user.id}`);
      socket.join(`role:${user.role}`);

      // Join hostel room if hosteller or warden
      if (user.hostel_block) {
        socket.join(`hostel:${user.hostel_block}`);
      }

      // Wardens and Admins join all hostel rooms for oversight
      if (user.role === 'warden' || user.role === 'admin') {
        socket.join('hostel:Hostel Block A');
        socket.join('hostel:Hostel Block B');
        socket.join('hostel:Hostel Block C');
        socket.join('hostel:Hostel Block D');
        socket.join('hostel:All Hostels');
      }

      // Auto-join joined community rooms
      try {
        const joinedClubs = db.prepare('SELECT community_id FROM community_members WHERE user_id = ?').all(user.id);
        for (const club of joinedClubs) {
          socket.join(`community:${club.community_id}`);
        }
      } catch (e) {
        console.error('Error joining community rooms:', e);
      }

      // Auto-join study group rooms
      try {
        const joinedGroups = db.prepare('SELECT group_id FROM group_members WHERE user_id = ?').all(user.id);
        for (const g of joinedGroups) {
          socket.join(`group:${g.group_id}`);
        }
      } catch (e) {
        console.error('Error joining study group rooms:', e);
      }
    }

    // Allow client to dynamically join/leave rooms (e.g. active group chat, event discussion)
    socket.on('join:room', (roomName) => {
      if (typeof roomName === 'string') {
        socket.join(roomName);
      }
    });

    socket.on('leave:room', (roomName) => {
      if (typeof roomName === 'string') {
        socket.leave(roomName);
      }
    });

    socket.on('disconnect', () => {
      // Socket disconnected
    });
  });

  ioInstance = io;
  return io;
}

export function getIO() {
  return ioInstance;
}

// Real-Time Delivery Helpers

export function broadcastHostelNotice(notice) {
  if (!ioInstance) return;

  const block = notice.hostelBlock || notice.hostel_block;

  if (block === 'All Hostels') {
    // Deliver to all hostel block rooms and warden/admin channels
    ioInstance.to('hostel:Hostel Block A')
              .to('hostel:Hostel Block B')
              .to('hostel:Hostel Block C')
              .to('hostel:Hostel Block D')
              .to('role:warden')
              .to('role:admin')
              .emit('hostel:notice_created', notice);
  } else {
    // Targeted ONLY to the specified hostel block and wardens/admins
    ioInstance.to(`hostel:${block}`)
              .to('role:warden')
              .to('role:admin')
              .emit('hostel:notice_created', notice);
  }
}

export function broadcastHostelNoticeUpdate(notice) {
  if (!ioInstance) return;
  ioInstance.emit('hostel:notice_updated', notice);
}

export function broadcastHostelNoticeDelete(noticeId) {
  if (!ioInstance) return;
  ioInstance.emit('hostel:notice_deleted', { id: noticeId });
}

export function broadcastAnnouncement(announcement) {
  if (!ioInstance) return;
  const target = announcement.targetAudience || announcement.target_audience;

  if (target && target !== 'All') {
    if (target === 'Hostellers') {
      ioInstance.to('hostel:Hostel Block A')
                .to('hostel:Hostel Block B')
                .to('hostel:Hostel Block C')
                .to('hostel:Hostel Block D')
                .emit('announcement:created', announcement);
    } else {
      ioInstance.to(`hostel:${target}`)
                .emit('announcement:created', announcement);
    }
  } else {
    ioInstance.to('campus:announcements').emit('announcement:created', announcement);
  }
}

export function sendNotificationToUser(userId, notification) {
  if (!ioInstance) return;
  ioInstance.to(`user:${userId}`).emit('notification:new', notification);
}

export function broadcastGroupMessage(groupId, message) {
  if (!ioInstance) return;
  ioInstance.to(`group:${groupId}`).emit('group:message', message);
}

export function broadcastPostCreated(post) {
  if (!ioInstance) return;
  ioInstance.to('campus:feed').emit('post:created', post);
}

export function broadcastPostLiked(postId, likesCount, userId, isLiked) {
  if (!ioInstance) return;
  ioInstance.to('campus:feed').emit('post:liked', { postId, likesCount, userId, isLiked });
}

export function broadcastCommentAdded(postId, comment) {
  if (!ioInstance) return;
  ioInstance.to('campus:feed').emit('post:comment_added', { postId, comment });
}

export function broadcastEventRSVP(eventId, attendeesCount, userId, isRegistered) {
  if (!ioInstance) return;
  ioInstance.emit('event:rsvp_updated', { eventId, attendeesCount, userId, isRegistered });
}

export function broadcastLostFoundUpdate(item) {
  if (!ioInstance) return;
  ioInstance.emit('lostfound:updated', item);
}
