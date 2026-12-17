import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Building, ArrowLeft } from 'lucide-react';
import { useData } from '../context/DataContext';
import { GroupCard } from '../components/cards/GroupCard';
import { GroupChatModal } from '../components/modals/GroupChatModal';

export const HostelGroups = () => {
  const { groups } = useData();
  const [activeGroupChat, setActiveGroupChat] = useState(null);

  const hostelGroups = groups.filter(g => g.category === 'Hostel' || g.name.toLowerCase().includes('hostel'));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Link
          to="/hostel"
          style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'var(--text-muted)', fontSize: '0.86rem', fontWeight: 600 }}
        >
          <ArrowLeft size={16} /> Back to Hostel Dashboard
        </Link>
        <span style={{ fontSize: '0.78rem', color: 'var(--secondary)', fontWeight: 700 }}>Block Discussions</span>
      </div>

      <div className="card" style={{ padding: '24px' }}>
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
            <Building size={22} />
          </div>
          <div>
            <h1 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-main)', letterSpacing: '-0.02em', marginBottom: '4px' }}>
              Hostel Block & Floor Groups
            </h1>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', margin: 0, lineHeight: 1.5 }}>
              Coordinate with fellow block residents for sports, study notes, laundry slots, and floor discussions.
            </p>
          </div>
        </div>
      </div>

      {hostelGroups.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '44px 20px', color: 'var(--text-muted)' }}>
          <Building size={32} style={{ margin: '0 auto 10px auto', opacity: 0.45 }} />
          <h3 style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-main)', marginBottom: '4px' }}>
            No hostel block groups available
          </h3>
          <p style={{ fontSize: '0.84rem' }}>
            Create a Hostel Block group from Study Groups to start coordinating with floor mates.
          </p>
        </div>
      ) : (
        <div className="grid-2">
          {hostelGroups.map(group => (
            <GroupCard
              key={group.id}
              group={group}
              onOpenChat={(g) => setActiveGroupChat(g)}
            />
          ))}
        </div>
      )}

      <GroupChatModal
        group={activeGroupChat}
        onClose={() => setActiveGroupChat(null)}
      />
    </div>
  );
};
