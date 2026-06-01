import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import { AuditLog } from '../../types';

export default function AdminAudit() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [filter, setFilter] = useState('');

  useEffect(() => { api.get<AuditLog[]>('/api/audit').then(r => setLogs(r.data)); }, []);

  const filtered = logs.filter(l =>
    l.action.toLowerCase().includes(filter.toLowerCase()) ||
    l.user.toLowerCase().includes(filter.toLowerCase())
  );

  const actionColor = (action: string) => {
    if (action.includes('FAILED') || action.includes('LOCKED')) return '#e94560';
    if (action.includes('DELETED')) return '#ff8c00';
    if (action.includes('LOGIN_SUCCESS')) return '#28a745';
    return '#333';
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h2 style={{ margin: 0 }}>Auditoria ({logs.length} registros)</h2>
        <input placeholder="Filtrar por ação ou usuário..."
          value={filter} onChange={e => setFilter(e.target.value)}
          style={{ padding: '8px 14px', borderRadius: 6, border: '1px solid #ddd', fontSize: 14, width: 260 }} />
      </div>
      <div style={{ background: '#fff', borderRadius: 10, overflow: 'hidden', boxShadow: '0 2px 8px rgba(0,0,0,0.07)' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#f5f6fa' }}>
              {['#', 'Usuário', 'Ação', 'IP', 'Data/Hora'].map(h => (
                <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontSize: 13, color: '#555', fontWeight: 600 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map(l => (
              <tr key={l.id} style={{ borderTop: '1px solid #eee' }}>
                <td style={td}>{l.id}</td>
                <td style={td}>{l.user}</td>
                <td style={{ ...td, color: actionColor(l.action), fontWeight: 600 }}>{l.action}</td>
                <td style={{ ...td, fontFamily: 'monospace', fontSize: 12 }}>{l.ipAddress}</td>
                <td style={td}>{new Date(l.timestamp).toLocaleString('pt-BR')}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && <div style={{ padding: 32, textAlign: 'center', color: '#999' }}>Nenhum registro encontrado.</div>}
      </div>
    </div>
  );
}

const td: React.CSSProperties = { padding: '10px 16px', fontSize: 13, color: '#333' };
