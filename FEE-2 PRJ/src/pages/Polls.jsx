import React, { useState } from 'react';
import {
  BarChart3,
  PlusCircle
} from 'lucide-react';
import { useData } from '../context/DataContext';
import { PollCard } from '../components/cards/PollCard';
import { CreateItemModal } from '../components/modals/CreateItemModal';

export const Polls = () => {
  const { polls } = useData();
  const [isCreatePollOpen, setIsCreatePollOpen] = useState(false);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div className="card" style={{ padding: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '14px' }}>
            <div style={{
              width: '44px',
              height: '44px',
              borderRadius: 'var(--radius-md)',
              background: 'var(--bg-surface-subtle)',
              border: '1px solid var(--border-subtle)',
              color: 'var(--primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0
            }}>
              <BarChart3 size={22} />
            </div>
            <div>
              <h1 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-main)', letterSpacing: '-0.02em', marginBottom: '4px' }}>
                Campus Opinion Polls
              </h1>
              <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', margin: 0, lineHeight: 1.5 }}>
                Participate in student referendums, fest schedules, academic feedback, and institutional polls.
              </p>
            </div>
          </div>

          <button
            className="btn btn-primary"
            onClick={() => setIsCreatePollOpen(true)}
          >
            <PlusCircle size={15} />
            <span>Create Poll</span>
          </button>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        {polls && polls.length > 0 ? (
          polls.map(poll => (
            <PollCard key={poll.id} poll={poll} />
          ))
        ) : (
          <div className="card" style={{ textAlign: 'center', padding: '48px 20px', color: 'var(--text-muted)' }}>
            <BarChart3 size={36} style={{ margin: '0 auto 12px', opacity: 0.4 }} />
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '6px' }}>No Active Campus Polls</h3>
            <p style={{ fontSize: '0.88rem', margin: 0 }}>Be the first to launch a student opinion poll for the campus.</p>
          </div>
        )}
      </div>

      <CreateItemModal
        isOpen={isCreatePollOpen}
        onClose={() => setIsCreatePollOpen(false)}
        defaultTab="poll"
      />
    </div>
  );
};
