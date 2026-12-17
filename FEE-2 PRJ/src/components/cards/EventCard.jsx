import React from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  MapPin,
  Trophy,
  Users,
  CheckCircle,
  ArrowRight
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { formatEventDateParts } from '../../utils/formatters';

export const EventCard = ({ event }) => {
  const { currentUser } = useAuth();
  const { toggleRSVP } = useData();

  const isRegistered = event.registeredUsers?.includes(currentUser?.id);
  const { formatted: formattedDate } = formatEventDateParts(event.date);

  return (
    <div className="card" style={{ padding: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
      <div style={{ position: 'relative', height: '160px', width: '100%', background: 'var(--bg-surface-subtle)' }}>
        <img
          src={event.banner}
          alt={event.title}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
        <div
          style={{
            position: 'absolute',
            top: '10px',
            left: '10px',
            background: 'var(--overlay-scrim)',
            backdropFilter: 'blur(4px)',
            color: '#ffffff',
            padding: '2px 8px',
            borderRadius: 'var(--radius-xs)',
            fontSize: '0.7rem',
            fontWeight: 600
          }}
        >
          {event.category}
        </div>

        <div
          style={{
            position: 'absolute',
            bottom: '10px',
            right: '10px',
            background: 'var(--overlay-scrim)',
            backdropFilter: 'blur(4px)',
            color: '#ffffff',
            padding: '3px 8px',
            borderRadius: 'var(--radius-xs)',
            fontSize: '0.72rem',
            fontWeight: 600,
            display: 'flex',
            alignItems: 'center',
            gap: '4px'
          }}
        >
          <Users size={12} />
          <span>{event.attendeesCount} Registered</span>
        </div>
      </div>

      <div style={{ padding: '16px', flex: 1, display: 'flex', flexDirection: 'column' }}>
        <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '8px', color: 'var(--text-main)', lineHeight: '1.3' }}>
          {event.title}
        </h3>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '5px', fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
            <Calendar size={13} style={{ color: 'var(--primary-accent)', flexShrink: 0 }} />
            <span>{formattedDate} • {event.time}</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
            <MapPin size={13} style={{ color: 'var(--text-subtle)' }} />
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{event.venue}</span>
          </div>

          {event.prizePool && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
              <Trophy size={13} style={{ color: 'var(--accent-amber)' }} />
              <span style={{ color: 'var(--text-main)', fontWeight: 600 }}>{event.prizePool}</span>
            </div>
          )}
        </div>

        <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '14px', lineHeight: '1.5', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
          {event.description}
        </p>

        <div style={{ marginTop: 'auto', display: 'flex', alignItems: 'center', gap: '8px', paddingTop: '10px', borderTop: '1px solid var(--border-subtle)' }}>
          <button
            type="button"
            className={`btn ${isRegistered ? 'btn-secondary' : 'btn-primary'} btn-sm`}
            onClick={() => toggleRSVP(event.id)}
            style={{ flex: 1, padding: '5px 12px', fontSize: '0.78rem' }}
          >
            {isRegistered ? (
              <>
                <CheckCircle size={13} style={{ color: 'var(--success)' }} />
                <span>RSVP Confirmed</span>
              </>
            ) : (
              <span>Register (RSVP)</span>
            )}
          </button>

          <Link
            to={`/events/${event.id}`}
            className="btn btn-secondary btn-sm"
            style={{ padding: '5px 8px' }}
            title="View event details"
          >
            <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    </div>
  );
};
