import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import useProjectStore from '../store/projectStore';
import useAuthStore from '../store/authStore';
import toast from 'react-hot-toast';
import './Dashboard.css';

const PROJECT_COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#3b82f6', '#f97316'];

const getInitials = (name = '') => name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

export default function Dashboard() {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { projects, fetchProjects, createProject, deleteProject, loading } = useProjectStore();
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name: '', description: '', color: '#6366f1' });

  useEffect(() => { fetchProjects(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) { toast.error('Project name required'); return; }
    try {
      await createProject(form);
      toast.success('Project created!');
      setForm({ name: '', description: '', color: '#6366f1' });
      setShowModal(false);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create project');
    }
  };

  const handleDelete = async (e, id) => {
    e.stopPropagation();
    if (!confirm('Delete this project?')) return;
    await deleteProject(id);
    toast.success('Project deleted');
  };

  return (
    <div className="page dashboard-page fade-in">
      <div className="dashboard-header">
        <div>
          <h2>Welcome back, {user?.name?.split(' ')[0]} 👋</h2>
          <p>Here are all your projects</p>
        </div>
        <button id="create-project-btn" className="btn btn-primary" onClick={() => setShowModal(true)}>
          + New Project
        </button>
      </div>

      {loading ? (
        <div className="flex-center" style={{ height: '50vh' }}>
          <div className="spinner spinner-lg" />
        </div>
      ) : projects.length === 0 ? (
        <div className="empty-state">
          <div className="icon">📁</div>
          <h3>No projects yet</h3>
          <p>Create your first project to get started</p>
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>+ Create Project</button>
        </div>
      ) : (
        <div className="projects-grid">
          {projects.map((project) => (
            <div
              key={project._id}
              className="project-card"
              onClick={() => navigate(`/projects/${project._id}`)}
              style={{ '--project-color': project.color || '#6366f1' }}
            >
              <div className="project-card-top">
                <div className="project-color-bar" />
                {project.owner?._id === user?._id && (
                  <button
                    className="btn-icon btn-sm delete-btn"
                    onClick={(e) => handleDelete(e, project._id)}
                    title="Delete project"
                  >✕</button>
                )}
              </div>

              <div className="project-card-body">
                <h3 className="project-name">{project.name}</h3>
                <p className="project-desc">{project.description || 'No description'}</p>
              </div>

              <div className="project-card-footer">
                <div className="avatar-group">
                  {project.members.filter(m => m && m._id).slice(0, 4).map((m) => (
                    <div key={m._id} className="avatar avatar-sm" title={m.name}>
                      {m.avatar
                        ? <img src={m.avatar} alt={m.name} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }} />
                        : getInitials(m.name)
                      }
                    </div>
                  ))}
                  {project.members.length > 4 && (
                    <div className="avatar avatar-sm" style={{ background: 'var(--bg-hover)', color: 'var(--text-muted)', fontSize: '0.65rem' }}>
                      +{project.members.length - 4}
                    </div>
                  )}
                </div>
                <div className="project-owner-badge">
                  {project.owner?._id === user?._id ? '👑 Owner' : '👤 Member'}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Project Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Create New Project</h3>
              <button className="btn-icon" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <form onSubmit={handleCreate}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Project Name *</label>
                  <input id="project-name-input" className="input" placeholder="My Awesome Project" value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Description</label>
                  <textarea className="input" placeholder="What is this project about?" value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} />
                </div>
                <div className="form-group">
                  <label className="form-label">Color</label>
                  <div className="color-picker">
                    {PROJECT_COLORS.map((c) => (
                      <button
                        type="button"
                        key={c}
                        className={`color-swatch ${form.color === c ? 'active' : ''}`}
                        style={{ background: c }}
                        onClick={() => setForm({ ...form, color: c })}
                      />
                    ))}
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button id="submit-project-btn" type="submit" className="btn btn-primary">Create Project</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
