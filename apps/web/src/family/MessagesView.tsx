import { messageStatus, sortMessages, validateMessageDraft, type ErrorCode, type Message } from '@nubo/challenges-engine';
import { MagicButton } from '@nubo/ui';
import { useMemo, useState, type FormEvent } from 'react';
import { messagePreviewRows, Preview } from '../challenges/Preview';
import { cancelMessage, createMessage, updateMessage, type ChallengesData } from '../challenges/service';
import { adult } from '../challenges/strings';
import type { StorageHandle } from '../storage';
import { dayKey } from './calendar';
import { Field, inputClass, ItemActions, StatusBadge } from './form-parts';
import { formatDay } from './StarsView';

interface Draft {
  text: string;
  startDay: string;
  endDay: string;
}

/** The «Mensajes» section (RF14): schedule messages, see their status and expiry, edit and cancel them. */
export function MessagesView(props: { storage: StorageHandle; data: ChallengesData; now?: () => Date; reload: () => Promise<void> }) {
  const { storage, data, reload } = props;
  const clock = props.now ?? (() => new Date());
  const today = dayKey(clock());
  const [editing, setEditing] = useState<'new' | Message | null>(null);
  const [confirming, setConfirming] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const items = useMemo(() => sortMessages(data.messages, today), [data, today]);

  const cancel = async (id: string) => {
    const done = await cancelMessage(storage, id, { now: clock }).catch(() => false);
    setConfirming(null);
    setNotice(done ? null : adult.notOpen);
    await reload();
  };

  return (
    <div className="grid gap-4" data-testid="messages-view">
      <p className="m-0 text-body text-ink-soft">{adult.messagesIntro}</p>
      {notice && (
        <p role="status" className="m-0 font-semibold">
          {notice}
        </p>
      )}
      {editing ? (
        <MessageForm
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
          <MagicButton variant="secondary" className="min-h-11 px-5 text-base" onClick={() => setEditing('new')} data-testid="new-message">
            {adult.newMessage}
          </MagicButton>
        </div>
      )}
      {items.length === 0 ? (
        <p className="m-0 text-body" data-testid="messages-empty">
          {adult.emptyMessages}
        </p>
      ) : (
        <ul aria-label={adult.listMessages} className="m-0 grid list-none gap-3 p-0" data-testid="message-list">
          {items.map((message) => {
            const status = messageStatus(message, today);
            const info = adult.messageStatus[status];
            return (
              <li
                key={message.id}
                data-testid="message-item"
                data-status={status}
                className="grid gap-2 rounded-control border-2 border-ink-soft bg-snow p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <StatusBadge icon={info.icon} text={info.text} status={status} />
                  <span className="text-base text-ink-soft" data-testid="message-window">
                    {adult.validFrom} {formatDay(message.startDay)} · {status === 'expired' ? adult.expiredOn : adult.validUntil}{' '}
                    {formatDay(message.endDay)}
                  </span>
                </div>
                <p className="m-0 text-body font-semibold" data-testid="message-text">
                  {message.text}
                </p>
                {(status === 'active' || status === 'upcoming') && (
                  <ItemActions
                    confirming={confirming === message.id}
                    ask={adult.cancelAskMessage}
                    onEdit={() => setEditing(message)}
                    onAskCancel={() => setConfirming(message.id)}
                    onConfirm={() => void cancel(message.id)}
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

function MessageForm(props: {
  storage: StorageHandle;
  editing: Message | null;
  today: string;
  now: () => Date;
  onDone: () => Promise<void>;
  onDiscard: () => void;
}) {
  const { storage, editing, today, now } = props;
  const [draft, setDraft] = useState<Draft>(
    editing ? { text: editing.text, startDay: editing.startDay, endDay: editing.endDay } : { text: '', startDay: today, endDay: '' },
  );
  const [errors, setErrors] = useState<Partial<Record<'text' | 'startDay' | 'endDay', ErrorCode>>>({});
  const [failed, setFailed] = useState(false);
  const [saving, setSaving] = useState(false);
  const set = (patch: Partial<Draft>) => setDraft((d) => ({ ...d, ...patch }));

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (saving) return;
    const result = validateMessageDraft(draft, today, editing ? { startDay: editing.startDay, endDay: editing.endDay } : null);
    if (!result.ok) {
      setErrors(result.errors);
      return;
    }
    setErrors({});
    setSaving(true);
    try {
      if (editing) {
        if (!(await updateMessage(storage, editing.id, result.value, { now }))) throw new Error('not open');
      } else {
        await createMessage(storage, result.value, { now });
      }
      await props.onDone();
    } catch {
      setFailed(true);
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate className="grid gap-4 rounded-control border-2 border-ink bg-snow p-4 lg:grid-cols-[minmax(0,1fr)_22rem]" data-testid="message-form" aria-label={editing ? adult.editMessageTitle : adult.newMessageTitle}>
      <h3 className="m-0 text-body font-semibold lg:col-span-2">{editing ? adult.editMessageTitle : adult.newMessageTitle}</h3>
      <div className="grid content-start gap-4">
      <Field id="message-text" label={adult.message} help={adult.messageHelp(draft.text.trim().length)} error={errors.text && adult.errors[errors.text]}>
        {(aria) => <textarea {...aria} rows={2} className={inputClass} value={draft.text} onChange={(e) => set({ text: e.target.value })} data-testid="message-input" />}
      </Field>
      <div className="flex flex-wrap gap-4">
        <Field id="message-start" label={adult.messageStart} error={errors.startDay && adult.errors[errors.startDay]}>
          {(aria) => <input {...aria} type="date" className={`${inputClass} w-52`} value={draft.startDay} onChange={(e) => set({ startDay: e.target.value })} data-testid="message-start" />}
        </Field>
        <Field id="message-end" label={adult.messageEnd} help={adult.messageEndHelp} error={errors.endDay && adult.errors[errors.endDay]}>
          {(aria) => <input {...aria} type="date" className={`${inputClass} w-52`} value={draft.endDay} onChange={(e) => set({ endDay: e.target.value })} data-testid="message-end" />}
        </Field>
      </div>
      </div>
      <Preview rows={messagePreviewRows(draft.text)} />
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
