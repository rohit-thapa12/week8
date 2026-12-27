// The JWT lives only in this variable, where other websites and stored data cannot reach it.
let token = null;
let handleExpired = () => {};

export const setToken = (value) => {
  token = value;
};

export const onSessionExpired = (handler) => {
  handleExpired = handler;
};

export class ApiError extends Error {
  constructor(message, details = {}) {
    super(message);
    this.details = details; // { field: message }
  }
}

export async function api(path, { method = 'GET', body } = {}) {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body) headers['Content-Type'] = 'application/json';

  let response;
  let data;
  try {
    response = await fetch(`/api${path}`, {
      method,
      headers,
      body: body && JSON.stringify(body),
      signal: AbortSignal.timeout(15_000),
    });
    const text = await response.text();
    data = text ? JSON.parse(text) : null;
  } catch (error) {
    if (!(error instanceof SyntaxError)) {
      throw new ApiError("Can't reach the server. Check your connection and try again.");
    }
  }

  if (response.ok) return data;
  if (response.status === 401 && token) {
    token = null;
    handleExpired();
  }
  throw new ApiError(data?.error ?? 'Something went wrong. Please try again.', data?.details);
}
