import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';

export default function AdminDashboard() {
  const [stats, setStats] = useState({ events: 0, users: 0, logs: 0 });

  useEffect(() => {
    Promise.all([
      api.get('/api/events'),
      api.get('/api/users'),
      api.get('/api/audit'),
    ]).then(([ev, us, au]) => {
      setStats({ events: ev.data.length, users: us.data.length, logs: au.data.length });
    }).catch(() => {});
  }, []);

  const cards = [
    { label: 'Eventos', value: stats.events, icon: '🗓', link: '/admin/events', color: '#e94560' },
    { label: 'Usuários', value: stats.users, icon: '👥', link: '/admin/users', color: '#0f3460' },
    { label: 'Logs de Auditoria', value: stats.logs, icon: '🔍', link: '/admin/audit', color: '#533483' },
  ];

  return (
    <div>
      <h2 style={{ margin: '0 0 24px' }}>Dashboard Admin</h2>
      <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap' }}>
        {cards.map(c => (
          <Link key={c.label} to={c.link} style={{ textDecoration: 'none' }}>
            <div style={{ background: '#fff', borderRadius: 10, padding: '24px 32px', minWidth: 180, boxShadow: '0 2px 8px rgba(0,0,0,0.1)', borderTop: `4px solid ${c.color}` }}>
              <div style={{ fontSize: 32 }}>{c.icon}</div>
              <div style={{ fontSize: 36, fontWeight: 700, color: c.color }}>{c.value}</div>
              <div style={{ color: '#666', fontSize: 14 }}>{c.label}</div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
