import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  X,
  Bell,
  CheckCheck,
  Heart,
  MessageSquare,
  Car,
  ShieldAlert,
  HeartPulse,
  Send
} from 'lucide-react';
import { useData } from '../../context/DataContext';

export const NotificationsDrawer = ({ isOpen, onClose }) => {
  const { notifications, markNotificationAsRead, markAllNotificationsAsRead } = useData();
  const navigate = useNavigate();

  if (!isOpen) return null;

  const getIcon = (iconName) => {
    switch (iconName) {
      case 'Heart': return <Heart size={16} style={{ color: 'var(--danger)' }} />;
      case 'MessageSquare': return <MessageSquare size={16} style={{ color: 'var(--primary)' }} />;
      case 'Car': return <Car size={16} style={{ color: 'var(--secondary)' }} />;
      case 'ShieldAlert': return <ShieldAlert size={16} style={{ color: 'var(--warning)' }} />;
      case 'HeartPulse': return <HeartPulse size={16} style={{ color: 'var(--danger)' }} />;
      case 'Send': return <Send size={16} style={{ color: 'var(--success)' }} />;
      default: return <Bell size={16} style={{ color: 'var(--primary)' }} />;
    }
  };

  const handleNotificationClick = (item) => {
    markNotificationAsRead(item.id);
    if (item.link) {
      navigate(item.link);
      onClose();
    }
  };

  return (
    <>
      <div className="drawer-backdrop" onClick={onClose} />
      <div className="drawer-panel">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '18px 20px', borderBottom: '1px solid var(--border-subtle)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Bell size={18} style={{ color: 'var(--primary)' }} />
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>Notifications</h3>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <button
              className="btn btn-secondary btn-sm"
              onClick={markAllNotificationsAsRead}
              style={{ fontSize: '0.74rem', padding: '4px 8px' }}
              title="Mark all as read"
            >
              <CheckCheck size={14} />
              <span>Mark all read</span>
            </button>
            <button className="icon-btn" onClick={onClose} style={{ width: '32px', height: '32px' }}>
              <X size={16} />
            </button>
          </div>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', padding: '12px 16px' }}>
          {notifications.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--text-muted)' }}>
              <Bell size={36} style={{ margin: '0 auto 10px auto', opacity: 0.4 }} />
              <p style={{ fontWeight: 600 }}>No notifications right now</p>
              <p style={{ fontSize: '0.8rem', marginTop: '4px' }}>You're all caught up on campus updates!</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {notifications.map(notif => (
                <div
                  key={notif.id}
                  onClick={() => handleNotificationClick(notif)}
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '12px',
                    padding: '12px',
                    borderRadius: 'var(--radius-md)',
                    background: notif.read ? 'var(--bg-surface)' : 'var(--bg-surface-subtle)',
                    border: `1px solid ${notif.read ? 'var(--border-subtle)' : 'var(--primary-light)'}`,
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                    position: 'relative'
                  }}
                >
                  <div style={{ padding: '8px', borderRadius: 'var(--radius-sm)', background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)', flexShrink: 0 }}>
                    {getIcon(notif.icon)}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <span style={{ fontWeight: notif.read ? 600 : 700, fontSize: '0.88rem', color: 'var(--text-main)' }}>
                        {notif.title}
                      </span>
                      <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{notif.time}</span>
                    </div>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '4px', lineHeight: '1.4' }}>
                      {notif.message}
                    </p>
                  </div>
                  {!notif.read && (
                    <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--primary)', position: 'absolute', top: '12px', right: '12px' }} />
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
};
