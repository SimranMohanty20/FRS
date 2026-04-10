import React, { useEffect, useState } from 'react';
import { api } from '../api';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, BarChart, Bar, Legend } from 'recharts';

export default function Progress({ userId }) {
  const [workouts, setWorkouts] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!userId) return undefined;
    setLoading(true);
    api.getWorkouts({ user_id: userId }).then(data => {
      setWorkouts(data);
    }).finally(() => setLoading(false));
    return undefined;
  }, [userId]);

  if (!userId) return (
    <div>
      <div className="page-header"><div className="page-title">Progress</div></div>
      <div className="no-user-banner">⚠️ Select or create a user profile first.</div>
    </div>
  );

  // Build weekly summary
  const weekMap = {};
  workouts.forEach(w => {
    const date = new Date(w.workout_date);
    const week = `${date.getFullYear()}-W${String(Math.ceil((date.getDate() + new Date(date.getFullYear(), date.getMonth(), 1).getDay()) / 7)).padStart(2, '0')}`;
    if (!weekMap[week]) weekMap[week] = { week, minutes: 0, calories: 0, count: 0 };
    weekMap[week].minutes += w.duration_min;
    weekMap[week].calories += (w.calories_burned || 0);
    weekMap[week].count++;
  });
  const weeklyData = Object.values(weekMap).slice(-8).reverse().reverse();

  // daily for last 30 days
  const dailyMap = {};
  const thirtyDaysAgo = new Date(); thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  workouts.filter(w => new Date(w.workout_date) >= thirtyDaysAgo).forEach(w => {
    const d = w.workout_date;
    if (!dailyMap[d]) dailyMap[d] = { date: d, minutes: 0, calories: 0 };
    dailyMap[d].minutes += w.duration_min;
    dailyMap[d].calories += (w.calories_burned || 0);
  });
  const dailyData = Object.values(dailyMap).sort((a, b) => a.date.localeCompare(b.date))
    .map(d => ({ ...d, date: new Date(d.date).toLocaleDateString('en', { month: 'short', day: 'numeric' }) }));

  // Category totals
  const catMap = {};
  workouts.forEach(w => {
    catMap[w.category] = (catMap[w.category] || 0) + w.duration_min;
  });
  const catData = Object.entries(catMap).map(([category, minutes]) => ({ category, minutes })).sort((a, b) => b.minutes - a.minutes);

  return (
    <div>
      <div className="page-header">
        <div className="page-title">Progress</div>
        <div className="page-sub">Track your fitness journey over time</div>
      </div>

      {loading ? <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>Loading…</div> :
        workouts.length === 0 ? (
          <div className="empty"><div className="empty-icon">📈</div><h3>No data yet</h3><p>Log some workouts to see your progress here!</p></div>
        ) : (<>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>
            <div className="card">
              <div className="card-header"><span className="card-title">Weekly Minutes</span></div>
              <div className="chart-container">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={weeklyData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                    <XAxis dataKey="week" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="minutes" fill="#6C63FF" radius={[4, 4, 0, 0]} name="Minutes" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="card">
              <div className="card-header"><span className="card-title">Daily Calories (Last 30 Days)</span></div>
              <div className="chart-container">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={dailyData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                    <XAxis dataKey="date" tick={{ fontSize: 10 }} interval="preserveStartEnd" />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Line type="monotone" dataKey="calories" stroke="#10b981" strokeWidth={2} dot={false} name="Calories" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-header"><span className="card-title">Time Per Category (minutes)</span></div>
            <div className="chart-container">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={catData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis type="number" tick={{ fontSize: 11 }} />
                  <YAxis dataKey="category" type="category" tick={{ fontSize: 12 }} width={90} />
                  <Tooltip />
                  <Bar dataKey="minutes" fill="#6C63FF" radius={[0, 4, 4, 0]} name="Minutes" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </>)
      }
    </div>
  );
}
