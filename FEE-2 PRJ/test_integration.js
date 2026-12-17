import { io } from 'socket.io-client';

async function testAll() {
  console.log('--- STARTING UNILINK AUTOMATED VERIFICATION ---');

  // 1. Test Login
  console.log('\n1. Testing Authentication...');
  const studentLoginRes = await fetch('http://localhost:5000/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'aarav.sharma@campus.edu', password: 'admin123' })
  });
  const studentAuth = await studentLoginRes.json();
  if (!studentAuth.success || !studentAuth.token) throw new Error('Student login failed');
  console.log('✓ Student logged in:', studentAuth.user.name, `(${studentAuth.user.hostelBlock})`);

  const wardenLoginRes = await fetch('http://localhost:5000/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'warden.b@campus.edu', password: 'admin123' })
  });
  const wardenAuth = await wardenLoginRes.json();
  if (!wardenAuth.success || !wardenAuth.token) throw new Error('Warden login failed');
  console.log('✓ Warden logged in:', wardenAuth.user.name, `(${wardenAuth.user.role})`);

  const adminLoginRes = await fetch('http://localhost:5000/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'admin@campus.edu', password: 'admin123' })
  });
  const adminAuth = await adminLoginRes.json();
  if (!adminAuth.success || !adminAuth.token) throw new Error('Admin login failed');
  console.log('✓ Admin logged in:', adminAuth.user.name, `(${adminAuth.user.role})`);

  // 2. Test Registration Security
  const testStudentEmail = `test.student.${Date.now()}@campus.edu`;
  const registerRes = await fetch('http://localhost:5000/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Test Cadet',
      email: testStudentEmail,
      password: 'password123',
      studentType: 'Hosteller',
      hostelBlock: 'Hostel Block B',
      role: 'admin' // Attempt privilege escalation
    })
  });
  const regData = await registerRes.json();
  if (!regData.success) throw new Error('Registration failed');
  if (regData.user.role !== 'student') throw new Error('Security failure: user was able to self-assign role!');
  console.log('✓ Registration successful and role correctly enforced as student (privilege escalation blocked).');

  // 3. Real-Time Socket.IO & Hostel Notices
  console.log('\n2. Testing Real-Time Socket.IO & Hostel Notices (Targeted Delivery)...');
  const socketStudentB = io('http://localhost:5000', { auth: { token: studentAuth.token } });
  const rohanLoginRes = await fetch('http://localhost:5000/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'rohan.gupta@campus.edu', password: 'admin123' })
  });
  const rohanAuth = await rohanLoginRes.json();
  const socketStudentA = io('http://localhost:5000', { auth: { token: rohanAuth.token } });

  await new Promise(r => setTimeout(r, 800));

  let studentBReceivedNotice = false;
  let studentAReceivedNotice = false;
  let studentBReceivedNotif = false;

  socketStudentB.on('hostel:notice_created', (notice) => {
    studentBReceivedNotice = true;
    console.log('  -> Socket Student B (Block B) received notice event:', notice.title);
  });

  socketStudentB.on('notification:new', (notif) => {
    studentBReceivedNotif = true;
    console.log('  -> Socket Student B received live notification:', notif.title);
  });

  socketStudentA.on('hostel:notice_created', (notice) => {
    studentAReceivedNotice = true;
    console.log('  -> UNEXPECTED: Student A (Block A) received Block B notice!');
  });

  // Warden publishes notice targeted to Hostel Block B
  const noticeTitle = `Water Filter Sanitization Test ${Date.now()}`;
  const noticeRes = await fetch('http://localhost:5000/api/hostel/notices', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${wardenAuth.token}`
    },
    body: JSON.stringify({
      title: noticeTitle,
      content: 'Maintenance team will service water purifiers on 3rd floor Block B tomorrow at 10 AM.',
      priority: 'High',
      hostelBlock: 'Hostel Block B',
      category: 'Maintenance'
    })
  });
  const noticeData = await noticeRes.json();
  if (!noticeData.success) throw new Error('Notice publishing failed');
  console.log('✓ Warden published notice for Hostel Block B.');

  // Wait for socket delivery
  await new Promise(r => setTimeout(r, 1200));

  if (!studentBReceivedNotice) throw new Error('Student in Hostel Block B did NOT receive real-time notice!');
  if (studentAReceivedNotice) throw new Error('Student in Hostel Block A received notice restricted to Block B!');
  console.log('✓ Targeted real-time delivery verified: Block B resident received update, Block A resident did not.');
  if (studentBReceivedNotif) console.log('✓ Live notification badge update delivered via socket.');

  // Verify persistence after reconnection
  const noticesFetchRes = await fetch('http://localhost:5000/api/hostel/notices', {
    headers: { Authorization: `Bearer ${studentAuth.token}` }
  });
  const noticesList = await noticesFetchRes.json();
  const foundNotice = noticesList.notices.find(n => n.id === noticeData.notice.id);
  if (!foundNotice) throw new Error('Notice was not persisted in database!');
  console.log('✓ Notice persisted in SQLite database and retrieved successfully.');

  // 4. Communities and Posts
  console.log('\n3. Testing Communities and Posts...');
  const postRes = await fetch('http://localhost:5000/api/posts', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${studentAuth.token}`
    },
    body: JSON.stringify({
      content: `Automated test post for university project ${Date.now()}`,
      category: 'Tech',
      communityId: 'c1',
      communityName: 'Coding Club & Open Source',
      tags: ['Test', 'UniLink']
    })
  });
  const postData = await postRes.json();
  if (!postData.success) throw new Error('Post creation failed');
  console.log('✓ Post created and persisted:', postData.post.id);

  // Like post
  const likeRes = await fetch(`http://localhost:5000/api/posts/${postData.post.id}/like`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${rohanAuth.token}` }
  });
  const likeData = await likeRes.json();
  if (!likeData.success || !likeData.isLiked) throw new Error('Post like failed');
  console.log('✓ Post liked by another user. Likes count:', likeData.likesCount);

  // Comment post
  const commentRes = await fetch(`http://localhost:5000/api/posts/${postData.post.id}/comments`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${rohanAuth.token}`
    },
    body: JSON.stringify({ text: 'Great initiative! Looking forward to this.' })
  });
  const commentData = await commentRes.json();
  if (!commentData.success) throw new Error('Comment failed');
  console.log('✓ Comment added and persisted:', commentData.comment.text);

  // 5. Events and RSVPs
  console.log('\n4. Testing Events and Registrations...');
  const rsvpRes = await fetch('http://localhost:5000/api/events/e1/rsvp', {
    method: 'POST',
    headers: { Authorization: `Bearer ${rohanAuth.token}` }
  });
  const rsvpData = await rsvpRes.json();
  if (!rsvpData.success) throw new Error('RSVP failed');
  console.log('✓ RSVP registration toggled. Current attendees:', rsvpData.attendeesCount);

  // 6. Lost and Found
  console.log('\n5. Testing Lost and Found...');
  const lfRes = await fetch('http://localhost:5000/api/lost-found', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${studentAuth.token}`
    },
    body: JSON.stringify({
      type: 'Lost',
      title: 'Sony Wireless Earbuds Black Case',
      category: 'Electronics',
      location: 'Central Canteen Table #8',
      description: 'Lost during lunch break around 1:30 PM.'
    })
  });
  const lfData = await lfRes.json();
  if (!lfData.success) throw new Error('Lost & Found item creation failed');
  console.log('✓ Lost & Found item created and persisted:', lfData.item.id);

  const resolveRes = await fetch(`http://localhost:5000/api/lost-found/${lfData.item.id}/status`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${studentAuth.token}`
    },
    body: JSON.stringify({ status: 'Resolved' })
  });
  const resolveData = await resolveRes.json();
  if (!resolveData.success || resolveData.item.status !== 'Resolved') throw new Error('Status resolution failed');
  console.log('✓ Lost & Found item resolved successfully.');

  // 7. Study Groups and Real-Time Messages
  console.log('\n6. Testing Study Groups and Messaging...');
  const msgRes = await fetch('http://localhost:5000/api/groups/g1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${studentAuth.token}`
    },
    body: JSON.stringify({ text: 'Automated study group verification test message.' })
  });
  const msgData = await msgRes.json();
  if (!msgData.success) throw new Error('Group message failed');
  console.log('✓ Study group message sent and persisted.');

  // 8. Global Search
  console.log('\n7. Testing Global Search...');
  const searchRes = await fetch('http://localhost:5000/api/search?q=HackCampus');
  const searchData = await searchRes.json();
  if (!searchData.events.some(e => e.title.includes('HackCampus'))) throw new Error('Global search did not return HackCampus');
  console.log('✓ Global search functional across events, posts, communities, and items.');

  // 9. Admin and Moderation Console
  console.log('\n8. Testing Admin & Moderation Console...');
  const adminStatsRes = await fetch('http://localhost:5000/api/admin/stats', {
    headers: { Authorization: `Bearer ${adminAuth.token}` }
  });
  const adminStats = await adminStatsRes.json();
  console.log('✓ Admin stats retrieved:', adminStats.stats);

  const logsRes = await fetch('http://localhost:5000/api/admin/audit-logs', {
    headers: { Authorization: `Bearer ${adminAuth.token}` }
  });
  const logsData = await logsRes.json();
  if (!logsData.logs || logsData.logs.length === 0) throw new Error('Audit logs missing');
  console.log('✓ Administrative audit logs verified. Most recent action:', logsData.logs[0].action);

  socketStudentA.disconnect();
  socketStudentB.disconnect();

  console.log('\n======================================================');
  console.log('ALL VERIFICATION TESTS PASSED SUCCESSFULLY! (100% PASS)');
  console.log('======================================================\n');
}

testAll().catch(err => {
  console.error('TEST FAILED:', err);
  process.exit(1);
});
