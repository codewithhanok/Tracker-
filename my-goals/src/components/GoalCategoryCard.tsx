export default function GoalCategoryCard({
  name,
  icon,
  count,
  progress,
  selected,
  onOpen,
  onAdd,
}: {
  name: string;
  icon: string;
  count: number;
  progress: number;
  selected: boolean;
  onOpen: () => void;
  onAdd: () => void;
}) {
  return (
    <div
      className={
        'relative aspect-square box !p-0 hover:-translate-y-0.5 transition ' +
        (selected ? '!border-g3' : '')
      }
    >
      <button
        className="w-full h-full p-2 flex flex-col items-center justify-center text-center"
        onClick={onOpen}
      >
        <span className="text-2xl">{icon}</span>
        <span className="text-xs font-medium">{name}</span>
        <span className="text-[11px] text-mute">
          {count} goals, {progress}%
        </span>
      </button>
      <button
        className="absolute top-1 right-1 btn !px-2 !py-0"
        aria-label={'Add goal to ' + name}
        onClick={onAdd}
      >
        +
      </button>
    </div>
  );
}
