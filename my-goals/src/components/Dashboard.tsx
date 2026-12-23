import { useState } from 'react';
import type { Dur, Goal, Done } from '../types';
import { key, add, monday, parse, stats, avg, CATS, DURS } from '../utils';
import { useGoals } from '../hooks/useGoals';
import Navbar from './Navbar';
import ProgressSummary from './ProgressSummary';
import GoalCategoryCard from './GoalCategoryCard';
import GoalSection from './GoalSection';
import ActivityHeatmap from './ActivityHeatmap';
import GoalHistory from './GoalHistory';
import AddGoalModal from './AddGoalModal';
import Modal from './Modal';

export default function Dashboard() {
  const { data, error, saveGoal, mark, remove } = useGoals();
  const [page, setPage] = useState('Dashboard'),
    [tab, setTab] = useState<Dur>('long'),
    [cat, setCat] = useState(''),
    [off, setOff] = useState(0),
    [form, setForm] = useState<any>(null),
    [gone, setGone] = useState<Goal | null>(null),
    [hist, setHist] = useState<Goal | null>(null);
  if (!data) return <p className="p-8">{error || 'Loading your goals…'}</p>;
  const all = data.completions,
    goals = data.goals.filter((g) => !g.deleted),
    now = key(monday(new Date())),
    week = key(add(monday(new Date()), off * 7));
  const undo = (_: Goal, mine: Done[]) =>
    remove([...mine].sort((a, b) => a.at.localeCompare(b.at)).pop()!);
  const prog = (list: Goal[]) => avg(list.map((g) => stats(g, all, now).p));
  const inWeek = (g: Goal) => key(monday(parse(g.start))) <= week && g.end >= week;
  const shown = goals.filter((g) =>
    cat ? g.cat === cat : g.dur === tab && (tab !== 'weekly' || inWeek(g)),
  );
  return (
    <div className="max-w-5xl mx-auto p-4 space-y-5">
      <Navbar page={page} setPage={setPage} />
      {error && (
        <p className="text-sm text-mute" role="alert">
          {error}
        </p>
      )}
      {page === 'History' ? (
        <>
          <ActivityHeatmap all={all} />
          <GoalHistory all={all} goals={data.goals} />
        </>
      ) : (
        <>
          <ProgressSummary goals={goals} all={all} />
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
            {CATS.map(([c, icon]) => {
              const list = goals.filter((g) => g.cat === c);
              return (
                <GoalCategoryCard
                  key={c}
                  name={c}
                  icon={icon}
                  count={list.length}
                  progress={prog(list)}
                  selected={cat === c}
                  onOpen={() => setCat(cat === c ? '' : c)}
                  onAdd={() => setForm({ cat: c, dur: tab })}
                />
              );
            })}
          </div>
          {cat ? (
            <div className="flex justify-between">
              <h2 className="font-semibold">{cat} goals</h2>
              <button className="btn" onClick={() => setCat('')}>
                Show all categories
              </button>
            </div>
          ) : (
            <div className="flex flex-wrap gap-2">
              {(Object.keys(DURS) as Dur[]).map((d) => (
                <button
                  key={d}
                  className={'btn ' + (tab === d ? 'on' : '')}
                  onClick={() => setTab(d)}
                >
                  {DURS[d]}
                </button>
              ))}
            </div>
          )}
          {(tab === 'weekly' || cat) && (
            <div className="flex items-center gap-2 text-sm">
              <button className="btn" onClick={() => setOff(off - 1)}>
                Previous week
              </button>
              <span>Week of {week}</span>
              <button className="btn" disabled={!off} onClick={() => setOff(off + 1)}>
                Next week
              </button>
            </div>
          )}
          <GoalSection
            goals={shown}
            all={all}
            week={week}
            mark={mark}
            undo={undo}
            edit={setForm}
            del={setGone}
            history={setHist}
          />
          <ActivityHeatmap all={all} />
        </>
      )}
      {form && (
        <AddGoalModal
          init={form}
          close={() => setForm(null)}
          save={async (g) => {
            const err = await saveGoal(g);
            if (!err) {
              setTab(g.dur);
              setOff(0);
            }
            return err;
          }}
        />
      )}
      {gone && (
        <Modal close={() => setGone(null)}>
          <p className="mb-3">
            Delete “{gone.title}”? Its past sessions stay in your history.
          </p>
          <div className="flex justify-end gap-2">
            <button className="btn" onClick={() => setGone(null)}>
              Cancel
            </button>
            <button
              className="btn on"
              onClick={() => {
                saveGoal({ ...gone, deleted: true });
                setGone(null);
              }}
            >
              Delete goal
            </button>
          </div>
        </Modal>
      )}
      {hist && (
        <Modal close={() => setHist(null)}>
          <h2 className="font-semibold mb-2">{hist.title}: completions</h2>
          {all
            .filter((r) => r.goalId === hist.id)
            .sort((a, b) => b.at.localeCompare(a.at))
            .map((r) => (
              <div
                key={r.id}
                className="flex justify-between border-b border-line py-1 text-sm"
              >
                <span>{new Date(r.at).toLocaleString()}</span>
                <button className="underline" onClick={() => remove(r)}>
                  Remove
                </button>
              </div>
            ))}
          <button className="btn mt-3" onClick={() => setHist(null)}>
            Close
          </button>
        </Modal>
      )}
    </div>
  );
}
