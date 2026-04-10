const BASE = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

async function req(path, method = 'GET', body) {
  const opts = { method, headers: { 'Content-Type': 'application/json' } };
  if (body) opts.body = JSON.stringify(body);
  const res = await fetch(BASE + path, opts);
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export const api = {
  // users
  getUsers: () => req('/users'),
  getUser: (id) => req(`/users/${id}`),
  createUser: (d) => req('/users', 'POST', d),
  updateUser: (id, d) => req(`/users/${id}`, 'PUT', d),
  deleteUser: (id) => req(`/users/${id}`, 'DELETE'),

  // activities
  getActivities: (category) => req('/activities' + (category ? `?category=${encodeURIComponent(category)}` : '')),
  getCategories: () => req('/activities/categories'),

  // workouts
  getWorkouts: (params = {}) => {
    const q = new URLSearchParams(params).toString();
    return req('/workouts' + (q ? '?' + q : ''));
  },
  addWorkout: (d) => req('/workouts', 'POST', d),
  updateWorkout: (id, d) => req(`/workouts/${id}`, 'PUT', d),
  deleteWorkout: (id) => req(`/workouts/${id}`, 'DELETE'),

  // goals
  getGoals: (uid) => req(`/goals/${uid}`),
  addGoal: (d) => req('/goals', 'POST', d),
  updateGoal: (id, d) => req(`/goals/${id}`, 'PUT', d),
  deleteGoal: (id) => req(`/goals/${id}`, 'DELETE'),

  // stats
  getStats: (uid) => req(`/stats/${uid}`),
};
