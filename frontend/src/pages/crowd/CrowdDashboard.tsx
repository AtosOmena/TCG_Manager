import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { Event } from '../../types';

export default function CrowdDashboard() {
  const { user } = useAuth();
  const [events, setEvents] = useState<Event[]>([]);

  useEffect(() => {
    api.get<Event[]>('/api/events').then(r => setEvents(r.data)).catch(() => {});
  }, []);

  return (
    <div>
      <h2>Olá, {user?.name}! 👀</h2>
      <p style={{ color: '#666', marginBottom: 24 }}>Você é um espectador. Acompanhe os eventos TCG abaixo.</p>

      <h3>Próximos Eventos</h3>
      {events.length === 0 ? (
        <div style={{ color: '#999', padding: 24, textAlign: 'center' }}>Nenhum evento disponível.</div>
      ) : events.map(ev => (
        <div key={ev.id} style={{ background: '#fff', borderRadius: 10, padding: '20px 24px', marginBottom: 12, borderLeft: '4px solid #533483', boxShadow: '0 2px 8px rgba(0,0,0,0.07)' }}>
          <h4 style={{ margin: '0 0 6px' }}>{ev.title}</h4>
          <p style={{ margin: '0 0 8px', color: '#666', fontSize: 14 }}>{ev.description}</p>
          <div style={{ fontSize: 12, color: '#999' }}>
            {ev.startDate && <>📅 {new Date(ev.startDate).toLocaleString('pt-BR')}</>}
          </div>
        </div>
      ))}

      <Link to="/events" style={{ color: '#533483', fontSize: 14 }}>Ver todos os eventos públicos →</Link>
    </div>
  );
}
