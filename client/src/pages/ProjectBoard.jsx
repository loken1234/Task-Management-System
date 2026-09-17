import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import useProjectStore from '../store/projectStore';
import useAuthStore from '../store/authStore';
import socket from '../socket';
import TaskCard from '../components/TaskCard';
import TaskModal from '../components/TaskModal';
import toast from 'react-hot-toast';
import './ProjectBoard.css';

const getInitials = (name = '') => name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

const COLUMNS = [
  { key: 'todo', label: 'To Do', icon: '📋', badgeClass: 'badge-todo' },
  { key: 'in-progress', label: 'In Progress', icon: '🔄', badgeClass: 'badge-progress' },
  { key: 'done', label: 'Done', icon: '✅', badgeClass: 'badge-done' },
];

export default function ProjectBoard() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { currentProject, tasks, fetchProject, fetchTasks, createTask, onTaskCreated, onTaskUpdated, onTaskDeleted, clearProject } = useProjectStore();

  const [selectedTask, setSelectedTask] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [taskForm, setTaskForm] = useState({ title: '', description: '', priority: 'medium', dueDate: '', assignees: [], status: 'todo' });
  const [inviteEmail, setInviteEmail] = useState('');
  const [loading, setLoading] = useState(true);
  const [dragOver, setDragOver] = useState(null);
  const { inviteMember } = useProjectStore();

  useEffect(() => {
    const load = async () => {
      try {
        await fetchProject(id);
        await fetchTasks(id);
      } catch { navigate('/dashboard'); }
      finally { setLoading(false); }
    };
    load();

    socket.emit('join_project', id);
    socket.on('task_created', onTaskCreated);
    socket.on('task_updated', onTaskUpdated);
    socket.on('task_deleted', onTaskDeleted);

    return () => {
      socket.emit('leave_project', id);
      socket.off('task_created');
      socket.off('task_updated');
      socket.off('task_deleted');
      clearProject();
    };
  }, [id]);

  const handleCreateTask = async (e) => {
    e.preventDefault();
    if (!taskForm.title.trim()) { toast.error('Task title required'); return; }
    try {
      await createTask({ ...taskForm, projectId: id });
      toast.success('Task created!');
      setTaskForm({ title: '', description: '', priority: 'medium', dueDate: '', assignees: [], status: 'todo' });
      setShowCreateModal(false);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create task');
    }
  };

  const handleInvite = async (e) => {
    e.preventDefault();
    try {
      await inviteMember(id, inviteEmail);
      toast.success('Member invited!');
      setInviteEmail('');
      setShowInviteModal(false);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to invite member');
    }
  };

  // Drag and Drop
  const handleDragStart = (e, task) => {
    e.dataTransfer.setData('taskId', task._id);
  };
  const handleDrop = async (e, status) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData('taskId');
    const task = tasks.find(t => t._id === taskId);
    if (task && task.status !== status) {
      try {
        await useProjectStore.getState().updateTask(taskId, { status });
      } catch { toast.error('Failed to move task'); }
    }
    setDragOver(null);
  };

  const tasksByStatus = (status) => tasks.filter(t => t.status === status);

  if (loading) return (
    <div className="flex-center" style={{ height: '50vh' }}>
      <div className="spinner spinner-lg" />
    </div>
  );

  return (
    <div className="board-page fade-in">
      {/* Board Header */}
      <div className="board-header">
        <div className="board-header-left">
          <button className="btn btn-ghost btn-sm" onClick={() => navigate('/dashboard')}>
            ← Back
          </button>
          <div className="board-title-row">
            <div className="project-color-dot" style={{ background: currentProject?.color }} />
            <h2>{currentProject?.name}</h2>
          </div>
          {currentProject?.description && (
            <p className="board-desc">{currentProject.description}</p>
          )}
        </div>

        <div className="board-header-right">
          <div className="avatar-group">
            {currentProject?.members?.slice(0, 5).map(m => (
              <div key={m._id} className="avatar avatar-sm" title={m.name}>
                {m.avatar
                  ? <img src={m.avatar} alt={m.name} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }} />
                  : getInitials(m.name)
                }
              </div>
            ))}
          </div>
          {currentProject?.owner?._id === user?._id && (
            <button id="invite-btn" className="btn btn-secondary btn-sm" onClick={() => setShowInviteModal(true)}>
              + Invite
            </button>
          )}
          <button id="create-task-btn" className="btn btn-primary btn-sm" onClick={() => setShowCreateModal(true)}>
            + Task
          </button>
        </div>
      </div>

      {/* Kanban Board */}
      <div className="kanban-board">
        {COLUMNS.map((col) => (
          <div
            key={col.key}
            className={`kanban-column ${dragOver === col.key ? 'drag-over' : ''}`}
            onDragOver={(e) => { e.preventDefault(); setDragOver(col.key); }}
            onDragLeave={() => setDragOver(null)}
            onDrop={(e) => handleDrop(e, col.key)}
          >
            <div className="column-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span>{col.icon}</span>
                <span className="column-title">{col.label}</span>
                <span className={`badge ${col.badgeClass}`}>{tasksByStatus(col.key).length}</span>
              </div>
            </div>

            <div className="column-tasks">
              {tasksByStatus(col.key).map((task) => (
                <div
                  key={task._id}
                  draggable
                  onDragStart={(e) => handleDragStart(e, task)}
                >
                  <TaskCard task={task} onClick={() => setSelectedTask(task)} />
                </div>
              ))}

              {tasksByStatus(col.key).length === 0 && (
                <div className="column-empty">
                  Drop tasks here
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Task Detail Modal */}
      {selectedTask && (
        <TaskModal
          task={selectedTask}
          project={currentProject}
          onClose={() => setSelectedTask(null)}
          onUpdated={() => setSelectedTask(null)}
          onDeleted={() => setSelectedTask(null)}
        />
      )}

      {/* Create Task Modal */}
      {showCreateModal && (
        <div className="modal-overlay" onClick={() => setShowCreateModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Create Task</h3>
              <button className="btn-icon" onClick={() => setShowCreateModal(false)}>✕</button>
            </div>
            <form onSubmit={handleCreateTask}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Title *</label>
                  <input id="task-title-input" className="input" placeholder="Task title" value={taskForm.title}
                    onChange={e => setTaskForm({ ...taskForm, title: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Description</label>
                  <textarea className="input" rows={3} placeholder="Optional description..."
                    value={taskForm.description} onChange={e => setTaskForm({ ...taskForm, description: e.target.value })} />
                </div>
                <div style={{ display: 'flex', gap: '1rem' }}>
                  <div className="form-group" style={{ flex: 1 }}>
                    <label className="form-label">Status</label>
                    <select className="input" value={taskForm.status} onChange={e => setTaskForm({ ...taskForm, status: e.target.value })}>
                      <option value="todo">📋 To Do</option>
                      <option value="in-progress">🔄 In Progress</option>
                      <option value="done">✅ Done</option>
                    </select>
                  </div>
                  <div className="form-group" style={{ flex: 1 }}>
                    <label className="form-label">Priority</label>
                    <select className="input" value={taskForm.priority} onChange={e => setTaskForm({ ...taskForm, priority: e.target.value })}>
                      <option value="low">🟢 Low</option>
                      <option value="medium">🟡 Medium</option>
                      <option value="high">🔴 High</option>
                    </select>
                  </div>
                  <div className="form-group" style={{ flex: 1 }}>
                    <label className="form-label">Due Date</label>
                    <input type="date" className="input" value={taskForm.dueDate} onChange={e => setTaskForm({ ...taskForm, dueDate: e.target.value })} />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Assign To</label>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                    {currentProject?.members?.map(m => (
                      <div
                        key={m._id}
                        className={`assignee-chip ${taskForm.assignees.includes(m._id) ? 'selected' : ''}`}
                        onClick={() => setTaskForm(f => ({
                          ...f,
                          assignees: f.assignees.includes(m._id) ? f.assignees.filter(a => a !== m._id) : [...f.assignees, m._id]
                        }))}
                        style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.35rem 0.75rem', background: taskForm.assignees.includes(m._id) ? 'var(--accent-light)' : 'var(--bg-hover)', border: `1px solid ${taskForm.assignees.includes(m._id) ? 'var(--accent)' : 'var(--border)'}`, borderRadius: 'var(--radius-full)', fontSize: '0.82rem', color: taskForm.assignees.includes(m._id) ? 'var(--accent)' : 'var(--text-secondary)' }}
                      >
                        <div className="avatar avatar-sm">{getInitials(m.name)}</div>
                        {m.name}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowCreateModal(false)}>Cancel</button>
                <button id="submit-task-btn" type="submit" className="btn btn-primary">Create Task</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Invite Member Modal */}
      {showInviteModal && (
        <div className="modal-overlay" onClick={() => setShowInviteModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Invite Member</h3>
              <button className="btn-icon" onClick={() => setShowInviteModal(false)}>✕</button>
            </div>
            <form onSubmit={handleInvite}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Email Address</label>
                  <input id="invite-email-input" type="email" className="input" placeholder="colleague@example.com"
                    value={inviteEmail} onChange={e => setInviteEmail(e.target.value)} required />
                </div>
                <div className="members-section">
                  <label className="form-label">Current Members ({currentProject?.members?.length})</label>
                  {currentProject?.members?.map(m => (
                    <div key={m._id} className="member-row">
                      <div className="avatar avatar-sm">{m.avatar ? <img src={m.avatar} alt={m.name} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }} /> : getInitials(m.name)}</div>
                      <div>
                        <div style={{ fontSize: '0.875rem', fontWeight: 600 }}>{m.name}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{m.email}</div>
                      </div>
                      {m._id === currentProject?.owner?._id && <span className="badge badge-todo" style={{ marginLeft: 'auto' }}>Owner</span>}
                    </div>
                  ))}
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowInviteModal(false)}>Cancel</button>
                <button id="submit-invite-btn" type="submit" className="btn btn-primary">Send Invite</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
