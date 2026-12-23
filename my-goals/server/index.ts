import express from 'express';
import { db } from './db';
const app = express();
app.use(express.json());
const USER = 'local'; // replace with the signed-in user's id when you add authentication

app.get('/api/data', (_req, res) => {
  const goals = db
    .prepare('SELECT * FROM goals WHERE user_id=?')
    .all(USER)
    .map((g: any) => ({ ...g, th: JSON.parse(g.th), deleted: !!g.deleted }));
  const completions = db
    .prepare('SELECT id, goal_id AS goalId, at, period FROM completions WHERE user_id=?')
    .all(USER);
  res.json({ goals, completions });
});
app.put('/api/goals/:id', (req, res) => {
  const g = req.body ?? {};
  if (!g.title || !String(g.title).trim() || !g.cat || !g.dur || !g.start || !g.end)
    return void res.status(400).json({
      error: 'Title, category, duration, start date, and target date are required.',
    });
  try {
    db.prepare(
      `INSERT INTO goals VALUES(@id,@user,@title,@desc,@cat,@dur,@start,@end,@target,@notes,@th,@deleted)
      ON CONFLICT(id) DO UPDATE SET title=@title,"desc"=@desc,dur=@dur,start=@start,"end"=@end,target=@target,notes=@notes,th=@th,deleted=@deleted
      WHERE user_id=@user`,
    ).run({
      id: req.params.id,
      user: USER,
      title: String(g.title).trim(),
      desc: g.desc ?? '',
      cat: g.cat,
      dur: g.dur,
      start: g.start,
      end: g.end,
      target: Number(g.target) || 0,
      notes: g.notes ?? '',
      th: JSON.stringify(Array.isArray(g.th) ? g.th : []),
      deleted: g.deleted ? 1 : 0,
    });
    res.json({ ok: true });
  } catch (e) {
    res
      .status(500)
      .json({ error: e instanceof Error ? e.message : 'Failed to save goal.' });
  }
});
app.post('/api/completions', (req, res) => {
  const c = req.body;
  if (!db.prepare('SELECT 1 FROM goals WHERE id=? AND user_id=?').get(c.goalId, USER))
    return void res.status(404).json({ ok: false });
  db.prepare('INSERT INTO completions VALUES(?,?,?,?,?)').run(
    c.id,
    USER,
    c.goalId,
    c.at,
    c.period,
  );
  res.json({ ok: true });
});
app.delete('/api/completions/:id', (req, res) => {
  db.prepare('DELETE FROM completions WHERE id=? AND user_id=?').run(req.params.id, USER);
  res.json({ ok: true });
});
if (process.env.NODE_ENV !== 'test')
  app.listen(3001, '127.0.0.1', () => console.log('API on http://localhost:3001'));
export { app };
