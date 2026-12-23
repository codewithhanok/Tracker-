import { useState } from 'react';
import type { Goal, Done } from '../types';
import { add, key, monday, parse, targetFor, stats, avg } from '../utils';
export default function GoalHistory({ all, goals }: { all: Done[]; goals: Goal[] }) {
  const t = new Date(),
    wk = monday(t),
    month = (n: number) => [
      new Date(t.getFullYear(), t.getMonth() - n, 1),
      new Date(t.getFullYear(), t.getMonth() - n + 1, 0),
    ];
  const ranges: Record<string, Date[]> = {
    'This week': [wk, t],
    'Last week': [add(wk, -7), add(wk, -1)],
    'Last month': month(1),
    '2 months ago': month(2),
    '3 months ago': month(3),
    '6 months ago': month(6),
    '12 months ago': month(12),
    'Past 6 months': [month(5)[0], t],
    'Past year': [month(11)[0], t],
  };
  const [r, setR] = useState('Past 6 months'),
    [a, setA] = useState(key(add(t, -30))),
    [b, setB] = useState(key(t));
  const [from, to] = r === 'Custom' ? [a, b] : ranges[r].map(key);
  const rows = all.filter((x) => {
    const k = key(new Date(x.at));
    return k >= from && k <= to;
  });
  const group = (f: (d: Date) => string) => {
    const m: Record<string, number> = {};
    rows.forEach((x) => {
      const k = f(new Date(x.at));
      m[k] = (m[k] || 0) + 1;
    });
    return Object.entries(m).sort().reverse();
  };
  const Table = ({
    title,
    list,
  }: {
    title: string;
    list: [string, number | string][];
  }) => (
    <div className="box">
      <h3 className="font-semibold mb-2">{title}</h3>
      <div className="max-h-60 overflow-auto text-sm">
        {list.length ? (
          list.map(([k, v]) => (
            <div key={k} className="flex justify-between gap-3 border-b border-line py-1">
              <span>{k}</span>
              <span>{v}</span>
            </div>
          ))
        ) : (
          <p className="text-mute">Nothing recorded here yet.</p>
        )}
      </div>
    </div>
  );
  const weekly: [string, string][] = Array.from({ length: 12 }, (_, i) => {
    const w = key(add(wk, -7 * i));
    const gs = goals.filter(
      (g) => g.dur === 'weekly' && key(monday(parse(g.start))) <= w && g.end >= w,
    );
    const n = all.filter(
        (x) => x.period === w && gs.some((g) => g.id === x.goalId),
      ).length,
      tg = gs.reduce((s, g) => s + targetFor(g, w), 0);
    return gs.length
      ? [
          'Week of ' + w,
          `${n} / ${tg || '–'}${tg ? ` (${avg(gs.map((g) => stats(g, all, w).p))}%)` : ''}`,
        ]
      : null;
  }).filter(Boolean) as [string, string][];
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {[...Object.keys(ranges), 'Custom'].map((k) => (
          <button
            key={k}
            className={'btn ' + (r === k ? 'on' : '')}
            onClick={() => setR(k)}
          >
            {k}
          </button>
        ))}
      </div>
      {r === 'Custom' && (
        <div className="flex gap-2">
          <input type="date" value={a} onChange={(e) => setA(e.target.value)} />
          <input type="date" value={b} onChange={(e) => setB(e.target.value)} />
        </div>
      )}
      <p>
        <b className="text-2xl">{rows.length}</b> sessions from {from} to {to}
      </p>
      <div className="grid md:grid-cols-2 gap-4">
        <Table title="Daily" list={group(key)} />
        <Table title="Weekly" list={group((d) => 'Week of ' + key(monday(d)))} />
        <Table title="Monthly" list={group((d) => key(d).slice(0, 7))} />
        <Table
          title="By goal"
          list={goals
            .map(
              (g) =>
                [
                  g.title + (g.deleted ? ' (deleted)' : ''),
                  rows.filter((x) => x.goalId === g.id).length,
                  g.id,
                ] as any,
            )
            .filter((x) => x[1])}
        />
        <Table title="Weekly goals: actual / target, last 12 weeks" list={weekly} />
      </div>
    </div>
  );
}
