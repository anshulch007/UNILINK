import React, { useState } from 'react';
import { MessageSquare, Plus } from 'lucide-react';
import { useData } from '../context/DataContext';
import { GroupCard } from '../components/cards/GroupCard';
import { CreateItemModal } from '../components/modals/CreateItemModal';
import { GroupChatModal } from '../components/modals/GroupChatModal';

export const Groups = () => {
  const { groups } = useData();
  const [activeGroupChat, setActiveGroupChat] = useState(null);
  const [isCreateGroupOpen, setIsCreateGroupOpen] = useState(false);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
      <div className="page-header">
        <div className="page-header-row">
          <div className="page-header-title">
            <div className="page-header-icon" style={{ background: 'var(--primary-accent-subtle)', color: 'var(--primary-accent)' }}>
              <MessageSquare size={20} />
            </div>
            <div>
              <h1>Student Study Groups & Course Circles</h1>
              <p className="page-header-desc">
                Collaborative study circles, subject revision channels, and project discussion rooms with real-time chat.
              </p>
            </div>
          </div>

          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => setIsCreateGroupOpen(true)}
          >
            <Plus size={15} />
            <span>Create Study Group</span>
          </button>
        </div>
      </div>

      {groups.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '48px 24px', color: 'var(--text-muted)' }}>
          <MessageSquare size={32} style={{ margin: '0 auto 12px auto', opacity: 0.5 }} />
          <h3 style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-main)', marginBottom: '4px' }}>
            No study groups yet
          </h3>
          <p style={{ fontSize: '0.84rem', marginBottom: '14px' }}>
            Create the first study group to collaborate with classmates.
          </p>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => setIsCreateGroupOpen(true)}
          >
            <Plus size={14} /> Create Study Group
          </button>
        </div>
      ) : (
        <div className="grid-2">
          {groups.map(group => (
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

      <CreateItemModal
        isOpen={isCreateGroupOpen}
        onClose={() => setIsCreateGroupOpen(false)}
        defaultTab="group"
      />
    </div>
  );
};
