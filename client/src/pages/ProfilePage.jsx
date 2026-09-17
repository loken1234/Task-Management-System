import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useAuthStore from '../store/authStore';
import toast from 'react-hot-toast';
import './ProfilePage.css';

const getInitials = (name = '') => name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

export default function ProfilePage() {
  const navigate = useNavigate();
  const { user, updateProfile, logout } = useAuthStore();
  const [name, setName] = useState(user?.name || '');
  const [password, setPassword] = useState('');
  const [avatar, setAvatar] = useState(null);
  const [preview, setPreview] = useState(user?.avatar || '');
  const [saving, setSaving] = useState(false);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setAvatar(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const formData = new FormData();
      formData.append('name', name);
      if (password) formData.append('password', password);
      if (avatar) formData.append('avatar', avatar);
      await updateProfile(formData);
      toast.success('Profile updated!');
      setPassword('');
      setAvatar(null);
    } catch {
      toast.error('Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => { logout(); navigate('/'); };

  return (
    <div className="page profile-page fade-in">
      <div className="profile-card">
        <div className="profile-header">
          <div className="avatar-upload-wrap">
            <div className="avatar avatar-xl">
              {preview
                ? <img src={preview} alt="avatar" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }} />
                : getInitials(user?.name)
              }
            </div>
            <label className="avatar-edit-btn" title="Change avatar">
              📷
              <input type="file" accept="image/*" onChange={handleFileChange} style={{ display: 'none' }} />
            </label>
          </div>
          <div>
            <h2>{user?.name}</h2>
            <p>{user?.email}</p>
          </div>
        </div>

        <form onSubmit={handleSave} className="profile-form">
          <div className="form-group">
            <label className="form-label">Display Name</label>
            <input id="profile-name-input" className="input" value={name} onChange={e => setName(e.target.value)} />
          </div>

          <div className="form-group">
            <label className="form-label">Email (read-only)</label>
            <input className="input" value={user?.email} disabled style={{ opacity: 0.5 }} />
          </div>

          <div className="form-group">
            <label className="form-label">New Password (leave blank to keep current)</label>
            <input id="profile-password-input" type="password" className="input" placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)} />
          </div>

          <div className="profile-actions">
            <button id="save-profile-btn" type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? <span className="spinner" /> : 'Save Changes'}
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => navigate('/dashboard')}>
              ← Back to Dashboard
            </button>
            <button type="button" className="btn btn-danger" onClick={handleLogout} style={{ marginLeft: 'auto' }}>
              🚪 Sign Out
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
