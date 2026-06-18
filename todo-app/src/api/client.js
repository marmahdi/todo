// /todo-app/src/api/client.js
const BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8080';

function getToken() {
  return localStorage.getItem('token');
}

async function request(path, options = {}) {
  const headers = { 'Content-Type': 'application/json', ...options.headers };
  const token = getToken();
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${BASE_URL}${path}`, { ...options, headers });
  if (res.status === 204) return null;

  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Something went wrong');
  return data;
}

// ── Auth ──────────────────────────────────────────────────────────────────────

export async function register(email, password) {
  const data = await request('/api/register', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  localStorage.setItem('token', data.token);
  return data.user;
}

export async function login(email, password) {
  const data = await request('/api/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  localStorage.setItem('token', data.token);
  return data.user;
}

export function logout() {
  localStorage.removeItem('token');
}

export function isLoggedIn() {
  return Boolean(getToken());
}

// ── Tasks ─────────────────────────────────────────────────────────────────────

export async function getTasks(projectId) {
  const query = projectId ? `?project_id=${projectId}` : '';
  return request(`/api/tasks${query}`);
}

export async function getUpcomingTasks() {
  return request('/api/tasks/upcoming');
}

export async function getTaskStats() {
  return request('/api/tasks/stats');
}

export async function createTask(task) {
  return request('/api/tasks', { method: 'POST', body: JSON.stringify(task) });
}

export async function updateTask(id, fields) {
  return request(`/api/tasks/${id}`, { method: 'PUT', body: JSON.stringify(fields) });
}

export async function deleteTask(id) {
  return request(`/api/tasks/${id}`, { method: 'DELETE' });
}

// ── Projects ──────────────────────────────────────────────────────────────────

export async function getProjects() {
  return request('/api/projects');
}

export async function createProject(name, color) {
  return request('/api/projects', { method: 'POST', body: JSON.stringify({ name, color }) });
}

export async function deleteProject(id) {
  return request(`/api/projects/${id}`, { method: 'DELETE' });
}
