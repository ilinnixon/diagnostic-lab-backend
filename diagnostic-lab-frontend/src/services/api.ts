// src/services/api.ts
export const backendBase = import.meta.env.DEV ? '/api' : (import.meta.env.VITE_BACKEND_URL || '');

async function parseResponse(res: Response) {
  const text = await res.text();
  try {
    const json = JSON.parse(text);
    if (!res.ok) throw json;
    return json;
  } catch {
    if (!res.ok) throw new Error(text || res.statusText);
    return text;
  }
}

export async function apiGet<T = any>(path: string): Promise<T> {
  const res = await fetch(`${backendBase}${path}`, { credentials: 'same-origin' });
  return parseResponse(res);
}

export async function apiPost<T = any>(path: string, body?: any): Promise<T> {
  const res = await fetch(`${backendBase}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    credentials: 'same-origin'
  });
  return parseResponse(res);
}
