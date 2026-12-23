import type { Done } from '../types';
import { stats, key, monday, Bar } from '../utils';
export default function GoalCard({ g, all, week, mark, undo, edit, del, history }: any) {
  const s = stats(g, all, week),
    past = g.dur === 'weekly' && week !== key(monday(new Date()));
  const last = all
    .filter((r: Done) => r.goalId === g.id)
    .map((r: Done) => r.at)
    .sort()
    .pop();
  return (
    <article className="box space-y-2">
      <div className="flex justify-between gap-2">
        <h3 className="font-semibold break-words">{g.title}</h3>
        <span className="text-xs text-mute text-right">
          {g.cat}
          <br />
          {g.dur}
        </span>
      </div>
      {g.desc && <p className="text-sm text-mute">{g.desc}</p>}
      {g.notes && <p className="text-xs text-mute">Notes: {g.notes}</p>}
      <p className="text-sm">
        <b className="text-xl">{s.n}</b>
        {s.t ? ` / ${s.t}` : ''} sessions{s.p !== null && `, ${s.p}% completed`}
      </p>
      {s.p !== null && <Bar p={s.p} />}
      <p className="text-xs text-mute">
        {g.start} to {g.end}. Last done:{' '}
        {last ? new Date(last).toLocaleString() : 'never'}
      </p>
      <div className="flex flex-wrap gap-2">
        <button
          className="btn on active:scale-95"
          disabled={past || g.start > key(new Date())}
          onClick={() => mark(g)}
        >
          + Mark as Done
        </button>
        <button className="btn" disabled={!s.n} onClick={() => undo(g, s.mine)}>
          Undo
        </button>
        <button className="btn" onClick={() => history(g)}>
          History
        </button>
        <button className="btn" onClick={() => edit(g)}>
          Edit
        </button>
        <button className="btn" onClick={() => del(g)}>
          Delete
        </button>
      </div>
    </article>
  );
}
