const API_URL = import.meta.env.VITE_API_URL || '/api';

async function request(path, { method = 'GET', body, token } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  let data = null;
  const text = await res.text();
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = null;
    }
  }

  if (!res.ok) {
    throw new Error(data?.error || 'Something went wrong. Please try again.');
  }
  return data;
}

export const api = {
  signup: (payload) => request('/auth/signup', { method: 'POST', body: payload }),
  login: (payload) => request('/auth/login', { method: 'POST', body: payload }),
  me: (token) => request('/auth/me', { token }),

  listListings: (params = {}) => {
    const query = new URLSearchParams(
      Object.entries(params).filter(([, v]) => v !== undefined && v !== '')
    ).toString();
    return request(`/listings${query ? `?${query}` : ''}`);
  },
  myListings: (token) => request('/listings/mine', { token }),
  getListing: (id) => request(`/listings/${id}`),
  createListing: (payload, token) => request('/listings', { method: 'POST', body: payload, token }),
  updateListing: (id, payload, token) =>
    request(`/listings/${id}`, { method: 'PUT', body: payload, token }),
  deleteListing: (id, token) => request(`/listings/${id}`, { method: 'DELETE', token }),

  verify: (payload, token) => request('/verify', { method: 'POST', body: payload, token }),
};
