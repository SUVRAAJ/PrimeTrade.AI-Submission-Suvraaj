const STATUS = {
  'pending':     { color: '#f59e0b', bg: '#78350f22', border: '#f59e0b44', label: 'Pending' },
  'in-progress': { color: '#3b82f6', bg: '#1e3a5f22', border: '#3b82f644', label: 'In Progress' },
  'completed':   { color: '#10b981', bg: '#052e1622', border: '#10b98144', label: 'Completed' },
};

const PRIORITY = {
  low:    { color: '#64748b', dot: '#475569' },
  medium: { color: '#f59e0b', dot: '#d97706' },
  high:   { color: '#ef4444', dot: '#dc2626' },
};

export default function TaskCard({ task, onEdit, onDelete }) {
  const st = STATUS[task.status] || STATUS.pending;
  const pr = PRIORITY[task.priority] || PRIORITY.medium;

  const formatDate = (d) =>
    new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

  const isOverdue =
    task.dueDate &&
    task.status !== 'completed' &&
    new Date(task.dueDate) < new Date();

  return (
    <div style={s.card}>
      {/* Top badges */}
      <div style={s.top}>
        <span style={{ ...s.badge, color: st.color, background: st.bg, border: `1px solid ${st.border}` }}>
          {st.label}
        </span>
        <span style={{ ...s.priorityTag, color: pr.color }}>
          <span style={{ ...s.dot, background: pr.dot }} />
          {task.priority}
        </span>
      </div>

      {/* Content */}
      <h3 style={s.title}>{task.title}</h3>
      {task.description && <p style={s.desc}>{task.description}</p>}

      {task.dueDate && (
        <p style={{ ...s.due, color: isOverdue ? '#f87171' : '#64748b' }}>
          {isOverdue ? '⚠' : '📅'} {formatDate(task.dueDate)}
          {isOverdue && ' · Overdue'}
        </p>
      )}

      {/* Footer */}
      <div style={s.footer}>
        <span style={s.created}>
          {new Date(task.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}
        </span>
        <div style={s.actions}>
          <button style={s.editBtn} onClick={() => onEdit(task)}>Edit</button>
          <button style={s.deleteBtn} onClick={() => onDelete(task._id)}>Delete</button>
        </div>
      </div>
    </div>
  );
}

const s = {
  card: {
    background: '#1e293b', border: '1px solid #334155', borderRadius: '10px',
    padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.625rem',
    transition: 'border-color 0.2s, transform 0.15s',
  },
  top: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  badge: { padding: '0.2rem 0.6rem', borderRadius: '4px', fontSize: '0.7rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.6px' },
  priorityTag: { display: 'flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.75rem', fontWeight: '600', textTransform: 'capitalize' },
  dot: { width: '6px', height: '6px', borderRadius: '50%', display: 'inline-block' },
  title: { fontSize: '0.975rem', fontWeight: '600', color: '#f1f5f9', lineHeight: 1.4 },
  desc: { fontSize: '0.835rem', color: '#94a3b8', lineHeight: 1.55, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' },
  due: { fontSize: '0.78rem', fontWeight: '500' },
  footer: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.25rem', paddingTop: '0.75rem', borderTop: '1px solid #1e3a5f' },
  created: { fontSize: '0.72rem', color: '#475569' },
  actions: { display: 'flex', gap: '0.5rem' },
  editBtn: { padding: '0.35rem 0.8rem', background: '#1e3a5f', color: '#93c5fd', border: '1px solid #1d4ed8', borderRadius: '6px', cursor: 'pointer', fontSize: '0.78rem', fontWeight: '500' },
  deleteBtn: { padding: '0.35rem 0.8rem', background: 'transparent', color: '#f87171', border: '1px solid #450a0a', borderRadius: '6px', cursor: 'pointer', fontSize: '0.78rem', fontWeight: '500' },
};
