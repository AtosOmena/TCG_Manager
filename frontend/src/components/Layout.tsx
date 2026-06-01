import React from 'react';
import { Outlet, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navLinks = () => {
    if (user?.role === 'ADMIN') return [
      { to: '/admin', label: '📊 Dashboard' },
      { to: '/admin/events', label: '🗓 Eventos' },
      { to: '/admin/users', label: '👥 Usuários' },
      { to: '/admin/audit', label: '🔍 Auditoria' },
    ];
    if (user?.role === 'PLAYER') return [
      { to: '/player', label: '📊 Dashboard' },
      { to: '/player/decks', label: '🃏 Meus Decks' },
      { to: '/events', label: '🗓 Eventos' },
    ];
    return [
      { to: '/crowd', label: '📊 Dashboard' },
      { to: '/events', label: '🗓 Eventos Públicos' },
    ];
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', fontFamily: 'sans-serif' }}>
      <aside style={{ width: 220, background: '#1a1a2e', color: '#eee', padding: '24px 16px', display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div style={{ marginBottom: 24 }}>
          <div style={{ fontSize: 22, fontWeight: 700, color: '#e94560' }}>⚔️ TCG Manager</div>
          <div style={{ fontSize: 12, color: '#aaa', marginTop: 4 }}>{user?.name} · <span style={{ color: '#e94560' }}>{user?.role}</span></div>
        </div>
        {navLinks().map(l => (
          <Link key={l.to} to={l.to} style={{ color: '#ddd', textDecoration: 'none', padding: '8px 12px', borderRadius: 6, background: 'rgba(255,255,255,0.05)' }}>
            {l.label}
          </Link>
        ))}
        <div style={{ flex: 1 }} />
        <button onClick={handleLogout} style={{ background: '#e94560', color: '#fff', border: 'none', borderRadius: 6, padding: '10px 16px', cursor: 'pointer', fontWeight: 600 }}>
          Sair
        </button>
      </aside>
      <main style={{ flex: 1, padding: 32, background: '#f5f6fa' }}>
        <Outlet />
      </main>
    </div>
  );
}
