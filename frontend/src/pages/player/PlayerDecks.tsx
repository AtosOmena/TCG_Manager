import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import { Deck } from '../../types';

const empty = { name: '', description: '' };

export default function PlayerDecks() {
  const [decks, setDecks] = useState<Deck[]>([]);
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState<number | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState('');

  const load = () => api.get<Deck[]>('/api/decks').then(r => setDecks(r.data));
  useEffect(() => { load(); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      if (editing) {
        await api.put(`/api/decks/${editing}`, form);
      } else {
        await api.post('/api/decks', form);
      }
      setForm(empty); setEditing(null); setShowForm(false);
      load();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erro ao salvar deck');
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Excluir este deck?')) return;
    await api.delete(`/api/decks/${id}`);
    load();
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h2 style={{ margin: 0 }}>Meus Decks ({decks.length})</h2>
        <button onClick={() => { setShowForm(true); setForm(empty); setEditing(null); }} style={btnStyle}>+ Novo Deck</button>
      </div>

      {showForm && (
        <div style={cardStyle}>
          <h3 style={{ margin: '0 0 16px' }}>{editing ? 'Editar' : 'Novo'} Deck</h3>
          {error && <div style={errStyle}>{error}</div>}
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <input style={inputStyle} placeholder="Nome do deck *" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
            <textarea style={{ ...inputStyle, minHeight: 70 }} placeholder="Descrição (estratégia, cards incluídos...)" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
            <div style={{ display: 'flex', gap: 8 }}>
              <button type="submit" style={btnStyle}>Salvar</button>
              <button type="button" onClick={() => { setShowForm(false); setEditing(null); }} style={{ ...btnStyle, background: '#999' }}>Cancelar</button>
            </div>
          </form>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 16 }}>
        {decks.map(d => (
          <div key={d.id} style={cardStyle}>
            <div style={{ fontSize: 32, marginBottom: 8 }}>🃏</div>
            <h3 style={{ margin: '0 0 4px' }}>{d.name}</h3>
            <p style={{ margin: '0 0 12px', color: '#666', fontSize: 14, minHeight: 40 }}>{d.description}</p>
            <div style={{ fontSize: 11, color: '#999', fontFamily: 'monospace', marginBottom: 12, wordBreak: 'break-all' }}>
              Hash: {d.deckHash?.slice(0, 16)}...
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button onClick={() => { setForm({ name: d.name, description: d.description }); setEditing(d.id); setShowForm(true); }}
                style={{ ...btnStyle, background: '#0f3460', padding: '6px 14px', fontSize: 13 }}>Editar</button>
              <button onClick={() => handleDelete(d.id)} style={{ ...btnStyle, background: '#e94560', padding: '6px 14px', fontSize: 13 }}>Excluir</button>
            </div>
          </div>
        ))}
      </div>

      {decks.length === 0 && !showForm && (
        <div style={{ textAlign: 'center', color: '#999', padding: 40 }}>Nenhum deck criado ainda. Crie seu primeiro deck!</div>
      )}
    </div>
  );
}

const btnStyle: React.CSSProperties = { background: '#e94560', color: '#fff', border: 'none', borderRadius: 6, padding: '10px 20px', cursor: 'pointer', fontWeight: 600 };
const cardStyle: React.CSSProperties = { background: '#fff', borderRadius: 10, padding: 24, boxShadow: '0 2px 8px rgba(0,0,0,0.07)' };
const inputStyle: React.CSSProperties = { padding: '10px 12px', borderRadius: 6, border: '1px solid #ddd', fontSize: 14, width: '100%', boxSizing: 'border-box' };
const errStyle: React.CSSProperties = { background: '#fff0f0', color: '#c00', border: '1px solid #fcc', borderRadius: 6, padding: '8px 12px', marginBottom: 12, fontSize: 14 };
