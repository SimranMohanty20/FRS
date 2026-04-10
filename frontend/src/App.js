import React, { useEffect, useState } from 'react';
import './index.css';
import { ToastProvider } from './ToastContext';
import { api } from './api';
import Dashboard from './pages/Dashboard';
import Workouts from './pages/Workouts';
import Activities from './pages/Activities';
import Goals from './pages/Goals';
import Progress from './pages/Progress';
import Users from './pages/Users';

const NAV = [
  { id: 'dashboard', icon: '🏠', label: 'Dashboard' },
  { id: 'workouts',  icon: '🏋️', label: 'Workouts' },
  { id: 'progress',  icon: '📈', label: 'Progress' },
  { id: 'goals',     icon: '🎯', label: 'Goals' },
  { id: 'activities',icon: '📚', label: 'Activity Library' },
  { id: 'users',     icon: '👤', label: 'Profiles' },
];

function Sidebar({ page, setPage, users, userId, onUserChange }) {
  return (
    <div className="sidebar">
      <div className="sidebar-logo">
        <div className="logo-icon">💪</div>
        <div className="logo-text">
          <h1>FRS</h1>
          <span>Fitness Record System</span>
        </div>
      </div>

      <nav className="sidebar-nav">
        <div className="nav-label">Menu</div>
        {NAV.map(n => (
          <button key={n.id} className={`nav-item ${page === n.id ? 'active' : ''}`} onClick={() => setPage(n.id)}>
            <span className="nav-icon">{n.icon}</span>
            {n.label}
          </button>
        ))}
      </nav>

      <div className="sidebar-bottom">
        <div className="profile-selector">
          <label>Active Profile</label>
          <select
            value={userId !== null && userId !== undefined ? String(userId) : ''}
            onChange={e => onUserChange(e.target.value ? Number(e.target.value) : null)}
          >
            <option value="">— Select Profile —</option>
            {users.map(u => <option key={u.id} value={String(u.id)}>{u.name}</option>)}
          </select>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [page, setPage] = useState('dashboard');
  const [users, setUsers] = useState([]);
  const [userId, setUserIdState] = useState(null);

  const setUserId = (id) => {
    const parsed = id !== null && id !== undefined ? Number(id) : null;
    setUserIdState(parsed);
    if (parsed) localStorage.setItem('frs_user', String(parsed));
    else localStorage.removeItem('frs_user');
  };

  const loadUsers = () => {
    api.getUsers().then(list => {
      setUsers(list);
      const saved = localStorage.getItem('frs_user');
      if (saved) {
        const savedId = Number(saved);
        if (list.find(u => u.id === savedId)) setUserIdState(savedId);
        else localStorage.removeItem('frs_user');
      }
    });
  };

  useEffect(() => { loadUsers(); return undefined; }, []);

  const renderPage = () => {
    switch (page) {
      case 'dashboard':  return <Dashboard userId={userId} />;
      case 'workouts':   return <Workouts userId={userId} />;
      case 'progress':   return <Progress userId={userId} />;
      case 'goals':      return <Goals userId={userId} />;
      case 'activities': return <Activities />;
      case 'users':      return <Users userId={userId} setUserId={setUserId} onUsersChanged={loadUsers} />;
      default:           return <Dashboard userId={userId} />;
    }
  };

  return (
    <ToastProvider>
      <div className="app">
        <Sidebar page={page} setPage={setPage} users={users} userId={userId}
          onUserChange={id => { setUserId(id); }} />
        <main className="main">{renderPage()}</main>
      </div>
    </ToastProvider>
  );
}
