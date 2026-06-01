import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import { Event } from '../../types';

const empty = { title: '', description: '', startDate: '', endDate: '' };

export default function AdminEvents() {
  const [events, setEvents] = useState<Event[]>([]);
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState<number | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState('');

  const load = () => api.get<Event[]>('/api/events').then(r => setEvents(r.data));
  useEffect(() => { load(); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      if (editing) {
        await api.put(`/api/events/${editing}`, form);
      } else {
        await api.post('/api/events', form);
      }
      setForm(empty); setEditing(null); setShowForm(false);
      load();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erro ao salvar evento');
    }
  };

  const handleEdit = (ev: Event) => {
    setForm({ title: ev.title, description: ev.description, startDate: ev.startDate?.slice(0, 16) || '', endDate: ev.endDate?.slice(0, 16) || '' });
    setEditing(ev.id);
    setShowForm(true);
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Excluir este evento?')) return;
    await api.delete(`/api/events/${id}`);
    load();
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h2 style={{ margin: 0 }}>Gestão de Eventos</h2>
        <button onClick={() => { setShowForm(true); setForm(empty); setEditing(null); }} style={btnStyle}>+ Novo Evento</button>
      </div>

      {showForm && (
        <div style={cardStyle}>
          <h3 style={{ margin: '0 0 16px' }}>{editing ? 'Editar' : 'Novo'} Evento</h3>
          {error && <div style={errStyle}>{error}</div>}
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <input style={inputStyle} placeholder="Título *" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} required />
            <textarea style={{ ...inputStyle, minHeight: 80 }} placeholder="Descrição" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
            <div style={{ display: 'flex', gap: 12 }}>
              <div style={{ flex: 1 }}>
                <label style={{ fontSize: 12, color: '#666' }}>Data início</label>
                <input style={inputStyle} type="datetime-local" value={form.startDate} onChange={e => setForm({ ...form, startDate: e.target.value })} />
              </div>
              <div style={{ flex: 1 }}>
                <label style={{ fontSize: 12, color: '#666' }}>Data fim</label>
                <input style={inputStyle} type="datetime-local" value={form.endDate} onChange={e => setForm({ ...form, endDate: e.target.value })} />
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button type="submit" style={btnStyle}>Salvar</button>
              <button type="button" onClick={() => { setShowForm(false); setEditing(null); }} style={{ ...btnStyle, background: '#999' }}>Cancelar</button>
            </div>
          </form>
        </div>
      )}

      {events.map(ev => (
        <div key={ev.id} style={{ ...cardStyle, borderLeft: '4px solid #e94560' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <h3 style={{ margin: '0 0 4px' }}>{ev.title}</h3>
              <p style={{ margin: '0 0 8px', color: '#666', fontSize: 14 }}>{ev.description}</p>
              <div style={{ fontSize: 12, color: '#999' }}>
                {ev.startDate && <>📅 {new Date(ev.startDate).toLocaleString('pt-BR')}</>} · por {ev.createdBy}
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button onClick={() => handleEdit(ev)} style={{ ...btnStyle, background: '#0f3460', padding: '6px 14px', fontSize: 13 }}>Editar</button>
              <button onClick={() => handleDelete(ev.id)} style={{ ...btnStyle, background: '#e94560', padding: '6px 14px', fontSize: 13 }}>Excluir</button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

const btnStyle: React.CSSProperties = { background: '#e94560', color: '#fff', border: 'none', borderRadius: 6, padding: '10px 20px', cursor: 'pointer', fontWeight: 600 };
const cardStyle: React.CSSProperties = { background: '#fff', borderRadius: 10, padding: 24, marginBottom: 16, boxShadow: '0 2px 8px rgba(0,0,0,0.07)' };
const inputStyle: React.CSSProperties = { padding: '10px 12px', borderRadius: 6, border: '1px solid #ddd', fontSize: 14, width: '100%', boxSizing: 'border-box' };
const errStyle: React.CSSProperties = { background: '#fff0f0', color: '#c00', border: '1px solid #fcc', borderRadius: 6, padding: '8px 12px', marginBottom: 12, fontSize: 14 };
