import React from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Calendar,
  MapPin,
  Trophy,
  Users,
  CheckCircle,
  ArrowLeft,
  Mail
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { formatEventDateParts } from '../utils/formatters';

export const EventDetail = () => {
  const { id } = useParams();
  const { currentUser } = useAuth();
  const { events, toggleRSVP } = useData();

  const event = events.find(e => e.id === id);

  if (!event) {
    return (
      <div className="card" style={{ textAlign: 'center', padding: '60px 20px' }}>
        <h2 style={{ fontSize: '1.4rem', fontWeight: 700, marginBottom: '12px' }}>Event Not Found</h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: '20px' }}>
          The requested event may have expired or was removed.
        </p>
        <Link to="/events" className="btn btn-primary btn-sm">
          <ArrowLeft size={16} /> Back to Events Catalog
        </Link>
      </div>
    );
  }

  const isRegistered = event.registeredUsers?.includes(currentUser.id);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Link
          to="/events"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            color: 'var(--text-muted)',
            fontSize: '0.88rem',
            fontWeight: 600
          }}
        >
          <ArrowLeft size={16} /> Back to Events
        </Link>

        <span
          style={{
            fontSize: '0.75rem',
            padding: '4px 10px',
            borderRadius: 'var(--radius-sm)',
            background: 'var(--primary-light)',
            color: 'var(--primary)',
            fontWeight: 700,
            border: '1px solid var(--border-subtle)'
          }}
        >
          {event.category}
        </span>
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ height: '280px', position: 'relative', background: 'var(--bg-surface-subtle)' }}>
          <img
            src={event.banner}
            alt={event.title}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: 'linear-gradient(to top, var(--overlay-scrim) 0%, transparent 100%)'
            }}
          />
          <div
            style={{
              position: 'absolute',
              bottom: '20px',
              left: '20px',
              right: '20px',
              color: 'white'
            }}
          >
            <div style={{ fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 700, color: 'var(--sidebar-active-border)', marginBottom: '4px' }}>
              Organized by {event.organizer}
            </div>
            <h1 style={{ fontSize: '1.6rem', fontWeight: 800, lineHeight: '1.2' }}>
              {event.title}
            </h1>
          </div>
        </div>

        <div style={{ padding: '16px 20px', background: 'var(--bg-surface-subtle)', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '14px', borderBottom: '1px solid var(--border-subtle)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Calendar size={18} style={{ color: 'var(--primary)' }} />
            <div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Date & Time</div>
              <div style={{ fontSize: '0.85rem', fontWeight: 700 }}>{formatEventDateParts(event.date).formatted} • {event.time}</div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <MapPin size={18} style={{ color: 'var(--secondary)' }} />
            <div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Location</div>
              <div style={{ fontSize: '0.85rem', fontWeight: 700 }}>{event.venue}</div>
            </div>
          </div>

          {event.prizePool && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Trophy size={18} style={{ color: 'var(--warning)' }} />
              <div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Prizes & Perks</div>
                <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--warning)' }}>{event.prizePool}</div>
              </div>
            </div>
          )}

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Users size={18} style={{ color: 'var(--success)' }} />
            <div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Attending</div>
              <div style={{ fontSize: '0.85rem', fontWeight: 700 }}>{event.attendeesCount} Students</div>
            </div>
          </div>
        </div>

        <div style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <div style={{ fontWeight: 700, fontSize: '0.92rem', color: isRegistered ? 'var(--success)' : 'var(--text-main)' }}>
              {isRegistered ? 'You are registered for this event.' : 'Seats are filling fast! Confirm your spot.'}
            </div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              {event.eligibility}
            </div>
          </div>

          <button
            className={`btn ${isRegistered ? 'btn-secondary' : 'btn-primary'}`}
            onClick={() => toggleRSVP(event.id)}
          >
            {isRegistered ? (
              <>
                <CheckCircle size={16} style={{ color: 'var(--success)' }} />
                <span>Cancel RSVP</span>
              </>
            ) : (
              <span>Register & Confirm RSVP</span>
            )}
          </button>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '12px' }}>About this Event</h2>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-main)', lineHeight: '1.6', marginBottom: '16px' }}>
            {event.description}
          </p>

          <h3 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '8px' }}>Eligibility & Requirements</h3>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: '1.5', marginBottom: '16px' }}>
            {event.eligibility}
          </p>

          <div style={{ background: 'var(--bg-surface-subtle)', padding: '12px 14px', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.82rem' }}>
            <Mail size={16} style={{ color: 'var(--primary)' }} />
            <span>Questions? Contact organizers: <strong>{event.contactEmail}</strong></span>
          </div>
        </div>

        <div className="card">
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '14px' }}>Event Schedule</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {event.schedule?.map((item, index) => (
              <div
                key={index}
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '12px',
                  position: 'relative'
                }}
              >
                <div
                  style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '50%',
                    background: 'var(--primary-light)',
                    color: 'var(--primary)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 700,
                    fontSize: '0.8rem',
                    flexShrink: 0
                  }}
                >
                  {index + 1}
                </div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.88rem', color: 'var(--text-main)' }}>
                    {item.title}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    {item.time}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
