import { worldPhrase, type Narrator } from '@nubo/audio-engine';
import { LockIcon, TentIcon } from '@nubo/ui';
import type { WorldClosedReason } from '@nubo/world-engine';
import { useEffect, useState } from 'react';
import { WORLD_HASH } from '../family/route';
import { useSettings } from '../settings/SettingsProvider';
import { world } from './strings';
import { useWorld } from './WorldProvider';

/**
 * Entry to the circus corner (RF17). It exists on the welcome and finish screens only, never during an
 * exercise, a pause or the assessment. Closed, it looks closed (padlock, not only color) and, when
 * touched, says why in text and aloud: it never opens the world and never records time.
 */
export function WorldLink({ narrator }: { narrator: Narrator }) {
  const { ready, access, refresh } = useWorld();
  useEffect(refresh, [refresh]);
  const [asked, setAsked] = useState<WorldClosedReason | null>(null);
  // The family can switch the circus off (RF11): no entry at all.
  const enabled = useSettings().settings.world.enabled;
  if (!ready || !enabled) return null;

  if (access.open) {
    return (
      <a
        href={WORLD_HASH}
        data-testid="world-link"
        data-state="open"
        aria-label={world.linkLabel}
        className="inline-flex size-14 items-center justify-center rounded-full border-4 border-ink bg-magic no-underline shadow-soft"
      >
        <TentIcon className="size-9 shrink-0" />
      </a>
    );
  }

  const reason = access.reason;
  return (
    <>
      <button
        type="button"
        data-testid="world-link"
        data-state="closed"
        aria-label={world.linkClosedLabel}
        onClick={() => {
          setAsked(reason);
          narrator.stopped();
          narrator.unlock();
          narrator.say(worldPhrase(reason));
        }}
        className="inline-flex size-14 cursor-pointer items-center justify-center rounded-full border-4 border-dashed border-ink-soft bg-parchment shadow-soft"
      >
        <LockIcon className="size-9 shrink-0" />
      </button>
      <p
        role="status"
        data-testid="world-link-hint"
        className={asked ? 'm-0 basis-full text-body font-semibold text-ink' : 'sr-only'}
      >
        {asked ? world.closed[asked] : ''}
      </p>
    </>
  );
}
