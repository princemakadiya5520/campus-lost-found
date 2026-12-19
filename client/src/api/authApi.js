const rawBase = import.meta.env.VITE_API_URL || '';
const API_BASE = rawBase.replace(/\/+$/, '');
const TOKEN_KEY = 'campus_lf_token';
let memoryToken = '';

export function getStoredToken() {
  try {
    return window.localStorage.getItem(TOKEN_KEY) || memoryToken || '';
  } catch {
    return memoryToken;
  }
}

export function setStoredToken(token) {
  memoryToken = token || '';
  try {
    if (token) {
      window.localStorage.setItem(TOKEN_KEY, token);
    } else {
      window.localStorage.removeItem(TOKEN_KEY);
    }
  } catch {
    // Fall back to in-memory token if localStorage is blocked
  }
}

export function clearStoredToken() {
  memoryToken = '';
  try {
    window.localStorage.removeItem(TOKEN_KEY);
  } catch {
    // Ignore storage errors
  }
}

async function authRequest(path, options = {}) {
  const { headers: extraHeaders = {}, ...restOptions } = options;
  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      ...restOptions,
      headers: {
        'Content-Type': 'application/json',
        ...extraHeaders,
      },
    });
  } catch {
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

export async function registerUser({ name, email, password }) {
  return authRequest('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({ name, email, password }),
  });
}

export async function loginUser({ email, password }) {
  return authRequest('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export async function fetchCurrentUser(token) {
  return authRequest('/api/auth/me', {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
}
