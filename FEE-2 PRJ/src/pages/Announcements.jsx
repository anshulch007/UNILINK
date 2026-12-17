import React, { useState } from 'react';
import {
  Megaphone,
  Search,
  Plus,
  X,
  AlertTriangle
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { AnnouncementCard } from '../components/cards/AnnouncementCard';

export const Announcements = () => {
  const { currentUser } = useAuth();
  const { announcements, addAnnouncement } = useData();
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  const isAdmin = currentUser?.role === 'admin';

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('Academic');
  const [priority, setPriority] = useState('Important');
  const [targetAudience, setTargetAudience] = useState('All');
  const [pinned, setPinned] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const categories = ['All', 'Academic', 'Placement', 'Campus Facility', 'IT Support'];

  const filteredAnnouncements = announcements.filter(a => {
    const matchesCategory = activeCategory === 'All' || a.category?.toLowerCase() === activeCategory.toLowerCase();
    const matchesSearch = a.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          a.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          a.issuedBy.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const sortedAnnouncements = [...filteredAnnouncements].sort((a, b) => {
    if (a.pinned && !b.pinned) return -1;
    if (!a.pinned && b.pinned) return 1;
    return 0;
  });

  const handlePublish = async (e) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      setErrorMsg('Please enter both announcement title and circular content.');
      return;
    }

    setSubmitting(true);
    setErrorMsg('');

    try {
      await addAnnouncement({
        title: title.trim(),
        content: content.trim(),
        category,
        priority,
        targetAudience,
        pinned
      });
      setIsModalOpen(false);
      setTitle('');
      setContent('');
    } catch (err) {
      setErrorMsg(err.message || 'Failed to publish announcement.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
      <div className="page-header">
        <div className="page-header-row">
          <div className="page-header-title">
            <div className="page-header-icon" style={{ background: 'var(--danger-light)', color: 'var(--danger)' }}>
              <Megaphone size={20} />
            </div>
            <div>
              <h1>Official Campus Circulars & Notices</h1>
              <p className="page-header-desc">
                Verified administrative notices issued by the Dean's Office, Controller of Examinations, Placement Cell, and Campus Facilities.
              </p>
            </div>
          </div>

          {isAdmin && (
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => setIsModalOpen(true)}
            >
              <Plus size={15} />
              <span>Publish Circular</span>
            </button>
          )}
        </div>

        <div style={{ position: 'relative' }}>
          <Search size={15} style={{ position: 'absolute', top: '11px', left: '12px', color: 'var(--text-subtle)' }} />
          <input
            type="text"
            className="form-input"
            style={{ paddingLeft: '36px' }}
            placeholder="Search circulars by keyword, issuing office, or subject..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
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
            {cat === 'All' ? 'All Bulletins' : cat}
          </button>
        ))}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column' }}>
        {sortedAnnouncements.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: '48px 24px', color: 'var(--text-muted)' }}>
            <Megaphone size={32} style={{ margin: '0 auto 12px auto', color: 'var(--text-subtle)', opacity: 0.7 }} />
            <h3 style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-main)', marginBottom: '4px' }}>
              No circulars found
            </h3>
            <p style={{ fontSize: '0.84rem' }}>
              There are currently no circulars matching your filter criteria.
            </p>
          </div>
        ) : (
          sortedAnnouncements.map(announcement => (
            <AnnouncementCard key={announcement.id} announcement={announcement} />
          ))
        )}
      </div>

      {isModalOpen && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <div className="modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Megaphone size={18} style={{ color: 'var(--primary-accent)' }} />
                <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>Publish Official Circular</h3>
              </div>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setIsModalOpen(false)}
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handlePublish}>
              <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {errorMsg && (
                  <div className="auth-alert auth-alert-error">
                    <AlertTriangle size={15} />
                    <span>{errorMsg}</span>
                  </div>
                )}

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Circular Title</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g. Schedule for End-Semester Practical Examinations"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                  />
                </div>

                <div className="form-grid-2">
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Category</label>
                    <select
                      className="form-select"
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                    >
                      <option>Academic</option>
                      <option>Placement</option>
                      <option>Campus Facility</option>
                      <option>IT Support</option>
                      <option>Administration</option>
                    </select>
                  </div>

                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Priority Level</label>
                    <select
                      className="form-select"
                      value={priority}
                      onChange={(e) => setPriority(e.target.value)}
                    >
                      <option>Normal</option>
                      <option>Important</option>
                      <option>Urgent</option>
                    </select>
                  </div>
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Target Student Group</label>
                  <select
                    className="form-select"
                    value={targetAudience}
                    onChange={(e) => setTargetAudience(e.target.value)}
                  >
                    <option>All</option>
                    <option>Hostellers</option>
                    <option>Day Scholars</option>
                    <option>Hostel Block A</option>
                    <option>Hostel Block B</option>
                    <option>Hostel Block C</option>
                    <option>Hostel Block D</option>
                  </select>
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Detailed Content</label>
                  <textarea
                    className="form-textarea"
                    placeholder="Enter official circular details, instructions, and dates..."
                    rows={5}
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    required
                  />
                </div>

                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '0.84rem' }}>
                  <input
                    type="checkbox"
                    checked={pinned}
                    onChange={(e) => setPinned(e.target.checked)}
                    style={{ accentColor: 'var(--primary-accent)' }}
                  />
                  <span>Pin this circular at the top of the board</span>
                </label>
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setIsModalOpen(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary btn-sm"
                  disabled={submitting}
                >
                  {submitting ? 'Publishing...' : 'Broadcast Circular'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
