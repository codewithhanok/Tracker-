import { describe, it, expect } from 'vitest';
import { key, monday, parse, stats, avg } from '../src/utils';
import type { Goal } from '../src/types';

const goal: Goal = {
  id: 'g', title: 'Learn C#', desc: '', cat: 'Learning', dur: 'weekly',
  start: '2026-12-01', end: '2027-01-31', target: 4, notes: '', th: [{ from: '', target: 4 }],
};
const done = (id: string, period: string) => ({ id, goalId: 'g', period, at: period + 'T10:00:00Z' });

describe('tracking rules', () => {
  it('starts weeks on Monday', () => {
    expect(key(monday(parse('2026-12-27')))).toBe('2026-12-21');
    expect(key(monday(parse('2026-12-28')))).toBe('2026-12-28');
  });
  it('counts only the selected week for weekly goals', () => {
    const all = [done('1', '2026-12-14'), done('2', '2026-12-21')];
    expect(stats(goal, all, '2026-12-21')).toMatchObject({ n: 1, t: 4, p: 25 });
  });
  it('ignores goals without a target in averages', () => {
    expect(avg([50, null, 100])).toBe(75);
  });
});
