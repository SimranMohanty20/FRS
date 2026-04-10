import React, { useEffect, useState } from 'react';
import { api } from '../api';
import { useToast } from '../ToastContext';

const GOALS = ['general','weight_loss','muscle_gain','endurance','flexibility','sports'];
const GOAL_LABELS = {
  general:'⭐ General Fitness', weight_loss:'⚖️ Weight Loss',
  muscle_gain:'💪 Muscle Gain', endurance:'🏃 Endurance',
  flexibility:'🧘 Flexibility', sports:'⚽ Sports Performance',
};

function bmiCategory(bmi) {
  if (!bmi) return null;
  const b = parseFloat(bmi);
  if (b < 18.5) return { label: 'Underweight', color: '#2563EB' };
  if (b < 25)   return { label: 'Normal',      color: '#059669' };
  if (b < 30)   return { label: 'Overweight',  color: '#D97706' };
  return             { label: 'Obese',         color: '#DC2626' };
}

function UserModal({ onClose, onSaved, user }) {
  const toast = useToast();
  const [form, setForm] = useState(user || { name:'', age:'', weight:'', height:'', goal:'general' });
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const save = async () => {
    if (!form.name.trim()) return toast('Name required', 'error');
    try {
      if (user) { await api.updateUser(user.id, form); toast('Profile updated! ✅'); }
      else       { await api.createUser(form); toast('Profile created! 👤'); }
      onSaved();
    } catch { toast('Error saving profile', 'error'); }
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <span className="modal-title">{user ? '✏️ Edit Profile' : '👤 New Profile'}</span>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          <div className="form-group">
            <label className="form-label">Full Name *</label>
            <input className="form-control" placeholder="Your name"
              value={form.name} onChange={e => set('name', e.target.value)} />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Age</label>
              <input type="number" className="form-control" placeholder="25"
                value={form.age} onChange={e => set('age', e.target.value)} min="5" max="120" />
            </div>
            <div className="form-group">
              <label className="form-label">Fitness Goal</label>
              <select className="form-control" value={form.goal} onChange={e => set('goal', e.target.value)}>
                {GOALS.map(g => <option key={g} value={g}>{GOAL_LABELS[g]}</option>)}
              </select>
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Weight (kg)</label>
              <input type="number" className="form-control" placeholder="70" step="0.1"
                value={form.weight} onChange={e => set('weight', e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Height (cm)</label>
              <input type="number" className="form-control" placeholder="175"
                value={form.height} onChange={e => set('height', e.target.value)} />
            </div>
          </div>
          <div style={{ display:'flex', gap:10, justifyContent:'flex-end', marginTop:4 }}>
            <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
            <button className="btn btn-primary" onClick={save}>💾 Save Profile</button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Users({ userId, setUserId, onUsersChanged }) {
  const toast = useToast();
  const [users, setUsers] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);

  const load = () => { api.getUsers().then(setUsers); };
  useEffect(() => { load(); return undefined; }, []);

  const del = async (u) => {
    if (!window.confirm(`Delete "${u.name}" and all their data?`)) return;
    try {
      await api.deleteUser(u.id);
      if (Number(userId) === u.id) setUserId(null);
      toast('Profile deleted!');
      load(); if (onUsersChanged) onUsersChanged();
    } catch { toast('Error', 'error'); }
  };

  const calcBmi = (u) => {
    if (!u.weight || !u.height) return null;
    return (u.weight / ((u.height / 100) ** 2)).toFixed(1);
  };

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left">
          <div className="page-title">Profiles</div>
          <div className="page-sub">Manage user accounts</div>
        </div>
        <button className="btn btn-primary" onClick={() => { setEditing(null); setShowModal(true); }}>+ New Profile</button>
      </div>

      {users.length === 0
        ? <div className="empty"><span className="empty-icon">👤</span><h3>No profiles yet</h3><p>Create a profile to start tracking your fitness journey.</p></div>
        : (
          <div className="profile-grid">
            {users.map(u => {
              const bmi = calcBmi(u);
              const bmiCat = bmiCategory(bmi);
              const isActive = Number(userId) === u.id;
              return (
                <div key={u.id} className={`profile-card ${isActive ? 'active-card' : ''}`}>
                  {isActive && <div className="active-badge">● Active</div>}
                  <div className="profile-avatar">👤</div>
                  <div className="profile-name">{u.name}</div>
                  <div className="profile-goal-tag">{GOAL_LABELS[u.goal] || u.goal}</div>
                  <div className="profile-stats">
                    {u.age    && <span className="profile-stat">🎂 {u.age} yrs</span>}
                    {u.weight && <span className="profile-stat">⚖️ {u.weight} kg</span>}
                    {u.height && <span className="profile-stat">📏 {u.height} cm</span>}
                  </div>
                  {bmi && bmiCat && (
                    <div className="bmi-pill" style={{ background: bmiCat.color + '18', color: bmiCat.color, marginBottom: 4 }}>
                      BMI {bmi} — {bmiCat.label}
                    </div>
                  )}
                  <div className="profile-actions">
                    <button className="btn btn-primary btn-sm" style={{ flex:1 }} onClick={() => { setUserId(u.id); if (onUsersChanged) onUsersChanged(); }}>
                      {isActive ? '✓ Selected' : 'Select'}
                    </button>
                    <button className="btn btn-ghost btn-sm btn-icon" onClick={() => { setEditing(u); setShowModal(true); }}>✏️</button>
                    <button className="btn btn-ghost btn-sm btn-icon" onClick={() => del(u)}>🗑️</button>
                  </div>
                </div>
              );
            })}
          </div>
        )
      }

      {showModal && (
        <UserModal user={editing}
          onClose={() => setShowModal(false)}
          onSaved={() => { setShowModal(false); load(); if (onUsersChanged) onUsersChanged(); }} />
      )}
    </div>
  );
}
