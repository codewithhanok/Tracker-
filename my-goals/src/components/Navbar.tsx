export default function Navbar({
  page,
  setPage,
}: {
  page: string;
  setPage: (p: string) => void;
}) {
  return (
    <nav className="flex flex-wrap items-center justify-between gap-2">
      <h1 className="text-2xl font-bold">My Goals</h1>
      <div className="flex gap-2">
        {['Dashboard', 'History'].map((p) => (
          <button
            key={p}
            className={'btn ' + (page === p ? 'on' : '')}
            onClick={() => setPage(p)}
          >
            {p}
          </button>
        ))}
      </div>
    </nav>
  );
}
