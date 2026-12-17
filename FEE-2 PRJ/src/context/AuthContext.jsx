import React, { createContext, useContext, useState, useEffect } from 'react';
import { initialUsers } from '../data/dummyData';

const AuthContext = createContext();

const DEMO_ACCOUNT_IDS = ['admin1', 'w1', 'u1', 'u2', 'u3', 'u4'];

function normalizeDemoUsers(users) {
  return initialUsers.map(seedUser => {
    const liveMatch = users?.find(u => u.id === seedUser.id);
    return liveMatch
      ? {
          ...seedUser,
          ...liveMatch,
          displayName: seedUser.displayName,
          studentType: seedUser.role === 'student' ? (liveMatch.studentType || seedUser.studentType) : null
        }
      : seedUser;
  });
}

export const AuthProvider = ({ children }) => {
  const [allUsers, setAllUsers] = useState(() => {
    const saved = localStorage.getItem('unilink_all_users');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return normalizeDemoUsers(parsed);
      } catch (e) {
        console.error('Failed to parse all users', e);
      }
    }
    return initialUsers;
  });

  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem('unilink_current_user');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        const seedMatch = initialUsers.find(u => u.id === parsed?.id);
        return seedMatch ? { ...seedMatch, ...parsed, displayName: seedMatch.displayName } : parsed;
      } catch (e) {
        console.error('Failed to parse saved user', e);
      }
    }
    return initialUsers.find(u => u.id === 'u1') || initialUsers[0];
  });

  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return localStorage.getItem('unilink_is_authenticated') === 'true';
  });

  useEffect(() => {
    localStorage.setItem('unilink_all_users', JSON.stringify(allUsers));
  }, [allUsers]);

  useEffect(() => {
    localStorage.setItem('unilink_is_authenticated', String(isAuthenticated));
  }, [isAuthenticated]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('unilink_current_user', JSON.stringify(currentUser));
    }
  }, [currentUser]);

  const switchDemoUser = (userId) => {
    const found = allUsers.find(u => u.id === userId);
    if (found) {
      setCurrentUser(found);
      setIsAuthenticated(true);
      return found;
    }
    return null;
  };

  const updateProfile = (updatedFields) => {
    setCurrentUser(prev => {
      if (!prev) return prev;
      // Preserve assigned role and student residential status; students cannot self-toggle Hosteller/Day Scholar.
      const { role: _ignoredRole, studentType: _ignoredType, hostelBlock: _ignoredBlock, ...safeFields } = updatedFields;
      const updated = { ...prev, ...safeFields };
      setAllUsers(users => users.map(u => (u.id === prev.id ? updated : u)));
      return updated;
    });
  };

  const setUserRole = (userId, nextRole, hostelBlock) => {
    const normalizedRole = ['student', 'warden', 'admin'].includes(nextRole) ? nextRole : 'student';
    setAllUsers(users =>
      users.map(u => {
        if (u.id !== userId) return u;
        return {
          ...u,
          role: normalizedRole,
          studentType: normalizedRole === 'student' ? (u.studentType || 'Day Scholar') : null,
          hostelBlock: normalizedRole === 'warden' ? (hostelBlock || u.hostelBlock || 'Hostel Block B') : (normalizedRole === 'student' ? u.hostelBlock : null)
        };
      })
    );
    setCurrentUser(prev => {
      if (!prev || prev.id !== userId) return prev;
      return {
        ...prev,
        role: normalizedRole,
        studentType: normalizedRole === 'student' ? (prev.studentType || 'Day Scholar') : null,
        hostelBlock: normalizedRole === 'warden' ? (hostelBlock || prev.hostelBlock || 'Hostel Block B') : (normalizedRole === 'student' ? prev.hostelBlock : null)
      };
    });
  };

  const registerUser = async (userData) => {
    const emailNormalized = (userData.email || '').trim().toLowerCase();
    if (allUsers.some(u => u.email?.toLowerCase() === emailNormalized)) {
      throw new Error('An account with this university email already exists.');
    }

    const assignedType = userData.studentType === 'Hosteller' ? 'Hosteller' : 'Day Scholar';
    const newUser = {
      id: `u_${Date.now()}`,
      name: userData.name.trim(),
      displayName: userData.name.trim(),
      email: userData.email.trim(),
      password: userData.password || 'admin123',
      avatar: null,
      role: 'student',
      studentType: assignedType,
      branch: userData.branch || 'Computer Science & Engineering',
      semester: userData.semester || '1st Semester (1st Year)',
      rollNumber: userData.rollNumber || `26BCS${Math.floor(100 + Math.random() * 900)}`,
      hostelBlock: assignedType === 'Hosteller' ? (userData.hostelBlock || 'Hostel Block A') : null,
      roomNumber: assignedType === 'Hosteller' ? (userData.roomNumber || '101') : null,
      commuteRoute: assignedType === 'Day Scholar' ? (userData.commuteRoute || 'City Bus') : null,
      bio: userData.bio || 'New student at university. Excited to connect!',
      joinedCommunities: ['c1'],
      joinedGroups: ['g1'],
      badges: ['New Explorer'],
      phone: userData.phone || '+91 99999 88888'
    };

    setAllUsers(prev => [...prev, newUser]);
    setCurrentUser(newUser);
    setIsAuthenticated(true);
    return newUser;
  };

  const loginUser = async (email, password) => {
    const found = allUsers.find(u => u.email?.toLowerCase() === email.trim().toLowerCase());
    if (!found) {
      return { success: false, message: 'No UniLink account was found for that email.' };
    }
    if ((found.password || 'admin123') !== password) {
      return { success: false, message: 'Incorrect password. Please try again.' };
    }
    setCurrentUser(found);
    setIsAuthenticated(true);
    return { success: true, user: found };
  };

  const logout = () => {
    setIsAuthenticated(false);
    const defaultStudent = allUsers.find(u => u.id === 'u1') || allUsers[0];
    if (defaultStudent) {
      setCurrentUser(defaultStudent);
    }
  };

  const demoUsers = allUsers.filter(u => DEMO_ACCOUNT_IDS.includes(u.id));
  const isHosteller = currentUser?.role === 'student' && currentUser?.studentType === 'Hosteller';

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        allUsers,
        demoUsers,
        isAuthenticated,
        isHosteller,
        switchDemoUser,
        updateProfile,
        setUserRole,
        registerUser,
        loginUser,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
