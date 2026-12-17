import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  Home,
  Users,
  MessageSquare,
  Calendar,
  Megaphone,
  SearchCheck,
  BarChart3,
  Lightbulb,
  Car,
  LifeBuoy,
  Bookmark,
  Building,
  ShieldCheck
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { UserAvatar } from '../UserAvatar';
import { getUserProfileMeta } from '../../utils/formatters';

export const Sidebar = ({ isMobileOpen = false, onCloseMobile }) => {
  const { currentUser, isHosteller } = useAuth();
  const { announcements, lostFound } = useData();
  const profileMeta = getUserProfileMeta(currentUser);

  const urgentAnnouncementsCount = announcements.filter(a => a.priority === 'Urgent').length;
  const activeLostItemsCount = lostFound.filter(i => i.status === 'Open').length;

  const handleNavClick = (e) => {
    if (onCloseMobile && e.target.closest('a')) {
      onCloseMobile();
    }
  };

  return (
    <aside className={`sidebar-left ${isMobileOpen ? 'mobile-open' : ''}`} onClick={handleNavClick}>
      <div>
        <div className="nav-section-title">Campus Life</div>

        <NavLink to="/" end className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
          <Home size={16} />
          <span>Campus Feed</span>
        </NavLink>

        <NavLink to="/communities" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
          <Users size={16} />
          <span>Clubs & Societies</span>
        </NavLink>

        <NavLink to="/groups" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
          <MessageSquare size={16} />
          <span>Study Groups</span>
        </NavLink>

        <NavLink to="/events" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
          <Calendar size={16} />
          <span>Events & Fests</span>
        </NavLink>

        <NavLink to="/announcements" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Megaphone size={16} />
            <span>Announcements</span>
          </div>
          {urgentAnnouncementsCount > 0 && (
            <span className="nav-pill-badge badge-urgent">
              {urgentAnnouncementsCount} Urgent
            </span>
          )}
        </NavLink>

        <div className="nav-section-title">Student Utilities</div>

        <NavLink to="/lost-found" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
          <SearchCheck size={16} />
          <span>Lost & Found</span>
          {activeLostItemsCount > 0 && (
            <span className="nav-pill-badge badge-count-dark">
              {activeLostItemsCount}
            </span>
          )}
        </NavLink>

        <NavLink to="/polls" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
          <BarChart3 size={16} />
          <span>Campus Polls</span>
        </NavLink>

        <NavLink to="/suggestions" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
          <Lightbulb size={16} />
          <span>Suggestions Box</span>
        </NavLink>

        <NavLink to="/travel" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
          <Car size={16} />
          <span>Carpool Connect</span>
        </NavLink>

        <NavLink to="/quick-help" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
          <LifeBuoy size={16} />
          <span>Emergency Contacts</span>
        </NavLink>

        <NavLink to="/saved" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
          <Bookmark size={16} />
          <span>Saved Posts</span>
        </NavLink>

        <div className="nav-section-title">Residential Life</div>

        <NavLink
          to="/hostel"
          className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
        >
          <Building size={16} />
          <span>HostelConnect</span>
          <span className="nav-pill-badge badge-portal">Portal</span>
        </NavLink>

        {currentUser?.role === 'admin' && (
          <>
            <div className="nav-section-title">Administration</div>
            <NavLink to="/admin" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
              <ShieldCheck size={16} />
              <span>Admin Console</span>
              <span className="nav-pill-badge badge-urgent">Admin</span>
            </NavLink>
          </>
        )}
      </div>

      <div
        style={{
          marginTop: '16px',
          padding: '12px 14px',
          background: 'var(--sidebar-card-bg)',
          border: '1px solid var(--sidebar-border)',
          borderRadius: 'var(--radius-sm)'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <UserAvatar name={currentUser?.name} size="sm" style={{ width: '32px', height: '32px', fontSize: '0.84rem' }} />
          <div style={{ minWidth: 0, flex: 1 }}>
            <div style={{ fontWeight: 600, fontSize: '0.84rem', color: 'var(--sidebar-active-text)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {currentUser?.name}
            </div>
            <div style={{ fontSize: '0.7rem', color: 'var(--sidebar-text)' }}>
              {currentUser?.rollNumber}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '10px', paddingTop: '8px', borderTop: '1px solid var(--sidebar-border)', gap: '8px' }}>
          <span
            style={{
              fontSize: '0.68rem',
              fontWeight: 600,
              padding: '2px 7px',
              borderRadius: 'var(--radius-xs)',
              background: (profileMeta.isStudent && isHosteller) || !profileMeta.isStudent ? 'var(--sidebar-status-hostel-bg)' : 'var(--sidebar-badge-neutral-bg)',
              color: (profileMeta.isStudent && isHosteller) || !profileMeta.isStudent ? 'var(--sidebar-status-hostel-text)' : 'var(--sidebar-badge-neutral-text)',
              border: (profileMeta.isStudent && isHosteller) || !profileMeta.isStudent ? '1px solid var(--sidebar-status-hostel-border)' : '1px solid var(--sidebar-border)'
            }}
          >
            {profileMeta.identityBadge}
          </span>

          <span style={{ fontSize: '0.68rem', color: 'var(--sidebar-text)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {profileMeta.isStudent
              ? (isHosteller ? (currentUser?.hostelBlock || 'Residential') : 'Assigned')
              : profileMeta.subLabel}
          </span>
        </div>
      </div>
    </aside>
  );
};
