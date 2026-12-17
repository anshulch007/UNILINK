import React, { useState } from 'react';
import {
  Heart,
  MessageCircle,
  Bookmark,
  Share2,
  Send,
  Check
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { UserAvatar } from '../UserAvatar';

export const PostCard = ({ post }) => {
  const { currentUser } = useAuth();
  const { toggleLikePost, toggleSavePost, addComment } = useData();

  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [copied, setCopied] = useState(false);

  const isLiked = post.likedBy?.includes(currentUser?.id);
  const isSaved = post.savedBy?.includes(currentUser?.id);

  const handleCommentSubmit = (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    addComment(post.id, commentText);
    setCommentText('');
  };

  const handleShare = () => {
    navigator.clipboard?.writeText(window.location.origin);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <article className="card post-card">
      <div className="post-header">
        <div className="author-meta">
          <UserAvatar name={post.authorName} size="md" />
          <div>
            <div className="author-name">
              <span>{post.authorName}</span>
              {post.communityName && post.communityName !== 'General Campus' && (
                <span style={{ fontSize: '0.74rem', color: 'var(--primary-accent)', fontWeight: 600 }}>
                  in {post.communityName}
                </span>
              )}
            </div>
            <div className="author-details">
              <span>{post.authorBranch}</span> • <span>{post.timestamp}</span>
            </div>
          </div>
        </div>

        <span className="post-tag">
          {post.category}
        </span>
      </div>

      <p className="post-body">
        {post.content}
      </p>

      {post.image && (
        <div className="post-media">
          <img src={post.image} alt="Attachment" loading="lazy" />
        </div>
      )}

      {post.tags && post.tags.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '12px' }}>
          {post.tags.map(t => (
            <span
              key={t}
              style={{
                fontSize: '0.72rem',
                color: 'var(--text-muted)',
                background: 'var(--bg-surface-subtle)',
                padding: '2px 8px',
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

      <div className="post-actions">
        <button
          type="button"
          className={`action-btn ${isLiked ? 'liked' : ''}`}
          onClick={() => toggleLikePost(post.id)}
          title="Approve / Like post"
        >
          <Heart size={16} />
          <span>{post.likes}</span>
        </button>

        <button
          type="button"
          className="action-btn"
          onClick={() => setShowComments(!showComments)}
          title="View discussion thread"
        >
          <MessageCircle size={16} />
          <span>{post.comments?.length || 0}</span>
        </button>

        <button
          type="button"
          className={`action-btn ${isSaved ? 'saved' : ''}`}
          onClick={() => toggleSavePost(post.id)}
          title={isSaved ? 'Saved to bookmarks' : 'Save post'}
        >
          <Bookmark size={16} />
          <span>{isSaved ? 'Saved' : 'Save'}</span>
        </button>

        <button
          type="button"
          className="action-btn"
          onClick={handleShare}
          title="Share post link"
        >
          {copied ? <Check size={15} style={{ color: 'var(--success)' }} /> : <Share2 size={16} />}
          <span>{copied ? 'Copied' : 'Share'}</span>
        </button>
      </div>

      {showComments && (
        <div className="comments-container">
          {post.comments && post.comments.length > 0 ? (
            post.comments.map(c => (
              <div key={c.id} className="comment-bubble">
                <UserAvatar
                  name={c.authorName}
                  size="sm"
                  style={{ width: '26px', height: '26px', fontSize: '0.72rem' }}
                />
                <div className="comment-content-box">
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span className="comment-author">{c.authorName}</span>
                    <span style={{ fontSize: '0.68rem', color: 'var(--text-subtle)' }}>{c.timestamp}</span>
                  </div>
                  <p style={{ color: 'var(--text-main)', marginTop: '2px', fontSize: '0.84rem' }}>{c.text}</p>
                </div>
              </div>
            ))
          ) : (
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', textAlign: 'center', padding: '6px 0' }}>
              No comments yet. Start the conversation!
            </div>
          )}

          <form onSubmit={handleCommentSubmit} className="comment-input-row">
            <input
              type="text"
              className="comment-input"
              placeholder="Write a helpful response..."
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
            />
            <button
              type="submit"
              className="btn btn-primary btn-sm"
              disabled={!commentText.trim()}
              style={{ padding: '6px 12px' }}
            >
              <Send size={13} />
            </button>
          </form>
        </div>
      )}
    </article>
  );
};
