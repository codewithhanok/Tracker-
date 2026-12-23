export type Dur = 'long' | 'short' | 'weekly';
export type Goal = {
  id: string;
  title: string;
  desc: string;
  cat: string;
  dur: Dur;
  start: string;
  end: string;
  target: number;
  notes: string;
  th: { from: string; target: number }[];
  deleted?: boolean;
};
export type Done = { id: string; goalId: string; at: string; period: string };
