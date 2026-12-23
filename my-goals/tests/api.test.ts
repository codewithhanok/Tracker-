import { it, expect, beforeAll, afterAll } from 'vitest';
import type { Server } from 'node:http';

let server: Server;
let url = '';

beforeAll(async () => {
  process.env.DB_PATH = ':memory:'; // never touch the real goals.db
  const { app } = await import('../server/index');
  await new Promise<void>((ready) => (server = app.listen(0, ready)));
  url = `http://127.0.0.1:${(server.address() as { port: number }).port}/api`;
});
afterAll(() => void server.close());

const send = (path: string, method: string, body?: unknown) =>
  fetch(url + path, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });

it('saves, returns and removes completions', async () => {
  await send('/goals/g', 'PUT', {
    title: 't', desc: '', cat: 'Learning', dur: 'long', start: '2026-12-01',
    end: '2027-01-01', target: 2, notes: '', th: [],
  });
  for (const id of ['a', 'b'])
    await send('/completions', 'POST', { id, goalId: 'g', at: '2026-12-23T00:00:00Z', period: '2026-12-21' });
  await send('/completions/a', 'DELETE');
  const data = await (await fetch(url + '/data')).json();
  expect(data.goals).toHaveLength(1);
  expect(data.completions.map((c: { id: string }) => c.id)).toEqual(['b']);
});

it('defaults optional goal fields and rejects missing required fields', async () => {
  const ok = await send('/goals/g2', 'PUT', {
    title: 'Minimal', cat: 'Financial', dur: 'short', start: '2026-12-23', end: '2027-03-01',
  });
  expect(ok.status).toBe(200);
  const bad = await send('/goals/g3', 'PUT', {
    title: '   ', cat: 'Financial', dur: 'short', start: '2026-12-23', end: '',
  });
  expect(bad.status).toBe(400);
  expect((await bad.json()).error).toBeTruthy();
});
