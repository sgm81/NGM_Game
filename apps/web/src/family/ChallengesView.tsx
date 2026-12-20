import { isOpen, validateChallengeDraft, type Challenge, type ChallengeKind, type ErrorCode } from '@nubo/challenges-engine';
import { MagicButton } from '@nubo/ui';
import { useMemo, useState, type FormEvent } from 'react';
import { celebrationPreviewRows, challengePreviewRows, Preview } from '../challenges/Preview';
import { cancelChallenge, createChallenge, updateChallenge, withState, type ChallengesData } from '../challenges/service';
import { adult } from '../challenges/strings';
import { sortChallenges } from '@nubo/challenges-engine';
import type { StorageHandle } from '../storage';
import { dayKey } from './calendar';
import { Field, inputClass, ItemActions, StatusBadge } from './form-parts';
import { formatDay } from './StarsView';

interface Draft {
  kind: ChallengeKind;
  target: string;
  message: string;
  deadline: string;
}

const emptyDraft = (): Draft => ({ kind: 'days', target: '3', message: '', deadline: '' });

/** The «Retos» section (RF13): create, list, edit and cancel challenges. The panel stays behind the adult question. */
export function ChallengesView(props: { storage: StorageHandle; data: ChallengesData; now?: () => Date; reload: () => Promise<void> }) {
  const { storage, data, reload } = props;
  const clock = props.now ?? (() => new Date());
  const today = dayKey(clock());
  const [editing, setEditing] = useState<'new' | Challenge | null>(null);
  const [confirming, setConfirming] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const items = useMemo(() => sortChallenges(withState(data, today)), [data, today]);

  const cancel = async (id: string) => {
    const done = await cancelChallenge(storage, id, { now: clock }).catch(() => false);
    setConfirming(null);
    setNotice(done ? null : adult.notOpen);
    await reload();
  };

  return (
    <div className="grid gap-4" data-testid="challenges-view">
      <p className="m-0 text-body text-ink-soft">{adult.challengesIntro}</p>
      {notice && (
        <p role="status" className="m-0 font-semibold" data-testid="challenges-notice">
          {notice}
        </p>
      )}
      {editing ? (
        <ChallengeForm
          key={editing === 'new' ? 'new' : editing.id}
          storage={storage}
          editing={editing === 'new' ? null : editing}
          today={today}
          now={clock}
          onDone={async () => {
            setEditing(null);
            await reload();
          }}
          onDiscard={() => setEditing(null)}
        />
      ) : (
        <div>
          <MagicButton variant="secondary" className="min-h-11 px-5 text-base" onClick={() => setEditing('new')} data-testid="new-challenge">
            {adult.newChallenge}
          </MagicButton>
        </div>
      )}
      {items.length === 0 ? (
        <p className="m-0 text-body" data-testid="challenges-empty">
          {adult.emptyChallenges}
        </p>
      ) : (
        <ul aria-label={adult.listChallenges} className="m-0 grid list-none gap-3 p-0" data-testid="challenge-list">
          {items.map(({ challenge, state }) => {
            const info = adult.challengeStatus[state.status];
            return (
              <li
                key={challenge.id}
                data-testid="challenge-item"
                data-status={state.status}
                className="grid gap-2 rounded-control border-2 border-ink-soft bg-snow p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <StatusBadge icon={info.icon} text={info.text} status={state.status} />
                  <span className="text-base text-ink-soft" data-testid="challenge-dates">
                    {adult.from} {formatDay(challenge.startDay)} ·{' '}
                    {challenge.deadline ? `${adult.until} ${formatDay(challenge.deadline)}` : adult.noDeadline}
                    {state.completedDay && ` · ${adult.reachedOn} ${formatDay(state.completedDay)}`}
                  </span>
                </div>
                <p className="m-0 text-body font-semibold" data-testid="challenge-text">
                  {challenge.message}
                </p>
                <p className="m-0 flex flex-wrap items-center gap-3 text-body" data-testid="challenge-progress">
                  <span
                    role="progressbar"
                    aria-label={adult.challengeProgress(challenge.kind, state.progress, state.target)}
                    aria-valuemin={0}
                    aria-valuemax={state.target}
                    aria-valuenow={state.progress}
                    className="block h-4 w-40 overflow-hidden rounded-pill border-2 border-ink-soft bg-parchment"
                  >
                    <span className="block h-full bg-star" style={{ width: `${(state.progress / state.target) * 100}%` }} />
                  </span>
                  <span data-testid="challenge-progress-text">{adult.challengeProgress(challenge.kind, state.progress, state.target)}</span>
                </p>
                {isOpen(state) && (
                  <ItemActions
                    confirming={confirming === challenge.id}
                    ask={adult.cancelAsk}
                    onEdit={() => setEditing(challenge)}
                    onAskCancel={() => setConfirming(challenge.id)}
                    onConfirm={() => void cancel(challenge.id)}
                    onKeep={() => setConfirming(null)}
                  />
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

function ChallengeForm(props: {
  storage: StorageHandle;
  editing: Challenge | null;
  today: string;
  now: () => Date;
  onDone: () => Promise<void>;
  onDiscard: () => void;
}) {
  const { storage, editing, today, now } = props;
  const [draft, setDraft] = useState<Draft>(
    editing ? { kind: editing.kind, target: String(editing.target), message: editing.message, deadline: editing.deadline ?? '' } : emptyDraft(),
  );
  const [errors, setErrors] = useState<Partial<Record<'message' | 'target' | 'deadline', ErrorCode>>>({});
  const [failed, setFailed] = useState(false);
  const [saving, setSaving] = useState(false);
  const set = (patch: Partial<Draft>) => setDraft((d) => ({ ...d, ...patch }));

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (saving) return;
    const result = validateChallengeDraft(draft, today, editing?.deadline ?? null);
    if (!result.ok) {
      setErrors(result.errors);
      return;
    }
    setErrors({});
    setSaving(true);
    try {
      if (editing) {
        const saved = await updateChallenge(storage, editing.id, result.value, { now });
        if (!saved) throw new Error('not open');
      } else {
        await createChallenge(storage, result.value, { now });
      }
      await props.onDone();
    } catch {
      setFailed(true);
      setSaving(false);
    }
  };

  const target = Number(draft.target);
  return (
    <form onSubmit={submit} noValidate className="grid gap-4 rounded-control border-2 border-ink bg-snow p-4 lg:grid-cols-[minmax(0,1fr)_22rem]" data-testid="challenge-form" aria-label={editing ? adult.editChallenge : adult.newChallengeTitle}>
      <h3 className="m-0 text-body font-semibold lg:col-span-2">{editing ? adult.editChallenge : adult.newChallengeTitle}</h3>
      <div className="grid content-start gap-4">
      <fieldset className="m-0 grid gap-2 border-0 p-0" disabled={editing !== null}>
        <legend className="font-semibold">{adult.kind}</legend>
        <div className="flex flex-wrap gap-4">
          {(['days', 'stars'] as const).map((kind) => (
            <label key={kind} className="inline-flex min-h-11 items-center gap-2">
              <input
                type="radio"
                name="kind"
                value={kind}
                checked={draft.kind === kind}
                onChange={() => set({ kind, target: kind === 'days' ? '3' : '30' })}
                className="size-5"
                data-testid={`kind-${kind}`}
              />
              {adult.kindLabel[kind]}
            </label>
          ))}
        </div>
        <span className="text-base text-ink-soft">{adult.kindHelp[draft.kind]}</span>
      </fieldset>
      <Field id="challenge-target" label={adult.target[draft.kind]} error={errors.target && adult.errors[errors.target]}>
        {(aria) => (
          <input {...aria} type="number" inputMode="numeric" min={1} className={`${inputClass} w-32`} value={draft.target} onChange={(e) => set({ target: e.target.value })} data-testid="challenge-target" />
        )}
      </Field>
      <Field id="challenge-message" label={adult.message} help={adult.messageHelp(draft.message.trim().length)} error={errors.message && adult.errors[errors.message]}>
        {(aria) => (
          <textarea {...aria} rows={2} className={inputClass} value={draft.message} onChange={(e) => set({ message: e.target.value })} data-testid="challenge-message" />
        )}
      </Field>
      <Field id="challenge-deadline" label={adult.deadline} help={adult.deadlineHelp} error={errors.deadline && adult.errors[errors.deadline]}>
        {(aria) => (
          <input {...aria} type="date" min={editing?.deadline && editing.deadline < today ? editing.deadline : today} className={`${inputClass} w-52`} value={draft.deadline} onChange={(e) => set({ deadline: e.target.value })} data-testid="challenge-deadline" />
        )}
      </Field>
      </div>
      <Preview
        rows={challengePreviewRows(draft.kind, target, draft.message)}
        after={{ caption: adult.previewAfter, rows: celebrationPreviewRows(draft.message) }}
      />
      {failed && (
        <p role="alert" className="m-0 font-semibold lg:col-span-2" data-testid="save-failed">
          {adult.saveFailed}
        </p>
      )}
      <div className="flex flex-wrap gap-3 lg:col-span-2">
        <MagicButton type="submit" className="min-h-11 px-6 text-base" disabled={saving} data-testid="save">
          {adult.save}
        </MagicButton>
        <MagicButton type="button" variant="secondary" className="min-h-11 px-6 text-base" onClick={props.onDiscard} data-testid="discard">
          {adult.cancelForm}
        </MagicButton>
      </div>
    </form>
  );
}
