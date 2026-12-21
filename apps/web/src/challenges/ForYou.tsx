import {
  challengeDonePhrase,
  challengeLeftPhrase,
  messagePhrase,
  phraseText,
  type Narrator,
  type Phrase,
} from '@nubo/audio-engine';
import { Panel, SpeakerButton, StarShape } from '@nubo/ui';
import { useEffect, useMemo, useRef } from 'react';
import type { ChallengeItem } from './service';
import { useChallenges } from './ChallengesProvider';
import { useFeature, useSettings } from '../settings/SettingsProvider';
import { child } from './strings';

export type Row =
  | { kind: 'celebration'; id: string; phrase: Phrase; message: string }
  | { kind: 'message'; id: string; phrase: Phrase; message: string }
  | { kind: 'challenge'; id: string; phrase: Phrase; message: string; item: ChallengeItem; left: string };

/** At most two rows, by priority: a reached challenge, the valid message, the active challenge (D9). */
export function useForYouRows(mode: 'welcome' | 'finish'): Row[] {
  const { celebrations, message, active } = useChallenges();
  return useMemo(() => {
    const rows: Row[] = [];
    const first = celebrations[0];
    if (first) {
      rows.push({
        kind: 'celebration',
        id: `done:${first.challenge.id}`,
        phrase: challengeDonePhrase(first.challenge.message),
        message: first.challenge.message,
      });
    }
    if (mode === 'welcome') {
      if (message) rows.push({ kind: 'message', id: `msg:${message.id}`, phrase: messagePhrase(message.text), message: message.text });
      if (active) {
        const remaining = active.state.target - active.state.progress;
        const left = challengeLeftPhrase(active.challenge.kind, remaining);
        rows.push({
          kind: 'challenge',
          id: `chal:${active.challenge.id}`,
          phrase: [...messagePhrase(active.challenge.message), ...left],
          message: active.challenge.message,
          item: active,
          left: phraseText(left),
        });
      }
    }
    return rows.slice(0, 2);
  }, [celebrations, message, active, mode]);
}

const MAX_STARS_SHOWN = 10;

function Progress({ item }: { item: ChallengeItem }) {
  const { challenge, state } = item;
  const label = child.progressLabel(challenge.kind, state.progress, state.target);
  if (challenge.kind === 'days' && state.target <= MAX_STARS_SHOWN) {
    return (
      <span role="img" aria-label={label} data-testid="for-you-stars" className="flex flex-wrap gap-1">
        {Array.from({ length: state.target }, (_, i) => (
          <StarShape key={i} className={i < state.progress ? 'size-8' : 'size-8 opacity-30'} data-filled={i < state.progress} />
        ))}
      </span>
    );
  }
  const percent = Math.round((state.progress / state.target) * 100);
  return (
    <span
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={state.target}
      aria-valuenow={state.progress}
      data-testid="for-you-bar"
      className="block h-5 w-40 overflow-hidden rounded-pill border-2 border-gold-deep bg-snow"
    >
      <span className="block h-full bg-star" style={{ width: `${percent}%` }} />
    </span>
  );
}

export interface ForYouProps {
  mode: 'welcome' | 'finish';
  narrator: Narrator;
  /** The speaker is shown only with sound on and a voice available (the text is always there). */
  canSpeak: boolean;
}

/**
 * The child's card «Para ti» (RF13, RF14): the celebration of a reached challenge, the valid message and the
 * active challenge, each with a big speaker. No button of its own: «Empezar» stays the one decision. It
 * reads the first row aloud once when it appears (the browser may refuse until the first tap).
 */
export function ForYou({ mode, narrator, canSpeak }: ForYouProps) {
  const { ready, refresh } = useChallenges();
  const rows = useForYouRows(mode);
  useEffect(refresh, [refresh]);
  // The family can close the card (RF11) or leave it silent: the speakers still read on a tap.
  const open = useFeature('forYou');
  const autoRead = useSettings().settings.sound.autoVoice;

  const spoken = useRef<string | null>(null);
  const first = rows[0];
  useEffect(() => {
    if (!open || !autoRead || !canSpeak || !first || spoken.current === first.id) return;
    spoken.current = first.id;
    narrator.say(first.phrase);
  }, [open, autoRead, canSpeak, first, narrator]);

  if (!open || !ready || rows.length === 0) return null;
  const hear = (row: Row) => {
    narrator.stopped();
    narrator.unlock();
    narrator.say(row.phrase);
  };
  return (
    <Panel data-testid="for-you" aria-label={child.cardLabel} className="grid gap-3 py-3">
      {rows.map((row) => (
        <ForYouRow key={row.id} row={row} canSpeak={canSpeak} onHear={hear} />
      ))}
    </Panel>
  );
}

/** One row of the card. Also used for the adult's preview, so what is previewed is what the child sees. */
export function ForYouRow({ row, canSpeak, onHear }: { row: Row; canSpeak: boolean; onHear?: (row: Row) => void }) {
  return (
    <div data-testid={`for-you-${row.kind}`} className="flex items-center gap-4 [&:not(:first-child)]:border-t-2 [&:not(:first-child)]:border-gold/60 [&:not(:first-child)]:pt-3">
      <StarShape className="size-12 shrink-0" />
      <div className="grid min-w-0 flex-1 gap-1">
        {row.kind === 'celebration' && <strong className="text-prompt leading-tight">{child.celebrationTitle}</strong>}
        <p className="m-0 line-clamp-2 text-body font-semibold leading-snug" data-testid="for-you-text">
          {row.message}
        </p>
        {row.kind === 'challenge' && (
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <Progress item={row.item} />
            <span className="text-body text-ink-soft" data-testid="for-you-left">
              {row.left}
            </span>
          </div>
        )}
      </div>
      {canSpeak && (
        <SpeakerButton
          label={row.kind === 'celebration' ? child.listenCelebration : row.kind === 'message' ? child.listenMessage : child.listenChallenge}
          data-testid={`for-you-speaker-${row.kind}`}
          onClick={() => onHear?.(row)}
        />
      )}
    </div>
  );
}
