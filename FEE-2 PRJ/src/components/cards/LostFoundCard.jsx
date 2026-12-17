import React, { useState } from 'react';
import {
  MapPin,
  Calendar,
  Phone,
  User,
  Check
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';

export const LostFoundCard = ({ item }) => {
  const { currentUser } = useAuth();
  const { resolveLostFound } = useData();
  const [showContact, setShowContact] = useState(false);
  const [actionError, setActionError] = useState('');

  const isLost = item.type === 'Lost';
  const canResolve = item.status === 'Open' && (
    currentUser?.role === 'admin' ||
    !item.userId ||
    item.userId === currentUser?.id
  );

  const handleResolve = async () => {
    setActionError('');
    try {
      await resolveLostFound(item.id);
    } catch (err) {
      setActionError(err.message || 'Could not mark item as resolved.');
    }
  };

  return (
    <div className="card" style={{ padding: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
      <div style={{ height: '140px', position: 'relative', background: 'var(--bg-surface-subtle)' }}>
        <img
          src={item.image}
          alt={item.title}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
        <div
          style={{
            position: 'absolute',
            top: '8px',
            left: '8px',
            padding: '2px 8px',
            borderRadius: 'var(--radius-xs)',
            fontSize: '0.68rem',
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.04em',
            background: isLost ? 'var(--danger)' : 'var(--success)',
            color: 'var(--text-inverse)'
          }}
        >
          {item.type}
        </div>

        <div
          style={{
            position: 'absolute',
            top: '8px',
            right: '8px',
            padding: '2px 8px',
            borderRadius: 'var(--radius-xs)',
            fontSize: '0.68rem',
            fontWeight: 600,
            background: item.status === 'Resolved' ? 'var(--bg-surface)' : 'var(--overlay-scrim)',
            color: item.status === 'Resolved' ? 'var(--success)' : '#ffffff'
          }}
        >
          {item.status === 'Resolved' ? '✓ Resolved / Claimed' : 'Active'}
        </div>
      </div>

      <div style={{ padding: '16px', flex: 1, display: 'flex', flexDirection: 'column' }}>
        <div style={{ fontSize: '0.68rem', color: 'var(--primary-accent)', fontWeight: 600, textTransform: 'uppercase', marginBottom: '2px' }}>
          {item.category}
        </div>

        <h3 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '8px', lineHeight: '1.3' }}>
          {item.title}
        </h3>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '3px', fontSize: '0.76rem', color: 'var(--text-muted)', marginBottom: '10px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <MapPin size={13} style={{ color: 'var(--text-subtle)' }} />
            <span>{item.location}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Calendar size={13} style={{ color: 'var(--text-subtle)' }} />
            <span>Reported on: {item.date}</span>
          </div>
        </div>

        <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '12px', lineHeight: '1.45', flex: 1 }}>
          {item.description}
        </p>

        {showContact && (
          <div style={{ background: 'var(--bg-surface-subtle)', padding: '8px 10px', borderRadius: 'var(--radius-xs)', border: '1px solid var(--border-subtle)', marginBottom: '10px', fontSize: '0.78rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 600, color: 'var(--text-main)' }}>
              <User size={13} />
              <span>Contact: {item.contactName}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '3px', color: 'var(--primary-accent)', fontWeight: 600 }}>
              <Phone size={13} />
              <a href={`tel:${item.contactPhone}`}>{item.contactPhone}</a>
            </div>
          </div>
        )}

        {actionError && (
          <div style={{ fontSize: '0.75rem', color: 'var(--danger)', marginBottom: '8px', fontWeight: 600 }}>
            {actionError}
          </div>
        )}

        <div style={{ display: 'flex', gap: '8px', marginTop: 'auto', paddingTop: '10px', borderTop: '1px solid var(--border-subtle)' }}>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setShowContact(!showContact)}
            style={{ flex: 1, fontSize: '0.78rem' }}
          >
            <Phone size={13} />
            <span>{showContact ? 'Hide Details' : isLost ? 'Contact Poster' : 'Claim Item'}</span>
          </button>

          {canResolve && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={handleResolve}
              style={{ padding: '5px 9px', color: 'var(--success)' }}
              title="Mark as Returned / Resolved"
            >
              <Check size={14} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
