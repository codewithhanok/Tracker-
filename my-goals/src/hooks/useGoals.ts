import { useEffect, useState } from 'react';
import type { Goal, Done } from '../types';
import { key, monday, uid } from '../utils';
type Data = { goals: Goal[]; completions: Done[] };
async function api(url: string, method = 'GET', body?: unknown) {
  const r = await fetch('/api' + url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!r.ok) {
    let msg = r.statusText;
    try {
      const data = await r.json();
      if (data?.error) msg = data.error;
    } catch {
      // ignore non-JSON error body
    }
    throw new Error(msg || `Request failed (${r.status})`);
  }
  return r.json();
}
export function useGoals() {
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState('');
  const load = () => api('/data').then(setData);
  useEffect(() => {
    load().catch(() => setError('Cannot reach the server. Is it running?'));
  }, []);
  const run = async (p: Promise<unknown>) => {
    try {
      await p;
      await load();
      setError('');
      return '';
    } catch (e) {
      const msg =
        e instanceof Error && e.message
          ? `That change was not saved: ${e.message}`
          : 'That change was not saved. Try again.';
      setError(msg);
      return msg;
    }
  };
  return {
    data,
    error,
    saveGoal: (g: Goal) => run(api('/goals/' + g.id, 'PUT', g)),
    mark: (g: Goal) => {
      const at = new Date();
      return run(
        api('/completions', 'POST', {
          id: uid(),
          goalId: g.id,
          at: at.toISOString(),
          period: key(monday(at)),
        }),
      );
    },
    remove: (c: Done) => run(api('/completions/' + c.id, 'DELETE')),
  };
}
