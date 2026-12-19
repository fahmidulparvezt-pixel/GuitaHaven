export const BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export const getToken = () => localStorage.getItem('gh_token');
export const setToken = (t) => (t ? localStorage.setItem('gh_token', t) : localStorage.removeItem('gh_token'));

// body can be a plain object (JSON) or FormData (file upload)
export async function api(path, { method = 'GET', body } = {}) {
  const headers = {};
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  const isForm = body instanceof FormData;
  if (body && !isForm) headers['Content-Type'] = 'application/json';
  let res;
  try {
    res = await fetch(`${BASE}/api${path}`, { method, headers, body: body ? (isForm ? body : JSON.stringify(body)) : undefined });
  } catch {
    throw new Error('Cannot reach the server. Check that the API is running.');
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Something went wrong');
  return data;
}

export const imgUrl = (p) => (!p ? '' : p.startsWith('http') ? p : `${BASE}${p}`);
export const money = (n) => `৳${Number(n || 0).toLocaleString('en-BD')}`;
