import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { AuthResponse } from '../../types';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data } = await api.post<AuthResponse>('/api/auth/login', form);
      login(data);
      navigate('/');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erro ao fazer login');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <h1 style={styles.title}>⚔️ TCG Manager</h1>
        <h2 style={styles.subtitle}>Entrar</h2>
        {error && <div style={styles.error}>{error}</div>}
        <form onSubmit={handleSubmit} style={styles.form}>
          <label style={styles.label}>Email</label>
          <input style={styles.input} type="email" value={form.email}
            onChange={e => setForm({ ...form, email: e.target.value })} required />
          <label style={styles.label}>Senha</label>
          <input style={styles.input} type="password" value={form.password}
            onChange={e => setForm({ ...form, password: e.target.value })} required />
          <button style={styles.button} type="submit" disabled={loading}>
            {loading ? 'Entrando...' : 'Entrar'}
          </button>
        </form>
        <p style={{ textAlign: 'center', marginTop: 16, fontSize: 14 }}>
          Não tem conta? <Link to="/register">Cadastrar</Link>
        </p>
        <div style={styles.hint}>
          <b>Demo:</b> admin@tcg.com / Admin123! &nbsp;|&nbsp; crowd@tcg.com / Crowd123!
        </div>
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  page: { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#1a1a2e' },
  card: { background: '#fff', borderRadius: 12, padding: '40px 36px', width: 360, boxShadow: '0 8px 32px rgba(0,0,0,0.3)' },
  title: { textAlign: 'center', color: '#e94560', margin: '0 0 4px' },
  subtitle: { textAlign: 'center', color: '#333', margin: '0 0 24px', fontWeight: 400, fontSize: 18 },
  form: { display: 'flex', flexDirection: 'column', gap: 12 },
  label: { fontSize: 13, fontWeight: 600, color: '#555' },
  input: { padding: '10px 12px', borderRadius: 6, border: '1px solid #ddd', fontSize: 14 },
  button: { marginTop: 8, padding: '12px', background: '#e94560', color: '#fff', border: 'none', borderRadius: 6, fontWeight: 700, fontSize: 15, cursor: 'pointer' },
  error: { background: '#fff0f0', color: '#c00', border: '1px solid #fcc', borderRadius: 6, padding: '8px 12px', marginBottom: 12, fontSize: 14 },
  hint: { marginTop: 16, fontSize: 12, color: '#888', textAlign: 'center', background: '#f5f5f5', borderRadius: 6, padding: '8px 12px' },
};
