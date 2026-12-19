import { getStoredToken } from './authApi.js';

const rawBase = import.meta.env.VITE_API_URL || '';
const API_BASE = rawBase.replace(/\/+$/, '');

async function request(path, options = {}) {
  const { headers: extraHeaders = {}, ...restOptions } = options;
  const token = getStoredToken();
  const authHeader = token ? { Authorization: `Bearer ${token}` } : {};
  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      ...restOptions,
      headers: {
        'Content-Type': 'application/json',
        ...authHeader,
        ...extraHeaders,
      },
    });
  } catch (err) {
    if (err.name === 'AbortError') {
      throw err;
    }
    const error = new Error(
      'Unable to reach the server. Please make sure the backend API is running.'
    );
    error.isNetworkError = true;
    throw error;
  }

  let data = null;
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    data = await response.json();
  }

  if (!response.ok) {
    const error = new Error(data?.error || `Request failed (${response.status})`);
    error.status = response.status;
    error.fields = data?.fields || null;
    throw error;
  }

  return data;
}

export async function fetchItems({ search = '', type = 'all', signal } = {}) {
  const params = new URLSearchParams();
  if (search.trim()) params.set('search', search.trim());
  if (type && type !== 'all') params.set('type', type);
  const query = params.toString();
  return request(`/api/items${query ? `?${query}` : ''}`, { signal });
}

export async function createItem(payload) {
  return request('/api/items', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function deleteItem(id) {
  return request(`/api/items/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}
