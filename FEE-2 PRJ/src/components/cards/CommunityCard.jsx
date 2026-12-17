import React from 'react';
import {
  Users,
  Code2,
  Cpu,
  Globe,
  Music,
  Palette,
  Mic2,
  Trophy,
  Check,
  Plus
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';

export const CommunityCard = ({ community }) => {
  const { currentUser } = useAuth();
  const { toggleJoinCommunity } = useData();

  const isJoined = currentUser?.joinedCommunities?.includes(community.id);

  const getIcon = (iconName) => {
    switch (iconName) {
      case 'Code2': return <Code2 size={18} />;
      case 'Cpu': return <Cpu size={18} />;
      case 'Globe': return <Globe size={18} />;
      case 'Music': return <Music size={18} />;
      case 'Palette': return <Palette size={18} />;
      case 'Mic2': return <Mic2 size={18} />;
      case 'Trophy': return <Trophy size={18} />;
      default: return <Users size={18} />;
    }
  };

  return (
    <div className="card" style={{ padding: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
      <div style={{ height: '110px', position: 'relative', background: 'var(--bg-surface-subtle)' }}>
        <img
          src={community.banner}
          alt={community.name}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
        <div
          style={{
            position: 'absolute',
            top: '8px',
            right: '8px',
            background: 'var(--overlay-scrim)',
            backdropFilter: 'blur(4px)',
            color: '#ffffff',
            padding: '2px 8px',
            borderRadius: 'var(--radius-xs)',
            fontSize: '0.68rem',
            fontWeight: 600,
            letterSpacing: '0.04em'
          }}
        >
          {community.category}
        </div>
      </div>

      <div style={{ padding: '16px', flex: 1, display: 'flex', flexDirection: 'column' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
          <div
            style={{
              width: '34px',
              height: '34px',
              borderRadius: 'var(--radius-sm)',
              background: 'var(--primary-light)',
              color: 'var(--primary-accent)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0
            }}
          >
            {getIcon(community.icon)}
          </div>
          <div>
            <h3 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-main)', lineHeight: '1.2' }}>
              {community.name}
            </h3>
            <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
              Faculty / Lead: {community.lead}
            </span>
          </div>
        </div>

        <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '12px', lineHeight: '1.5', flex: 1 }}>
          {community.description}
        </p>

        {community.tags && community.tags.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginBottom: '12px' }}>
            {community.tags.map(t => (
              <span
                key={t}
                style={{
                  fontSize: '0.68rem',
                  color: 'var(--text-muted)',
                  background: 'var(--bg-surface-subtle)',
                  padding: '1px 6px',
                  borderRadius: 'var(--radius-xs)',
                  fontWeight: 500,
                  border: '1px solid var(--border-subtle)'
                }}
              >
                #{t}
              </span>
            ))}
          </div>
        )}

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: '10px', borderTop: '1px solid var(--border-subtle)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            <Users size={13} />
            <span><strong>{community.membersCount}</strong> Members</span>
          </div>

          <button
            type="button"
            className={`btn ${isJoined ? 'btn-secondary' : 'btn-primary'} btn-sm`}
            onClick={() => toggleJoinCommunity(community.id)}
            style={{ padding: '5px 12px', fontSize: '0.78rem' }}
          >
            {isJoined ? (
              <>
                <Check size={13} style={{ color: 'var(--success)' }} />
                <span>Joined</span>
              </>
            ) : (
              <>
                <Plus size={13} />
                <span>Join Club</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
