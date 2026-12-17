# UniLink Campus Community Platform — Upgrade Documentation

## Overview

UniLink (Unified Campus Life) has been upgraded from a client-side prototype into a fully functional, database-backed campus platform with real-time communication, server-side authentication, role-based authorization, and durable SQLite persistence.

All original UI styling, color palettes, fonts, layout systems, and component structures have been preserved exactly as designed.

---

## 1. Architecture & Database

### Database Engine
- **Engine**: Node.js v24 native SQLite (`node:sqlite`) with **Write-Ahead Logging (`WAL`)** mode and **Foreign Keys** enforced.
- **Location**: `server/unilink.db`
- **Security**: No plain-text passwords; all accounts are hashed using `bcryptjs` (salt rounds: 10). Session authentication is handled using HMAC-SHA256 JWT tokens.

### Relational Schema (25 Tables)
1. `users`: Credentials, name, avatar, bio, role (`student`, `warden`, `admin`), student type (`Hosteller`, `Day Scholar`), hostel block (`Hostel Block A`-`D`, `None`), department, year, room number.
2. `hostel_notices`: Notice ID, title, content, priority (`Normal`, `Important`, `Urgent`), issued by, hostel block targeting, category, date timestamps.
3. `hostel_medical_requests`: Medical assistance requests submitted by hostellers.
4. `announcements`: Campus-wide and audience-targeted announcements (`All`, `Hostellers`, `Day Scholars`, or specific block) with attachment links.
5. `notifications`: In-app notification alerts with unread state, recipient user ID, target route link, and icon.
6. `communities`: Clubs and interest groups with category, description, cover image, member count, and owner ID.
7. `community_members`: Join/leave association mapping users to communities.
8. `posts`: Feed posts with text content, image attachments, tags, like counts, and author details.
9. `post_likes`: Prevents duplicate likes; maps users to liked posts.
10. `post_bookmarks`: Saved posts per user.
11. `post_comments`: Discussion threads beneath posts.
12. `post_reports`: Content moderation flag records.
13. `events`: Campus events with date, time, location, organizer, capacity, and cover images.
14. `event_rsvps`: Registration mapping with duplicate prevention.
15. `lost_found`: Lost/Found listings with status (`open`, `resolved`), category, contact information, and date.
16. `lost_found_reports`: Moderation reports on lost/found items.
17. `study_groups`: Subject-specific study circles with course code, schedule, and member count.
18. `group_members`: Memberships in study groups.
19. `group_messages`: Real-time group chat message history.
20. `polls`: Campus opinion polls.
21. `poll_votes`: One-vote-per-user tracking.
22. `suggestions`: Campus feedback and suggestion box.
23. `travel_pools`: Ride-sharing and travel group coordination.
24. `travel_pool_riders`: Joined passengers per ride.
25. `audit_logs`: Immutable security log of administrative actions.

---

## 2. Real-Time Communication (Socket.IO)

### Connection & Authentication
- Socket connections authenticate during handshake via `auth.token` or `query.token`.
- Unauthenticated connections are placed in guest mode with restricted broadcast access.

### Room Scoping & Targeting
| Room Pattern | Purpose |
| :--- | :--- |
| `user:<userId>` | Private notifications and badge counter updates. |
| `hostel:<blockName>` | Targeted hostel notices (e.g., `hostel:Hostel Block B`). |
| `role:warden`, `role:admin` | Oversight stream for hostel notices across all blocks. |
| `campus:announcements` | General campus broadcast feed. |
| `campus:feed` | Live posts, comments, and like updates. |
| `group:<groupId>` | Real-time chat channel for study groups. |

### Socket.IO Event Reference
- `hostel:notice_created`: Emitted to target hostel room when a warden creates a notice.
- `hostel:notice_updated`: Broadcast when a notice is edited.
- `hostel:notice_deleted`: Broadcast when a notice is deleted.
- `notification:new`: Dispatched directly to target `user:<id>` for instant badge increment.
- `announcement:created`: Targeted broadcast to matching student groups.
- `post:created`: Broadcast to `campus:feed`.
- `post:liked`: Real-time like counter synchronization.
- `post:comment_added`: Live comment append in open post modals.
- `event:rsvp_updated`: Live attendee counter update.
- `lostfound:updated`: Live listing status synchronization.
- `group:message`: Real-time chat message broadcast in study group rooms.

---

## 3. Seed Demo Accounts

All demo accounts share the default password: **`admin123`**

| Name | Role | Student Type / Hostel | Email | Password |
| :--- | :--- | :--- | :--- | :--- |
| **Aarav Sharma** | `student` | Hosteller (Hostel Block B) | `aarav.sharma@campus.edu` | `admin123` |
| **Rohan Gupta** | `student` | Hosteller (Hostel Block A) | `rohan.gupta@campus.edu` | `admin123` |
| **Priya Patel** | `student` | Day Scholar | `priya.patel@campus.edu` | `admin123` |
| **Dr. K. S. Rao** | `warden` | Warden (Hostel Block B) | `warden.b@campus.edu` | `admin123` |
| **Prof. M. Verma** | `warden` | Warden (Hostel Block A) | `warden.a@campus.edu` | `admin123` |
| **Dean of Student Affairs** | `admin` | Administrator | `admin@campus.edu` | `admin123` |

> Note: A convenient **Demo Role dropdown switcher** is embedded directly in the top navigation bar, allowing immediate switching between students, wardens, and admins without manual re-typing.

---

## 4. Completed Feature Modules

1. **Authentication & Authorization**
   - Role-based route guards (`requireAuth`, `requireWarden`, `requireAdmin`).
   - Privilege escalation blocked: Registration enforces `student` role.
   - Day Scholar vs Hosteller dynamic switching in user profile.
2. **HostelConnect**
   - Warden notice creation, editing, and deletion.
   - Targeted room broadcasting to specific hostel blocks.
   - Student filtering: Students only see notices for their own block or "All Hostels".
   - Live synchronization indicator and persistent offline history retrieval.
3. **Notifications**
   - Instant badge updates across all actions (likes, comments, notices, announcements).
   - "Mark as read" and "Mark all as read" with persistent DB storage.
4. **Campus Announcements**
   - Admin-exclusive publishing with priority levels and target audience scoping.
5. **Communities & Posts**
   - Create communities, join/leave memberships with accurate counters.
   - Create posts with image uploads, tags, and rich formatting.
   - Real-time likes, persistent bookmarks, and nested comments.
6. **Events & Registrations**
   - Create events, view details, and toggle RSVP registrations.
   - Duplicate RSVP prevention and live participant count tracking.
7. **Lost and Found**
   - Create lost and found item listings with categories, dates, and contact information.
   - Item status toggling (`open` <-> `resolved`).
8. **Study Groups**
   - Browse groups, join/leave memberships.
   - Built-in real-time group chat with persistence.
9. **Global Search**
   - Unified cross-module search across communities, posts, events, announcements, and lost & found listings with permission filters.
10. **User Dashboard (Profile)**
    - Integrated dashboard displaying user's registered events, joined clubs, hostel notices, announcements, and bookmarks.
11. **Admin & Moderation Console**
    - Accessible at `/admin` for administrators.
    - User account management and role promotion/demotion.
    - Reported content review and moderation resolution.
    - Real-time audit log tracking administrative activities.

---

## 5. Verification & Testing

Two automated test suites are provided in the repository:

### 1. Multi-Session Real-Time Verification
Simulates two separate concurrent browser sessions: Warden publishing a notice and Student receiving it without page reload.
```bash
node test_multisession_realtime.js
```
- **Result**: 100% Pass (Verified targeted delivery to Block B student, verified isolation for Block A student, verified instant notification badge, and verified persistence across reconnection).

### 2. Comprehensive Integration Suite
Tests the complete API surface (Auth, Posts, Comments, RSVPs, Lost & Found, Groups, Search, Admin Stats, Audit Logs):
```bash
node test_integration.js
```
- **Result**: 100% Pass across all 8 feature modules.

---

## 6. How to Run Locally

### Start Development Server
Runs both Express backend (port 5000) and Vite frontend (port 5173) concurrently:
```bash
npm run dev
```

### Production Build
```bash
npm run build
```
Client output is generated into `dist/`.
