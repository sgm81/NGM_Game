import { MagicButton, Notice } from '@nubo/ui';
import { useEffect, useRef, useState } from 'react';
import { BackupError, backupFileName, serializeBackup, type BackupSummary, type StagedBackup, type StorageHandle } from '../storage';
import { browserBackupEnv, type BackupEnv } from './backup-env';
import { backupText as t } from './backup-strings';
import { formatDay } from './StarsView';

const REMIND_AFTER_DAYS = 14;
const DAY_MS = 86_400_000;

type Message = { kind: 'ok' | 'error'; text: string } | null;
interface Picked {
  fileName: string;
  summary: BackupSummary;
  staged: StagedBackup;
}

const localDay = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
/** `Blob.text()` where it exists, a FileReader where it does not (older Safari). */
function readText(file: Blob): Promise<string> {
  if (typeof file.text === 'function') return file.text();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsText(file);
  });
}

const textOfError = (e: unknown) => (e instanceof BackupError ? t.errors[e.code] : t.errors.failed);

export interface BackupViewProps {
  storage: StorageHandle;
  /** Whether the child has practised: the reminder only matters then. */
  hasPractice: boolean;
  now?: () => Date;
  env?: BackupEnv;
}

/** «Copia de seguridad»: save everything the device keeps to a file, and restore it (adult panel). */
export function BackupView({ storage, hasPractice, now = () => new Date(), env = browserBackupEnv }: BackupViewProps) {
  const backup = storage.backup;
  const [last, setLast] = useState(() => env.lastBackupAt());
  const [busy, setBusy] = useState<'saving' | 'reading' | 'restoring' | null>(null);
  const [saveMsg, setSaveMsg] = useState<Message>(null);
  const [restoreMsg, setRestoreMsg] = useState<Message>(() => (env.restoredNote() ? { kind: 'ok', text: t.restored } : null));
  const [picked, setPicked] = useState<Picked | null>(null);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // The note is meant to be read once after the reload (cleared here, not when read, so a double render keeps it).
    env.setRestoredNote(false);
  }, [env]);

  if (!backup) {
    return (
      <div className="grid gap-4" data-testid="backup-view">
        <p className="m-0 text-body text-ink-soft">{t.intro}</p>
        <Notice tone="caution" data-testid="backup-no-storage">{t.noStorage}</Notice>
      </div>
    );
  }

  const save = async () => {
    setBusy('saving');
    setSaveMsg(null);
    try {
      const at = now();
      const text = serializeBackup(await backup.exportAll(at));
      const name = backupFileName(at);
      const file = new File([text], name, { type: 'application/json' });
      const outcome = await env.share(file);
      if (outcome === 'cancelled') return;
      if (outcome === 'unsupported') env.download(file);
      env.setLastBackupAt(at.toISOString());
      setLast(at.toISOString());
      setSaveMsg({ kind: 'ok', text: outcome === 'shared' ? t.shared(name) : t.saved(name) });
    } catch {
      setSaveMsg({ kind: 'error', text: t.saveFailed });
    } finally {
      setBusy(null);
    }
  };

  const choose = async (file: File | undefined) => {
    setPicked(null);
    setRestoreMsg(null);
    if (!file) return;
    setBusy('reading');
    try {
      if (await backup.hasActiveExercise()) throw new BackupError('blocked');
      const { summary, staged } = await backup.prepare(await readText(file));
      setPicked({ fileName: file.name, summary, staged });
    } catch (error) {
      setRestoreMsg({ kind: 'error', text: textOfError(error) });
    } finally {
      setBusy(null);
    }
  };

  const cancel = () => {
    setPicked(null);
    if (input.current) input.current.value = '';
    setRestoreMsg({ kind: 'ok', text: t.cancelled });
  };

  const confirm = async () => {
    if (!picked) return;
    setBusy('restoring');
    try {
      await backup.apply(picked.staged);
      env.setRestoredNote(true);
      env.reload();
    } catch (error) {
      setPicked(null);
      if (input.current) input.current.value = '';
      setRestoreMsg({ kind: 'error', text: textOfError(error) });
    } finally {
      setBusy(null);
    }
  };

  const lastDate = last ? new Date(last) : null;
  const age = lastDate ? Math.floor((now().getTime() - lastDate.getTime()) / DAY_MS) : null;
  const remind = hasPractice && (age === null || age > REMIND_AFTER_DAYS);

  return (
    <div className="grid gap-6" data-testid="backup-view">
      <p className="m-0 text-body text-ink-soft">{t.intro}</p>

      <section aria-labelledby="backup-save-title" className="grid gap-3" data-testid="backup-save">
        <h3 id="backup-save-title" className="m-0 text-body font-semibold">{t.saveTitle}</h3>
        <p className="m-0 text-body" data-testid="backup-last">
          {lastDate ? t.lastCopy(formatDay(localDay(lastDate))) : t.noCopy}
        </p>
        {remind && (
          <Notice data-testid="backup-reminder">{age === null ? t.remindNone : t.remindOld(age)}</Notice>
        )}
        <p className="m-0 text-body text-ink-soft">{t.saveHelp}</p>
        <div>
          <MagicButton variant="secondary" className="min-h-11 px-5 text-base" onClick={save} disabled={busy !== null} data-testid="backup-save-button">
            {busy === 'saving' ? t.saving : t.save}
          </MagicButton>
        </div>
        <Result message={saveMsg} testId="backup-save-result" />
      </section>

      <section aria-labelledby="backup-restore-title" className="grid gap-3" data-testid="backup-restore">
        <h3 id="backup-restore-title" className="m-0 text-body font-semibold">{t.restoreTitle}</h3>
        <p className="m-0 text-body text-ink-soft">{t.restoreHelp}</p>
        <div className="grid gap-1">
          <label htmlFor="backup-file" className="font-semibold">{t.fileLabel}</label>
          <input
            ref={input}
            id="backup-file"
            type="file"
            accept="application/json,.json"
            disabled={busy !== null}
            onChange={(e) => void choose(e.target.files?.[0])}
            data-testid="backup-file"
            className="min-h-11 rounded-control border-2 border-ink-soft bg-snow px-3 py-2 text-body text-ink"
          />
        </div>
        {busy === 'reading' && <p role="status" className="m-0 text-body">{t.reading}</p>}
        {picked && (
          <div className="grid gap-3 rounded-control border-2 border-ink-soft bg-snow p-4" data-testid="backup-summary">
            <h4 className="m-0 text-body font-semibold">{t.summaryTitle}</h4>
            <dl className="m-0 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-body">
              <dt className="text-ink-soft">{t.summaryDate}</dt>
              <dd className="m-0" data-testid="summary-date">{formatDay(localDay(new Date(picked.summary.exportedAt)))}</dd>
              <dt className="text-ink-soft">{t.summaryActivities}</dt>
              <dd className="m-0" data-testid="summary-activities">{picked.summary.activities}</dd>
              <dt className="text-ink-soft">{t.summaryStars}</dt>
              <dd className="m-0" data-testid="summary-stars">{picked.summary.stars}</dd>
              <dt className="text-ink-soft">{t.summaryRecords}</dt>
              <dd className="m-0" data-testid="summary-records">{picked.summary.records}</dd>
            </dl>
            <p className="m-0 text-body font-semibold" role="alert" data-testid="backup-warning">
              <span aria-hidden="true">⚠ </span>
              {t.replaceWarning}
            </p>
            <div className="flex flex-wrap gap-3">
              <MagicButton variant="primary" className="min-h-11 px-5 text-base" onClick={() => void confirm()} disabled={busy !== null} data-testid="backup-confirm">
                {busy === 'restoring' ? t.restoring : t.confirm}
              </MagicButton>
              <MagicButton variant="secondary" className="min-h-11 px-5 text-base" onClick={cancel} disabled={busy !== null} data-testid="backup-cancel">
                {t.cancel}
              </MagicButton>
            </div>
          </div>
        )}
        <Result message={restoreMsg} testId="backup-restore-result" />
      </section>
    </div>
  );
}

function Result({ message, testId }: { message: Message; testId: string }) {
  if (!message) return null;
  return (
    <p role={message.kind === 'error' ? 'alert' : 'status'} data-testid={testId} data-kind={message.kind} className="m-0 text-body font-semibold">
      <span aria-hidden="true">{message.kind === 'error' ? '⚠ ' : '✓ '}</span>
      {message.text}
    </p>
  );
}
