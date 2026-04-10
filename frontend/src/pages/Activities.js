import React, { useEffect, useState } from 'react';
import { api } from '../api';

const CAT_EMOJI = { Cardio:'🏃', Strength:'💪', Calisthenics:'🤸', Yoga:'🧘', Sports:'⚽' };
const CAT_BG    = { Cardio:'#DBEAFE', Strength:'#FCE7F3', Calisthenics:'#FEF3C7', Yoga:'#D1FAE5', Sports:'#EDE9FE' };

export default function Activities() {
  const [activities, setActivities] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selected, setSelected] = useState('All');
  const [search, setSearch] = useState('');

  useEffect(() => {
    api.getActivities().then(setActivities);
    api.getCategories().then(cats => setCategories(['All', ...cats]));
    return undefined;
  }, []);

  const filtered = activities.filter(a => {
    const matchCat = selected === 'All' || a.category === selected;
    const q = search.toLowerCase();
    const matchSearch = !q || a.name.toLowerCase().includes(q) || (a.muscles_worked || '').toLowerCase().includes(q);
    return matchCat && matchSearch;
  });

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left">
          <div className="page-title">Activity Library</div>
          <div className="page-sub">{activities.length} exercises across {categories.length - 1} categories</div>
        </div>
      </div>

      <div className="filters-bar" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 14 }}>
        <div className="search-wrap">
          <span className="search-icon">🔍</span>
          <input className="form-control" placeholder="Search by name or muscle group…"
            value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <div className="cat-pills">
          {categories.map(c => (
            <button key={c} className={`cat-pill ${selected === c ? 'active' : ''}`} onClick={() => setSelected(c)}>
              {c !== 'All' ? CAT_EMOJI[c] + ' ' : '🌟 '}{c}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0
        ? <div className="empty"><span className="empty-icon">🔎</span><h3>No results</h3><p>Try a different search or category.</p></div>
        : (
          <div className="activity-grid">
            {filtered.map(a => (
              <div className="activity-card" key={a.id}>
                <div className="activity-card-top">
                  <div>
                    <div className="activity-card-icon" style={{ background: CAT_BG[a.category] || '#F3F4F6' }}>
                      {CAT_EMOJI[a.category] || '🏋️'}
                    </div>
                    <div className="activity-card-name" style={{ marginTop: 8 }}>{a.name}</div>
                  </div>
                  <span className={`badge badge-${a.category?.toLowerCase()}`}>{a.category}</span>
                </div>
                <div className="activity-card-desc">{a.description}</div>
                {a.muscles_worked && (
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 8 }}>
                    💪 {a.muscles_worked}
                  </div>
                )}
                <div className="activity-card-footer">
                  <div className={`diff-${a.difficulty}`} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                    <div className="difficulty-dot"></div>
                    <span className="diff-label">{a.difficulty}</span>
                  </div>
                  <span className="cal-chip">🔥 ~{a.calories_per_min} cal/min</span>
                </div>
              </div>
            ))}
          </div>
        )
      }
    </div>
  );
}
