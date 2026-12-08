// Thin fetch wrapper for the hub API. Paths are relative to /api ('/overview').

export class ApiError extends Error {
  constructor(status, code, message, data) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.data = data;
  }
}

async function request(method, path, body, { signal } = {}) {
  const url = path.startsWith('/api/') ? path : `/api${path}`;
  const init = { method, credentials: 'same-origin', headers: { Accept: 'application/json' }, signal };
  if (body !== undefined) {
    init.headers['Content-Type'] = 'application/json';
    init.body = JSON.stringify(body);
  }

  let res;
  try {
    res = await fetch(url, init);
  } catch (err) {
    if (err && err.name === 'AbortError') throw err;
    throw new ApiError(0, 'NETWORK', 'Could not reach the hub. Check your connection.');
  }

  const text = await res.text();
  let data = null;
  if (text) {
    try { data = JSON.parse(text); } catch { data = null; }
  }

  if (!res.ok) {
    // The hub answers { error: "message" }; a few endpoints add fields the
    // caller needs (the shadow-ban guard returns { shadowbanned, name }).
    const message = (data && data.error) || res.statusText || 'Something went wrong';
    throw new ApiError(res.status, `HTTP_${res.status}`, message, data);
  }
  return data;
}

export const api = {
  get: (path, opts) => request('GET', path, undefined, opts),
  post: (path, body, opts) => request('POST', path, body, opts),
  put: (path, body, opts) => request('PUT', path, body, opts),
  patch: (path, body, opts) => request('PATCH', path, body, opts),
  del: (path, body, opts) => request('DELETE', path, body, opts),
};

// The hub's messages are written for this one admin, so show them as they come.
export function errorMessage(err) {
  if (!err) return 'Something went wrong';
  return err.message || 'Something went wrong';
}
