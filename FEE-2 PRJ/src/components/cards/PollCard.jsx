import React from 'react';
import {
  Vote,
  Clock,
  CheckCircle2,
  Users
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';

export const PollCard = ({ poll }) => {
  const { currentUser } = useAuth();
  const { submitPollVote } = useData();

  const userVote = poll.votedUsers ? poll.votedUsers[currentUser.id] : null;
  const hasVoted = Boolean(userVote);

  const optionColors = ['var(--primary-accent)', 'var(--info)', 'var(--success)', 'var(--accent-amber)', 'var(--secondary)'];

  const handleVote = (optionId) => {
    if (hasVoted) return;
    submitPollVote(poll.id, optionId);

    try {
      confetti({
        particleCount: 40,
        spread: 60,
        origin: { y: 0.8 }
      });
    } catch {
      // Confetti animation is non-critical
    }
  };

  return (
    <div className="card" style={{ marginBottom: '16px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{ background: 'var(--bg-surface-subtle)', color: 'var(--text-muted)', padding: '6px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-subtle)' }}>
            <Vote size={16} />
          </div>
          <div>
            <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)', fontWeight: 600 }}>Created by {poll.createdBy}</span>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.74rem', color: 'var(--text-muted)', background: 'var(--bg-surface-subtle)', padding: '3px 10px', borderRadius: 'var(--radius-full)', border: '1px solid var(--border-subtle)' }}>
          <Clock size={12} />
          <span>{poll.expiresIn}</span>
        </div>
      </div>

      <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '14px', lineHeight: '1.35' }}>
        {poll.question}
      </h3>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {poll.options.map((option, index) => {
          const total = poll.totalVotes || 1;
          const percent = poll.totalVotes > 0 ? Math.round((option.votes / total) * 100) : 0;
          const isSelected = userVote === option.id;
          const barColor = optionColors[index % optionColors.length];

          return (
            <button
              key={option.id}
              onClick={() => handleVote(option.id)}
              disabled={hasVoted}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '10px 14px',
                borderRadius: 'var(--radius-md)',
                background: 'var(--bg-surface-subtle)',
                border: isSelected ? `2px solid ${barColor}` : '1px solid var(--border-subtle)',
                position: 'relative',
                overflow: 'hidden',
                cursor: hasVoted ? 'default' : 'pointer',
                textAlign: 'left'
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
                    background: barColor,
                    opacity: 0.35,
                    zIndex: 0,
                    transition: 'width 0.6s ease'
                  }}
                />
              )}

              <div style={{ position: 'relative', zIndex: 1, display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  {isSelected && (
                    <CheckCircle2 size={16} style={{ color: barColor, flexShrink: 0 }} />
                  )}
                  <span style={{ color: 'var(--text-main)', fontWeight: isSelected ? 700 : 600, fontSize: '0.9rem' }}>
                    {option.text}
                  </span>
                </div>

                {hasVoted && (
                  <span style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text-main)' }}>
                    {percent}% <span style={{ fontSize: '0.72rem', opacity: 0.75 }}>({option.votes})</span>
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '12px', paddingTop: '10px', borderTop: '1px solid var(--border-subtle)', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <Users size={14} />
          <span><strong>{poll.totalVotes}</strong> students voted</span>
        </div>

        {hasVoted ? (
          <span style={{ color: 'var(--success)', fontWeight: 600 }}>✓ Your vote is recorded</span>
        ) : (
          <span style={{ color: 'var(--primary)', fontWeight: 600 }}>Click an option to cast your vote</span>
        )}
      </div>
    </div>
  );
};
