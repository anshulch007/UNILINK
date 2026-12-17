import React, { useState } from 'react';
import {
  X,
  Image,
  Tag,
  Send
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { UserAvatar } from '../UserAvatar';
import { getUserProfileMeta } from '../../utils/formatters';

const SAMPLE_CAMPUS_IMAGES = [
  { label: 'Coding Lab', url: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800&auto=format&fit=crop&q=80' },
  { label: 'Campus Fest', url: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=800&auto=format&fit=crop&q=80' },
  { label: 'Study Group', url: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800&auto=format&fit=crop&q=80' },
  { label: 'Sports Arena', url: 'https://images.unsplash.com/photo-1517649763962-0c623266ddc0?w=800&auto=format&fit=crop&q=80' }
];

export const CreatePostModal = ({ isOpen, onClose }) => {
  const { currentUser } = useAuth();
  const { addPost, communities } = useData();
  const profileMeta = getUserProfileMeta(currentUser);

  const [content, setContent] = useState('');
  const [category, setCategory] = useState('Tech');
  const [communityId, setCommunityId] = useState('');
  const [tagInput, setTagInput] = useState('');
  const [tags, setTags] = useState(['Campus', 'StudentLife']);
  const [imageUrl, setImageUrl] = useState('');
  const [showImagePicker, setShowImagePicker] = useState(false);

  if (!isOpen) return null;

  const handleAddTag = (e) => {
    if (e.key === 'Enter' && tagInput.trim()) {
      e.preventDefault();
      const cleanTag = tagInput.trim().replace(/^#/, '');
      if (!tags.includes(cleanTag)) {
        setTags([...tags, cleanTag]);
      }
      setTagInput('');
    }
  };

  const removeTag = (tagToRemove) => {
    setTags(tags.filter(t => t !== tagToRemove));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!content.trim()) return;

    const selectedCommunity = communities.find(c => c.id === communityId);

    addPost({
      content: content.trim(),
      category,
      communityId: communityId || null,
      communityName: selectedCommunity ? selectedCommunity.name : 'General Campus',
      tags,
      image: imageUrl || null
    });

    setContent('');
    setImageUrl('');
    setTags(['Campus', 'StudentLife']);
    onClose();
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-card"
        style={{ maxWidth: '580px' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <UserAvatar name={currentUser?.name} size="sm" />
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>Create Campus Post</div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                Posting as {currentUser?.name} ({profileMeta.identityBadge})
              </div>
            </div>
          </div>
          <button className="icon-btn" onClick={onClose} style={{ width: '32px', height: '32px' }}>
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="grid-2" style={{ marginBottom: '14px' }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Category</label>
                <select
                  className="form-select"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  <option value="Tech">Technical / Coding</option>
                  <option value="Academic">Academic & Notes</option>
                  <option value="Cultural">Cultural & Music</option>
                  <option value="Sports">Sports & Fitness</option>
                  <option value="General">General Campus</option>
                </select>
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Post into Community (Optional)</label>
                <select
                  className="form-select"
                  value={communityId}
                  onChange={(e) => setCommunityId(e.target.value)}
                >
                  <option value="">General Feed</option>
                  {communities.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">What's happening on campus?</label>
              <textarea
                className="form-textarea"
                rows={5}
                placeholder="Share project updates, ask questions, announce study sessions, or share campus moments..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
                required
                style={{ fontSize: '0.95rem', lineHeight: '1.5' }}
              />
            </div>

            <div className="form-group">
              <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Tag size={14} />
                <span>Tags (Press Enter to add)</span>
              </label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '8px' }}>
                {tags.map(t => (
                  <span
                    key={t}
                    style={{
                      background: 'var(--primary-light)',
                      color: 'var(--primary)',
                      padding: '4px 8px',
                      borderRadius: 'var(--radius-sm)',
                      fontSize: '0.75rem',
                      fontWeight: 600,
                      border: '1px solid var(--border-subtle)',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px'
                    }}
                  >
                    #{t}
                    <button type="button" onClick={() => removeTag(t)} style={{ color: 'var(--primary)' }}>
                      <X size={12} />
                    </button>
                  </span>
                ))}
              </div>
              <input
                type="text"
                className="form-input"
                placeholder="Type tag and press Enter (e.g. Hackathon, Workshop)"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={handleAddTag}
              />
            </div>

            <div style={{ marginTop: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                <button
                  type="button"
                  onClick={() => setShowImagePicker(!showImagePicker)}
                  className="btn btn-secondary btn-sm"
                  style={{ fontSize: '0.78rem' }}
                >
                  <Image size={14} />
                  <span>{imageUrl ? 'Change Image' : 'Attach Image'}</span>
                </button>

                {imageUrl && (
                  <button
                    type="button"
                    onClick={() => setImageUrl('')}
                    style={{ fontSize: '0.74rem', color: 'var(--danger)' }}
                  >
                    Remove Image
                  </button>
                )}
              </div>

              {showImagePicker && (
                <div style={{ background: 'var(--bg-surface-subtle)', padding: '12px', borderRadius: 'var(--radius-md)', marginBottom: '10px' }}>
                  <div style={{ fontSize: '0.74rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '8px' }}>
                    Select a Campus Photo Preset or Paste Image URL:
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px', marginBottom: '8px' }}>
                    {SAMPLE_CAMPUS_IMAGES.map((img, idx) => (
                      <div
                        key={idx}
                        onClick={() => {
                          setImageUrl(img.url);
                          setShowImagePicker(false);
                        }}
                        style={{
                          borderRadius: 'var(--radius-sm)',
                          overflow: 'hidden',
                          height: '60px',
                          cursor: 'pointer',
                          border: imageUrl === img.url ? '2px solid var(--primary)' : '1px solid var(--border-subtle)',
                          position: 'relative'
                        }}
                      >
                        <img src={img.url} alt={img.label} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      </div>
                    ))}
                  </div>
                  <input
                    type="url"
                    className="form-input"
                    placeholder="https://example.com/image.jpg"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    style={{ fontSize: '0.82rem' }}
                  />
                </div>
              )}

              {imageUrl && (
                <div style={{ borderRadius: 'var(--radius-md)', overflow: 'hidden', maxHeight: '180px', border: '1px solid var(--border-subtle)' }}>
                  <img src={imageUrl} alt="Attached Preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
              )}
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={!content.trim()}>
              <Send size={16} />
              <span>Publish Post</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
