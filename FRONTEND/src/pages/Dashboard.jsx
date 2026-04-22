import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import TaskCard from '../components/TaskCard';
import TaskModal from '../components/TaskModal';
import Toast from '../components/Toast';

const FILTERS = ['all', 'pending', 'in-progress', 'completed'];

// ── YOUR DETAILS ─────────────────────────────────────────────────────────────
const DEVELOPER_NAME  = 'SUVRAAAJ NANDWANI';       // ← replace
const DEVELOPER_PHONE = '+91 6396727364';       // ← replace
// ─────────────────────────────────────────────────────────────────────────────

export default function Dashboard() {
  const { user, logout } = useAuth();

  const [tasks, setTasks]       = useState([]);
  const [loading, setLoading]   = useState(true);
  const [filter, setFilter]     = useState('all');
  const [search, setSearch]     = useState('');

  const [showModal, setShowModal]   = useState(false);
  const [editTask, setEditTask]     = useState(null);
  const [saving, setSaving]         = useState(false);

  const [toast, setToast] = useState(null); // { message, type }

  const notify = (message, type = 'success') => setToast({ message, type });

  // ── Data fetching ──────────────────────────────────────────────────────────
  const fetchTasks = useCallback(async () => {
    setLoading(true);
    try {
      const params = filter !== 'all' ? { status: filter } : {};
      const { data } = await api.get('/tasks', { params });
      setTasks(data.tasks);
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => { fetchTasks(); }, [fetchTasks]);

  // ── CRUD handlers ──────────────────────────────────────────────────────────
  const handleSave = async (form) => {
    setSaving(true);
    try {
      if (editTask) {
        await api.put(`/tasks/${editTask._id}`, form);
        notify('Task updated successfully');
      } else {
        await api.post('/tasks', form);
        notify('Task created successfully');
      }
      setShowModal(false);
      setEditTask(null);
      fetchTasks();
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (task) => {
    setEditTask(task);
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this task? This cannot be undone.')) return;
    try {
      await api.delete(`/tasks/${id}`);
      notify('Task deleted');
      fetchTasks();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const openCreate = () => {
    setEditTask(null);
    setShowModal(true);
  };

  // ── Client-side search filter ──────────────────────────────────────────────
  const visible = tasks.filter((t) =>
    !search || t.title.toLowerCase().includes(search.toLowerCase())
  );

  // ── Stats ──────────────────────────────────────────────────────────────────
  const stats = {
    total:      tasks.length,
    pending:    tasks.filter((t) => t.status === 'pending').length,
    inProgress: tasks.filter((t) => t.status === 'in-progress').length,
    completed:  tasks.filter((t) => t.status === 'completed').length,
  };

  return (
    <div style={s.page}>

      {/* Toast notification */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}

      {/* ── Header ── */}
      <header style={s.header}>
        <div style={s.headerLeft}>
          <span style={s.logo}>
            <span style={s.logoIcon}>◈</span>
            Primetrade<span style={s.logoDot}>.ai</span>
          </span>
          <span style={s.headerSep}>|</span>
          <span style={s.headerSub}>Task Manager</span>
        </div>
        <div style={s.headerRight}>
          <span style={s.userPill}>
            <span style={s.userDot} />
            {user?.name}
            {user?.role === 'admin' && <span style={s.adminTag}>admin</span>}
          </span>
          <button style={s.logoutBtn} onClick={logout}>Sign out</button>
        </div>
      </header>

      {/* ── Developer credit bar ── */}
      <div style={s.creditBar}>
        <span>
          Built by&nbsp;
          <strong style={{ color: '#93c5fd' }}>{DEVELOPER_NAME}</strong>
          &nbsp;·&nbsp;
          <span style={{ color: '#60a5fa' }}>{DEVELOPER_PHONE}</span>
          &nbsp;·&nbsp;Submission for&nbsp;
          <strong style={{ color: '#93c5fd' }}>Primetrade.ai</strong>
        </span>
      </div>

      <main style={s.main}>

        {/* ── Stats bar ── */}
        <div style={s.statsRow}>
          {[
            { label: 'Total',       value: stats.total,      color: '#94a3b8' },
            { label: 'Pending',     value: stats.pending,    color: '#f59e0b' },
            { label: 'In Progress', value: stats.inProgress, color: '#3b82f6' },
            { label: 'Completed',   value: stats.completed,  color: '#10b981' },
          ].map((st) => (
            <div key={st.label} style={s.statCard}>
              <span style={{ ...s.statValue, color: st.color }}>{st.value}</span>
              <span style={s.statLabel}>{st.label}</span>
            </div>
          ))}
        </div>

        {/* ── Toolbar ── */}
        <div style={s.toolbar}>
          <div style={s.toolbarLeft}>
            {/* Filter tabs */}
            <div style={s.filterGroup}>
              {FILTERS.map((f) => (
                <button
                  key={f}
                  style={{ ...s.filterBtn, ...(filter === f ? s.filterBtnActive : {}) }}
                  onClick={() => setFilter(f)}
                >
                  {f === 'all' ? 'All' : f.charAt(0).toUpperCase() + f.slice(1)}
                </button>
              ))}
            </div>

            {/* Search */}
            <input
              style={s.search}
              placeholder="Search tasks…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <button style={s.newBtn} onClick={openCreate}>
            + New Task
          </button>
        </div>

        {/* ── Task grid ── */}
        {loading ? (
          <div style={s.center}>
            <div style={s.spinner} />
            <p style={{ color: '#475569', marginTop: '1rem' }}>Loading tasks…</p>
          </div>
        ) : visible.length === 0 ? (
          <div style={s.empty}>
            <span style={s.emptyIcon}>📋</span>
            <p style={s.emptyTitle}>
              {search ? 'No tasks match your search' : 'No tasks yet'}
            </p>
            <p style={s.emptySub}>
              {search ? 'Try a different keyword' : 'Create your first task to get started'}
            </p>
            {!search && (
              <button style={s.emptyBtn} onClick={openCreate}>Create Task</button>
            )}
          </div>
        ) : (
          <div style={s.grid}>
            {visible.map((task) => (
              <TaskCard
                key={task._id}
                task={task}
                onEdit={handleEdit}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}
      </main>

      {/* ── Modal ── */}
      {showModal && (
        <TaskModal
          task={editTask}
          onSave={handleSave}
          onClose={() => { setShowModal(false); setEditTask(null); }}
          loading={saving}
        />
      )}
    </div>
  );
}

const s = {
  page: { minHeight: '100vh', background: '#0f172a', color: '#f1f5f9', fontFamily: 'Inter, system-ui, sans-serif' },

  // Header
  header: { position: 'sticky', top: 0, zIndex: 100, background: '#1e293b', borderBottom: '1px solid #334155', padding: '0 2rem', height: '60px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' },
  headerLeft: { display: 'flex', alignItems: 'center', gap: '0.75rem' },
  logo: { fontSize: '1.35rem', fontWeight: '800', color: '#f1f5f9', display: 'flex', alignItems: 'center', gap: '0.35rem', letterSpacing: '-0.3px' },
  logoIcon: { color: '#3b82f6' },
  logoDot: { color: '#3b82f6' },
  headerSep: { color: '#334155', fontSize: '1.2rem' },
  headerSub: { color: '#64748b', fontSize: '0.85rem', fontWeight: '500' },
  headerRight: { display: 'flex', alignItems: 'center', gap: '0.875rem' },
  userPill: { display: 'flex', alignItems: 'center', gap: '0.4rem', background: '#0f172a', border: '1px solid #334155', borderRadius: '20px', padding: '0.3rem 0.75rem', color: '#94a3b8', fontSize: '0.825rem', fontWeight: '500' },
  userDot: { width: '7px', height: '7px', borderRadius: '50%', background: '#10b981' },
  adminTag: { background: '#1d4ed8', color: '#93c5fd', fontSize: '0.65rem', padding: '1px 6px', borderRadius: '3px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.4px' },
  logoutBtn: { padding: '0.375rem 0.875rem', background: 'transparent', border: '1px solid #334155', color: '#64748b', borderRadius: '6px', cursor: 'pointer', fontSize: '0.8rem', fontWeight: '500' },

  // Credit bar
  creditBar: { background: '#0a1628', borderBottom: '1px solid #1e293b', padding: '0.4rem 2rem', fontSize: '0.75rem', color: '#334155', textAlign: 'center', letterSpacing: '0.2px' },

  // Main
  main: { maxWidth: '1280px', margin: '0 auto', padding: '1.75rem 2rem' },

  // Stats
  statsRow: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem', marginBottom: '1.75rem' },
  statCard: { background: '#1e293b', border: '1px solid #334155', borderRadius: '10px', padding: '1.1rem 1.25rem', display: 'flex', flexDirection: 'column', gap: '0.2rem' },
  statValue: { fontSize: '1.75rem', fontWeight: '800', lineHeight: 1 },
  statLabel: { color: '#64748b', fontSize: '0.78rem', fontWeight: '500', textTransform: 'uppercase', letterSpacing: '0.5px' },

  // Toolbar
  toolbar: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap' },
  toolbarLeft: { display: 'flex', alignItems: 'center', gap: '0.875rem', flexWrap: 'wrap' },
  filterGroup: { display: 'flex', background: '#1e293b', border: '1px solid #334155', borderRadius: '8px', overflow: 'hidden' },
  filterBtn: { padding: '0.45rem 0.9rem', background: 'transparent', border: 'none', color: '#64748b', cursor: 'pointer', fontSize: '0.825rem', fontWeight: '500', transition: 'all 0.15s', whiteSpace: 'nowrap' },
  filterBtnActive: { background: '#2563eb', color: '#fff' },
  search: { padding: '0.45rem 0.9rem', background: '#1e293b', border: '1px solid #334155', borderRadius: '8px', color: '#f1f5f9', fontSize: '0.875rem', outline: 'none', width: '200px' },
  newBtn: { padding: '0.525rem 1.25rem', background: 'linear-gradient(135deg, #2563eb, #3b82f6)', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '0.875rem', fontWeight: '700', boxShadow: '0 4px 12px rgba(59,130,246,0.3)', whiteSpace: 'nowrap' },

  // Grid
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))', gap: '1rem' },

  // Empty / loading states
  center: { display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '5rem 1rem' },
  spinner: { width: '36px', height: '36px', border: '3px solid #334155', borderTop: '3px solid #3b82f6', borderRadius: '50%', animation: 'spin 0.8s linear infinite' },
  empty: { display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '5rem 1rem', gap: '0.625rem' },
  emptyIcon: { fontSize: '3rem', lineHeight: 1 },
  emptyTitle: { color: '#94a3b8', fontSize: '1.1rem', fontWeight: '600' },
  emptySub: { color: '#475569', fontSize: '0.875rem' },
  emptyBtn: { marginTop: '0.75rem', padding: '0.6rem 1.5rem', background: '#1d4ed8', color: '#93c5fd', border: '1px solid #2563eb', borderRadius: '8px', cursor: 'pointer', fontSize: '0.875rem', fontWeight: '600' },
};
