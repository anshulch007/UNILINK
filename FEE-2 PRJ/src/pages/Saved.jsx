import React from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { PostCard } from '../components/cards/PostCard';

export const Saved = () => {
  const { currentUser } = useAuth();
  const { posts } = useData();

  const savedPosts = posts.filter(post => post.savedBy?.includes(currentUser.id));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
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
            <Bookmark size={22} />
          </div>
          <div>
            <h1 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-main)', letterSpacing: '-0.02em', marginBottom: '4px' }}>
              Saved Campus Posts
            </h1>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', margin: 0, lineHeight: 1.5 }}>
              Quick access to bookmarked study resources, circular announcements, and campus club updates.
            </p>
          </div>
        </div>
      </div>

      <div>
        {savedPosts.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: '50px 20px', color: 'var(--text-muted)' }}>
            <Bookmark size={40} style={{ margin: '0 auto 12px auto', opacity: 0.3 }} />
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '4px' }}>
              No saved posts yet
            </h3>
            <p style={{ fontSize: '0.85rem', marginBottom: '16px' }}>
              Click the bookmark icon on any post in your campus feed to save it here for later.
            </p>
            <Link to="/" className="btn btn-primary btn-sm">
              <ArrowLeft size={16} /> Browse Campus Feed
            </Link>
          </div>
        ) : (
          savedPosts.map(post => (
            <PostCard key={post.id} post={post} />
          ))
        )}
      </div>
    </div>
  );
};
