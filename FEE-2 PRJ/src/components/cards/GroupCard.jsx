import React from 'react';
import {
  Lock,
  Globe,
  MessageSquare,
  ArrowRight
} from 'lucide-react';

export const GroupCard = ({ group, onOpenChat }) => {

  return (
    <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '10px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <img
            src={group.avatar}
            alt={group.name}
            className="avatar-md"
            style={{ borderRadius: 'var(--radius-xs)' }}
          />
          <div>
            <h3 style={{ fontSize: '0.94rem', fontWeight: 700, color: 'var(--text-main)', lineHeight: '1.2' }}>
              {group.name}
            </h3>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '2px' }}>
              <span
                style={{
                  fontSize: '0.68rem',
                  fontWeight: 600,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '3px',
                  color: group.type === 'Private' ? 'var(--warning)' : 'var(--success)'
                }}
              >
                {group.type === 'Private' ? <Lock size={10} /> : <Globe size={10} />}
                {group.type}
              </span>
              <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                • {group.category}
              </span>
            </div>
          </div>
        </div>

        <span
          style={{
            fontSize: '0.68rem',
            background: 'var(--bg-surface-subtle)',
            padding: '2px 7px',
            borderRadius: 'var(--radius-xs)',
            color: 'var(--text-muted)',
            fontWeight: 600,
            border: '1px solid var(--border-subtle)'
          }}
        >
          {group.membersCount} members
        </span>
      </div>

      <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', lineHeight: '1.45', flex: 1 }}>
        {group.description}
      </p>

      {group.lastMessage && (
        <div
          style={{
            background: 'var(--bg-surface-subtle)',
            padding: '7px 10px',
            borderRadius: 'var(--radius-xs)',
            border: '1px solid var(--border-subtle)',
            fontSize: '0.75rem',
            color: 'var(--text-main)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '8px'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', overflow: 'hidden' }}>
            <MessageSquare size={12} style={{ color: 'var(--primary-accent)', flexShrink: 0 }} />
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {group.lastMessage}
            </span>
          </div>
          <span style={{ fontSize: '0.68rem', color: 'var(--text-subtle)', flexShrink: 0 }}>
            {group.lastMessageTime}
          </span>
        </div>
      )}

      <div style={{ marginTop: 'auto', paddingTop: '8px', borderTop: '1px solid var(--border-subtle)' }}>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => onOpenChat(group)}
          style={{ width: '100%', justifyContent: 'space-between', fontSize: '0.78rem' }}
        >
          <span>Open Group Chat</span>
          <ArrowRight size={13} />
        </button>
      </div>
    </div>
  );
};
