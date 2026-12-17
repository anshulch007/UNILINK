import React from 'react';
import {
  ThumbsUp,
  Building,
  Calendar
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';

export const SuggestionCard = ({ suggestion }) => {
  const { currentUser } = useAuth();
  const { toggleUpvoteSuggestion } = useData();

  const isUpvoted = suggestion.upvotedBy?.includes(currentUser.id);

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Implemented':
        return { className: 'status-pill-implemented', text: 'Implemented' };
      case 'In Progress':
        return { className: 'status-pill-in-progress', text: 'In Progress' };
      default:
        return { className: 'status-pill-under-review', text: 'Under Review' };
    }
  };

  const statusBadge = getStatusBadge(suggestion.status);

  return (
    <div className="card" style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
      <button
        onClick={() => toggleUpvoteSuggestion(suggestion.id)}
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '8px 12px',
          minWidth: '52px',
          borderRadius: 'var(--radius-sm)',
          background: isUpvoted ? 'var(--btn-primary-bg)' : 'var(--bg-surface-subtle)',
          color: isUpvoted ? 'var(--btn-primary-text)' : 'var(--text-main)',
          border: isUpvoted ? '1px solid var(--btn-primary-bg)' : '1px solid var(--border-subtle)',
          cursor: 'pointer',
          transition: 'all 0.15s ease'
        }}
        title={isUpvoted ? 'Remove upvote' : 'Upvote suggestion'}
      >
        <ThumbsUp size={16} fill={isUpvoted ? 'var(--btn-primary-text)' : 'none'} stroke={isUpvoted ? 'var(--btn-primary-text)' : 'currentColor'} />
        <span style={{ fontSize: '0.82rem', fontWeight: 700, marginTop: '3px' }}>{suggestion.upvotes}</span>
      </button>

      <div style={{ flex: 1 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px', flexWrap: 'wrap', gap: '8px' }}>
          <span style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            {suggestion.category}
          </span>

          <span className={statusBadge.className}>
            {statusBadge.text}
          </span>
        </div>

        <h3 style={{ fontSize: '1.02rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '8px', lineHeight: '1.3' }}>
          {suggestion.title}
        </h3>

        <p style={{ fontSize: '0.88rem', color: 'var(--text-main)', lineHeight: '1.5', marginBottom: '12px' }}>
          {suggestion.content}
        </p>

        {suggestion.adminNote && (
          <div
            style={{
              background: 'var(--bg-surface-subtle)',
              borderLeft: '3px solid var(--primary)',
              padding: '10px 14px',
              borderRadius: '0 var(--radius-sm) var(--radius-sm) 0',
              marginBottom: '10px',
              fontSize: '0.82rem',
              borderTop: '1px solid var(--border-subtle)',
              borderRight: '1px solid var(--border-subtle)',
              borderBottom: '1px solid var(--border-subtle)'
            }}
          >
            <div style={{ fontWeight: 700, color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '3px' }}>
              <Building size={14} />
              <span>Campus Administration Response:</span>
            </div>
            <p style={{ color: 'var(--text-main)' }}>{suggestion.adminNote}</p>
          </div>
        )}

        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.74rem', color: 'var(--text-muted)' }}>
          <Calendar size={12} />
          <span>Submitted anonymously on {suggestion.date}</span>
        </div>
      </div>
    </div>
  );
};
