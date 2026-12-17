import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { createServer } from 'vite';

// Minimal browser globals for SSR rendering of React components
const storageMap = new Map();
globalThis.localStorage = {
  getItem: (k) => (storageMap.has(k) ? storageMap.get(k) : null),
  setItem: (k, v) => storageMap.set(k, String(v)),
  removeItem: (k) => storageMap.delete(k),
  clear: () => storageMap.clear()
};
globalThis.window = {
  matchMedia: () => ({ matches: false, addEventListener: () => {}, removeEventListener: () => {} }),
  addEventListener: () => {},
  removeEventListener: () => {},
  location: { origin: 'http://localhost:5173' }
};
globalThis.document = {
  documentElement: { setAttribute: () => {} },
  addEventListener: () => {},
  removeEventListener: () => {}
};

let vite;
let mod = {};

async function loadAll() {
  vite = await createServer({
    server: { middlewareMode: true },
    appType: 'custom',
    logLevel: 'silent'
  });

  const [
    dummyData,
    themeCtx,
    authCtx,
    dataCtx,
    userAvatar,
    navbar,
    sidebar,
    rightSidebar,
    hostelHome,
    adminPage,
    messPage,
    pollCard,
    suggestionCard,
    travelCard,
    notificationsDrawer,
    searchModal,
    groupChatModal,
    quickHelpPage,
    announcementsPage,
    createItemModal,
    hostelNoticesPage,
    lostFoundCard,
    authPage
  ] = await Promise.all([
    vite.ssrLoadModule('/src/data/dummyData.js'),
    vite.ssrLoadModule('/src/context/ThemeContext.jsx'),
    vite.ssrLoadModule('/src/context/AuthContext.jsx'),
    vite.ssrLoadModule('/src/context/DataContext.jsx'),
    vite.ssrLoadModule('/src/components/UserAvatar.jsx'),
    vite.ssrLoadModule('/src/components/layout/Navbar.jsx'),
    vite.ssrLoadModule('/src/components/layout/Sidebar.jsx'),
    vite.ssrLoadModule('/src/components/layout/RightSidebar.jsx'),
    vite.ssrLoadModule('/src/hostel/HostelHome.jsx'),
    vite.ssrLoadModule('/src/pages/Admin.jsx'),
    vite.ssrLoadModule('/src/hostel/Mess.jsx'),
    vite.ssrLoadModule('/src/components/cards/PollCard.jsx'),
    vite.ssrLoadModule('/src/components/cards/SuggestionCard.jsx'),
    vite.ssrLoadModule('/src/components/cards/TravelCard.jsx'),
    vite.ssrLoadModule('/src/components/modals/NotificationsDrawer.jsx'),
    vite.ssrLoadModule('/src/components/modals/SearchModal.jsx'),
    vite.ssrLoadModule('/src/components/modals/GroupChatModal.jsx'),
    vite.ssrLoadModule('/src/pages/QuickHelp.jsx'),
    vite.ssrLoadModule('/src/pages/Announcements.jsx'),
    vite.ssrLoadModule('/src/components/modals/CreateItemModal.jsx'),
    vite.ssrLoadModule('/src/hostel/HostelNotices.jsx'),
    vite.ssrLoadModule('/src/components/cards/LostFoundCard.jsx'),
    vite.ssrLoadModule('/src/pages/AuthPage.jsx')
  ]);

  mod = {
    ...dummyData,
    ...themeCtx,
    ...authCtx,
    ...dataCtx,
    ...userAvatar,
    ...navbar,
    ...sidebar,
    ...rightSidebar,
    ...hostelHome,
    ...adminPage,
    ...messPage,
    ...pollCard,
    ...suggestionCard,
    ...travelCard,
    ...notificationsDrawer,
    ...searchModal,
    ...groupChatModal,
    ...quickHelpPage,
    ...announcementsPage,
    ...createItemModal,
    ...hostelNoticesPage,
    ...lostFoundCard,
    ...authPage
  };
}

function renderWithUser(user, element) {
  localStorage.clear();
  localStorage.setItem('unilink_current_user', JSON.stringify(user));
  localStorage.setItem('unilink_is_authenticated', 'true');

  return renderToStaticMarkup(
    React.createElement(
      mod.ThemeProvider,
      null,
      React.createElement(
        mod.AuthProvider,
        null,
        React.createElement(
          mod.DataProvider,
          null,
          React.createElement(MemoryRouter, null, element)
        )
      )
    )
  );
}

describe('Component & Role-Based Rendering Tests', () => {
  before(async () => {
    await loadAll();
  });

  after(async () => {
    if (vite) await vite.close();
  });

  it('UserAvatar renders initials for named users and neutral fallback when name is missing', () => {
    const amanHtml = renderToStaticMarkup(React.createElement(mod.UserAvatar, { name: 'Aman' }));
    assert.match(amanHtml, />A<\/span>/);

    const rohanHtml = renderToStaticMarkup(React.createElement(mod.UserAvatar, { name: 'Rohan Gupta' }));
    assert.match(rohanHtml, />R<\/span>/);

    const priyaHtml = renderToStaticMarkup(React.createElement(mod.UserAvatar, { name: 'Priya Sharma' }));
    assert.match(priyaHtml, />P<\/span>/);

    const blankHtml = renderToStaticMarkup(React.createElement(mod.UserAvatar, { name: '' }));
    assert.match(blankHtml, /user-avatar-blank/);
    assert.match(blankHtml, /<svg/);
  });

  it('RightSidebar renders aligned month/day/year badge and venue for Upcoming Campus Event', () => {
    const hosteller = mod.initialUsers.find(u => u.id === 'u1');
    const html = renderWithUser(hosteller, React.createElement(mod.RightSidebar));
    assert.match(html, /Upcoming Campus Event/);
    assert.match(html, />SEP<\/span>/);
    assert.match(html, />12<\/span>/);
    assert.match(html, />2026<\/span>/);
    assert.match(html, /Main University Auditorium/);
  });

  it('Navbar hides shortcut pill and hamburger menu and renders role-specific labels', () => {
    const student = mod.initialUsers.find(u => u.id === 'u1');
    const studentHtml = renderWithUser(student, React.createElement(mod.Navbar, {
      onOpenSearch: () => {},
      onOpenCreatePost: () => {},
      onOpenNotifications: () => {}
    }));
    assert.doesNotMatch(studentHtml, /⌘K/);
    assert.doesNotMatch(studentHtml, /mobile-menu-btn/);

    const dean = mod.initialUsers.find(u => u.id === 'admin1');
    const deanSidebarHtml = renderWithUser(dean, React.createElement(mod.Sidebar));
    assert.match(deanSidebarHtml, />Dean<\/span>/);
    assert.match(deanSidebarHtml, /University Directorate/);
    assert.doesNotMatch(deanSidebarHtml, />Hosteller<\/span>/);
    assert.doesNotMatch(deanSidebarHtml, />Day Scholar<\/span>/);

    const warden = mod.initialUsers.find(u => u.id === 'w1');
    const wardenSidebarHtml = renderWithUser(warden, React.createElement(mod.Sidebar));
    assert.match(wardenSidebarHtml, />Warden<\/span>/);
    assert.match(wardenSidebarHtml, /Hostel Administration/);
    assert.doesNotMatch(wardenSidebarHtml, />Hosteller<\/span>/);
  });

  it('HostelConnect grants access to Hostellers (Student 1 & 3), Warden, and Dean, and restricts Day Scholars (Student 2 & 4)', () => {
    const student1 = mod.initialUsers.find(u => u.id === 'u1');
    const student1Html = renderWithUser(student1, React.createElement(mod.HostelHome));
    assert.match(student1Html, /Today&#x27;s Mess Schedule/);

    const student3 = mod.initialUsers.find(u => u.id === 'u3');
    const student3Html = renderWithUser(student3, React.createElement(mod.HostelHome));
    assert.match(student3Html, /Today&#x27;s Mess Schedule/);

    const student2 = mod.initialUsers.find(u => u.id === 'u2');
    const student2Html = renderWithUser(student2, React.createElement(mod.HostelHome));
    assert.match(student2Html, /Assigned Residential Status: Day Scholar/);
    assert.doesNotMatch(student2Html, /Switch to Hosteller Mode/);

    const student4 = mod.initialUsers.find(u => u.id === 'u4');
    const student4Html = renderWithUser(student4, React.createElement(mod.HostelHome));
    assert.match(student4Html, /Assigned Residential Status: Day Scholar/);
    assert.doesNotMatch(student4Html, /Switch to Hosteller Mode/);

    const warden = mod.initialUsers.find(u => u.id === 'w1');
    const wardenHtml = renderWithUser(warden, React.createElement(mod.HostelHome));
    assert.match(wardenHtml, /Warden Desk/);

    const dean = mod.initialUsers.find(u => u.id === 'admin1');
    const deanHtml = renderWithUser(dean, React.createElement(mod.HostelHome));
    assert.match(deanHtml, /Dean \/ Administration Oversight/);
  });

  it('Admin console enforces negative role guard for Student and Warden and allows Admin/Dean', () => {
    const student = mod.initialUsers.find(u => u.id === 'u1');
    const studentHtml = renderWithUser(student, React.createElement(mod.Admin));
    assert.match(studentHtml, /Administrator Access Required/);

    const warden = mod.initialUsers.find(u => u.id === 'w1');
    const wardenHtml = renderWithUser(warden, React.createElement(mod.Admin));
    assert.match(wardenHtml, /Administrator Access Required/);

    const admin = mod.initialUsers.find(u => u.id === 'admin1');
    const adminHtml = renderWithUser(admin, React.createElement(mod.Admin));
    assert.match(adminHtml, /Administration &amp; Moderation Console/);
    assert.match(adminHtml, /User Accounts &amp; Roles \(6\)/);
    assert.match(adminHtml, /Action Audit Trail \(2\)/);
    assert.match(adminHtml, /Aarav Sharma/);
    assert.match(adminHtml, /Student 1/);
  });

  it('Mess, PollCard, SuggestionCard, TravelCard, QuickHelp, and Announcements render preloaded demo data', () => {
    const student = mod.initialUsers.find(u => u.id === 'u1');

    const messHtml = renderWithUser(student, React.createElement(mod.Mess));
    assert.match(messHtml, /Weekly Mess Timings &amp; Menu/);
    assert.match(messHtml, /Breakfast/);
    assert.match(messHtml, /Dinner/);

    const pollHtml = renderWithUser(student, React.createElement(mod.PollCard, { poll: mod.initialPolls[0] }));
    assert.match(pollHtml, /Annual Fest Star Night/);
    assert.match(pollHtml, /Click an option to cast your vote/);

    const sugHtml = renderWithUser(student, React.createElement(mod.SuggestionCard, { suggestion: mod.initialSuggestions[0] }));
    assert.match(sugHtml, /Submitted anonymously/);
    assert.match(sugHtml, /In Progress/);

    const ownRideHtml = renderWithUser(student, React.createElement(mod.TravelCard, { ride: mod.initialTravelRides[0] }));
    assert.match(ownRideHtml, /Botanical Garden Metro Station/);
    assert.match(ownRideHtml, /Your Carpool Offer/);

    const otherRideHtml = renderWithUser(student, React.createElement(mod.TravelCard, { ride: mod.initialTravelRides[1] }));
    assert.match(otherRideHtml, /New Delhi Central Railway Station/);
    assert.match(otherRideHtml, /Request Seat/);

    const fullRideHtml = renderWithUser(student, React.createElement(mod.TravelCard, { ride: { ...mod.initialTravelRides[1], availableSeats: 0 } }));
    assert.match(fullRideHtml, /Ride Full/);

    const helpHtml = renderWithUser(student, React.createElement(mod.QuickHelp));
    assert.match(helpHtml, /Campus Security/);
    assert.match(helpHtml, /1800-180-5522/);

    const annHtml = renderWithUser(student, React.createElement(mod.Announcements));
    assert.match(annHtml, /Mid-Term Examination Schedule/);
  });

  it('NotificationsDrawer, GroupChatModal, SearchModal, and CreateItemModal render cleanly', () => {
    const student = mod.initialUsers.find(u => u.id === 'u1');

    const notifHtml = renderWithUser(student, React.createElement(mod.NotificationsDrawer, { isOpen: true, onClose: () => {} }));
    assert.match(notifHtml, /Post Liked/);
    assert.match(notifHtml, /Mark all read/);

    const chatHtml = renderWithUser(student, React.createElement(mod.GroupChatModal, { group: mod.initialGroups[0], onClose: () => {} }));
    assert.match(chatHtml, /CSE 3rd Year Exam Prep/);
    assert.match(chatHtml, /10:15 AM/);

    const searchHtml = renderWithUser(student, React.createElement(mod.SearchModal, { isOpen: true, onClose: () => {} }));
    assert.match(searchHtml, /rides/);
    assert.match(searchHtml, /groups/);

    const createHtml = renderWithUser(student, React.createElement(mod.CreateItemModal, { isOpen: true, onClose: () => {}, defaultTab: 'poll' }));
    assert.match(createHtml, /Poll Question/);

    const warden = mod.initialUsers.find(u => u.id === 'w1');
    const wardenNoticesHtml = renderWithUser(warden, React.createElement(mod.HostelNotices));
    assert.match(wardenNoticesHtml, /Publish Hostel Notice/);
    const studentNoticesHtml = renderWithUser(student, React.createElement(mod.HostelNotices));
    assert.doesNotMatch(studentNoticesHtml, /Publish Hostel Notice/);

    const nonOwnerLFHtml = renderWithUser(student, React.createElement(mod.LostFoundCard, { item: { ...mod.initialLostFound[0], userId: 'u2' } }));
    assert.doesNotMatch(nonOwnerLFHtml, /Mark as Returned \/ Resolved/);
    const ownerLFHtml = renderWithUser(student, React.createElement(mod.LostFoundCard, { item: { ...mod.initialLostFound[0], userId: 'u1' } }));
    assert.match(ownerLFHtml, /Mark as Returned \/ Resolved/);

    const loginHtml = renderWithUser(student, React.createElement(mod.AuthPage, { initialMode: 'login' }));
    assert.match(loginHtml, /Sign In to UniLink/);
  });
});
