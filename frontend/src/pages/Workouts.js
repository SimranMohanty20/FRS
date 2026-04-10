import React, { useEffect, useState } from 'react';
import { api } from '../api';
import { useToast } from '../ToastContext';

const CAT_EMOJI  = { Cardio:'🏃', Strength:'💪', Calisthenics:'🤸', Yoga:'🧘', Sports:'⚽' };
const CAT_COLOR  = { Cardio:'#DBEAFE', Strength:'#FCE7F3', Calisthenics:'#FEF3C7', Yoga:'#D1FAE5', Sports:'#EDE9FE' };

// which extra fields make sense per category
const CAT_FIELDS = {
  Cardio:       { sets: false, reps: false, weight: false },
  Yoga:         { sets: false, reps: false, weight: false },
  Sports:       { sets: false, reps: false, weight: false },
  Strength:     { sets: true,  reps: true,  weight: true  },
  Calisthenics: { sets: true,  reps: true,  weight: false },
};

function WorkoutModal({ userId, onClose, onSaved, workout }) {
  const toast = useToast();
  const [activities, setActivities] = useState([]);
  const [selCategory, setSelCategory] = useState('');
  const [form, setForm] = useState(workout
    ? { activity_id: workout.activity_id, duration_min: workout.duration_min,
        sets: workout.sets || '', reps: workout.reps || '',
        weight_used: workout.weight_used || '', notes: workout.notes || '',
        workout_date: workout.workout_date }
    : { activity_id: '', duration_min: '', sets: '', reps: '',
        weight_used: '', notes: '', workout_date: new Date().toISOString().split('T')[0] }
  );

  useEffect(() => { api.getActivities().then(setActivities); return undefined; }, []);

  // derive the selected activity's category
  useEffect(() => {
    if (form.activity_id && activities.length) {
      const act = activities.find(a => a.id === Number(form.activity_id));
      setSelCategory(act ? act.category : '');
    } else {
      setSelCategory('');
    }
  }, [form.activity_id, activities]);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const fields = CAT_FIELDS[selCategory] || { sets: true, reps: true, weight: true };

  const byCategory = activities.reduce((acc, a) => {
    (acc[a.category] = acc[a.category] || []).push(a);
    return acc;
  }, {});

  const save = async () => {
    if (!form.activity_id || !form.duration_min || !form.workout_date)
      return toast('Please fill Activity, Date and Duration', 'error');
    try {
      const payload = { ...form, user_id: userId };
      if (!fields.sets)   { payload.sets = null; }
      if (!fields.reps)   { payload.reps = null; }
      if (!fields.weight) { payload.weight_used = null; }
      if (workout) { await api.updateWorkout(workout.id, payload); toast('Workout updated! ✅'); }
      else         { await api.addWorkout(payload); toast('Workout logged! 🔥'); }
      onSaved();
    } catch { toast('Failed to save workout', 'error'); }
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <span className="modal-title">{workout ? '✏️ Edit Workout' : '+ Log Workout'}</span>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">

          {/* Category quick-filter */}
          <div className="form-group">
            <label className="form-label">Category</label>
            <div className="activity-type-tabs">
              {Object.keys(CAT_EMOJI).map(cat => (
                <button
                  key={cat}
                  type="button"
                  className={`activity-type-tab ${selCategory === cat ? 'active' : ''}`}
                  onClick={() => {
                    setSelCategory(cat);
                    set('activity_id', ''); // reset selection when switching category
                  }}
                >
                  {CAT_EMOJI[cat]} {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Activity *</label>
            <select className="form-control" value={form.activity_id} onChange={e => set('activity_id', e.target.value)}>
              <option value="">Select an activity…</option>
              {(selCategory ? (byCategory[selCategory] || []) : activities).map(a => (
                <option key={a.id} value={a.id}>{a.name}</option>
              ))}
            </select>
            {!selCategory && <div className="form-hint">Pick a category above to filter activities</div>}
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Date *</label>
              <input type="date" className="form-control" value={form.workout_date}
                onChange={e => set('workout_date', e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Duration (min) *</label>
              <input type="number" className="form-control" placeholder="e.g. 30" min="1"
                value={form.duration_min} onChange={e => set('duration_min', e.target.value)} />
            </div>
          </div>

          {/* Only show sets/reps/weight when relevant */}
          {(fields.sets || fields.reps || fields.weight) && (
            <div className={fields.weight ? 'form-row-3' : 'form-row'}>
              {fields.sets && (
                <div className="form-group">
                  <label className="form-label">Sets</label>
                  <input type="number" className="form-control" placeholder="3" min="1"
                    value={form.sets} onChange={e => set('sets', e.target.value)} />
                </div>
              )}
              {fields.reps && (
                <div className="form-group">
                  <label className="form-label">Reps</label>
                  <input type="number" className="form-control" placeholder="10" min="1"
                    value={form.reps} onChange={e => set('reps', e.target.value)} />
                </div>
              )}
              {fields.weight && (
                <div className="form-group">
                  <label className="form-label">Weight (kg)</label>
                  <input type="number" className="form-control" placeholder="50" min="0" step="0.5"
                    value={form.weight_used} onChange={e => set('weight_used', e.target.value)} />
                </div>
              )}
            </div>
          )}

          <div className="form-group">
            <label className="form-label">Notes</label>
            <textarea className="form-control" rows={2}
              placeholder={selCategory === 'Sports' ? 'How was the game?' : selCategory === 'Yoga' ? 'How did your practice feel?' : selCategory === 'Cardio' ? 'Pace, route, how you felt…' : 'Any notes about this session…'}
              value={form.notes} onChange={e => set('notes', e.target.value)} />
          </div>

          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 4 }}>
            <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
            <button className="btn btn-primary" onClick={save}>
              {workout ? '💾 Update' : '🔥 Log Workout'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Workouts({ userId }) {
  const toast = useToast();
  const [workouts, setWorkouts] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [filter, setFilter] = useState({ from: '', to: '' });
  const [loading, setLoading] = useState(false);

  const load = () => {
    if (!userId) return;
    setLoading(true);
    const params = { user_id: userId };
    if (filter.from) params.from = filter.from;
    if (filter.to)   params.to   = filter.to;
    api.getWorkouts(params).then(setWorkouts).finally(() => setLoading(false));
  };
  useEffect(() => { load(); return undefined; }, [userId, filter]);

  const del = async (id) => {
    if (!window.confirm('Delete this workout?')) return;
    try { await api.deleteWorkout(id); toast('Deleted!'); load(); } catch { toast('Error', 'error'); }
  };

  if (!userId) return (
    <div>
      <div className="page-header"><div className="page-header-left"><div className="page-title">Workouts</div></div></div>
      <div className="no-user-banner">⚠️ Select or create a user profile first.</div>
    </div>
  );

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left">
          <div className="page-title">Workouts</div>
          <div className="page-sub">Log and track every session</div>
        </div>
        <button className="btn btn-primary" onClick={() => { setEditing(null); setShowModal(true); }}>
          + Log Workout
        </button>
      </div>

      <div className="filters-bar">
        <div className="form-group" style={{ flex: 1, minWidth: 140 }}>
          <label className="form-label">From</label>
          <input type="date" className="form-control" value={filter.from}
            onChange={e => setFilter(f => ({ ...f, from: e.target.value }))} />
        </div>
        <div className="form-group" style={{ flex: 1, minWidth: 140 }}>
          <label className="form-label">To</label>
          <input type="date" className="form-control" value={filter.to}
            onChange={e => setFilter(f => ({ ...f, to: e.target.value }))} />
        </div>
        {(filter.from || filter.to) && (
          <button className="btn btn-ghost btn-sm" style={{ alignSelf: 'flex-end' }}
            onClick={() => setFilter({ from: '', to: '' })}>Clear</button>
        )}
      </div>

      {loading
        ? <div style={{ textAlign:'center', padding:48, color:'var(--text-muted)' }}>Loading…</div>
        : workouts.length === 0
          ? <div className="empty"><span className="empty-icon">🏋️</span><h3>No workouts yet</h3><p>Hit "+ Log Workout" to record your first session!</p></div>
          : (
            <div className="workout-list">
              {workouts.map(w => (
                <div className="workout-item" key={w.id}>
                  <div className={`workout-cat-icon ${w.category}`}>{CAT_EMOJI[w.category] || '🏋️'}</div>
                  <div className="workout-info">
                    <div className="workout-name">{w.activity_name}</div>
                    <div className="workout-meta">
                      <span className="workout-meta-item">⏱ {w.duration_min} min</span>
                      <span className="workout-meta-item">🔥 {w.calories_burned} cal</span>
                      {w.sets  && <span className="workout-meta-item">📦 {w.sets} sets</span>}
                      {w.reps  && <span className="workout-meta-item">🔁 {w.reps} reps</span>}
                      {w.weight_used && <span className="workout-meta-item">🏋️ {w.weight_used} kg</span>}
                    </div>
                    {w.notes && <div className="workout-notes">"{w.notes}"</div>}
                  </div>
                  <div className="workout-date-chip">{new Date(w.workout_date).toLocaleDateString('en', { month: 'short', day: 'numeric' })}</div>
                  <div className="workout-actions">
                    <button className="btn btn-ghost btn-icon btn-sm" title="Edit"
                      onClick={() => { setEditing(w); setShowModal(true); }}>✏️</button>
                    <button className="btn btn-ghost btn-icon btn-sm" title="Delete"
                      onClick={() => del(w.id)}>🗑️</button>
                  </div>
                </div>
              ))}
            </div>
          )
      }

      {showModal && (
        <WorkoutModal userId={userId} workout={editing}
          onClose={() => setShowModal(false)}
          onSaved={() => { setShowModal(false); load(); }} />
      )}
    </div>
  );
}
