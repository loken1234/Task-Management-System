import { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import useAuthStore from '../store/authStore';
import useNotificationStore from '../store/notificationStore';
import NotificationPanel from './NotificationPanel';
import './Navbar.css';

export default function Navbar() {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const { unreadCount, fetchNotifications } = useNotificationStore();
  const [showMenu, setShowMenu] = useState(false);
  const [showNotif, setShowNotif] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => { fetchNotifications(); }, []);

  useEffect(() => {
    const handler = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setShowMenu(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleLogout = () => { logout(); navigate('/'); };

  const getInitials = (name = '') => name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

  return (
    <>
      <nav className="navbar glass">
        <Link to="/dashboard" className="navbar-brand">
          <div className="brand-icon">⚡</div>
          <span className="brand-name">TaskFlow</span>
        </Link>

        <div className="navbar-right">
          {/* Notification Bell */}
          <button id="notif-btn" className="btn-icon notif-btn" onClick={() => setShowNotif(v => !v)}>
            🔔
            {unreadCount > 0 && (
              <span className="notif-badge">{unreadCount > 9 ? '9+' : unreadCount}</span>
            )}
          </button>

          {/* User Menu */}
          <div className="user-menu-wrap" ref={menuRef}>
            <button id="user-menu-btn" className="user-trigger" onClick={() => setShowMenu(v => !v)}>
              {user?.avatar
                ? <img src={user.avatar} alt={user.name} className="avatar" />
                : <div className="avatar">{getInitials(user?.name)}</div>
              }
              <span className="user-name">{user?.name}</span>
              <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>▼</span>
            </button>

            {showMenu && (
              <div className="user-dropdown slide-up">
                <Link to="/profile" className="dropdown-item" onClick={() => setShowMenu(false)}>
                  👤 Profile
                </Link>
                <Link to="/dashboard" className="dropdown-item" onClick={() => setShowMenu(false)}>
                  📊 Dashboard
                </Link>
                <div className="divider" style={{ margin: '0.25rem 0' }} />
                <button className="dropdown-item danger" onClick={handleLogout}>🚪 Sign Out</button>
              </div>
            )}
          </div>
        </div>
      </nav>

      {showNotif && <NotificationPanel onClose={() => setShowNotif(false)} />}
    </>
  );
}
