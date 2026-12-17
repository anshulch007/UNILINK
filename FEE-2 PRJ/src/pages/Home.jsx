import React, { useState } from 'react';
import {
  Image,
  Vote,
  Calendar,
  Lightbulb,
  Plus,
  MessageSquare
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { PostCard } from '../components/cards/PostCard';
import { CreatePostModal } from '../components/modals/CreatePostModal';
import { CreateItemModal } from '../components/modals/CreateItemModal';
import { UserAvatar } from '../components/UserAvatar';

export const Home = () => {
  const { currentUser } = useAuth();
  const { posts } = useData();

  const [activeCategory, setActiveCategory] = useState('All');
  const [isCreatePostOpen, setIsCreatePostOpen] = useState(false);
  const [isCreateItemOpen, setIsCreateItemOpen] = useState(false);
  const [createItemTab, setCreateItemTab] = useState('poll');

  const categories = ['All', 'Tech', 'Academic', 'Cultural', 'Sports'];

  const filteredPosts = posts.filter(post => {
    if (activeCategory === 'All') return true;
    return post.category?.toLowerCase() === activeCategory.toLowerCase();
  });

  const handleOpenItem = (tab) => {
    setCreateItemTab(tab);
    setIsCreateItemOpen(true);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div className="card" style={{ padding: '16px 18px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
          <UserAvatar name={currentUser?.name} size="md" />
          <button
            type="button"
            onClick={() => setIsCreatePostOpen(true)}
            style={{
              flex: 1,
              textAlign: 'left',
              background: 'var(--bg-surface-subtle)',
              border: '1px solid var(--border-subtle)',
              padding: '10px 14px',
              borderRadius: 'var(--radius-sm)',
              color: 'var(--text-muted)',
              fontSize: '0.88rem',
              cursor: 'pointer',
              transition: 'border-color 0.15s ease'
            }}
            onMouseOver={(e) => e.currentTarget.style.borderColor = 'var(--primary-accent)'}
            onMouseOut={(e) => e.currentTarget.style.borderColor = 'var(--border-subtle)'}
          >
            What's happening on campus, {currentUser?.name?.split(' ')[0]}? Share an update...
          </button>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid var(--border-subtle)', paddingTop: '10px', flexWrap: 'wrap', gap: '8px' }}>
          <button
            type="button"
            onClick={() => setIsCreatePostOpen(true)}
            className="action-btn"
            style={{ color: 'var(--primary-accent)', fontSize: '0.8rem' }}
          >
            <Image size={15} />
            <span>Media Post</span>
          </button>

          <button
            type="button"
            onClick={() => handleOpenItem('poll')}
            className="action-btn"
            style={{ color: 'var(--text-main)', fontSize: '0.8rem' }}
          >
            <Vote size={15} />
            <span>Create Poll</span>
          </button>

          <button
            type="button"
            onClick={() => handleOpenItem('event')}
            className="action-btn"
            style={{ color: 'var(--accent-amber)', fontSize: '0.8rem' }}
          >
            <Calendar size={15} />
            <span>Schedule Event</span>
          </button>

          <button
            type="button"
            onClick={() => handleOpenItem('suggestion')}
            className="action-btn"
            style={{ color: 'var(--success)', fontSize: '0.8rem' }}
          >
            <Lightbulb size={15} />
            <span>Suggestion Box</span>
          </button>
        </div>
      </div>

      <div className="filter-bar">
        {categories.map(cat => (
          <button
            key={cat}
            type="button"
            className={`filter-chip ${activeCategory === cat ? 'active' : ''}`}
            onClick={() => setActiveCategory(cat)}
          >
            {cat === 'All' ? 'All Campus Feed' : cat}
          </button>
        ))}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column' }}>
        {filteredPosts.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: '48px 24px', color: 'var(--text-muted)' }}>
            <MessageSquare size={32} style={{ margin: '0 auto 12px auto', color: 'var(--text-subtle)', opacity: 0.7 }} />
            <h3 style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-main)', marginBottom: '4px' }}>
              No posts in this category yet
            </h3>
            <p style={{ fontSize: '0.84rem', marginBottom: '16px' }}>
              Be the first student to publish something in {activeCategory}.
            </p>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => setIsCreatePostOpen(true)}
            >
              <Plus size={14} />
              <span>Create Post</span>
            </button>
          </div>
        ) : (
          filteredPosts.map(post => (
            <PostCard key={post.id} post={post} />
          ))
        )}
      </div>

      <CreatePostModal
        isOpen={isCreatePostOpen}
        onClose={() => setIsCreatePostOpen(false)}
      />

      <CreateItemModal
        isOpen={isCreateItemOpen}
        onClose={() => setIsCreateItemOpen(false)}
        defaultTab={createItemTab}
      />
    </div>
  );
};
