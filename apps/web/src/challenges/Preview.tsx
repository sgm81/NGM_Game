import { challengeDonePhrase, challengeLeftPhrase, messagePhrase, phraseText } from '@nubo/audio-engine';
import type { Challenge } from '@nubo/challenges-engine';
import { Panel } from '@nubo/ui';
import { ForYouRow, type Row } from './ForYou';
import { adult } from './strings';

/** What the child will see, drawn with the very component of her screen, for the adult to check before saving. */
export function Preview({ rows, after }: { rows: Row[]; after?: { caption: string; rows: Row[] } }) {
  return (
    <section aria-labelledby="preview-title" className="grid content-start gap-2 self-start" data-testid="preview">
      <h3 id="preview-title" className="m-0 text-base font-semibold">
        {adult.preview}
      </h3>
      <Panel className="grid gap-3 bg-sky/20 py-3" data-testid="preview-card">
        {rows.map((row) => (
          <ForYouRow key={row.id} row={row} canSpeak={false} />
        ))}
      </Panel>
      {after && (
        <>
          <p className="m-0 text-base text-ink-soft">{after.caption}</p>
          <Panel className="grid gap-3 bg-sky/20 py-3" data-testid="preview-after">
            {after.rows.map((row) => (
              <ForYouRow key={row.id} row={row} canSpeak={false} />
            ))}
          </Panel>
        </>
      )}
    </section>
  );
}

export function challengePreviewRows(kind: Challenge['kind'], target: number, text: string): Row[] {
  const message = text.trim() || '…';
  const valid = Number.isInteger(target) && target > 0;
  const left = valid ? challengeLeftPhrase(kind, target) : [];
  const challenge = { id: 'preview', kind, target, message } as Challenge;
  return [
    {
      kind: 'challenge',
      id: 'preview-challenge',
      phrase: [...messagePhrase(message), ...left],
      message,
      item: { challenge, state: { status: 'active', progress: 0, target: Math.max(target, 1), completedDay: null } },
      left: phraseText(left),
    },
  ];
}

export function celebrationPreviewRows(text: string): Row[] {
  const message = text.trim() || '…';
  return [{ kind: 'celebration', id: 'preview-celebration', phrase: challengeDonePhrase(message), message }];
}

export function messagePreviewRows(text: string): Row[] {
  const message = text.trim() || '…';
  return [{ kind: 'message', id: 'preview-message', phrase: messagePhrase(message), message }];
}
