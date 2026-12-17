import React, { useState, useEffect, useRef } from 'react';
import { Lock, Globe, Send, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { UserAvatar } from '../UserAvatar';

export const GroupChatModal = ({ group, onClose }) => {
  const { currentUser } = useAuth();
  const { groups, sendGroupMessage } = useData();
  const [chatMessage, setChatMessage] = useState('');
  const messagesEndRef = useRef(null);

  const liveGroup = group ? groups.find(g => g.id === group.id) || group : null;

  useEffect(() => {
    if (!liveGroup) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [liveGroup, onClose]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [liveGroup?.messages?.length]);

  if (!liveGroup) return null;

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!chatMessage.trim()) return;
    sendGroupMessage(liveGroup.id, chatMessage);
    setChatMessage('');
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-card"
        style={{ maxWidth: '540px', height: 'min(600px, 85vh)', display: 'flex', flexDirection: 'column' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 18px', borderBottom: '1px solid var(--border-subtle)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
            <img
              src={liveGroup.avatar}
              alt={liveGroup.name}
              className="avatar-sm"
              style={{ borderRadius: 'var(--radius-xs)', flexShrink: 0 }}
            />
            <div style={{ minWidth: 0 }}>
              <h3 style={{ fontSize: '0.92rem', fontWeight: 700, lineHeight: '1.2', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {liveGroup.name}
              </h3>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-subtle)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                {liveGroup.type === 'Private' ? <Lock size={10} /> : <Globe size={10} />}
                <span>{liveGroup.membersCount} members • {liveGroup.category}</span>
              </div>
            </div>
          </div>

          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            style={{ width: '30px', height: '30px', flexShrink: 0 }}
            aria-label="Close group chat"
          >
            <X size={15} />
          </button>
        </div>

        <div
          style={{
            flex: 1,
            overflowY: 'auto',
            padding: '16px',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
            background: 'var(--bg-surface-subtle)'
          }}
        >
          {liveGroup.messages && liveGroup.messages.length > 0 ? (
            liveGroup.messages.map(msg => {
              const isMe = msg.senderId === currentUser?.id;
              return (
                <div
                  key={msg.id}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: isMe ? 'flex-end' : 'flex-start',
                    maxWidth: '85%',
                    alignSelf: isMe ? 'flex-end' : 'flex-start'
                  }}
                >
                  {!isMe && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '5px', marginBottom: '3px', fontSize: '0.7rem', color: 'var(--text-subtle)' }}>
                      <UserAvatar name={msg.senderName} size="xs" />
                      <span>{msg.senderName}</span>
                    </div>
                  )}
                  <div
                    style={{
                      padding: '8px 12px',
                      borderRadius: 'var(--radius-sm)',
                      fontSize: '0.84rem',
                      background: isMe ? 'var(--btn-primary-bg)' : 'var(--bg-surface)',
                      color: isMe ? 'var(--btn-primary-text)' : 'var(--text-main)',
                      border: isMe ? 'none' : '1px solid var(--border-subtle)',
                      boxShadow: 'var(--shadow-xs)',
                      wordBreak: 'break-word'
                    }}
                  >
                    {msg.text}
                  </div>
                  <span style={{ fontSize: '0.65rem', color: 'var(--text-subtle)', marginTop: '2px', padding: '0 4px' }}>
                    {msg.time || msg.timestamp || 'Just now'}
                  </span>
                </div>
              );
            })
          ) : (
            <div style={{ textAlign: 'center', margin: 'auto', color: 'var(--text-muted)', fontSize: '0.82rem' }}>
              No messages yet. Send a message to start discussion with group members!
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <form onSubmit={handleSendMessage} style={{ padding: '10px 14px', borderTop: '1px solid var(--border-subtle)', background: 'var(--bg-surface)', display: 'flex', gap: '8px' }}>
          <input
            type="text"
            className="form-input"
            placeholder={`Message ${liveGroup.name}...`}
            value={chatMessage}
            onChange={(e) => setChatMessage(e.target.value)}
            autoFocus
          />
          <button
            type="submit"
            className="btn btn-primary btn-sm"
            disabled={!chatMessage.trim()}
            aria-label="Send message"
          >
            <Send size={14} />
          </button>
        </form>
      </div>
    </div>
  );
};
