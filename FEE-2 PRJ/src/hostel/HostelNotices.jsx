import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BellRing,
  ArrowLeft,
  Calendar,
  Building,
  Plus,
  Edit2,
  Trash2,
  X,
  AlertTriangle
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';

export const HostelNotices = () => {
  const { currentUser } = useAuth();
  const { notices, addNotice, updateNotice, deleteNotice } = useData();

  const isAuthorizedWarden = currentUser?.role === 'warden' || currentUser?.role === 'admin';

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingNotice, setEditingNotice] = useState(null);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [priority, setPriority] = useState('Medium');
  const [hostelBlock, setHostelBlock] = useState(currentUser?.hostelBlock || 'All Hostels');
  const [category, setCategory] = useState('Rules & Gate');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const openCreateModal = () => {
    setEditingNotice(null);
    setTitle('');
    setContent('');
    setPriority('Medium');
    setHostelBlock(currentUser?.hostelBlock || 'All Hostels');
    setCategory('Rules & Gate');
    setErrorMsg('');
    setIsModalOpen(true);
  };

  const openEditModal = (notice) => {
    setEditingNotice(notice);
    setTitle(notice.title);
    setContent(notice.content);
    setPriority(notice.priority);
    setHostelBlock(notice.hostelBlock || 'All Hostels');
    setCategory(notice.category || 'General');
    setErrorMsg('');
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      setErrorMsg('Please provide both notice title and circular content.');
      return;
    }

    setSubmitting(true);
    setErrorMsg('');

    try {
      if (editingNotice) {
        await updateNotice(editingNotice.id, {
          title: title.trim(),
          content: content.trim(),
          priority,
          hostelBlock,
          category
        });
      } else {
        await addNotice({
          title: title.trim(),
          content: content.trim(),
          priority,
          hostelBlock,
          category
        });
      }
      setIsModalOpen(false);
    } catch (err) {
      setErrorMsg(err.message || 'Failed to save hostel notice. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id, noticeTitle) => {
    if (window.confirm(`Are you sure you want to remove the notice: "${noticeTitle}"?`)) {
      await deleteNotice(id);
    }
  };

  const getPriorityBadgeStyle = (priority) => {
    switch (priority) {
      case 'High':
      case 'Urgent':
        return { background: 'var(--danger-light)', color: 'var(--danger)', border: '1px solid var(--danger-border)' };
      case 'Medium':
      case 'Important':
        return { background: 'var(--warning-light)', color: 'var(--warning)', border: '1px solid var(--warning-border)' };
      default:
        return { background: 'var(--bg-surface-subtle)', color: 'var(--text-muted)', border: '1px solid var(--border-subtle)' };
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
        <Link
          to="/hostel"
          style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'var(--text-muted)', fontSize: '0.84rem', fontWeight: 600 }}
        >
          <ArrowLeft size={15} /> Back to Hostel Dashboard
        </Link>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '0.72rem', color: 'var(--success)', fontWeight: 600, background: 'var(--success-light)', border: '1px solid var(--success-border)', padding: '2px 8px', borderRadius: 'var(--radius-xs)' }}>
            <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--success)' }} />
            Hostel Notice Board
          </span>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 500 }}>Hostel Administration</span>
        </div>
      </div>

      <div className="page-header">
        <div className="page-header-row">
          <div className="page-header-title">
            <div className="page-header-icon" style={{ background: 'var(--primary-accent-subtle)', color: 'var(--primary-accent)' }}>
              <BellRing size={20} />
            </div>
            <div>
              <h1>Hostel Notices & Circulars</h1>
              <p className="page-header-desc">
                Official rules, gate timings, maintenance shutdowns, and room inspection notices filtered by hostel block for resident students.
              </p>
            </div>
          </div>

          {isAuthorizedWarden && (
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={openCreateModal}
            >
              <Plus size={15} />
              <span>Publish Hostel Notice</span>
            </button>
          )}
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {notices.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--text-muted)' }}>
            <BellRing size={32} style={{ margin: '0 auto 10px auto', opacity: 0.4 }} />
            <h3 style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-main)', marginBottom: '4px' }}>
              No Hostel Notices Currently Published
            </h3>
            <p style={{ fontSize: '0.82rem' }}>
              Check back later for circulars or maintenance updates from the warden office.
            </p>
          </div>
        ) : (
          notices.map(notice => (
            <article
              key={notice.id}
              className="card"
              style={{
                borderLeft: `3px solid ${
                  notice.priority === 'High' || notice.priority === 'Urgent'
                    ? 'var(--danger)'
                    : notice.priority === 'Medium' || notice.priority === 'Important'
                      ? 'var(--warning)'
                      : 'var(--primary-accent)'
                }`
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px', flexWrap: 'wrap', gap: '6px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                  <span
                    style={{
                      fontSize: '0.7rem',
                      fontWeight: 600,
                      padding: '2px 7px',
                      borderRadius: 'var(--radius-xs)',
                      ...getPriorityBadgeStyle(notice.priority)
                    }}
                  >
                    {notice.priority} Priority
                  </span>

                  <span
                    style={{
                      fontSize: '0.7rem',
                      fontWeight: 600,
                      padding: '2px 7px',
                      borderRadius: 'var(--radius-xs)',
                      background: 'var(--bg-surface-subtle)',
                      border: '1px solid var(--border-subtle)',
                      color: 'var(--text-main)'
                    }}
                  >
                    {notice.hostelBlock || 'All Hostels'}
                  </span>

                  {notice.category && (
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                      • {notice.category}
                    </span>
                  )}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.74rem', color: 'var(--text-subtle)' }}>
                    <Calendar size={12} />
                    <span>{notice.date}</span>
                  </div>

                  {isAuthorizedWarden && (currentUser?.role === 'admin' || notice.issuedById === currentUser?.id) && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <button
                        type="button"
                        className="icon-btn"
                        onClick={() => openEditModal(notice)}
                        style={{ width: '28px', height: '28px' }}
                        title="Edit Notice"
                      >
                        <Edit2 size={13} />
                      </button>
                      <button
                        type="button"
                        className="icon-btn"
                        onClick={() => handleDelete(notice.id, notice.title)}
                        style={{ width: '28px', height: '28px', color: 'var(--danger)' }}
                        title="Delete Notice"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  )}
                </div>
              </div>

              <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '6px', lineHeight: '1.3' }}>
                {notice.title}
              </h3>

              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.76rem', color: 'var(--text-muted)', marginBottom: '8px' }}>
                <Building size={13} style={{ color: 'var(--text-subtle)' }} />
                <span>Issued by: <strong>{notice.issuedBy}</strong></span>
              </div>

              <p style={{ fontSize: '0.88rem', color: 'var(--text-main)', lineHeight: '1.5' }}>
                {notice.content}
              </p>
            </article>
          ))
        )}
      </div>

      {isModalOpen && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <div className="modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Building size={18} style={{ color: 'var(--primary-accent)' }} />
                <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>
                  {editingNotice ? 'Edit Hostel Notice' : 'Publish New Hostel Notice'}
                </h3>
              </div>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setIsModalOpen(false)}
                disabled={submitting}
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {errorMsg && (
                  <div className="auth-alert auth-alert-error">
                    <AlertTriangle size={15} />
                    <span>{errorMsg}</span>
                  </div>
                )}

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Notice Title</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g. Scheduled Water Pipeline Maintenance in Block B"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                  />
                </div>

                <div className="form-grid-2">
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Target Hostel Block</label>
                    <select
                      className="form-select"
                      value={hostelBlock}
                      onChange={(e) => setHostelBlock(e.target.value)}
                    >
                      <option>All Hostels</option>
                      <option>Hostel Block A</option>
                      <option>Hostel Block B</option>
                      <option>Hostel Block C</option>
                      <option>Hostel Block D</option>
                    </select>
                  </div>

                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Priority</label>
                    <select
                      className="form-select"
                      value={priority}
                      onChange={(e) => setPriority(e.target.value)}
                    >
                      <option>Normal</option>
                      <option>Medium</option>
                      <option>High</option>
                    </select>
                  </div>
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Notice Category</label>
                  <select
                    className="form-select"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                  >
                    <option>Rules & Gate</option>
                    <option>Maintenance</option>
                    <option>Inspection</option>
                    <option>Mess & Food</option>
                    <option>Electricity & Power</option>
                    <option>General</option>
                  </select>
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Notice Circular Content</label>
                  <textarea
                    className="form-textarea"
                    placeholder="Write the full circular instructions, timings, affected floors, and warden contact..."
                    rows={5}
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setIsModalOpen(false)}
                  disabled={submitting}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary btn-sm"
                  disabled={submitting}
                >
                  {submitting ? 'Saving & Broadcasting...' : editingNotice ? 'Update Notice' : 'Publish & Broadcast'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
