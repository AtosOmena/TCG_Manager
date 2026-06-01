import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function PlayerDashboard() {
  const { user } = useAuth();
  return (
    <div>
      <h2>Bem-vindo, {user?.name}! 🃏</h2>
      <p style={{ color: '#666' }}>Você está logado como <strong>PLAYER</strong>. Gerencie seus decks e participe de eventos.</p>
      <div style={{ display: 'flex', gap: 16, marginTop: 24, flexWrap: 'wrap' }}>
        <Link to="/player/decks" style={cardLink('#e94560')}>
          <div style={{ fontSize: 40 }}>🃏</div>
          <div style={{ fontWeight: 700, marginTop: 8 }}>Meus Decks</div>
        </Link>
        <Link to="/events" style={cardLink('#0f3460')}>
          <div style={{ fontSize: 40 }}>🗓</div>
          <div style={{ fontWeight: 700, marginTop: 8 }}>Ver Eventos</div>
        </Link>
      </div>
    </div>
  );
}

function cardLink(color: string): React.CSSProperties {
  return { background: '#fff', borderRadius: 10, padding: '24px 32px', textDecoration: 'none', color: '#333', boxShadow: '0 2px 8px rgba(0,0,0,0.08)', borderTop: `4px solid ${color}`, textAlign: 'center', minWidth: 140 };
}
