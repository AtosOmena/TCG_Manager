import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import { User } from '../../types';

export default function AdminUsers() {
  const [users, setUsers] = useState<(User & { locked: boolean })[]>([]);

  const load = () => api.get('/api/users').then(r => setUsers(r.data));
  useEffect(() => { load(); }, []);

  const changeRole = async (id: number, role: string) => {
    await api.put(`/api/users/${id}/role`, { role });
    load();
  };

  const roleBadge = (role: string) => {
    const colors: Record<string, string> = { ADMIN: '#e94560', PLAYER: '#0f3460', CROWD: '#533483' };
    return (
      <span style={{ background: colors[role] || '#888', color: '#fff', borderRadius: 12, padding: '2px 10px', fontSize: 12, fontWeight: 700 }}>
        {role}
      </span>
    );
  };

  return (
    <div>
      <h2 style={{ margin: '0 0 24px' }}>Usuários ({users.length})</h2>
      <div style={{ background: '#fff', borderRadius: 10, overflow: 'hidden', boxShadow: '0 2px 8px rgba(0,0,0,0.07)' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#f5f6fa' }}>
              {['ID', 'Nome', 'Email', 'Role', 'Status', 'Criado em', 'Ações'].map(h => (
                <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontSize: 13, color: '#555', fontWeight: 600 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {users.map(u => (
              <tr key={u.id} style={{ borderTop: '1px solid #eee' }}>
                <td style={td}>{u.id}</td>
                <td style={td}>{u.name}</td>
                <td style={td}>{u.email}</td>
                <td style={td}>{roleBadge(u.role)}</td>
                <td style={td}>
                  {u.locked ? <span style={{ color: '#e94560', fontSize: 12 }}>🔒 Bloqueado</span> : <span style={{ color: '#28a745', fontSize: 12 }}>✓ Ativo</span>}
                </td>
                <td style={td}>{u.createdAt ? new Date(u.createdAt).toLocaleDateString('pt-BR') : '-'}</td>
                <td style={td}>
                  <select value={u.role} onChange={e => changeRole(u.id, e.target.value)}
                    style={{ padding: '4px 8px', borderRadius: 4, border: '1px solid #ddd', fontSize: 13 }}>
                    <option value="ADMIN">ADMIN</option>
                    <option value="PLAYER">PLAYER</option>
                    <option value="CROWD">CROWD</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const td: React.CSSProperties = { padding: '12px 16px', fontSize: 14, color: '#333' };
