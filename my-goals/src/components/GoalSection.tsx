import type { Goal, Done } from '../types';
import GoalCard from './GoalCard';
export default function GoalSection({
  goals,
  ...props
}: {
  goals: Goal[];
  all: Done[];
  week: string;
  mark: any;
  undo: any;
  edit: any;
  del: any;
  history: any;
}) {
  if (!goals.length)
    return (
      <p className="text-mute text-sm">
        No goals here yet. Press + on a category to add one.
      </p>
    );
  return (
    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
      {goals.map((g) => (
        <GoalCard key={g.id} g={g} {...props} />
      ))}
    </div>
  );
}
