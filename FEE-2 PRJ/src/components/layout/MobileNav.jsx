import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, Users, Calendar, Building, PlusCircle } from 'lucide-react';

export const MobileNav = ({ onOpenCreatePost }) => {
  return (
    <nav className="mobile-bottom-nav">
      <NavLink to="/" className={({ isActive }) => `mobile-nav-btn ${isActive ? 'active' : ''}`} end>
        <Home size={20} />
        <span>Feed</span>
      </NavLink>

      <NavLink to="/communities" className={({ isActive }) => `mobile-nav-btn ${isActive ? 'active' : ''}`}>
        <Users size={20} />
        <span>Clubs</span>
      </NavLink>

      <button
        type="button"
        onClick={onOpenCreatePost}
        style={{
          background: 'var(--btn-primary-bg)',
          color: 'var(--btn-primary-text)',
          width: '44px',
          height: '44px',
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: 'var(--shadow-md)',
          transform: 'translateY(-10px)'
        }}
        title="Create new post"
        aria-label="Create new post"
      >
        <PlusCircle size={22} />
      </button>

      <NavLink to="/events" className={({ isActive }) => `mobile-nav-btn ${isActive ? 'active' : ''}`}>
        <Calendar size={20} />
        <span>Events</span>
      </NavLink>

      <NavLink to="/hostel" className={({ isActive }) => `mobile-nav-btn ${isActive ? 'active' : ''}`}>
        <Building size={20} />
        <span>Hostel</span>
      </NavLink>
    </nav>
  );
};
