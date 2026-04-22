import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import Toast from '../components/Toast';

const STATUS_COLORS = {
  pending:     { color: '#f59e0b', bg: '#78350f22', border: '#f59e0b44' },
  'in-progress': { color: '#3b82f6', bg: '#1e3a5f22', border: '#3b82f644' },
  completed:   { color: '#10b981', bg: '#052e1622', border: '#10b98144' },
};
const PRIORITY_COLORS = {
  low:    '#64748b',
  medium: '#f59e0b',
  high:   '#ef4444',
};

export default function AdminDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [tasks, setTasks]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast]     = useState(null);
  const [search, setSearch]   = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterPriority, setFilterPriority] = useState('all');
  const [activeTab, setActiveTab] = useState('tasks'); // 'tasks' | 'users'

  // Derived users list from tasks
  const [users, setUsers] = useState([]);

  const notify = (message, type = 'success') => setToast({ message, type });

  const fetchAllTasks = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/tasks/admin/all');
      setTasks(data.tasks);

      // Extract unique users from tasks
      const userMap = {};
      data.tasks.forEach((t) => {
        if (t.user && !userMap[t.user._id]) {
          userMap[t.user._id] = {
            ...t.user,
            taskCount: 0,
            completedCount: 0,
          };
        }
        if (t.user) {
          userMap[t.user._id].taskCount++;
          if (t.status === 'completed') userMap[t.user._id].completedCount++;
        }
      });
      setUsers(Object.values(userMap));
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAllTasks();
  }, [fetchAllTasks]);

  const handleDeleteTask = async (id) => {
    if (!window.confirm('Delete this task permanently?')) return;
    try {
      await api.delete(`/tasks/${id}`);
      notify('Task deleted');
      fetchAllTasks();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  // Filtered tasks
  const visible = tasks.filter((t) => {
    const matchSearch =
      !search ||
      t.title.toLowerCase().includes(search.toLowerCase()) ||
      t.user?.name?.toLowerCase().includes(search.toLowerCase()) ||
      t.user?.email?.toLowerCase().includes(search.toLowerCase());
    const matchStatus   = filterStatus === 'all'   || t.status === filterStatus;
    const matchPriority = filterPriority === 'all' || t.priority === filterPriority;
    return matchSearch && matchStatus && matchPriority;
  });

  // Stats
  const stats = {
    totalTasks:  tasks.length,
    totalUsers:  users.length,
    completed:   tasks.filter((t) => t.status === 'completed').length,
    inProgress:  tasks.filter((t) => t.status === 'in-progress').length,
    pending:     tasks.filter((t) => t.status === 'pending').length,
    highPriority: tasks.filter((t) => t.priority === 'high').length,
  };

  return (
    <div style={s.page}>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      {/* ── Header ── */}
      <header style={s.header}>
        <div style={s.headerLeft}>
          <span style={s.logo}>
            <span style={s.logoIcon}>◈</span>
            Primetrade<span style={s.logoDot}>.ai</span>
          </span>
          <span style={s.headerSep}>|</span>
          <span style={s.adminBadge}>Admin Panel</span>
        </div>
        <div style={s.headerRight}>
          <button style={s.switchBtn} onClick={() => navigate('/dashboard')}>
            ← User View
          </button>
          <span style={s.userPill}>
            <span style={s.userDot} />
            {user?.name}
            <span style={s.adminTag}>admin</span>
          </span>
          <button style={s.logoutBtn} onClick={logout}>Sign out</button>
        </div>
      </header>

      <main style={s.main}>
        <div style={s.pageTop}>
          <div>
            <h1 style={s.pageTitle}>Admin Dashboard</h1>
            <p style={s.pageSub}>Full visibility across all users and tasks</p>
          </div>
        </div>

        {/* ── Stats Grid ── */}
        <div style={s.statsGrid}>
          {[
            { label: 'Total Tasks',    value: stats.totalTasks,   color: '#94a3b8', icon: '📋' },
            { label: 'Registered Users', value: stats.totalUsers, color: '#a78bfa', icon: '👥' },
            { label: 'Completed',      value: stats.completed,    color: '#10b981', icon: '✅' },
            { label: 'In Progress',    value: stats.inProgress,   color: '#3b82f6', icon: '⚡' },
            { label: 'Pending',        value: stats.pending,      color: '#f59e0b', icon: '⏳' },
            { label: 'High Priority',  value: stats.highPriority, color: '#ef4444', icon: '🔴' },
          ].map((st) => (
            <div key={st.label} style={s.statCard}>
              <span style={s.statIcon}>{st.icon}</span>
              <span style={{ ...s.statValue, color: st.color }}>{st.value}</span>
              <span style={s.statLabel}>{st.label}</span>
            </div>
          ))}
        </div>

        {/* ── Tabs ── */}
        <div style={s.tabs}>
          <button
            style={{ ...s.tab, ...(activeTab === 'tasks' ? s.tabActive : {}) }}
            onClick={() => setActiveTab('tasks')}
          >
            All Tasks ({tasks.length})
          </button>
          <button
            style={{ ...s.tab, ...(activeTab === 'users' ? s.tabActive : {}) }}
            onClick={() => setActiveTab('users')}
          >
            Users ({users.length})
          </button>
        </div>

        {/* ── TASKS TAB ── */}
        {activeTab === 'tasks' && (
          <>
            {/* Filters */}
            <div style={s.filterBar}>
              <input
                style={s.search}
                placeholder="Search by task title or user…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <select style={s.select} value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
                <option value="all">All Statuses</option>
                <option value="pending">Pending</option>
                <option value="in-progress">In Progress</option>
                <option value="completed">Completed</option>
              </select>
              <select style={s.select} value={filterPriority} onChange={(e) => setFilterPriority(e.target.value)}>
                <option value="all">All Priorities</option>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
              <span style={s.resultCount}>{visible.length} result{visible.length !== 1 ? 's' : ''}</span>
            </div>

            {/* Tasks Table */}
            {loading ? (
              <div style={s.center}><div style={s.spinner} /></div>
            ) : visible.length === 0 ? (
              <div style={s.empty}>No tasks found</div>
            ) : (
              <div style={s.tableWrap}>
                <table style={s.table}>
                  <thead>
                    <tr>
                      {['Task', 'Owner', 'Status', 'Priority', 'Due Date', 'Created', 'Action'].map((h) => (
                        <th key={h} style={s.th}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {visible.map((task) => {
                      const sc = STATUS_COLORS[task.status] || STATUS_COLORS.pending;
                      const isOverdue = task.dueDate && task.status !== 'completed' && new Date(task.dueDate) < new Date();
                      return (
                        <tr key={task._id} style={s.tr}>
                          <td style={s.td}>
                            <div style={s.taskTitle}>{task.title}</div>
                            {task.description && (
                              <div style={s.taskDesc}>{task.description.slice(0, 60)}{task.description.length > 60 ? '…' : ''}</div>
                            )}
                          </td>
                          <td style={s.td}>
                            <div style={s.userName}>{task.user?.name || '—'}</div>
                            <div style={s.userEmail}>{task.user?.email || ''}</div>
                          </td>
                          <td style={s.td}>
                            <span style={{ ...s.badge, color: sc.color, background: sc.bg, border: `1px solid ${sc.border}` }}>
                              {task.status}
                            </span>
                          </td>
                          <td style={s.td}>
                            <span style={{ ...s.priorityDot, color: PRIORITY_COLORS[task.priority] }}>
                              ● {task.priority}
                            </span>
                          </td>
                          <td style={{ ...s.td, color: isOverdue ? '#f87171' : '#64748b', fontSize: '0.8rem' }}>
                            {task.dueDate
                              ? new Date(task.dueDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
                              : '—'}
                            {isOverdue && <div style={{ color: '#f87171', fontSize: '0.7rem' }}>Overdue</div>}
                          </td>
                          <td style={{ ...s.td, color: '#475569', fontSize: '0.78rem' }}>
                            {new Date(task.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: '2-digit' })}
                          </td>
                          <td style={s.td}>
                            <button style={s.deleteBtn} onClick={() => handleDeleteTask(task._id)}>
                              Delete
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}

        {/* ── USERS TAB ── */}
        {activeTab === 'users' && (
          <div style={s.tableWrap}>
            {users.length === 0 ? (
              <div style={s.empty}>No users found</div>
            ) : (
              <table style={s.table}>
                <thead>
                  <tr>
                    {['Name', 'Email', 'Total Tasks', 'Completed', 'Completion Rate'].map((h) => (
                      <th key={h} style={s.th}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => {
                    const rate = u.taskCount > 0 ? Math.round((u.completedCount / u.taskCount) * 100) : 0;
                    return (
                      <tr key={u._id} style={s.tr}>
                        <td style={s.td}>
                          <div style={s.userAvatar}>
                            <span style={s.avatarInitial}>{u.name?.[0]?.toUpperCase()}</span>
                            <span style={s.userName}>{u.name}</span>
                          </div>
                        </td>
                        <td style={{ ...s.td, color: '#64748b', fontSize: '0.85rem' }}>{u.email}</td>
                        <td style={{ ...s.td, color: '#94a3b8', fontWeight: '600' }}>{u.taskCount}</td>
                        <td style={{ ...s.td, color: '#10b981', fontWeight: '600' }}>{u.completedCount}</td>
                        <td style={s.td}>
                          <div style={s.rateWrap}>
                            <div style={s.rateBar}>
                              <div style={{ ...s.rateFill, width: `${rate}%`, background: rate >= 75 ? '#10b981' : rate >= 40 ? '#f59e0b' : '#ef4444' }} />
                            </div>
                            <span style={{ color: '#94a3b8', fontSize: '0.8rem', minWidth: '36px' }}>{rate}%</span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

const s = {
  page: { minHeight: '100vh', background: '#0f172a', color: '#f1f5f9', fontFamily: 'Inter, system-ui, sans-serif' },

  header: { position: 'sticky', top: 0, zIndex: 100, background: '#1e293b', borderBottom: '1px solid #7c3aed44', padding: '0 2rem', height: '60px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' },
  headerLeft: { display: 'flex', alignItems: 'center', gap: '0.75rem' },
  logo: { fontSize: '1.35rem', fontWeight: '800', color: '#f1f5f9', display: 'flex', alignItems: 'center', gap: '0.35rem' },
  logoIcon: { color: '#3b82f6' },
  logoDot: { color: '#3b82f6' },
  headerSep: { color: '#334155' },
  adminBadge: { background: '#4c1d9522', border: '1px solid #7c3aed55', color: '#a78bfa', padding: '0.2rem 0.75rem', borderRadius: '20px', fontSize: '0.78rem', fontWeight: '700', letterSpacing: '0.5px', textTransform: 'uppercase' },
  headerRight: { display: 'flex', alignItems: 'center', gap: '0.875rem' },
  switchBtn: { padding: '0.375rem 0.875rem', background: 'transparent', border: '1px solid #334155', color: '#94a3b8', borderRadius: '6px', cursor: 'pointer', fontSize: '0.8rem' },
  userPill: { display: 'flex', alignItems: 'center', gap: '0.4rem', background: '#0f172a', border: '1px solid #7c3aed44', borderRadius: '20px', padding: '0.3rem 0.75rem', color: '#94a3b8', fontSize: '0.825rem' },
  userDot: { width: '7px', height: '7px', borderRadius: '50%', background: '#a78bfa' },
  adminTag: { background: '#4c1d95', color: '#c4b5fd', fontSize: '0.65rem', padding: '1px 6px', borderRadius: '3px', fontWeight: '700', textTransform: 'uppercase' },
  logoutBtn: { padding: '0.375rem 0.875rem', background: 'transparent', border: '1px solid #334155', color: '#64748b', borderRadius: '6px', cursor: 'pointer', fontSize: '0.8rem' },

  main: { maxWidth: '1400px', margin: '0 auto', padding: '1.75rem 2rem' },
  pageTop: { marginBottom: '1.5rem' },
  pageTitle: { fontSize: '1.6rem', fontWeight: '800', color: '#f1f5f9' },
  pageSub: { color: '#475569', fontSize: '0.875rem', marginTop: '0.25rem' },

  statsGrid: { display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: '1rem', marginBottom: '2rem' },
  statCard: { background: '#1e293b', border: '1px solid #334155', borderRadius: '10px', padding: '1rem 1.1rem', display: 'flex', flexDirection: 'column', gap: '0.2rem' },
  statIcon: { fontSize: '1.1rem' },
  statValue: { fontSize: '1.6rem', fontWeight: '800', lineHeight: 1 },
  statLabel: { color: '#475569', fontSize: '0.72rem', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px' },

  tabs: { display: 'flex', gap: 0, borderBottom: '1px solid #334155', marginBottom: '1.5rem' },
  tab: { padding: '0.65rem 1.25rem', background: 'transparent', border: 'none', borderBottom: '2px solid transparent', color: '#64748b', cursor: 'pointer', fontSize: '0.9rem', fontWeight: '600', marginBottom: '-1px' },
  tabActive: { color: '#a78bfa', borderBottomColor: '#7c3aed' },

  filterBar: { display: 'flex', gap: '0.75rem', marginBottom: '1.25rem', flexWrap: 'wrap', alignItems: 'center' },
  search: { flex: '1', minWidth: '220px', padding: '0.5rem 0.875rem', background: '#1e293b', border: '1px solid #334155', borderRadius: '8px', color: '#f1f5f9', fontSize: '0.875rem', outline: 'none' },
  select: { padding: '0.5rem 0.875rem', background: '#1e293b', border: '1px solid #334155', borderRadius: '8px', color: '#f1f5f9', fontSize: '0.875rem', outline: 'none' },
  resultCount: { color: '#475569', fontSize: '0.8rem', whiteSpace: 'nowrap' },

  tableWrap: { background: '#1e293b', border: '1px solid #334155', borderRadius: '12px', overflow: 'auto' },
  table: { width: '100%', borderCollapse: 'collapse' },
  th: { padding: '0.875rem 1.1rem', textAlign: 'left', color: '#475569', fontSize: '0.72rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px', borderBottom: '1px solid #334155', whiteSpace: 'nowrap' },
  tr: { borderBottom: '1px solid #1e3a5f', transition: 'background 0.15s' },
  td: { padding: '0.875rem 1.1rem', verticalAlign: 'middle' },

  taskTitle: { color: '#f1f5f9', fontSize: '0.9rem', fontWeight: '600' },
  taskDesc: { color: '#475569', fontSize: '0.78rem', marginTop: '2px' },
  userName: { color: '#94a3b8', fontSize: '0.875rem', fontWeight: '500' },
  userEmail: { color: '#475569', fontSize: '0.75rem' },
  badge: { padding: '0.2rem 0.6rem', borderRadius: '4px', fontSize: '0.7rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.4px', whiteSpace: 'nowrap' },
  priorityDot: { fontSize: '0.8rem', fontWeight: '600', textTransform: 'capitalize' },
  deleteBtn: { padding: '0.3rem 0.7rem', background: 'transparent', color: '#f87171', border: '1px solid #450a0a', borderRadius: '5px', cursor: 'pointer', fontSize: '0.75rem', fontWeight: '500' },

  userAvatar: { display: 'flex', alignItems: 'center', gap: '0.625rem' },
  avatarInitial: { width: '32px', height: '32px', borderRadius: '50%', background: '#4c1d95', color: '#c4b5fd', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '700', fontSize: '0.85rem', flexShrink: 0 },

  rateWrap: { display: 'flex', alignItems: 'center', gap: '0.625rem' },
  rateBar: { flex: 1, height: '6px', background: '#0f172a', borderRadius: '3px', overflow: 'hidden', minWidth: '80px' },
  rateFill: { height: '100%', borderRadius: '3px', transition: 'width 0.5s ease' },

  center: { display: 'flex', justifyContent: 'center', padding: '4rem' },
  spinner: { width: '32px', height: '32px', border: '3px solid #334155', borderTop: '3px solid #7c3aed', borderRadius: '50%', animation: 'spin 0.8s linear infinite' },
  empty: { padding: '3rem', textAlign: 'center', color: '#475569' },
};
