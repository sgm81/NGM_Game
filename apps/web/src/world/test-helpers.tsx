import { createFakeEffects, createFakeSpeaker, createNarrator, type FakeEffects, type FakeSpeaker } from '@nubo/audio-engine';
import { UiProvider } from '@nubo/ui';
import type { WorldAccessConfig } from '@nubo/world-engine';
import { act, render, screen, waitFor } from '@testing-library/react';
import { expect, vi } from 'vitest';
import { Entry } from '../Entry';
import { makeAnswers, makeSession } from '../family/fixtures';
import { InMemoryAssessmentRepository, InMemoryRepository, InMemoryWardrobeRepository, ResilientRepository, type StorageHandle } from '../storage';
import { createWorldUsageStore } from './usage-store';

// Helpers shared by the tests of the circus corner (never imported by the app).
export const MIN = 60_000;
/** The device's day: 2 March 2026 at noon, UTC. The practice below is completed on that day. */
export const NOON = Date.parse('2026-03-02T12:00:00Z');
export const TODAY = '2026-03-02';

/** A device whose child finished an activity on `completedAt` (or practised nothing). */
export async function device(options: { completedAt?: string | null; hits?: number } = {}) {
  const { completedAt = '2026-03-02T10:10:00.000Z', hits = 4 } = options;
  const practice = new InMemoryRepository();
  const assessment = new InMemoryAssessmentRepository(practice);
  await assessment.saveSession(makeSession('dx', { completedAt: '2026-01-01T09:50:00.000Z' }));
  if (completedAt) {
    for (const a of makeAnswers('counting', 1, Array<boolean>(hits).fill(true), { sessionId: 'today' })) await practice.recordAttempt(a);
    await practice.saveSession(makeSession('today', { completedAt }));
  }
  const handle: StorageHandle = {
    repository: new ResilientRepository(practice),
    assessment: new ResilientRepository(assessment),
    wardrobe: new InMemoryWardrobeRepository(),
    persistent: true,
  };
  return { handle, practice };
}

export interface Rig {
  speaker: FakeSpeaker;
  effects: FakeEffects;
  clock: { ms: number };
  memory: Map<string, string>;
  usage: ReturnType<typeof createWorldUsageStore>;
}

export function rig(startMs = NOON): Rig {
  const memory = new Map<string, string>();
  const storage = { getItem: (k: string) => memory.get(k) ?? null, setItem: (k: string, v: string) => void memory.set(k, v) };
  return { speaker: createFakeSpeaker(true), effects: createFakeEffects(), clock: { ms: startMs }, memory, usage: createWorldUsageStore(storage) };
}

export function renderEntry(handle: StorageHandle, r: Rig, worldAccess?: WorldAccessConfig, soundStorage?: Pick<Storage, 'getItem' | 'setItem'>) {
  const narrator = createNarrator({ speaker: r.speaker, effects: r.effects });
  render(
    <UiProvider>
      <Entry
        storage={handle}
        audio={{ speaker: r.speaker, narrator }}
        soundStorage={soundStorage ?? { getItem: () => null, setItem: () => {} }}
        now={() => new Date(r.clock.ms)}
        worldAccess={worldAccess}
        worldUsage={r.usage}
        feedbackMs={5}
      />
    </UiProvider>,
  );
}

export const goTo = (hash: string) =>
  act(() => {
    window.location.hash = hash;
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  });
export const tickSeconds = (seconds: number) => act(() => void vi.advanceTimersByTime(seconds * 1000));
export const advance = (r: Rig, ms: number) => {
  r.clock.ms += ms;
  return tickSeconds(Math.max(1, Math.round(ms / 1000)));
};

export async function openWorld(r: Rig, handle: StorageHandle) {
  renderEntry(handle, r);
  await screen.findByTestId('screen');
  await goTo('#/mundo');
  await screen.findByTestId('world');
  await waitFor(() => expect(screen.getByTestId('world').getAttribute('data-state')).not.toBe('loading'));
}

