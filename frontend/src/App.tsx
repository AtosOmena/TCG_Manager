import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import EventsPublicPage from './pages/EventsPublicPage';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminEvents from './pages/admin/AdminEvents';
import AdminUsers from './pages/admin/AdminUsers';
import AdminAudit from './pages/admin/AdminAudit';
import PlayerDashboard from './pages/player/PlayerDashboard';
import PlayerDecks from './pages/player/PlayerDecks';
import CrowdDashboard from './pages/crowd/CrowdDashboard';
import Layout from './components/Layout';

function PrivateRoute({ children, roles }: { children: React.ReactNode; roles?: string[] }) {
  const { user, isAuthenticated } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" />;
  if (roles && user && !roles.includes(user.role)) return <Navigate to="/unauthorized" />;
  return <>{children}</>;
}

function RoleRedirect() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" />;
  if (user.role === 'ADMIN') return <Navigate to="/admin" />;
  if (user.role === 'PLAYER') return <Navigate to="/player" />;
  return <Navigate to="/crowd" />;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/events" element={<EventsPublicPage />} />
          <Route path="/unauthorized" element={<div style={{padding:40,textAlign:'center'}}><h2>403 – Acesso negado</h2></div>} />

          <Route path="/admin" element={<PrivateRoute roles={['ADMIN']}><Layout /></PrivateRoute>}>
            <Route index element={<AdminDashboard />} />
            <Route path="events" element={<AdminEvents />} />
            <Route path="users" element={<AdminUsers />} />
            <Route path="audit" element={<AdminAudit />} />
          </Route>

          <Route path="/player" element={<PrivateRoute roles={['PLAYER']}><Layout /></PrivateRoute>}>
            <Route index element={<PlayerDashboard />} />
            <Route path="decks" element={<PlayerDecks />} />
          </Route>

          <Route path="/crowd" element={<PrivateRoute roles={['CROWD']}><Layout /></PrivateRoute>}>
            <Route index element={<CrowdDashboard />} />
          </Route>

          <Route path="/" element={<RoleRedirect />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
