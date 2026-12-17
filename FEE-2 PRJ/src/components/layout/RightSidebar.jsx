import React from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  Vote,
  PhoneCall,
  ChevronRight,
  MapPin,
  ShieldAlert
} from 'lucide-react';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../context/AuthContext';
import { formatEventDateParts } from '../../utils/formatters';

export const RightSidebar = () => {
  const { polls, events, submitPollVote } = useData();
  const { currentUser } = useAuth();

  const activePoll = polls[0];
  const hasVoted = Boolean(activePoll?.votedUsers && activePoll.votedUsers[currentUser?.id]);
  const upcomingEvent = events[0];
  const eventDate = upcomingEvent ? formatEventDateParts(upcomingEvent.date) : null;

  return (
    <aside className="sidebar-right">
      {activePoll && (
        <div className="card" style={{ padding: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div style={{ background: 'var(--primary-accent-subtle)', color: 'var(--primary-accent)', padding: '5px', borderRadius: 'var(--radius-xs)' }}>
                <Vote size={15} />
              </div>
              <h3 style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--text-main)' }}>Campus Pulse Poll</h3>
            </div>
            <span style={{ fontSize: '0.68rem', color: 'var(--text-subtle)', fontWeight: 600 }}>Active</span>
          </div>

          <p style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--text-main)', marginBottom: '10px', lineHeight: '1.4' }}>
            {activePoll.question}
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {activePoll.options.slice(0, 3).map((opt) => {
              const total = activePoll.totalVotes || 1;
              const percent = Math.round((opt.votes / total) * 100);
              const isMyVote = activePoll.votedUsers?.[currentUser?.id] === opt.id;

              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={hasVoted}
                  onClick={() => submitPollVote(activePoll.id, opt.id)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '7px 10px',
                    borderRadius: 'var(--radius-xs)',
                    background: isMyVote ? 'var(--primary-accent-subtle)' : 'var(--bg-surface-subtle)',
                    border: isMyVote ? '1px solid var(--primary-accent)' : '1px solid var(--border-subtle)',
                    fontSize: '0.8rem',
                    color: 'var(--text-main)',
                    cursor: hasVoted ? 'default' : 'pointer',
                    textAlign: 'left',
                    position: 'relative',
                    overflow: 'hidden'
                  }}
                >
                  {hasVoted && (
                    <div
                      style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        bottom: 0,
                        width: `${percent}%`,
                        background: 'var(--primary-accent)',
                        opacity: 0.12,
                        zIndex: 0,
                        transition: 'width 0.4s ease'
                      }}
                    />
                  )}

                  <span style={{ position: 'relative', zIndex: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {opt.text}
                  </span>

                  {hasVoted && (
                    <span style={{ position: 'relative', zIndex: 1, fontWeight: 700, color: 'var(--primary-accent)', fontSize: '0.74rem', marginLeft: '6px' }}>
                      {percent}%
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <Link
            to="/polls"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'flex-end',
              gap: '4px',
              fontSize: '0.74rem',
              color: 'var(--primary-accent)',
              fontWeight: 600,
              marginTop: '10px'
            }}
          >
            All campus polls <ChevronRight size={12} />
          </Link>
        </div>
      )}

      {upcomingEvent && (
        <div className="card" style={{ padding: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div style={{ background: 'var(--accent-amber-light)', color: 'var(--accent-amber)', padding: '5px', borderRadius: 'var(--radius-xs)' }}>
                <Calendar size={15} />
              </div>
              <h3 style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--text-main)' }}>Upcoming Campus Event</h3>
            </div>
            <span style={{ fontSize: '0.68rem', color: 'var(--accent-amber)', fontWeight: 600 }}>{upcomingEvent.category}</span>
          </div>

          <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
            <div className="event-date-badge" aria-label={eventDate?.formatted}>
              <span className="event-date-badge-month">{eventDate?.month}</span>
              <div className="event-date-badge-body">
                <span className="event-date-badge-day">{eventDate?.day}</span>
                {eventDate?.year && (
                  <span className="event-date-badge-year">{eventDate.year}</span>
                )}
              </div>
            </div>

            <div style={{ minWidth: 0, flex: 1 }}>
              <div
                style={{
                  fontWeight: 600,
                  fontSize: '0.84rem',
                  color: 'var(--text-main)',
                  lineHeight: '1.35',
                  marginBottom: '4px',
                  display: '-webkit-box',
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: 'vertical',
                  overflow: 'hidden'
                }}
              >
                {upcomingEvent.title}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                <MapPin size={12} style={{ flexShrink: 0, color: 'var(--text-subtle)' }} />
                <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {upcomingEvent.venue || upcomingEvent.location || 'Campus Venue'}
                </span>
              </div>
            </div>
          </div>

          <Link
            to={`/events/${upcomingEvent.id}`}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'flex-end',
              gap: '4px',
              fontSize: '0.74rem',
              color: 'var(--primary-accent)',
              fontWeight: 600,
              marginTop: '10px'
            }}
          >
            View event details <ChevronRight size={12} />
          </Link>
        </div>
      )}

      <div className="card" style={{ padding: '14px 16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
          <ShieldAlert size={15} style={{ color: 'var(--danger)' }} />
          <h3 style={{ fontSize: '0.86rem', fontWeight: 700, color: 'var(--text-main)' }}>Campus Emergency</h3>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '0.78rem' }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              background: 'var(--bg-surface-subtle)',
              padding: '6px 10px',
              borderRadius: 'var(--radius-xs)',
              border: '1px solid var(--border-subtle)'
            }}
          >
            <div>
              <div style={{ fontWeight: 600, color: 'var(--text-main)' }}>Campus Medical Center</div>
              <div style={{ color: 'var(--text-muted)', fontSize: '0.68rem' }}>Ambulance Desk (24x7)</div>
            </div>
            <a href="tel:+911127892108" style={{ color: 'var(--danger)', fontWeight: 600, fontSize: '0.72rem', display: 'flex', alignItems: 'center', gap: '3px' }}>
              <PhoneCall size={11} /> 2108
            </a>
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              background: 'var(--bg-surface-subtle)',
              padding: '6px 10px',
              borderRadius: 'var(--radius-xs)',
              border: '1px solid var(--border-subtle)'
            }}
          >
            <div>
              <div style={{ fontWeight: 600, color: 'var(--text-main)' }}>Main Gate Security</div>
              <div style={{ color: 'var(--text-muted)', fontSize: '0.68rem' }}>Control Room</div>
            </div>
            <a href="tel:+911127892100" style={{ color: 'var(--text-main)', fontWeight: 600, fontSize: '0.72rem', display: 'flex', alignItems: 'center', gap: '3px' }}>
              <PhoneCall size={11} /> 2100
            </a>
          </div>
        </div>
      </div>
    </aside>
  );
};
