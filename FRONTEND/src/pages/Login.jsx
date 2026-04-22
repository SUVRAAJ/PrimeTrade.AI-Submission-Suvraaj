import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      await login(form.email, form.password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Login failed');
    } finally { setLoading(false); }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <div style={styles.brand}>
          <span style={styles.brandName}>Primetrade<span style={styles.brandDot}>.ai</span></span>
          <p style={styles.brandSub}>Task Management Portal</p>
        </div>
        <h2 style={styles.title}>Sign In</h2>
        {error && <div style={styles.error}>{error}</div>}
        <form onSubmit={handleSubmit}>
          <input style={styles.input} type="email" placeholder="Email" value={form.email}
            onChange={e => setForm({...form, email: e.target.value})} required />
          <input style={styles.input} type="password" placeholder="Password" value={form.password}
            onChange={e => setForm({...form, password: e.target.value})} required />
          <button style={styles.btn} disabled={loading}>{loading ? 'Signing in...' : 'Sign In'}</button>
        </form>
        <p style={styles.link}>No account? <Link to="/register">Register</Link></p>
        <p style={styles.footer}>Built for Primetrade.ai</p>
      </div>
    </div>
  );
}

const styles = {
  container: { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0f172a' },
  card: { background: '#1e293b', padding: '2.5rem', borderRadius: '12px', width: '100%', maxWidth: '420px', boxShadow: '0 25px 50px rgba(0,0,0,0.4)' },
  brand: { textAlign: 'center', marginBottom: '1.5rem' },
  brandName: { fontSize: '1.8rem', fontWeight: '800', color: '#f1f5f9', letterSpacing: '-0.5px' },
  brandDot: { color: '#3b82f6' },
  brandSub: { color: '#64748b', fontSize: '0.85rem', marginTop: '4px' },
  title: { color: '#f1f5f9', marginBottom: '1.25rem', fontSize: '1.25rem' },
  error: { background: '#7f1d1d', color: '#fca5a5', padding: '0.75rem', borderRadius: '8px', marginBottom: '1rem', fontSize: '0.875rem' },
  input: { width: '100%', padding: '0.75rem 1rem', marginBottom: '1rem', background: '#0f172a', border: '1px solid #334155', borderRadius: '8px', color: '#f1f5f9', fontSize: '1rem', boxSizing: 'border-box' },
  btn: { width: '100%', padding: '0.875rem', background: '#3b82f6', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '1rem', fontWeight: '600', cursor: 'pointer' },
  link: { color: '#94a3b8', textAlign: 'center', marginTop: '1rem', fontSize: '0.875rem' },
  footer: { color: '#475569', textAlign: 'center', fontSize: '0.75rem', marginTop: '1.5rem' },
};