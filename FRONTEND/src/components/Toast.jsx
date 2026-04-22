import { useEffect, useState } from 'react';

export default function Toast({ message, type = 'success', onClose }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    // Trigger fade-in
    const show = requestAnimationFrame(() => setVisible(true));
    const hide = setTimeout(() => { setVisible(false); setTimeout(onClose, 300); }, 3000);
    return () => { cancelAnimationFrame(show); clearTimeout(hide); };
  }, [onClose]);

  const colors = {
    success: { bg: '#052e16', border: '#16a34a', text: '#4ade80', icon: '✓' },
    error:   { bg: '#450a0a', border: '#dc2626', text: '#f87171', icon: '✕' },
    info:    { bg: '#0c1a2e', border: '#2563eb', text: '#60a5fa', icon: 'ℹ' },
  };
  const c = colors[type] || colors.success;

  return (
    <div style={{
      position: 'fixed', top: '1.25rem', right: '1.25rem', zIndex: 9999,
      display: 'flex', alignItems: 'center', gap: '0.625rem',
      padding: '0.75rem 1.25rem',
      background: c.bg, border: `1px solid ${c.border}`, borderRadius: '8px',
      color: c.text, fontSize: '0.875rem', fontWeight: '500',
      boxShadow: '0 10px 30px rgba(0,0,0,0.4)',
      opacity: visible ? 1 : 0,
      transform: visible ? 'translateY(0)' : 'translateY(-8px)',
      transition: 'opacity 0.25s ease, transform 0.25s ease',
      maxWidth: '340px',
    }}>
      <span style={{ fontWeight: '700', fontSize: '1rem' }}>{c.icon}</span>
      {message}
    </div>
  );
}
