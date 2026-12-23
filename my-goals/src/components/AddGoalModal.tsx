import { useState } from 'react';
import Modal from './Modal';
import type { Goal } from '../types';
import { key, monday, uid, DURS } from '../utils';
export default function AddGoalModal({
  init,
  save,
  close,
}: {
  init: Partial<Goal>;
  save: (g: Goal) => Promise<string> | void;
  close: () => void;
}) {
  const [f, set] = useState<any>({
    title: '',
    desc: '',
    dur: 'long',
    start: key(new Date()),
    end: '',
    target: '',
    notes: '',
    ...init,
  });
  const [err, setErr] = useState('');
  const [saving, setSaving] = useState(false);
  const validate = () => {
    if (!f.title.trim()) return 'Please enter a goal title.';
    if (!f.start) return 'Please choose a start date.';
    if (!f.end) return 'Please choose a target date.';
    if (f.end < f.start) return 'Target date must be on or after the start date.';
    return '';
  };
  const field = (k: string, label: string, type = 'text') => (
    <label className="block text-sm">
      {label}
      <input
        type={type}
        min={type === 'number' ? 1 : undefined}
        value={f[k] ?? ''}
        onChange={(e) => {
          set({ ...f, [k]: e.target.value });
          if (err) setErr('');
        }}
      />
    </label>
  );
  const submit = async () => {
    const problem = validate();
    if (problem) {
      setErr(problem);
      return;
    }
    const target = Math.max(0, Math.floor(+f.target || 0)),
      w = key(monday(new Date())),
      th = (f.th || []).filter((t: any) => t.from !== w);
    setSaving(true);
    setErr('');
    const saveErr = await save({
      ...f,
      id: f.id || uid(),
      title: f.title.trim(),
      desc: f.desc ?? '',
      notes: f.notes ?? '',
      target,
      th: [...th, { from: f.th ? w : '', target }],
    });
    setSaving(false);
    if (saveErr) {
      setErr(saveErr);
      return;
    }
    close();
  };
  return (
    <Modal close={close}>
      <div className="space-y-3">
        <h2 className="font-semibold">
          {f.id ? 'Edit goal' : 'New goal'} in {f.cat}
        </h2>
        {field('title', 'Title *')}
        {field('desc', 'Description')}
        <label className="block text-sm">
          Duration
          <select value={f.dur} onChange={(e) => set({ ...f, dur: e.target.value })}>
            {Object.entries(DURS).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </label>
        <div className="grid grid-cols-2 gap-3">
          {field('start', 'Start date *', 'date')}
          {field('end', 'Target date *', 'date')}
        </div>
        {field(
          'target',
          f.dur === 'weekly'
            ? 'Sessions per week (optional)'
            : 'Target sessions (optional)',
          'number',
        )}
        {field('notes', 'Notes (optional)')}
        {err && (
          <p className="text-xs text-red-600 dark:text-red-400" role="alert">
            {err}
          </p>
        )}
        <div className="flex justify-end gap-2">
          <button className="btn" type="button" onClick={close} disabled={saving}>
            Cancel
          </button>
          <button className="btn on" type="button" disabled={saving} onClick={submit}>
            {saving ? 'Saving…' : 'Save goal'}
          </button>
        </div>
      </div>
    </Modal>
  );
}
