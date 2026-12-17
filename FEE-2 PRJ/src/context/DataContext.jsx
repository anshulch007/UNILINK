import React, { createContext, useContext, useState, useRef } from 'react';
import {
  initialPosts,
  initialCommunities,
  initialGroups,
  initialEvents,
  initialAnnouncements,
  initialLostFound,
  initialPolls,
  initialSuggestions,
  initialTravelRides,
  initialQuickHelp,
  hostelNotices as initialHostelNotices,
  weeklyMessMenu,
  initialMedicalRequests,
  initialNotifications
} from '../data/dummyData';
import { useAuth } from './AuthContext';

const DataContext = createContext();

const initialAuditLogs = [
  {
    id: 'log_1',
    timestamp: new Date(Date.now() - 86400000).toISOString(),
    action: 'PUBLISH_CIRCULAR',
    performedBy: 'Dean of Student Affairs',
    targetType: 'announcement',
    targetId: 'a1',
    details: 'Published academic circular: Mid-Semester Examination Schedule'
  },
  {
    id: 'log_2',
    timestamp: new Date(Date.now() - 43200000).toISOString(),
    action: 'PUBLISH_HOSTEL_NOTICE',
    performedBy: 'Dr. K. S. Rao',
    targetType: 'hostel_notice',
    targetId: 'hn1',
    details: 'Issued Block B gate timing reminder notice'
  }
];

export const DataProvider = ({ children }) => {
  const { currentUser, updateProfile, setUserRole } = useAuth();
  const toastTimerRef = useRef(null);

  const [posts, setPosts] = useState(initialPosts);
  const [communities, setCommunities] = useState(initialCommunities);
  const [groups, setGroups] = useState(initialGroups);
  const [events, setEvents] = useState(initialEvents);
  const [announcements, setAnnouncements] = useState(initialAnnouncements);
  const [lostFound, setLostFound] = useState(initialLostFound);
  const [polls, setPolls] = useState(initialPolls);
  const [suggestions, setSuggestions] = useState(initialSuggestions);
  const [travelRides, setTravelRides] = useState(initialTravelRides);
  const [medicalRequests, setMedicalRequests] = useState(initialMedicalRequests);
  const [notifications, setNotifications] = useState(initialNotifications);
  const [messMenu] = useState(weeklyMessMenu);
  const [notices, setNotices] = useState(initialHostelNotices);
  const [auditLogs, setAuditLogs] = useState(initialAuditLogs);
  const [toastMessage, setToastMessage] = useState(null);

  const showToast = (title, body, type = 'primary') => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToastMessage({ title, body, type });
    toastTimerRef.current = setTimeout(() => setToastMessage(null), 5000);
  };

  const appendAuditLog = (action, targetType, targetId, details) => {
    setAuditLogs(prev => [
      {
        id: `log_${Date.now()}`,
        timestamp: new Date().toISOString(),
        action,
        performedBy: currentUser?.name || 'Administrator',
        targetType,
        targetId,
        details
      },
      ...prev
    ]);
  };

  const addPost = async (postData) => {
    const newPost = {
      id: `p_${Date.now()}`,
      authorId: currentUser.id,
      authorName: currentUser.name,
      authorAvatar: null,
      authorBranch: currentUser.role === 'student'
        ? `${currentUser.branch?.split(' ')[0] || 'Student'} • ${currentUser.semester?.split(' ')[0] || '1st'} (${currentUser.studentType})`
        : `${currentUser.branch || 'Administration'} • ${currentUser.semester || 'Staff'}`,
      communityId: postData.communityId || null,
      communityName: postData.communityName || 'General Campus',
      category: postData.category || 'General',
      timestamp: 'Just now',
      content: postData.content,
      image: postData.image || null,
      likes: 0,
      likedBy: [],
      savedBy: [],
      comments: [],
      tags: postData.tags || ['Campus'],
      reported: false,
      reportReason: null
    };
    setPosts(prev => [newPost, ...prev]);
    return newPost;
  };

  const toggleLikePost = async (postId) => {
    setPosts(prev => prev.map(post => {
      if (post.id !== postId) return post;
      const isLiked = post.likedBy?.includes(currentUser.id);
      return {
        ...post,
        likes: isLiked ? Math.max(0, post.likes - 1) : post.likes + 1,
        likedBy: isLiked ? post.likedBy.filter(id => id !== currentUser.id) : [...(post.likedBy || []), currentUser.id]
      };
    }));
  };

  const toggleSavePost = async (postId) => {
    setPosts(prev => prev.map(post => {
      if (post.id !== postId) return post;
      const isSaved = post.savedBy?.includes(currentUser.id);
      return {
        ...post,
        savedBy: isSaved ? post.savedBy.filter(id => id !== currentUser.id) : [...(post.savedBy || []), currentUser.id]
      };
    }));
  };

  const addComment = async (postId, commentText) => {
    if (!commentText.trim()) return null;
    const newComment = {
      id: `c_${Date.now()}`,
      authorId: currentUser.id,
      authorName: currentUser.name,
      authorAvatar: null,
      text: commentText.trim(),
      timestamp: 'Just now'
    };
    setPosts(prev => prev.map(post =>
      post.id === postId
        ? { ...post, comments: [...(post.comments || []), newComment] }
        : post
    ));
    return newComment;
  };

  const deletePost = async (postId) => {
    setPosts(prev => prev.filter(p => p.id !== postId));
  };

  const reportPost = async (postId, reason = 'Inappropriate content') => {
    setPosts(prev => prev.map(p => (p.id === postId ? { ...p, reported: true, reportReason: reason } : p)));
    showToast('Post Reported', 'Flagged in the local moderation queue for Dean review.', 'warning');
  };

  const toggleJoinCommunity = async (communityId) => {
    const isMember = currentUser.joinedCommunities?.includes(communityId);
    const nextJoined = isMember
      ? currentUser.joinedCommunities.filter(id => id !== communityId)
      : [...(currentUser.joinedCommunities || []), communityId];

    updateProfile({ joinedCommunities: nextJoined });

    setCommunities(prev => prev.map(c => {
      if (c.id !== communityId) return c;
      return {
        ...c,
        membersCount: isMember ? Math.max(0, c.membersCount - 1) : c.membersCount + 1,
        isJoined: !isMember
      };
    }));
  };

  const createCommunity = async (commData) => {
    const localComm = {
      id: `c_${Date.now()}`,
      ...commData,
      membersCount: 1,
      lead: currentUser.name,
      isJoined: true
    };
    setCommunities(prev => [localComm, ...prev]);
    updateProfile({ joinedCommunities: [...(currentUser.joinedCommunities || []), localComm.id] });
    return localComm;
  };

  const sendGroupMessage = async (groupId, text) => {
    if (!text.trim()) return;
    const localMsg = {
      id: `m_${Date.now()}`,
      groupId,
      senderId: currentUser.id,
      senderName: currentUser.name,
      senderAvatar: null,
      text: text.trim(),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setGroups(prev => prev.map(g => {
      if (g.id !== groupId) return g;
      return {
        ...g,
        lastMessage: text.trim(),
        lastMessageTime: 'Just now',
        messages: [...(g.messages || []), localMsg]
      };
    }));
  };

  const createGroup = async (groupData) => {
    const localGroup = {
      id: `g_${Date.now()}`,
      name: groupData.name,
      type: groupData.type || 'Public',
      category: groupData.category || 'Academic',
      description: groupData.description || 'Study discussion room.',
      avatar: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=150&auto=format&fit=crop&q=80',
      creatorId: currentUser.id,
      membersCount: 1,
      isMember: true,
      lastMessage: `Welcome to ${groupData.name}!`,
      lastMessageTime: 'Just now',
      messages: [
        {
          id: `m_${Date.now()}`,
          senderId: currentUser.id,
          senderName: currentUser.name,
          senderAvatar: null,
          text: `Welcome to ${groupData.name}! Feel free to share study notes and collaborate.`,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]
    };
    setGroups(prev => [localGroup, ...prev]);
    return localGroup;
  };

  const toggleRSVP = async (eventId) => {
    const ev = events.find(e => e.id === eventId);
    const isRegistered = ev?.registeredUsers?.includes(currentUser.id);

    setEvents(prev => prev.map(e => {
      if (e.id !== eventId) return e;
      return {
        ...e,
        attendeesCount: isRegistered ? Math.max(0, e.attendeesCount - 1) : e.attendeesCount + 1,
        registeredUsers: isRegistered
          ? e.registeredUsers.filter(id => id !== currentUser.id)
          : [...(e.registeredUsers || []), currentUser.id]
      };
    }));
  };

  const createEvent = async (eventData) => {
    const localEvent = {
      id: `e_${Date.now()}`,
      title: eventData.title,
      category: eventData.category || 'Technical',
      banner: '/images/hackathon.jpg',
      date: eventData.date || 'Upcoming',
      time: eventData.time || '10:00 AM',
      venue: eventData.venue,
      organizer: currentUser.name,
      prizePool: eventData.prizePool || '',
      attendeesCount: 1,
      registeredUsers: [currentUser.id],
      description: eventData.description || '',
      eligibility: 'Open to all campus students.',
      schedule: [{ time: eventData.time || '10:00 AM', title: 'Main Session' }],
      contactEmail: currentUser.email
    };
    setEvents(prev => [localEvent, ...prev]);
    return localEvent;
  };

  const updateEvent = async (eventId, eventData) => {
    let updatedEvent = null;
    setEvents(prev =>
      prev.map(e => {
        if (e.id !== eventId) return e;
        updatedEvent = { ...e, ...eventData };
        return updatedEvent;
      })
    );
    return updatedEvent;
  };

  const reportLostFound = async (itemData) => {
    const localItem = {
      id: `lf_${Date.now()}`,
      ...itemData,
      date: new Date().toISOString().split('T')[0],
      contactName: currentUser.name,
      contactPhone: currentUser.phone || '+91 99999 88888',
      image: itemData.type === 'Lost'
        ? 'https://images.unsplash.com/photo-1584438784894-089d6a62b8fa?w=500&auto=format&fit=crop&q=80'
        : 'https://images.unsplash.com/photo-1582139329536-e7284fece509?w=500&auto=format&fit=crop&q=80',
      status: 'Open',
      userId: currentUser.id,
      reported: false
    };
    setLostFound(prev => [localItem, ...prev]);
    return localItem;
  };

  const resolveLostFound = async (itemId) => {
    setLostFound(prev => prev.map(i => (i.id === itemId ? { ...i, status: 'Resolved' } : i)));
    return true;
  };

  const submitPollVote = async (pollId, optionId) => {
    setPolls(prev => prev.map(poll => {
      if (poll.id !== pollId) return poll;
      if (poll.votedUsers && poll.votedUsers[currentUser.id]) return poll;

      const updatedOptions = poll.options.map(opt => opt.id === optionId ? { ...opt, votes: opt.votes + 1 } : opt);
      return {
        ...poll,
        totalVotes: poll.totalVotes + 1,
        votedUsers: { ...(poll.votedUsers || {}), [currentUser.id]: optionId },
        hasVoted: true,
        userVote: optionId,
        options: updatedOptions
      };
    }));
  };

  const createPoll = async (pollData) => {
    const pollId = `poll_${Date.now()}`;
    const localPoll = {
      id: pollId,
      question: pollData.question,
      createdBy: currentUser.name,
      expiresIn: '7 days left',
      tags: ['Campus'],
      totalVotes: 0,
      votedUsers: {},
      options: pollData.options.map((text, idx) => ({
        id: `opt_${pollId}_${idx}`,
        text,
        votes: 0
      }))
    };
    setPolls(prev => [localPoll, ...prev]);
    return localPoll;
  };

  const submitSuggestion = async (sugData) => {
    const localSug = {
      id: `sug_${Date.now()}`,
      title: sugData.title,
      category: sugData.category || 'Campus Infrastructure',
      content: sugData.content,
      author: 'Anonymous Student',
      date: new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
      status: 'Under Review',
      adminNote: 'Received by Student Grievance Committee. Scheduled for weekly review.',
      upvotes: 1,
      upvotedBy: [currentUser.id]
    };
    setSuggestions(prev => [localSug, ...prev]);
    return localSug;
  };

  const toggleUpvoteSuggestion = async (sugId) => {
    setSuggestions(prev => prev.map(sug => {
      if (sug.id !== sugId) return sug;
      const isUpvoted = sug.upvotedBy?.includes(currentUser.id);
      return {
        ...sug,
        upvotes: isUpvoted ? Math.max(0, sug.upvotes - 1) : sug.upvotes + 1,
        upvotedBy: isUpvoted ? sug.upvotedBy.filter(id => id !== currentUser.id) : [...(sug.upvotedBy || []), currentUser.id],
        isUpvoted: !isUpvoted
      };
    }));
  };

  const postTravelRide = async (rideData) => {
    const seats = parseInt(rideData.totalSeats, 10) || 3;
    const localRide = {
      id: `tr_${Date.now()}`,
      ...rideData,
      driverName: currentUser.name,
      driverAvatar: null,
      driverId: currentUser.id,
      totalSeats: seats,
      availableSeats: seats,
      contactPhone: currentUser.phone || '+91 99999 88888',
      passengers: []
    };
    setTravelRides(prev => [localRide, ...prev]);
    return localRide;
  };

  const bookRideSeat = async (rideId) => {
    let updatedRide = null;
    setTravelRides(prev => prev.map(r => {
      if (r.id !== rideId || r.availableSeats <= 0) return r;
      if (r.passengers?.includes(currentUser.name)) {
        updatedRide = r;
        return r;
      }
      updatedRide = {
        ...r,
        availableSeats: Math.max(0, r.availableSeats - 1),
        passengers: [...(r.passengers || []), currentUser.name]
      };
      return updatedRide;
    }));
    return updatedRide;
  };

  const submitMedicalRequest = async (medData) => {
    const localMed = {
      id: `med_${Date.now()}`,
      studentId: currentUser.id,
      studentName: currentUser.name,
      hostelBlock: currentUser.hostelBlock || 'Hostel Block B',
      roomNumber: currentUser.roomNumber || '304',
      urgency: medData.urgency,
      type: medData.type,
      symptoms: medData.symptoms,
      timestamp: 'Just now',
      status: 'Request Received',
      handledBy: 'Warden On-Duty & Health Center'
    };
    setMedicalRequests(prev => [localMed, ...prev]);
    return localMed;
  };

  const addNotice = async (noticeData) => {
    const newNotice = {
      id: `hn_${Date.now()}`,
      title: noticeData.title,
      content: noticeData.content,
      priority: noticeData.priority || 'Medium',
      hostelBlock: noticeData.hostelBlock || 'All Hostels',
      category: noticeData.category || 'Rules & Gate',
      issuedBy: currentUser.name,
      issuedById: currentUser.id,
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    };
    setNotices(prev => [newNotice, ...prev]);
    appendAuditLog('PUBLISH_HOSTEL_NOTICE', 'hostel_notice', newNotice.id, `Published "${newNotice.title}" for ${newNotice.hostelBlock}`);
    showToast(
      `Notice Published: ${newNotice.title}`,
      `Posted for ${newNotice.hostelBlock} (${newNotice.priority} Priority)`,
      newNotice.priority === 'High' || newNotice.priority === 'Urgent' ? 'danger' : 'primary'
    );
    return newNotice;
  };

  const updateNotice = async (noticeId, noticeData) => {
    let updated = null;
    setNotices(prev =>
      prev.map(n => {
        if (n.id !== noticeId) return n;
        updated = { ...n, ...noticeData };
        return updated;
      })
    );
    appendAuditLog('UPDATE_HOSTEL_NOTICE', 'hostel_notice', noticeId, `Updated hostel notice "${noticeData.title}"`);
    return updated;
  };

  const deleteNotice = async (noticeId) => {
    setNotices(prev => prev.filter(n => n.id !== noticeId));
    appendAuditLog('DELETE_HOSTEL_NOTICE', 'hostel_notice', noticeId, 'Removed hostel notice');
  };

  const addAnnouncement = async (announcementData) => {
    const newCircular = {
      id: `a_${Date.now()}`,
      title: announcementData.title,
      content: announcementData.content,
      category: announcementData.category || 'Academic',
      priority: announcementData.priority || 'Important',
      targetAudience: announcementData.targetAudience || 'All',
      pinned: Boolean(announcementData.pinned),
      issuedBy: currentUser.name,
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    };
    setAnnouncements(prev => [newCircular, ...prev]);
    appendAuditLog('PUBLISH_CIRCULAR', 'announcement', newCircular.id, `Published circular "${newCircular.title}"`);
    showToast(`Circular Published: ${newCircular.title}`, `Target audience: ${newCircular.targetAudience}`, 'primary');
    return newCircular;
  };

  const deleteAnnouncement = async (announcementId) => {
    setAnnouncements(prev => prev.filter(a => a.id !== announcementId));
    appendAuditLog('DELETE_CIRCULAR', 'announcement', announcementId, 'Removed campus circular');
  };

  const markNotificationAsRead = async (id) => {
    setNotifications(prev => prev.map(n => (n.id === id ? { ...n, read: true } : n)));
  };

  const markAllNotificationsAsRead = async () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const updateUserRole = async (userId, role, hostelBlock) => {
    setUserRole(userId, role, hostelBlock);
    appendAuditLog('UPDATE_USER_ROLE', 'user', userId, `Updated account role to ${role}`);
    return true;
  };

  const dismissReport = async (type, id) => {
    if (type === 'post') {
      setPosts(prev => prev.map(p => (p.id === id ? { ...p, reported: false, reportReason: null } : p)));
    } else {
      setLostFound(prev => prev.map(item => (item.id === id ? { ...item, reported: false } : item)));
    }
    appendAuditLog('DISMISS_REPORT', type, id, `Dismissed moderation report on ${type} (${id})`);
  };

  const removeReportedContent = async (type, id) => {
    if (type === 'post') {
      setPosts(prev => prev.filter(p => p.id !== id));
    } else {
      setLostFound(prev => prev.filter(item => item.id !== id));
    }
    appendAuditLog('REMOVE_CONTENT', type, id, `Removed flagged ${type} (${id}) for policy violation`);
  };

  const unreadNotificationCount = notifications.filter(n => !n.read).length;

  return (
    <DataContext.Provider
      value={{
        posts,
        communities,
        groups,
        events,
        announcements,
        lostFound,
        polls,
        suggestions,
        travelRides,
        quickHelp: initialQuickHelp,
        medicalRequests,
        notifications,
        messMenu,
        notices,
        auditLogs,
        unreadNotificationCount,
        toastMessage,
        addPost,
        toggleLikePost,
        toggleSavePost,
        addComment,
        deletePost,
        reportPost,
        toggleJoinCommunity,
        createCommunity,
        sendGroupMessage,
        createGroup,
        toggleRSVP,
        createEvent,
        updateEvent,
        reportLostFound,
        resolveLostFound,
        submitPollVote,
        createPoll,
        submitSuggestion,
        toggleUpvoteSuggestion,
        postTravelRide,
        bookRideSeat,
        submitMedicalRequest,
        addNotice,
        updateNotice,
        deleteNotice,
        addAnnouncement,
        deleteAnnouncement,
        markNotificationAsRead,
        markAllNotificationsAsRead,
        updateUserRole,
        dismissReport,
        removeReportedContent
      }}
    >
      {toastMessage && (
        <div
          className="toast-banner"
          style={{
            background: toastMessage.type === 'danger' ? 'var(--toast-danger)' : toastMessage.type === 'warning' ? 'var(--toast-warning)' : 'var(--toast-primary)',
            color: 'var(--toast-text)'
          }}
        >
          <div style={{ fontWeight: 800, fontSize: '0.92rem', marginBottom: '4px' }}>
            {toastMessage.title}
          </div>
          <div style={{ fontSize: '0.8rem', opacity: 0.95 }}>
            {toastMessage.body}
          </div>
        </div>
      )}
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => useContext(DataContext);
