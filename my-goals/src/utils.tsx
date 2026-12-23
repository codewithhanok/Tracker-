import type { Dur, Goal, Done } from './types';
export const CATS: [string, string][] = [
  ['Financial', '💰'],
  ['Learning', '📘'],
  ['Productivity', '✅'],
  ['Health & Fitness', '🏃'],
  ['Career', '💼'],
  ['Personal Development', '🌱'],
  ['Relationships', '🤝'],
  ['Lifestyle', '🏡'],
];
export const DURS: Record<Dur, string> = {
  long: 'Long-term (3–5 years)',
  short: 'Short-term (2–3 months)',
  weekly: 'Weekly (7 days)',
};
export const key = (d: Date) => d.toLocaleDateString('en-CA');
export const add = (d: Date, n: number) =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
export const parse = (s: string) => new Date(s + 'T00:00');
export const monday = (d: Date) => add(d, -((d.getDay() + 6) % 7));
export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
export const targetFor = (g: Goal, w: string) =>
  ([...g.th].reverse().find((t) => t.from <= w) || g.th[0])?.target || 0;
export const stats = (g: Goal, all: Done[], w: string) => {
  const mine = all.filter(
    (r) => r.goalId === g.id && (g.dur !== 'weekly' || r.period === w),
  );
  const t = g.dur === 'weekly' ? targetFor(g, w) : g.target;
  return {
    mine,
    n: mine.length,
    t,
    p: t ? Math.min(100, Math.round((mine.length / t) * 100)) : null,
  };
};
export const avg = (a: (number | null)[]) => {
  const v = a.filter((x) => x !== null) as number[];
  return v.length ? Math.round(v.reduce((s, x) => s + x, 0) / v.length) : 0;
};
export const shade = (n: number) => `var(--g${n > 3 ? 3 : n > 1 ? 2 : n})`;
export const Bar = ({ p }: { p: number }) => (
  <div className="h-2 rounded-full bg-g0 overflow-hidden">
    <div
      className="h-full bg-g2 transition-all duration-700"
      style={{ width: p + '%' }}
    />
  </div>
);
