import { useState, useEffect } from 'react';
import useProjectStore from '../store/projectStore';
import useAuthStore from '../store/authStore';
import { getCommentsAPI, addCommentAPI, deleteCommentAPI } from '../api/api';
import { formatDistanceToNow } from 'date-fns';
import toast from 'react-hot-toast';
import './TaskModal.css';

const getInitials = (name = '') => name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

const STATUSES = [
  { value: 'todo', label: '📋 To Do' },
  { value: 'in-progress', label: '🔄 In Progress' },
  { value: 'done', label: '✅ Done' },
];
const PRIORITIES = [
  { value: 'low', label: '🟢 Low' },
  { value: 'medium', label: '🟡 Medium' },
  { value: 'high', label: '🔴 High' },
];

export default function TaskModal({ task, project, onClose, onUpdated, onDeleted }) {
  const { user } = useAuthStore();
  const { updateTask, deleteTask } = useProjectStore();

  const [form, setForm] = useState({
    title: task.title,
    description: task.description || '',
    status: task.status,
    priority: task.priority,
    dueDate: task.dueDate ? task.dueDate.slice(0, 10) : '',
    assignees: task.assignees?.map(a => a._id) || [],
  });

  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState('');
  const [saving, setSaving] = useState(false);
  const [addingComment, setAddingComment] = useState(false);
  const [activeTab, setActiveTab] = useState('details');

  useEffect(() => {
    getCommentsAPI(task._id).then(res => setComments(res.data)).catch(() => {});
  }, [task._id]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateTask(task._id, form);
      toast.success('Task updated!');
      onUpdated?.();
      onClose();
    } catch {
      toast.error('Failed to update task');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm('Delete this task?')) return;
    await deleteTask(task._id);
    toast.success('Task deleted');
    onDeleted?.();
    onClose();
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    setAddingComment(true);
    try {
      const res = await addCommentAPI(task._id, commentText);
      setComments([...comments, res.data]);
      setCommentText('');
    } catch {
      toast.error('Failed to add comment');
    } finally {
      setAddingComment(false);
    }
  };

  const handleDeleteComment = async (commentId) => {
    await deleteCommentAPI(commentId);
    setComments(comments.filter(c => c._id !== commentId));
  };

  const toggleAssignee = (id) => {
    setForm(f => ({
      ...f,
      assignees: f.assignees.includes(id) ? f.assignees.filter(a => a !== id) : [...f.assignees, id],
    }));
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal modal-lg task-modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <input
            className="input task-title-input"
            value={form.title}
            onChange={e => setForm({ ...form, title: e.target.value })}
          />
          <button className="btn-icon" onClick={onClose}>✕</button>
        </div>

        {/* Tabs */}
        <div className="task-tabs">
          <button className={`task-tab ${activeTab === 'details' ? 'active' : ''}`} onClick={() => setActiveTab('details')}>
            📝 Details
          </button>
          <button className={`task-tab ${activeTab === 'comments' ? 'active' : ''}`} onClick={() => setActiveTab('comments')}>
            💬 Comments ({comments.length})
          </button>
        </div>

        <div className="modal-body task-modal-body">
          {activeTab === 'details' ? (
            <>
              <div className="task-meta-row">
                <div className="form-group" style={{ flex: 1 }}>
                  <label className="form-label">Status</label>
                  <select className="input" value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>
                    {STATUSES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                  </select>
                </div>
                <div className="form-group" style={{ flex: 1 }}>
                  <label className="form-label">Priority</label>
                  <select className="input" value={form.priority} onChange={e => setForm({ ...form, priority: e.target.value })}>
                    {PRIORITIES.map(p => <option key={p.value} value={p.value}>{p.label}</option>)}
                  </select>
                </div>
                <div className="form-group" style={{ flex: 1 }}>
                  <label className="form-label">Due Date</label>
                  <input type="date" className="input" value={form.dueDate} onChange={e => setForm({ ...form, dueDate: e.target.value })} />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea className="input" rows={4} placeholder="Add a description..."
                  value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
              </div>

              <div className="form-group">
                <label className="form-label">Assignees</label>
                <div className="assignees-list">
                  {project?.members?.map(m => (
                    <div
                      key={m._id}
                      className={`assignee-chip ${form.assignees.includes(m._id) ? 'selected' : ''}`}
                      onClick={() => toggleAssignee(m._id)}
                    >
                      <div className="avatar avatar-sm">
                        {m.avatar
                          ? <img src={m.avatar} alt={m.name} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }} />
                          : getInitials(m.name)
                        }
                      </div>
                      <span>{m.name}</span>
                      {form.assignees.includes(m._id) && <span className="check">✓</span>}
                    </div>
                  ))}
                </div>
              </div>

              <div className="task-created-by">
                <span>Created by <strong>{task.createdBy?.name}</strong></span>
              </div>
            </>
          ) : (
            <div className="comments-section">
              <form onSubmit={handleAddComment} className="comment-form">
                <div className="avatar">
                  {user?.avatar
                    ? <img src={user.avatar} alt={user.name} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }} />
                    : getInitials(user?.name)
                  }
                </div>
                <input
                  id="comment-input"
                  className="input"
                  placeholder="Write a comment..."
                  value={commentText}
                  onChange={e => setCommentText(e.target.value)}
                />
                <button id="add-comment-btn" type="submit" className="btn btn-primary btn-sm" disabled={addingComment || !commentText.trim()}>
                  {addingComment ? '...' : 'Post'}
                </button>
              </form>

              <div className="comments-list">
                {comments.length === 0 && (
                  <div className="empty-state" style={{ padding: '2rem' }}>
                    <div className="icon">💬</div>
                    <p>No comments yet. Be the first!</p>
                  </div>
                )}
                {comments.map((c) => (
                  <div key={c._id} className="comment-item">
                    <div className="avatar avatar-sm">
                      {c.userId?.avatar
                        ? <img src={c.userId.avatar} alt={c.userId.name} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }} />
                        : getInitials(c.userId?.name)
                      }
                    </div>
                    <div className="comment-body">
                      <div className="comment-meta">
                        <strong>{c.userId?.name}</strong>
                        <span>{formatDistanceToNow(new Date(c.createdAt), { addSuffix: true })}</span>
                      </div>
                      <p>{c.content}</p>
                    </div>
                    {c.userId?._id === user?._id && (
                      <button className="btn-icon btn-sm" onClick={() => handleDeleteComment(c._id)} title="Delete">✕</button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="modal-footer">
          <button className="btn btn-danger btn-sm" onClick={handleDelete}>🗑 Delete Task</button>
          <div style={{ flex: 1 }} />
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button id="save-task-btn" className="btn btn-primary" onClick={handleSave} disabled={saving}>
            {saving ? <span className="spinner" /> : 'Save Changes'}
          </button>
        </div>
      </div>
    </div>
  );
}
