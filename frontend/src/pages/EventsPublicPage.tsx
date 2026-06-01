import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { Event } from '../types';

export default function EventsPublicPage() {
  const [events, setEvents] = useState<Event[]>([]);

  useEffect(() => {
    api.get<Event[]>('/api/events').then(r => setEvents(r.data)).catch(() => {});
  }, []);

  return (
    <div style={{ minHeight: '100vh', background: '#1a1a2e', padding: 40, color: '#eee' }}>
      <div style={{ maxWidth: 800, margin: '0 auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32 }}>
          <h1 style={{ color: '#e94560' }}>⚔️ Eventos TCG</h1>
          <Link to="/login" style={{ color: '#e94560' }}>Entrar →</Link>
        </div>
        {events.length === 0 ? (
          <div style={{ textAlign: 'center', color: '#aaa', padding: 40 }}>Nenhum evento cadastrado ainda.</div>
        ) : events.map(ev => (
          <div key={ev.id} style={{ background: '#16213e', borderRadius: 10, padding: '20px 24px', marginBottom: 16, borderLeft: '4px solid #e94560' }}>
            <h3 style={{ margin: '0 0 8px', color: '#fff' }}>{ev.title}</h3>
            <p style={{ margin: '0 0 8px', color: '#bbb', fontSize: 14 }}>{ev.description}</p>
            <div style={{ fontSize: 12, color: '#888' }}>
              {ev.startDate && <>📅 {new Date(ev.startDate).toLocaleDateString('pt-BR')}</>}
              {ev.endDate && <> – {new Date(ev.endDate).toLocaleDateString('pt-BR')}</>}
              &nbsp;· Criado por {ev.createdBy}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
