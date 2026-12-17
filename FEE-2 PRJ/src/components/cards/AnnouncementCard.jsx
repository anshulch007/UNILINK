import React, { useState } from 'react';
import {
  Pin,
  FileText,
  Download,
  Building,
  Calendar,
  Check
} from 'lucide-react';

export const AnnouncementCard = ({ announcement }) => {
  const [downloadedFile, setDownloadedFile] = useState(null);

  const handleAttachmentClick = (e, file) => {
    e.preventDefault();
    setDownloadedFile(file);
    setTimeout(() => setDownloadedFile(null), 2500);
  };
  const getPriorityStyle = (priority) => {
    switch (priority) {
      case 'Urgent':
        return { background: 'var(--danger-light)', color: 'var(--danger)', border: '1px solid var(--danger-border)' };
      case 'Important':
        return { background: 'var(--warning-light)', color: 'var(--warning)', border: '1px solid var(--warning-border)' };
      default:
        return { background: 'var(--bg-surface-subtle)', color: 'var(--text-muted)', border: '1px solid var(--border-subtle)' };
    }
  };

  return (
    <article className="card" style={{ marginBottom: '14px', borderLeft: announcement.pinned ? '3px solid var(--primary-accent)' : undefined }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px', flexWrap: 'wrap', gap: '8px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {announcement.pinned && (
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                fontSize: '0.7rem',
                fontWeight: 600,
                color: 'var(--primary-accent)',
                background: 'var(--primary-accent-subtle)',
                padding: '2px 7px',
                borderRadius: 'var(--radius-xs)',
                border: '1px solid var(--primary-accent-subtle)'
              }}
            >
              <Pin size={11} /> Pinned
            </span>
          )}

          <span
            style={{
              fontSize: '0.7rem',
              fontWeight: 600,
              padding: '2px 8px',
              borderRadius: 'var(--radius-xs)',
              ...getPriorityStyle(announcement.priority)
            }}
          >
            {announcement.priority} • {announcement.category}
          </span>

          {announcement.targetAudience && announcement.targetAudience !== 'All' && (
            <span
              style={{
                fontSize: '0.68rem',
                color: 'var(--text-muted)',
                background: 'var(--bg-surface-subtle)',
                padding: '2px 6px',
                borderRadius: 'var(--radius-xs)',
                border: '1px solid var(--border-subtle)'
              }}
            >
              Target: {announcement.targetAudience}
            </span>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.74rem', color: 'var(--text-subtle)' }}>
          <Calendar size={12} />
          <span>{announcement.date}</span>
        </div>
      </div>

      <h3 style={{ fontSize: '1.025rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '6px', lineHeight: '1.3' }}>
        {announcement.title}
      </h3>

      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.76rem', color: 'var(--text-muted)', marginBottom: '10px' }}>
        <Building size={13} style={{ color: 'var(--text-subtle)' }} />
        <span>Authority: <strong>{announcement.issuedBy}</strong></span>
      </div>

      <p style={{ fontSize: '0.88rem', color: 'var(--text-main)', lineHeight: '1.6', marginBottom: '12px' }}>
        {announcement.content}
      </p>

      {announcement.attachments && announcement.attachments.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', paddingTop: '10px', borderTop: '1px solid var(--border-subtle)' }}>
          <div style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-subtle)', textTransform: 'uppercase' }}>
            Official Attachments
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {announcement.attachments.map((file, idx) => (
              <a
                key={idx}
                href={`#download_${file}`}
                onClick={(e) => handleAttachmentClick(e, file)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '5px 10px',
                  background: 'var(--bg-surface-subtle)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 'var(--radius-xs)',
                  fontSize: '0.76rem',
                  color: downloadedFile === file ? 'var(--success)' : 'var(--primary-accent)',
                  fontWeight: 500
                }}
              >
                <FileText size={13} />
                <span>{downloadedFile === file ? `${file} (Preview Ready)` : file}</span>
                {downloadedFile === file
                  ? <Check size={12} style={{ marginLeft: '4px', color: 'var(--success)' }} />
                  : <Download size={11} style={{ marginLeft: '4px', color: 'var(--text-subtle)' }} />}
              </a>
            ))}
          </div>
        </div>
      )}
    </article>
  );
};
