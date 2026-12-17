const MONTH_SHORT = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

/**
 * Parses an event date string (ISO YYYY-MM-DD or human-readable) into aligned parts.
 */
export function formatEventDateParts(dateStr) {
  if (!dateStr || typeof dateStr !== 'string') {
    return { month: 'TBA', day: '--', year: '', formatted: 'Date TBA' };
  }

  const trimmed = dateStr.trim();
  const isoMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  let parsedDate = null;

  if (isoMatch) {
    const year = Number(isoMatch[1]);
    const monthIndex = Number(isoMatch[2]) - 1;
    const day = Number(isoMatch[3]);
    parsedDate = new Date(year, monthIndex, day);
  } else {
    const attempt = new Date(trimmed);
    if (!Number.isNaN(attempt.getTime())) {
      parsedDate = attempt;
    }
  }

  if (parsedDate && !Number.isNaN(parsedDate.getTime())) {
    const month = MONTH_SHORT[parsedDate.getMonth()] || 'TBA';
    const day = String(parsedDate.getDate()).padStart(2, '0');
    const year = String(parsedDate.getFullYear());
    const formatted = parsedDate.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
    return { month, day, year, formatted };
  }

  return { month: 'EVENT', day: '•', year: '', formatted: trimmed };
}

/**
 * Returns the uppercase first letter of a user's name, or empty string if unavailable.
 */
export function getUserInitial(name) {
  if (!name || typeof name !== 'string') return '';
  const trimmed = name.trim();
  if (!trimmed) return '';
  return trimmed.charAt(0).toUpperCase();
}

/**
 * Resolves role-specific display labels and residential visibility
 * for Student, Dean, Warden, and Admin accounts.
 */
export function getUserProfileMeta(user) {
  const rawRole = (user?.role || 'student').toLowerCase();
  const isDean = rawRole === 'dean' || (rawRole === 'admin' && Boolean(user?.name?.toLowerCase().includes('dean')));

  if (isDean) {
    return {
      isStudent: false,
      roleKey: 'dean',
      roleLabel: 'Dean',
      profileMenuLabel: 'Dean Profile',
      identityBadge: 'Dean',
      subLabel: user?.branch || 'University Directorate',
      secondaryLabel: user?.semester || 'Dean Office'
    };
  }

  if (rawRole === 'admin') {
    return {
      isStudent: false,
      roleKey: 'admin',
      roleLabel: 'Admin',
      profileMenuLabel: 'Admin Profile',
      identityBadge: 'Admin',
      subLabel: user?.branch || 'University Administration',
      secondaryLabel: 'Administration'
    };
  }

  if (rawRole === 'warden') {
    return {
      isStudent: false,
      roleKey: 'warden',
      roleLabel: 'Warden',
      profileMenuLabel: 'Warden Profile',
      identityBadge: 'Warden',
      subLabel: user?.branch || 'Hostel Administration',
      secondaryLabel: 'Hostel Administration'
    };
  }

  const residential = user?.studentType || 'Day Scholar';
  return {
    isStudent: true,
    roleKey: 'student',
    roleLabel: 'Student',
    profileMenuLabel: 'Student Profile',
    identityBadge: residential,
    subLabel: residential,
    secondaryLabel: residential === 'Hosteller'
      ? (user?.hostelBlock || 'Residential')
      : (user?.commuteRoute || 'Day Scholar')
  };
}
