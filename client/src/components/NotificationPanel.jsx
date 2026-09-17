import { useState, useEffect, useRef } from 'react';
import useNotificationStore from '../store/notificationStore';
import { formatDistanceToNow } from 'date-fns';
import './NotificationPanel.css';

export default function NotificationPanel({ onClose }) {
  const { notifications, markRead, markAllRead, clearAll, fetchNotifications } = useNotificationStore();
  const panelRef = useRef(null);

  useEffect(() => { fetchNotifications(); }, []);

  useEffect(() => {
    const handler = (e) => {
      if (panelRef.current && !panelRef.current.contains(e.target)) onClose();
    };
    setTimeout(() => document.addEventListener('mousedown', handler), 100);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const typeIcon = { task_assigned: '✅', comment_added: '💬', project_invite: '📁', general: '🔔' };

  return (
    <div className="notif-panel-overlay">
      <div className="notif-panel slide-up" ref={panelRef}>
        <div className="notif-panel-header">
          <h4>Notifications</h4>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button className="btn btn-ghost btn-sm" onClick={markAllRead}>Mark all read</button>
            <button className="btn btn-ghost btn-sm" onClick={clearAll}>Clear</button>
            <button className="btn-icon" onClick={onClose}>✕</button>
          </div>
        </div>

        <div className="notif-list">
          {notifications.length === 0 && (
            <div className="empty-state" style={{ padding: '3rem 1rem' }}>
              <div className="icon">🔔</div>
              <p>No notifications yet</p>
            </div>
          )}
          {notifications.map((n) => (
            <div
              key={n._id}
              className={`notif-item ${!n.isRead ? 'unread' : ''}`}
              onClick={() => !n.isRead && markRead(n._id)}
            >
              <div className="notif-icon">{typeIcon[n.type] || '🔔'}</div>
              <div className="notif-content">
                <p className="notif-message">{n.message}</p>
                <span className="notif-time">
                  {formatDistanceToNow(new Date(n.createdAt), { addSuffix: true })}
                </span>
              </div>
              {!n.isRead && <div className="unread-dot" />}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
