import { useState } from 'react';
import type { Done } from '../types';
import { add, key, monday, shade } from '../utils';
export default function ActivityHeatmap({ all }: { all: Done[] }) {
  const [back, setBack] = useState(0),
    [pick, setPick] = useState('');
  const t = new Date(),
    end = new Date(t.getFullYear() - back, t.getMonth(), t.getDate()),
    from = add(end, -364),
    first = monday(from);
  const count: Record<string, number> = {};
  all.forEach((r) => {
    const k = key(new Date(r.at));
    count[k] = (count[k] || 0) + 1;
  });
  const weeks: Date[][] = [];
  for (let d = first; d <= end; d = add(d, 7))
    weeks.push([0, 1, 2, 3, 4, 5, 6].map((i) => add(d, i)));
  const total = all.filter((r) => {
    const k = key(new Date(r.at));
    return k >= key(from) && k <= key(end);
  }).length;
  return (
    <section className="box space-y-2">
      <div className="flex flex-wrap justify-between gap-2">
        <h2 className="font-semibold">
          {total} sessions, {key(from)} to {key(end)}
        </h2>
        <div className="flex gap-2">
          <button className="btn" onClick={() => setBack(back + 1)}>
            Earlier
          </button>
          <button className="btn" disabled={!back} onClick={() => setBack(back - 1)}>
            Later
          </button>
        </div>
      </div>
      <div className="overflow-x-auto">
        <div className="flex gap-[3px] w-max pt-5">
          <div className="grid gap-[3px] text-[9px] text-mute">
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
              <span key={d} className="h-3 leading-3">
                {d}
              </span>
            ))}
          </div>
          {weeks.map((w, i) => (
            <div key={i} className="relative grid gap-[3px]">
              {(i === 0 || w[0].getMonth() !== weeks[i - 1][0].getMonth()) && i !== 1 && (
                <span className="absolute -top-5 text-[10px] text-mute">
                  {w[0].toLocaleString('en', { month: 'short' })}
                </span>
              )}
              {w.map((d) => {
                const k = key(d),
                  n = count[k] || 0,
                  label = `${d.toDateString()}: ${n} sessions`;
                return (
                  <button
                    key={k}
                    title={label}
                    aria-label={label}
                    onClick={() => setPick(label)}
                    className="w-3 h-3 rounded-sm"
                    style={{
                      background: shade(n),
                      visibility: d < from || d > end ? 'hidden' : 'visible',
                    }}
                  />
                );
              })}
            </div>
          ))}
        </div>
      </div>
      <p className="text-xs text-mute">
        {pick || 'Select a day for details. Darker green means more sessions.'}
      </p>
    </section>
  );
}
