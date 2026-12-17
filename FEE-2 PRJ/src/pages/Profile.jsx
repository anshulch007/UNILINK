import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  GraduationCap,
  Building,
  Phone,
  Mail,
  Edit3,
  Bus,
  Calendar,
  Megaphone,
  Bell
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { PostCard } from '../components/cards/PostCard';
import { CommunityCard } from '../components/cards/CommunityCard';
import { EventCard } from '../components/cards/EventCard';
import { AnnouncementCard } from '../components/cards/AnnouncementCard';
import { UserAvatar } from '../components/UserAvatar';
import { getUserProfileMeta } from '../utils/formatters';

export const Profile = () => {
  const { currentUser, isHosteller, updateProfile } = useAuth();
  const { posts, communities, events, announcements, notices, notifications } = useData();
  const profileMeta = getUserProfileMeta(currentUser);

  const [activeTab, setActiveTab] = useState('dashboard');
  const [isEditing, setIsEditing] = useState(false);

  const [bio, setBio] = useState(currentUser?.bio || '');
  const [phone, setPhone] = useState(currentUser?.phone || '');
  const [branch, setBranch] = useState(currentUser?.branch || '');
  const [semester, setSemester] = useState(currentUser?.semester || '');
  const [roomNumber, setRoomNumber] = useState(currentUser?.roomNumber || '');

  const handleToggleEdit = () => {
    if (!isEditing) {
      setBio(currentUser?.bio || '');
      setPhone(currentUser?.phone || '');
      setBranch(currentUser?.branch || '');
      setSemester(currentUser?.semester || '');
      setRoomNumber(currentUser?.roomNumber || '');
    }
    setIsEditing(prev => !prev);
  };

  const myPosts = posts.filter(p => p.authorId === currentUser?.id);
  const myCommunities = communities.filter(c => currentUser?.joinedCommunities?.includes(c.id));
  const registeredEvents = events.filter(e => e.registeredUsers?.includes(currentUser?.id));
  const savedPosts = posts.filter(p => p.savedBy?.includes(currentUser?.id));
  const relevantNotices = notices.filter(n => n.hostelBlock === 'All Hostels' || n.hostelBlock === currentUser?.hostelBlock);
  const unreadNotifs = notifications.filter(n => !n.read);

  const handleSaveProfile = (e) => {
    e.preventDefault();
    updateProfile({
      bio,
      phone,
      branch,
      semester,
      roomNumber: profileMeta.isStudent ? (isHosteller ? roomNumber : null) : currentUser?.roomNumber
    });
    setIsEditing(false);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div
          style={{
            height: '110px',
            background: 'var(--primary)',
            borderBottom: '1px solid var(--border-subtle)',
            position: 'relative'
          }}
        />

        <div style={{ padding: '0 20px 20px 20px', position: 'relative' }}>
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginTop: '-40px', marginBottom: '14px', flexWrap: 'wrap', gap: '12px' }}>
            <UserAvatar
              name={currentUser?.name}
              size="xl"
              style={{ boxShadow: 'var(--shadow-sm)' }}
            />

            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={handleToggleEdit}
              >
                <Edit3 size={13} />
                <span>{isEditing ? 'Cancel Edit' : 'Edit Profile'}</span>
              </button>
            </div>
          </div>

          {isEditing ? (
            <form onSubmit={handleSaveProfile} style={{ background: 'var(--bg-surface-subtle)', padding: '14px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-subtle)', marginBottom: '14px' }}>
              <h3 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '10px' }}>Update Academic Profile</h3>
              <div className="grid-2">
                <div className="form-group" style={{ marginBottom: '10px' }}>
                  <label className="form-label">Branch / Department</label>
                  <input type="text" className="form-input" value={branch} onChange={(e) => setBranch(e.target.value)} required />
                </div>
                <div className="form-group" style={{ marginBottom: '10px' }}>
                  <label className="form-label">Semester / Year</label>
                  <input type="text" className="form-input" value={semester} onChange={(e) => setSemester(e.target.value)} required />
                </div>
              </div>

              <div className="grid-2">
                <div className="form-group" style={{ marginBottom: '10px' }}>
                  <label className="form-label">Contact Phone</label>
                  <input type="text" className="form-input" value={phone} onChange={(e) => setPhone(e.target.value)} required />
                </div>
                {profileMeta.isStudent && isHosteller && (
                  <div className="form-group" style={{ marginBottom: '10px' }}>
                    <label className="form-label">Room Number</label>
                    <input type="text" className="form-input" value={roomNumber} onChange={(e) => setRoomNumber(e.target.value)} />
                  </div>
                )}
              </div>

              <div className="form-group" style={{ marginBottom: '12px' }}>
                <label className="form-label">Bio / Academic Interests</label>
                <textarea className="form-textarea" rows={2} value={bio} onChange={(e) => setBio(e.target.value)} />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => setIsEditing(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary btn-sm">Save Changes</button>
              </div>
            </form>
          ) : (
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '4px' }}>
                <h1 style={{ fontSize: '1.35rem', fontWeight: 700, color: 'var(--text-main)' }}>{currentUser?.name}</h1>
                {profileMeta.isStudent && (
                  <span
                    style={{
                      fontSize: '0.7rem',
                      fontWeight: 600,
                      padding: '2px 8px',
                      borderRadius: 'var(--radius-xs)',
                      background: isHosteller ? 'var(--primary-accent-subtle)' : 'var(--bg-surface-subtle)',
                      color: isHosteller ? 'var(--primary-accent)' : 'var(--text-muted)',
                      border: '1px solid var(--border-subtle)'
                    }}
                  >
                    {currentUser?.studentType}
                  </span>
                )}

                <span
                  style={{
                    fontSize: '0.68rem',
                    fontWeight: 700,
                    padding: '2px 8px',
                    borderRadius: 'var(--radius-xs)',
                    background:
                      currentUser?.role === 'admin' || profileMeta.roleKey === 'dean'
                        ? 'var(--danger-light)'
                        : currentUser?.role === 'warden'
                          ? 'var(--warning-light)'
                          : 'var(--bg-surface-subtle)',
                    color:
                      currentUser?.role === 'admin' || profileMeta.roleKey === 'dean'
                        ? 'var(--danger)'
                        : currentUser?.role === 'warden'
                          ? 'var(--warning)'
                          : 'var(--text-main)',
                    border: '1px solid var(--border-subtle)',
                    textTransform: 'uppercase'
                  }}
                >
                  {profileMeta.roleLabel}
                </span>
              </div>

              <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap', marginBottom: '8px' }}>
                <GraduationCap size={14} style={{ color: 'var(--primary-accent)' }} />
                <span>{currentUser?.rollNumber}</span>
                <span>•</span>
                <span>{currentUser?.branch}</span>
                <span>•</span>
                <span>{currentUser?.semester}</span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '14px', fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '10px', flexWrap: 'wrap' }}>
                {profileMeta.isStudent ? (
                  isHosteller ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: 'var(--primary-accent)', fontWeight: 600 }}>
                      <Building size={14} />
                      <span>{currentUser?.hostelBlock}, Room {currentUser?.roomNumber}</span>
                    </div>
                  ) : (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: 'var(--text-muted)', fontWeight: 500 }}>
                      <Bus size={14} />
                      <span>{currentUser?.commuteRoute || 'Day Scholar Commuter'}</span>
                    </div>
                  )
                ) : (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: 'var(--primary-accent)', fontWeight: 600 }}>
                    <Building size={14} />
                    <span>{profileMeta.subLabel}</span>
                  </div>
                )}

                <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                  <Mail size={13} />
                  <span>{currentUser?.email}</span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                  <Phone size={13} />
                  <span>{currentUser?.phone}</span>
                </div>
              </div>

              <p style={{ fontSize: '0.86rem', color: 'var(--text-main)', lineHeight: '1.5', marginBottom: '14px' }}>
                {currentUser?.bio}
              </p>
            </div>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: '10px', marginTop: '14px', paddingTop: '14px', borderTop: '1px solid var(--border-subtle)' }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--primary-accent)' }}>{myPosts.length}</div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Posts Published</div>
            </div>

            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-main)' }}>{myCommunities.length}</div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Clubs Joined</div>
            </div>

            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--success)' }}>{registeredEvents.length}</div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Events Registered</div>
            </div>

            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--accent-amber)' }}>{savedPosts.length}</div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Bookmarks</div>
            </div>
          </div>
        </div>
      </div>

      <div className="filter-bar">
        <button
          type="button"
          className={`filter-chip ${activeTab === 'dashboard' ? 'active' : ''}`}
          onClick={() => setActiveTab('dashboard')}
        >
          Campus Dashboard
        </button>

        <button
          type="button"
          className={`filter-chip ${activeTab === 'posts' ? 'active' : ''}`}
          onClick={() => setActiveTab('posts')}
        >
          My Posts ({myPosts.length})
        </button>

        <button
          type="button"
          className={`filter-chip ${activeTab === 'clubs' ? 'active' : ''}`}
          onClick={() => setActiveTab('clubs')}
        >
          Joined Clubs ({myCommunities.length})
        </button>

        <button
          type="button"
          className={`filter-chip ${activeTab === 'events' ? 'active' : ''}`}
          onClick={() => setActiveTab('events')}
        >
          Registered Events ({registeredEvents.length})
        </button>

        <button
          type="button"
          className={`filter-chip ${activeTab === 'saved' ? 'active' : ''}`}
          onClick={() => setActiveTab('saved')}
        >
          Saved Bookmarks ({savedPosts.length})
        </button>
      </div>

      {activeTab === 'dashboard' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {unreadNotifs.length > 0 && (
            <div className="card" style={{ padding: '14px 16px', background: 'var(--bg-surface-subtle)', borderLeft: '3px solid var(--primary-accent)' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '7px', fontWeight: 700, fontSize: '0.88rem' }}>
                  <Bell size={15} style={{ color: 'var(--primary-accent)' }} />
                  <span>Unread Notifications ({unreadNotifs.length})</span>
                </div>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-subtle)' }}>Awaiting review</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                {unreadNotifs.slice(0, 3).map(n => (
                  <div key={n.id} style={{ fontSize: '0.8rem', color: 'var(--text-main)', padding: '4px 0', borderBottom: '1px solid var(--border-subtle)' }}>
                    <strong>{n.title}:</strong> <span style={{ color: 'var(--text-muted)' }}>{n.message}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {isHosteller && relevantNotices.length > 0 && (
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 700, fontSize: '0.92rem' }}>
                  <Building size={15} style={{ color: 'var(--primary-accent)' }} />
                  <span>Hostel Notices for {currentUser?.hostelBlock}</span>
                </div>
                <Link to="/hostel/notices" style={{ fontSize: '0.76rem', color: 'var(--primary-accent)', fontWeight: 600 }}>
                  View all bulletins →
                </Link>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {relevantNotices.slice(0, 2).map(notice => (
                  <div key={notice.id} className="card" style={{ padding: '12px 14px', borderLeft: `3px solid ${notice.priority === 'High' ? 'var(--danger)' : 'var(--primary-accent)'}` }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '3px' }}>
                      <span style={{ fontSize: '0.7rem', fontWeight: 600, color: notice.priority === 'High' ? 'var(--danger)' : 'var(--primary-accent)' }}>
                        {notice.priority} Priority • {notice.hostelBlock}
                      </span>
                      <span style={{ fontSize: '0.7rem', color: 'var(--text-subtle)' }}>{notice.date}</span>
                    </div>
                    <div style={{ fontWeight: 600, fontSize: '0.88rem', marginBottom: '3px' }}>{notice.title}</div>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', margin: 0 }}>{notice.content}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 700, fontSize: '0.92rem' }}>
                <Calendar size={15} style={{ color: 'var(--accent-amber)' }} />
                <span>Your Registered Events</span>
              </div>
              <Link to="/events" style={{ fontSize: '0.76rem', color: 'var(--primary-accent)', fontWeight: 600 }}>
                Explore campus schedule →
              </Link>
            </div>
            {registeredEvents.length === 0 ? (
              <div className="card" style={{ textAlign: 'center', padding: '24px', color: 'var(--text-muted)', fontSize: '0.82rem' }}>
                You have not registered for any upcoming events yet. <Link to="/events" style={{ color: 'var(--primary-accent)', fontWeight: 600 }}>Browse Events & Hackathons</Link>
              </div>
            ) : (
              <div className="grid-2">
                {registeredEvents.map(event => (
                  <EventCard key={event.id} event={event} />
                ))}
              </div>
            )}
          </div>

          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 700, fontSize: '0.92rem' }}>
                <Megaphone size={15} style={{ color: 'var(--danger)' }} />
                <span>Recent Circulars</span>
              </div>
              <Link to="/announcements" style={{ fontSize: '0.76rem', color: 'var(--primary-accent)', fontWeight: 600 }}>
                View all circulars →
              </Link>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {announcements.slice(0, 2).map(announcement => (
                <AnnouncementCard key={announcement.id} announcement={announcement} />
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'posts' && (
        <div>
          {myPosts.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: '36px 20px', color: 'var(--text-muted)' }}>
              <p style={{ fontWeight: 600, fontSize: '0.9rem' }}>You haven't published any posts yet.</p>
              <p style={{ fontSize: '0.8rem', marginTop: '4px' }}>Share campus tips, notes, or questions from the home feed.</p>
            </div>
          ) : (
            myPosts.map(post => (
              <PostCard key={post.id} post={post} />
            ))
          )}
        </div>
      )}

      {activeTab === 'clubs' && (
        <div className="grid-2">
          {myCommunities.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: '36px 20px', color: 'var(--text-muted)', gridColumn: '1 / -1' }}>
              <p style={{ fontWeight: 600, fontSize: '0.9rem' }}>You haven't joined any clubs yet.</p>
            </div>
          ) : (
            myCommunities.map(community => (
              <CommunityCard key={community.id} community={community} />
            ))
          )}
        </div>
      )}

      {activeTab === 'events' && (
        <div>
          {registeredEvents.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: '36px 20px', color: 'var(--text-muted)' }}>
              <p style={{ fontWeight: 600, fontSize: '0.9rem' }}>You haven't registered for any events yet.</p>
              <Link to="/events" className="btn btn-primary btn-sm" style={{ marginTop: '8px' }}>
                Browse Campus Events
              </Link>
            </div>
          ) : (
            <div className="grid-2">
              {registeredEvents.map(event => (
                <EventCard key={event.id} event={event} />
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'saved' && (
        <div>
          {savedPosts.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: '36px 20px', color: 'var(--text-muted)' }}>
              <p style={{ fontWeight: 600, fontSize: '0.9rem' }}>No saved bookmarks yet.</p>
              <p style={{ fontSize: '0.8rem', marginTop: '4px' }}>Save important posts from your feed by clicking the bookmark icon.</p>
            </div>
          ) : (
            savedPosts.map(post => (
              <PostCard key={post.id} post={post} />
            ))
          )}
        </div>
      )}
    </div>
  );
};
