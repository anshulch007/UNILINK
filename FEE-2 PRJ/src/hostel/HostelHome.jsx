import React from 'react';
import { Link } from 'react-router-dom';
import {
  Building,
  UtensilsCrossed,
  HeartPulse,
  BellRing,
  Users,
  Clock,
  ArrowRight,
  Lock
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';

export const HostelHome = () => {
  const { currentUser, isHosteller } = useAuth();
  const { notices, messMenu } = useData();

  const isStaff = currentUser?.role === 'warden' || currentUser?.role === 'admin';
  const hasHostelAccess = isHosteller || isStaff;

  if (!hasHostelAccess) {
    return (
      <div className="card" style={{ textAlign: 'center', padding: '48px 24px', maxWidth: '580px', margin: '40px auto' }}>
        <div
          style={{
            width: '54px',
            height: '54px',
            borderRadius: 'var(--radius-sm)',
            background: 'var(--primary-light)',
            color: 'var(--primary-accent)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 16px auto'
          }}
        >
          <Lock size={24} />
        </div>

        <h1 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '8px', color: 'var(--text-main)' }}>
          HostelConnect Residential Portal
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.86rem', lineHeight: '1.5', marginBottom: '20px' }}>
          HostelConnect features (Mess Menu, Warden Notices, Room Medical Assistance, and Block Groups) are restricted to assigned residential hosteller students and hostel administration.
        </p>

        <div style={{ background: 'var(--bg-surface-subtle)', padding: '14px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-subtle)', marginBottom: '20px', textAlign: 'left' }}>
          <div style={{ fontWeight: 600, fontSize: '0.82rem', color: 'var(--text-main)', marginBottom: '3px' }}>
            Assigned Residential Status: Day Scholar ({currentUser?.commuteRoute || 'Commuter'})
          </div>
          <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
            Residential status is assigned to your university account and cannot be modified by students. Use a Hosteller or Warden demo account from the top bar to evaluate HostelConnect.
          </p>
        </div>

        <Link to="/" className="btn btn-primary btn-sm">
          <span>Return to Campus Feed</span>
          <ArrowRight size={14} />
        </Link>
      </div>
    );
  }

  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const todayName = days[new Date().getDay()] || 'Monday';
  const todayMenu = messMenu[todayName] || messMenu['Monday'];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
      <div className="page-header">
        <div className="page-header-row">
          <div className="page-header-title">
            <div className="page-header-icon" style={{ background: 'var(--primary-accent-subtle)', color: 'var(--primary-accent)' }}>
              <Building size={20} />
            </div>
            <div>
              <h1>HostelConnect Residential Portal</h1>
              <p className="page-header-desc">
                {currentUser?.role === 'admin'
                  ? 'Dean / Administration Oversight • All Residential Hostel Blocks'
                  : currentUser?.role === 'warden'
                    ? `Warden Desk (${currentUser?.hostelBlock || 'All Hostels'}) • Resident Supervision`
                    : (
                      <>
                        Resident of <strong>{currentUser?.hostelBlock || 'Hostel Block'}</strong> (Room {currentUser?.roomNumber || 'N/A'}) • Chief Warden Desk
                      </>
                    )}
              </p>
            </div>
          </div>

          <div
            style={{
              background: 'var(--bg-surface-subtle)',
              border: '1px solid var(--border-subtle)',
              padding: '6px 14px',
              borderRadius: 'var(--radius-sm)',
              display: 'flex',
              alignItems: 'center',
              gap: '10px'
            }}
          >
            <Clock size={16} style={{ color: 'var(--danger)' }} />
            <div>
              <div style={{ fontSize: '0.68rem', color: 'var(--text-subtle)', textTransform: 'uppercase', fontWeight: 600 }}>Night Gate Timing</div>
              <div style={{ fontWeight: 700, fontSize: '0.86rem', color: 'var(--danger)' }}>10:00 PM Sharp</div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid-2">
        <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{ background: 'var(--accent-amber-light)', color: 'var(--accent-amber)', padding: '5px', borderRadius: 'var(--radius-xs)' }}>
                  <UtensilsCrossed size={16} />
                </div>
                <h3 style={{ fontSize: '0.95rem', fontWeight: 700 }}>Today's Mess Schedule</h3>
              </div>
              <span style={{ fontSize: '0.72rem', color: 'var(--text-subtle)', fontWeight: 600 }}>{todayName}</span>
            </div>

            <div style={{ background: 'var(--bg-surface-subtle)', padding: '10px 12px', borderRadius: 'var(--radius-xs)', border: '1px solid var(--border-subtle)', fontSize: '0.8rem', marginBottom: '12px' }}>
              <div style={{ fontWeight: 600, color: 'var(--text-main)', marginBottom: '2px' }}>Dinner (07:45 PM - 09:30 PM):</div>
              <p style={{ color: 'var(--text-muted)' }}>{todayMenu.dinner.items}</p>
            </div>
          </div>

          <Link to="/hostel/mess" className="btn btn-secondary btn-sm" style={{ width: '100%', justifyContent: 'space-between' }}>
            <span>View 7-Day Cycle Menu</span>
            <ArrowRight size={13} />
          </Link>
        </div>

        <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{ background: 'var(--danger-light)', color: 'var(--danger)', padding: '5px', borderRadius: 'var(--radius-xs)' }}>
                  <HeartPulse size={16} />
                </div>
                <h3 style={{ fontSize: '0.95rem', fontWeight: 700 }}>Hostel Medical Desk</h3>
              </div>
              <span style={{ fontSize: '0.7rem', color: 'var(--danger)', fontWeight: 600, background: 'var(--danger-light)', padding: '1px 6px', borderRadius: 'var(--radius-xs)' }}>24x7 Active</span>
            </div>

            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '14px', lineHeight: '1.45' }}>
              Unwell in your room? Request first aid, fever medication, or ambulance dispatch directly to your hostel block.
            </p>
          </div>

          <Link to="/hostel/medical" className="btn btn-secondary btn-sm" style={{ width: '100%', justifyContent: 'space-between', color: 'var(--danger)' }}>
            <span>Request In-Room Assistance</span>
            <ArrowRight size={13} />
          </Link>
        </div>

        <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{ background: 'var(--primary-accent-subtle)', color: 'var(--primary-accent)', padding: '5px', borderRadius: 'var(--radius-xs)' }}>
                  <BellRing size={16} />
                </div>
                <h3 style={{ fontSize: '0.95rem', fontWeight: 700 }}>Warden Notices</h3>
              </div>
              <span style={{ fontSize: '0.72rem', color: 'var(--text-subtle)', fontWeight: 600 }}>{notices.length} Bulletins</span>
            </div>

            <div style={{ fontSize: '0.84rem', color: 'var(--text-main)', fontWeight: 600, marginBottom: '4px' }}>
              {notices[0]?.title || 'No recent circulars'}
            </div>
            <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '12px', lineHeight: '1.4' }}>
              {notices[0]?.content?.slice(0, 85)}...
            </p>
          </div>

          <Link to="/hostel/notices" className="btn btn-secondary btn-sm" style={{ width: '100%', justifyContent: 'space-between' }}>
            <span>Open Notice Board</span>
            <ArrowRight size={13} />
          </Link>
        </div>

        <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{ background: 'var(--bg-surface-subtle)', color: 'var(--text-main)', padding: '5px', borderRadius: 'var(--radius-xs)' }}>
                  <Users size={16} />
                </div>
                <h3 style={{ fontSize: '0.95rem', fontWeight: 700 }}>Hostel Block Circles</h3>
              </div>
              <span style={{ fontSize: '0.72rem', color: 'var(--text-subtle)', fontWeight: 600 }}>Floor Chats</span>
            </div>

            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '14px', lineHeight: '1.45' }}>
              Connect with floor mates, plan cafeteria dinners, sports equipment sharing, and late-night study sessions.
            </p>
          </div>

          <Link to="/hostel/groups" className="btn btn-secondary btn-sm" style={{ width: '100%', justifyContent: 'space-between' }}>
            <span>Enter Floor Common Room</span>
            <ArrowRight size={13} />
          </Link>
        </div>
      </div>
    </div>
  );
};
