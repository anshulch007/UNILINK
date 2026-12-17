import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  X,
  Users,
  MessageSquare,
  Calendar,
  Megaphone,
  SearchCheck,
  Car,
  ChevronRight
} from 'lucide-react';
import { useData } from '../../context/DataContext';

export const SearchModal = ({ isOpen, onClose }) => {
  const [query, setQuery] = useState('');
  const [filterType, setFilterType] = useState('all');
  const inputRef = useRef(null);
  const navigate = useNavigate();

  const {
    posts,
    communities,
    groups,
    events,
    announcements,
    lostFound,
    travelRides
  } = useData();

  const handleClose = () => {
    setQuery('');
    setFilterType('all');
    onClose();
  };

  useEffect(() => {
    if (!isOpen) return;
    const timer = setTimeout(() => inputRef.current?.focus(), 50);
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setQuery('');
        setFilterType('all');
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const q = query.toLowerCase().trim();

  const matchedPosts = posts.filter(p =>
    (p.content && p.content.toLowerCase().includes(q)) ||
    (p.authorName && p.authorName.toLowerCase().includes(q)) ||
    (Array.isArray(p.tags) && p.tags.some(t => t.toLowerCase().includes(q)))
  );

  const matchedCommunities = communities.filter(c =>
    (c.name && c.name.toLowerCase().includes(q)) ||
    (c.description && c.description.toLowerCase().includes(q)) ||
    (c.category && c.category.toLowerCase().includes(q)) ||
    (Array.isArray(c.tags) && c.tags.some(t => t.toLowerCase().includes(q)))
  );

  const matchedGroups = groups.filter(g =>
    (g.name && g.name.toLowerCase().includes(q)) ||
    (g.description && g.description.toLowerCase().includes(q)) ||
    (g.category && g.category.toLowerCase().includes(q))
  );

  const matchedEvents = events.filter(e =>
    (e.title && e.title.toLowerCase().includes(q)) ||
    (e.description && e.description.toLowerCase().includes(q)) ||
    (e.category && e.category.toLowerCase().includes(q))
  );

  const matchedAnnouncements = announcements.filter(a =>
    (a.title && a.title.toLowerCase().includes(q)) ||
    (a.content && a.content.toLowerCase().includes(q))
  );

  const matchedLostFound = lostFound.filter(lf =>
    (lf.title && lf.title.toLowerCase().includes(q)) ||
    (lf.description && lf.description.toLowerCase().includes(q)) ||
    (lf.location && lf.location.toLowerCase().includes(q))
  );

  const matchedTravel = travelRides.filter(tr =>
    (tr.from && tr.from.toLowerCase().includes(q)) ||
    (tr.to && tr.to.toLowerCase().includes(q)) ||
    (tr.driverName && tr.driverName.toLowerCase().includes(q))
  );

  const hasVisibleResults = q && (
    ((filterType === 'all' || filterType === 'posts') && matchedPosts.length > 0) ||
    ((filterType === 'all' || filterType === 'clubs') && matchedCommunities.length > 0) ||
    ((filterType === 'all' || filterType === 'groups') && matchedGroups.length > 0) ||
    ((filterType === 'all' || filterType === 'events') && matchedEvents.length > 0) ||
    ((filterType === 'all' || filterType === 'notices') && matchedAnnouncements.length > 0) ||
    ((filterType === 'all' || filterType === 'lost') && matchedLostFound.length > 0) ||
    ((filterType === 'all' || filterType === 'rides') && matchedTravel.length > 0)
  );

  const handleSelect = (route) => {
    navigate(route);
    handleClose();
  };

  return (
    <div className="modal-backdrop" onClick={handleClose}>
      <div
        className="modal-card"
        style={{ maxWidth: '650px', maxHeight: '80vh' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: 'flex', alignItems: 'center', padding: '16px 20px', borderBottom: '1px solid var(--border-subtle)', gap: '12px' }}>
          <Search size={20} style={{ color: 'var(--primary)', flexShrink: 0 }} />
          <input
            ref={inputRef}
            type="text"
            className="form-input"
            style={{ border: 'none', background: 'transparent', padding: '4px', fontSize: '1.05rem', boxShadow: 'none' }}
            placeholder="Search posts, clubs, groups, events, lost items, rides..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          {query && (
            <button type="button" onClick={() => setQuery('')} style={{ color: 'var(--text-muted)' }} aria-label="Clear search">
              <X size={16} />
            </button>
          )}
          <button type="button" className="icon-btn" onClick={handleClose} style={{ width: '32px', height: '32px' }} aria-label="Close search">
            <X size={16} />
          </button>
        </div>

        <div style={{ display: 'flex', gap: '6px', padding: '10px 20px', background: 'var(--bg-surface-subtle)', overflowX: 'auto', borderBottom: '1px solid var(--border-subtle)' }}>
          {['all', 'posts', 'clubs', 'groups', 'events', 'notices', 'lost', 'rides'].map(type => (
            <button
              key={type}
              type="button"
              onClick={() => setFilterType(type)}
              style={{
                padding: '4px 12px',
                borderRadius: 'var(--radius-sm)',
                fontSize: '0.78rem',
                fontWeight: filterType === type ? 700 : 500,
                background: filterType === type ? 'var(--btn-primary-bg)' : 'var(--bg-surface)',
                color: filterType === type ? 'var(--btn-primary-text)' : 'var(--text-muted)',
                border: filterType === type ? '1px solid var(--btn-primary-bg)' : '1px solid var(--border-subtle)',
                textTransform: 'capitalize',
                cursor: 'pointer',
                whiteSpace: 'nowrap'
              }}
            >
              {type}
            </button>
          ))}
        </div>

        <div style={{ padding: '16px 20px', overflowY: 'auto', maxHeight: '55vh' }}>
          {!q ? (
            <div style={{ textAlign: 'center', padding: '30px 20px', color: 'var(--text-muted)' }}>
              <Search size={36} style={{ margin: '0 auto 12px auto', opacity: 0.4 }} />
              <p style={{ fontWeight: 600 }}>Type anything to search across UniLink</p>
              <p style={{ fontSize: '0.8rem', marginTop: '4px' }}>Try searching "Hackathon", "Calculator", "Library", "Coding", or "Metro"</p>
            </div>
          ) : !hasVisibleResults ? (
            <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--text-muted)' }}>
              <p style={{ fontWeight: 600 }}>No campus results found for "{query}"</p>
              <p style={{ fontSize: '0.8rem', marginTop: '4px' }}>Try different keywords or switch the filter tab.</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {(filterType === 'all' || filterType === 'events') && matchedEvents.length > 0 && (
                <div>
                  <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-subtle)', textTransform: 'uppercase', marginBottom: '6px' }}>
                    Events ({matchedEvents.length})
                  </div>
                  {matchedEvents.map(ev => (
                    <div
                      key={ev.id}
                      onClick={() => handleSelect(`/events/${ev.id}`)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '10px 12px',
                        borderRadius: 'var(--radius-md)',
                        background: 'var(--bg-surface-subtle)',
                        marginBottom: '6px',
                        cursor: 'pointer'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <Calendar size={16} style={{ color: 'var(--primary)' }} />
                        <div>
                          <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>{ev.title}</div>
                          <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>{ev.date} • {ev.venue}</div>
                        </div>
                      </div>
                      <ChevronRight size={16} style={{ color: 'var(--text-muted)' }} />
                    </div>
                  ))}
                </div>
              )}

              {(filterType === 'all' || filterType === 'clubs') && matchedCommunities.length > 0 && (
                <div>
                  <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-subtle)', textTransform: 'uppercase', marginBottom: '6px' }}>
                    Communities ({matchedCommunities.length})
                  </div>
                  {matchedCommunities.map(c => (
                    <div
                      key={c.id}
                      onClick={() => handleSelect('/communities')}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '10px 12px',
                        borderRadius: 'var(--radius-md)',
                        background: 'var(--bg-surface-subtle)',
                        marginBottom: '6px',
                        cursor: 'pointer'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <Users size={16} style={{ color: 'var(--secondary)' }} />
                        <div>
                          <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>{c.name}</div>
                          <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>{c.membersCount} members • {c.category}</div>
                        </div>
                      </div>
                      <ChevronRight size={16} style={{ color: 'var(--text-muted)' }} />
                    </div>
                  ))}
                </div>
              )}

              {(filterType === 'all' || filterType === 'notices') && matchedAnnouncements.length > 0 && (
                <div>
                  <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-subtle)', textTransform: 'uppercase', marginBottom: '6px' }}>
                    Official Announcements ({matchedAnnouncements.length})
                  </div>
                  {matchedAnnouncements.map(a => (
                    <div
                      key={a.id}
                      onClick={() => handleSelect('/announcements')}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '10px 12px',
                        borderRadius: 'var(--radius-md)',
                        background: 'var(--bg-surface-subtle)',
                        marginBottom: '6px',
                        cursor: 'pointer'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <Megaphone size={16} style={{ color: 'var(--danger)' }} />
                        <div>
                          <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>{a.title}</div>
                          <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>{a.issuedBy} • {a.date}</div>
                        </div>
                      </div>
                      <ChevronRight size={16} style={{ color: 'var(--text-muted)' }} />
                    </div>
                  ))}
                </div>
              )}

              {(filterType === 'all' || filterType === 'lost') && matchedLostFound.length > 0 && (
                <div>
                  <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-subtle)', textTransform: 'uppercase', marginBottom: '6px' }}>
                    Lost & Found ({matchedLostFound.length})
                  </div>
                  {matchedLostFound.map(lf => (
                    <div
                      key={lf.id}
                      onClick={() => handleSelect('/lost-found')}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '10px 12px',
                        borderRadius: 'var(--radius-md)',
                        background: 'var(--bg-surface-subtle)',
                        marginBottom: '6px',
                        cursor: 'pointer'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <SearchCheck size={16} style={{ color: 'var(--warning)' }} />
                        <div>
                          <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>
                            [{lf.type}] {lf.title}
                          </div>
                          <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>{lf.location}</div>
                        </div>
                      </div>
                      <ChevronRight size={16} style={{ color: 'var(--text-muted)' }} />
                    </div>
                  ))}
                </div>
              )}

              {(filterType === 'all' || filterType === 'posts') && matchedPosts.length > 0 && (
                <div>
                  <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-subtle)', textTransform: 'uppercase', marginBottom: '6px' }}>
                    Feed Posts ({matchedPosts.length})
                  </div>
                  {matchedPosts.map(p => (
                    <div
                      key={p.id}
                      onClick={() => handleSelect('/')}
                      style={{
                        padding: '10px 12px',
                        borderRadius: 'var(--radius-md)',
                        background: 'var(--bg-surface-subtle)',
                        marginBottom: '6px',
                        cursor: 'pointer'
                      }}
                    >
                      <div style={{ fontWeight: 600, fontSize: '0.86rem', marginBottom: '2px' }}>{p.authorName} ({p.authorBranch})</div>
                      <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {p.content}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {(filterType === 'all' || filterType === 'groups') && matchedGroups.length > 0 && (
                <div>
                  <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-subtle)', textTransform: 'uppercase', marginBottom: '6px' }}>
                    Study Groups ({matchedGroups.length})
                  </div>
                  {matchedGroups.map(g => (
                    <div
                      key={g.id}
                      onClick={() => handleSelect('/groups')}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '10px 12px',
                        borderRadius: 'var(--radius-md)',
                        background: 'var(--bg-surface-subtle)',
                        marginBottom: '6px',
                        cursor: 'pointer'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <MessageSquare size={16} style={{ color: 'var(--primary-accent)' }} />
                        <div>
                          <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>{g.name}</div>
                          <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>{g.membersCount} members • {g.category}</div>
                        </div>
                      </div>
                      <ChevronRight size={16} style={{ color: 'var(--text-muted)' }} />
                    </div>
                  ))}
                </div>
              )}

              {(filterType === 'all' || filterType === 'rides') && matchedTravel.length > 0 && (
                <div>
                  <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-subtle)', textTransform: 'uppercase', marginBottom: '6px' }}>
                    Carpool & Travel ({matchedTravel.length})
                  </div>
                  {matchedTravel.map(tr => (
                    <div
                      key={tr.id}
                      onClick={() => handleSelect('/travel')}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '10px 12px',
                        borderRadius: 'var(--radius-md)',
                        background: 'var(--bg-surface-subtle)',
                        marginBottom: '6px',
                        cursor: 'pointer'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <Car size={16} style={{ color: 'var(--success)' }} />
                        <div>
                          <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>
                            {tr.from} → {tr.to}
                          </div>
                          <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                            {tr.driverName} • {tr.date} {tr.time} • {tr.availableSeats} seats left
                          </div>
                        </div>
                      </div>
                      <ChevronRight size={16} style={{ color: 'var(--text-muted)' }} />
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
