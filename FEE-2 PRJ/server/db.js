import { DatabaseSync } from 'node:sqlite';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import bcrypt from 'bcryptjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DB_PATH = path.join(__dirname, 'unilink.db');

export const db = new DatabaseSync(DB_PATH);

// Enable WAL mode and foreign keys for high performance and integrity
db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA foreign_keys = ON;');

export function initDatabase() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'student',
      student_type TEXT DEFAULT 'Day Scholar',
      branch TEXT,
      semester TEXT,
      roll_number TEXT,
      hostel_block TEXT,
      room_number TEXT,
      commute_route TEXT,
      phone TEXT,
      bio TEXT,
      avatar TEXT,
      badges TEXT DEFAULT '[]',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS communities (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      icon TEXT,
      banner TEXT,
      description TEXT,
      lead TEXT,
      created_by TEXT,
      tags TEXT DEFAULT '[]',
      rules TEXT DEFAULT '[]',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS community_members (
      community_id TEXT NOT NULL,
      user_id TEXT NOT NULL,
      joined_at TEXT NOT NULL,
      PRIMARY KEY (community_id, user_id),
      FOREIGN KEY (community_id) REFERENCES communities(id) ON DELETE CASCADE,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS posts (
      id TEXT PRIMARY KEY,
      author_id TEXT NOT NULL,
      author_name TEXT NOT NULL,
      author_avatar TEXT,
      author_branch TEXT,
      community_id TEXT,
      community_name TEXT,
      category TEXT NOT NULL,
      content TEXT NOT NULL,
      image TEXT,
      tags TEXT DEFAULT '[]',
      likes_count INTEGER DEFAULT 0,
      reported INTEGER DEFAULT 0,
      report_reason TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS post_likes (
      post_id TEXT NOT NULL,
      user_id TEXT NOT NULL,
      PRIMARY KEY (post_id, user_id),
      FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS post_saves (
      post_id TEXT NOT NULL,
      user_id TEXT NOT NULL,
      PRIMARY KEY (post_id, user_id),
      FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS post_comments (
      id TEXT PRIMARY KEY,
      post_id TEXT NOT NULL,
      author_id TEXT NOT NULL,
      author_name TEXT NOT NULL,
      author_avatar TEXT,
      text TEXT NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE,
      FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS events (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      category TEXT NOT NULL,
      banner TEXT,
      date TEXT NOT NULL,
      time TEXT NOT NULL,
      venue TEXT NOT NULL,
      organizer TEXT NOT NULL,
      organizer_id TEXT,
      prize_pool TEXT,
      description TEXT,
      eligibility TEXT,
      schedule TEXT DEFAULT '[]',
      contact_email TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS event_registrations (
      event_id TEXT NOT NULL,
      user_id TEXT NOT NULL,
      registered_at TEXT NOT NULL,
      PRIMARY KEY (event_id, user_id),
      FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS announcements (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      content TEXT NOT NULL,
      category TEXT NOT NULL,
      priority TEXT NOT NULL DEFAULT 'Regular',
      issued_by TEXT NOT NULL,
      issued_by_id TEXT,
      target_audience TEXT DEFAULT 'All',
      pinned INTEGER DEFAULT 0,
      date TEXT NOT NULL,
      attachments TEXT DEFAULT '[]',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS hostel_notices (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      content TEXT NOT NULL,
      priority TEXT NOT NULL DEFAULT 'Medium',
      issued_by TEXT NOT NULL,
      issued_by_id TEXT NOT NULL,
      hostel_block TEXT NOT NULL DEFAULT 'All Hostels',
      category TEXT DEFAULT 'General',
      date TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS notifications (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      title TEXT NOT NULL,
      message TEXT NOT NULL,
      icon TEXT DEFAULT 'Bell',
      link TEXT DEFAULT '/',
      read INTEGER DEFAULT 0,
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS lost_found (
      id TEXT PRIMARY KEY,
      type TEXT NOT NULL,
      title TEXT NOT NULL,
      category TEXT NOT NULL,
      location TEXT NOT NULL,
      date TEXT NOT NULL,
      contact_name TEXT NOT NULL,
      contact_phone TEXT NOT NULL,
      image TEXT,
      description TEXT NOT NULL,
      status TEXT DEFAULT 'Open',
      user_id TEXT NOT NULL,
      reported INTEGER DEFAULT 0,
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS study_groups (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      type TEXT DEFAULT 'Public',
      category TEXT DEFAULT 'Study',
      description TEXT,
      avatar TEXT,
      creator_id TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS group_members (
      group_id TEXT NOT NULL,
      user_id TEXT NOT NULL,
      joined_at TEXT NOT NULL,
      PRIMARY KEY (group_id, user_id),
      FOREIGN KEY (group_id) REFERENCES study_groups(id) ON DELETE CASCADE,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS group_messages (
      id TEXT PRIMARY KEY,
      group_id TEXT NOT NULL,
      sender_id TEXT NOT NULL,
      sender_name TEXT NOT NULL,
      sender_avatar TEXT,
      text TEXT NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (group_id) REFERENCES study_groups(id) ON DELETE CASCADE,
      FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS polls (
      id TEXT PRIMARY KEY,
      question TEXT NOT NULL,
      created_by TEXT NOT NULL,
      created_by_id TEXT,
      expires_in TEXT DEFAULT '7 days left',
      tags TEXT DEFAULT '[]',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS poll_options (
      id TEXT PRIMARY KEY,
      poll_id TEXT NOT NULL,
      text TEXT NOT NULL,
      votes INTEGER DEFAULT 0,
      FOREIGN KEY (poll_id) REFERENCES polls(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS poll_votes (
      poll_id TEXT NOT NULL,
      user_id TEXT NOT NULL,
      option_id TEXT NOT NULL,
      PRIMARY KEY (poll_id, user_id),
      FOREIGN KEY (poll_id) REFERENCES polls(id) ON DELETE CASCADE,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (option_id) REFERENCES poll_options(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS suggestions (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      category TEXT NOT NULL,
      content TEXT NOT NULL,
      author TEXT DEFAULT 'Anonymous Student',
      date TEXT,
      status TEXT DEFAULT 'Under Review',
      admin_note TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS suggestion_upvotes (
      suggestion_id TEXT NOT NULL,
      user_id TEXT NOT NULL,
      PRIMARY KEY (suggestion_id, user_id),
      FOREIGN KEY (suggestion_id) REFERENCES suggestions(id) ON DELETE CASCADE,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS travel_rides (
      id TEXT PRIMARY KEY,
      type TEXT DEFAULT 'Offering Ride',
      driver_name TEXT NOT NULL,
      driver_avatar TEXT,
      driver_id TEXT NOT NULL,
      from_location TEXT NOT NULL,
      to_location TEXT NOT NULL,
      date TEXT NOT NULL,
      time TEXT NOT NULL,
      vehicle_type TEXT NOT NULL,
      total_seats INTEGER NOT NULL,
      available_seats INTEGER NOT NULL,
      fare_per_person TEXT,
      contact_phone TEXT,
      notes TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS ride_passengers (
      ride_id TEXT NOT NULL,
      user_id TEXT NOT NULL,
      passenger_name TEXT NOT NULL,
      booked_at TEXT NOT NULL,
      PRIMARY KEY (ride_id, user_id),
      FOREIGN KEY (ride_id) REFERENCES travel_rides(id) ON DELETE CASCADE,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS medical_requests (
      id TEXT PRIMARY KEY,
      student_id TEXT NOT NULL,
      student_name TEXT NOT NULL,
      hostel_block TEXT NOT NULL,
      room_number TEXT NOT NULL,
      urgency TEXT NOT NULL,
      type TEXT NOT NULL,
      symptoms TEXT NOT NULL,
      status TEXT DEFAULT 'Request Received',
      handled_by TEXT DEFAULT 'Warden On-Duty & Health Center',
      created_at TEXT NOT NULL,
      FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS audit_logs (
      id TEXT PRIMARY KEY,
      action TEXT NOT NULL,
      performed_by TEXT NOT NULL,
      performed_by_id TEXT NOT NULL,
      target_type TEXT,
      target_id TEXT,
      details TEXT,
      timestamp TEXT NOT NULL
    );
  `);

  seedInitialData();
}

function seedInitialData() {
  const userCount = db.prepare('SELECT COUNT(*) as count FROM users').get().count;
  if (userCount > 0) return;

  console.log('Seeding initial data into SQLite database...');
  const defaultPasswordHash = bcrypt.hashSync('admin123', 10);
  const now = new Date().toISOString();

  // Insert Users (Students, Wardens, Admin)
  const users = [
    {
      id: 'u1',
      name: 'Aarav Sharma',
      email: 'aarav.sharma@campus.edu',
      password_hash: defaultPasswordHash,
      role: 'student',
      student_type: 'Hosteller',
      branch: 'Computer Science & Engineering',
      semester: '6th Semester (3rd Year)',
      roll_number: '22BCS084',
      hostel_block: 'Hostel Block B',
      room_number: '304',
      commute_route: null,
      phone: '+91 98765 43210',
      bio: 'Full-stack enthusiast, open-source contributor & GDSC Core Member. Building scalable student tools.',
      avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=200&auto=format&fit=crop&q=80',
      badges: JSON.stringify(['Top Contributor', 'Hackathon Finalist', 'Hostel Rep'])
    },
    {
      id: 'u2',
      name: 'Priya Patel',
      email: 'priya.patel@campus.edu',
      password_hash: defaultPasswordHash,
      role: 'student',
      student_type: 'Day Scholar',
      branch: 'Electronics & Communication',
      semester: '4th Semester (2nd Year)',
      roll_number: '23BEC042',
      hostel_block: null,
      room_number: null,
      commute_route: 'University Bus Route #4 (South City)',
      phone: '+91 98123 45678',
      bio: 'IoT builder, VLSI nerd & music society coordinator. Love jamming on keyboards.',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&auto=format&fit=crop&q=80',
      badges: JSON.stringify(['Music Lead', "Dean's Honor List"])
    },
    {
      id: 'u3',
      name: 'Rohan Gupta',
      email: 'rohan.gupta@campus.edu',
      password_hash: defaultPasswordHash,
      role: 'student',
      student_type: 'Hosteller',
      branch: 'Mechanical Engineering',
      semester: '8th Semester (4th Year)',
      roll_number: '21BME019',
      hostel_block: 'Hostel Block A',
      room_number: '112',
      commute_route: null,
      phone: '+91 97654 32109',
      bio: 'Formula Student chassis lead, Campus Cricket Team Captain. Placement ready!',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80',
      badges: JSON.stringify(['Sports Captain', 'Formula Student'])
    },
    {
      id: 'u4',
      name: 'Sneha Reddy',
      email: 'sneha.reddy@campus.edu',
      password_hash: defaultPasswordHash,
      role: 'student',
      student_type: 'Day Scholar',
      branch: 'Information Technology',
      semester: '6th Semester (3rd Year)',
      roll_number: '22BIT055',
      hostel_block: null,
      room_number: null,
      commute_route: 'Metro Line 3 + Shuttle',
      phone: '+91 98321 65498',
      bio: 'UI/UX Designer & AI researcher. Passionate about human-computer interaction.',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80',
      badges: JSON.stringify(['UI Guru', 'Design Club Head'])
    },
    {
      id: 'w1',
      name: 'Dr. K. S. Rao',
      email: 'warden.b@campus.edu',
      password_hash: defaultPasswordHash,
      role: 'warden',
      student_type: 'Hosteller',
      branch: 'Hostel Administration',
      semester: 'Faculty / Staff',
      roll_number: 'WARDEN-B01',
      hostel_block: 'Hostel Block B',
      room_number: 'Warden Office G01',
      commute_route: null,
      phone: '+91 11 2789 2201',
      bio: 'Chief Warden for Hostel Block B. Ensuring resident welfare, security and disciplined living.',
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200&auto=format&fit=crop&q=80',
      badges: JSON.stringify(['Chief Warden', 'Block B Authority'])
    },
    {
      id: 'w2',
      name: 'Prof. Meenakshi Sundaram',
      email: 'warden.a@campus.edu',
      password_hash: defaultPasswordHash,
      role: 'warden',
      student_type: 'Hosteller',
      branch: 'Hostel Administration',
      semester: 'Faculty / Staff',
      roll_number: 'WARDEN-A01',
      hostel_block: 'Hostel Block A',
      room_number: 'Warden Office G02',
      commute_route: null,
      phone: '+91 11 2789 2202',
      bio: 'Resident Warden for Hostel Block A. Available for student guidance and hostel management.',
      avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=200&auto=format&fit=crop&q=80',
      badges: JSON.stringify(['Warden', 'Block A Authority'])
    },
    {
      id: 'admin1',
      name: 'Dean of Student Affairs',
      email: 'admin@campus.edu',
      password_hash: defaultPasswordHash,
      role: 'admin',
      student_type: 'Day Scholar',
      branch: 'University Directorate',
      semester: 'Dean Office',
      roll_number: 'ADMIN-DSA01',
      hostel_block: null,
      room_number: 'Admin Block 101',
      commute_route: null,
      phone: '+91 11 2789 2000',
      bio: 'Official Administrative Account for UniLink. Managing campus safety, approvals, notices, and student welfare.',
      avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=200&auto=format&fit=crop&q=80',
      badges: JSON.stringify(['Campus Admin', 'Dean of Students', 'Superuser'])
    }
  ];

  const insertUser = db.prepare(`
    INSERT INTO users (id, name, email, password_hash, role, student_type, branch, semester, roll_number, hostel_block, room_number, commute_route, phone, bio, avatar, badges, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  for (const u of users) {
    insertUser.run(u.id, u.name, u.email, u.password_hash, u.role, u.student_type, u.branch, u.semester, u.roll_number, u.hostel_block, u.room_number, u.commute_route, u.phone, u.bio, u.avatar, u.badges, now, now);
  }

  // Insert Communities
  const communities = [
    {
      id: 'c1',
      name: 'Coding Club & Open Source',
      category: 'Technical',
      icon: 'Code2',
      banner: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=600&auto=format&fit=crop&q=80',
      description: 'Hub for algorithm challenges, web/app developers, competitive programming, and open-source contributions.',
      lead: 'Aarav Sharma',
      created_by: 'u1',
      tags: JSON.stringify(['WebDev', 'DSA', 'CP', 'OpenSource']),
      rules: JSON.stringify(['Be respectful', 'Share code with markdown snippets', 'No plagiarism'])
    },
    {
      id: 'c2',
      name: 'Robotics & Embedded Systems',
      category: 'Technical',
      icon: 'Cpu',
      banner: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=600&auto=format&fit=crop&q=80',
      description: 'Hands-on robotics, Arduino/ESP32, ROS, drones, and national combat robotics competitions.',
      lead: 'Priya Patel & Rohan Gupta',
      created_by: 'u2',
      tags: JSON.stringify(['Arduino', 'ROS', 'Drones', 'IoT']),
      rules: JSON.stringify(['Lab safety first', 'Return borrowed components', 'Project updates weekly'])
    },
    {
      id: 'c3',
      name: 'IOS Development Club',
      category: 'Technical',
      icon: 'Globe',
      banner: 'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=600&auto=format&fit=crop&q=80',
      description: 'University chapter for Swift, SwiftUI and mobile apps. Organizing Apple jams, hackathons and sprints.',
      lead: 'Sneha Reddy',
      created_by: 'u4',
      tags: JSON.stringify(['Swift', 'SwiftUI', 'iOS', 'SolutionChallenge']),
      rules: JSON.stringify(['Active participation', 'Community first'])
    },
    {
      id: 'c4',
      name: 'Crescendo Music Society',
      category: 'Cultural',
      icon: 'Music',
      banner: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=600&auto=format&fit=crop&q=80',
      description: 'Vocalists, instrumentalists, bands, and sound engineers. Weekly jam sessions in Old Audi Room 4.',
      lead: 'Priya Patel',
      created_by: 'u2',
      tags: JSON.stringify(['Jamming', 'Bands', 'Acoustic', 'BattleOfBands']),
      rules: JSON.stringify(['Handle instruments with care', 'Keep noise levels regulated post 9 PM'])
    },
    {
      id: 'c5',
      name: 'Canvas & Strokes (Design Guild)',
      category: 'Creative',
      icon: 'Palette',
      banner: 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=600&auto=format&fit=crop&q=80',
      description: 'Graphic designers, 3D artists, UI/UX researchers, and traditional painters making college visuals stunning.',
      lead: 'Sneha Reddy',
      created_by: 'u4',
      tags: JSON.stringify(['Figma', 'Blender', 'PosterDesign', 'Sketching']),
      rules: JSON.stringify(['Constructive critique only', 'Credit source inspirations'])
    },
    {
      id: 'c6',
      name: 'Orators & Debating League',
      category: 'Literary',
      icon: 'Mic2',
      banner: 'https://images.unsplash.com/photo-1475721027785-f74eccf877e2?w=600&auto=format&fit=crop&q=80',
      description: 'Parliamentary debate, Model United Nations (MUN), public speaking workshops, and inter-college declamations.',
      lead: 'Aarav Sharma',
      created_by: 'u1',
      tags: JSON.stringify(['MUN', 'ParliamentaryDebate', 'Extempore', 'YouthParliament']),
      rules: JSON.stringify(['Adhere to parliamentary decorum', 'Strictly no hate speech'])
    }
  ];

  const insertCommunity = db.prepare(`
    INSERT INTO communities (id, name, category, icon, banner, description, lead, created_by, tags, rules, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const c of communities) {
    insertCommunity.run(c.id, c.name, c.category, c.icon, c.banner, c.description, c.lead, c.created_by, c.tags, c.rules, now);
  }

  // Insert Community Members
  const insertMember = db.prepare(`INSERT INTO community_members (community_id, user_id, joined_at) VALUES (?, ?, ?)`);
  const initialMemberships = [
    ['c1', 'u1'], ['c2', 'u1'], ['c3', 'u1'],
    ['c2', 'u2'], ['c4', 'u2'], ['c6', 'u2'],
    ['c2', 'u3'], ['c1', 'u3'],
    ['c1', 'u4'], ['c5', 'u4']
  ];
  for (const [cid, uid] of initialMemberships) {
    insertMember.run(cid, uid, now);
  }

  // Insert Initial Posts
  const posts = [
    {
      id: 'p1',
      author_id: 'u1',
      author_name: 'Aarav Sharma',
      author_avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=200&auto=format&fit=crop&q=80',
      author_branch: 'Computer • 6th (Hosteller)',
      community_id: 'c1',
      community_name: 'Coding Club & Open Source',
      category: 'Tech',
      content: '🚀 Open-source contribution drive is officially kickstarting this weekend! We have 14 beginner-friendly GitHub repos curated for React, Python, and Rust. Perfect chance to earn your first Hacktoberfest / GDSC swags.',
      image: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800&auto=format&fit=crop&q=80',
      tags: JSON.stringify(['OpenSource', 'WebDev', 'React']),
      likes_count: 24,
      created_at: now
    },
    {
      id: 'p2',
      author_id: 'u2',
      author_name: 'Priya Patel',
      author_avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&auto=format&fit=crop&q=80',
      author_branch: 'Electronics • 4th (Day Scholar)',
      community_id: 'c4',
      community_name: 'Crescendo Music Society',
      category: 'Cultural',
      content: '🎸 Auditions for Crescendo Annual Battle of Bands are LIVE! Looking for 1 rhythm bassist, 1 synthesizer/keyboard player, and 2 backing vocalists. Practice sessions held in Old Audi after 5 PM.',
      image: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=800&auto=format&fit=crop&q=80',
      tags: JSON.stringify(['Auditions', 'Music', 'BattleOfBands']),
      likes_count: 18,
      created_at: now
    },
    {
      id: 'p3',
      author_id: 'u3',
      author_name: 'Rohan Gupta',
      author_avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80',
      author_branch: 'Mechanical • 8th (Hosteller)',
      community_id: null,
      community_name: 'General Campus',
      category: 'Academic',
      content: '📚 Uploaded comprehensive handwritten summary notes for Finite Element Analysis (FEA) and Heat Transfer Unit 3 & 4 in the Mechanical Study group. Scanned PDF includes all past 5-year solved numericals!',
      image: null,
      tags: JSON.stringify(['ExamPrep', 'Mechanical', 'Notes']),
      likes_count: 42,
      created_at: now
    }
  ];

  const insertPost = db.prepare(`
    INSERT INTO posts (id, author_id, author_name, author_avatar, author_branch, community_id, community_name, category, content, image, tags, likes_count, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const p of posts) {
    insertPost.run(p.id, p.author_id, p.author_name, p.author_avatar, p.author_branch, p.community_id, p.community_name, p.category, p.content, p.image, p.tags, p.likes_count, p.created_at, p.created_at);
  }

  // Insert initial comments
  const insertComment = db.prepare(`
    INSERT INTO post_comments (id, post_id, author_id, author_name, author_avatar, text, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  insertComment.run('c_1', 'p1', 'u2', 'Priya Patel', 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&auto=format&fit=crop&q=80', 'Count me in for the frontend and documentation issues!', now);
  insertComment.run('c_2', 'p1', 'u3', 'Rohan Gupta', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80', 'Can mechanical 4th years contribute to Python scripts?', now);

  // Insert Events
  const events = [
    {
      id: 'e1',
      title: 'HackCampus 2026: 36-Hour National Hackathon',
      category: 'Technical',
      banner: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800&auto=format&fit=crop&q=80',
      date: '2026-09-18',
      time: '09:00 AM',
      venue: 'Main Sports Complex & Central Computing Labs',
      organizer: 'GDSC & Coding Club',
      organizer_id: 'u1',
      prize_pool: '₹1,50,000 Cash + Cloud Credits',
      description: 'Annual flagship hackathon featuring Web3, AI/ML, Climate Tech, and Assistive Tech tracks. Mentorship from alumni engineers at Google, Microsoft, and top startups. Free food, snacks, midnight pizza, and hackathon tees!',
      eligibility: 'Open to all university students across all semesters and branches. Teams of 2 to 4 members.',
      schedule: JSON.stringify([
        { time: '09:00 AM', title: 'Check-in, breakfast & registration desk' },
        { time: '11:00 AM', title: 'Opening ceremony & problem statement reveal' },
        { time: '12:00 PM', title: 'Hacking commences' },
        { time: '09:00 PM', title: 'Mentorship round 1' }
      ]),
      contact_email: 'hackcampus@campus.edu'
    },
    {
      id: 'e2',
      title: 'AuraFest 2026: Annual Inter-College Cultural Carnival',
      category: 'Cultural',
      banner: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=800&auto=format&fit=crop&q=80',
      date: '2026-10-04',
      time: '04:30 PM',
      venue: 'Open Air Amphitheatre',
      organizer: 'University Cultural Council',
      organizer_id: 'u2',
      prize_pool: 'Trophies, Citations & Cash Prizes',
      description: '3 days of electrifying concerts, stage plays, street dance battles, western acoustic solos, fashion runway, and celebrity star night.',
      eligibility: 'All students with valid university ID card.',
      schedule: JSON.stringify([
        { time: '04:30 PM', title: 'Stage Play Finals' },
        { time: '07:00 PM', title: 'Battle of the Bands' },
        { time: '09:00 PM', title: 'DJ Night' }
      ]),
      contact_email: 'aurafest@campus.edu'
    }
  ];

  const insertEvent = db.prepare(`
    INSERT INTO events (id, title, category, banner, date, time, venue, organizer, organizer_id, prize_pool, description, eligibility, schedule, contact_email, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const e of events) {
    insertEvent.run(e.id, e.title, e.category, e.banner, e.date, e.time, e.venue, e.organizer, e.organizer_id, e.prize_pool, e.description, e.eligibility, e.schedule, e.contact_email, now, now);
  }

  // Insert event registrations
  const insertReg = db.prepare(`INSERT INTO event_registrations (event_id, user_id, registered_at) VALUES (?, ?, ?)`);
  insertReg.run('e1', 'u1', now);
  insertReg.run('e1', 'u2', now);
  insertReg.run('e2', 'u2', now);

  // Insert Announcements
  const announcements = [
    {
      id: 'a1',
      title: 'Mid-Semester Examination Schedule Autumn 2026 Released',
      content: 'The Office of the Controller of Examinations has published the final datesheet for all B.Tech, M.Tech, and MBA mid-term examinations commencing September 28, 2026. Hall tickets will be issued through student portal next Monday.',
      category: 'Academic',
      priority: 'Urgent',
      issued_by: "Office of Controller of Examinations",
      issued_by_id: 'admin1',
      target_audience: 'All',
      pinned: 1,
      date: 'August 24, 2026',
      attachments: JSON.stringify(['Mid_Term_Datesheet_Autumn_2026.pdf', 'Exam_Guidelines_Annexure_A.pdf'])
    },
    {
      id: 'a2',
      title: 'Campus Wi-Fi Upgrade & 10 Gbps Fiber Switchover Maintenance',
      content: 'Central IT Services will be upgrading core backbone switches in the Academic Complex and Hostel Blocks this Saturday between 02:00 AM and 05:00 AM. Campus internet and eduroam will experience intermittent downtime during this window.',
      category: 'IT Support',
      priority: 'Important',
      issued_by: 'Central IT Infrastructure Center',
      issued_by_id: 'admin1',
      target_audience: 'All',
      pinned: 0,
      date: 'August 22, 2026',
      attachments: JSON.stringify([])
    }
  ];

  const insertAnnouncement = db.prepare(`
    INSERT INTO announcements (id, title, content, category, priority, issued_by, issued_by_id, target_audience, pinned, date, attachments, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const a of announcements) {
    insertAnnouncement.run(a.id, a.title, a.content, a.category, a.priority, a.issued_by, a.issued_by_id, a.target_audience, a.pinned, a.date, a.attachments, now);
  }

  // Insert Hostel Notices
  const hostelNotices = [
    {
      id: 'hn1',
      title: 'Hostel Gate Timing & Night Biometric Attendance Rules',
      content: 'All resident students must mark their biometric attendance in their respective block lobbies between 09:30 PM and 10:15 PM daily. Late entry past 10:00 PM requires approved digital gate pass from parent/guardian.',
      priority: 'High',
      issued_by: 'Chief Warden (Boys & Girls Hostels)',
      issued_by_id: 'w1',
      hostel_block: 'All Hostels',
      category: 'Rules & Gate',
      date: 'August 21, 2026'
    },
    {
      id: 'hn2',
      title: 'Overhead Water Tank Cleaning & Maintenance in Block B',
      content: 'Routine cleaning of solar geysers and overhead water reservoirs in Block B will take place this Saturday from 10:00 AM to 01:00 PM. Water supply will resume normally by 1:30 PM.',
      priority: 'Medium',
      issued_by: 'Hostel Maintenance Supervisor',
      issued_by_id: 'w1',
      hostel_block: 'Hostel Block B',
      category: 'Maintenance',
      date: 'August 20, 2026'
    },
    {
      id: 'hn3',
      title: 'Hostel Common Room Table Tennis & TV Room Upgraded in Block A',
      content: 'New Stag Table Tennis tables, indoor carrom boards, and 65-inch 4K smart screens have been installed in Block A Common Rooms. Please maintain discipline and keep equipment tidy.',
      priority: 'Low',
      issued_by: 'Student Hostel Representative Council',
      issued_by_id: 'w2',
      hostel_block: 'Hostel Block A',
      category: 'General',
      date: 'August 18, 2026'
    }
  ];

  const insertNotice = db.prepare(`
    INSERT INTO hostel_notices (id, title, content, priority, issued_by, issued_by_id, hostel_block, category, date, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const n of hostelNotices) {
    insertNotice.run(n.id, n.title, n.content, n.priority, n.issued_by, n.issued_by_id, n.hostel_block, n.category, n.date, now, now);
  }

  // Insert Notifications
  const notifications = [
    {
      id: 'notif1',
      user_id: 'u1',
      title: 'Post Liked',
      message: 'Priya Patel and 3 others liked your open-source roadmap post.',
      icon: 'Heart',
      link: '/',
      read: 0,
      created_at: now
    },
    {
      id: 'notif2',
      user_id: 'u1',
      title: 'Important Exam Notice',
      message: 'Office of the Controller of Examinations released Mid-Term schedules.',
      icon: 'Bell',
      link: '/announcements',
      read: 0,
      created_at: now
    },
    {
      id: 'notif3',
      user_id: 'u1',
      title: 'Hostel Gate Timing Reminder',
      message: 'Biometric attendance window opens at 09:30 PM.',
      icon: 'ShieldAlert',
      link: '/hostel/notices',
      read: 1,
      created_at: now
    }
  ];

  const insertNotif = db.prepare(`
    INSERT INTO notifications (id, user_id, title, message, icon, link, read, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const notif of notifications) {
    insertNotif.run(notif.id, notif.user_id, notif.title, notif.message, notif.icon, notif.link, notif.read, notif.created_at);
  }

  // Insert Lost & Found
  const lostFound = [
    {
      id: 'lf1',
      type: 'Lost',
      title: 'Texas Instruments TI-84 Plus Graphic Calculator',
      category: 'Electronics',
      location: 'Central Library, 2nd Floor Reading Hall Desk #14',
      date: '2026-08-23',
      contact_name: 'Aarav Sharma',
      contact_phone: '+91 98765 43210',
      image: 'https://images.unsplash.com/photo-1594980596870-8aa52a78d8cd?w=500&auto=format&fit=crop&q=80',
      description: 'Black calculator with a small GitHub octocat sticker on the sliding plastic cover. Slipped out of bag during Calculus tutorial study.',
      status: 'Open',
      user_id: 'u1'
    },
    {
      id: 'lf2',
      type: 'Found',
      title: 'Set of 3 Godrej Keys with Yamaha Metallic Keychain',
      category: 'Keys & ID',
      location: 'Hostel Block B Mess Washbasin Counter',
      date: '2026-08-22',
      contact_name: 'Security Office Main Gate',
      contact_phone: '+91 11 2789 2001',
      image: 'https://images.unsplash.com/photo-1582139329536-e7284fece509?w=500&auto=format&fit=crop&q=80',
      description: 'Found lying near the mess hand-wash area after dinner. Submitted to Block B security desk.',
      status: 'Resolved',
      user_id: 'u3'
    }
  ];

  const insertLF = db.prepare(`
    INSERT INTO lost_found (id, type, title, category, location, date, contact_name, contact_phone, image, description, status, user_id, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const lf of lostFound) {
    insertLF.run(lf.id, lf.type, lf.title, lf.category, lf.location, lf.date, lf.contact_name, lf.contact_phone, lf.image, lf.description, lf.status, lf.user_id, now);
  }

  // Insert Study Groups
  const studyGroups = [
    {
      id: 'g1',
      name: 'Compiler Design & Automata',
      type: 'Public',
      category: 'Study',
      description: 'Discussion group for 6th Sem CS students. Tackling LR(1) parsers, syntax-directed translation, and lab assignments.',
      avatar: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=150&auto=format&fit=crop&q=80',
      creator_id: 'u1'
    },
    {
      id: 'g2',
      name: 'Gate 2027 Study Circle',
      type: 'Public',
      category: 'Academic',
      description: 'Daily numerical practice, standard reference books, mock test series discussion for CS & ECE aspirants.',
      avatar: 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=150&auto=format&fit=crop&q=80',
      creator_id: 'u2'
    },
    {
      id: 'g3',
      name: 'Hostel Block B Common Room & TT',
      type: 'Public',
      category: 'Hostel',
      description: 'Official floor coordination, late night canteen snacks pool, and weekend table tennis championships.',
      avatar: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=150&auto=format&fit=crop&q=80',
      creator_id: 'u1'
    }
  ];

  const insertGroup = db.prepare(`
    INSERT INTO study_groups (id, name, type, category, description, avatar, creator_id, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const g of studyGroups) {
    insertGroup.run(g.id, g.name, g.type, g.category, g.description, g.avatar, g.creator_id, now);
  }

  const insertGMember = db.prepare(`INSERT INTO group_members (group_id, user_id, joined_at) VALUES (?, ?, ?)`);
  insertGMember.run('g1', 'u1', now);
  insertGMember.run('g1', 'u4', now);
  insertGMember.run('g2', 'u1', now);
  insertGMember.run('g2', 'u2', now);
  insertGMember.run('g3', 'u1', now);

  const insertGMsg = db.prepare(`
    INSERT INTO group_messages (id, group_id, sender_id, sender_name, sender_avatar, text, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  insertGMsg.run('m1', 'g1', 'u1', 'Aarav Sharma', 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=200&auto=format&fit=crop&q=80', 'Welcome everyone! I uploaded the LL(1) parse table notes in the study drive.', now);
  insertGMsg.run('m2', 'g1', 'u4', 'Sneha Reddy', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80', 'Thanks Aarav! Are we meeting in the library tomorrow?', now);
  insertGMsg.run('m3', 'g3', 'u1', 'Aarav Sharma', 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=200&auto=format&fit=crop&q=80', 'Who is up for a 9 PM table tennis tournament in Block B common room?', now);

  // Insert Polls
  const polls = [
    {
      id: 'poll1',
      question: 'Which headliner would you most like to see at the Annual Fest Star Night?',
      created_by: 'Cultural Council',
      created_by_id: 'u2',
      expires_in: '3 days left',
      tags: JSON.stringify(['Fest', 'Cultural', 'StarNight']),
      options: [
        { id: 'opt1', text: 'Indie Pop & Acoustic Fusion', votes: 198 },
        { id: 'opt2', text: 'EDM & Electronic Bass', votes: 142 },
        { id: 'opt3', text: 'Bollywood Rock & Live Band', votes: 112 },
        { id: 'opt4', text: 'Standup Comedy Show', votes: 30 }
      ]
    },
    {
      id: 'poll2',
      question: 'Should the campus mess introduce a weekly Mexican/Continental Dinner counter on Fridays?',
      created_by: 'Hostel Student Welfare Board',
      created_by_id: 'w1',
      expires_in: '5 days left',
      tags: JSON.stringify(['Mess', 'Hostel', 'Food']),
      options: [
        { id: 'opt5', text: 'Yes! Definitely need variety (Tacos/Pasta)', votes: 245 },
        { id: 'opt6', text: 'No, stick to traditional North/South Indian specials', votes: 58 },
        { id: 'opt7', text: 'Alternate weekly between Continental & Regional Indian', votes: 23 }
      ]
    }
  ];

  const insertPoll = db.prepare(`
    INSERT INTO polls (id, question, created_by, created_by_id, expires_in, tags, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  const insertOption = db.prepare(`
    INSERT INTO poll_options (id, poll_id, text, votes)
    VALUES (?, ?, ?, ?)
  `);

  for (const p of polls) {
    insertPoll.run(p.id, p.question, p.created_by, p.created_by_id, p.expires_in, p.tags, now);
    for (const opt of p.options) {
      insertOption.run(opt.id, p.id, opt.text, opt.votes);
    }
  }

  // Insert Suggestions
  const suggestions = [
    {
      id: 'sug1',
      title: 'Install cold RO water purifiers on 3rd & 4th floors of CS Block',
      category: 'Campus Infrastructure',
      content: 'Currently students in upper lab floors have to walk down 3 flights of stairs just to fill water bottles during long 3-hour lab sessions. Installing 2 water dispensers will be a huge convenience.',
      author: 'Anonymous Student',
      date: 'August 20, 2026',
      status: 'In Progress',
      admin_note: 'Estate office has approved procurement. Installation scheduled for next weekend.'
    },
    {
      id: 'sug2',
      title: 'Extend cafeteria operational hours till 11:30 PM for study groups',
      category: 'Cafeteria & Mess',
      content: 'During hackathons and semester exam weeks, all food counters close by 8:30 PM, leaving students with no snack or coffee options while studying late in the library.',
      author: 'Anonymous Student',
      date: 'August 18, 2026',
      status: 'Under Review',
      admin_note: 'Discussing with canteen contractors regarding vendor staffing and security approvals.'
    }
  ];

  const insertSug = db.prepare(`
    INSERT INTO suggestions (id, title, category, content, author, date, status, admin_note, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const s of suggestions) {
    insertSug.run(s.id, s.title, s.category, s.content, s.author, s.date, s.status, s.admin_note, now);
  }

  const insertSugUpvote = db.prepare(`INSERT INTO suggestion_upvotes (suggestion_id, user_id) VALUES (?, ?)`);
  insertSugUpvote.run('sug1', 'u1');
  insertSugUpvote.run('sug1', 'u2');
  insertSugUpvote.run('sug2', 'u1');

  // Insert Travel Rides
  const travelRides = [
    {
      id: 'tr1',
      type: 'Offering Ride',
      driver_name: 'Aarav Sharma',
      driver_avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=100&auto=format&fit=crop&q=80',
      driver_id: 'u1',
      from_location: 'Campus Main Gate (Hostel Circle)',
      to_location: 'Botanical Garden Metro Station (Line 3)',
      date: '2026-08-25',
      time: '05:15 PM',
      vehicle_type: 'Car (Hyundai i20)',
      total_seats: 3,
      available_seats: 2,
      fare_per_person: '₹40 (Split Fuel)',
      contact_phone: '+91 98765 43210',
      notes: 'AC on, smooth drive, luggage space available for small backpacks.'
    }
  ];

  const insertRide = db.prepare(`
    INSERT INTO travel_rides (id, type, driver_name, driver_avatar, driver_id, from_location, to_location, date, time, vehicle_type, total_seats, available_seats, fare_per_person, contact_phone, notes, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const tr of travelRides) {
    insertRide.run(tr.id, tr.type, tr.driver_name, tr.driver_avatar, tr.driver_id, tr.from_location, tr.to_location, tr.date, tr.time, tr.vehicle_type, tr.total_seats, tr.available_seats, tr.fare_per_person, tr.contact_phone, tr.notes, now);
  }

  // Insert Medical Requests
  const medicalRequests = [
    {
      id: 'med1',
      student_id: 'u1',
      student_name: 'Aarav Sharma',
      hostel_block: 'Hostel Block B',
      room_number: '304',
      urgency: 'Moderate',
      type: 'High Fever & Chills',
      symptoms: 'Body temperature 101.4°F, sore throat, severe fatigue since yesterday night.',
      status: 'Medic Dispatched',
      handled_by: 'Dr. Rekha (Campus Health Center)'
    }
  ];

  const insertMed = db.prepare(`
    INSERT INTO medical_requests (id, student_id, student_name, hostel_block, room_number, urgency, type, symptoms, status, handled_by, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const m of medicalRequests) {
    insertMed.run(m.id, m.student_id, m.student_name, m.hostel_block, m.room_number, m.urgency, m.type, m.symptoms, m.status, m.handled_by, now);
  }

  // Insert initial audit log
  const insertAudit = db.prepare(`
    INSERT INTO audit_logs (id, action, performed_by, performed_by_id, target_type, target_id, details, timestamp)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  insertAudit.run('audit_1', 'SYSTEM_INIT', 'System Seed', 'system', 'database', 'init', 'Database initialized and seeded with campus community data.', now);

  console.log('Database seeded successfully!');
}
