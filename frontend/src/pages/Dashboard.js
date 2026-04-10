import React, { useEffect, useState } from 'react';
import { api } from '../api';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const COLORS = ['#7C3AED','#10B981','#F59E0B','#EF4444','#8B5CF6','#06B6D4'];
const CAT_EMOJI = { Cardio:'🏃', Strength:'💪', Calisthenics:'🤸', Yoga:'🧘', Sports:'⚽' };

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background:'white', border:'1px solid #E5E7EB', borderRadius:8, padding:'8px 13px', boxShadow:'0 4px 12px rgba(0,0,0,0.1)', fontSize:13 }}>
      <div style={{ fontWeight:700, marginBottom:2 }}>{label}</div>
      {payload.map((p,i) => <div key={i} style={{ color: p.color }}>{p.name}: {p.value}</div>)}
    </div>
  );
};

export default function Dashboard({ userId }) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!userId) return undefined;
    setLoading(true);
    api.getStats(userId).then(setStats).finally(() => setLoading(false));
    return undefined;
  }, [userId]);

  if (!userId) return (
    <div>
      <div className="page-header"><div className="page-header-left"><div className="page-title">Dashboard</div><div className="page-sub">Your fitness overview</div></div></div>
      <div className="no-user-banner">⚠️ Select or create a user profile to see your dashboard.</div>
      <div className="card"><div className="empty"><span className="empty-icon">💪</span><h3>Welcome to FRS!</h3><p>Create a profile and start logging workouts to see your stats here.</p></div></div>
    </div>
  );

  if (loading) return <div style={{ padding:60, textAlign:'center', color:'var(--text-muted)', fontSize:15 }}>Loading dashboard…</div>;
  if (!stats) return null;

  const weeklyData = [...stats.recentWorkouts].reverse().map(w => ({
    day: new Date(w.workout_date).toLocaleDateString('en', { weekday:'short' }),
    Minutes: w.duration_min,
  }));

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left">
          <div className="page-title">Dashboard</div>
          <div className="page-sub">Here's how you're doing</div>
        </div>
      </div>

      <div className="stats-grid">
        {[
          { icon:'🏋️', value: stats.totalWorkouts,               label:'Total Workouts' },
          { icon:'⏱️', value: stats.totalMinutes + ' min',        label:'Minutes Trained' },
          { icon:'🔥', value: stats.totalCalories.toLocaleString(), label:'Calories Burned' },
          { icon:'📅', value: stats.thisWeek,                    label:'This Week' },
          { icon:'🔥', value: stats.streak + ' days',            label:'Current Streak' },
        ].map((s,i) => (
          <div className="stat-card" key={i}>
            <span className="stat-icon">{s.icon}</span>
            <div className="stat-value">{s.value}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="charts-grid">
        <div className="card">
          <div className="card-header"><span className="card-title">Recent Sessions (minutes)</span></div>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyData} barSize={28}>
                <XAxis dataKey="day" tick={{ fontSize:12, fill:'#9CA3AF' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize:12, fill:'#9CA3AF' }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="Minutes" fill="#7C3AED" radius={[6,6,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <div className="card-header"><span className="card-title">Activity Breakdown</span></div>
          <div className="chart-container">
            {stats.categoryBreakdown.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={stats.categoryBreakdown} dataKey="count" nameKey="category"
                    cx="50%" cy="45%" outerRadius={80} innerRadius={36}
                    paddingAngle={3}
                    label={({ category, percent }) => `${CAT_EMOJI[category]||''} ${(percent*100).toFixed(0)}%`}
                    labelLine={false}>
                    {stats.categoryBreakdown.map((_,i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip formatter={(v,n) => [v + ' workouts', n]} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="empty" style={{ padding:32 }}><span className="empty-icon">📊</span><p>Log workouts to see breakdown</p></div>
            )}
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header"><span className="card-title">Recent Workouts</span></div>
        {stats.recentWorkouts.length === 0
          ? <div className="empty" style={{ padding:32 }}><span className="empty-icon">🏃</span><h3>No workouts yet</h3><p>Log your first workout!</p></div>
          : (
            <div className="table-wrap">
              <table>
                <thead><tr><th>Date</th><th>Activity</th><th>Duration</th><th>Calories</th></tr></thead>
                <tbody>
                  {stats.recentWorkouts.map((w,i) => (
                    <tr key={i}>
                      <td style={{ color:'var(--text-muted)', fontSize:13 }}>{new Date(w.workout_date).toLocaleDateString('en',{month:'short',day:'numeric'})}</td>
                      <td style={{ fontWeight:600 }}>{w.activity}</td>
                      <td>{w.duration_min} min</td>
                      <td><span style={{ color:'#D97706', fontWeight:600 }}>🔥 {w.calories}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        }
      </div>
    </div>
  );
}
