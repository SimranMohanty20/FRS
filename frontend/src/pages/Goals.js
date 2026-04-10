import React, { useEffect, useState } from 'react';
import { api } from '../api';
import { useToast } from '../ToastContext';

function GoalModal({ userId, onClose, onSaved, goal }) {
  const toast = useToast();
  const [form, setForm] = useState(goal || { title: '', target_value: '', unit: '', deadline: '', current_value: 0, achieved: false });
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const save = async () => {
    if (!form.title.trim()) return toast('Title required', 'error');
    try {
      if (goal) { await api.updateGoal(goal.id, { ...form, user_id: userId }); toast('Goal updated! ✅'); }
      else       { await api.addGoal({ ...form, user_id: userId }); toast('Goal added! 🎯'); }
      onSaved();
    } catch { toast('Error saving goal', 'error'); }
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <span className="modal-title">{goal ? '✏️ Edit Goal' : '🎯 New Goal'}</span>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          <div className="form-group">
            <label className="form-label">Goal *</label>
            <input className="form-control" placeholder="e.g. Run 5km, Lose 5kg, 30 workout days…"
              value={form.title} onChange={e => set('title', e.target.value)} />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Target Value</label>
              <input type="number" className="form-control" placeholder="e.g. 5"
                value={form.target_value} onChange={e => set('target_value', e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Unit</label>
              <input className="form-control" placeholder="km, kg, days…"
                value={form.unit} onChange={e => set('unit', e.target.value)} />
            </div>
          </div>
          {goal && (
            <div className="form-group">
              <label className="form-label">Current Progress</label>
              <input type="number" className="form-control"
                value={form.current_value || 0} onChange={e => set('current_value', Number(e.target.value))} />
            </div>
          )}
          <div className="form-group">
            <label className="form-label">Deadline</label>
            <input type="date" className="form-control"
              value={form.deadline || ''} onChange={e => set('deadline', e.target.value)} />
          </div>
          {goal && (
            <div className="form-group">
              <label style={{ display:'flex', alignItems:'center', gap:9, cursor:'pointer', fontSize:14, fontWeight:500 }}>
                <input type="checkbox" style={{ width:16, height:16 }}
                  checked={!!form.achieved} onChange={e => set('achieved', e.target.checked)} />
                Mark as achieved ✅
              </label>
            </div>
          )}
          <div style={{ display:'flex', gap:10, justifyContent:'flex-end', marginTop:4 }}>
            <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
            <button className="btn btn-primary" onClick={save}>💾 Save Goal</button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Goals({ userId }) {
  const toast = useToast();
  const [goals, setGoals] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);

  const load = () => { if (userId) api.getGoals(userId).then(setGoals); };
  useEffect(() => { load(); return undefined; }, [userId]);

  const del = async (id) => {
    if (!window.confirm('Delete this goal?')) return;
    try { await api.deleteGoal(id); toast('Deleted!'); load(); } catch { toast('Error', 'error'); }
  };

  const pct = (g) => g.target_value > 0 ? Math.min(100, Math.round((g.current_value / g.target_value) * 100)) : 0;

  if (!userId) return (
    <div>
      <div className="page-header"><div className="page-header-left"><div className="page-title">Goals</div></div></div>
      <div className="no-user-banner">⚠️ Select or create a user profile first.</div>
    </div>
  );

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left">
          <div className="page-title">Goals</div>
          <div className="page-sub">Set targets and track your progress</div>
        </div>
        <button className="btn btn-primary" onClick={() => { setEditing(null); setShowModal(true); }}>+ New Goal</button>
      </div>

      {goals.length === 0
        ? <div className="empty"><span className="empty-icon">🎯</span><h3>No goals yet</h3><p>Define a goal to stay focused and motivated.</p></div>
        : (
          <div className="goals-list">
            {goals.map(g => (
              <div key={g.id} className={`goal-card ${g.achieved ? 'achieved' : ''}`}>
                <div className="goal-header">
                  <div>
                    <div className="goal-title">{g.achieved ? '✅ ' : '🎯 '}{g.title}</div>
                    <div className="goal-meta">
                      {g.target_value > 0 && `${g.current_value || 0} / ${g.target_value} ${g.unit}`}
                      {g.deadline && ` · Deadline: ${new Date(g.deadline).toLocaleDateString('en', { month:'short', day:'numeric', year:'numeric' })}`}
                    </div>
                  </div>
                  <div className="goal-actions">
                    <button className="btn btn-ghost btn-icon btn-sm" onClick={() => { setEditing(g); setShowModal(true); }}>✏️</button>
                    <button className="btn btn-ghost btn-icon btn-sm" onClick={() => del(g.id)}>🗑️</button>
                  </div>
                </div>
                {g.target_value > 0 && (
                  <>
                    <div className="progress-label"><span>Progress</span><span>{pct(g)}%</span></div>
                    <div className="progress-bar">
                      <div className="progress-fill" style={{ width:`${pct(g)}%`, background: g.achieved ? '#10B981' : 'linear-gradient(90deg,#7C3AED,#A855F7)' }} />
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        )
      }

      {showModal && (
        <GoalModal userId={userId} goal={editing}
          onClose={() => setShowModal(false)}
          onSaved={() => { setShowModal(false); load(); }} />
      )}
    </div>
  );
}
