import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  GraduationCap,
  Search,
  Plus,
  Bell,
  Sun,
  Moon,
  ChevronDown,
  User,
  LogOut,
  UsersRound,
  ShieldCheck,
  Check
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useData } from '../../context/DataContext';
import { UserAvatar } from '../UserAvatar';
import { getUserProfileMeta } from '../../utils/formatters';

export const Navbar = ({
  onOpenSearch,
  onOpenCreatePost,
  onOpenNotifications
}) => {
  const { currentUser, allUsers, demoUsers, switchDemoUser, logout, isHosteller } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { unreadNotificationCount } = useData();
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showDemoMenu, setShowDemoMenu] = useState(false);
  const navigate = useNavigate();

  const demoMenuRef = useRef(null);
  const profileMenuRef = useRef(null);

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (demoMenuRef.current && !demoMenuRef.current.contains(e.target)) {
        setShowDemoMenu(false);
      }
      if (profileMenuRef.current && !profileMenuRef.current.contains(e.target)) {
        setShowProfileMenu(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const handleSignOut = () => {
    setShowProfileMenu(false);
    logout();
    navigate('/login');
  };

  const sourceDemoList = demoUsers || allUsers;
  const studentsList = sourceDemoList.filter(u => u.role === 'student');
  const wardensList = sourceDemoList.filter(u => u.role === 'warden');
  const adminsList = sourceDemoList.filter(u => u.role === 'admin' || u.role === 'dean');
  const profileMeta = getUserProfileMeta(currentUser);

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="brand-logo" aria-label="UniLink Home">
          <div className="brand-badge-icon">
            <GraduationCap size={18} strokeWidth={2.3} />
          </div>
          <div className="brand-text">
            <span className="brand-name">UniLink</span>
            <span className="brand-sub">Campus Life</span>
          </div>
        </Link>

        <button
          type="button"
          className="navbar-search-btn"
          onClick={onOpenSearch}
          title="Search campus resources"
          aria-label="Search campus resources"
        >
          <Search size={15} style={{ color: 'var(--text-subtle)', flexShrink: 0 }} />
          <span className="navbar-search-text" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            Search posts, events, hostel notices, clubs...
          </span>
        </button>

        <div className="navbar-actions">
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={onOpenCreatePost}
            style={{ fontWeight: 600 }}
            aria-label="New Post"
          >
            <Plus size={15} strokeWidth={2.4} />
            <span className="navbar-new-post-label">New Post</span>
          </button>

          <button
            type="button"
            className="icon-btn"
            onClick={toggleTheme}
            title={theme === 'dark' ? 'Switch to Light theme' : 'Switch to Dark theme'}
            aria-label="Toggle visual theme"
          >
            {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
          </button>

          <button
            type="button"
            className="icon-btn"
            onClick={onOpenNotifications}
            title="Notifications"
            aria-label={`Notifications, ${unreadNotificationCount} unread`}
          >
            <Bell size={16} />
            {unreadNotificationCount > 0 && (
              <span className="badge-count">{unreadNotificationCount}</span>
            )}
          </button>

          <div style={{ position: 'relative' }} ref={demoMenuRef}>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setShowDemoMenu(!showDemoMenu)}
              title="Switch demo evaluation identity"
              style={{ fontSize: '0.8rem', padding: '6px 10px', gap: '6px' }}
            >
              <UsersRound size={14} style={{ color: 'var(--primary-accent)' }} />
              <span><span className="navbar-role-prefix">Role: </span><strong style={{ color: 'var(--text-main)' }}>{profileMeta.roleLabel}</strong></span>
              <ChevronDown size={13} style={{ color: 'var(--text-subtle)' }} />
            </button>

            {showDemoMenu && (
              <div
                className="card"
                style={{
                  position: 'absolute',
                  top: 'calc(100% + 6px)',
                  right: 0,
                  width: '280px',
                  maxHeight: '440px',
                  overflowY: 'auto',
                  padding: '8px',
                  zIndex: 70,
                  boxShadow: 'var(--shadow-xl)',
                  animation: 'fadeIn 0.15s ease'
                }}
              >
                <div style={{ padding: '6px 8px 8px', borderBottom: '1px solid var(--border-subtle)', marginBottom: '6px' }}>
                  <div style={{ fontSize: '0.74rem', fontWeight: 700, color: 'var(--text-main)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                    Evaluation Identity Switcher
                  </div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                    Switch user roles to test permissions & notices.
                  </div>
                </div>

                <div style={{ fontSize: '0.68rem', fontWeight: 700, color: 'var(--text-subtle)', padding: '4px 8px', textTransform: 'uppercase' }}>
                  Students
                </div>
                {studentsList.map(u => (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => {
                      switchDemoUser(u.id);
                      setShowDemoMenu(false);
                    }}
                    style={{
                      width: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      padding: '6px 8px',
                      borderRadius: 'var(--radius-sm)',
                      background: currentUser.id === u.id ? 'var(--primary-accent-subtle)' : 'transparent',
                      color: currentUser.id === u.id ? 'var(--primary-accent)' : 'var(--text-main)',
                      textAlign: 'left',
                      fontSize: '0.82rem',
                      fontWeight: currentUser.id === u.id ? 600 : 400
                    }}
                  >
                    <UserAvatar name={u.name} size="sm" style={{ width: '24px', height: '24px', fontSize: '0.72rem' }} />
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {u.displayName || u.name}
                      </div>
                      <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>
                        {u.name} • {u.studentType} {u.hostelBlock ? `• ${u.hostelBlock}` : ''}
                      </div>
                    </div>
                    {currentUser.id === u.id && <Check size={14} style={{ color: 'var(--primary-accent)' }} />}
                  </button>
                ))}

                <div style={{ height: '1px', background: 'var(--border-subtle)', margin: '6px 0' }} />

                <div style={{ fontSize: '0.68rem', fontWeight: 700, color: 'var(--warning)', padding: '4px 8px', textTransform: 'uppercase' }}>
                  Hostel Wardens
                </div>
                {wardensList.map(u => (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => {
                      switchDemoUser(u.id);
                      setShowDemoMenu(false);
                    }}
                    style={{
                      width: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      padding: '6px 8px',
                      borderRadius: 'var(--radius-sm)',
                      background: currentUser.id === u.id ? 'var(--warning-light)' : 'transparent',
                      color: currentUser.id === u.id ? 'var(--warning)' : 'var(--text-main)',
                      textAlign: 'left',
                      fontSize: '0.82rem',
                      fontWeight: currentUser.id === u.id ? 600 : 400
                    }}
                  >
                    <UserAvatar name={u.name} size="sm" style={{ width: '24px', height: '24px', fontSize: '0.72rem' }} />
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {u.displayName || u.name}
                      </div>
                      <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>
                        {u.name} • Hostel Administration
                      </div>
                    </div>
                    {currentUser.id === u.id && <Check size={14} style={{ color: 'var(--warning)' }} />}
                  </button>
                ))}

                <div style={{ height: '1px', background: 'var(--border-subtle)', margin: '6px 0' }} />

                <div style={{ fontSize: '0.68rem', fontWeight: 700, color: 'var(--danger)', padding: '4px 8px', textTransform: 'uppercase' }}>
                  Administration
                </div>
                {adminsList.map(u => (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => {
                      switchDemoUser(u.id);
                      setShowDemoMenu(false);
                    }}
                    style={{
                      width: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      padding: '6px 8px',
                      borderRadius: 'var(--radius-sm)',
                      background: currentUser.id === u.id ? 'var(--danger-light)' : 'transparent',
                      color: currentUser.id === u.id ? 'var(--danger)' : 'var(--text-main)',
                      textAlign: 'left',
                      fontSize: '0.82rem',
                      fontWeight: currentUser.id === u.id ? 600 : 400
                    }}
                  >
                    <UserAvatar name={u.name} size="sm" style={{ width: '24px', height: '24px', fontSize: '0.72rem' }} />
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {u.displayName || u.name}
                      </div>
                      <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>
                        {u.name}
                      </div>
                    </div>
                    {currentUser.id === u.id && <Check size={14} style={{ color: 'var(--danger)' }} />}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div style={{ position: 'relative' }} ref={profileMenuRef}>
            <button
              type="button"
              className="user-profile-btn"
              onClick={() => setShowProfileMenu(!showProfileMenu)}
              aria-label="User account menu"
            >
              <UserAvatar name={currentUser?.name} size="sm" />
              <span className="navbar-user-name" style={{ fontSize: '0.84rem', fontWeight: 600, maxWidth: '100px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {currentUser?.name.split(' ')[0]}
              </span>
              <ChevronDown size={13} style={{ color: 'var(--text-subtle)' }} />
            </button>

            {showProfileMenu && (
              <div
                className="card"
                style={{
                  position: 'absolute',
                  top: 'calc(100% + 6px)',
                  right: 0,
                  width: '230px',
                  padding: '8px',
                  zIndex: 70,
                  boxShadow: 'var(--shadow-xl)',
                  animation: 'fadeIn 0.15s ease'
                }}
              >
                <div style={{ padding: '8px 10px', borderBottom: '1px solid var(--border-subtle)', marginBottom: '6px' }}>
                  <div style={{ fontWeight: 700, fontSize: '0.88rem', color: 'var(--text-main)' }}>{currentUser?.name}</div>
                  {profileMeta.isStudent ? (
                    <>
                      <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                        {currentUser?.rollNumber} • {profileMeta.identityBadge}
                      </div>
                      {isHosteller && (
                        <div style={{ fontSize: '0.7rem', color: 'var(--primary-accent)', fontWeight: 600, marginTop: '2px' }}>
                          {currentUser?.hostelBlock}, Rm {currentUser?.roomNumber}
                        </div>
                      )}
                    </>
                  ) : (
                    <>
                      <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                        {currentUser?.rollNumber} • {profileMeta.roleLabel}
                      </div>
                      <div style={{ fontSize: '0.7rem', color: 'var(--primary-accent)', fontWeight: 600, marginTop: '2px' }}>
                        {profileMeta.subLabel}
                      </div>
                    </>
                  )}
                </div>

                <Link
                  to="/profile"
                  onClick={() => setShowProfileMenu(false)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '7px 10px',
                    borderRadius: 'var(--radius-sm)',
                    fontSize: '0.84rem',
                    color: 'var(--text-main)',
                    transition: 'all 0.15s'
                  }}
                  className="nav-item"
                >
                  <User size={15} />
                  <span>{profileMeta.profileMenuLabel}</span>
                </Link>

                {currentUser?.role === 'admin' && (
                  <Link
                    to="/admin"
                    onClick={() => setShowProfileMenu(false)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      padding: '7px 10px',
                      borderRadius: 'var(--radius-sm)',
                      fontSize: '0.84rem',
                      color: 'var(--danger)',
                      fontWeight: 600
                    }}
                    className="nav-item"
                  >
                    <ShieldCheck size={15} />
                    <span>Admin Console</span>
                  </Link>
                )}

                <div style={{ height: '1px', background: 'var(--border-subtle)', margin: '6px 0' }} />

                <button
                  type="button"
                  onClick={handleSignOut}
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '7px 10px',
                    borderRadius: 'var(--radius-sm)',
                    fontSize: '0.84rem',
                    color: 'var(--danger)',
                    textAlign: 'left'
                  }}
                  className="nav-item"
                >
                  <LogOut size={15} />
                  <span>Sign Out</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
