const API_BASE = '/api';

function getToken() {
  return localStorage.getItem('rf_token');
}

export async function api(url, options = {}) {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Token ${token}` }),
    ...options.headers,
  };
  const res = await fetch(`${API_BASE}${url}`, { ...options, headers });
  if (res.status === 401) {
    localStorage.removeItem('rf_token');
    localStorage.removeItem('rf_user');
    window.dispatchEvent(new Event('auth-change'));
  }
  return res;
}

export const auth = {
  async login(username, password) {
    const res = await api('/auth/login/', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
    if (!res.ok) throw new Error((await res.json()).detail || 'Login failed');
    const data = await res.json();
    localStorage.setItem('rf_token', data.token);
    localStorage.setItem('rf_user', JSON.stringify(data.user));
    window.dispatchEvent(new Event('auth-change'));
    return data;
  },
  async signup(payload) {
    const res = await api('/auth/signup/', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error(JSON.stringify(await res.json()));
    const data = await res.json();
    localStorage.setItem('rf_token', data.token);
    localStorage.setItem('rf_user', JSON.stringify(data.user));
    window.dispatchEvent(new Event('auth-change'));
    return data;
  },
  logout() {
    api('/auth/logout/', { method: 'POST' }).catch(() => {});
    localStorage.removeItem('rf_token');
    localStorage.removeItem('rf_user');
    window.dispatchEvent(new Event('auth-change'));
  },
  get user() {
    try {
      return JSON.parse(localStorage.getItem('rf_user') || 'null');
    } catch {
      return null;
    }
  },
  get token() {
    return getToken();
  },
};

export async function getBlogs() {
  const res = await api('/blogs/');
  if (!res.ok) throw new Error('Failed to fetch blogs');
  return res.json();
}

export async function createBlog(data) {
  const res = await api('/blogs/create/', {
    method: 'POST',
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error(JSON.stringify(await res.json()));
  return res.json();
}

export async function getEvents() {
  const res = await api('/events/');
  if (!res.ok) throw new Error('Failed to fetch events');
  return res.json();
}

export async function createEvent(data) {
  const res = await api('/events/create/', {
    method: 'POST',
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error(JSON.stringify(await res.json()));
  return res.json();
}

export async function joinEvent(eventId, message = '') {
  const res = await api(`/events/${eventId}/join/`, {
    method: 'POST',
    body: JSON.stringify({ message }),
  });
  if (!res.ok) throw new Error((await res.json()).detail || 'Failed to join');
  return res.json();
}

export async function getMyEvents() {
  const res = await api('/events/my-created/');
  if (!res.ok) throw new Error('Failed to fetch');
  return res.json();
}

export async function getEventJoinRequests(eventId) {
  const res = await api(`/events/${eventId}/join-requests/`);
  if (!res.ok) throw new Error('Failed to fetch');
  return res.json();
}

export async function respondJoinRequest(requestId, status) {
  const res = await api(`/events/join-requests/${requestId}/respond/`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
  if (!res.ok) throw new Error('Failed');
  return res.json();
}

export async function getProjectCategories() {
  const res = await api('/projects/categories/');
  if (!res.ok) throw new Error('Failed to fetch categories');
  return res.json();
}

export async function getProjects(params = {}) {
  const q = new URLSearchParams(params).toString();
  const res = await api(`/projects/${q ? '?' + q : ''}`);
  if (!res.ok) throw new Error('Failed to fetch projects');
  return res.json();
}

export async function createProject(data) {
  const res = await api('/projects/create/', {
    method: 'POST',
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error(JSON.stringify(await res.json()));
  return res.json();
}

export async function getHireInfo() {
  const res = await api('/hire/');
  if (!res.ok) throw new Error('Failed');
  return res.json();
}
