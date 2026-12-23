import type { Goal, Done } from '../types';
import { add, key, monday, stats, avg, Bar, DURS } from '../utils';
export default function ProgressSummary({ goals, all }: { goals: Goal[]; all: Done[] }) {
  const today = key(new Date()),
    now = key(monday(new Date()));
  const prog = (l: Goal[]) => avg(l.map((g) => stats(g, all, now).p));
  const days = new Set(all.map((r) => key(new Date(r.at))));
  let streak = 0;
  for (
    let d = days.has(today) ? new Date() : add(new Date(), -1);
    days.has(key(d));
    d = add(d, -1)
  )
    streak++;
  const active = goals.filter(
    (g) =>
      g.end >= today &&
      (g.dur === 'weekly' || !g.target || stats(g, all, now).n < g.target),
  );
  return (
    <>
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {[
          ['Total goals', goals.length],
          ['Active goals', active.length],
          ['Completed sessions', all.length],
          ['Day streak', streak],
          ['Overall progress', prog(goals) + '%'],
        ].map(([k, v]) => (
          <div key={k} className="box">
            <div className="text-2xl font-bold">{v}</div>
            <div className="text-xs text-mute">{k}</div>
          </div>
        ))}
      </div>
      <div className="grid md:grid-cols-3 gap-3">
        {Object.entries(DURS).map(([d, label]) => {
          const p = prog(goals.filter((g) => g.dur === d));
          return (
            <div key={d} className="box space-y-2">
              <p className="text-sm">
                {label}: {p}%
              </p>
              <Bar p={p} />
            </div>
          );
        })}
      </div>
    </>
  );
}
