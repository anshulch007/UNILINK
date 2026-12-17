import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import {
  formatEventDateParts,
  getUserInitial,
  getUserProfileMeta
} from '../src/utils/formatters.js';

import {
  initialUsers,
  initialCommunities,
  initialGroups,
  initialPosts,
  initialEvents,
  initialAnnouncements,
  initialLostFound,
  initialPolls,
  initialSuggestions,
  initialTravelRides,
  initialQuickHelp,
  hostelNotices,
  weeklyMessMenu,
  initialMedicalRequests,
  initialNotifications
} from '../src/data/dummyData.js';

describe('Unit Tests: formatEventDateParts', () => {
  it('parses ISO YYYY-MM-DD dates accurately without timezone shift', () => {
    const result = formatEventDateParts('2026-09-12');
    assert.equal(result.month, 'SEP');
    assert.equal(result.day, '12');
    assert.equal(result.year, '2026');
    assert.match(result.formatted, /Sep 12, 2026/);
  });

  it('handles human-readable dates cleanly', () => {
    const result = formatEventDateParts('October 28, 2026');
    assert.equal(result.month, 'OCT');
    assert.equal(result.day, '28');
    assert.equal(result.year, '2026');
  });

  it('handles missing or invalid dates gracefully', () => {
    const empty = formatEventDateParts('');
    assert.equal(empty.month, 'TBA');
    assert.equal(empty.day, '--');
    assert.equal(empty.formatted, 'Date TBA');

    const invalid = formatEventDateParts('Coming Soon');
    assert.equal(invalid.formatted, 'Coming Soon');
  });
});

describe('Unit Tests: getUserInitial', () => {
  it('extracts uppercase first letter from names', () => {
    assert.equal(getUserInitial('Aman'), 'A');
    assert.equal(getUserInitial('Rohan Gupta'), 'R');
    assert.equal(getUserInitial('  priya sharma '), 'P');
  });

  it('returns empty string when name is unavailable', () => {
    assert.equal(getUserInitial(''), '');
    assert.equal(getUserInitial('   '), '');
    assert.equal(getUserInitial(null), '');
    assert.equal(getUserInitial(undefined), '');
  });
});

describe('Unit Tests: getUserProfileMeta (Role-Specific Display Rules)', () => {
  it('returns Student Profile and residential status for Hosteller and Day Scholar students', () => {
    const hosteller = getUserProfileMeta({ role: 'student', studentType: 'Hosteller', hostelBlock: 'Hostel Block B' });
    assert.equal(hosteller.isStudent, true);
    assert.equal(hosteller.profileMenuLabel, 'Student Profile');
    assert.equal(hosteller.identityBadge, 'Hosteller');

    const dayScholar = getUserProfileMeta({ role: 'student', studentType: 'Day Scholar', commuteRoute: 'Bus #4' });
    assert.equal(dayScholar.isStudent, true);
    assert.equal(dayScholar.profileMenuLabel, 'Student Profile');
    assert.equal(dayScholar.identityBadge, 'Day Scholar');
  });

  it('returns Dean Profile and hides student residential status for Dean account', () => {
    const dean = getUserProfileMeta({ role: 'admin', name: 'Dean of Student Affairs', studentType: 'Day Scholar', branch: 'University Directorate' });
    assert.equal(dean.isStudent, false);
    assert.equal(dean.profileMenuLabel, 'Dean Profile');
    assert.equal(dean.roleLabel, 'Dean');
    assert.notEqual(dean.identityBadge, 'Hosteller');
    assert.notEqual(dean.identityBadge, 'Day Scholar');
  });

  it('returns Warden Profile and hides student residential status for Warden account', () => {
    const warden = getUserProfileMeta({ role: 'warden', name: 'Dr. K. S. Rao', studentType: 'Hosteller', branch: 'Hostel Administration' });
    assert.equal(warden.isStudent, false);
    assert.equal(warden.profileMenuLabel, 'Warden Profile');
    assert.equal(warden.roleLabel, 'Warden');
    assert.notEqual(warden.identityBadge, 'Hosteller');
  });

  it('returns Admin Profile and hides student residential status for Admin account', () => {
    const admin = getUserProfileMeta({ role: 'admin', name: 'Campus System Admin', branch: 'IT & Campus Operations' });
    assert.equal(admin.isStudent, false);
    assert.equal(admin.profileMenuLabel, 'Admin Profile');
    assert.equal(admin.roleLabel, 'Admin');
  });
});

describe('Unit Tests: Preloaded Demonstration Data Completeness', () => {
  it('contains exactly 6 predefined demo accounts (1 Dean, 1 Warden, 2 Hostellers, 2 Day Scholars)', () => {
    assert.equal(initialUsers.length, 6);
    assert.deepEqual(
      initialUsers.map(u => u.displayName),
      ['Dean', 'Warden', 'Student 1', 'Student 2', 'Student 3', 'Student 4']
    );

    const students = initialUsers.filter(u => u.role === 'student');
    const hostellers = students.filter(u => u.studentType === 'Hosteller');
    const dayScholars = students.filter(u => u.studentType === 'Day Scholar');
    const wardens = initialUsers.filter(u => u.role === 'warden');
    const deans = initialUsers.filter(u => u.role === 'admin' && u.displayName === 'Dean');

    assert.equal(students.length, 4);
    assert.equal(hostellers.length, 2);
    assert.equal(dayScholars.length, 2);
    assert.equal(wardens.length, 1);
    assert.equal(deans.length, 1);

    assert.equal(new Set(students.map(s => s.name)).size, 4);
    assert.equal(wardens[0].studentType, null);
    assert.equal(deans[0].studentType, null);
    assert.ok(initialUsers.every(u => u.avatar === null));
  });

  it('preloads realistic records for every existing module', () => {
    assert.ok(initialCommunities.length >= 5);
    assert.ok(initialGroups.length >= 4);
    assert.ok(initialGroups.some(g => g.category === 'Hostel' && g.messages.length > 0));
    assert.ok(initialPosts.length >= 3);
    assert.ok(initialEvents.length >= 3);
    assert.ok(initialAnnouncements.length >= 3);
    assert.ok(initialLostFound.length >= 3);
    assert.ok(initialPolls.length >= 2);
    assert.ok(initialSuggestions.length >= 3);
    assert.ok(initialTravelRides.length >= 2);
    assert.ok(initialQuickHelp.length >= 5);
    assert.ok(hostelNotices.length >= 3);
    assert.equal(Object.keys(weeklyMessMenu).length, 7);
    assert.ok(initialMedicalRequests.length >= 2);
    assert.ok(initialNotifications.length >= 4);
  });
});
