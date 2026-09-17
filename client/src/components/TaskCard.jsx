import { formatDistanceToNow } from 'date-fns';
import './TaskCard.css';

const getInitials = (name = '') => name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

const priorityLabel = { low: 'Low', medium: 'Medium', high: 'High' };
const priorityClass = { low: 'badge-low', medium: 'badge-medium', high: 'badge-high' };

export default function TaskCard({ task, onClick }) {
  const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'done';

  return (
    <div className="task-card" onClick={() => onClick(task)}>
      <div className="task-card-header">
        <span className={`badge ${priorityClass[task.priority]}`}>{priorityLabel[task.priority]}</span>
        {isOverdue && <span className="overdue-chip">⚠ Overdue</span>}
      </div>

      <h4 className="task-title">{task.title}</h4>

      {task.description && (
        <p className="task-desc">{task.description}</p>
      )}

      <div className="task-card-footer">
        <div className="avatar-group">
          {task.assignees?.slice(0, 3).map((a) => (
            <div key={a._id} className="avatar avatar-sm" title={a.name}>
              {a.avatar
                ? <img src={a.avatar} alt={a.name} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }} />
                : getInitials(a.name)
              }
            </div>
          ))}
          {task.assignees?.length > 3 && (
            <div className="avatar avatar-sm" style={{ background: 'var(--bg-hover)', fontSize: '0.6rem', color: 'var(--text-muted)' }}>
              +{task.assignees.length - 3}
            </div>
          )}
        </div>

        {task.dueDate && (
          <span className={`due-date ${isOverdue ? 'overdue' : ''}`}>
            📅 {new Date(task.dueDate).toLocaleDateString()}
          </span>
        )}
      </div>
    </div>
  );
}
