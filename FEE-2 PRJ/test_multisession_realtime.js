/**
 * UniLink Multi-Session Real-Time Verification Script
 * Simulates:
 * 1. Session 1: Warden (Dr. K. S. Rao, Block B)
 * 2. Session 2: Student (Aarav Sharma, Hostel Block B)
 * 3. Session 3: Student (Rohan Gupta, Hostel Block A)
 * 
 * Verifies:
 * - Warden publishes a notice for Hostel Block B
 * - Block B Student receives update instantly via WebSocket without refreshing
 * - Block B Student receives notification badge update
 * - Block A Student does NOT receive restricted Block B notice
 * - Reconnection / offline retrieval: Notice persists in SQLite database
 */

import { io } from 'socket.io-client';

async function runMultiSessionTest() {
  console.log('=== MULTI-SESSION REAL-TIME TEST STARTING ===\n');

  // 1. Authenticate Warden (Session 1)
  const wardenRes = await fetch('http://localhost:5000/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'warden.b@campus.edu', password: 'admin123' })
  });
  const wardenAuth = await wardenRes.json();
  console.log('Session 1 (Warden): Authenticated as', wardenAuth.user.name, `[${wardenAuth.user.role}]`);

  // 2. Authenticate Student B (Session 2)
  const studentBRes = await fetch('http://localhost:5000/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'aarav.sharma@campus.edu', password: 'admin123' })
  });
  const studentBAuth = await studentBRes.json();
  console.log('Session 2 (Target Student): Authenticated as', studentBAuth.user.name, `[${studentBAuth.user.hostelBlock}]`);

  // 3. Authenticate Student A (Session 3)
  const studentARes = await fetch('http://localhost:5000/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'rohan.gupta@campus.edu', password: 'admin123' })
  });
  const studentAAuth = await studentARes.json();
  console.log('Session 3 (Non-Target Student): Authenticated as', studentAAuth.user.name, `[${studentAAuth.user.hostelBlock}]`);

  // Connect WebSockets for Session 2 and Session 3
  const socketStudentB = io('http://localhost:5000', {
    auth: { token: studentBAuth.token }
  });

  const socketStudentA = io('http://localhost:5000', {
    auth: { token: studentAAuth.token }
  });

  // Await socket connections
  await new Promise(resolve => setTimeout(resolve, 800));

  let studentBReceivedNotice = false;
  let studentAReceivedNotice = false;
  let studentBReceivedNotification = false;
  let receivedNoticeData = null;

  socketStudentB.on('hostel:notice_created', (notice) => {
    studentBReceivedNotice = true;
    receivedNoticeData = notice;
    console.log('\n[REAL-TIME EVENT] Session 2 (Student B) received "hostel:notice_created":');
    console.log('  Title:', notice.title);
    console.log('  Target Block:', notice.hostelBlock);
    console.log('  Priority:', notice.priority);
  });

  socketStudentB.on('notification:new', (notif) => {
    studentBReceivedNotification = true;
    console.log('[REAL-TIME EVENT] Session 2 (Student B) received "notification:new":');
    console.log('  Notification Title:', notif.title);
  });

  socketStudentA.on('hostel:notice_created', (notice) => {
    studentAReceivedNotice = true;
    console.log('[SECURITY ALERT] Session 3 (Student A) unexpectedly received notice for another hostel block!');
  });

  // 4. Warden publishes a notice targeted to Hostel Block B
  const uniqueTitle = `Hostel Inspection Notice #${Date.now()}`;
  console.log(`\nPublishing notice as Warden: "${uniqueTitle}" for "Hostel Block B"...`);
  
  const publishRes = await fetch('http://localhost:5000/api/hostel/notices', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${wardenAuth.token}`
    },
    body: JSON.stringify({
      title: uniqueTitle,
      content: 'Scheduled room inspections will take place on floors 1 and 2 this Friday at 4 PM.',
      priority: 'Urgent',
      hostelBlock: 'Hostel Block B',
      category: 'Inspection'
    })
  });

  const publishData = await publishRes.json();
  if (!publishData.success) {
    throw new Error('Failed to publish notice: ' + JSON.stringify(publishData));
  }
  console.log('Notice published successfully with ID:', publishData.notice.id);

  // Allow time for WebSocket event delivery
  await new Promise(resolve => setTimeout(resolve, 1500));

  // 5. Verification checks
  console.log('\n--- VERIFICATION CHECKS ---');
  if (!studentBReceivedNotice) {
    throw new Error('FAILED: Session 2 (Target Student) did not receive real-time notice event!');
  }
  console.log('PASS: Student in Hostel Block B received notice instantly without refreshing.');

  if (!studentBReceivedNotification) {
    throw new Error('FAILED: Session 2 did not receive instant notification badge event!');
  }
  console.log('PASS: Student in Hostel Block B received real-time notification alert.');

  if (studentAReceivedNotice) {
    throw new Error('FAILED: Session 3 (Student A) received restricted notice for Hostel Block B!');
  }
  console.log('PASS: Student in Hostel Block A was NOT sent the restricted notice (targeted room isolation verified).');

  // 6. Test Reconnection / Database Persistence
  console.log('\n--- TESTING RECONNECTION & PERSISTENCE ---');
  socketStudentB.disconnect();
  console.log('Session 2 disconnected from WebSocket (simulating offline).');

  // Fetch notices via REST API (as reconnected student)
  const historyRes = await fetch('http://localhost:5000/api/hostel/notices', {
    headers: { Authorization: `Bearer ${studentBAuth.token}` }
  });
  const historyData = await historyRes.json();
  const foundNotice = historyData.notices.find(n => n.title === uniqueTitle);

  if (!foundNotice) {
    throw new Error('FAILED: Notice not found in database history upon reconnect!');
  }
  console.log('PASS: Notice retrieved from database after reconnecting:', foundNotice.title);

  // Disconnect remaining sockets
  socketStudentA.disconnect();

  console.log('\n======================================================');
  console.log('ALL MULTI-SESSION REAL-TIME TESTS PASSED WITH 100% SUCCESS!');
  console.log('======================================================\n');
}

runMultiSessionTest().catch(err => {
  console.error('\nTEST FAILED:', err);
  process.exit(1);
});
